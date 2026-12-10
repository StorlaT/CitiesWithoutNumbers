const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const dir = 'visual-candidates/dp03242-r1';
  fs.mkdirSync(dir, { recursive: true });

  async function openMobile(page, viewport) {
    await page.setViewportSize(viewport);
    await page.goto('http://127.0.0.1:4173');
    await page.locator('.mobile-header__menu-toggle').click();
    await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
    await page.locator('.datapad__control').press('Enter');
  }

  const desktop = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await desktop.goto('http://127.0.0.1:4173');
  await desktop.locator('[data-hotspot-id="datapad"]').click();
  await desktop.screenshot({ path: `${dir}/dp03242-r1-close-desktop.png`, fullPage: false });
  await desktop.close();

  for (const [name, viewport] of [['mobile-portrait', { width: 390, height: 844 }], ['mobile-landscape', { width: 844, height: 390 }]]) {
    const page = await browser.newPage({ viewport });
    await openMobile(page, viewport);
    await page.screenshot({ path: `${dir}/dp03242-r1-close-${name}.png`, fullPage: false });
    await page.getByRole('button', { name: 'Personal Archives' }).click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${dir}/dp03242-r1-${name}-reconstruction.png`, fullPage: false });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${dir}/dp03242-r1-${name}-complete.png`, fullPage: false });
    await page.close();
  }

  const scrapbook = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await scrapbook.goto('http://127.0.0.1:4173');
  await scrapbook.locator('[data-hotspot-id="scrapbook"]').click();
  await scrapbook.screenshot({ path: `${dir}/dp03242-r1-close-scrapbook.png`, fullPage: false });
  await scrapbook.close();

  await browser.close();
})();
