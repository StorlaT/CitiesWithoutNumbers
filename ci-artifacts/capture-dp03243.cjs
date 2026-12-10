const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const dir = 'visual-candidates/dp03243-timing-profiles';
  fs.mkdirSync(dir, { recursive: true });

  async function openMobile(page, viewport) {
    await page.setViewportSize(viewport);
    await page.goto('http://127.0.0.1:4173');
    await page.locator('.mobile-header__menu-toggle').click();
    await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
    await page.locator('.datapad__control').press('Enter');
  }

  for (const [name, viewport, mobile] of [
    ['journey-desktop', { width: 1280, height: 720 }, false],
    ['journey-lite-portrait', { width: 390, height: 844 }, true],
    ['journey-lite-landscape', { width: 844, height: 390 }, true]
  ]) {
    const page = await browser.newPage({ viewport });
    if (mobile) await openMobile(page, viewport); else {
      await page.goto('http://127.0.0.1:4173');
      await page.locator('[data-hotspot-id="datapad"]').click();
      await page.locator('.datapad__control').press('Enter');
    }
    await page.getByRole('button', { name: 'Personal Archives' }).click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${dir}/dp03243-${name}-retrieving.png`, fullPage: false });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${dir}/dp03243-${name}-processing.png`, fullPage: false });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${dir}/dp03243-${name}-complete.png`, fullPage: false });
    await page.close();
  }

  const slow = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await slow.route('**/data/characters.json', async route => {
    await new Promise(resolve => setTimeout(resolve, 2200));
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ schemaVersion: 1, characters: [] }) });
  });
  await slow.goto('http://127.0.0.1:4173');
  await slow.locator('[data-hotspot-id="datapad"]').click();
  await slow.locator('.datapad__control').press('Enter');
  await slow.getByRole('button', { name: 'Personal Archives' }).click();
  await slow.waitForTimeout(1800);
  await slow.screenshot({ path: `${dir}/dp03243-slow-holding.png`, fullPage: false });

  await browser.close();
})();
