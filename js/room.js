import { fetchJson, validateHotspots } from './data-loader.js';
import { ObjectViewer } from './object-viewer.js';
import { HotspotDebugMode } from './debug.js';

export const APARTMENT_ARTWORK = Object.freeze({
  width: 1670,
  height: 942,
  source: './assets/backgrounds/vespor-room.webp'
});

export const RESPONSIVE_MODE = Object.freeze({
  desktopMinWidth: 1024,
  desktopMinHeight: 600
});

export function selectInteractionMode(width = window.innerWidth, height = window.innerHeight) {
  return width >= RESPONSIVE_MODE.desktopMinWidth && height >= RESPONSIVE_MODE.desktopMinHeight
    ? 'desktop'
    : 'mobile';
}

export async function initializeRoom() {
  const room = document.querySelector('.room');
  const image = document.querySelector('.room__background');
  const canvas = document.querySelector('.room__canvas');
  const hotspotsContainer = document.querySelector('.room__hotspots');
  const mobileList = document.querySelector('[data-mobile-navigation-list]');
  const mobileNavigation = document.querySelector('#mobile-navigation');
  const menuToggle = document.querySelector('.mobile-header__menu-toggle');
  const loadingStatus = document.querySelector('[data-room-loading]');
  const coordinateOutput = document.querySelector('[data-room-coordinates]');
  const dialog = document.querySelector('.viewer');

  if (!room || !image || !canvas || !hotspotsContainer || !mobileList || !dialog) return;

  room.dataset.initialized = 'false';
  const viewer = new ObjectViewer(dialog, () => {
    room.classList.remove('room--viewer-open');
  });

  new HotspotDebugMode(room, image, coordinateOutput).enable();

  let hotspots = [];

  try {
    hotspots = await fetchJson('./data/hotspots.json', validateHotspots);
    const enabledHotspots = hotspots.filter((hotspot) => hotspot.enabled === true);

    enabledHotspots.forEach((hotspot) => {
      const hotspotButton = document.createElement('button');
      hotspotButton.type = 'button';
      hotspotButton.className = 'room__hotspot';
      hotspotButton.dataset.hotspotId = hotspot.id;
      hotspotButton.setAttribute('aria-label', hotspot.label);
      hotspotButton.setAttribute('aria-describedby', `description-${hotspot.id}`);

      const label = document.createElement('span');
      label.className = 'room__hotspot-label';
      label.textContent = hotspot.label;

      const description = document.createElement('span');
      description.id = `description-${hotspot.id}`;
      description.className = 'sr-only';
      description.textContent = hotspot.description;

      hotspotButton.append(label, description);
      hotspotButton.addEventListener('click', () => openHotspot(hotspot, hotspotButton));
      hotspotsContainer.append(hotspotButton);
      positionHotspot(hotspotButton, hotspot);

      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mobile-navigation__button';
      button.textContent = hotspot.label;
      button.addEventListener('click', () => {
        closeMobileMenu({ restoreFocus: true });
        openHotspot(hotspot, menuToggle);
    });
      item.append(button);
      mobileList.append(item);
    });

    hotspots.filter((hotspot) => hotspot.enabled === false).forEach((hotspot) => {
      if (new URLSearchParams(window.location.search).get('debug') === 'true') {
        const debugButton = document.createElement('button');
        debugButton.type = 'button';
        debugButton.className = 'room__hotspot room__hotspot--reserved';
        debugButton.dataset.hotspotId = hotspot.id;
        debugButton.disabled = true;
        debugButton.setAttribute('aria-label', `${hotspot.label}, reserved and disabled`);
        debugButton.append(document.createTextNode(hotspot.label));
        hotspotsContainer.append(debugButton);
        positionHotspot(debugButton, hotspot);
      }
    });

    loadingStatus.hidden = true;
    room.dataset.initialized = 'true';
  } catch (error) {
    loadingStatus.textContent = 'Room objects could not be loaded.';
    loadingStatus.classList.remove('sr-only');
  }

  function openHotspot(hotspot, activator) {
    room.classList.add('room--viewer-open');
    viewer.open(hotspot, activator);
  }

  function closeMobileMenu({ restoreFocus = false } = {}) {
    if (!mobileNavigation || !menuToggle) return;

    if (restoreFocus) menuToggle.focus();
    mobileNavigation.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open apartment navigation');
  }

  if (menuToggle && mobileNavigation) {
    menuToggle.setAttribute('aria-label', 'Open apartment navigation');
    menuToggle.addEventListener('click', () => {
      const opening = mobileNavigation.hidden;
      mobileNavigation.hidden = !opening;
      menuToggle.setAttribute('aria-expanded', String(opening));
      menuToggle.setAttribute('aria-label', opening ? 'Close apartment navigation' : 'Open apartment navigation');
      if (opening) mobileNavigation.querySelector('button')?.focus();
    });

    mobileNavigation.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobileMenu({ restoreFocus: true });
      }
    });
  }

  let currentMode = null;

  function applyResponsiveMode() {
    const nextMode = selectInteractionMode();
    if (nextMode === currentMode) return;
    currentMode = nextMode;
    room.dataset.interactionMode = nextMode;

    hotspots.filter((hotspot) => hotspot.enabled === true).forEach((hotspot) => {
      const button = hotspotsContainer.querySelector(`[data-hotspot-id="${CSS.escape(hotspot.id)}"]`);
      if (button) {
        button.tabIndex = nextMode === 'desktop' ? 0 : -1;
        button.hidden = nextMode !== 'desktop';
      }
    });
  }

  applyResponsiveMode();
  window.addEventListener('resize', applyResponsiveMode);

  const resizeObserver = new ResizeObserver(() => {
    hotspots.filter((hotspot) => hotspot.enabled !== false || new URLSearchParams(window.location.search).get('debug') === 'true').forEach((hotspot) => {
      const button = hotspotsContainer.querySelector(`[data-hotspot-id="${CSS.escape(hotspot.id)}"]`);
      if (button) positionHotspot(button, hotspot);
    });
  });
  resizeObserver.observe(canvas);
}

function positionHotspot(button, hotspot) {
  button.style.left = `${hotspot.x * 100}%`;
  button.style.top = `${hotspot.y * 100}%`;
  button.style.width = `${hotspot.width * 100}%`;
  button.style.height = `${hotspot.height * 100}%`;
}
