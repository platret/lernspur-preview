import { test, expect } from '@playwright/test';

test('the footer leads to the other three apps, on every page but the 404 page', async ({ page }) => {
  await page.goto('./');
  const more = page.locator('.shell-footer').getByRole('region', { name: 'Mehr von Alex' });
  await expect(more.getByRole('listitem')).toHaveCount(3);
  const links = await more.getByRole('link').evaluateAll(all => all.map(a => [a.querySelector('strong')!.textContent, a.getAttribute('href'), a.getAttribute('hreflang'), a.getAttribute('target')]));
  expect(links).toEqual([
    ['Tabbit', 'https://tabbit.alexplatret.com/', 'en', null],
    ['Side Eye', 'https://side-eye.alexplatret.com/', 'en', null],
    ['Backstage', 'https://backstage.alexplatret.com/', 'en', null],
  ]);
  for (const icon of await more.locator('img').all()) {
    await icon.scrollIntoViewIfNeeded();
    await expect(icon).toHaveAttribute('alt', '');
    await expect.poll(() => icon.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(96);
  }

  for (const slug of ['walkthrough', 'native', 'release', 'privacy', 'support']) {
    await page.goto(`./${slug}`);
    await expect(more.getByRole('link'), slug).toHaveCount(3);
  }
  await page.goto('./404');
  await expect(page.locator('.shell-footer')).toHaveCount(1);
  await expect(page.locator('.shell-more')).toHaveCount(0);
});

test('the row of other apps fits the smallest screen, with room between the links', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./');
  const links = page.locator('.shell-more a');
  await links.last().scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const boxes = await links.evaluateAll(all => all.map(a => { const { left, right, top, bottom } = a.getBoundingClientRect(); return { left, right, top, bottom }; }));
  expect(boxes).toHaveLength(3);
  boxes.forEach((box, i) => {
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(320);
    expect(box.bottom - box.top).toBeGreaterThanOrEqual(44);
    if (i) expect(box.top - boxes[i - 1].bottom).toBeGreaterThanOrEqual(8);
  });
});
