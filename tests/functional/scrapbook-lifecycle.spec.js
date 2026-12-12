import { test, expect } from '@playwright/test';

async function openLifecycleFixture(page) {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.evaluate(async () => {
    const { ObjectViewer } = await import('./js/object-viewer.js');
    const dialog = document.createElement('dialog');
    dialog.className = 'viewer';
    dialog.innerHTML = `
      <h2 data-viewer-title></h2>
      <p data-viewer-description></p>
      <button data-viewer-close>Close</button>
      <div data-viewer-content></div>
    `;
    document.body.append(dialog);
    const viewer = new ObjectViewer(dialog);
    const hotspot = { id: 'scrapbook', contentView: 'scrapbook', label: 'Scrapbook', description: 'Scrapbook' };
    await viewer.open(hotspot, document.querySelector('[data-hotspot-id="scrapbook"]'));

    const harness = {
      viewer,
      dialog,
      engine: viewer.scrapbook,
      hotspot,
      operations: [],
      animations: [],
      decodeCalls: 0,
      makeDecodeGate() {
        this.decodeCalls = 0;
        this.decodeStates = [];
        this.decodeGate = {};
        this.decodeGate.promise = new Promise((resolve, reject) => {
          this.decodeGate.resolve = resolve;
          this.decodeGate.reject = reject;
        });
      }
    };
    harness.makeDecodeGate();
    window.scrapbookLifecycle = harness;

    HTMLImageElement.prototype.decode = function () {
      harness.decodeCalls += 1;
      harness.decodeStates.push(harness.dialog.querySelector('.scrapbook__book').dataset.pageTurnState);
      return harness.decodeGate.promise;
    };
    const originalAnimate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (!this.classList.contains('scrapbook__turn-sheet')) return originalAnimate.apply(this, args);
      const animation = {
        playState: 'running',
        cancelled: false,
        effect: { getComputedTiming: () => ({ progress: 0 }) },
        cancel() {
          this.cancelled = true;
          this.playState = 'idle';
        },
        finish() {
          this.playState = 'finished';
          this.resolve();
        }
      };
      animation.finished = new Promise((resolve, reject) => {
        animation.resolve = resolve;
        animation.reject = reject;
      });
      harness.animations.push(animation);
      return animation;
    };
    const next = harness.engine.next.bind(harness.engine);
    harness.engine.next = () => {
      const operation = next();
      harness.operations.push(operation);
      return operation;
    };
  });
}

async function startTurn(page) {
  return page.evaluate(() => {
    const h = window.scrapbookLifecycle;
    const book = h.dialog.querySelector('.scrapbook__book');
    book.querySelector('.scrapbook__corner--next').click();
    return {
      state: book.dataset.pageTurnState,
      decodeCalls: h.decodeCalls,
      decodeStates: h.decodeStates,
      layers: book.querySelectorAll('.scrapbook__turn-layer').length
    };
  });
}

async function waitForAnimation(page, count) {
  await page.waitForFunction((expected) => window.scrapbookLifecycle.animations.length === expected, count);
}

async function expectIdleOpening(page) {
  const dialog = page.locator('dialog.viewer').last();
  await expect(dialog.locator('.scrapbook__status')).toHaveText('Opening spread');
  await expect(dialog.locator('.scrapbook__book')).toHaveAttribute('data-page-turn-state', 'idle');
  await expect(dialog.locator('.scrapbook__book--turning')).toHaveCount(0);
  await expect(dialog.locator('.scrapbook__turn-layer')).toHaveCount(0);
}

test('DP-033-R3-001 turn stays turning from synchronous acceptance through animation and cleanup', async ({ page }) => {
  await openLifecycleFixture(page);
  const initial = await startTurn(page);
  expect(initial.state).toBe('turning');
  expect(initial.decodeCalls).toBeGreaterThan(0);
  expect(new Set(initial.decodeStates)).toEqual(new Set(['turning']));
  expect(initial.layers).toBe(0);
  const dialog = page.locator('dialog.viewer').last();
  await expect(dialog.locator('.scrapbook__book')).toHaveAttribute('data-page-turn-state', 'turning');
  await expect(dialog.locator('.scrapbook__status')).toHaveText('Opening spread');

  await page.evaluate(() => window.scrapbookLifecycle.decodeGate.resolve());
  await waitForAnimation(page, 1);
  await expect(dialog.locator('.scrapbook__book')).toHaveAttribute('data-page-turn-state', 'turning');
  await expect(dialog.locator('.scrapbook__book--turning > .scrapbook__turn-layer')).toHaveCount(1);
  await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    h.animations[0].finish();
    await h.operations[0];
  });
  await expect(dialog.locator('.scrapbook__status')).toHaveText('Memory spread 1');
  await expect(dialog.locator('.scrapbook__book')).toHaveAttribute('data-page-turn-state', 'idle');
  await expect(dialog.locator('.scrapbook__book--turning, .scrapbook__turn-layer')).toHaveCount(0);
  await expect(dialog.locator('.scrapbook__corner--previous')).toBeEnabled();
  await expect(dialog.locator('.scrapbook__corner--next')).toBeEnabled();
});

test('DP-033-R3-002 cancellation during decode cannot navigate or disturb a newer turn', async ({ page }) => {
  await openLifecycleFixture(page);
  expect((await startTurn(page)).state).toBe('turning');
  await page.evaluate(() => {
    const h = window.scrapbookLifecycle;
    h.oldDecodeGate = h.decodeGate;
    h.engine.cancelPageTurn();
    h.makeDecodeGate();
  });
  await expectIdleOpening(page);
  expect((await startTurn(page)).state).toBe('turning');
  await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    h.oldDecodeGate.resolve();
    await h.operations[0];
  });
  const dialog = page.locator('dialog.viewer').last();
  await expect(dialog.locator('.scrapbook__book')).toHaveAttribute('data-page-turn-state', 'turning');
  await expect(dialog.locator('.scrapbook__status')).toHaveText('Opening spread');
  await expect(dialog.locator('.scrapbook__turn-layer')).toHaveCount(0);
  await page.evaluate(() => window.scrapbookLifecycle.decodeGate.resolve());
  await waitForAnimation(page, 1);
  await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    h.animations[0].finish();
    await h.operations[1];
  });
  await expect(dialog.locator('.scrapbook__status')).toHaveText('Memory spread 1');
  await expect(dialog.locator('.scrapbook__book')).toHaveAttribute('data-page-turn-state', 'idle');
  await expect(dialog.locator('.scrapbook__turn-layer')).toHaveCount(0);
});

test('DP-033-R3-003 resize cancels an active animation and stale completion cannot affect a newer turn', async ({ page }) => {
  await openLifecycleFixture(page);
  await startTurn(page);
  await page.evaluate(() => window.scrapbookLifecycle.decodeGate.resolve());
  await waitForAnimation(page, 1);
  const cancelled = await page.evaluate(() => {
    const h = window.scrapbookLifecycle;
    h.engine.handleResize();
    h.makeDecodeGate();
    return h.animations[0].cancelled;
  });
  expect(cancelled).toBe(true);
  await expectIdleOpening(page);
  expect((await startTurn(page)).state).toBe('turning');
  await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    h.animations[0].finish();
    await h.operations[0];
  });
  const dialog = page.locator('dialog.viewer').last();
  await expect(dialog.locator('.scrapbook__book')).toHaveAttribute('data-page-turn-state', 'turning');
  await expect(dialog.locator('.scrapbook__status')).toHaveText('Opening spread');
  await page.evaluate(() => window.scrapbookLifecycle.decodeGate.resolve());
  await waitForAnimation(page, 2);
  await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    h.animations[1].finish();
    await h.operations[1];
  });
  await expect(dialog.locator('.scrapbook__status')).toHaveText('Memory spread 1');
  await expect(dialog.locator('.scrapbook__book--turning, .scrapbook__turn-layer')).toHaveCount(0);
});

test('DP-033-R3-004 viewer closure cancels animation and stale completion cannot change a reopened book', async ({ page }) => {
  await openLifecycleFixture(page);
  await startTurn(page);
  await page.evaluate(() => window.scrapbookLifecycle.decodeGate.resolve());
  await waitForAnimation(page, 1);
  const closed = await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    h.viewer.close();
    const result = {
      cancelled: h.animations[0].cancelled,
      open: h.dialog.open,
      layers: h.dialog.querySelectorAll('.scrapbook__turn-layer').length
    };
    await h.viewer.open(h.hotspot, document.querySelector('[data-hotspot-id="scrapbook"]'));
    return result;
  });
  expect(closed).toEqual({ cancelled: true, open: false, layers: 0 });
  await expectIdleOpening(page);
  await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    h.animations[0].finish();
    await h.operations[0];
  });
  await expectIdleOpening(page);
});

test('DP-033-R3-005 replacement during decode or animation cannot advance or alter the replacement', async ({ page }) => {
  await openLifecycleFixture(page);
  await startTurn(page);
  await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    h.engine.render();
    h.decodeGate.resolve();
    await h.operations[0];
  });
  await expectIdleOpening(page);
  await page.evaluate(() => window.scrapbookLifecycle.makeDecodeGate());
  await startTurn(page);
  await page.evaluate(() => window.scrapbookLifecycle.decodeGate.resolve());
  await waitForAnimation(page, 1);
  const detached = await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    const oldBook = h.dialog.querySelector('.scrapbook__book');
    h.engine.render();
    h.animations[0].finish();
    await h.operations[1];
    return {
      connected: oldBook.isConnected,
      layers: oldBook.querySelectorAll('.scrapbook__turn-layer').length,
      turningClass: oldBook.classList.contains('scrapbook__book--turning'),
      state: oldBook.dataset.pageTurnState
    };
  });
  expect(detached).toEqual({ connected: false, layers: 0, turningClass: false, state: 'idle' });
  await expectIdleOpening(page);
  expect(await page.evaluate(() => window.scrapbookLifecycle.animations[0].cancelled)).toBe(true);
});

test('DP-033-R3-006 rejected decoding permits navigation and rejected animation restores the current book', async ({ page }) => {
  await openLifecycleFixture(page);
  await startTurn(page);
  await page.evaluate(() => window.scrapbookLifecycle.decodeGate.reject(new Error('Controlled decode failure')));
  await waitForAnimation(page, 1);
  await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    h.animations[0].finish();
    await h.operations[0];
    h.makeDecodeGate();
  });
  const dialog = page.locator('dialog.viewer').last();
  await expect(dialog.locator('.scrapbook__status')).toHaveText('Memory spread 1');
  await expect(dialog.locator('.scrapbook__book')).toHaveAttribute('data-page-turn-state', 'idle');
  await expect(dialog.locator('.scrapbook__turn-layer')).toHaveCount(0);
  await startTurn(page);
  await page.evaluate(() => window.scrapbookLifecycle.decodeGate.resolve());
  await waitForAnimation(page, 2);
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.evaluate(async () => {
    const h = window.scrapbookLifecycle;
    h.animations[1].reject(new Error('Controlled animation failure'));
    await h.operations[1];
  });
  expect(errors.some((message) => message.includes('Scrapbook page turn failed:'))).toBe(true);
  await expect(dialog.locator('.scrapbook__status')).toHaveText('Memory spread 1');
  await expect(dialog.locator('.scrapbook__book')).toHaveAttribute('data-page-turn-state', 'idle');
  await expect(dialog.locator('.scrapbook__book--turning, .scrapbook__turn-layer')).toHaveCount(0);
  expect(await page.evaluate(() => window.scrapbookLifecycle.animations[1].cancelled)).toBe(true);
  await expect(dialog.locator('.scrapbook__corner--next')).toBeEnabled();
});

test('DP-033-R3-007 reduced motion navigates without decoding or an animation layer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openLifecycleFixture(page);
  await startTurn(page);
  const dialog = page.locator('dialog.viewer').last();
  await expect(dialog.locator('.scrapbook__status')).toHaveText('Memory spread 1');
  await expect(dialog.locator('.scrapbook__book')).toHaveAttribute('data-page-turn-state', 'idle');
  await expect(dialog.locator('.scrapbook__book--turning, .scrapbook__turn-layer')).toHaveCount(0);
  expect(await page.evaluate(() => ({
    decodeCalls: window.scrapbookLifecycle.decodeCalls,
    animations: window.scrapbookLifecycle.animations.length
  }))).toEqual({ decodeCalls: 0, animations: 0 });
});
