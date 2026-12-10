const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['mobile-portrait', { width: 390, height: 844 }], ['mobile-landscape', { width: 844, height: 390 }]]) {
    const page = await browser.newPage({ viewport });
    await page.goto('http://127.0.0.1:4173');
    if (viewport.width <= 1023) {
      await page.locator('.mobile-header__menu-toggle').click();
      await page.locator('#mobile-navigation').getByRole('button', { name: 'Datapad' }).click();
    } else {
      await page.locator('[data-hotspot-id=datapad]').click();
    }
    await page.locator('.datapad__control').press('Enter');

    const started = Date.now();
    await page.getByRole('button', { name: 'Personal Archives' }).click();

    const samples = [];
    for (let index = 0; index < 10; index += 1) {
      await page.waitForTimeout(100);
      samples.push(await page.evaluate(() => {
        const line = document.querySelector('.digital-reconstruction__line');
        const header = document.querySelector('.personal-archives__header');
        const content = document.querySelector('.personal-archives__content');
        const status = document.querySelector('.datapad-system-status');
        const lineRect = line?.getBoundingRect?.() || line?.getBoundingClientRect();
        const headerRect = header?.getBoundingClientRect();
        const contentRect = content?.getBoundingClientRect();
        const statusText = status?.querySelector('.datapad-system-status__message')?.textContent;
        const emptyVisible = !!document.querySelector('.personal-archives__status');
        return {
          elapsed: performance.now(),
          lineLeft: lineRect?.left ?? null,
          lineWidth: lineRect?.width ?? null,
          headerRight: headerRect?.right ?? null,
          contentRight: contentRect?.right ?? null,
          statusText,
          emptyVisible
        };
      }));
    }

    console.log(name, JSON.stringify({ wallElapsed: Date.now() - started, samples }));
    await page.close();
  }
  await browser.close();
})();
