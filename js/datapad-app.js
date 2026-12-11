import { PersonalArchivesController, PERSONAL_ARCHIVES_LOADING_STATE } from './personal-archives.js';
import { SystemActivityController, SYSTEM_ACTIVITY_MESSAGES } from './system-activity-controller.js';
import { DigitalReconstructionEngine } from './digital-reconstruction.js';
import { getPresentationTiming, selectPresentationProfile } from './presentation-timing.js';
import { getPublishedCharacters } from './personal-archives.js';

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
    this.reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.systemActivity = new SystemActivityController({
      reducedMotion: this.reducedMotionMedia.matches
    });
    this.reconstruction = new DigitalReconstructionEngine({
      reducedMotion: this.reducedMotionMedia.matches
    });
    this.deviceOwner = Object.freeze({ id: 'vespor', displayName: 'Vespor' });
    this.presentationReady = false;
    this.archivesDataReady = null;
  }

  createElement() {
    const element = document.createElement('section');
    element.className = 'datapad-app';
    element.setAttribute('aria-label', 'Personal datapad application');

    this.applicationHost = document.createElement('div');
    this.applicationHost.className = 'datapad-app__host';

    this.activityElement = document.createElement('p');
    this.activityElement.className = 'datapad-system-status';
    this.activityElement.setAttribute('aria-live', 'polite');
    this.activityElement.setAttribute('aria-atomic', 'true');

    const indicator = document.createElement('span');
    indicator.className = 'datapad-system-status__bullet';
    indicator.setAttribute('aria-hidden', 'true');

    const message = document.createElement('span');
    message.className = 'datapad-system-status__message';

    this.activityElement.append(indicator, message);
    element.append(this.applicationHost, this.activityElement);

    this.elements.add(element);
    if (!this.activityUnsubscribe) {
      this.activityUnsubscribe = this.systemActivity.subscribe((activity) => this.renderSystemStatus(activity));
    }
    this.renderSystemStatus(this.systemActivity.getState());
    this.renderElement(element);

    requestAnimationFrame(() => this.syncPortraitStatusGeometry());
    this.syncPortraitStatusGeometry();
    return element;
  }

  activate() {
    const previousState = this.state;
    const transition = transitionDatapadState(this.state);
    this.state = transition.state;
    this.destination = transition.destination;
    if (previousState === 'active') {
      this.personalArchives.invalidate();
      this.systemActivity.cancel();
    }
    this.render();
    return previousState === 'active' ? 'home' : 'active';
  }

  navigate(destination) {
    if (this.state !== 'active') return;
    const transition = transitionDatapadState(this.state, destination, 'navigate');
    this.destination = transition.destination;

    if (destination === 'personal-archives') {
      this.systemActivity.cancel();
      this.reconstruction.cancel();
      this.presentationReady = false;
      this.archivesDataReady = null;
      this.personalArchives.reset();
      this.render();
      const operationStartedAt = performance.now();
      const presentationTiming = getPresentationTiming(selectPresentationProfile(window.innerWidth, window.innerHeight));
      this.systemActivity.presentationTiming = presentationTiming;
      this.reconstruction.begin(this.applicationHost, {
        reducedMotion: this.reducedMotionMedia.matches,
        startedAt: operationStartedAt,
        durationMs: presentationTiming.durationMs
      });
      this.systemActivity.start('openPersonalArchives', async () => {
        await this.personalArchives.open((state) => {
          this.archivesDataReady = state;
        });
        return this.personalArchives.getState();
      }).then((result) => {
        if (result.cancelled) return;
        if (this.destination !== 'personal-archives') return;
        this.archivesDataReady = this.personalArchives.getState();
        this.presentationReady = true;
        this.render();
        if (result.error || result.result?.loadingState === 'error') {
          this.reconstruction.error();
        } else {
          this.reconstruction.resolve();
        }
      });
    } else {
      this.reconstruction.cancel();
      this.presentationReady = false;
      this.archivesDataReady = null;
      this.personalArchives.invalidate();
      this.systemActivity.cancel();
      this.render();
    }
  }

  reset() {
    const transition = transitionDatapadState(this.state, 'home', 'reset');
    this.state = transition.state;
    this.destination = transition.destination;
    this.personalArchives.reset();
    this.reconstruction.cancel();
    this.presentationReady = false;
    this.archivesDataReady = null;
    this.systemActivity.cancel();
    if (this.applicationHost) this.applicationHost.replaceChildren();
    if (this.activityElement) this.activityElement.hidden = true;
  }

  render() {
    for (const element of this.elements) {
      this.renderElement(element);
      requestAnimationFrame(() => this.syncPortraitStatusGeometry());
    }
  }

  renderElement(element) {
    element.dataset.state = this.state;
    element.hidden = this.state === 'standby';

    if (this.state === 'standby') {
      if (this.applicationHost) this.applicationHost.replaceChildren();
      if (this.activityElement) this.activityElement.hidden = true;
      return;
    }

    if (this.activityElement) this.activityElement.hidden = false;

    if (this.destination === 'personal-archives') {
      this.renderPersonalArchives(this.applicationHost);
    } else if (this.destination === 'info') {
      this.renderInfo(this.applicationHost);
    } else {
      this.renderHome(this.applicationHost);
    }
  }

  renderHome(element) {
    element.className = 'datapad-app__host';

    const header = this.createSharedHeader(`WELCOME, ${this.deviceOwner.displayName.toUpperCase()}`, 'HOME');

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
    const footer = this.createSharedFooter();
    element.replaceChildren(header, content, footer);
  }

  renderInfo(element) {
    const header = document.createElement('header');
    header.className = 'datapad-app__header';

    const title = document.createElement('h3');
    title.tabIndex = -1;
    title.textContent = 'ARCHIVE INFORMATION';

    header.append(title);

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

    element.className = 'datapad-app__host personal-archives';

    const header = this.createSharedHeader('PERSONAL ARCHIVES', 'CHARACTER DIRECTORY');

    const content = document.createElement('div');
    content.className = 'personal-archives__content';
    content.setAttribute('role', 'region');
    content.setAttribute('aria-label', 'Personal Archives Character Directory');

    if (!this.presentationReady) {
      content.append(this.createArchivesStatus('LOADING DIRECTORY', 'Loading the character directory…', 'status'));
    } else if (state.loadingState === PERSONAL_ARCHIVES_LOADING_STATE.loading) {
      content.append(this.createArchivesStatus('LOADING DIRECTORY', 'Loading the character directory…', 'status'));
    } else if (state.loadingState === PERSONAL_ARCHIVES_LOADING_STATE.error) {
      content.append(this.createArchivesStatus(state.error.title, state.error.message, 'alert'));
    } else if (state.loadingState === PERSONAL_ARCHIVES_LOADING_STATE.empty) {
      content.append(this.createArchivesStatus('NO RECORDS FOUND', null, 'status', 'empty'));
    } else if (state.loadingState === PERSONAL_ARCHIVES_LOADING_STATE.ready) {
      content.append(this.createCharacterDirectory(state.directory));
    } else {
      content.append(this.createArchivesStatus('CHARACTER DIRECTORY', 'Initializing Personal Archives…', 'status'));
    }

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

    const footer = this.createSharedFooter(back);

    element.replaceChildren(header, content, footer);
  }

  createArchivesStatus(title, message, role, variant = null) {
    const status = document.createElement('section');
    status.className = 'personal-archives__status';
    if (variant) status.classList.add(`personal-archives__status--${variant}`);

    const heading = document.createElement('h4');
    heading.textContent = title;
    if (message) {
      const text = document.createElement('p');
      text.textContent = message;
      status.append(heading, text);
    } else {
      status.append(heading);
    }

    if (role === 'alert') status.setAttribute('role', 'alert');
    else status.setAttribute('role', 'status');

    return status;
  }

  createCharacterDirectory(directory) {
    const list = document.createElement('div');
    list.className = 'personal-archives__directory';
    list.setAttribute('aria-label', 'Published characters');

    for (const character of getPublishedCharacters(directory)) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'personal-archives__directory-row';
      row.setAttribute('aria-label', character.displayName);
      row.dataset.characterId = character.id;

      const mark = document.createElement('span');
      mark.className = 'personal-archives__identity-mark';
      mark.setAttribute('aria-hidden', 'true');

      if (character.identityMark) {
        const image = document.createElement('img');
        image.src = character.identityMark;
        image.alt = '';
        image.loading = 'eager';
        image.addEventListener('error', () => {
          mark.replaceChildren(this.createNeutralIdentityMark());
        }, { once: true });
        mark.append(image);
      } else {
        mark.append(this.createNeutralIdentityMark());
      }

      const name = document.createElement('span');
      name.className = 'personal-archives__directory-name';
      name.textContent = character.displayName;

      const chevron = document.createElement('span');
      chevron.className = 'personal-archives__directory-chevron';
      chevron.setAttribute('aria-hidden', 'true');
      chevron.textContent = '›';

      row.append(mark, name, chevron);
      row.addEventListener('click', () => {
        this.personalArchives.selectCharacter(character.id);
      });
      list.append(row);
    }
    return list;
  }

  createNeutralIdentityMark() {
    const fallback = document.createElement('span');
    fallback.className = 'personal-archives__identity-fallback';
    fallback.setAttribute('aria-hidden', 'true');
    fallback.textContent = '◇';
    return fallback;
  }

  renderSystemStatus(activity) {
    if (!this.activityElement) return;

    if (this.reconstruction && this.destination === 'personal-archives') {
      this.reconstruction.updateActivity(activity);
    }

    const presentation = this.systemActivity.getPresentation();
    const bullet = this.activityElement.querySelector('.datapad-system-status__bullet');
    const message = this.activityElement.querySelector('.datapad-system-status__message');
    bullet.dataset.colour = presentation.colour;
    bullet.dataset.animated = String(presentation.animated);
    this.activityElement.dataset.activityState = activity.state;
    message.textContent = presentation.label;
  }

  createSharedHeader(title, location) {
    const header = document.createElement('header');
    header.className = 'datapad-app__header personal-archives__header';

    const titleElement = document.createElement('h3');
    titleElement.className = 'personal-archives__title';
    titleElement.tabIndex = -1;
    titleElement.textContent = title;

    const locationElement = document.createElement('p');
    locationElement.className = 'personal-archives__location';
    locationElement.textContent = location;

    header.append(titleElement, locationElement);
    return header;
  }

  createSharedFooter(button = null) {
    const footer = document.createElement('footer');
    footer.className = 'personal-archives__footer';
    if (button) footer.append(button);
    return footer;
  }

  syncPortraitStatusGeometry() {
    const app = this.elements.values().next().value;
    if (!app) return;

    const header = app.querySelector('.datapad-app__header');
    if (!header || !this.activityElement) return;

    const portrait = window.matchMedia('(max-width: 1023px) and (orientation: portrait), (max-height: 599px) and (orientation: portrait)').matches;
    header.style.removeProperty('height');
    this.activityElement.style.removeProperty('top');
    if (!portrait) return;
  }
}
