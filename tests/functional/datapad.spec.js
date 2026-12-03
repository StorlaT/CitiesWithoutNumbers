import { test, expect } from '@playwright/test';

async function openDesktopDatapad(page) {
  await page.goto('/');
  await page.locator('[data-hotspot-id="datapad"]').click();
  await expect(page.getByRole('dialog', { name: 'Datapad' })).toBeVisible();
}

test('DP-01-001 desktop datapad hotspot opens physical inactive housing', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad scenario');
  await openDesktopDatapad(page);

  await expect(page.locator('.viewer--datapad')).toBeVisible();
  await expect(page.locator('.datapad')).toBeVisible();
  await expect(page.locator('.datapad__housing')).toBeVisible();
  await expect(page.locator('.datapad__screen')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Inactive datapad screen' })).toBeVisible();
  await expect(page.locator('[data-viewer-content]')).not.toContainText(/character|biography|dossier/i);

  const geometry = await page.locator('.datapad').evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const housing = element.querySelector('.datapad__housing');
    const screen = element.querySelector('.datapad__screen');
    const housingRect = housing.getBoundingClientRect();
    const screenRect = screen.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
      housingLoaded: housing.complete && housing.naturalWidth === 1586,
      housingContained: housingRect.left >= rect.left - 1 && housingRect.right <= rect.right + 1,
      screenWithinHousing: screenRect.left >= housingRect.left && screenRect.right <= housingRect.right && screenRect.top >= housingRect.top && screenRect.bottom <= housingRect.bottom,
      clipPath: getComputedStyle(screen).clipPath
    };
  });
  expect(geometry.width / geometry.height).toBeCloseTo(1586 / 992, 2);
  expect(geometry.housingLoaded).toBe(true);
  expect(geometry.housingContained).toBe(true);
  expect(geometry.screenWithinHousing).toBe(true);
  expect(geometry.clipPath).not.toBe('none');

  const scroll = await page.evaluate(() => ({
    x: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    y: document.documentElement.scrollHeight <= document.documentElement.clientHeight
  }));
  expect(scroll.x).toBe(true);
  expect(scroll.y).toBe(true);
});

test('DP-01-002 datapad Escape closes and restores hotspot focus', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad scenario');
  await openDesktopDatapad(page);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('[data-hotspot-id="datapad"]')).toBeFocused();
});

test('DP-01-003 datapad close control restores initiating focus repeatedly', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad scenario');
  const hotspot = page.locator('[data-hotspot-id="datapad"]');

  for (let index = 0; index < 2; index += 1) {
    await openDesktopDatapad(page);
    await expect(page.locator('[data-viewer-close]')).toBeFocused();
    await page.locator('[data-viewer-close]').click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(hotspot).toBeFocused();
  }
});

test('DP-01-004 mobile hamburger opens contained datapad housing', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('Mobile') && testInfo.project.name !== 'Desktop Chromium', 'Mobile datapad scenario');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();

  await expect(page.getByRole('dialog', { name: 'Datapad' })).toBeVisible();
  await expect(page.locator('.datapad')).toBeVisible();
  await expect(page.locator('.datapad__lite')).toBeVisible();
  await expect(page.locator('.datapad__lite-screen')).toBeVisible();

  const contained = await page.locator('.datapad').evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return rect.left >= 0 && rect.right <= window.innerWidth && rect.top >= 0 && rect.bottom <= window.innerHeight;
  });
  expect(contained).toBe(true);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('.mobile-header__menu-toggle')).toBeFocused();
});

test('DP-02-001 opens in standby and activation renders application home', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad lifecycle scenario');
  await openDesktopDatapad(page);

  await expect(page.locator('.datapad__control')).toBeVisible();
  await expect(page.locator('.datapad__control')).toHaveAccessibleName('Activate datapad');
  await expect(page.locator('.datapad-app').first()).toBeHidden();
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).not.toBeVisible();

  await page.locator('.datapad__control').click();
  await expect(page.locator('.datapad__control')).toHaveAccessibleName('Return datapad to home');
  await expect(page.locator('.datapad-app')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Archive Information' })).toBeVisible();
});

test('DP-02-002 navigation, return home and repeated activation are deterministic', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad lifecycle scenario');
  await openDesktopDatapad(page);

  await page.locator('.datapad__control').press('Enter');
  await page.getByRole('button', { name: 'Archive Information' }).click();
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Return to Home' })).toBeVisible();

  await page.locator('.datapad__control').press(' ');
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).toBeVisible();

  await page.locator('.datapad__control').click();
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).toBeVisible();
});

test('DP-02-003 closing and reopening resets standby state', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad lifecycle scenario');
  await openDesktopDatapad(page);

  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Archive Information' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();

  await openDesktopDatapad(page);
  await expect(page.locator('.datapad__control')).toHaveAccessibleName('Activate datapad');
  await expect(page.locator('.datapad-app').first()).toBeHidden();
});

test('DP-02-004 active Journey Lite control shares application state', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('Mobile') && testInfo.project.name !== 'Desktop Chromium', 'Mobile datapad lifecycle scenario');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();

  await expect(page.locator('.datapad__lite-control')).toBeVisible();
  await page.locator('.datapad__lite-control').press('Enter');
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).toBeVisible();

  await page.getByRole('button', { name: 'Archive Information' }).click();
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();
});
