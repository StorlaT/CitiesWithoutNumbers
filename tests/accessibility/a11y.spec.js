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
  const toggle = page.locator('.mobile-header__menu-toggle');
  await expect(toggle).toHaveAccessibleName('Open apartment navigation');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveAccessibleName('Close apartment navigation');
  const results = await runAxe(page);
  expect(results.violations).toEqual([]);
});
