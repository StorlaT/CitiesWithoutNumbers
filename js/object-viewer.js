import { ScrapbookEngine } from './scrapbook.js';
import { DatapadShell } from './datapad.js';

const placeholders = {
  contacts: { title: 'Datapad', source: './data/contacts.json', key: 'contacts' },
  terminal: { title: 'Computer', source: './data/missions.json', key: 'missions' },
  character: { title: 'Datapad', source: './data/characters.json', key: 'characters' },
  locations: { title: 'City View', source: './data/locations.json', key: 'locations' },
  bed: { title: 'Bed', source: null, key: null }
};

export class ObjectViewer {
  constructor(dialog, onClose) {
    this.dialog = dialog;
    this.onClose = onClose;
    this.previousFocus = null;
    this.loading = false;
    this.scrapbook = null;
    this.datapad = null;
    this.activeOwner = null;
    this.openRequestId = 0;
    this.handleResize = () => {
      if (!this.dialog.open) return;
      if (this.activeOwner === 'scrapbook' && this.scrapbook) {
        this.scrapbook.handleResize();
      } else if (this.activeOwner === 'datapad' && this.datapad) {
        this.datapad.handleResize();
      }
    };
    window.addEventListener('resize', this.handleResize);

    this.dialog.querySelector('[data-viewer-close]').addEventListener('click', () => this.close());
    this.dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      if (this.scrapbook?.photoViewer) {
        this.scrapbook.closePhotoViewer();
      } else {
        this.close();
      }
    });

    this.addTabFocusListener();
  }

  async open(hotspot, activator) {
    const requestId = ++this.openRequestId;
    this.previousFocus = activator instanceof HTMLElement ? activator : document.activeElement;
    const config = placeholders[hotspot.contentView] || {
      title: hotspot.label,
      source: null,
      key: null
    };

    this.dialog.querySelector('[data-viewer-title]').textContent = config.title;
    this.dialog.querySelector('[data-viewer-description]').textContent = hotspot.description;
    this.dialog.querySelector('[data-viewer-content]').innerHTML = '<p class="viewer__state">Loading placeholder data…</p>';

    if (typeof this.dialog.showModal === 'function') {
      this.dialog.showModal();
    } else {
      this.dialog.setAttribute('open', '');
    }

    this.dialog.querySelector('[data-viewer-close]').focus();

    if (hotspot.id === 'datapad') {
      this.activeOwner = 'datapad';
      this.dialog.classList.remove('viewer--scrapbook');
      this.dialog.classList.add('viewer--datapad');

      if (!this.datapad) {
        this.datapad = new DatapadShell(this.dialog.querySelector('[data-viewer-content]'));
      }
      this.datapad.render();
      return;
    }

    if (hotspot.contentView === 'scrapbook') {
      this.activeOwner = 'scrapbook';
      this.dialog.classList.remove('viewer--datapad');
      this.dialog.classList.add('viewer--scrapbook');

      if (!this.scrapbook) {
        const content = this.dialog.querySelector('[data-viewer-content]');
        this.scrapbook = new ScrapbookEngine(content, () => this.activeOwner === 'scrapbook' && this.dialog.open);
      }
      await this.scrapbook.open();
      if (requestId === this.openRequestId && this.activeOwner === 'scrapbook' && this.dialog.open) {
        this.activeOwner = 'scrapbook';
      }
      return;
    }

    if (!config.source) {
      if (requestId !== this.openRequestId) return;
      this.activeOwner = 'placeholder';
      this.dialog.classList.remove('viewer--scrapbook', 'viewer--datapad');
      this.renderEmpty('Placeholder content is not configured yet.');
      return;
    }

    this.activeOwner = 'placeholder';
    await this.loadData(config, requestId);
  }

  async loadData(config, requestId) {
    this.loading = true;

    try {
      const response = await fetch(config.source, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`Data unavailable (${response.status}).`);

      const payload = await response.json();
      if (requestId !== this.openRequestId || this.activeOwner !== 'placeholder') return;

      const items = Array.isArray(payload[config.key]) ? payload[config.key] : null;
      if (!Array.isArray(items)) throw new Error('The campaign data format was not recognized.');

      if (items.length === 0) {
        this.renderEmpty('No campaign records have been added yet. This is an intentionally empty placeholder.', requestId);
      } else {
        const list = document.createElement('ul');
        items.forEach((item) => {
          const entry = document.createElement('li');
          entry.textContent = typeof item === 'string' ? item : JSON.stringify(item);
          list.append(entry);
        });
        this.dialog.querySelector('[data-viewer-content]').replaceChildren(list);
      }
    } catch (error) {
      if (requestId !== this.openRequestId || this.activeOwner !== 'placeholder') return;
      const state = document.createElement('p');
      state.className = 'viewer__state viewer__state--error';
      state.textContent = `Could not load placeholder data. ${error instanceof Error ? error.message : 'Unknown error.'}`;
      this.dialog.querySelector('[data-viewer-content]').replaceChildren(state);
    } finally {
      if (requestId === this.openRequestId) this.loading = false;
    }
  }

  renderEmpty(message) {
    const state = document.createElement('p');
    state.className = 'viewer__state';
    state.textContent = message;
    this.dialog.querySelector('[data-viewer-content]').replaceChildren(state);
  }

  close() {
    ++this.openRequestId;
    this.activeOwner = null;
    if (this.datapad) {
      this.datapad.reset();
    }
    if (this.scrapbook) {
      this.scrapbook.close();
      this.scrapbook.closePhotoViewer();
    }
    this.dialog.classList.remove('viewer--scrapbook');
    this.dialog.classList.remove('viewer--datapad');

    if (this.dialog.open) this.dialog.close();
    else this.dialog.removeAttribute('open');

    if (this.onClose) this.onClose();

    if (this.previousFocus instanceof HTMLElement && !this.previousFocus.hidden && this.previousFocus.isConnected && this.previousFocus.tabIndex !== -1) {
      this.previousFocus.focus();
    } else {
      const fallback = document.querySelector('.mobile-header__menu-toggle');
      if (fallback && getComputedStyle(fallback).display !== 'none') fallback.focus();
      else document.querySelector('.room__hotspot:not([disabled])')?.focus();
    }
  }

  // Implement explicit dialog Tab containment for consistent keyboard focus containment
  addTabFocusListener() {
    this.dialog.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') return;

      const controls = Array.from(this.dialog.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'))
        .filter((element) => !element.hidden && element.getClientRects().length > 0);

      if (controls.length === 0) {
        event.preventDefault();
        this.dialog.querySelector('[data-viewer-close]')?.focus();
        return;
      }

      const first = controls[0];
      const last = controls[controls.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }
}
