import { test, expect } from '@playwright/test';

test.describe('Visual candidates pending human approval', () => {
  test('REQ-DESKTOP-002 desktop apartment baseline', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Desktop Chromium', 'Pending approved reference environment');
    await page.goto('/');
    await expect(page.locator('.room__background')).toBeVisible();
  });

  test('REQ-MOBILE-003 mobile landing baseline', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Mobile Chromium', 'Pending approved reference environment');
    await page.goto('/');
    await expect(page.locator('.mobile-header')).toBeVisible();
  });
});
