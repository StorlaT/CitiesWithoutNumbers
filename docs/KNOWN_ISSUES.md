# Known Issues

## CWN-KI-001 — Hosted Desktop WebKit Scrapbook Navigation Stability

**Status:** Investigating — Recurrent Hosted WebKit Failure

### Historical actionability failure

- **Affected environment:** GitHub Actions Ubuntu Desktop WebKit.
- **Affected tests:** `REQ-SCRAPBOOK-102` and `REQ-SCRAPBOOK-103`.
- **Symptom:** The next Scrapbook corner failed Playwright actionability stability checks and timed out.
- **Hosted evidence:** Workflow `48620745270`, job `149418007251`, functional suite result: 255 passed, 157 skipped, 2 failed.
- **Local reproduction:** Eight targeted Desktop WebKit executions passed:
  - Two initial executions passed.
  - A three-repeat run passed six executions.
- **Historical synchronization:** The earlier `ddfac86` Desktop WebKit remediation remains in the source: `data-page-turn-state` uses `turning` and `idle`, normal turn completion removes the temporary layer, and functional tests check idle and layer cleanup. The later investigation below identified a separate gap at turn start.
- **Original failure:** No production defect was established as its cause.
- **Native Safari manual verification:** Product-owner manual verification was completed successfully on MacBook.
- **Native Safari acceptance:** The Scrapbook navigation behavior was accepted by the product owner in native Safari.
- **Original failure root cause:** Remains undetermined. Its former resolution as non-reproducible was based on successful native Safari acceptance, local targeted repetition and the subsequent passing hosted standard workflow `48635594693`.
- **Reopening criteria:**
  - Native Safari reproduces the issue.
  - The failure spreads to additional browsers.
  - New diagnostic evidence identifies a production defect.
  - The failure affects other application functionality.
  - Repeated hosted failures materially undermine regression reliability.
- **Historical risk classification:** Non-blocking for continued feature development, subject to product-owner acceptance. The recurrent failure is being investigated and DP-03.3 certification remains pending.

### Post-checkpoint hosted recurrence — December 11, 2026

Workflow [48857023313](https://github.com/StorlaT/CitiesWithoutNumbers/actions/runs/48857023313), job 150237445348, failed `REQ-SCRAPBOOK-102` and `REQ-SCRAPBOOK-103` in Desktop WebKit. Both exceeded the overall 30-second test timeout while asserting zero temporary `.scrapbook__turn-layer` elements; the last observed count was one. The final count assertions had been running for approximately 1.10 and 0.85 seconds respectively, not their full 10-second assertion budgets. This is distinct from the earlier corner-actionability timeout; a common cause is not established.

- **Trace evidence:** Functional artifact `16562037511` contains both traces and error contexts. On the decisive snapshots, the same displayed book first reported `idle`, then reported `turning` with a layer directly attached to it. REQ-102 had completed three memory spreads and was on its fourth turn; REQ-103 had completed four and was on its fifth. Earlier turns completed, but the final expected spreads were not asserted before timeout. No console or page errors were recorded.
- **Limitations:** The traces do not record Web Animations play state, cancellation, promise completion or a post-timeout state. They do not prove an orphaned layer, a stalled or completed animation, layer visibility, or a WebKit animation defect. Hosted turns and actionability checks took several seconds, but the reason for the elapsed time remains undetermined.
- **Confirmed lifecycle defect:** At turn start, `turnPage()` searches for the book using `closest()` on the viewer content container, which is an ancestor of the book. Consequently the book may continue to report `idle` while artwork decoding is pending, before `animateDesktopTurn()` marks it `turning`. A local Desktop WebKit diagnostic held decoding without changing repository files and observed `idle` with no layer; after release it observed the current book `turning` with an attached running animation, then successful navigation and cleanup. This confirms an idle-state synchronization race, not the cause of the hosted timing or proof of a persistent layer.
- **Local targeted tests:** Both existing affected Desktop WebKit tests passed in one additional run, with unchanged assertions and configuration. This does not invalidate the hosted failure. The earlier eight successful targeted executions and native Safari acceptance remain valid historical evidence.
- **Historical comparison:** Scrapbook production, CSS and functional test files did not change between commits `21f0bf0` and `05867890`. Since the earlier `ddfac86` remediation, the memory inventory increased from seven to ten, adding a turn to each affected scenario. The lifecycle remediation was not removed; the relationship between the historical and recurrent failures remains unknown.
- **DP-03.3-CERT-R3 correction:** The current book is marked `turning` synchronously before decoding. Operation identity and book identity guard later work; cleanup is tied to the captured book and cancellation still invalidates the operation. Existing decode rejections remain non-fatal through `Promise.allSettled`; animation errors retain the existing logged recovery behavior.
- **R3 local verification:** The unchanged Desktop WebKit Scrapbook scenarios and new lifecycle cases passed locally, including the two affected tests. Controlled cases cover pending decoding, active animation, cancellation, closure, replacement, stale completion, errors and reduced motion. This corrects the confirmed state race but does not establish the cause or resolution of the hosted timeout.
- **Disposition:** Remains open. A standard hosted regression against an authorized corrected checkpoint is pending; investigate any repeated hosted timeout independently using retained diagnostics.
