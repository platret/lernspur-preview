import { test, expect } from '@playwright/test';

test('no page scrolls sideways when the text is set larger', async ({ page }) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const slug of ['', 'walkthrough', 'native', 'release', 'privacy', 'support', '404']) {
    await page.goto(`./${slug}`);
    for (const size of [20, 24]) {
      await page.evaluate(size => { document.documentElement.style.fontSize = `${size}px`; }, size);
      for (const width of [320, 360, 390, 414, 480, 768, 901, 1024]) {
        await page.setViewportSize({ width, height: 740 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `/${slug} at ${width}px with ${size}px text`).toBeLessThanOrEqual(width);
      }
    }
  }
});
