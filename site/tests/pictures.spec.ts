import { test, expect } from '@playwright/test';

const pages = ['', 'native', 'release'];

for (const slug of pages) {
  test(`/${slug} offers small pictures, keeps their place free and stays light`, async ({ page }) => {
    const bytes = new Map<string, number>();
    page.on('response', async response => {
      if (response.request().resourceType() !== 'image' || !response.ok()) return;
      bytes.set(response.url(), (await response.body().catch(() => Buffer.alloc(0))).length);
    });
    await page.goto(`./${slug}`);
    for (const picture of await page.locator('main picture img').all()) {
      await picture.scrollIntoViewIfNeeded();
      await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
      const { chosen, fallback, drawn, offered } = await picture.evaluate((img: HTMLImageElement) => ({
        chosen: img.currentSrc,
        fallback: img.getAttribute('src'),
        drawn: img.clientWidth * devicePixelRatio,
        offered: [...img.parentElement!.querySelectorAll('source')].map(source => source.type),
      }));
      expect(offered).toEqual(['image/avif', 'image/webp']);
      expect(chosen).toMatch(/\/assets\/pictures\/.+\.(avif|webp)$/);
      expect(fallback).toMatch(/\.png$/);
      const width = Number(chosen.match(/-(\d+)-[\w-]{8}\.\w+$/)![1]);
      const largest = await picture.evaluate(img => Number(img.getAttribute('width')));
      expect(width, `${chosen} is drawn ${drawn} pixels wide`).toBeGreaterThanOrEqual(Math.min(drawn, 930, largest) * 0.9);
    }
    const sizeless = await page.locator('img:not([width]), img:not([height])').evaluateAll(images => images.map(img => (img as HTMLImageElement).src));
    expect(sizeless).toEqual([]);
    expect([...bytes.values()].reduce((sum, size) => sum + size, 0)).toBeLessThan(400_000);
  });
}

test('the app icon on Version 1.0 lines up with the banner and the text', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./release');
    const [icon, banner, title] = await page.evaluate(() => ['.icon', '.banner', 'h1'].map(name => Math.round(document.querySelector(name)!.getBoundingClientRect().left)));
    expect([icon, title], `${width}px`).toEqual([banner, banner]);
  }
});

test('the store pictures out of sight wait until they are swiped to', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'how early a browser fetches a lazy picture is up to the browser');
  const fetched = new Set<string>();
  page.on('request', request => { if (request.url().includes('store-screenshots')) fetched.add(request.url()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./release');
  await page.waitForLoadState('networkidle');
  expect(fetched.size).toBe(0);
  await page.locator('.gallery').scrollIntoViewIfNeeded();
  await expect.poll(() => fetched.size).toBeGreaterThan(0);
  await page.waitForTimeout(300);
  expect(fetched.size).toBeLessThan(6);
  await page.locator('.gallery').evaluate(row => { row.scrollLeft = row.scrollWidth; });
  await expect(page.getByAltText('Lernbericht nach IPERKA')).toBeInViewport();
  await expect.poll(() => page.getByAltText('Lernbericht nach IPERKA').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});
