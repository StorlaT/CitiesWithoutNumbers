import { test } from '@playwright/test';

const output = 'visual-candidates';

for (const [name, width, height] of [
  ['standard-desktop', 1920, 1080],
  ['ultrawide-desktop', 3440, 1440],
  ['mobile-portrait', 390, 844],
  ['mobile-landscape', 844, 390]
]) {
  test(`visual candidate: ${name}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'Desktop Chromium' && !(name.startsWith('mobile') && testInfo.project.name === 'Mobile Chromium'), 'Candidate generated once per representative Chromium project');
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.locator('.room__background').waitFor({ state: 'visible' });
    await page.screenshot({ path: `${output}/${name}.png`, fullPage: true });
  });
}

test('visual candidate: expanded desktop navigation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chromium', 'Candidate uses Desktop Chromium');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.screenshot({ path: `${output}/expanded-desktop-navigation.png`, fullPage: true });
});

test('visual candidate: expanded mobile navigation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Mobile Chromium', 'Candidate uses Mobile Chromium');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.screenshot({ path: `${output}/expanded-mobile-navigation.png`, fullPage: true });
});

test('visual candidate: open object viewer', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chromium', 'Candidate uses Desktop Chromium');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.locator('[data-hotspot-id="scrapbook"]').click();
  await page.getByRole('dialog').waitFor({ state: 'visible' });
  await page.screenshot({ path: `${output}/open-object-viewer.png`, fullPage: true });
});

test('visual candidate: desktop debug mode', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chromium', 'Candidate uses Desktop Chromium');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/?debug=true');
  await page.screenshot({ path: `${output}/desktop-debug-mode.png`, fullPage: true });
});
