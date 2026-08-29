import {expect, test} from '@playwright/test';

test('mobile Bestimmungsrunde startet und reagiert', async ({page}) => {
  await page.goto('./');
  await expect(page.getByRole('heading', {name: 'Welcher Fisch war das?'})).toBeVisible();
  await page.getByRole('button', {name: /Bestimmung starten/i}).click();
  await expect(page.getByText('Frage 1 von 30')).toBeVisible();
  await expect(page.getByRole('button', {name: /Keine Ahnung/i})).toBeVisible();
  await page.getByRole('button', {name: /Keine Ahnung/i}).click();
  await expect(page.getByText('119 Arten übrig')).toBeVisible();
  await expect(page.getByText(/Frage 2 von 30|Treffer|Nicht weiter trennbar/)).toBeVisible();
});

test('Manifest und Offline-Neuladen funktionieren', async ({context, page}) => {
  await page.goto('./');
  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(manifestHref).toBeTruthy();
  const response = await page.request.get(new URL(manifestHref!, page.url()).href);
  expect(response.ok()).toBe(true);

  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  try {
    await page.reload({waitUntil: 'domcontentloaded'});
    await expect(page.getByRole('heading', {name: 'Welcher Fisch war das?'})).toBeVisible();
    const fishImageAvailable = await page.evaluate(async () => {
      const imageResponse = await fetch('./fish/perch.jpg');
      return imageResponse.ok;
    });
    expect(fishImageAvailable).toBe(true);
  } finally {
    await context.setOffline(false);
  }
});
