/**
 * Initializes apartment-room behaviour.
 * Phase 1 intentionally provides no hotspots or campaign interactions.
 */
export function initializeRoom() {
  const room = document.querySelector('.room');

  if (!room) {
    return;
  }

  room.dataset.initialized = 'true';
}
