const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const dir = 'visual-candidates/dp032cert-final';
  fs.mkdirSync(dir, { recursive: true });

  async function openDesktop(page) {
    await page.goto('http://127.0.0.1:4173');
    await page.locator('[data-hotspot-id=datapad]').click();
    await page.locator('.datapad__control').press('Enter');
  }

  async function openMobile(page) {
    await page.goto('http://127.0.0.1:4173');
    await page.locator('.mobile-header__menu-toggle').click();
    await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
    await page.locator('.datapad__control').press('Enter');
  }

  const homes = [
    ['desktop-home', { width: 1280, height: 720 }, false, false],
    ['portrait-home', { width: 390, height: 844 }, true, false],
    ['narrow-portrait-home', { width: 320, height: 568 }, true, false],
    ['landscape-home', { width: 844, height: 390 }, true, false],
    ['compact-landscape-home', { width: 667, height: 375 }, true, false],
    ['portrait-increased-text', { width: 390, height: 844 }, true, true]
  ];

  for (const [name, viewport, mobile, text] of homes) {
    const page = await browser.newPage({ viewport });
    if (text) await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    if (mobile) await openMobile(page); else await openDesktop(page);
    await page.screenshot({ path: `${dir}/dp032cert-${name}.png`, fullPage: false });
    await page.close();
  }

  const archives = [
    ['desktop-archives', { width: 1280, height: 720 }],
    ['portrait-archives', { width: 390, height: 844 }],
    ['narrow-portrait-archives', { width: 320, height: 568 }],
    ['landscape-archives', { width: 844, height: 390 }],
    ['compact-landscape-archives', { width: 667, height: 375 }]
  ];

  for (const [name, viewport] of archives) {
    const page = await browser.newPage({ viewport });
    if (viewport.width <= 1023) await openMobile(page); else await openDesktop(page);
    await page.getByRole('button', { name: 'Personal Archives' }).click();
    await page.waitForTimeout(1300);
    await page.screenshot({ path: `${dir}/dp032cert-${name}.png`, fullPage: false });
    await page.close();
  }

  for (const [name, delay] of [['initializing', 50], ['retrieving', 350], ['verifying', 650], ['processing', 950], ['ready', 1300]]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await openMobile(page);
    await page.getByRole('button', { name: 'Personal Archives' }).click();
    await page.waitForTimeout(delay);
    await page.screenshot({ path: `${dir}/dp032cert-portrait-${name}.png`, fullPage: false });
    await page.close();
  }

  const errorPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await errorPage.route('**/data/characters.json', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schemaVersion: 99, characters: [] })
  }));
  await openMobile(errorPage);
  await errorPage.getByRole('button', { name: 'Personal Archives' }).click();
  await errorPage.waitForTimeout(100);
  await errorPage.screenshot({ path: `${dir}/dp032cert-portrait-error.png`, fullPage: false });
  await errorPage.close();

  const landscapeText = await browser.newPage({ viewport: { width: 844, height: 390 } });
  await openMobile(landscapeText);
  await landscapeText.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await landscapeText.screenshot({ path: `${dir}/dp032cert-landscape-increased-text.png`, fullPage: false });
  await landscapeText.close();

  await browser.close();
})();
