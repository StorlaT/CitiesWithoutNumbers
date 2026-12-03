import { DatapadApp } from './datapad-app.js';

export class DatapadShell {
    constructor(container) {
        this.container = container;
        this.app = new DatapadApp();
    }

    render() {
        this.container.replaceChildren();
        if (this.modeMedia && this.handleModeChange) {
            this.modeMedia.removeEventListener('change', this.handleModeChange);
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

        const lite = document.createElement('div');
        lite.className = 'datapad__lite';

        const liteRail = document.createElement('div');
        liteRail.className = 'datapad__lite-rail';

        const liteControl = this.createControl(true);
        liteControl.className = 'datapad__lite-control datapad__control--standby';
        liteRail.append(liteControl);
        this.controls.add(liteControl);

        const liteBezel = document.createElement('div');
        liteBezel.className = 'datapad__lite-bezel';

        const liteScreen = document.createElement('div');
        liteScreen.className = 'datapad__lite-screen';
        liteBezel.append(liteScreen);

        const applicationElement = this.app.createElement();
        this.modeMedia = window.matchMedia('(max-width: 1023px), (max-height: 599px)');
        this.handleModeChange = () => {
            if (!applicationElement) return;
            if (this.modeMedia.matches) liteScreen.append(applicationElement);
            else screen.append(applicationElement);
        };
        this.handleModeChange();
        this.modeMedia.addEventListener('change', this.handleModeChange);

        lite.append(liteRail, liteBezel);
        shell.append(housing, screen, control, lite);
        this.container.append(shell);
    }

    createControl(isLite) {
        const control = document.createElement('button');
        control.type = 'button';
        control.className = isLite
            ? 'datapad__lite-control datapad__control--standby'
            : 'datapad__control datapad__control--standby';
        control.setAttribute('aria-label', 'Activate datapad');
        control.setAttribute('aria-pressed', 'false');
        control.append(this.createPowerIcon());

        control.addEventListener('click', () => {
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
            const isLite = control.classList.contains('datapad__lite-control');
            control.className = isLite
                ? `datapad__lite-control datapad__control--${active ? 'active' : 'standby'}`
                : `datapad__control datapad__control--${active ? 'active' : 'standby'}`;
            control.setAttribute('aria-pressed', String(active));
            control.setAttribute('aria-label', active ? 'Return datapad to home' : 'Activate datapad');

            const icon = control.querySelector('svg');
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

    reset() {
        this.app.reset();
        const screen = this.container.querySelector('.datapad__screen');
        if (screen) {
            screen.setAttribute('role', 'img');
            screen.setAttribute('aria-label', 'Inactive datapad screen');
        }
        for (const control of this.controls || []) {
            const isLite = control.classList.contains('datapad__lite-control');
            control.className = isLite
                ? 'datapad__lite-control datapad__control--standby'
                : 'datapad__control datapad__control--standby';
            control.setAttribute('aria-pressed', 'false');
            control.setAttribute('aria-label', 'Activate datapad');
            const icon = control.querySelector('svg');
            if (icon) icon.replaceWith(this.createPowerIcon());
        }
    }
}
