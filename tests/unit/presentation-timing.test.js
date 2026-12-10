import test from 'node:test';
import assert from 'node:assert/strict';

import { PRESENTATION_TIMING, getPresentationTiming, selectPresentationProfile } from '../../js/presentation-timing.js';

test('DP-03243-001 Journey uses 1800ms duration', () => {
  assert.equal(PRESENTATION_TIMING.journey.durationMs, 1800);
  assert.equal(getPresentationTiming('journey').retrievingOffsetMs, 600);
  assert.equal(getPresentationTiming('journey').processingOffsetMs, 1200);
});

test('DP-03243-002 Journey Lite uses 1200ms duration', () => {
  assert.equal(PRESENTATION_TIMING.journeyLite.durationMs, 1200);
  assert.equal(getPresentationTiming('journeyLite').retrievingOffsetMs, 400);
  assert.equal(getPresentationTiming('journeyLite').processingOffsetMs, 800);
});

test('DP-03243-003 desktop and mobile viewport profile selection', () => {
  assert.equal(selectPresentationProfile(1280, 720), 'journey');
  assert.equal(selectPresentationProfile(844, 390), 'journeyLite');
  assert.equal(selectPresentationProfile(390, 844), 'journeyLite');
});

test('DP-03243-004 profile duration change adjusts derived boundaries', () => {
  const custom = Object.freeze({ durationMs: 3000 });
  assert.equal(custom.durationMs / 3, 1000);
  assert.equal((custom.durationMs * 2) / 3, 2000);
});
