import { test, expect } from '@playwright/test';

test('REQ-DESKTOP-001 desktop apartment initializes and hides page scrolling', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: "Vespor's apartment" })).toBeAttached();
  await expect(page.locator('.room__background')).toBeVisible();
  await expect(page.locator('.room__hotspot:not([disabled])')).toHaveCount(3);

  const layout = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    overflowY: document.documentElement.scrollHeight <= document.documentElement.clientHeight,
    image: document.querySelector('.room__background').getBoundingClientRect().toJSON()
  }));
  expect(layout.overflowX).toBe(true);
  expect(layout.overflowY).toBe(true);
  expect(layout.image.width / layout.image.height).toBeCloseTo(1.5, 2);
});

test('REQ-HOTSPOT-007 only enabled objects receive normal navigation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/');
  await expect(page.locator('[data-hotspot-id="computer-terminal"]')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('[data-hotspot-id="scrapbook"]')).toBeVisible();
  await expect(page.locator('[data-hotspot-id="datapad"]')).toBeVisible();
  await expect(page.locator('[data-hotspot-id="city-window"]')).toHaveCount(0);
  await expect(page.locator('[data-hotspot-id="bed"]')).toHaveCount(0);
});

test('REQ-VIEWER-001 scrapbook opens and closes with Escape', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/');
  const button = page.locator('[data-hotspot-id="scrapbook"]');
  await button.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Scrapbook' })).toBeVisible();
  await expect(dialog).toContainText('No campaign records');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(button).toBeFocused();
});

test('REQ-DEBUG-001 debug mode displays boundaries and disabled states', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/?debug=true');
  await expect(page.locator('.room')).toHaveClass(/room--debug/);
  await expect(page.locator('[data-room-coordinates]')).toBeVisible();
  await expect(page.locator('[data-hotspot-id="bed"]')).toBeDisabled();
  await expect(page.locator('[data-hotspot-id="city-window"]')).toBeDisabled();
});
