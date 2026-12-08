export const DIGITAL_RECONSTRUCTION_STATE = Object.freeze({
  idle: 'idle',
  preparing: 'preparing',
  reconstructing: 'reconstructing',
  awaitingReadiness: 'awaiting-readiness',
  resolving: 'resolving',
  complete: 'complete',
  cancelled: 'cancelled',
  error: 'error'
});

export class DigitalReconstructionEngine {
  constructor(options = {}) {
    this.reducedMotion = Boolean(options.reducedMotion);
    this.setTimer = options.setTimer || ((callback, delay) => setTimeout(callback, delay));
    this.clearTimer = options.clearTimer || ((timer) => clearTimeout(timer));
    this.operationId = 0;
    this.state = DIGITAL_RECONSTRUCTION_STATE.idle;
    this.progress = 0;
    this.target = null;
    this.line = null;
    this.targets = [];
    this.cleanupTimer = null;
  }

  getState() {
    return Object.freeze({
      state: this.state,
      progress: this.progress,
      operationId: this.operationId
    });
  }

  begin(target, options = {}) {
    this.clearCleanupTimer();
    const operationId = ++this.operationId;
    this.target = target;
    this.reducedMotion = options.reducedMotion === undefined ? this.reducedMotion : Boolean(options.reducedMotion);
    this.progress = 0;

    if (this.reducedMotion) {
      this.state = DIGITAL_RECONSTRUCTION_STATE.awaitingReadiness;
      return Object.freeze({ operationId, state: this.state });
    }

    this.state = DIGITAL_RECONSTRUCTION_STATE.preparing;
    this.collectTargets();

    if (typeof document !== 'undefined') {
      this.line = document.createElement('div');
      this.line.className = 'digital-reconstruction__line';
      this.line.setAttribute('aria-hidden', 'true');
      target.append(this.line);
    }

    this.applyVisual(0);
    this.state = DIGITAL_RECONSTRUCTION_STATE.reconstructing;
    return Object.freeze({ operationId, state: this.state });
  }

  collectTargets() {
    this.targets = [];
    if (!this.target || typeof this.target.querySelector !== 'function') return;
    const header = this.target.querySelector('.datapad-app__header');
    const content = this.target.querySelector('.datapad-app__content, .personal-archives__content');
    if (header) this.targets.push(header);
    if (content) this.targets.push(content);
  }

  updateProgress(progress) {
    if (this.state === DIGITAL_RECONSTRUCTION_STATE.cancelled ||
        this.state === DIGITAL_RECONSTRUCTION_STATE.error ||
        this.state === DIGITAL_RECONSTRUCTION_STATE.complete ||
        this.state === DIGITAL_RECONSTRUCTION_STATE.idle) return false;

    const bounded = Math.max(0, Math.min(95, Number(progress) || 0));
    if (bounded < this.progress) return false;
    this.progress = bounded;

    if (!this.reducedMotion) {
      this.collectTargets();
      this.applyVisual(bounded);
      this.state = DIGITAL_RECONSTRUCTION_STATE.reconstructing;
    }
    return true;
  }

  updateActivity(activity) {
    if (this.state === DIGITAL_RECONSTRUCTION_STATE.idle) return;
    if (activity.state === 'error') {
      this.error();
      return;
    }
    if (activity.state === 'ready') {
      this.resolve();
      return;
    }

    const progressByMessage = {
      INITIALIZING: 12,
      'RETRIEVING DATA': 37,
      'VERIFYING DATA': 62,
      PROCESSING: 87
    };
    this.updateProgress(progressByMessage[activity.message] || this.progress);
  }

  applyVisual(progress) {
    if (!this.target || this.reducedMotion) return;

    for (const target of this.targets) {
      target.classList.add('digital-reconstruction__target');
      target.style.setProperty('--reconstruction-progress', `${progress}%`);
      target.style.clipPath = `inset(0 ${100 - progress}% 0 0)`;
      target.style.filter = progress < 100
        ? (target.classList.contains('datapad-app__header') ? 'blur(1.5px)' : 'blur(1px)')
        : 'blur(0)';
    }

    if (this.line) {
      const targetRect = this.target.getBoundingClientRect();
      const header = this.target.querySelector('.datapad-app__header');
      const content = this.target.querySelector('.datapad-app__content, .personal-archives__content');
      const firstRect = header?.getBoundingClientRect();
      const lastRect = content?.getBoundingClientRect();

      if (firstRect && lastRect) {
        const top = firstRect.top - targetRect.top;
        const bottom = lastRect.bottom - targetRect.top;
        this.line.style.top = `${top}px`;
        this.line.style.height = `${Math.max(0, bottom - top)}px`;
        this.line.style.left = `${targetRect.width * (progress / 100)}px`;
      } else {
        this.line.style.left = `${targetRect.width * (progress / 100)}px`;
      }
    }
  }

  resolve() {
    if (this.state === DIGITAL_RECONSTRUCTION_STATE.cancelled ||
        this.state === DIGITAL_RECONSTRUCTION_STATE.error ||
        this.state === DIGITAL_RECONSTRUCTION_STATE.complete ||
        this.state === DIGITAL_RECONSTRUCTION_STATE.idle) return false;

    this.state = DIGITAL_RECONSTRUCTION_STATE.resolving;
    this.progress = 100;
    this.collectTargets();

    if (this.reducedMotion) {
      this.cleanup();
      return true;
    }

    for (const target of this.targets) {
      target.style.setProperty('--reconstruction-progress', '100%');
      target.style.clipPath = 'none';
      target.style.filter = 'blur(0)';
      target.classList.add('digital-reconstruction__resolving');
    }

    if (this.line) {
      this.line.style.left = `${this.target?.getBoundingClientRect().width || 0}px`;
    }

    this.clearCleanupTimer();
    this.cleanupTimer = this.setTimer(() => this.cleanup(), 150);
    return true;
  }

  error() {
    if (this.state === DIGITAL_RECONSTRUCTION_STATE.idle) return false;
    this.state = DIGITAL_RECONSTRUCTION_STATE.error;
    this.cleanup(DIGITAL_RECONSTRUCTION_STATE.error);
    return true;
  }

  cancel() {
    if (this.cleanupTimer) this.clearCleanupTimer();
    ++this.operationId;
    this.progress = 0;
    this.state = DIGITAL_RECONSTRUCTION_STATE.cancelled;

    if (this.target) {
      const extraTargets = typeof this.target.querySelectorAll === 'function'
        ? [...this.target.querySelectorAll('.digital-reconstruction__target')]
        : [];
      for (const target of [...this.targets, ...extraTargets]) {
        target.classList.remove('digital-reconstruction__target', 'digital-reconstruction__resolving');
        target.style.removeProperty('--reconstruction-progress');
        target.style.removeProperty('clip-path');
        target.style.removeProperty('filter');
      }
    }

    if (this.line?.isConnected) this.line.remove();
    this.line = null;
    this.targets = [];
    this.target = null;
    this.state = DIGITAL_RECONSTRUCTION_STATE.idle;
    return true;
  }

  clearCleanupTimer() {
    if (!this.cleanupTimer) return;
    this.clearTimer(this.cleanupTimer);
    this.cleanupTimer = null;
  }

  cleanup(finalState = DIGITAL_RECONSTRUCTION_STATE.complete) {
    this.clearCleanupTimer();

    if (this.target && typeof this.target.querySelectorAll === 'function') {
      for (const target of [...this.targets, ...this.target.querySelectorAll('.digital-reconstruction__target')]) {
        if (typeof target.classList?.remove === 'function') {
          target.classList.remove('digital-reconstruction__target', 'digital-reconstruction__resolving');
        }
        if (typeof target.style?.removeProperty === 'function') {
          target.style.removeProperty('--reconstruction-progress');
          target.style.removeProperty('clip-path');
          target.style.removeProperty('filter');
        }
      }
    }

    if (this.line?.isConnected) this.line.remove();
    this.line = null;
    this.targets = [];
    this.progress = 100;
    this.state = finalState;
  }
}
