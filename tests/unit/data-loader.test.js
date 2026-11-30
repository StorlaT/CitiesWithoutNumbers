import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateHotspots, fetchJson } from '../../js/data-loader.js';
import { getNormalizedArtworkPoint } from '../../js/debug.js';

const validPayload = {
  hotspots: [{
    id: 'computer', label: 'Computer', description: 'Description',
    x: 0.1, y: 0.2, width: 0.3, height: 0.4,
    contentView: 'terminal', enabled: true
  }]
};

test('REQ-HOTSPOT-001 accepts a valid hotspot configuration', () => {
  assert.equal(validateHotspots(validPayload).length, 1);
});

test('REQ-HOTSPOT-002 rejects missing required fields', () => {
  const payload = structuredClone(validPayload);
  delete payload.hotspots[0].label;
  assert.throws(() => validateHotspots(payload), /Invalid hotspot record/);
});

test('REQ-HOTSPOT-003 rejects duplicate identifiers', () => {
  const payload = structuredClone(validPayload);
  payload.hotspots.push(structuredClone(payload.hotspots[0]));
  assert.throws(() => validateHotspots(payload), /Duplicate hotspot ID/);
});

test('REQ-HOTSPOT-004 rejects invalid normalized coordinates', () => {
  const payload = structuredClone(validPayload);
  payload.hotspots[0].width = 1.2;
  assert.throws(() => validateHotspots(payload), /invalid width/);
});

test('REQ-HOTSPOT-005 rejects hotspots outside normalized artwork', () => {
  const payload = structuredClone(validPayload);
  payload.hotspots[0].x = 0.8;
  payload.hotspots[0].width = 0.3;
  assert.throws(() => validateHotspots(payload), /outside the normalized artwork/);
});

test('REQ-HOTSPOT-006 requires enabled state', () => {
  const payload = structuredClone(validPayload);
  delete payload.hotspots[0].enabled;
  assert.throws(() => validateHotspots(payload), /enabled boolean/);
});

test('REQ-DATA-001 loads a successful JSON response', async () => {
  const text = await readFile(new URL('../../data/hotspots.json', import.meta.url), 'utf8');
  const payload = JSON.parse(text);
  assert.equal(validateHotspots(payload).length, 6);
});

test('REQ-DATA-002 rejects invalid JSON structures', () => {
  assert.throws(() => validateHotspots({}), /hotspots array/);
});

test('REQ-RESPONSIVE-001 validates the desktop breakpoint calculation', async () => {
  const room = await import('../../js/room.js');
  assert.equal(room.selectInteractionMode(1024, 600), 'desktop');
  assert.equal(room.selectInteractionMode(1023, 600), 'mobile');
  assert.equal(room.selectInteractionMode(1024, 599), 'mobile');
  assert.equal(room.selectInteractionMode(768, 1024), 'mobile');
});

test('REQ-DATA-003 reports failed HTTP requests', async () => {
  await assert.rejects(fetchJson('data://missing', null), /Failed to fetch|Could not load|unsupported protocol/i);
});

test('REQ-HOTSPOT-008 validates approved calibrated enabled destinations', async () => {
  const text = await readFile(new URL('../../data/hotspots.json', import.meta.url), 'utf8');
  const payload = JSON.parse(text);
  const hotspots = validateHotspots(payload);
  assert.deepEqual(hotspots.filter((item) => item.enabled).map((item) => item.id), [
    'computer-terminal', 'scrapbook', 'datapad', 'city-window', 'bed', 'kitsune-sculpture'
  ]);
  assert.deepEqual(hotspots.filter((item) => item.enabled).length, 6);
});

test('REQ-DEBUG-002 calculates normalized artwork pointer coordinates', () => {
  const rect = { left: 100, top: 50, right: 900, bottom: 500, width: 800, height: 450 };
  assert.deepEqual(getNormalizedArtworkPoint(rect, 500, 275), { x: 0.5, y: 0.5 });
  assert.equal(getNormalizedArtworkPoint(rect, 50, 275), null);
});
