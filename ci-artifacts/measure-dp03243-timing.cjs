const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  for (const [name, viewport, mobile] of [
    ['journey', { width: 1280, height: 720 }, false],
    ['journey-lite-portrait', { width: 390, height: 844 }, true],
    ['journey-lite-landscape', { width: 844, height: 390 }, true]
  ]) {
    const page = await browser.newPage({ viewport });
    await page.goto('http://127.0.0.1:4173');
    if (mobile) {
      await page.locator('.mobile-header__menu-toggle').click();
      await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
    } else {
      await page.locator('[data-hotspot-id="datapad"]').click();
    }
    await page.locator('.datapad__control').press('Enter');
    const started = Date.now();
    await page.getByRole('button', { name: 'Personal Archives' }).click();

    const samples = [];
    for (let index = 0; index < 20; index += 1) {
      await page.waitForTimeout(100);
      samples.push(await page.evaluate(() => {
        const status = document.querySelector('.datapad-system-status__message')?.textContent;
        const line = document.querySelector('.digital-reconstruction__line')?.getBoundingClientRect();
        const finalVisible = !!document.querySelector('.personal-archives__status');
        return { status, lineLeft: line?.left ?? null, finalVisible };
      }));
    }

    console.log(name, JSON.stringify({ wallElapsed: Date.now() - started, samples }));
    await page.close();
  }
  await browser.close();
})();
