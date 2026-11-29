import { fetchJson, validateHotspots } from './data-loader.js';
import { ObjectViewer } from './object-viewer.js';
import { HotspotDebugMode } from './debug.js';

export async function initializeRoom() {
  const room = document.querySelector('.room');
  const image = document.querySelector('.room__background');
  const canvas = document.querySelector('.room__canvas');
  const hotspotsContainer = document.querySelector('.room__hotspots');
  const navigationList = document.querySelector('[data-room-navigation-list]');
  const navigationDescription = document.querySelector('[data-navigation-description]');
  const loadingStatus = document.querySelector('[data-room-loading]');
  const coordinateOutput = document.querySelector('[data-room-coordinates]');
  const dialog = document.querySelector('.viewer');

  if (!room || !image || !canvas || !hotspotsContainer || !navigationList || !dialog) {
    return;
  }

  room.dataset.initialized = 'true';

  const viewer = new ObjectViewer(dialog, () => {
    room.classList.remove('room--viewer-open');
  });

  const debug = new HotspotDebugMode(room, image, coordinateOutput);
  debug.enable();

  try {
    const hotspots = await fetchJson('./data/hotspots.json', validateHotspots);
    const enabledHotspots = hotspots.filter((hotspot) => hotspot.enabled !== false);

    if (enabledHotspots.length === 0) {
      loadingStatus.textContent = 'No room objects are currently enabled.';
      navigationDescription.textContent = 'No room objects are currently available.';
      return;
    }

    enabledHotspots.forEach((hotspot) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'room__hotspot';
      button.dataset.hotspotId = hotspot.id;
      button.setAttribute('aria-label', hotspot.label);
      button.setAttribute('aria-describedby', `description-${hotspot.id}`);

      const label = document.createElement('span');
      label.className = 'room__hotspot-label';
      label.textContent = hotspot.label;

      const description = document.createElement('span');
      description.id = `description-${hotspot.id}`;
      description.className = 'sr-only';
      description.textContent = hotspot.description;

      button.append(label, description);
      button.addEventListener('click', () => openHotspot(hotspot));
      hotspotsContainer.append(button);

      positionHotspot(button, hotspot);

      const navigationItem = document.createElement('li');
      const navigationButton = document.createElement('button');
      navigationButton.type = 'button';
      navigationButton.className = 'room__navigation-button';
      navigationButton.textContent = hotspot.label;
      navigationButton.addEventListener('click', () => openHotspot(hotspot));
      navigationItem.append(navigationButton);
      navigationList.append(navigationItem);
    });

    loadingStatus.hidden = true;
    navigationDescription.textContent = 'Choose an object in the room or from this accessible list.';
    room.classList.add('room--loaded');

    const resizeObserver = new ResizeObserver(() => {
      enabledHotspots.forEach((hotspot) => {
        const button = hotspotsContainer.querySelector(`[data-hotspot-id="${CSS.escape(hotspot.id)}"]`);
        if (button) positionHotspot(button, hotspot);
      });
    });

    resizeObserver.observe(canvas);
  } catch (error) {
    loadingStatus.textContent = 'Room objects could not be loaded.';
    loadingStatus.classList.add('room__loading--error');
    navigationDescription.textContent = 'The apartment remains visible; room object data is unavailable.';

    const errorItem = document.createElement('li');
    errorItem.textContent = error instanceof Error ? error.message : 'Unknown hotspot loading error.';
    navigationList.append(errorItem);
  }

  async function openHotspot(hotspot) {
    room.classList.add('room--viewer-open');
    await viewer.open(hotspot);
  }
}

function positionHotspot(button, hotspot) {
  button.style.left = `${hotspot.x * 100}%`;
  button.style.top = `${hotspot.y * 100}%`;
  button.style.width = `${hotspot.width * 100}%`;
  button.style.height = `${hotspot.height * 100}%`;
}
