import { test, expect } from '@playwright/test';

const origin = 'https://lernspur.alexplatret.com';
const pages = ['', 'walkthrough', 'native', 'release', 'privacy', 'support'];

for (const slug of pages) {
  test(`/${slug} has its metadata, the shared header and footer, and loads nothing from elsewhere`, async ({ page, baseURL }) => {
    const problems: string[] = [];
    const host = new URL(baseURL!).host;
    page.on('pageerror', error => problems.push(error.message));
    page.on('request', request => {
      const url = new URL(request.url());
      if (url.protocol.startsWith('http') && url.host !== host) problems.push(`third party: ${request.url()}`);
    });
    page.on('response', response => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
    await page.goto(`./${slug}`);
    await page.waitForLoadState('load');

    const meta = (name: string) => page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute('content');
    const title = await page.title();
    expect(title).toContain('Lernspur');
    expect((await meta('description'))!.length).toBeGreaterThan(50);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${origin}/${slug}`);
    expect(await meta('og:url')).toBe(`${origin}/${slug}`);
    expect(await meta('og:title')).toBe(title);
    expect(await meta('twitter:card')).toBe('summary_large_image');
    const image = await meta('og:image');
    const size = await page.evaluate(async src => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return [img.naturalWidth, img.naturalHeight];
    }, image!.replace(origin, '.'));
    expect(size).toEqual([1200, 630]);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.locator('.shell-header')).toBeVisible();
    await expect(page.locator('.shell-footer')).toHaveCount(1);
    await expect(page.locator('.shell-nav [aria-current="page"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(problems).toEqual([]);
  });
}

test('every link inside the site leads straight to a page', async ({ page, request }) => {
  const addresses = new Set<string>();
  for (const slug of [...pages, '404']) {
    await page.goto(`./${slug}`);
    const here = new URL('./', page.url()).href;
    for (const link of await page.locator('a[href]').evaluateAll(links => links.map(a => (a as HTMLAnchorElement).href))) {
      const local = link.replace(`${origin}/`, here);
      if (local.startsWith(here)) addresses.add(local);
    }
  }
  expect(addresses.size).toBeGreaterThan(6);
  for (const address of addresses) {
    expect(new URL(address).pathname, address).not.toMatch(/\.html$/);
    const response = await request.get(address, { maxRedirects: 0 });
    expect(response.status(), address).toBe(200);
    const hash = new URL(address).hash.slice(1);
    if (hash && hash !== 'main') expect(await response.text(), address).toContain(`id="${hash}"`);
  }
});

test('the addresses named in the store text keep working', async ({ request }) => {
  for (const file of ['privacy.html', 'support.html', 'release.html', 'native.html', 'walkthrough.html']) {
    expect((await request.get(`./${file}`)).status(), file).toBe(200);
  }
});

test('the 404 page stands on its own at any depth', async ({ request }) => {
  const html = await (await request.get('./404.html')).text();
  expect(html).toContain('Hier führt');
  expect(html).not.toMatch(/(?:src|href)="(?:\.|\/)/);
  expect(html).toContain('<meta name="robots" content="noindex" />');
});

test('robots and sitemap name what is really there', async ({ request }) => {
  expect(await (await request.get('./robots.txt')).text()).toContain(`Sitemap: ${origin}/sitemap.xml`);
  const sitemap = await (await request.get('./sitemap.xml')).text();
  expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]).sort()).toEqual(pages.map(slug => `${origin}/${slug}`).sort());
});

test('only files with a hashed name are cached for long', async ({ request }) => {
  const response = await request.get('./_headers');
  test.skip(!response.ok(), 'Cloudflare reads this file and does not serve it');
  const headers = await response.text();
  const cached = [...headers.matchAll(/^\/(assets\/[^\s*]+)$/gm)].map(match => match[1]);
  expect(cached.length).toBeGreaterThan(3);
  for (const file of cached) expect((await request.get(`./${file}`)).status(), file).toBe(200);
  expect(headers).not.toContain('/assets/*');
});

test('on a phone the menu opens, closes with Escape and leads on', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./privacy');
  const menu = page.locator('.shell-nav');
  await expect(menu).toBeHidden();
  await page.getByRole('button', { name: 'Menü' }).click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await page.getByRole('button', { name: 'Menü' }).click();
  await menu.getByRole('link', { name: 'Free & Plus' }).click();
  await expect(page.locator('#plus')).toBeInViewport();
  // The same link on the home page itself: the page moves and the menu closes behind it.
  await page.goto('./');
  await page.getByRole('button', { name: 'Menü' }).click();
  await menu.getByRole('link', { name: 'Free & Plus' }).click();
  await expect(page.locator('#plus')).toBeInViewport();
  await expect(menu).toBeHidden();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the home page and the demo page can be read', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Überall.');
    await expect(page.locator('.phone-front img')).toBeVisible();
    await expect(page.locator('.story-card')).toHaveCount(4);
    await expect(page.getByRole('button', { name: 'Nächste Funktion' })).toBeHidden();
    await expect(page.locator('.try-start')).toBeHidden();
    await expect(page.locator('.hero-copy').getByRole('link', { name: 'Ganze Demo öffnen' })).toBeVisible();
    await expect(page.locator('main')).toContainText('Bleiben meine Einträge wirklich lokal?');
    await page.goto('./walkthrough');
    await expect(page.locator('.needs-script')).toContainText('JavaScript');
    await expect(page.locator('.still')).toBeVisible();
  });
});
