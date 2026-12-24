import { test, expect, type Page } from '@playwright/test';

/** Everything a visitor reads or taps on the page or in the running app of the hero, checked against the limits in shell.css. */
function problems(page: Page, part: 'page' | 'hero app' = 'page') {
  return page.evaluate(part => {
    const root = part === 'page' ? document.body : document.querySelector('.live-app')!.shadowRoot!;
    const found: string[] = [];
    const visible = (el: Element) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getBoundingClientRect().width > 1;
    const numbers = (color: string) => { const parts = color.match(/[\d.]+/g)!.map(Number); return parts.length < 4 ? [...parts, 1] : parts; };
    const over = (top: number[], ground: number[]) => [0, 1, 2].map(i => top[i] * top[3] + ground[i] * (1 - top[3])).concat(1);
    const light = (color: number[]) => {
      const [r, g, b] = color.map(value => value / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
      return .2126 * r + .7152 * g + .0722 * b;
    };
    const ground = (el: Element | null) => {
      const layers: number[][] = [];
      for (; el; el = el.parentElement) {
        const color = numbers(getComputedStyle(el).backgroundColor);
        if (color[3]) layers.push(color);
        if (color[3] === 1) break;
      }
      return layers.reduceRight((below, layer) => over(layer, below), [255, 255, 255, 1]);
    };
    const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const text = texts.currentNode.textContent!.trim();
      const el = texts.currentNode.parentElement!;
      if (!text || el.closest('[aria-hidden=true], script, style, noscript, .statusbar, .skip-link, .sr-only') || !visible(el)) continue;
      const style = getComputedStyle(el);
      const size = parseFloat(style.fontSize);
      const back = ground(el);
      const [a, b] = [light(over(numbers(style.color), back)), light(back)].sort((x, y) => y - x);
      const contrast = (a + .05) / (b + .05);
      if (size < 13) found.push(`${size}px: ${text.slice(0, 40)}`);
      if (contrast < (size >= 24 ? 3 : 4.5)) found.push(`contrast ${contrast.toFixed(2)}: ${text.slice(0, 40)}`);
    }
    for (const el of root.querySelectorAll('a[href], button, summary, select, textarea, label:has(input)')) {
      // A link inside a sentence is as high as its line.
      if (!visible(el) || el.matches('.skip-link') || (el.closest('p') && getComputedStyle(el).display === 'inline')) continue;
      const { width, height } = el.getBoundingClientRect();
      if (Math.round(height) < 44 || Math.round(width) < 44) found.push(`${Math.round(width)}x${Math.round(height)} to tap: ${el.textContent!.trim().slice(0, 40)}`);
    }
    return found;
  }, part);
}

for (const slug of ['', 'walkthrough', 'native', 'release', 'privacy', 'support', '404']) {
  test(`/${slug} can be read and tapped`, async ({ page }) => {
    // Without transitions no colour is measured halfway through a change.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [360, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`./${slug}`);
      await page.evaluate(() => document.querySelectorAll('details').forEach(el => { el.open = true; }));
      expect(await problems(page), `${width}px`).toEqual([]);
    }
  });
}

test('no page scrolls sideways on the smallest screens', async ({ page }) => {
  for (const width of [320, 360]) for (const slug of ['', 'walkthrough', 'native', 'release', 'privacy', 'support', '404']) {
    await page.setViewportSize({ width, height: 640 });
    await page.goto(`./${slug}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `/${slug} at ${width}px`).toBeLessThanOrEqual(width);
  }
});

test('the app in the hero can be read and tapped on all its tabs', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./');
    await page.getByRole('button', { name: 'Halte deinen ersten Moment fest' }).click();
    for (const tab of ['Festhalten', 'Journal', 'Berichte', 'Kompetenzen']) {
      await page.locator('.live-app').getByRole('button', { name: tab, exact: true }).click();
      expect(await problems(page, 'hero app'), `${tab} at ${width}px`).toEqual([]);
    }
  }
});

test('the dots of "Überall." never touch the p of "passiert."', async ({ page }) => {
  for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    const gap = await page.locator('.hero h1').evaluate(el => {
      const last = el.querySelector('em')!;
      const size = parseFloat(getComputedStyle(el).fontSize);
      const pen = document.createElement('canvas').getContext('2d')!;
      const measure = (node: Element, text: string) => {
        const style = getComputedStyle(node);
        pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        return pen.measureText(text);
      };
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
      const baselines = lineHeight + parseFloat(getComputedStyle(last).marginTop);
      return (baselines - measure(el, 'p').actualBoundingBoxDescent - measure(last, 'Ü').actualBoundingBoxAscent) / size;
    });
    expect(gap, `${width}px`).toBeGreaterThan(0);
  }
});

test('on a phone the menu stays in reach and names every page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await page.evaluate(() => window.scrollTo({ top: 2500, behavior: 'instant' }));
  await page.getByRole('button', { name: 'Menü' }).click();
  const menu = page.locator('.shell-nav');
  await expect(menu).toBeInViewport({ ratio: 1 });
  await expect(menu.getByRole('link')).toHaveText(['Startseite', 'App-Einblicke', 'Free & Plus', 'Version 1.0', 'Hilfe', 'Datenschutz', 'Demo']);
  await menu.getByRole('link', { name: 'Datenschutz' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Deine Daten.');
});

test('the first screen says what Lernspur is and offers the demo', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.hero-description')).toContainText('Lernjournal fürs iPhone');
  await expect(page.locator('.hero')).toContainText('noch nicht im App Store');
  await expect(page.getByRole('button', { name: 'Halte deinen ersten Moment fest' })).toBeInViewport({ ratio: 1 });
  // On a phone the link to the demo's own page is in the menu.
  const menu = page.getByRole('button', { name: 'Menü' });
  if (await menu.isVisible()) { await menu.click(); await page.locator('.shell-nav').getByRole('link', { name: 'Demo' }).click(); }
  else await page.locator('.hero').getByRole('link', { name: 'Ganze Demo öffnen' }).filter({ visible: true }).click();
  await expect(page.locator('#capture-text')).toBeVisible();
});
