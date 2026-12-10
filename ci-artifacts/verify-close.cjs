const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  for (const hotspot of ['datapad', 'scrapbook']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto('http://127.0.0.1:4173');
    await page.locator(`[data-hotspot-id="${hotspot}"]`).click();
    const result = await page.locator('[data-viewer-close]').evaluate((element) => {
      const style = getComputedStyle(element);
      const before = getComputedStyle(element, '::before');
      return {
        before: before.content,
        text: element.textContent,
        aria: element.getAttribute('aria-label'),
        width: style.width,
        height: style.height
      };
    });
    console.log(hotspot, JSON.stringify(result));
    await page.close();
  }
  await browser.close();
})();
