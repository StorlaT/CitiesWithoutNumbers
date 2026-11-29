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

    if (hotspot.x + hotspot.width > 1 || hotspot.y + hotspot.height > 1) {
      throw new Error(`Hotspot ${hotspot.id} extends outside the normalized artwork.`);
    }

    if (typeof hotspot.enabled !== 'boolean') {
      throw new Error(`Hotspot ${hotspot.id} must declare an enabled boolean.`);
    }
  });

  return payload.hotspots;
}

export async function fetchJson(url, validate) {
  let response;

  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } });
  } catch (error) {
    throw new Error(`Could not load ${url}: ${error instanceof Error ? error.message : 'Request failed.'}`);
  }

  if (!response.ok) {
    throw new Error(`Could not load ${url} (${response.status}).`);
  }

  const payload = await response.json();
  return validate ? validate(payload) : payload;
}
