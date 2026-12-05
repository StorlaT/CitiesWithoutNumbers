import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateHotspots, fetchJson } from '../../js/data-loader.js';
import { getNormalizedArtworkPoint } from '../../js/debug.js';
import { validateScrapbookConfig, getEnabledMemories, getDesktopSpreads, getMobileViews, mapDesktopSpreadToMobile, mapMobileViewToDesktop } from '../../js/scrapbook.js';
import { transitionDatapadState } from '../../js/datapad-app.js';
import { DATAPAD_GEOMETRY, transformLandscapeRect, transformLandscapePoint } from '../../js/datapad.js';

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

test('REQ-SCRAPBOOK-001 validates and enumerates the seven initial memories', async () => {
  const text = await readFile(new URL('../../data/scrapbook.json', import.meta.url), 'utf8');
  const config = validateScrapbookConfig(JSON.parse(text));
  const memories = getEnabledMemories(config);
  assert.equal(memories.length, 7);
  assert.deepEqual(memories.map((memory) => memory.memoryNumber), [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(getDesktopSpreads(config).length, 6);
  assert.equal(getMobileViews(config).length, 8);
});

test('REQ-SCRAPBOOK-002 generates odd-final blank and opening/closing spreads', async () => {
  const text = await readFile(new URL('../../data/scrapbook.json', import.meta.url), 'utf8');
  const config = validateScrapbookConfig(JSON.parse(text));
  const spreads = getDesktopSpreads(config);
  assert.equal(spreads[3].right.type, 'memory');
  assert.equal(spreads[4].right.type, 'blank');
  assert.equal(spreads[0].type, 'opening');
  assert.equal(spreads[5].type, 'closing');
});

test('REQ-SCRAPBOOK-003 preserves empty collection opening and closing views', () => {
  const config = {
    version: 1,
    title: 'Empty',
    presentation: {
      insideCover: 'assets/scrapbook/scrapbook-inside-cover.webp',
      titlePage: 'assets/scrapbook/scrapbook-title-page.webp',
      blankPage: 'assets/scrapbook/scrapbook-blank-page.webp'
    },
    pages: []
  };
  assert.equal(getDesktopSpreads(config).length, 2);
  assert.equal(getMobileViews(config).length, 1);
});

test('REQ-SCRAPBOOK-004 rejects duplicate memory identifiers', () => {
  const base = {
    version: 1,
    title: 'Duplicate',
    presentation: {
      insideCover: 'assets/scrapbook/scrapbook-inside-cover.webp',
      titlePage: 'assets/scrapbook/scrapbook-title-page.webp',
      blankPage: 'assets/scrapbook/scrapbook-blank-page.webp'
    },
    pages: [
      { id: 'same', title: 'One', image: 'assets/scrapbook/same.webp', description: 'One.', enabled: true },
      { id: 'same', title: 'Two', image: 'assets/scrapbook/two.webp', description: 'Two.', enabled: true }
    ]
  };
  assert.throws(() => validateScrapbookConfig(base), /Duplicate scrapbook memory id/);
});

test('REQ-SCRAPBOOK-005 maps desktop and mobile reading positions', () => {
  const config = {
    version: 1,
    title: 'Reading',
    presentation: {
      insideCover: 'assets/scrapbook/scrapbook-inside-cover.webp',
      titlePage: 'assets/scrapbook/scrapbook-title-page.webp',
      blankPage: 'assets/scrapbook/scrapbook-blank-page.webp'
    },
    pages: [
      { id: 'one', title: 'One', image: 'assets/scrapbook/one.webp', description: 'One.', enabled: true },
      { id: 'two', title: 'Two', image: 'assets/scrapbook/two.webp', description: 'Two.', enabled: true }
    ]
  };
  const desktop = getDesktopSpreads(config);
  const mobile = getMobileViews(config);
  assert.equal(mapDesktopSpreadToMobile(2, desktop, mobile), 2);
  assert.equal(mapMobileViewToDesktop(2, desktop), 1);
});

test('REQ-SCRAPBOOK-006 eighth and ninth memories update spreads dynamically', async () => {
  const text = await readFile(new URL('../../data/scrapbook.json', import.meta.url), 'utf8');
  const base = validateScrapbookConfig(JSON.parse(text));

  const eighth = { id: 'eighth', title: 'Eighth', image: 'assets/scrapbook/eighth.webp', description: 'An eighth memory.', enabled: true };
  const withEight = { ...base, pages: [...base.pages, eighth] };
  assert.equal(getDesktopSpreads(withEight).length, 6);
  assert.equal(getDesktopSpreads(withEight)[4].right.memory.id, 'eighth');

  const ninth = { id: 'ninth', title: 'Ninth', image: 'assets/scrapbook/ninth.webp', description: 'A ninth memory.', enabled: true };
  const withNine = { ...base, pages: [...base.pages, eighth, ninth] };
  assert.equal(getDesktopSpreads(withNine).length, 7);
  assert.equal(getDesktopSpreads(withNine)[5].left.memory.id, 'ninth');
  assert.equal(getDesktopSpreads(withNine)[5].right.type, 'blank');
});

test('REQ-SCRAPBOOK-007 maps all seven original photographs', async () => {
  const text = await readFile(new URL('../../data/scrapbook.json', import.meta.url), 'utf8');
  const config = validateScrapbookConfig(JSON.parse(text));
  const expected = {
    'aura-quiet-moment': 'aura-original.webp', 'vex-rust-and-circuit': 'vex-original.webp',
    'via-quality-time': 'via-original.webp', 'viper-ramen-run': 'viper-original.webp',
    'dickard-prank': 'dickard-original.webp', 'nikolai-priceless': 'nikolai-original.webp',
    'crew-getaway': 'getaway-original.webp'
  };
  getEnabledMemories(config).forEach((memory) => {
    assert.equal(memory.fullImage?.endsWith(expected[memory.id]), true);
  });
});

test('DP-02.1-001 standby activation transitions to active home', () => {
  assert.deepEqual(transitionDatapadState('standby'), { state: 'active', destination: 'home' });
});

test('DP-02.1-002 repeated activation remains at active home', () => {
  assert.deepEqual(transitionDatapadState('active'), { state: 'active', destination: 'home' });
});

test('DP-02.1-003 navigation and reset preserve expected state', () => {
  assert.deepEqual(transitionDatapadState('active', 'info', 'navigate'), { state: 'active', destination: 'info' });
  assert.deepEqual(transitionDatapadState('active', 'info', 'reset'), { state: 'standby', destination: 'home' });
});

test('DP-02.2-001 authoritative housing geometry is preserved', () => {
  assert.deepEqual(DATAPAD_GEOMETRY.canvas, { width: 1586, height: 992 });
  assert.deepEqual(DATAPAD_GEOMETRY.landscapeScreen, { x: 0.1400, y: 0.1109, width: 0.8032, height: 0.7660 });
  assert.deepEqual(DATAPAD_GEOMETRY.portraitScreen, { x: 0.1109, y: 0.0568, width: 0.7660, height: 0.8032 });
  assert.deepEqual(DATAPAD_GEOMETRY.landscapeControl, { x: 0.0465, y: 0.4390, width: 0.0790, height: 0.0790 });
  assert.deepEqual(DATAPAD_GEOMETRY.portraitControl, { x: 0.4390, y: 0.8745, width: 0.1263, height: 0.1263 });
});

test('DP-02.2-002 portrait transforms derive from landscape geometry', () => {
  assert.deepEqual(transformLandscapeRect(DATAPAD_GEOMETRY.portraitControl), {
    x: 0.8745,
    y: 0.4347,
    width: 0.1263,
    height: 0.1263
  });
  assert.deepEqual(transformLandscapePoint({ x: 0.14, y: 0.1109 }), { x: 0.1109, y: 0.86 });
});
