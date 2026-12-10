# DP-03.2.4.2 Reconstruction Synchronization Root Cause

## Confirmed mismatch
The reconstruction engine previously used elapsed-time progress toward 95% at 1200ms while the Personal Archives System Activity sequence used VERIFYING DATA and stage timers at 300/600/900ms. This was not the source of the line reaching the right edge too early? The line was reaching 95% at nominal 1200ms, but independent CSS/DOM completion styling could finish in the 150ms resolution timer while final content and SYSTEM READY timing were ordered separately.

## Source state
- `SystemActivityController` uses 300/600/900ms stage timers.
- `DigitalReconstructionEngine` used 1200ms elapsed-time progress.
- Final reconstruction applies 100% and schedules 150ms cleanup through an independent timer.
- Final application rendering and SYSTEM READY occur through the same `.then()` but `resolve()` also schedules a separate 150ms cleanup timer.

## Remediation
- Normal Personal Archives stages become INITIALIZING at 0ms, RETRIEVING DATA at 400ms, PROCESSING at 800ms.
- Reconstruction remains elapsed-time based and reaches 100% only through authoritative presentation readiness.
- Final cleanup uses coordinated readiness resolution; no independent success delay is added.
