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

test('visual candidate: standard desktop opening spread', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chromium', 'Candidate uses Desktop Chromium');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.locator('[data-hotspot-id="scrapbook"]').click();
  await page.locator('.scrapbook').waitFor({ state: 'visible' });
  await page.screenshot({ path: 'visual-candidates/scrapbook-opening-desktop.png', fullPage: true });
});

test('visual candidate: standard desktop memory spread', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chromium', 'Candidate uses Desktop Chromium');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.locator('[data-hotspot-id="scrapbook"]').click();
  await page.locator('.scrapbook').waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Next scrapbook spread or page' }).click();
  await page.screenshot({ path: 'visual-candidates/scrapbook-memory-desktop.png', fullPage: true });
});

test('visual candidate: mobile portrait title page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Mobile Chromium', 'Candidate uses Mobile Chromium');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Scrapbook' }).click();
  await page.locator('.scrapbook').waitFor({ state: 'visible' });
  await page.screenshot({ path: 'visual-candidates/scrapbook-title-mobile-portrait.png', fullPage: true });
});

test('visual candidate: physical desktop opening spread', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chromium', 'Candidate uses Desktop Chromium');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.locator('[data-hotspot-id="scrapbook"]').click();
  await page.locator('.scrapbook__book').waitFor({ state: 'visible' });
  await page.screenshot({ path: 'visual-candidates/phase42-opening-desktop.png', fullPage: true });
});

test('visual candidate: physical desktop memory spread', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chromium', 'Candidate uses Desktop Chromium');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.locator('[data-hotspot-id="scrapbook"]').click();
  await page.locator('.scrapbook__book').waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();
  await page.screenshot({ path: 'visual-candidates/phase42-memory-desktop.png', fullPage: true });
});

test('visual candidate: physical mobile title page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Mobile Chromium', 'Candidate uses Mobile Chromium');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Scrapbook' }).click();
  await page.locator('.scrapbook__book').waitFor({ state: 'visible' });
  await page.screenshot({ path: 'visual-candidates/phase42-title-mobile.png', fullPage: true });
});

test('visual candidate: Phase 4.2.1 desktop enlarged photograph', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chromium', 'Candidate uses Desktop Chromium');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await page.locator('[data-hotspot-id="scrapbook"]').click();
  await page.locator('.scrapbook__book').waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();
  await page.getByRole('button', { name: 'Enlarge photograph: A Rare Quiet Moment' }).click();
  await page.locator('.scrapbook-photo-viewer').waitFor({ state: 'visible' });
  await page.screenshot({ path: 'visual-candidates/phase421-desktop-enlarged-photo.png', fullPage: true });
});

test('visual candidate: Phase 4.2.1 mobile memory photograph', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Mobile Chromium', 'Candidate uses Mobile Chromium');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Scrapbook' }).click();
  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();
  await page.locator('.scrapbook__book').waitFor({ state: 'visible' });
  await page.screenshot({ path: 'visual-candidates/phase421-mobile-memory.png', fullPage: true });
});
