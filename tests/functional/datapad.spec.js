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
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).not.toBeVisible();

  await page.locator('.datapad__control').click();
  await expect(page.locator('.datapad__control')).toHaveAccessibleName('Return datapad to home');
  await expect(page.locator('.datapad-app')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Personal Archives' })).toBeVisible();
});

test('DP-02-002 navigation, return home and repeated activation are deterministic', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad lifecycle scenario');
  await openDesktopDatapad(page);

  await page.locator('.datapad__control').press('Enter');
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
  await expect(page.locator('.personal-archives__header')).toBeVisible();

  await page.locator('.datapad__control').press(' ');
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).toBeVisible();

  await page.locator('.datapad__control').click();
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).toBeVisible();
});

test('DP-02-003 closing and reopening resets standby state', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop datapad lifecycle scenario');
  await openDesktopDatapad(page);

  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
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
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  const geometry = await page.locator('.datapad-app').evaluate((element) => {
    const header = element.querySelector('.personal-archives__header').getBoundingClientRect();
    const contentElement = element.querySelector('.personal-archives__content');
    const content = contentElement.getBoundingClientRect();
    return {
      headerContained: header.left >= element.getBoundingClientRect().left && header.right <= element.getBoundingClientRect().right,
      horizontalOverflow: contentElement.scrollWidth <= contentElement.clientWidth,
      contentContained: content.left >= element.getBoundingClientRect().left && content.right <= element.getBoundingClientRect().right
    };
  });

  expect(geometry.headerContained).toBe(true);
  expect(geometry.horizontalOverflow).toBe(true);
  expect(geometry.contentContained).toBe(true);

  await expect(page.locator('.datapad-system-status')).toHaveCount(1);
  await expect(page.locator('.datapad-system-status')).toBeVisible();
  const statusGeometry = await page.locator('.datapad-system-status').evaluate((status) => {
    const bullet = status.querySelector('.datapad-system-status__bullet').getBoundingClientRect();
    const message = status.querySelector('.datapad-system-status__message').getBoundingClientRect();
    return { bullet: bullet.toJSON(), message: message.toJSON() };
  });
  expect(statusGeometry.bullet.width).toBeGreaterThan(0);
  expect(statusGeometry.message.width).toBeGreaterThan(0);

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator('.datapad-system-status')).toHaveCount(1);
  await expect(page.locator('.datapad-system-status')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
});

test('DP-02.1-003 orientation transition preserves active destination', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('Mobile') && testInfo.project.name !== 'Desktop Chromium', 'Orientation transition scenario');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
  await page.locator('.datapad__control').press('Enter');
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
  await expect(page.locator('.datapad-app')).toHaveCount(1);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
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
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).toBeVisible();

  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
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
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.datapad')).toBeVisible();
  await expect(page.locator('.datapad__housing')).toHaveCount(1);
  await expect(page.locator('.datapad__control')).toHaveCount(1);
  await expect(page.locator('.scrapbook')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Datapad' })).toHaveClass(/viewer--datapad/);

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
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
  await page.getByRole('button', { name: 'Personal Archives' }).click();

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
    await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
  }
});

test('DP-02.5-003 datapad-to-scrapbook reverse ownership remains isolated', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop reverse ownership scenario');
  await page.goto('/');
  await page.locator('[data-hotspot-id="datapad"]').click();
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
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
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).toBeVisible();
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

test('DP-032-101 Personal Archives opens with the approved empty directory state', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop Personal Archives shell scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
  await expect(page.getByText('CHARACTER DIRECTORY', { exact: true })).toBeVisible();
  await expect(page.getByText('NO RECORDS FOUND')).toBeVisible();
  await expect(page.getByText('The Character Directory is empty.', { exact: true })).not.toBeVisible();
  await expect(page.locator('.personal-archives__status--empty')).toHaveCount(1);
  await expect(page.locator('.personal-archives__status--empty p')).toHaveCount(0);
  await expect(page.locator('.personal-archives__back')).toHaveAccessibleName('Back');
});

test('DP-033-101 published directory rows preserve configured order and exclude unpublished entries', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop directory scenario');
  await page.route('**/data/characters.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schemaVersion: 1,
      characters: [
        { id: 'ember-test', displayName: 'Ember Test', identityMark: 'assets/datapad/characters/ember-test/emblem.webp', personalFile: 'data/characters/ember-test.json', published: true, displayOrder: 2 },
        { id: 'archive-alpha', displayName: 'A Very Long Unicode Archive Character Ω', personalFile: 'data/characters/archive-alpha.json', published: true, displayOrder: 1 },
        { id: 'hidden-test', displayName: 'Hidden Test', personalFile: 'data/characters/hidden-test.json', published: false, displayOrder: 3 }
      ]
    })
  }));

  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  const rows = page.locator('.personal-archives__directory-row');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText('A Very Long Unicode Archive Character Ω');
  await expect(rows.nth(1)).toContainText('Ember Test');
  await expect(page.getByRole('button', { name: 'Hidden Test' })).toHaveCount(0);
  await expect(page.locator('.personal-archives__directory-chevron')).toHaveCount(2);
});

test('DP-033-102 all-unpublished directory resolves to the approved empty state', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop directory scenario');
  await page.route('**/data/characters.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schemaVersion: 1,
      characters: [
        { id: 'hidden-test', displayName: 'Hidden Test', personalFile: 'data/characters/hidden-test.json', published: false, displayOrder: 1 }
      ]
    })
  }));

  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.getByText('NO RECORDS FOUND')).toBeVisible();
  await expect(page.locator('.personal-archives__directory-row')).toHaveCount(0);
});

test('DP-033-103 complete directory row supports keyboard selection without opening a Personal File', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop directory scenario');
  await page.route('**/data/characters.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schemaVersion: 1,
      characters: [
        { id: 'archive-alpha', displayName: 'Archive Alpha Ω', personalFile: 'data/characters/archive-alpha.json', published: true, displayOrder: 1 },
        ...Array.from({ length: 11 }, (_, index) => ({
          id: `archive-${index + 2}`,
          displayName: `Archive ${index + 2}`,
          personalFile: `data/characters/archive-${index + 2}.json`,
          published: true,
          displayOrder: index + 2
        }))
      ]
    })
  }));

  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  const row = page.getByRole('button', { name: 'Archive Alpha Ω' });
  await expect(row).toBeVisible();
  await row.focus();
  await expect(row).toBeFocused();
  await row.press('Enter');
  await expect(row).toBeVisible();
  await expect(row).toBeFocused();
  await page.keyboard.press('Tab');
  const nextRow = page.getByRole('button', { name: 'Archive 2', exact: true });
  await expect(nextRow).toBeFocused();
  await nextRow.press('Space');
  await expect(nextRow).toBeFocused();

  const lastRow = page.getByRole('button', { name: 'Archive 12', exact: true });
  await lastRow.focus();
  const content = page.locator('.personal-archives__content');
  const scrollBefore = await content.evaluate((element) => element.scrollTop);
  expect(scrollBefore).toBeGreaterThan(0);
  await lastRow.press('Enter');
  await expect(lastRow).toBeFocused();
  await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBe(scrollBefore);
  await expect(page.getByText('CHARACTER DIRECTORY', { exact: true })).toBeVisible();
  await expect(page.locator('[data-character-id="archive-alpha"]')).toHaveCount(1);
});

test('DP-033-104 missing and broken Identity Marks use a neutral fallback without blocking selection', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop directory scenario');
  await page.route('**/assets/datapad/characters/broken-test/emblem.webp', (route) => route.abort());
  await page.route('**/data/characters.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schemaVersion: 1,
      characters: [
        { id: 'missing-test', displayName: 'Missing Mark', personalFile: 'data/characters/missing-test.json', published: true, displayOrder: 1 },
        { id: 'broken-test', displayName: 'Broken Mark', identityMark: 'assets/datapad/characters/broken-test/emblem.webp', personalFile: 'data/characters/broken-test.json', published: true, displayOrder: 2 }
      ]
    })
  }));

  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.locator('.personal-archives__identity-fallback')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Broken Mark' })).toBeEnabled();
});

test('DP-033-105 directory remains contained at portrait, narrow and 200 percent text sizes', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop directory geometry scenario');
  await page.route('**/data/characters.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schemaVersion: 1,
      characters: [
        { id: 'alpha', displayName: 'A Very Long Synthetic Character Name Ω', personalFile: 'data/characters/alpha.json', published: true, displayOrder: 1 },
        { id: 'beta', displayName: 'Beta Character', personalFile: 'data/characters/beta.json', published: true, displayOrder: 2 }
      ]
    })
  }));

  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.locator('.personal-archives__directory-row').first()).toBeVisible();

  for (const viewport of [{ width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    const geometry = await page.evaluate(() => {
      const content = document.querySelector('.personal-archives__content');
      const row = document.querySelector('.personal-archives__directory-row');
      const rect = row?.getBoundingClientRect();
      return {
        noHorizontalOverflow: content.scrollWidth <= content.clientWidth,
        rowWidthContained: rect ? rect.left >= content.getBoundingClientRect().left - 1 && rect.right <= content.getBoundingClientRect().right + 1 : true,
        rowTargetSize: rect ? { width: rect.width, height: rect.height } : null
      };
    });
    expect(geometry.noHorizontalOverflow).toBe(true);
    expect(geometry.rowWidthContained).toBe(true);
    expect(geometry.rowTargetSize.height).toBeGreaterThanOrEqual(viewport.width <= 1023 ? 56 : 64);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await expect(page.getByRole('button', { name: 'A Very Long Synthetic Character Name Ω' })).toBeVisible();
  const overflow = await page.locator('.personal-archives__content').evaluate((element) => element.scrollWidth <= element.clientWidth);
  expect(overflow).toBe(true);
});

test('DP-032-102 Personal Archives loading state is accessible and hardware Home remains usable', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop Personal Archives loading scenario');
  let release;
  await page.route('**/data/characters.json', async (route) => {
    await new Promise((resolve) => { release = resolve; });
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ schemaVersion: 1, characters: [] }) });
  });

  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.getByText('LOADING DIRECTORY')).toBeVisible();
  await expect(page.locator('.personal-archives__status')).toHaveAttribute('role', 'status');

  await page.locator('.datapad__control').click();
  release?.();
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).toBeVisible();
});

test('DP-032-103 invalid and unsupported directory responses show technical errors', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop Personal Archives error scenario');

  await page.route('**/data/characters.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schemaVersion: 99, characters: [] })
  }));

  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.getByText('INVALID DIRECTORY')).toBeVisible();
  await expect(page.locator('.personal-archives__status')).toHaveAttribute('role', 'alert');
  await expect(page.locator('.personal-archives__back')).toBeVisible();
});

test('DP-032-104 fetch failure and invalid JSON show directory unavailable errors', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop Personal Archives fetch scenario');

  await page.route('**/data/characters.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: '{ invalid json'
  }));

  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.getByText('DIRECTORY UNAVAILABLE')).toBeVisible();
});

test('DP-032-105 Personal Archives resize preserves shell and empty state', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop to portrait Personal Archives scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.getByText('NO RECORDS FOUND')).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
  await expect(page.getByText('NO RECORDS FOUND')).toBeVisible();
  await expect(page.locator('.personal-archives__header')).toHaveCount(1);

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByText('NO RECORDS FOUND')).toBeVisible();
  await expect(page.locator('.personal-archives__header')).toHaveCount(1);
});

test('DP-032-106 close, reopen and hardware Home reset Personal Archives lifecycle', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop Personal Archives lifecycle scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.getByText('NO RECORDS FOUND')).toBeVisible();

  await page.keyboard.press('Escape');
  await openDesktopDatapad(page);
  await expect(page.locator('.datapad-app')).toBeHidden();
  await page.locator('.datapad__control').click();
  await expect(page.locator('.datapad-app.personal-archives')).toHaveCount(0);

  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.getByText('NO RECORDS FOUND')).toBeVisible();
  await page.locator('.datapad__control').click();
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).toBeVisible();
  await expect(page.locator('.datapad-app.personal-archives')).toHaveCount(0);
});

test('DP-032-107 Personal Archives shell stays inside desktop and portrait safe areas', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop and portrait geometry scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    const geometry = await page.evaluate(() => {
      const app = document.querySelector('.datapad-app').getBoundingClientRect();
      const header = document.querySelector('.personal-archives__header').getBoundingClientRect();
      const content = document.querySelector('.personal-archives__content').getBoundingClientRect();
      return {
        headerContained: header.left >= app.left - 1 && header.right <= app.right + 1 && header.top >= app.top - 1 && header.bottom <= app.bottom + 1,
        contentContained: content.left >= app.left - 1 && content.right <= app.right + 1 && content.top >= app.top - 1 && content.bottom <= app.bottom + 1,
        horizontalOverflow: document.querySelector('.personal-archives__content').scrollWidth <= document.querySelector('.personal-archives__content').clientWidth
      };
    });
    expect(geometry.headerContained).toBe(true);
    expect(geometry.contentContained).toBe(true);
    expect(geometry.horizontalOverflow).toBe(true);
  }
});

test('DP-032-108 Personal Archives shell has accessible heading, back action and status', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop Personal Archives accessibility scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  await expect(page.getByRole('heading', { name: 'PERSONAL ARCHIVES' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back' })).toBeVisible();
  await expect(page.getByText('NO RECORDS FOUND')).toBeVisible();

  await page.keyboard.press('Enter');
  await expect(page.locator('.personal-archives__header')).toBeVisible();
});

test('DP-0321-001 Back control uses a 44px footer target and header excludes navigation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop footer navigation scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  const back = page.getByRole('button', { name: 'Back', exact: true });
  await expect(back).toBeVisible();
  await expect(page.locator('.personal-archives__footer')).toHaveCount(1);
  await expect(page.locator('.personal-archives__back')).toHaveCount(1);
  await expect(back).toContainText('BACK');

  const geometry = await page.evaluate(() => {
    const app = document.querySelector('.datapad-app').getBoundingClientRect();
    const header = document.querySelector('.personal-archives__header').getBoundingClientRect();
    const content = document.querySelector('.personal-archives__content').getBoundingClientRect();
    const footer = document.querySelector('.personal-archives__footer').getBoundingClientRect();
    const back = document.querySelector('.personal-archives__back').getBoundingClientRect();
    return {
      headerPersistent: header.top >= app.top - 1 && header.bottom <= content.top + 1,
      footerPersistent: footer.bottom <= app.bottom + 1 && footer.top >= content.bottom - 1,
      backSize: { width: back.width, height: back.height },
      noOverlap: header.bottom <= content.top + 1 && content.bottom <= footer.top + 1,
      headerHasBack: document.querySelector('.personal-archives__header .personal-archives__back') !== null,
      horizontalOverflow: content.right <= app.right + 1 && content.left >= app.left - 1
    };
  });

  expect(geometry.headerPersistent).toBe(true);
  expect(geometry.footerPersistent).toBe(true);
  expect(geometry.backSize.width).toBeGreaterThanOrEqual(44);
  expect(geometry.backSize.height).toBeGreaterThanOrEqual(44);
  expect(geometry.noOverlap).toBe(true);
  expect(geometry.headerHasBack).toBe(false);
  expect(geometry.horizontalOverflow).toBe(true);

  await back.click();
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).toBeVisible();
});

test('DP-0321-002 footer remains persistent while representative content scrolls', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop scrolling shell scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  await page.locator('.personal-archives__content').evaluate((content) => {
    for (let index = 0; index < 24; index += 1) {
      const status = document.createElement('p');
      status.textContent = `Scroll verification line ${index + 1}`;
      content.append(status);
    }
  });

  const before = await page.locator('.personal-archives__footer').boundingBox();
  await page.locator('.personal-archives__content').evaluate((content) => { content.scrollTop = content.scrollHeight; });
  const after = await page.locator('.personal-archives__footer').boundingBox();

  expect(after).not.toBeNull();
  expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
  await expect(page.getByRole('button', { name: 'Back', exact: true })).toBeVisible();
});

test('DP-0323-001 persistent status remains one mounted instance through navigation and resize', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop persistent status identity scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();

  const status = page.locator('.datapad-system-status');
  await expect(status).toHaveCount(1);
  await expect(status).toBeVisible();
  await expect(status.locator('.datapad-system-status__message')).toHaveText('SYSTEM READY');

  await status.evaluate((element) => { element.dataset.identityProbe = 'persistent-dp0323'; });
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(status).toHaveCount(1);
  await expect(status).toHaveAttribute('data-identity-probe', 'persistent-dp0323');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(status).toHaveCount(1);
  await expect(status).toBeAttached();

  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(status).toHaveCount(1);
  await expect(status).toHaveAttribute('data-identity-probe', 'persistent-dp0323');
  await expect(status.locator('.datapad-system-status__message')).toHaveText('SYSTEM READY');
});

test('DP-0323-002 status region and bullet geometry remain stationary across activity messages', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop status geometry scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  const measurements = await page.evaluate(() => {
    const status = document.querySelector('.datapad-system-status');
    const bullet = status.querySelector('.datapad-system-status__bullet');
    const message = status.querySelector('.datapad-system-status__message');
    const app = document.querySelector('.datapad-app').getBoundingClientRect();
    const header = document.querySelector('.personal-archives__header').getBoundingClientRect();

    const measure = () => {
      const sr = status.getBoundingClientRect();
      const br = bullet.getBoundingClientRect();
      const mr = message.getBoundingClientRect();
      return { status: sr.toJSON(), bullet: br.toJSON(), message: mr.toJSON(), app: app.toJSON(), header: header.toJSON() };
    };

    const labels = ['SYSTEM READY', 'INITIALIZING', 'RETRIEVING DATA', 'VERIFYING DATA', 'PROCESSING', 'ACCESSING RECORD', 'DATA ERROR', 'SYNCHRONIZING', 'CONNECTION LOST', 'OFFLINE MODE', 'SYSTEM ERROR', 'ACCESS GRANTED'];
    const original = message.textContent;
    const results = [];
    for (const label of labels) {
      message.textContent = label;
      results.push(measure());
    }
    message.textContent = original;
    return results;
  });

  const baseline = measurements[0];
  for (const measured of measurements) {
    expect(Math.abs(measured.bullet.x - baseline.bullet.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(measured.bullet.y - baseline.bullet.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(measured.bullet.width - baseline.bullet.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(measured.bullet.height - baseline.bullet.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(measured.message.x - baseline.message.x)).toBeLessThanOrEqual(1);
    expect(measured.status.right <= measured.app.right + 1).toBe(true);
  }
});

test('DP-0323-R1-003 slow valid response remains loading until actual completion', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop deterministic R1 synchronization scenario');
  let release;
  await page.route('**/data/characters.json', async (route) => {
    await new Promise((resolve) => { release = resolve; });
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ schemaVersion: 1, characters: [] }) });
  });

  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  await expect(page.getByText('LOADING DIRECTORY')).toBeVisible();
  await expect(page.getByText('NO RECORDS FOUND')).not.toBeVisible();
  await expect(page.locator('.datapad-system-status')).toHaveText(/RETRIEVING DATA|VERIFYING DATA|PROCESSING/);

  await page.locator('.datapad__control').click();
  release?.();
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).toBeVisible();
  await expect(page.getByText('NO RECORDS FOUND')).not.toBeVisible();
});

test('DP-0323-R1-004 fast valid empty response synchronizes final content and ready status', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop deterministic R1 synchronization scenario');
  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  await expect(page.getByText('LOADING DIRECTORY')).toBeVisible();
  await expect(page.getByText('NO RECORDS FOUND')).not.toBeVisible();
  await expect(page.getByText('NO RECORDS FOUND')).toBeVisible({ timeout: 3000 });
  await expect(page.locator('.datapad-system-status')).toHaveText('SYSTEM READY');
});

test('DP-0323-R1-005 genuine validation failure presents error and DATA ERROR immediately', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop deterministic R1 failure scenario');
  await page.route('**/data/characters.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schemaVersion: 99, characters: [] })
  }));

  await openDesktopDatapad(page);
  await page.locator('.datapad__control').click();
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  await expect(page.getByText('INVALID DIRECTORY')).toBeVisible();
  await expect(page.locator('.datapad-system-status')).toHaveText('DATA ERROR');
  await expect(page.locator('.datapad-system-status__bullet')).toHaveAttribute('data-colour', 'red');
});

test('DP-0324-001 Personal Archives reconstruction starts and resolves with final content', async ({ page }, testInfo) => {
  if (testInfo.project.name.includes('Mobile')) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('.mobile-header__menu-toggle').click();
    await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
  } else {
    await openDesktopDatapad(page);
  }
  await page.locator('.datapad__control').press('Enter');
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  await expect(page.locator('.digital-reconstruction__line')).toBeAttached();
  await expect(page.getByText('LOADING DIRECTORY')).toBeVisible();
  await expect(page.getByText('NO RECORDS FOUND')).not.toBeVisible();
  await expect(page.getByText('NO RECORDS FOUND')).toBeVisible({ timeout: 3000 });
  await expect(page.locator('.datapad-system-status')).toHaveText('SYSTEM READY');
  await expect(page.locator('.digital-reconstruction__line')).toHaveCount(0);
});

test('DP-0324-002 reconstruction cancellation is immediate through Back', async ({ page }, testInfo) => {
  let release;
  await page.route('**/data/characters.json', async (route) => {
    await new Promise((resolve) => { release = resolve; });
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ schemaVersion: 1, characters: [] }) });
  });
  if (testInfo.project.name.includes('Mobile')) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('.mobile-header__menu-toggle').click();
    await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
  } else {
    await openDesktopDatapad(page);
  }
  await page.locator('.datapad__control').press('Enter');
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.locator('.digital-reconstruction__line')).toBeAttached();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  release?.();
  await expect(page.getByRole('heading', { name: 'WELCOME, VESPOR' })).toBeVisible();
  await expect(page.locator('.digital-reconstruction__line')).toHaveCount(0);
  await expect(page.locator('.digital-reconstruction__target')).toHaveCount(0);
});

test('DP-0324-003 genuine error immediately clears reconstruction', async ({ page }, testInfo) => {
  await page.route('**/data/characters.json', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schemaVersion: 99, characters: [] })
  }));
  if (testInfo.project.name.includes('Mobile')) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('.mobile-header__menu-toggle').click();
    await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
  } else {
    await openDesktopDatapad(page);
  }
  await page.locator('.datapad__control').press('Enter');
  await page.getByRole('button', { name: 'Personal Archives' }).click();
  await expect(page.getByText('INVALID DIRECTORY')).toBeVisible();
  await expect(page.locator('.datapad-system-status')).toHaveText('DATA ERROR');
  await expect(page.locator('.datapad-system-status__bullet')).toHaveAttribute('data-colour', 'red');
  await expect(page.locator('.digital-reconstruction__line')).toHaveCount(0);
  await expect(page.locator('.digital-reconstruction__target')).toHaveCount(0);
});

test('DP-03231-R1-002 portrait 200 percent text remains contained', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('Mobile') && testInfo.project.name !== 'Desktop Chromium', 'Portrait increased-text scenario');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
  await page.locator('.datapad__control').press('Enter');
  await page.getByRole('button', { name: 'Personal Archives' }).click();

  const geometry = await page.evaluate(() => {
    const app = document.querySelector('.datapad-app').getBoundingClientRect();
    const header = document.querySelector('.personal-archives__header').getBoundingClientRect();
    const status = document.querySelector('.datapad-system-status').getBoundingClientRect();
    const content = document.querySelector('.personal-archives__content').getBoundingClientRect();
    const footer = document.querySelector('.personal-archives__footer').getBoundingClientRect();
    const back = document.querySelector('.personal-archives__back').getBoundingClientRect();
    return { app: app.toJSON(), header: header.toJSON(), status: status.toJSON(), content: content.toJSON(), footer: footer.toJSON(), back: back.toJSON() };
  });

  expect(geometry.status.bottom <= geometry.header.bottom).toBe(true);
  expect(geometry.status.left >= geometry.header.left).toBe(true);
  expect(geometry.content.top >= geometry.header.bottom).toBe(true);
  expect(geometry.footer.bottom <= geometry.app.bottom + 1).toBe(true);
  expect(geometry.back.width).toBeGreaterThanOrEqual(44);
  expect(geometry.back.height).toBeGreaterThanOrEqual(44);
});

test('DP-03242-R1-002 shared viewer Close presents the approved X icon', async ({ page }, testInfo) => {
  for (const hotspot of ['datapad', 'scrapbook']) {
    await page.goto('/');
    if (testInfo.project.name.includes('Mobile')) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('.mobile-header__menu-toggle').click();
      await page.locator('#mobile-navigation').getByRole('button', { name: hotspot === 'datapad' ? 'Datapad' : 'Scrapbook' }).click();
    } else {
      await page.locator(`[data-hotspot-id="${hotspot}"]`).click();
    }
    const close = await page.locator('[data-viewer-close]').evaluate((element) => {
      const style = getComputedStyle(element);
      const before = getComputedStyle(element, '::before');
      return {
        before: before.content,
        aria: element.getAttribute('aria-label'),
        width: parseFloat(style.width),
        height: parseFloat(style.height)
      };
    });
    expect(close.before).toBe('"×"');
    expect(close.aria).toBe('Close object viewer');
    expect(close.width).toBeGreaterThanOrEqual(44);
    expect(close.height).toBeGreaterThanOrEqual(44);
    await page.locator('[data-viewer-close]').click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
  }
});

