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
    this.requestFrame = options.requestFrame || ((callback) => requestAnimationFrame(callback));
    this.cancelFrame = options.cancelFrame || ((frame) => cancelAnimationFrame(frame));
    this.now = options.now || (() => performance.now());
    this.operationId = 0;
    this.state = DIGITAL_RECONSTRUCTION_STATE.idle;
    this.progress = 0;
    this.target = null;
    this.line = null;
    this.targets = [];
    this.cleanupTimer = null;
    this.animationFrame = null;
    this.startedAt = 0;
    this.holdBoundary = 95;
    this.durationMs = 1200;
    this.cachedGeometry = null;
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
    this.startedAt = options.startedAt === undefined ? this.now() : options.startedAt;
    this.durationMs = options.durationMs || this.durationMs;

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
    this.startAnimation(operationId);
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
    if (activity.state === 'active' && this.state === DIGITAL_RECONSTRUCTION_STATE.reconstructing) return;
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
      if (!this.cachedGeometry) this.cacheGeometry();
      const width = this.cachedGeometry?.width || 0;
      if (this.cachedGeometry) {
        const top = this.cachedGeometry.headerTop - this.cachedGeometry.top;
        const bottom = this.cachedGeometry.contentBottom - this.cachedGeometry.top;
        this.line.style.top = `${top}px`;
        this.line.style.height = `${Math.max(0, bottom - top)}px`;
      }
      this.line.style.left = `${width * (progress / 100)}px`;
    }
  }

  resolve() {
    this.stopAnimation();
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
    this.cleanup(DIGITAL_RECONSTRUCTION_STATE.complete);
    return true;
  }

  error() {
    this.stopAnimation();
    if (this.state === DIGITAL_RECONSTRUCTION_STATE.idle) return false;
    this.state = DIGITAL_RECONSTRUCTION_STATE.error;
    this.cleanup(DIGITAL_RECONSTRUCTION_STATE.error);
    return true;
  }

  cancel() {
    this.stopAnimation();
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

  startAnimation(operationId) {
    const tick = (timestamp) => {
      if (operationId !== this.operationId || this.state !== DIGITAL_RECONSTRUCTION_STATE.reconstructing) return;

      const elapsed = Math.max(0, timestamp - this.startedAt);
      const nominalProgress = elapsed >= this.durationMs
        ? this.holdBoundary
        : (elapsed / this.durationMs) * 100;
      const progress = Math.max(this.progress, nominalProgress);
      this.progress = progress;
      this.applyVisual(progress);

      if (this.state === DIGITAL_RECONSTRUCTION_STATE.reconstructing) {
        this.animationFrame = this.requestFrame(tick);
      }
    };

    this.animationFrame = this.requestFrame(tick);
  }

  stopAnimation() {
    if (this.animationFrame !== null) {
      this.cancelFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  cacheGeometry() {
    if (!this.target || typeof this.target.getBoundingClientRect !== 'function') return;
    const targetRect = this.target.getBoundingClientRect();
    const header = typeof this.target.querySelector === 'function'
      ? this.target.querySelector('.datapad-app__header')
      : null;
    const content = typeof this.target.querySelector === 'function'
      ? this.target.querySelector('.datapad-app__content, .personal-archives__content')
      : null;

    this.cachedGeometry = {
      width: targetRect.width,
      top: targetRect.top,
      headerTop: header?.getBoundingClientRect?.().top ?? targetRect.top,
      contentBottom: content?.getBoundingClientRect?.().bottom ?? targetRect.bottom
    };
  }

  refreshGeometry() {
    this.cacheGeometry();
    this.applyVisual(this.progress);
  }
}
