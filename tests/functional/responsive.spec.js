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
      const geometry = await image.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return { width: rect.width, height: rect.height, naturalWidth: element.naturalWidth, naturalHeight: element.naturalHeight };
      });
      expect(geometry.naturalWidth).toBe(1670);
      expect(geometry.naturalHeight).toBe(942);
      const pixelDelta = Math.abs(geometry.width * 942 - geometry.height * 1670);
      // Cross-multiplication uses source-pixel units; permit at most one rendered CSS pixel.
      const tolerance = Math.max(1, geometry.height);
      expect(pixelDelta).toBeLessThanOrEqual(tolerance);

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
