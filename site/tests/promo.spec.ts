import { test, expect } from '@playwright/test';
import { graphicsChip, turnPhone } from './graphics';
import { tap } from './tap';

test('promo chapters remain reachable and page fits the screen', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await graphicsChip(page, true);
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Lernen');
  const initial = await page.locator('.phone-model').evaluate(el => getComputedStyle(el).transform);
  await turnPhone(page, .5);
  await expect.poll(() => page.locator('.phone-model').evaluate(el => getComputedStyle(el).transform)).not.toBe(initial);
  await page.locator('#entdecken').evaluate(section => section.scrollIntoView({ behavior: 'instant' }));
  for (const count of ['02 / 04', '03 / 04', '04 / 04']) {
    await page.getByRole('button', { name: 'Nächste Funktion' }).click();
    await expect(page.locator('.story-count')).toHaveText(count);
    await expect.poll(() => page.locator('.story-viewport').evaluate(el => {
      const cards = [...el.querySelectorAll('.story-card')];
      const active = Number(document.querySelector('.story-count')?.textContent?.slice(0, 2)) - 1;
      const rect = cards[active].getBoundingClientRect();
      return rect.left >= -1 && rect.right <= innerWidth + 1;
    })).toBe(true);
  }
  await expect(page.getByRole('button', { name: 'Nächste Funktion' })).toBeDisabled();
  await page.getByRole('button', { name: 'Vorherige Funktion' }).click();
  await expect(page.locator('.story-count')).toHaveText('03 / 04');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('on a phone the turning phone stays on the screen and its note can be read', async ({ page }) => {
  await graphicsChip(page, true);
  for (const [width, height] of [[390, 844], [360, 740], [390, 664], [320, 568]]) {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    for (const part of [0, .2, .4, .5, .6, .8, 1]) {
      await turnPhone(page, part);
      const box = () => page.evaluate(() => {
        const side = [...document.querySelectorAll('.phone-front, .phone-back')].find(el => el.checkVisibility())!.getBoundingClientRect();
        return side.top >= 64 && side.bottom <= innerHeight;
      });
      await expect.poll(box, `${width}x${height} at ${part}`).toBe(true);
    }
    // The paper note lies below the text field of the pictured app, which ends at 63 percent of the screen.
    const clear = await page.evaluate(() => {
      const scene = document.querySelector('.phone-scene')!.getBoundingClientRect();
      return document.querySelector('.floating-note')!.getBoundingClientRect().top - scene.top - scene.height * .5;
    });
    expect(clear, `${width}x${height}`).toBeGreaterThan(0);
  }
});

test('the turning phone never shows the side that faces away', async ({ page }) => {
  await graphicsChip(page, true);
  await page.goto('./');
  await expect(page.locator('.phone-front')).toBeVisible();
  await expect(page.locator('.phone-back')).toBeHidden();
  // The front goes at 120 degrees. A share of .42 is 127 degrees, just past it, and .57 is the back seen straight on.
  for (const share of [.42, .57]) {
    await turnPhone(page, share);
    await expect(page.locator('.phone-back'), `at ${share}`).toBeVisible();
    await expect(page.locator('.phone-front'), `at ${share}`).toBeHidden();
  }
});

test('reduced motion keeps phone still and all chapters usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await graphicsChip(page, true);
  await page.goto('./');
  // The script gives the phone its resting place in its first frame. On a slow machine that comes after the page has loaded.
  await expect(page.locator('.phone-model')).toHaveClass(/hides-back/);
  const initial = await page.locator('.phone-model').evaluate(el => getComputedStyle(el).transform);
  await page.locator('#entdecken').evaluate(section => section.scrollIntoView({ behavior: 'instant' }));
  await page.getByRole('button', { name: 'Nächste Funktion' }).click();
  await expect(page.locator('.story-count')).toHaveText('02 / 04');
  expect(await page.locator('.phone-model').evaluate(el => getComputedStyle(el).transform)).toBe(initial);
});

test('on a phone held sideways every chapter can be read to its last line', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('./');
  for (const count of ['01 / 04', '02 / 04', '03 / 04', '04 / 04']) {
    await expect(page.locator('.story-count')).toHaveText(count);
    const last = page.locator('.story-foot').nth(Number(count.slice(0, 2)) - 1);
    await last.evaluate(el => el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' }));
    // Safari rounds the last line to 99.8 % on some screens.
    await expect(last).toBeInViewport({ ratio: 0.99 });
    if (count !== '04 / 04') await tap(page.getByRole('button', { name: 'Nächste Funktion' }));
  }
});

test('on a low window the first screen does not cut off the phone', async ({ page }) => {
  await graphicsChip(page, true);
  for (const [width, height] of [[1051, 700], [1280, 720], [1366, 657], [1536, 730], [1600, 789], [1920, 850]]) {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    const room = await page.evaluate(() => document.querySelector('.hero-pin')!.getBoundingClientRect().bottom - document.querySelector('.phone-front')!.getBoundingClientRect().bottom);
    expect(room, `${width}x${height}`).toBeGreaterThan(0);
  }
});

test('without a graphics chip the phone is a still picture of the front', async ({ page }) => {
  await graphicsChip(page, false);
  await page.goto('./');
  await expect(page.locator('.phone-front img')).toBeVisible();
  await expect(page.locator('.phone-back, .solid-wall')).toHaveCount(0);
  const before = await page.locator('.phone-model').evaluate(el => getComputedStyle(el).transform);
  await page.evaluate(() => window.scrollBy(0, 300));
  await page.waitForTimeout(100);
  expect(await page.locator('.phone-model').evaluate(el => getComputedStyle(el).transform)).toBe(before);
});

test('Free and Plus line up with their heading and with each other', async ({ page }) => {
  for (const width of [768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    const { heading, card, buttons } = await page.evaluate(() => {
      const box = (name: string) => [...document.querySelectorAll(`.plans ${name}`)].map(el => el.getBoundingClientRect());
      return { heading: box('h2')[0].left, card: box('.plan')[0].left, buttons: box('.plan .button').map(button => Math.round(button.top)) };
    });
    expect(card, `${width}px`).toBeCloseTo(heading, 0);
    expect(buttons[0], `${width}px`).toBe(buttons[1]);
  }
});

test('demo link, current gallery and honest Plus status remain available', async ({ page }) => {
  await page.goto('./');
  await tap(page.locator('summary').filter({ hasText: 'Was bekomme ich mit Plus?' }));
  await expect(page.locator('details[open]')).toContainText('Das optionale Monatsabo wird über Apple gekauft und verwaltet.');
  await expect(page.locator('details[open]')).toContainText('Cloud-Synchronisation und KI sind nicht enthalten.');
  await tap(page.getByRole('link', { name: 'Mehr App-Einblicke', exact: true }));
  await expect(page.getByRole('heading', { level: 1 })).toContainText('So sieht Lernspur');
  for (const img of await page.locator('.grid img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
  await page.getByRole('link', { name: 'lernspur, zur Startseite' }).first().click();
  await expect(page.locator('.store-availability')).toContainText('Noch nicht im App Store');
  await expect(page.locator(':is(a, button) .store-badge')).toHaveCount(0);
  await tap(page.getByRole('contentinfo').getByRole('link', { name: 'Demo', exact: true }));
  await expect(page.locator('#capture-text')).toBeVisible();
  await expect(page.locator('#save-capture')).toBeDisabled();
});
