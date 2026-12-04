export function transitionDatapadState(state, destination = 'home', action = 'activate') {
  if (action === 'close' || action === 'reset') return { state: 'standby', destination: 'home' };
  if (action === 'navigate') return { state: 'active', destination: destination === 'info' ? 'info' : 'home' };

  if (state !== 'active') return { state: 'active', destination: 'home' };
  return { state: 'active', destination: 'home' };
}

export class DatapadApp {
  constructor() {
    this.state = 'standby';
    this.destination = 'home';
    this.elements = new Set();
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
    this.render();
  }

  reset() {
    const transition = transitionDatapadState(this.state, 'home', 'reset');
    this.state = transition.state;
    this.destination = transition.destination;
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

    if (this.destination === 'info') {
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
    message.textContent = 'The personal datapad is ready. Select Archive Information to review the current application scope.';

    panel.append(heading, message);

    const navigation = document.createElement('nav');
    navigation.className = 'datapad-app__navigation';
    navigation.setAttribute('aria-label', 'Personal datapad navigation');

    const infoButton = document.createElement('button');
    infoButton.type = 'button';
    infoButton.className = 'datapad-app__nav-button';
    infoButton.dataset.destination = 'info';
    infoButton.textContent = 'Archive Information';
    infoButton.addEventListener('click', () => this.navigate('info'));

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
}
