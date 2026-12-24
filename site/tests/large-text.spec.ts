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

test('the long word on the paper note stays whole when the text is set larger', async ({ page }) => {
  await page.goto('./');
  for (const size of [16, 18, 20, 24]) {
    await page.evaluate(size => { document.documentElement.style.fontSize = `${size}px`; }, size);
    for (const width of [320, 344, 360, 390]) {
      await page.setViewportSize({ width, height: 740 });
      const lines = await page.locator('.learning-paper p').evaluate(note => {
        const text = note.firstChild as Text;
        const word = document.createRange();
        word.setStart(text, text.data.indexOf('Lösungsweg'));
        word.setEnd(text, word.startOffset + 'Lösungsweg'.length);
        return word.getClientRects().length;
      });
      expect(lines, `lines of the word at ${width}px with ${size}px text`).toBe(1);
    }
  }
});
