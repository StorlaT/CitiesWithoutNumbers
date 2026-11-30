import { test, expect } from '@playwright/test';

const destinations = [
  ['scrapbook', 'Scrapbook'],
  ['datapad', 'Datapad'],
  ['computer-terminal', 'Computer'],
  ['kitsune-sculpture', 'Datapad'],
  ['bed', 'Bed'],
  ['city-window', 'City View']
];

for (const [id, title] of destinations) {
  test(`REQ-HOTSPOT-${id} pointer activation opens ${title}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes('Mobile'), 'Desktop pointer hotspot scenario');
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');

    const hotspot = page.locator(`[data-hotspot-id="${id}"]`);
    await expect(hotspot).toBeVisible({ timeout: 10_000 });
    await hotspot.click({ position: { x: 2, y: 2 } });

    const dialog = page.getByRole('dialog', { name: title });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(hotspot).toBeFocused();
  });
}
