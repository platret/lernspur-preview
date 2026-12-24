import { test, expect, type Page } from '@playwright/test';
import { graphicsChip } from './graphics';

const begin = (page: Page) => page.getByRole('button', { name: 'Halte deinen ersten Moment fest' }).click();
const save = (page: Page) => page.locator('.phone-scene').getByRole('button', { name: 'Moment festhalten' });
/** The page glides when something is scrolled into view, and a tap on a slow machine lands beside a button that still moves. */
const tapSave = async (page: Page) => {
  await expect(page.locator('.hero')).toHaveClass(/is-settled/);
  await save(page).evaluate(button => button.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await save(page).click();
};

for (const chip of [true, false]) {
  test(`a note written in the hero lands in the journal ${chip ? 'of the 3D phone' : 'of the still phone'} and is not stored`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
    await graphicsChip(page, chip);
    await page.goto('./');
    await begin(page);
    await expect(page.locator('.try-privacy')).toHaveText('Demo: Nichts wird gespeichert oder gesendet.');
    await expect(save(page)).toBeDisabled();
    await page.getByLabel('DEINE NOTIZ').fill('Heute einen <b>Fehler</b> selbst gefunden.');
    await expect(page.getByRole('button', { name: 'Im Betrieb' })).toBeDisabled();
    await tapSave(page);
    await expect(page.locator('.try-status')).toContainText('Dein Moment ist im Journal.');
    await expect(page.locator('.capture-card').first()).toContainText('Heute einen <b>Fehler</b> selbst gefunden.');
    await expect(page.locator('.capture-card')).toHaveCount(4);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(problems).toEqual([]);
  });
}

test('saving is said once, in the moment of the tap, and nothing covers the journal', async ({ page }) => {
  await page.goto('./');
  await begin(page);
  await page.getByRole('button', { name: 'Im Betrieb' }).click();
  const said = await save(page).evaluate(async (button: HTMLButtonElement) => {
    button.click();
    await new Promise(requestAnimationFrame);
    return document.querySelector('.try-status')!.textContent;
  });
  expect(said).toContain('Dein Moment ist im Journal.');
  await expect(page.locator('.capture-card').first()).toBeVisible();
  await expect(page.locator('.toast')).toHaveCount(0);
});

test('the text beside the phone fits what the phone shows', async ({ page }) => {
  await page.goto('./');
  await begin(page);
  const app = page.locator('.live-app');
  const guide = page.locator('.try-status');
  await app.locator('#photo-input').setInputFiles('public/app-icon.png');
  await expect(guide).toContainText('Moment festhalten');
  await expect(page.getByRole('button', { name: 'Im Betrieb' })).toBeEnabled();
  await app.getByRole('button', { name: 'Foto entfernen' }).click();
  await expect(guide).toContainText('Was hast du heute gemacht?');
  await app.getByRole('button', { name: 'Kompetenzen', exact: true }).click();
  await expect(guide).toContainText('Schau dich um.');
  await app.getByRole('button', { name: 'Festhalten', exact: true }).click();
  await expect(guide).toContainText('Was hast du heute gemacht?');
  // Whoever starts the next note right after saving stays with it.
  await page.getByLabel('DEINE NOTIZ').fill('Erste Notiz.');
  await tapSave(page);
  await page.getByLabel('DEINE NOTIZ').fill('Gleich die nächste.');
  await page.waitForTimeout(800);
  await expect(guide).toContainText('Moment festhalten');
  await expect(page.getByLabel('DEINE NOTIZ')).toHaveValue('Gleich die nächste.');
});

test('an example fills the note, and one can start over', async ({ page }) => {
  await page.goto('./');
  await begin(page);
  await page.getByRole('button', { name: 'Im ÜK' }).click();
  await expect(page.getByLabel('DEINE NOTIZ')).toHaveValue(/Netzwerkkabel/);
  await tapSave(page);
  await expect(page.locator('.capture-card').first()).toContainText('Netzwerkkabel');
  await page.getByRole('button', { name: 'Noch einen Moment festhalten' }).click();
  await expect(page.getByLabel('DEINE NOTIZ')).toHaveValue('');
  await expect(page.locator('.try-status')).toContainText('Was hast du heute gemacht?');
});

test('the hero works with the keyboard alone and with reduced motion', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.startsWith('iphone'), 'No Tab key on a phone');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.getByRole('button', { name: 'Halte deinen ersten Moment fest' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('DEINE NOTIZ')).toBeFocused();
  await expect(page.locator('.hero')).toHaveClass(/is-settled/);
  await page.keyboard.type('Mit der Tastatur geschrieben.');
  for (let i = 0; i < 8 && !await save(page).evaluate(button => button.matches(':focus')); i++) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  const note = page.locator('.capture-card').filter({ hasText: 'Mit der Tastatur geschrieben.' });
  await expect(note).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(note).toBeFocused();
});

test('a new report fits the phone in the hero', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./');
    await begin(page);
    await page.locator('.live-app').getByRole('button', { name: 'Berichte', exact: true }).click();
    await page.locator('.live-app').getByRole('button', { name: 'Lernbericht erstellen' }).click();
    expect(await page.locator('.phone-content').evaluate(el => el.scrollWidth - el.clientWidth), `${width}px`).toBe(0);
  }
});

test('the app is loaded only when someone wants to write', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', request => { if (/\/(hero-app|demo)-/.test(request.url())) scripts.push(request.url()); });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  expect(scripts).toEqual([]);
  await begin(page);
  await expect(page.getByLabel('DEINE NOTIZ')).toBeVisible();
  expect(scripts.length).toBeGreaterThan(0);
});

test('the path from note to report has its four pictures and leads to the demo and the sample', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.path-steps > li')).toHaveCount(4);
  for (const picture of await page.locator('.path-steps img').all()) {
    await picture.scrollIntoViewIfNeeded();
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(720);
  }
  await expect(page.locator('.path').getByRole('link', { name: 'Anderes Beispiel als PDF' })).toHaveAttribute('href', './native/beispiel-lernbericht.pdf');
  await page.locator('.path').getByRole('link', { name: 'Ganze Demo öffnen' }).click();
  await expect(page.locator('#capture-text')).toBeVisible();
});

test('on a phone the pictures of the path keep their place free, so a jump further down does not end too early', async ({ page }) => {
  let deliver = () => {};
  const held = new Promise<void>(resolve => { deliver = resolve; });
  await page.route('**/screens/path/*', async route => { await held; await route.continue(); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const pictures = page.locator('.path-steps img');
  const places = () => pictures.evaluateAll(all => all.map(el => Math.round(el.getBoundingClientRect().height)));
  await pictures.first().scrollIntoViewIfNeeded();
  const before = await places();
  deliver();
  for (const picture of await pictures.all()) {
    await picture.scrollIntoViewIfNeeded();
    await expect.poll(() => picture.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  }
  expect(before).toEqual(await places());
});
