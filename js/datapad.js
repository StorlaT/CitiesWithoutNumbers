export class DatapadShell {
    constructor(container) {
        this.container = container;
    }

    render() {
        this.container.replaceChildren();

        const shell = document.createElement('div');
        shell.className = 'datapad';
        shell.setAttribute('role', 'group');
        shell.setAttribute('aria-label', 'Inactive Vespor datapad');

        const trim = document.createElement('div');
        trim.className = 'datapad__trim';

        const body = document.createElement('div');
        body.className = 'datapad__body';

        const ornament = document.createElement('span');
        ornament.className = 'datapad__ornament';
        ornament.textContent = '◇';

        const sideRail = document.createElement('div');
        sideRail.className = 'datapad__side-rail';

        const emblem = document.createElement('div');
        emblem.className = 'datapad__emblem';
        emblem.innerHTML = `
            <svg viewBox="0 0 64 64" role="presentation" focusable="false">
                <path d="M32 9c-7 8-13 16-13 27 0 8 5 15 13 19 8-4 13-11 13-19 0-11-6-19-13-27Z" fill="none" stroke="currentColor" stroke-width="2"/>
                <path d="M19 29 8 20l2 16 11 5M45 29l11-9-2 16-11 5M24 35c5-3 11-3 16 0M28 43c3 2 5 2 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>`;

        const bezel = document.createElement('div');
        bezel.className = 'datapad__bezel';

        const screen = document.createElement('div');
        screen.className = 'datapad__screen';
        screen.setAttribute('role', 'img');
        screen.setAttribute('aria-label', 'Inactive datapad screen');

        const reflection = document.createElement('span');
        reflection.className = 'datapad__reflection';
        reflection.setAttribute('aria-hidden', 'true');

        const status = document.createElement('span');
        status.className = 'datapad__status';
        status.setAttribute('aria-hidden', 'true');

        screen.append(reflection);
        bezel.append(screen);
        sideRail.append(ornament, emblem, status);
        body.append(sideRail, bezel);
        trim.append(body);
        shell.append(trim);
        this.container.append(shell);
    }
}
