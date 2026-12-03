import { test, expect } from '@playwright/test';

test('REQ-DESKTOP-001 desktop apartment initializes and hides page scrolling', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: "Vespor's apartment" })).toBeAttached();
  await expect(page.locator('.room__background')).toBeVisible();
  await expect(page.locator('.room__hotspot:not([disabled])')).toHaveCount(6, { timeout: 10_000 });

  const layout = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    overflowY: document.documentElement.scrollHeight <= document.documentElement.clientHeight,
    image: document.querySelector('.room__background').getBoundingClientRect().toJSON()
  }));
  expect(layout.overflowX).toBe(true);
  expect(layout.overflowY).toBe(true);
  expect(layout.image.width).toBeGreaterThan(0);
  expect(layout.image.height).toBeGreaterThan(0);
});

test('REQ-HOTSPOT-007 all approved enabled objects receive normal navigation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/');
  await expect(page.locator('.room')).toHaveAttribute('data-initialized', 'true');

  for (const id of ['computer-terminal', 'scrapbook', 'datapad', 'kitsune-sculpture', 'bed', 'city-window']) {
    await expect(page.locator(`[data-hotspot-id="${id}"]`)).toBeVisible({ timeout: 10_000 });
  }

  await expect(page.locator('.room__hotspot:not([disabled])')).toHaveCount(6, { timeout: 10_000 });
});

test('REQ-MOBILE-003 shared hamburger opens without shifting the apartment canvas', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/');
  const canvas = page.locator('.room__canvas');
  const before = await canvas.boundingBox();

  const toggle = page.locator('.mobile-header__menu-toggle');
  await toggle.click();
  await expect(page.locator('#mobile-navigation')).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');

  const after = await canvas.boundingBox();
  expect(after).toEqual(before);
});

test('REQ-HOTSPOT-009 hotspot boundaries remain aligned after resizing', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/');
  const hotspot = page.locator('[data-hotspot-id="computer-terminal"]');
  await expect(hotspot).toBeVisible({ timeout: 10_000 });

  const imageBoxBefore = await page.locator('.room__background').boundingBox();
  const hotspotBoxBefore = await hotspot.boundingBox();
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(hotspot).toBeVisible();

  const imageBoxAfter = await page.locator('.room__background').boundingBox();
  const hotspotBoxAfter = await hotspot.boundingBox();
  expect(hotspotBoxAfter.width / hotspotBoxBefore.width).toBeCloseTo(imageBoxAfter.width / imageBoxBefore.width, 2);
  expect(hotspotBoxAfter.x).toBeGreaterThanOrEqual(imageBoxAfter.x);
  expect(hotspotBoxAfter.y).toBeGreaterThanOrEqual(imageBoxAfter.y);
});

test('REQ-VIEWER-001 scrapbook opens and closes with Escape', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/');
  const button = page.locator('[data-hotspot-id="scrapbook"]');
  await button.click();
  const dialog = page.getByRole('dialog', { name: 'Scrapbook' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveClass(/viewer--scrapbook/);
  await expect(page.locator('.scrapbook__book')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(button).toBeFocused();
});

test('REQ-DEBUG-001 debug mode displays six enabled hotspots', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/?debug=true');
  await expect(page.locator('.room')).toHaveClass(/room--debug/);
  await expect(page.locator('[data-room-coordinates]')).toBeVisible();
  await expect(page.locator('.room__hotspot:not([disabled])')).toHaveCount(6);
  await expect(page.locator('.room__hotspot--reserved')).toHaveCount(0);
});

test('REQ-HOTSPOT-010 all approved hotspots open viewers by keyboard', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop-only scenario');
  await page.goto('/');
  await expect(page.locator('[data-hotspot-id="computer-terminal"]')).toBeVisible({ timeout: 10_000 });

  const cases = [
    ['computer-terminal', 'Computer'], ['scrapbook', 'Scrapbook'], ['datapad', 'Datapad'],
    ['kitsune-sculpture', 'Kitsune Sculpture'], ['bed', 'Bed'], ['city-window', 'City View']
  ];

  for (const [id, title] of cases) {
    const button = page.locator(`[data-hotspot-id="${id}"]`);
    await button.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    if (id === 'scrapbook') {
      await expect(page.getByRole('dialog', { name: 'Scrapbook' })).toBeVisible();
      await expect(page.locator('.scrapbook__book')).toBeVisible();
    } else if (id === 'datapad') {
      await expect(page.getByRole('dialog', { name: 'Datapad' })).toBeVisible();
      await expect(page.locator('.viewer--datapad .datapad')).toBeVisible();
    } else if (id === 'kitsune-sculpture') {
      await expect(dialog.getByRole('heading', { name: 'Datapad' })).toBeVisible();
    } else {
      await expect(dialog.getByRole('heading', { name: title })).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
  }
});
