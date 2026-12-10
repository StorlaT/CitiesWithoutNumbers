const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const dir = 'visual-candidates/dp03241-fluidity';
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
    ['landscape-after', { width: 844, height: 390 }, true],
    ['narrow-portrait', { width: 320, height: 568 }, true],
    ['compact-landscape', { width: 667, height: 375 }, true]
  ]) {
    const page = await browser.newPage({ viewport });
    if (mobile) await openMobile(page, viewport); else await openDesktop(page);
    await page.getByRole('button', { name: 'Personal Archives' }).click();
    await page.waitForTimeout(650);
    await page.screenshot({ path: `${dir}/dp03241-${name}-reconstruction.png`, fullPage: false });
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
  await slow.screenshot({ path: `${dir}/dp03241-slow-holding.png`, fullPage: false });
  await slow.waitForTimeout(600);
  await slow.screenshot({ path: `${dir}/dp03241-slow-complete.png`, fullPage: false });
  await slow.close();

  const cancelled = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await openMobile(cancelled, { width: 390, height: 844 });
  await cancelled.getByRole('button', { name: 'Personal Archives' }).click();
  await cancelled.waitForTimeout(350);
  await cancelled.getByRole('button', { name: 'Back', exact: true }).click();
  await cancelled.screenshot({ path: `${dir}/dp03241-cancelled-home.png`, fullPage: false });
  await cancelled.close();

  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await openMobile(reduced, { width: 390, height: 844 });
  await reduced.getByRole('button', { name: 'Personal Archives' }).click();
  await reduced.screenshot({ path: `${dir}/dp03241-reduced-motion.png`, fullPage: false });
  await reduced.close();

  await browser.close();
})();
