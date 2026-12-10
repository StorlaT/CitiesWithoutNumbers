const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const dir = 'visual-candidates/dp03242-synchronization';
  fs.mkdirSync(dir, { recursive: true });

  async function openMobile(page, viewport) {
    await page.setViewportSize(viewport);
    await page.goto('http://127.0.0.1:4173');
    await page.locator('.mobile-header__menu-toggle').click();
    await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
    await page.locator('.datapad__control').press('Enter');
  }

  async function openDesktop(page) {
    await page.goto('http://127.0.0.1:4173');
    await page.locator('[data-hotspot-id=datapad]').click();
    await page.locator('.datapad__control').press('Enter');
  }

  for (const [name, viewport, mobile] of [
    ['desktop-after', { width: 1280, height: 720 }, false],
    ['portrait-after', { width: 390, height: 844 }, true],
    ['landscape-after', { width: 844, height: 390 }, true]
  ]) {
    const page = await browser.newPage({ viewport });
    if (mobile) await openMobile(page, viewport); else await openDesktop(page);
    await page.getByRole('button', { name: 'Personal Archives' }).click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${dir}/dp03242-${name}-initializing-or-retrieving.png`, fullPage: false });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${dir}/dp03242-${name}-processing.png`, fullPage: false });
    await page.waitForTimeout(650);
    await page.screenshot({ path: `${dir}/dp03242-${name}-complete.png`, fullPage: false });
    await page.close();
  }

  const slow = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await slow.route('**/data/characters.json', async route => {
    await new Promise(resolve => setTimeout(resolve, 1800));
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ schemaVersion: 1, characters: [] }) });
  });
  await openMobile(slow, { width: 390, height: 844 });
  await slow.getByRole('button', { name: 'Personal Archives' }).click();
  await slow.waitForTimeout(1300);
  await slow.screenshot({ path: `${dir}/dp03242-slow-holding.png`, fullPage: false });
  await slow.waitForTimeout(700);
  await slow.screenshot({ path: `${dir}/dp03242-slow-complete.png`, fullPage: false });
  await slow.close();

  const error = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await error.route('**/data/characters.json', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schemaVersion: 99, characters: [] })
  }));
  await openMobile(error, { width: 390, height: 844 });
  await error.getByRole('button', { name: 'Personal Archives' }).click();
  await error.screenshot({ path: `${dir}/dp03242-error.png`, fullPage: false });
  await error.close();

  await browser.close();
})();
