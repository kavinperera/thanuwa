import { expect, test } from '@playwright/test';
import { open, prepare, size, type PageName } from './helpers';

const PAGES: PageName[] = ['home', 'learn', 'songs', 'chords', 'practice', 'community'];

for (const name of PAGES) {
  test(`page ${name}`, async ({ page }, info) => {
    await prepare(page);
    await open(page, info, name);
    await expect(page).toHaveScreenshot(`${name}-${size(info)}.png`, { fullPage: true });
  });
}

test('song player', async ({ page }, info) => {
  await prepare(page);
  await open(page, info, 'songs');
  await page.locator('[data-open="b-grace"]').first().click();
  await page.waitForTimeout(400);
  await expect(page).toHaveScreenshot(`player-${size(info)}.png`);
});

test('add song panel', async ({ page }, info) => {
  await prepare(page);
  await open(page, info, 'songs');
  await page.locator('#openAdd').click();
  await page.waitForTimeout(400);
  await expect(page).toHaveScreenshot(`add-${size(info)}.png`);
});

test('settings', async ({ page }, info) => {
  await prepare(page);
  await open(page, info, 'home');
  await page.locator('#setBtn').click();
  // The language switcher is new (Phase 6); the rest of the panel must still match the prototype.
  await page.addStyleTag({ content: '#setLang{display:none}' });
  await expect(page).toHaveScreenshot(`settings-${size(info)}.png`);
});

test('welcome', async ({ page }, info) => {
  await prepare(page, { welcome: true });
  await open(page, info, 'home');
  await page.locator('#welcome.on').waitFor();
  await expect(page).toHaveScreenshot(`welcome-${size(info)}.png`);
});

test('home tour', async ({ page }, info) => {
  await prepare(page, { tours: true });
  await open(page, info, 'home');
  await page.locator('#tCard').waitFor({ state: 'visible' });
  await page.waitForTimeout(800);
  await expect(page).toHaveScreenshot(`tour-${size(info)}.png`);
});
