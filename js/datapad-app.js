import { PersonalArchivesController, PERSONAL_ARCHIVES_LOADING_STATE } from './personal-archives.js';

export function transitionDatapadState(state, destination = 'home', action = 'activate') {
  if (action === 'close' || action === 'reset') return { state: 'standby', destination: 'home' };
  if (action === 'navigate') {
    if (destination === 'personal-archives') return { state: 'active', destination: 'personal-archives' };
    return { state: 'active', destination: destination === 'info' ? 'info' : 'home' };
  }

  if (state !== 'active') return { state: 'active', destination: 'home' };
  return { state: 'active', destination: 'home' };
}

export class DatapadApp {
  constructor() {
    this.state = 'standby';
    this.destination = 'home';
    this.elements = new Set();
    this.personalArchives = new PersonalArchivesController();
  }

  createElement() {
    const element = document.createElement('section');
    element.className = 'datapad-app';
    element.setAttribute('aria-label', 'Personal datapad application');
    this.elements.add(element);
    this.renderElement(element);
    return element;
  }

  activate() {
    const previousState = this.state;
    const transition = transitionDatapadState(this.state);
    this.state = transition.state;
    this.destination = transition.destination;
    this.render();
    return previousState === 'active' ? 'home' : 'active';
  }

  navigate(destination) {
    if (this.state !== 'active') return;
    const transition = transitionDatapadState(this.state, destination, 'navigate');
    this.destination = transition.destination;

    if (destination === 'personal-archives') {
      this.render();
      this.personalArchives.open(() => this.render());
    } else {
      this.personalArchives.invalidate();
      this.render();
    }
  }

  reset() {
    const transition = transitionDatapadState(this.state, 'home', 'reset');
    this.state = transition.state;
    this.destination = transition.destination;
    this.personalArchives.reset();
    this.elements.clear();
  }

  render() {
    for (const element of this.elements) {
      this.renderElement(element);
    }
  }

  renderElement(element) {
    element.dataset.state = this.state;
    element.hidden = this.state === 'standby';

    if (this.state === 'standby') {
      element.replaceChildren();
      return;
    }

    if (this.destination === 'personal-archives') {
      this.renderPersonalArchives(element);
    } else if (this.destination === 'info') {
      this.renderInfo(element);
    } else {
      this.renderHome(element);
    }
  }

  renderHome(element) {
    const header = document.createElement('header');
    header.className = 'datapad-app__header';

    const title = document.createElement('h3');
    title.tabIndex = -1;
    title.textContent = 'PERSONAL DATAPAD';

    const status = document.createElement('p');
    status.className = 'datapad-app__status';

    const indicator = document.createElement('span');
    indicator.setAttribute('aria-hidden', 'true');
    indicator.textContent = '●';
    status.append(indicator, document.createTextNode(' SYSTEM READY'));

    header.append(title, status);

    const content = document.createElement('div');
    content.className = 'datapad-app__content';

    const panel = document.createElement('section');
    panel.className = 'datapad-app__panel';

    const heading = document.createElement('h4');
    heading.textContent = 'APPLICATION OVERVIEW';

    const message = document.createElement('p');
    message.textContent = 'The personal datapad is ready. Select Personal Archives to open Vespor’s Character Directory.';

    panel.append(heading, message);

    const navigation = document.createElement('nav');
    navigation.className = 'datapad-app__navigation';
    navigation.setAttribute('aria-label', 'Personal datapad navigation');

    const infoButton = document.createElement('button');
    infoButton.type = 'button';
    infoButton.className = 'datapad-app__nav-button';
    infoButton.dataset.destination = 'personal-archives';
    infoButton.textContent = 'Personal Archives';
    infoButton.addEventListener('click', () => this.navigate('personal-archives'));

    navigation.append(infoButton);
    content.append(panel, navigation);
    element.replaceChildren(header, content);
  }

  renderInfo(element) {
    const header = document.createElement('header');
    header.className = 'datapad-app__header';

    const title = document.createElement('h3');
    title.tabIndex = -1;
    title.textContent = 'ARCHIVE INFORMATION';

    const status = document.createElement('p');
    status.className = 'datapad-app__status';
    status.textContent = 'SCOPE NOTICE';

    header.append(title, status);

    const content = document.createElement('div');
    content.className = 'datapad-app__content';

    const panel = document.createElement('section');
    panel.className = 'datapad-app__panel';

    const heading = document.createElement('h4');
    heading.textContent = 'CHARACTER ARCHIVE';

    const message = document.createElement('p');
    message.textContent = 'The character archive will become available in a subsequent development phase. No character records or dossiers are implemented in this shell.';

    panel.append(heading, message);

    const navigation = document.createElement('nav');
    navigation.className = 'datapad-app__navigation';
    navigation.setAttribute('aria-label', 'Personal datapad navigation');

    const homeButton = document.createElement('button');
    homeButton.type = 'button';
    homeButton.className = 'datapad-app__nav-button';
    homeButton.dataset.destination = 'home';
    homeButton.textContent = 'Return to Home';
    homeButton.addEventListener('click', () => this.navigate('home'));

    navigation.append(homeButton);
    content.append(panel, navigation);
    element.replaceChildren(header, content);
  }

  renderPersonalArchives(element) {
    const state = this.personalArchives.getState();

    element.className = 'datapad-app personal-archives';

    const header = document.createElement('header');
    header.className = 'personal-archives__header';

    const heading = document.createElement('h3');
    heading.className = 'personal-archives__title';
    heading.tabIndex = -1;
    heading.textContent = 'PERSONAL ARCHIVES';

    const location = document.createElement('p');
    location.className = 'personal-archives__location';
    location.textContent = 'CHARACTER DIRECTORY';

    header.append(heading, location);

    const content = document.createElement('div');
    content.className = 'personal-archives__content';
    content.setAttribute('role', 'region');
    content.setAttribute('aria-label', 'Personal Archives Character Directory');

    if (state.loadingState === PERSONAL_ARCHIVES_LOADING_STATE.loading) {
      content.append(this.createArchivesStatus('LOADING DIRECTORY', 'Loading the character directory…', 'status'));
    } else if (state.loadingState === PERSONAL_ARCHIVES_LOADING_STATE.error) {
      content.append(this.createArchivesStatus(state.error.title, state.error.message, 'alert'));
    } else if (state.loadingState === PERSONAL_ARCHIVES_LOADING_STATE.empty) {
      content.append(this.createArchivesStatus('NO RECORDS FOUND', 'The Character Directory is empty.', 'status'));
    } else if (state.loadingState === PERSONAL_ARCHIVES_LOADING_STATE.ready) {
      content.append(this.createArchivesStatus('CHARACTER DIRECTORY', 'Published character records are available.', 'status'));
    } else {
      content.append(this.createArchivesStatus('CHARACTER DIRECTORY', 'Initializing Personal Archives…', 'status'));
    }

    const footer = document.createElement('footer');
    footer.className = 'personal-archives__footer';

    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'personal-archives__back';
    back.setAttribute('aria-label', 'Back');

    const chevron = document.createElement('span');
    chevron.className = 'personal-archives__back-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = '‹';

    const label = document.createElement('span');
    label.className = 'personal-archives__back-label';
    label.textContent = 'BACK';

    back.append(chevron, label);
    back.addEventListener('click', () => this.navigate('home'));
    footer.append(back);

    element.replaceChildren(header, content, footer);
  }

  createArchivesStatus(title, message, role) {
    const status = document.createElement('section');
    status.className = 'personal-archives__status';

    const heading = document.createElement('h4');
    heading.textContent = title;
    const text = document.createElement('p');
    text.textContent = message;

    if (role === 'alert') status.setAttribute('role', 'alert');
    else status.setAttribute('role', 'status');

    status.append(heading, text);
    return status;
  }
}
