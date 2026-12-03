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

        const lite = document.createElement('div');
        lite.className = 'datapad__lite';
        lite.setAttribute('role', 'img');
        lite.setAttribute('aria-label', 'Inactive datapad screen');

        const liteRail = document.createElement('div');
        liteRail.className = 'datapad__lite-rail';
        liteRail.setAttribute('aria-hidden', 'true');

        const liteStatus = document.createElement('span');
        liteStatus.className = 'datapad__lite-status';

        const liteBezel = document.createElement('div');
        liteBezel.className = 'datapad__lite-bezel';

        const liteScreen = document.createElement('div');
        liteScreen.className = 'datapad__lite-screen';
        liteBezel.append(liteScreen);
        liteRail.append(liteStatus);
        lite.append(liteRail, liteBezel);

        shell.append(housing, screen, lite);
        this.container.append(shell);
    }
}
