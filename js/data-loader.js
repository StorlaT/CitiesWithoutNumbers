export function validateHotspots(payload) {
  if (!payload || !Array.isArray(payload.hotspots)) {
    throw new Error('Hotspot data must contain a hotspots array.');
  }

  const seen = new Set();

  payload.hotspots.forEach((hotspot) => {
    if (!hotspot.id || !hotspot.label || !hotspot.description || !hotspot.contentView) {
      throw new Error(`Invalid hotspot record: ${String(hotspot.id || 'unknown')}`);
    }
    if (seen.has(hotspot.id)) {
      throw new Error(`Duplicate hotspot ID: ${hotspot.id}`);
    }
    seen.add(hotspot.id);

    ['x', 'y', 'width', 'height'].forEach((key) => {
      if (!Number.isFinite(hotspot[key]) || hotspot[key] < 0 || hotspot[key] > 1) {
        throw new Error(`Hotspot ${hotspot.id} has invalid ${key}.`);
      }
    });
  });

  return payload.hotspots;
}

export async function fetchJson(url, validate) {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });

  if (!response.ok) {
    throw new Error(`Could not load ${url} (${response.status}).`);
  }

  const payload = await response.json();
  return validate ? validate(payload) : payload;
}
