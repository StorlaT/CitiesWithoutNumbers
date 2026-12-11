import { test, expect } from '@playwright/test';
import axe from 'axe-core';

async function runAxe(page) {
  await page.addScriptTag({ content: axe.source });
  return page.evaluate(async () => window.axe.run(document, { resultTypes: ['violations'] }));
}

test('REQ-A11Y-001 desktop landing has no automatically detectable axe violations', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop accessibility scenario');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  const results = await runAxe(page);
  expect(results.violations).toEqual([]);
});

test('REQ-A11Y-002 mobile navigation exposes accurate accessible state', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.room')).toHaveAttribute('data-initialized', 'true');
  const toggle = page.locator('.mobile-header__menu-toggle');
  await expect(toggle).toHaveAccessibleName('Open apartment navigation');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveAccessibleName('Close apartment navigation');
  const results = await runAxe(page);
  expect(results.violations).toEqual([]);
});

test('REQ-A11Y-003 open object viewer is named and has no Axe violations', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Viewer accessibility desktop scenario');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.locator('[data-hotspot-id="scrapbook"]').click();

  const dialog = page.getByRole('dialog', { name: 'Scrapbook' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('[data-viewer-close]')).toBeFocused();

  const results = await runAxe(page);
  expect(results.violations).toEqual([]);

  for (let index = 0; index < 5; index += 1) {
    await page.keyboard.press('Tab');
    const contained = await page.evaluate(() => Boolean(document.activeElement?.closest('.viewer')));
    expect(contained).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('[data-hotspot-id="scrapbook"]')).toBeFocused();
});

test('DP-01-A11Y open physical datapad has no Axe violations', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad accessibility scenario');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.locator('[data-hotspot-id="datapad"]').click();
  await expect(page.getByRole('dialog', { name: 'Datapad' })).toBeVisible();
  await expect(page.locator('.datapad')).toBeVisible();

  const results = await runAxe(page);
  expect(results.violations).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('[data-hotspot-id="datapad"]')).toBeFocused();
});

test('DP-033-A11Y populated Character Directory has no Axe violations', async ({ page }, testInfo) => {
  const mobile = testInfo.project.name.includes('Mobile');
  await page.route('**/data/characters.json', (route) => route.fulfill({
    path: 'tests/fixtures/personal-archives/directory-dp033-multiple.json',
    contentType: 'application/json'
  }));
  await page.goto('/');
  if (mobile) {
    await page.locator('.mobile-header__menu-toggle').click();
    await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
  } else {
    await page.locator('[data-hotspot-id="datapad"]').click();
  }
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.locator('.personal-archives__directory-row')).toHaveCount(2);
  const results = await runAxe(page);
  expect(results.violations).toEqual([]);
});
