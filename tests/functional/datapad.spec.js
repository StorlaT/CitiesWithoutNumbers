import { test, expect } from '@playwright/test';

async function openDesktopDatapad(page) {
  await page.goto('/');
  await page.locator('[data-hotspot-id="datapad"]').click();
  await expect(page.getByRole('dialog', { name: 'Datapad' })).toBeVisible();
}

test('DP-01-001 desktop datapad hotspot opens physical inactive housing', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad scenario');
  await openDesktopDatapad(page);

  await expect(page.locator('.viewer--datapad')).toBeVisible();
  await expect(page.locator('.datapad')).toBeVisible();
  await expect(page.locator('.datapad__housing')).toHaveCount(1);
  await expect(page.locator('.datapad__screen')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Inactive datapad screen' })).toBeVisible();
  await expect(page.locator('[data-viewer-content]')).not.toContainText(/character|biography|dossier/i);

  const geometry = await page.locator('.datapad').evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const housingImage = element.querySelector('.datapad__housing');
    const housing = housingImage.getBoundingClientRect();
    const control = element.querySelector('.datapad__control').getBoundingClientRect();
    const screenElement = element.querySelector('.datapad__screen');
    const screen = screenElement.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
      housingLoaded: housingImage.complete && housingImage.naturalWidth === 1586,
      housingContained: housing.left >= rect.left - 1 && housing.right <= rect.right + 1,
      screenWithinHousing: screen.left >= housing.left && screen.right <= housing.right && screen.top >= housing.top && screen.bottom <= housing.bottom,
      clipPath: getComputedStyle(screenElement).clipPath
    };
  });
  expect(geometry.width / geometry.height).toBeCloseTo(1586 / 992, 2);
  expect(geometry.housingLoaded).toBe(true);
  expect(geometry.housingContained).toBe(true);
  expect(geometry.screenWithinHousing).toBe(true);
  expect(geometry.clipPath).toBe('none');

  const scroll = await page.evaluate(() => ({
    x: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    y: document.documentElement.scrollHeight <= document.documentElement.clientHeight
  }));
  expect(scroll.x).toBe(true);
  expect(scroll.y).toBe(true);
});

test('DP-01-002 datapad Escape closes and restores hotspot focus', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad scenario');
  await openDesktopDatapad(page);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('[data-hotspot-id="datapad"]')).toBeFocused();
});

test('DP-01-003 datapad close control restores initiating focus repeatedly', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad scenario');
  const hotspot = page.locator('[data-hotspot-id="datapad"]');

  for (let index = 0; index < 2; index += 1) {
    await openDesktopDatapad(page);
    await expect(page.locator('[data-viewer-close]')).toBeFocused();
    await page.locator('[data-viewer-close]').click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(hotspot).toBeFocused();
  }
});

test('DP-01-004 mobile hamburger opens contained datapad housing', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('Mobile') && testInfo.project.name !== 'Desktop Chromium', 'Mobile datapad scenario');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();

  await expect(page.getByRole('dialog', { name: 'Datapad' })).toBeVisible();
  await expect(page.locator('.datapad')).toBeVisible();
  await expect(page.locator('.datapad__housing')).toHaveCount(1);
  await expect(page.locator('.datapad__screen')).toBeVisible();
  await expect(page.locator('.datapad__control')).toHaveCount(1);

  const contained = await page.locator('.datapad').evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return rect.left >= 0 && rect.right <= window.innerWidth && rect.top >= 0 && rect.bottom <= window.innerHeight;
  });
  expect(contained).toBe(true);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('.mobile-header__menu-toggle')).toBeFocused();
});

test('DP-02-001 opens in standby and activation renders application home', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad lifecycle scenario');
  await openDesktopDatapad(page);

  await expect(page.locator('.datapad__control')).toBeVisible();
  await expect(page.locator('.datapad__control')).toHaveAccessibleName('Activate datapad');
  await expect(page.locator('.datapad-app').first()).toBeHidden();
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).not.toBeVisible();

  await page.locator('.datapad__control').click();
  await expect(page.locator('.datapad__control')).toHaveAccessibleName('Return datapad to home');
  await expect(page.locator('.datapad-app')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Archive Information' })).toBeVisible();
});

test('DP-02-002 navigation, return home and repeated activation are deterministic', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad lifecycle scenario');
  await openDesktopDatapad(page);

  await page.locator('.datapad__control').press('Enter');
  await page.getByRole('button', { name: 'Archive Information' }).click();
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Return to Home' })).toBeVisible();

  await page.locator('.datapad__control').press(' ');
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).toBeVisible();

  await page.locator('.datapad__control').click();
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).toBeVisible();
});

test('DP-02-003 closing and reopening resets standby state', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad lifecycle scenario');
  await openDesktopDatapad(page);

  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Archive Information' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();

  await openDesktopDatapad(page);
  await expect(page.locator('.datapad__control')).toHaveAccessibleName('Activate datapad');
  await expect(page.locator('.datapad-app').first()).toBeHidden();
});

test('DP-02.1-001 portrait Journey Lite is vertically oriented and contained', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('Mobile') && testInfo.project.name !== 'Desktop Chromium', 'Portrait Journey Lite scenario');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();

  const geometry = await page.locator('.datapad').evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const housing = element.querySelector('.datapad__housing').getBoundingClientRect();
    const control = element.querySelector('.datapad__control').getBoundingClientRect();
    const screen = element.querySelector('.datapad__screen').getBoundingClientRect();
    const symbol = element.querySelector('.datapad__control svg').getBoundingClientRect();
    return {
      portrait: rect.height > rect.width,
      contained: rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight,
      controlRecessAligned: control.left >= rect.left && control.right <= rect.right && control.top >= rect.top + rect.height * 0.82,
      controlBelowScreen: control.top >= screen.bottom - 2,
      controlSize: { width: control.width, height: control.height },
      symbolSize: { width: symbol.width, height: symbol.height }
    };
  });

  expect(geometry.portrait).toBe(true);
  expect(geometry.contained).toBe(true);
  expect(geometry.controlRecessAligned).toBe(true);
  expect(geometry.controlBelowScreen).toBe(true);
  expect(geometry.controlSize.width).toBeGreaterThanOrEqual(32);
  expect(geometry.controlSize.height).toBeGreaterThanOrEqual(32);
  expect(geometry.symbolSize.width).toBeGreaterThan(0);
  expect(geometry.symbolSize.height).toBeGreaterThan(0);
  expect(Math.abs(geometry.symbolSize.width - geometry.symbolSize.height)).toBeLessThanOrEqual(1);
});

test('DP-02.1-002 portrait active screen has a stationary header and no horizontal overflow', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('Mobile') && testInfo.project.name !== 'Desktop Chromium', 'Portrait Journey Lite scenario');
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
  await page.locator('.datapad__control').press('Enter');
  await page.getByRole('button', { name: 'Archive Information' }).click();

  const geometry = await page.locator('.datapad-app').evaluate((element) => {
    const header = element.querySelector('.datapad-app__header').getBoundingClientRect();
    const contentElement = element.querySelector('.datapad-app__content');
    const content = contentElement.getBoundingClientRect();
    const panel = element.querySelector('.datapad-app__panel').getBoundingClientRect();
    const navigation = element.querySelector('.datapad-app__navigation').getBoundingClientRect();
    return {
      headerContained: header.left >= element.getBoundingClientRect().left && header.right <= element.getBoundingClientRect().right,
      horizontalOverflow: contentElement.scrollWidth <= contentElement.clientWidth,
      leftMargin: panel.left - content.left,
      rightMargin: content.right - panel.right,
      panelNavigationGap: navigation.top - panel.bottom
    };
  });

  expect(geometry.headerContained).toBe(true);
  expect(geometry.horizontalOverflow).toBe(true);
  expect(Math.abs(geometry.leftMargin - geometry.rightMargin)).toBeLessThanOrEqual(2);
  expect(geometry.panelNavigationGap).toBeGreaterThanOrEqual(8);
});

test('DP-02.1-003 orientation transition preserves active destination', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('Mobile') && testInfo.project.name !== 'Desktop Chromium', 'Orientation transition scenario');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
  await page.locator('.datapad__control').press('Enter');
  await page.getByRole('button', { name: 'Archive Information' }).click();

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();
  await expect(page.locator('.datapad-app')).toHaveCount(1);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();
  await expect(page.locator('.datapad-app')).toHaveCount(1);
});

test('DP-02-004 active Journey Lite control shares application state', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('Mobile') && testInfo.project.name !== 'Desktop Chromium', 'Mobile datapad lifecycle scenario');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();

  await expect(page.locator('.datapad__control')).toBeVisible();
  await page.locator('.datapad__control').press('Enter');
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).toBeVisible();

  await page.getByRole('button', { name: 'Archive Information' }).click();
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();
});

test('DP-02.3-001 desktop layout has balanced margins and navigation separation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad layout scenario');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();

  const layout = await page.evaluate(() => {
    const content = document.querySelector('.datapad-app__content').getBoundingClientRect();
    const panel = document.querySelector('.datapad-app__panel').getBoundingClientRect();
    const navigation = document.querySelector('.datapad-app__navigation').getBoundingClientRect();
    const screen = document.querySelector('.datapad__screen').getBoundingClientRect();
    const contentElement = document.querySelector('.datapad-app__content');
    return {
      leftMargin: panel.left - content.left,
      rightMargin: content.right - panel.right,
      panelNavigationGap: navigation.top - panel.bottom,
      panelInScreen: panel.left >= screen.left && panel.right <= screen.right,
      contentOverflowX: contentElement.scrollWidth <= contentElement.clientWidth
    };
  });

  expect(Math.abs(layout.leftMargin - layout.rightMargin)).toBeLessThanOrEqual(2);
  expect(layout.panelNavigationGap).toBeGreaterThanOrEqual(8);
  expect(layout.panelInScreen).toBe(true);
  expect(layout.contentOverflowX).toBe(true);
});

test('DP-02.4-001 viewport resize preserves active datapad state and destination', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop to portrait datapad ownership scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Archive Information' }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.datapad')).toBeVisible();
  await expect(page.locator('.datapad__housing')).toHaveCount(1);
  await expect(page.locator('.datapad__control')).toHaveCount(1);
  await expect(page.locator('.scrapbook')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Datapad' })).toHaveClass(/viewer--datapad/);

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();
});

test('DP-02.4-002 hardware press is temporary and active semantics remain momentary', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();

  const control = page.locator('.datapad__control');
  await expect(control).toHaveAccessibleName('Activate datapad');
  await expect(control).not.toHaveAttribute('aria-pressed', /.+/);

  await control.dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'touch', isPrimary: true });
  await expect(control).toHaveClass(/datapad__control--pressing/);
  await control.dispatchEvent('pointerup', { pointerId: 1, pointerType: 'touch', isPrimary: true });
  await expect(control).not.toHaveClass(/datapad__control--pressing/);

  await control.click();
  await expect(control).toHaveAccessibleName('Return datapad to home');
  await expect(control).not.toHaveClass(/datapad__control--pressing/);
  await expect(control).not.toHaveAttribute('aria-pressed', /.+/);

  await control.press('Enter');
  await expect(control).toHaveAccessibleName('Return datapad to home');
  await expect(control).not.toHaveClass(/datapad__control--pressing/);
});

test('DP-02.5-001 narrow portrait control has a 44px semantic hit area outside its visible octagon', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile') && !testInfo.project.name.includes('Chromium'), 'Narrow portrait target scenario');

  for (const viewport of [{ width: 320, height: 568 }, { width: 360, height: 640 }, { width: 375, height: 667 }, { width: 390, height: 844 }, { width: 412, height: 915 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await page.locator('.mobile-header__menu-toggle').click();
    await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();

    const control = page.locator('.datapad__control');
    await expect(control).toHaveCount(1);
    await expect(control).not.toHaveAttribute('aria-pressed', /.+/);

    const hit = await control.evaluate((element) => {
      const style = getComputedStyle(element, '::before');
      const surface = element.querySelector('.datapad__control__surface').getBoundingClientRect();
      return {
        targetWidth: parseFloat(style.width),
        targetHeight: parseFloat(style.height),
        surfaceWidth: surface.width,
        surfaceHeight: surface.height,
        surfaceCount: element.querySelectorAll('.datapad__control__surface').length,
        semanticButtons: element.closest('.datapad')?.querySelectorAll('button.datapad__control').length
      };
    });
    expect(hit.targetWidth).toBeGreaterThanOrEqual(44);
    expect(hit.targetHeight).toBeGreaterThanOrEqual(44);
    expect(hit.surfaceCount).toBe(1);
    expect(hit.semanticButtons).toBe(1);

    const surfaceRect = await page.locator('.datapad__control__surface').boundingBox();
    await page.mouse.click(surfaceRect.x - 1, surfaceRect.y + surfaceRect.height / 2);

    await control.click({ position: { x: 2, y: 2 } });
    await expect(control).toHaveAccessibleName('Return datapad to home');
    await page.keyboard.press('Escape');
  }
});

test('DP-02.5-002 datapad ownership survives scrapbook close and repeated breakpoint transitions', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop ownership scenario');
  await page.goto('/');
  await page.locator('[data-hotspot-id="scrapbook"]').click();
  await expect(page.locator('.scrapbook')).toBeVisible();
  await page.keyboard.press('Escape');

  await page.locator('[data-hotspot-id="datapad"]').click();
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Archive Information' }).click();

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 1023, height: 600 },
    { width: 1024, height: 600 },
    { width: 1024, height: 599 },
    { width: 1920, height: 1080 }
  ]) {
    await page.setViewportSize(viewport);
    await expect(page.locator('.scrapbook')).toHaveCount(0);
    await expect(page.locator('.datapad')).toBeVisible();
    await expect(page.locator('.datapad-app')).toHaveCount(1);
    await expect(page.locator('.datapad__control')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'ARCHIVE INFORMATION' })).toBeVisible();
  }
});

test('DP-02.5-003 datapad-to-scrapbook reverse ownership remains isolated', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop reverse ownership scenario');
  await page.goto('/');
  await page.locator('[data-hotspot-id="datapad"]').click();
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Archive Information' }).click();
  await page.keyboard.press('Escape');

  await page.locator('[data-hotspot-id="scrapbook"]').click();
  await expect(page.locator('.scrapbook')).toBeVisible();
  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.scrapbook')).toBeVisible();
  await expect(page.locator('.datapad')).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Scrapbook' })).toHaveClass(/viewer--scrapbook/);
});

test('DP-02.5-004 stale scrapbook loading cannot replace active datapad', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop async ownership scenario');
  let releaseScrapbook;
  await page.route('**/data/scrapbook.json', async (route) => {
    await new Promise((resolve) => { releaseScrapbook = resolve; });
    await route.continue();
  });

  await page.goto('/');
  await page.locator('[data-hotspot-id="scrapbook"]').click();
  await page.keyboard.press('Escape');
  await page.locator('[data-hotspot-id="datapad"]').click();
  await page.locator('.datapad__control').click();

  releaseScrapbook?.();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator('.datapad')).toBeVisible();
  await expect(page.locator('.scrapbook')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'PERSONAL DATAPAD' })).toBeVisible();
});

test('DP-02.5-005 remaining apartment destinations isolate shared viewer ownership', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop shared destination scenario');
  await page.goto('/');

  for (const id of ['computer-terminal', 'kitsune-sculpture', 'bed', 'city-window']) {
    await page.locator(`[data-hotspot-id="${id}"]`).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.locator('.datapad')).toHaveCount(0);
    await expect(page.locator('.scrapbook')).toHaveCount(0);
    await page.keyboard.press('Escape');
  }
});
