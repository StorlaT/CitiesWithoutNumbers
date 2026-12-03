import { test, expect } from '@playwright/test';

test('REQ-MOBILE-001 hamburger navigation uses enabled destinations', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('Mobile') && testInfo.project.name !== 'Desktop Chromium', 'Mobile scenario');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#mobile-navigation .mobile-navigation__button')).toHaveCount(6, { timeout: 10_000 });

  const toggle = page.locator('.mobile-header__menu-toggle');
  await expect(toggle).toHaveAccessibleName('Open apartment navigation');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveAccessibleName('Close apartment navigation');

  const nav = page.locator('#mobile-navigation');
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('button')).toHaveCount(6, { timeout: 10_000 });
  await nav.getByRole('button', { name: 'Datapad' }).click();
  await expect(nav).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toHaveAccessibleName('Open apartment navigation');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Datapad' })).toBeVisible();
  await expect(page.locator('.viewer--datapad .datapad')).toBeVisible();
});

test('REQ-MOBILE-002 Escape closes open mobile menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#mobile-navigation .mobile-navigation__button')).toHaveCount(6, { timeout: 10_000 });
  const toggle = page.locator('.mobile-header__menu-toggle');
  await toggle.click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mobile-navigation')).toBeHidden();
  await expect(toggle).toBeFocused();
});
