import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SystemActivityController,
  SYSTEM_ACTIVITY_MESSAGES,
  SYSTEM_ACTIVITY_PRESENTATION
} from '../../js/system-activity-controller.js';
import { getPresentationTiming } from '../../js/presentation-timing.js';

function createFakeScheduler() {
  let now = 0;
  let nextId = 1;
  const timers = new Map();

  return {
    now: () => now,
    setTimer: (callback, delay) => {
      const id = nextId++;
      timers.set(id, { callback, due: now + delay });
      return id;
    },
    clearTimer: (id) => timers.delete(id),
    advance(milliseconds) {
      const target = now + milliseconds;
      while (true) {
        const next = [...timers.entries()]
          .filter(([, timer]) => timer.due <= target)
          .sort((a, b) => a[1].due - b[1].due)[0];
        if (!next) break;
        const [id, timer] = next;
        timers.delete(id);
        now = timer.due;
        timer.callback();
      }
      now = target;
    }
  };
}

test('DP-0322-001 initial activity state is system ready', () => {
  const controller = new SystemActivityController();
  assert.deepEqual(controller.getState(), {
    state: 'ready',
    message: SYSTEM_ACTIVITY_MESSAGES.READY
  });
});

test('DP-0322-002 staged opening sequence presents Journey Lite stages deterministically', async () => {
  const scheduler = createFakeScheduler();
  const timing = getPresentationTiming('journeyLite');
  const controller = new SystemActivityController({
    now: scheduler.now,
    setTimer: scheduler.setTimer,
    clearTimer: scheduler.clearTimer,
    presentationTiming: timing
  });
  let resolveOperation;
  const operation = new Promise((resolve) => { resolveOperation = resolve; });
  const run = controller.start('openPersonalArchives', () => operation);

  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.INITIALIZING);
  scheduler.advance(timing.retrievingOffsetMs);
  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.RETRIEVING);
  scheduler.advance(timing.processingOffsetMs - timing.retrievingOffsetMs);
  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.PROCESSING);
  assert.notEqual(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.VERIFYING);

  resolveOperation({ loadingState: 'empty' });
  await Promise.resolve();
  let settled = false;
  run.then(() => { settled = true; });
  scheduler.advance(timing.durationMs - timing.processingOffsetMs - 1);
  await Promise.resolve();
  assert.equal(settled, false);
  scheduler.advance(1);
  await run;
  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.READY);
});

test('DP-0322-003 fast operation waits for minimum 1200 ms presentation', async () => {
  const scheduler = createFakeScheduler();
  const timing = getPresentationTiming('journeyLite');
  const controller = new SystemActivityController({
    now: scheduler.now,
    setTimer: scheduler.setTimer,
    clearTimer: scheduler.clearTimer,
    presentationTiming: timing
  });
  const run = controller.start('openPersonalArchives', async () => ({ loadingState: 'empty' }));
  scheduler.advance(timing.durationMs - 1);
  let settled = false;
  run.then(() => { settled = true; });
  await Promise.resolve();
  assert.equal(settled, false);
  scheduler.advance(1);
  await run;
  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.READY);
});

test('DP-0322-004 slow operation completes after actual operation', async () => {
  const scheduler = createFakeScheduler();
  let resolveOperation;
  const controller = new SystemActivityController({
    now: scheduler.now,
    setTimer: scheduler.setTimer,
    clearTimer: scheduler.clearTimer
  });
  const run = controller.start('openPersonalArchives', () => new Promise((resolve) => { resolveOperation = resolve; }));
  scheduler.advance(1500);
  resolveOperation({ loadingState: 'ready' });
  const result = await run;
  assert.equal(result.cancelled, false);
  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.READY);
});

test('DP-0322-005 failing operation enters DATA ERROR', async () => {
  const controller = new SystemActivityController({ reducedMotion: true });
  const run = await controller.start('openPersonalArchives', async () => {
    throw new Error('Synthetic failure');
  });
  assert.equal(run.cancelled, false);
  assert.equal(controller.getState().state, 'error');
  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.DATA_ERROR);
});

test('DP-0322-006 cancellation prevents stale completion', async () => {
  const controller = new SystemActivityController({ reducedMotion: true });
  let resolveOperation;
  const run = controller.start('openPersonalArchives', () => new Promise((resolve) => { resolveOperation = resolve; }));
  controller.cancel();
  resolveOperation({ loadingState: 'ready' });
  const result = await run;
  assert.equal(result.cancelled, true);
  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.READY);
});

test('DP-0322-007 reduced motion short-circuits staged timers', async () => {
  const controller = new SystemActivityController({ reducedMotion: true });
  await controller.start('openPersonalArchives', async () => ({ loadingState: 'empty' }));
  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.READY);
});

test('DP-0323-008 centralized ready presentation is solid cyan', () => {
  const controller = new SystemActivityController();
  assert.deepEqual(controller.getPresentation(), SYSTEM_ACTIVITY_PRESENTATION.ready);
});

test('DP-0323-009 centralized active presentations map label, colour and pulse', () => {
  const controller = new SystemActivityController({ reducedMotion: true });
  controller.setActivity('active', SYSTEM_ACTIVITY_MESSAGES.RETRIEVING);
  assert.deepEqual(controller.getPresentation(), {
    label: 'RETRIEVING DATA', colour: 'orange', animated: true
  });
  controller.setActivity('active', SYSTEM_ACTIVITY_MESSAGES.VERIFYING);
  assert.deepEqual(controller.getPresentation(), {
    label: 'VERIFYING DATA', colour: 'amber', animated: true
  });
  controller.setActivity('active', SYSTEM_ACTIVITY_MESSAGES.PROCESSING);
  assert.deepEqual(controller.getPresentation(), {
    label: 'PROCESSING', colour: 'green', animated: true
  });
});

test('DP-0323-010 DATA ERROR is solid red', () => {
  const controller = new SystemActivityController({ reducedMotion: true });
  controller.setActivity('error', SYSTEM_ACTIVITY_MESSAGES.DATA_ERROR);
  assert.deepEqual(controller.getPresentation(), {
    label: 'DATA ERROR', colour: 'red', animated: false
  });
});

test('DP-0323-011 future statuses remain centralized but inactive', () => {
  assert.equal(SYSTEM_ACTIVITY_PRESENTATION.accessingRecord.label, 'ACCESSING RECORD');
  assert.equal(SYSTEM_ACTIVITY_PRESENTATION.synchronizing.colour, 'blue');
  assert.equal(SYSTEM_ACTIVITY_PRESENTATION.accessGranted.colour, 'green');
  assert.equal(SYSTEM_ACTIVITY_MESSAGES.ACCESS_GRANTED, undefined);
});

test('DP-0323-R1-001 validated empty result is held until minimum completion', async () => {
  const scheduler = createFakeScheduler();
  const timing = getPresentationTiming('journeyLite');
  const controller = new SystemActivityController({ now: scheduler.now, setTimer: scheduler.setTimer, clearTimer: scheduler.clearTimer, presentationTiming: timing });
  const run = controller.start('openPersonalArchives', async () => ({ loadingState: 'empty' }));

  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.INITIALIZING);
  scheduler.advance(timing.durationMs - 1);
  let settled = false;
  run.then(() => { settled = true; });
  await Promise.resolve();
  assert.equal(settled, false);
  scheduler.advance(1);
  await run;
  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.READY);
});

test('DP-0323-R1-002 obsolete completion timer cannot restore ready state', async () => {
  const scheduler = createFakeScheduler();
  const controller = new SystemActivityController({ now: scheduler.now, setTimer: scheduler.setTimer, clearTimer: scheduler.clearTimer });
  let resolveOperation;
  const run = controller.start('openPersonalArchives', () => new Promise((resolve) => { resolveOperation = resolve; }));
  scheduler.advance(300);
  controller.cancel();
  resolveOperation({ loadingState: 'empty' });
  await run;
  assert.equal(controller.getState().message, SYSTEM_ACTIVITY_MESSAGES.READY);
  assert.equal(controller.getState().state, 'ready');
});
