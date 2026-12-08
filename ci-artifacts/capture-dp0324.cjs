const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const dir = 'visual-candidates/dp0324-reconstruction';
  fs.mkdirSync(dir, { recursive: true });

  async function open(page, viewport) {
    await page.goto('http://127.0.0.1:4173');
    if (viewport.width <= 1023) {
      await page.locator('.mobile-header__menu-toggle').click();
      await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
    } else {
      await page.locator('[data-hotspot-id=datapad]').click();
    }
    await page.locator('.datapad__control').press('Enter');
  }

  const presentations = [
    ['desktop', { width: 1280, height: 720 }],
    ['portrait', { width: 390, height: 844 }],
    ['landscape', { width: 844, height: 390 }],
    ['narrow', { width: 320, height: 568 }],
    ['compact', { width: 667, height: 375 }]
  ];

  for (const [name, viewport] of presentations) {
    const page = await browser.newPage({ viewport });
    await open(page, viewport);
    await page.getByRole('button', { name: 'Personal Archives' }).click();
    await page.waitForTimeout(50);
    await page.screenshot({ path: `${dir}/dp0324-${name}-reconstruction-025.png`, fullPage: false });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${dir}/dp0324-${name}-reconstruction-050.png`, fullPage: false });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${dir}/dp0324-${name}-reconstruction-075.png`, fullPage: false });
    await page.waitForTimeout(650);
    await page.screenshot({ path: `${dir}/dp0324-${name}-reconstruction-complete.png`, fullPage: false });
    await page.close();
  }

  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await open(reduced, { width: 390, height: 844 });
  await reduced.getByRole('button', { name: 'Personal Archives' }).click();
  await reduced.screenshot({ path: `${dir}/dp0324-reduced-motion.png`, fullPage: false });
  await reduced.close();

  const error = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await error.route('**/data/characters.json', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schemaVersion: 99, characters: [] })
  }));
  await open(error, { width: 390, height: 844 });
  await error.getByRole('button', { name: 'Personal Archives' }).click();
  await error.screenshot({ path: `${dir}/dp0324-error.png`, fullPage: false });
  await error.close();

  await browser.close();
})();
