import { DatapadApp } from './datapad-app.js';

export const DATAPAD_GEOMETRY = Object.freeze({
  canvas: Object.freeze({ width: 1586, height: 992 }),
  landscapeScreen: Object.freeze({ x: 0.1400, y: 0.1109, width: 0.8032, height: 0.7660 }),
  portraitScreen: Object.freeze({ x: 0.1109, y: 0.0568, width: 0.7660, height: 0.8032 }),
  landscapeSafeArea: Object.freeze({ top: 0.02493, right: 0.01855, bottom: 0.01305, left: 0.01407 }),
  portraitSafeArea: Object.freeze({ top: 0.01855, right: 0.01305, bottom: 0.01407, left: 0.02493 }),
  landscapeControl: Object.freeze({ x: 0.0465, y: 0.4390, width: 0.0790, height: 0.0790 }),
  portraitControl: Object.freeze({ x: 0.4390, y: 0.8745, width: 0.1263, height: 0.1263 }),
  screen: Object.freeze({ x: 0.1400, y: 0.1109, width: 0.8032, height: 0.7660 }),
  control: Object.freeze({ x: 0.0465, y: 0.4390, width: 0.0790, height: 0.0790 })
});

export function transformLandscapeRect(rect) {
  return Object.freeze({
    x: rect.y,
    y: 1 - rect.x - rect.width,
    width: rect.height,
    height: rect.width
  });
}

export function transformLandscapePoint(point) {
  return Object.freeze({ x: point.y, y: 1 - point.x });
}

export class DatapadShell {
    constructor(container) {
        this.container = container;
        this.app = new DatapadApp();
    }

    render() {
        this.container.replaceChildren();
        if (this.orientationMedia && this.handleOrientationChange) {
            this.orientationMedia.removeEventListener('change', this.handleOrientationChange);
        }
        this.app.reset();

        const shell = document.createElement('div');
        shell.className = 'datapad';
        shell.setAttribute('role', 'group');
        shell.setAttribute('aria-label', 'Vespor datapad');

        const housing = document.createElement('img');
        housing.className = 'datapad__housing';
        housing.src = './assets/datapad/datapad-housing.webp';
        housing.width = 1586;
        housing.height = 992;
        housing.alt = '';
        housing.setAttribute('aria-hidden', 'true');
        housing.setAttribute('draggable', 'false');

        const screen = document.createElement('div');
        screen.className = 'datapad__screen';
        screen.setAttribute('role', 'img');
        screen.setAttribute('aria-label', 'Inactive datapad screen');

        const reflection = document.createElement('span');
        reflection.className = 'datapad__reflection';
        reflection.setAttribute('aria-hidden', 'true');
        screen.append(reflection);

        const control = this.createControl();
        this.control = control;
        this.controls = new Set([control]);

        const applicationElement = this.app.createElement();
        screen.append(applicationElement);

        this.orientationMedia = window.matchMedia('(orientation: portrait)');
        this.handleOrientationChange = () => {
            shell.dataset.orientation = this.orientationMedia.matches ? 'portrait' : 'landscape';
        };
        this.handleOrientationChange();
        this.orientationMedia.addEventListener('change', this.handleOrientationChange);

        shell.append(housing, screen, control);
        this.container.append(shell);
    }

    createControl() {
        const control = document.createElement('button');
        control.type = 'button';
        control.className = 'datapad__control datapad__control--standby';
        control.setAttribute('aria-label', 'Activate datapad');

        const surface = document.createElement('span');
        surface.className = 'datapad__control__surface';
        surface.setAttribute('aria-hidden', 'true');
        surface.append(this.createPowerIcon());
        control.append(surface);

        control.addEventListener('pointerdown', () => control.classList.add('datapad__control--pressing'));
        control.addEventListener('pointerup', () => control.classList.remove('datapad__control--pressing'));
        control.addEventListener('pointercancel', () => control.classList.remove('datapad__control--pressing'));
        control.addEventListener('pointerleave', () => control.classList.remove('datapad__control--pressing'));
        control.addEventListener('lostpointercapture', () => control.classList.remove('datapad__control--pressing'));
        control.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') control.classList.add('datapad__control--pressing');
        });
        control.addEventListener('keyup', (event) => {
            if (event.key === 'Enter' || event.key === ' ') control.classList.remove('datapad__control--pressing');
        });

        control.addEventListener('click', () => {
            control.classList.remove('datapad__control--pressing');
            const result = this.app.activate();
            this.syncControls();

            const screen = control.closest('.datapad')?.querySelector('.datapad__screen');
            if (screen) {
                if (this.app.state === 'active') {
                    screen.setAttribute('role', 'group');
                    screen.setAttribute('aria-label', 'Active datapad application');
                } else {
                    screen.setAttribute('role', 'img');
                    screen.setAttribute('aria-label', 'Inactive datapad screen');
                }
            }

            if (result === 'active') {
                const firstElement = this.app.elements.values().next().value;
                firstElement?.querySelector('h3')?.focus?.();
            }
        });

        return control;
    }

    syncControls() {
        const active = this.app.state === 'active';
        for (const control of this.controls || []) {
            control.className = `datapad__control datapad__control--${active ? 'active' : 'standby'}`;
            control.setAttribute('aria-label', active ? 'Return datapad to home' : 'Activate datapad');

            const icon = control.querySelector('.datapad__control__surface svg');
            if (icon) icon.replaceWith(active ? this.createHomeIcon() : this.createPowerIcon());
        }
    }

    createPowerIcon() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 64 64');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        svg.innerHTML = '<path d="M32 9v20M18 17a24 24 0 1 0 28 0" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="square" stroke-linejoin="round"/>';
        return svg;
    }

    createHomeIcon() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 64 64');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        svg.innerHTML = '<path d="M10 30 32 12l22 18M16 27v23h32V27M27 50V36h10v14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square" stroke-linejoin="round"/>';
        return svg;
    }

    handleResize() {
        // State and DOM remain intact; CSS media rules handle presentation changes.
    }

    reset() {
        this.app.reset();
        if (this.orientationMedia && this.handleOrientationChange) {
            this.orientationMedia.removeEventListener('change', this.handleOrientationChange);
            this.orientationMedia = null;
            this.handleOrientationChange = null;
        }
        const screen = this.container.querySelector('.datapad__screen');
        if (screen) {
            screen.setAttribute('role', 'img');
            screen.setAttribute('aria-label', 'Inactive datapad screen');
        }
        for (const control of this.controls || []) {
            control.className = 'datapad__control datapad__control--standby';
            control.setAttribute('aria-label', 'Activate datapad');
            const icon = control.querySelector('.datapad__control__surface svg');
            if (icon) icon.replaceWith(this.createPowerIcon());
        }
    }
}
