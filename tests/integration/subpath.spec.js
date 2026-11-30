import { test, expect } from '@playwright/test';

test('REQ-DEPLOY-001 relative paths do not escape the repository subpath', async ({ page }) => {
  await page.goto('/');
  const refs = await page.evaluate(() => {
    const image = document.querySelector('.room__background');
    return {
      image: image?.getAttribute('src'),
      script: document.querySelector('script[type="module"]')?.getAttribute('src')
    };
  });
  expect(refs.image).toBe('./assets/backgrounds/vespor-room.webp');
  expect(refs.script).toBe('./js/main.js');

  const dataResponse = await page.request.get('/data/hotspots.json');
  expect(dataResponse.ok()).toBe(true);
});
