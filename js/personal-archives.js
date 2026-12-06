import { validateDirectory } from './personal-archives-validator.js';

export const PERSONAL_ARCHIVES_LOADING_STATE = Object.freeze({
  idle: 'idle',
  loading: 'loading',
  empty: 'empty',
  ready: 'ready',
  error: 'error'
});

export class PersonalArchivesController {
  constructor(options = {}) {
    this.location = 'directory';
    this.loadingState = PERSONAL_ARCHIVES_LOADING_STATE.idle;
    this.directory = null;
    this.error = null;
    this.requestId = 0;
    this.fetchDirectory = options.fetchDirectory || this.fetchDirectoryDefault;
  }

  async fetchDirectoryDefault() {
    const response = await fetch('./data/characters.json', { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Directory unavailable (${response.status}).`);
    return response.json();
  }

  reset() {
    ++this.requestId;
    this.location = 'directory';
    this.loadingState = PERSONAL_ARCHIVES_LOADING_STATE.idle;
    this.directory = null;
    this.error = null;
  }

  async open(onStateChange = () => {}) {
    const requestId = ++this.requestId;
    this.location = 'directory';
    this.loadingState = PERSONAL_ARCHIVES_LOADING_STATE.loading;
    this.directory = null;
    this.error = null;
    onStateChange(this.getState());

    try {
      const payload = await this.fetchDirectory();
      if (requestId !== this.requestId) return;

      const result = validateDirectory(payload);
      if (!result.valid) {
        const diagnostic = result.errors[0];
        this.loadingState = PERSONAL_ARCHIVES_LOADING_STATE.error;
        this.error = {
          title: 'INVALID DIRECTORY',
          message: 'Personal Archives could not validate the character directory.',
          diagnostic
        };
        onStateChange(this.getState());
        return;
      }

      this.directory = payload;
      this.loadingState = payload.characters.length === 0
        ? PERSONAL_ARCHIVES_LOADING_STATE.empty
        : PERSONAL_ARCHIVES_LOADING_STATE.ready;
      this.error = null;
      onStateChange(this.getState());
    } catch (error) {
      if (requestId !== this.requestId) return;
      this.loadingState = PERSONAL_ARCHIVES_LOADING_STATE.error;
      this.directory = null;
      this.error = {
        title: 'DIRECTORY UNAVAILABLE',
        message: 'Personal Archives could not load the character directory.',
        diagnostic: null,
        detail: error instanceof Error ? error.message : 'Request failed.'
      };
      onStateChange(this.getState());
    }
  }

  invalidate() {
    ++this.requestId;
  }

  getState() {
    return {
      destination: 'personal-archives',
      archiveLocation: this.location,
      selectedCharacterId: null,
      selectedSectionId: null,
      loadingState: this.loadingState,
      directory: this.directory,
      error: this.error
    };
  }
}
