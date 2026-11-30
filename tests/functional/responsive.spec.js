import { test, expect } from '@playwright/test';

const viewports = [
  [1280, 720, 'desktop'], [1366, 768, 'desktop'], [1920, 1080, 'desktop'],
  [2560, 1440, 'desktop'], [3440, 1440, 'desktop'], [1024, 768, 'desktop'],
  [768, 1024, 'mobile'], [390, 844, 'mobile'], [844, 390, 'mobile']
];

for (const [width, height, mode] of viewports) {
  test(`REQ-RESPONSIVE-${width}x${height}-${mode}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Desktop Chromium', 'Complete matrix runs once in Desktop Chromium');
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.locator('.room')).toHaveAttribute('data-interaction-mode', mode);

    const image = page.locator('.room__background');
    await expect(image).toBeVisible();

    if (mode === 'desktop') {
      const ratio = await image.evaluate((element) => element.getBoundingClientRect().width / element.getBoundingClientRect().height);
      expect(ratio).toBeCloseTo(1672 / 941, 3);

      const scroll = await page.evaluate(() => ({
        x: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        y: document.documentElement.scrollHeight <= document.documentElement.clientHeight
      }));
      expect(scroll.x).toBe(true);
      expect(scroll.y).toBe(true);
    } else {
      await expect(page.locator('.mobile-header')).toBeVisible();
      await expect(page.locator('.mobile-header__menu-toggle')).toBeInViewport();
      await expect(page.locator('.room__hotspots')).toBeHidden();
    }
  });
}
