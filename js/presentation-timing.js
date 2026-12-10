export const PRESENTATION_TIMING = Object.freeze({
  journey: Object.freeze({ durationMs: 1800 }),
  journeyLite: Object.freeze({ durationMs: 1200 })
});

export function selectPresentationProfile(width = window.innerWidth, height = window.innerHeight) {
  return width >= 1024 && height >= 600 ? 'journey' : 'journeyLite';
}

export function getPresentationTiming(profile) {
  const timing = PRESENTATION_TIMING[profile] || PRESENTATION_TIMING.journeyLite;
  const durationMs = timing.durationMs;
  return Object.freeze({
    profile: PRESENTATION_TIMING[profile] ? profile : 'journeyLite',
    durationMs,
    retrievingOffsetMs: durationMs / 3,
    processingOffsetMs: (durationMs * 2) / 3
  });
}
