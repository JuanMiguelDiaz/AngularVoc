import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('create, edit, quiz, persist, export and delete vocabulary', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Dein Open-Source Vokabeltrainer' })).toBeVisible();
  await expect(page.locator('#subtitle')).toHaveCSS('opacity', '1');
  await page.screenshot({ path: testInfo.outputPath('landing.png') });
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'German as sample' })).toBeVisible();
  await page.getByPlaceholder('Schreib hier...').fill('Migration check');
  await page.getByRole('button', { name: 'Fach hinzufügen', exact: true }).click();
  await expect(page).toHaveURL(/addItem\/Migration/);
  await page.locator('textarea').nth(0).fill('hola');
  await page.locator('textarea').nth(1).fill('hello');
  await page.getByRole('button', { name: 'Speichern', exact: true }).click();
  await expect(page.getByText('1 gerade hinzugefügt')).toBeVisible();
  await page.getByRole('button', { name: 'Zurück zur Übersicht', exact: true }).click();
  const subject = page.locator('.subjectBox').filter({ has: page.getByRole('heading', { name: 'Migration check', exact: true }) });
  await expect(subject.getByRole('link', { name: 'Alle anschauen' })).toHaveAttribute('href', /\/items\/Migration%20check$/);
  await subject.getByText('Alle anschauen').click();
  await expect(page.getByText('Kärtchenliste | 1 Kärtchen')).toBeVisible();
  await page.getByRole('button', { name: 'Bearbeiten', exact: true }).click();
  await page.locator('textarea').nth(0).fill('bonjour');
  await page.getByRole('button', { name: 'Speichern & zurück' }).click();
  await expect(page.locator('td[data-title=Question]').filter({hasText: 'bonjour'})).toBeVisible();
  await page.getByRole('button', { name: 'Zurück zur Übersicht', exact: true }).click();
  await subject.getByRole('button', { name: 'Quiz', exact: true }).click();
  await page.locator('textarea:not([disabled])').fill('hello');
  await page.getByRole('button', { name: 'Vergleichen' }).click();
  await expect(page.getByRole('heading', { name: 'Klasse, du bist fertig hier!' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to overview' }).click();
  await expect(subject.getByText('0 fällig')).toBeVisible();
  await page.reload();
  await expect(subject.getByText('0 fällig')).toBeVisible();
  await expect(page.locator('.subjectContainer')).toHaveCSS('opacity', '1');
  await page.screenshot({ path: testInfo.outputPath('subjects.png'), fullPage: true });
  const downloading = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Export' }).click();
  const download = await downloading;
  const data = JSON.parse(await readFile((await download.path())!, 'utf8'));
  const item = Object.values(data).find((item: any) => item.subject === 'Migration check') as any;
  expect(item.question).toBe('bonjour');
  expect(item.phase).toBe(2);
  await subject.getByText('Alle anschauen').click();
  await page.getByRole('button', { name: 'Bearbeiten', exact: true }).click();
  await page.getByRole('button', { name: 'Löschen', exact: true }).click();
  await expect(page.getByText('Kärtchenliste | 0 Kärtchen')).toBeVisible();
  expect(errors).toEqual([]);
});

test('CSV and JSON imports finish before the overview refreshes', async ({ page }) => {
  await page.goto('./subjects');
  await page.locator('input[type=file]').setInputFiles({
    name: 'vocabulary.csv', mimeType: 'text/csv',
    buffer: Buffer.from('uno,one,CSV import,,,1,2020-01-01,2020-01-01\n')
  });
  await expect(page.getByRole('heading', { name: 'CSV import', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'CSV import', exact: true })).toBeVisible();
  await page.locator('input[type=file]').setInputFiles({
    name: 'vocabulary.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ 1: { question: 'dos', answer: 'two', subject: 'JSON import', phase: 1, due: '2020-01-01' } }))
  });
  await expect(page.getByRole('heading', { name: 'JSON import', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'CSV import', exact: true })).toHaveCount(0);
  await page.locator('input[type=file]').setInputFiles({
    name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{')
  });
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'JSON import', exact: true })).toBeVisible();
  await page.goto('./editItem/JSON%20import/999');
  await expect(page.getByText('Dieses Kärtchen wurde nicht gefunden.')).toBeVisible();
  await page.getByRole('link', { name: 'AngularVoc' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Dein Open-Source Vokabeltrainer' })).toBeVisible();
});

test('direct links survive a refresh on the static Pages host', async ({ page }) => {
  await page.goto('./subjects');
  await expect(page.getByRole('heading', { name: 'German as sample' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'German as sample' })).toBeVisible();
});

test('Pages service worker provides offline navigation', async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== 'pages-desktop');
  test.setTimeout(60000);
  await page.goto('./');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>(resolve => navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }));
    }
  });
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'German as sample' })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'German as sample' })).toBeVisible();
  await context.setOffline(false);
});


test('native scroll effects reveal content and respect reduced motion', async ({ page }, testInfo) => {
  await page.goto('./');
  const area = page.locator('.area').first();
  await area.scrollIntoViewIfNeeded();
  await expect(area).toHaveCSS('opacity', '1');
  await page.screenshot({ path: testInfo.outputPath('landing-content.png') });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(area).toHaveCSS('opacity', '1');
  await expect(area).toHaveCSS('transform', 'none');
});
