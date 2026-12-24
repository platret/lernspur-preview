import { expect, type Locator, type Page } from '@playwright/test';

/**
 * The page glides when something is scrolled into view. On a slow machine a tap then lands beside a button that still moves,
 * which a person would simply not do. So the target is brought onto the screen at once, and only then tapped.
 */
export async function tap(target: Locator) {
  await target.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await target.click();
}

/** Starts the app in the hero and waits until its phone has turned and the page has come to rest. */
export async function begin(page: Page) {
  await page.getByRole('button', { name: 'Halte deinen ersten Moment fest' }).click();
  await expect(page.locator('.hero')).toHaveClass(/is-settled/);
  await page.evaluate(async () => {
    for (let still = 0, last = scrollY; still < 10; last = scrollY) {
      await new Promise(requestAnimationFrame);
      still = scrollY === last ? still + 1 : 0;
    }
  });
}
