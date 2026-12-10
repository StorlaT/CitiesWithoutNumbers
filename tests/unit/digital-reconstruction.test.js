import test from 'node:test';
import assert from 'node:assert/strict';

import { DIGITAL_RECONSTRUCTION_STATE, DigitalReconstructionEngine } from '../../js/digital-reconstruction.js';

test('DP-0324-001 engine starts idle', () => {
  const engine = new DigitalReconstructionEngine();
  assert.deepEqual(engine.getState(), { state: 'idle', progress: 0, operationId: 0 });
});

test('DP-0324-002 begin establishes a new operation', () => {
  const engine = new DigitalReconstructionEngine({ reducedMotion: true });
  const first = engine.begin({});
  assert.equal(first.operationId, 1);
  assert.equal(engine.getState().state, DIGITAL_RECONSTRUCTION_STATE.awaitingReadiness);
});

test('DP-0324-003 progress is monotonic and bounded', () => {
  const engine = new DigitalReconstructionEngine({ reducedMotion: true });
  engine.begin({});
  assert.equal(engine.updateProgress(37), true);
  assert.equal(engine.updateProgress(20), false);
  assert.equal(engine.updateProgress(200), true);
  assert.equal(engine.getState().progress, 95);
});

test('DP-0324-004 cancellation is immediate and idempotent', () => {
  const engine = new DigitalReconstructionEngine({ reducedMotion: true });
  engine.begin({});
  engine.cancel();
  engine.cancel();
  assert.equal(engine.getState().state, DIGITAL_RECONSTRUCTION_STATE.idle);
  assert.equal(engine.updateProgress(75), false);
});

test('DP-0324-005 error terminates active reconstruction', () => {
  const engine = new DigitalReconstructionEngine({ reducedMotion: true });
  engine.begin({});
  assert.equal(engine.error(), true);
  assert.equal(engine.getState().state, DIGITAL_RECONSTRUCTION_STATE.error);
});

test('DP-0324-006 successful resolution completes reconstruction', () => {
  const engine = new DigitalReconstructionEngine({ reducedMotion: true });
  engine.begin({});
  assert.equal(engine.resolve(), true);
  assert.equal(engine.getState().state, DIGITAL_RECONSTRUCTION_STATE.complete);
  assert.equal(engine.getState().progress, 100);
});

test('DP-0324-007 obsolete progress cannot change a cancelled operation', () => {
  const engine = new DigitalReconstructionEngine({ reducedMotion: true });
  engine.begin({});
  engine.cancel();
  assert.equal(engine.updateProgress(75), false);
  assert.equal(engine.getState().progress, 0);
});

test('DP-0324-008 new operation receives a new identity', () => {
  const engine = new DigitalReconstructionEngine({ reducedMotion: true });
  const first = engine.begin({});
  engine.cancel();
  const second = engine.begin({});
  assert.notEqual(first.operationId, second.operationId);
});

test('DP-0324-009 elapsed-time progress advances continuously', () => {
  const scheduled = [];
  const engine = new DigitalReconstructionEngine({
    now: () => 0,
    requestFrame: (callback) => { scheduled.push(callback); return scheduled.length; },
    cancelFrame: () => {}
  });
  engine.begin({});
  scheduled.shift()(300);
  const at300 = engine.getState().progress;
  scheduled.shift()(600);
  const at600 = engine.getState().progress;
  scheduled.shift()(900);
  const at900 = engine.getState().progress;
  assert.equal(at300 > 0, true);
  assert.equal(at600 > at300, true);
  assert.equal(at900 > at600, true);
  assert.equal(at900 <= 95, true);
});

test('DP-0324-010 slow operation holds at 95 percent', () => {
  const engine = new DigitalReconstructionEngine({ reducedMotion: true });
  engine.begin({});
  engine.updateProgress(95);
  assert.equal(engine.getState().progress, 95);
});
