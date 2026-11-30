import { test, expect } from '@playwright/test';

async function openScrapbook(page) {
  await page.goto('/');
  const hotspot = page.locator('[data-hotspot-id="scrapbook"]');
  await expect(hotspot).toBeVisible({ timeout: 10_000 });
  await hotspot.click({ position: { x: 2, y: 2 } });
  await expect(page.getByRole('dialog', { name: 'Scrapbook' })).toBeVisible();
}

test('REQ-SCRAPBOOK-101 desktop opening spread uses inside cover and title page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop scrapbook scenario');
  await openScrapbook(page);
  await expect(page.locator('.scrapbook')).toBeVisible();
  await expect(page.locator('.scrapbook__status')).toHaveText('Opening spread');
  await expect(page.locator('.scrapbook__page')).toHaveCount(2);
  await expect(page.locator('.scrapbook__corner--previous')).toBeDisabled();
  await expect(page.locator('.scrapbook__image').nth(0)).toHaveAttribute('src', /scrapbook-inside-cover\.webp$/);
  await expect(page.locator('.scrapbook__image').nth(1)).toHaveAttribute('src', /scrapbook-title-page\.webp$/);
  await expect(page.locator('.scrapbook__book')).toBeVisible();
  await expect(page.locator('.scrapbook__lining')).toBeVisible();
  await expect(page.locator('.scrapbook__spine')).toBeVisible();
  await expect(page.locator('.scrapbook__ring')).toHaveCount(5);
});

test('REQ-SCRAPBOOK-102 desktop memory navigation and odd final blank page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop scrapbook scenario');
  await openScrapbook(page);
  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();
  await expect(page.locator('.scrapbook__status')).toHaveText('Memory spread 1');
  await expect(page.locator('.scrapbook__image').nth(0)).toHaveAttribute('src', /scrapbook-aura-quiet-moment\.webp$/);
  await expect(page.locator('.scrapbook__image').nth(1)).toHaveAttribute('src', /scrapbook-vex-rust-and-circuit\.webp$/);

  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();
  await expect(page.locator('.scrapbook__image').nth(0)).toHaveAttribute('src', /scrapbook-via-quality-time\.webp$/);

  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();
  await expect(page.locator('.scrapbook__image').nth(0)).toHaveAttribute('src', /scrapebook-dickard-prank\.webp$/);
  await expect(page.locator('.scrapbook__image').nth(1)).toHaveAttribute('src', /scrapebook-nikolai-priceless\.webp$/);

  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();
  await expect(page.locator('.scrapbook__image').nth(0)).toHaveAttribute('src', /scrapbook-crew-getaway\.webp$/);
  await expect(page.locator('.scrapbook__image').nth(1)).toHaveAttribute('src', /scrapbook-blank-page\.webp$/);
});

test('REQ-SCRAPBOOK-103 desktop closing spread and Escape dismissal', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop scrapbook scenario');
  await openScrapbook(page);
  for (let index = 0; index < 5; index += 1) {
    await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();
  }
  await expect(page.locator('.scrapbook__status')).toHaveText('Closing spread');
  await expect(page.locator('.scrapbook__corner--next')).toBeDisabled();
  await expect(page.locator('.scrapbook__image').nth(1)).toHaveAttribute('src', /scrapbook-inside-cover\.webp$/);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('[data-hotspot-id="scrapbook"]')).toBeFocused();
});

test('REQ-SCRAPBOOK-104 mobile title and memory navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.mobile-header__menu-toggle').click();
  await page.locator('#mobile-navigation').getByRole('button', { name: 'Scrapbook' }).click();
  await expect(page.getByRole('dialog', { name: 'Scrapbook' })).toBeVisible();
  await expect(page.locator('.scrapbook__status')).toHaveText('Title page');
  await expect(page.locator('.scrapbook__spread--mobile .scrapbook__page')).toHaveCount(1);

  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();
  await expect(page.locator('.scrapbook__status')).toHaveText('Memory page 1 of 7');
  await expect(page.locator('.scrapbook__image')).toHaveAttribute('src', /scrapbook-aura-quiet-moment\.webp$/);
});

test('REQ-SCRAPBOOK-105 memory opens an original photograph and Escape restores spread', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop scrapbook photo scenario');
  await openScrapbook(page);
  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();

  const memory = page.getByRole('button', { name: 'Enlarge photograph: A Rare Quiet Moment' });
  await expect(memory).toBeVisible();
  await memory.click();

  const photoViewer = page.getByRole('dialog', { name: 'A Rare Quiet Moment' });
  await expect(photoViewer).toBeVisible();
  await expect(page.locator('.scrapbook-photo-viewer__image')).toHaveAttribute('src', /aura-original\.webp$/);

  await page.keyboard.press('Escape');
  await expect(photoViewer).not.toBeAttached();
  await expect(memory).toBeFocused();
  await expect(page.getByRole('dialog', { name: 'Scrapbook' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('REQ-SCRAPBOOK-106 missing full image falls back to decorated memory artwork', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('Mobile'), 'Desktop scrapbook photo scenario');
  await page.route('**/data/scrapbook.json', async (route) => {
    const response = await route.fetch();
    const config = await response.json();
    config.pages[0].fullImage = 'assets/scrapbook/photos/missing-original.webp';
    await route.fulfill({ json: config });
  });
  await openScrapbook(page);
  await page.getByRole('button', { name: 'Turn to next scrapbook spread or page' }).click();
  await page.getByRole('button', { name: 'Enlarge photograph: A Rare Quiet Moment' }).click();

  await expect(page.locator('.scrapbook-photo-viewer__image')).toBeVisible();
  await expect(page.locator('.scrapbook-photo-viewer__image')).toHaveAttribute('src', /scrapbook-aura-quiet-moment\.webp$/);
});
