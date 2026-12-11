# Known Issues

## CWN-KI-001 — Hosted Desktop WebKit Scrapbook Navigation Stability

**Status:** Resolved — Non-reproducible

- **Affected environment:** GitHub Actions Ubuntu Desktop WebKit.
- **Affected tests:** `REQ-SCRAPBOOK-102` and `REQ-SCRAPBOOK-103`.
- **Symptom:** The next Scrapbook corner failed Playwright actionability stability checks and timed out.
- **Hosted evidence:** Workflow `48620745270`, job `149418007251`, functional suite result: 255 passed, 157 skipped, 2 failed.
- **Local reproduction:** Eight targeted Desktop WebKit executions passed:
  - Two initial executions passed.
  - A three-repeat run passed six executions.
- **Historical synchronization:** The earlier `ddfac86` Desktop WebKit remediation remains intact:
  - `data-page-turn-state` uses `turning` and `idle`.
  - Temporary turn layers are removed.
  - Turn completion synchronizes idle state.
  - Functional tests verify idle state and turn-layer cleanup.
- **Confirmed production defect:** None.
- **Native Safari manual verification:** Product-owner manual verification was completed successfully on MacBook.
- **Native Safari acceptance:** The Scrapbook navigation behavior was accepted by the product owner in native Safari.
- **Root cause:** Remains undetermined. Resolution is based on successful native Safari acceptance, local targeted repetition and the subsequent passing hosted standard workflow.
- **Resolution classification:** Resolved — non-reproducible. The original hosted failure is preserved as historical evidence, but no production defect or reproducible root cause was established.
- **Reopening criteria:**
  - Native Safari reproduces the issue.
  - The failure spreads to additional browsers.
  - New diagnostic evidence identifies a production defect.
  - The failure affects other application functionality.
  - Repeated hosted failures materially undermine regression reliability.
- **Risk classification:** Non-blocking for continued feature development, subject to product-owner acceptance.
