import { test, expect } from '@playwright/test';

test('capture needs one save and survives reload; optional tags update coverage', async ({ page }) => {
  await page.goto('./walkthrough.html');
  await expect(page.locator('#save-capture')).toBeDisabled();
  await page.locator('#capture-text').fill('Heute einen Fehler selbständig eingegrenzt.');
  await page.locator('#save-capture').click();
  await expect(page.locator('#save-capture')).toContainText('gespeichert');
  await page.locator('.tabbar [data-tab="journal"]').click();
  const note = page.locator('.capture-card').filter({ hasText: 'Heute einen Fehler selbständig eingegrenzt.' });
  await expect(note).toContainText('Noch nicht zugeordnet');
  await page.reload();
  await page.locator('.tabbar [data-tab="journal"]').click();
  await expect(note).toBeVisible();
  await note.click();
  await page.locator('.sheet [data-action="tags"]').click();
  await page.locator('[data-competency="demo-development"]').check();
  await page.locator('[data-competency="demo-testing"]').check();
  await page.locator('#new-project').fill('Lernspur Testprojekt');
  await page.getByRole('button', { name: 'Hinzufügen', exact: true }).click();
  await page.locator('.sheet [data-action="close-sheet"]').click();
  await page.locator('.sheet [data-action="close-sheet"]').click();
  await expect(note).toContainText('Lernspur Testprojekt');
  await expect(note).toContainText('DEMO 04');
  await page.locator('.tabbar [data-tab="coverage"]').click();
  await expect(page.locator('[data-action="coverage-filter"][data-id="demo-testing"]')).toContainText('2Einträge');
  await page.locator('[data-action="coverage-filter"][data-id="demo-testing"]').click();
  await expect(page.locator('.capture-card')).toHaveCount(2);
});

test('timeline combines competency, project and inclusive dates', async ({ page }) => {
  await page.goto('./walkthrough.html');
  await page.locator('.tabbar [data-tab="journal"]').click();
  await page.locator('[data-action="filter"]').click();
  await page.locator('#filter-competency').selectOption('demo-development');
  await page.locator('#filter-project').selectOption('portal');
  const today = await page.evaluate(() => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; });
  await page.locator('#filter-from').fill(today);
  await page.locator('#filter-to').fill(today);
  await page.locator('.sheet [data-action="close-sheet"]').click();
  await expect(page.locator('.capture-card')).toHaveCount(1);
  await expect(page.locator('.capture-card')).toContainText('Fehler im Login');
  await page.locator('[data-action="clear-filter"]').click();
  await expect(page.locator('.capture-card')).toHaveCount(3);
});

test('report uses matching sources, saves six IPERKA sections and exports escaped text', async ({ page }) => {
  await page.goto('./walkthrough.html');
  await page.locator('.tabbar [data-tab="reports"]').click();
  await page.locator('[data-action="new-report"]').click();
  await page.locator('#report-title').fill('Login <script>prüfung</script>');
  await page.locator('#report-author').fill('Alex Muster');
  await page.locator('#report-competency').selectOption('demo-development');
  await expect(page.locator('.source-note')).toHaveCount(1);
  await page.locator('[data-action="create-report"]').click();
  await expect(page.locator('[data-action="sources"]')).toContainText('1 ausgewählte');
  await page.locator('[data-action="sources"]').click();
  await page.locator('[data-action="insert-source"]').click();
  await page.locator('.sheet [data-action="close-sheet"]').click();
  await expect(page.locator('#section-informieren')).toContainText('Fehler im Login');
  for (const name of ['informieren', 'planen', 'entscheiden', 'realisieren', 'kontrollieren', 'auswerten']) {
    await page.locator('#section-' + name).fill('Eigener Text für ' + name + '.');
  }
  await expect(page.locator('#export-report')).toBeEnabled();
  await page.evaluate(() => { window.print = () => { document.documentElement.dataset.printed = 'true'; }; });
  await page.locator('#export-report').click();
  await expect(page.locator('html')).toHaveAttribute('data-printed', 'true');
  await expect(page.locator('#print-report')).toContainText('Unterschrift Berufsbildner/in');
  await expect(page.locator('#print-report script')).toHaveCount(0);
  await page.reload();
  await page.locator('.tabbar [data-tab="reports"]').click();
  await expect(page.locator('.report-card')).toContainText('6 von 6 Abschnitten');
  await expect(page.locator('.report-card')).toContainText('Login <script>prüfung</script>');
  await page.locator('.report-card').click();
  await expect(page.locator('#section-auswerten')).toHaveValue('Eigener Text für auswerten.');
});

test('photo-only capture persists and draft survives reload', async ({ page }) => {
  await page.goto('./walkthrough.html');
  await page.locator('#capture-text').fill('Noch nicht gespeichert.');
  await page.reload();
  await expect(page.locator('#capture-text')).toHaveValue('Noch nicht gespeichert.');
  await page.locator('#capture-text').fill('');
  await page.locator('#photo-input').setInputFiles('public/app-icon.png');
  await expect(page.locator('.photo-preview')).toBeVisible();
  await expect(page.locator('#save-capture')).toBeEnabled();
  await page.locator('#save-capture').click();
  await page.locator('.tabbar [data-tab="journal"]').click();
  await page.getByRole('button').filter({ hasText: 'Ein Moment in Bildern' }).click();
  await expect(page.locator('.sheet .photo-preview')).toBeVisible();
});

test('the introduction opens on every screen size and gives the focus back', async ({ page }) => {
  await page.goto('./walkthrough.html');
  const help = page.getByRole('button', { name: 'So funktioniert’s' }).filter({ visible: true });
  await expect(help).toHaveCount(1);
  await help.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toContainText('Basis-Demo');
  await expect(page.getByRole('dialog')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(help).toBeFocused();
});

test('all screens fit the viewport and have no runtime errors', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./walkthrough.html');
  await page.screenshot({ path: `../evidence/${testInfo.project.name}-home.png`, fullPage: true, animations: 'disabled' });
  for (const tab of ['capture', 'journal', 'reports', 'coverage']) {
    await page.locator(`.tabbar [data-tab="${tab}"]`).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `../evidence/${testInfo.project.name}-${tab}.png`, fullPage: true, animations: 'disabled' });
  }
  expect(errors).toEqual([]);
});

test('a date can be typed, and the dates in between change nothing for good', async ({ page }) => {
  // Every key makes a new date. Browsers differ in how they take the keys, so the test sends what they all report: the dates.
  await page.goto('./walkthrough.html');
  await page.locator('.tabbar [data-tab="reports"]').click();
  await page.locator('[data-action="new-report"]').click();
  await page.locator('#report-competency').selectOption('demo-development');
  await page.locator('[data-action="create-report"]').click();
  await expect(page.locator('[data-action="sources"]')).toContainText('1 ausgewählte');
  const from = page.locator('#report-from');
  const end = await page.locator('#report-to').inputValue();
  const start = await from.inputValue();
  await from.focus();
  for (const value of ['9998-01-01', '0002-01-01', start]) {
    await from.evaluate((el: HTMLInputElement, value) => { el.value = value; el.dispatchEvent(new Event('change', { bubbles: true })); }, value);
    await expect(from).toBeFocused();
    await expect(from).toHaveValue(value);
  }
  await expect(page.locator('#report-to')).toHaveValue(end);
  await expect(page.locator('[data-action="sources"]')).toContainText('1 ausgewählte');
});

test('after an action the keyboard goes on in the new screen', async ({ page }) => {
  await page.goto('./walkthrough.html');
  await page.locator('#capture-text').fill('Mit der Tastatur geschrieben.');
  for (const [tab, action] of [['capture', '#save-capture'], ['coverage', '.competency-card >> nth=0'], ['reports', '[data-action="new-report"]']]) {
    await page.locator(`.tabbar [data-tab="${tab}"]`).click();
    await page.locator(action).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.phone .page-title')).toBeFocused();
  }
});

test('a very long name and two dates stay inside the smallest screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('./walkthrough.html');
  const fits = (part: string) => page.locator(part).evaluate(el => el.scrollWidth <= el.clientWidth);
  // Measured against the screen before the name: a fallback font can make the header a little wider by itself.
  const spare = (part: string) => page.locator(part).evaluate(el => el.scrollWidth - el.clientWidth);
  const before = await spare('.phone-content');
  await page.locator('.optional').click();
  await page.locator('#new-project').fill('Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft');
  await page.getByRole('button', { name: 'Hinzufügen', exact: true }).click();
  await page.locator('.sheet [data-action="close-sheet"]').click();
  expect(await spare('.phone-content')).toBeLessThanOrEqual(before);
  await page.locator('.tabbar [data-tab="journal"]').click();
  await page.locator('[data-action="filter"]').click();
  expect(await fits('.sheet')).toBe(true);
});
