# DP-03.2.4.2-R1 Close Control and Mobile Timing Report

## Executive summary
R1 engineering remediation is complete at the targeted level. The external Close pseudo-element was restored from mojibake to the approved X character. Mobile/desktop timing evidence was captured, and reconstruction now shares the application operation start timestamp and readiness cleanup path.

## R1-001 Close regression
The actual root cause was character encoding corruption in `css/datapad.css`: the pseudo-element contained mojibake instead of `×`. Shared Object Viewer markup remained intact. Both Datapad and Scrapbook Close controls now measure 44×44px and expose `×` pseudo-content.

## R1-002 Mobile timing
Desktop and mobile samples show continuous line movement. The remaining synchronization weakness was separate operation start/cleanup timing. The reconstruction engine now accepts a shared `startedAt` value and stops RAF at resolution. Independent 150ms success cleanup was removed.

## Validation
- Unit suite passed at final R1 source state.
- Close pseudo-element verification passed for Datapad and Scrapbook.
- 200% text and mobile reconstruction targets pass in targeted Chromium/WebKit runs.
- Six-browser final-source certification: 300 passed, 251 skipped, 0 failed/interrupted/unexecuted.

## Evidence
- `ci-artifacts/measure-dp03242-r1-timing.cjs`
- `ci-artifacts/dp03242-r1-timing.txt`
- `ci-artifacts/verify-close.cjs`

## Outstanding
- Product-owner Close, desktop, Journey Lite and physical-device acceptance.
