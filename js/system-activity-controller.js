export const SYSTEM_ACTIVITY_PRESENTATION = Object.freeze({
  ready: Object.freeze({ label: 'SYSTEM READY', colour: 'cyan', animated: false }),
  initializing: Object.freeze({ label: 'INITIALIZING', colour: 'violet', animated: true }),
  retrieving: Object.freeze({ label: 'RETRIEVING DATA', colour: 'orange', animated: true }),
  verifying: Object.freeze({ label: 'VERIFYING DATA', colour: 'amber', animated: true }),
  processing: Object.freeze({ label: 'PROCESSING', colour: 'green', animated: true }),
  accessingRecord: Object.freeze({ label: 'ACCESSING RECORD', colour: 'blue', animated: true }),
  dataError: Object.freeze({ label: 'DATA ERROR', colour: 'red', animated: false }),
  synchronizing: Object.freeze({ label: 'SYNCHRONIZING', colour: 'blue', animated: true }),
  connectionLost: Object.freeze({ label: 'CONNECTION LOST', colour: 'amber', animated: false }),
  offline: Object.freeze({ label: 'OFFLINE MODE', colour: 'grey', animated: false }),
  systemError: Object.freeze({ label: 'SYSTEM ERROR', colour: 'red', animated: false }),
  accessGranted: Object.freeze({ label: 'ACCESS GRANTED', colour: 'green', animated: false })
});

export const SYSTEM_ACTIVITY_MESSAGES = Object.freeze({
  READY: 'SYSTEM READY',
  INITIALIZING: 'INITIALIZING',
  RETRIEVING: 'RETRIEVING DATA',
  VERIFYING: 'VERIFYING DATA',
  PROCESSING: 'PROCESSING',
  DATA_ERROR: 'DATA ERROR',
  SYSTEM_ERROR: 'SYSTEM ERROR',
  OFFLINE: 'OFFLINE MODE',
  CONNECTION_LOST: 'CONNECTION LOST'
});

export const SYSTEM_ACTIVITY_SEQUENCES = Object.freeze({
  openPersonalArchives: Object.freeze({
    minimumDuration: 1200,
    stages: Object.freeze([
      { offset: 0, message: SYSTEM_ACTIVITY_MESSAGES.INITIALIZING },
      { offset: 400, message: SYSTEM_ACTIVITY_MESSAGES.RETRIEVING },
      { offset: 800, message: SYSTEM_ACTIVITY_MESSAGES.PROCESSING }
    ])
  })
});

export class SystemActivityController {
  constructor(options = {}) {
    this.reducedMotion = Boolean(options.reducedMotion);
    this.presentationTiming = options.presentationTiming || null;
    this.now = options.now || (() => Date.now());
    this.setTimer = options.setTimer || ((callback, delay) => setTimeout(callback, delay));
    this.clearTimer = options.clearTimer || ((timer) => clearTimeout(timer));
    this.listeners = new Set();
    this.runId = 0;
    this.timers = new Set();
    this.state = 'ready';
    this.message = SYSTEM_ACTIVITY_MESSAGES.READY;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  notify() {
    const state = this.getState();
    for (const listener of this.listeners) listener(state);
  }

  getState() {
    return Object.freeze({ state: this.state, message: this.message });
  }

  getPresentation() {
    let presentation = SYSTEM_ACTIVITY_PRESENTATION.ready;
    if (this.message === SYSTEM_ACTIVITY_MESSAGES.INITIALIZING) presentation = SYSTEM_ACTIVITY_PRESENTATION.initializing;
    else if (this.message === SYSTEM_ACTIVITY_MESSAGES.RETRIEVING) presentation = SYSTEM_ACTIVITY_PRESENTATION.retrieving;
    else if (this.message === SYSTEM_ACTIVITY_MESSAGES.VERIFYING) presentation = SYSTEM_ACTIVITY_PRESENTATION.verifying;
    else if (this.message === SYSTEM_ACTIVITY_MESSAGES.PROCESSING) presentation = SYSTEM_ACTIVITY_PRESENTATION.processing;
    else if (this.message === SYSTEM_ACTIVITY_MESSAGES.DATA_ERROR) presentation = SYSTEM_ACTIVITY_PRESENTATION.dataError;
    else if (this.message === SYSTEM_ACTIVITY_MESSAGES.SYSTEM_ERROR) presentation = SYSTEM_ACTIVITY_PRESENTATION.systemError;
    else if (this.message === SYSTEM_ACTIVITY_MESSAGES.OFFLINE) presentation = SYSTEM_ACTIVITY_PRESENTATION.offline;
    else if (this.message === SYSTEM_ACTIVITY_MESSAGES.CONNECTION_LOST) presentation = SYSTEM_ACTIVITY_PRESENTATION.connectionLost;

    return Object.freeze({ ...presentation });
  }

  setActivity(state, message) {
    this.state = state;
    this.message = message;
    this.notify();
  }

  clearTimers() {
    for (const timer of this.timers) this.clearTimer(timer);
    this.timers.clear();
  }

  cancel() {
    ++this.runId;
    this.clearTimers();
    this.setActivity('ready', SYSTEM_ACTIVITY_MESSAGES.READY);
  }

  async start(sequenceName, operation) {
    const sequence = SYSTEM_ACTIVITY_SEQUENCES[sequenceName];
    if (!sequence) throw new Error(`Unknown system activity sequence: ${sequenceName}`);

    const runId = ++this.runId;
    this.clearTimers();

    const minimumDuration = this.reducedMotion
      ? 0
      : (this.presentationTiming?.durationMs || sequence.minimumDuration);
    const startedAt = this.now();

    if (!this.reducedMotion) {
      this.setActivity('active', SYSTEM_ACTIVITY_MESSAGES.INITIALIZING);
      const stageOffsets = this.presentationTiming
        ? [this.presentationTiming.retrievingOffsetMs, this.presentationTiming.processingOffsetMs]
        : [400, 800];
      const stageMessages = [SYSTEM_ACTIVITY_MESSAGES.RETRIEVING, SYSTEM_ACTIVITY_MESSAGES.PROCESSING];
      for (let index = 0; index < stageOffsets.length; index += 1) {
        const timer = this.setTimer(() => {
          if (runId !== this.runId) return;
          this.setActivity('active', stageMessages[index]);
        }, stageOffsets[index]);
        this.timers.add(timer);
      }
    } else {
      this.setActivity('active', SYSTEM_ACTIVITY_MESSAGES.INITIALIZING);
    }

    let result;
    let operationError = null;
    try {
      result = await operation();
    } catch (error) {
      operationError = error;
    }

    if (runId !== this.runId) return { cancelled: true };

    if (operationError) {
      this.clearTimers();
      this.setActivity('error', SYSTEM_ACTIVITY_MESSAGES.DATA_ERROR);
      return { cancelled: false, error: operationError };
    }

    if (result?.loadingState === 'error') {
      this.clearTimers();
      this.setActivity('error', SYSTEM_ACTIVITY_MESSAGES.DATA_ERROR);
      return { cancelled: false, result };
    }

    const elapsed = this.now() - startedAt;
    const remaining = Math.max(0, minimumDuration - elapsed);

    if (remaining === 0) {
      this.clearTimers();
      this.setActivity('ready', SYSTEM_ACTIVITY_MESSAGES.READY);
      return { cancelled: false, result };
    }

    await new Promise((resolve) => {
      const timer = this.setTimer(() => {
        this.timers.delete(timer);
        resolve();
      }, remaining);
      this.timers.add(timer);
    });

    if (runId !== this.runId) return { cancelled: true };
    this.clearTimers();
    this.setActivity('ready', SYSTEM_ACTIVITY_MESSAGES.READY);
    return { cancelled: false, result };
  }
}
