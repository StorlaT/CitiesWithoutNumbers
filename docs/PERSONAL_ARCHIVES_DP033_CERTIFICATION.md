# DP-03.3 Certification Reconciliation

**Disposition: pre-checkpoint verification complete; repository checkpoint, hosted regression and Pages deployment pending.** Product-owner visual and physical-device acceptance is recorded. Do not treat pending hosted results as passed.

## Scope and baseline

The Character Directory consumes the validated character index, filters and orders published entries, presents semantic rows and neutral artwork fallbacks, and records selection intent without opening a Personal File. It reuses the existing shell, System Activity and Digital Reconstruction. Production character records and DP-03.4 Personal File navigation remain out of scope.

- Baseline branch: `main`; local and remote baseline commit: `6dcee7174ba44d058d0fc9094b07f16d61d68ccc`.
- Historical R1 manifest: `ci-artifacts/dp033-r1-final-source-manifest.txt`. All listed file hashes matched before the authorized remediation. The aggregate SHA-256, calculated over the listed lines joined with LF and no final newline, is `a82ccd2a6d9684e16a4f7cc3010b60bd7e8a78b4439d6927892206e7e0ff65e5`. It is a selective manifest.
- Updated manifest: `PERSONAL_ARCHIVES_DP033_FINAL_SOURCE_MANIFEST.txt`, covering 93 application, artwork, data, schema, test, fixture, runtime configuration and workflow files. SHA-256 values are calculated from staged Git blob bytes, making them independent of checkout line-ending conversion. Its aggregate uses the same LF/no-final-newline convention: `2d67050aa8b3058682566bb51f8a13b005ac46ee0be84702a2c97cd65d2e3eb7`. Documentation, local evidence and review tooling are outside its scope.
- The fingerprint changed because the product owner authorized a keyboard focus correction, related test coverage and an allowlisted Pages workflow. The updated manifest also has broader coverage and hashes Git blobs rather than Windows working-tree bytes. The earlier fingerprint is preserved.

## Product-owner acceptance

On December 11, 2026, the product owner approved VR-001 through VR-009, including desktop, mobile portrait and landscape, physical-device presentation and touch interaction, row geometry, typography, wrapping, Identity Mark allocation and neutral fallback, chevrons, spacing, orientation and existing navigation controls. The detailed register is in `PERSONAL_ARCHIVES_DP033_ACCEPTANCE.md`.

Actual production Identity Mark artwork will be visually verified in DP-03.7 and DP-03.8. This artwork deferral is not a DP-03.3 visual-acceptance blocker.

## Regression evidence

The historical complete R1 run recorded 115 unit passes and 321 Playwright passes, 261 skips and no failures or interruptions:

| Project | Passed | Skipped |
|---|---:|---:|
| Desktop Chromium | 92 | 5 |
| Microsoft Edge | 63 | 34 |
| Desktop Firefox | 63 | 34 |
| Desktop WebKit | 63 | 34 |
| Mobile Chromium | 24 | 73 |
| Mobile WebKit | 16 | 81 |

The configured integration and Axe suites passed in the R1 run. The configured visual tests completed, including candidate captures; they do not establish pixel-comparison regression against approved baselines.

After the authorized correction, a clean standalone unit run passed 115 tests with zero failed, cancelled, skipped or todo; it terminated naturally with exit code 0. A focused six-project run of DP-03.3 functional and populated-directory Axe coverage passed 26 tests with 10 configured mobile functional skips, zero failures and exit code 0. This targeted run supplements rather than replaces the historical complete R1 run; no complete post-fix browser run is claimed.

## Authorized keyboard remediation

Before correction, selecting a focused directory row replaced the directory and moved focus to the document body. `DP-033-103` was strengthened and failed on the old implementation. The authorized correction records selection without re-rendering the unchanged directory. The test now verifies Enter, Space, subsequent Tab navigation and scroll preservation in the four desktop projects. The new `DP-033-A11Y` checks a populated directory with Axe in all six projects. Automated accessibility checks do not establish complete WCAG conformance.

## Production and deployment integrity

- The source and locally packaged `data/characters.json` contain an empty character array. No Personal File navigation or production fixture switch was introduced.
- Journey and Journey Lite remain configured at 1800 ms and 1200 ms. No presentation geometry, timing, scrapbook or viewer implementation was changed by the focus remediation.
- The R1 regression exercised the protected apartment, navigation, shared viewer, Scrapbook, Datapad and reconstruction features. Targeted remediation tests cover the changed selection behavior; they do not independently re-certify every protected feature.
- The legacy Pages deployment was observed serving an existing tracked synthetic fixture. The new Pages workflow packages only `index.html`, `assets/`, `css/`, `data/` and `js/`. The exact local package contained 59 hash-verified files, loaded desktop and mobile at a project-style subpath, and returned 404 for fixture, review server and gallery paths. Hosted deployment verification remains pending.
- Test fixtures and review tooling remain potentially public in the repository; exclusion from the Pages artifact is not a confidentiality control.
- The temporary review server was stopped. The local gallery and capture/server tooling are not required for deployment; earlier claims of gallery completeness were corrected in the acceptance-preparation report.

## Known issue

CWN-KI-001 remains **Resolved — Non-reproducible**. Historical hosted failure, eight local successful executions, subsequent hosted success, native Safari approval, undetermined original cause and reopening criteria remain recorded in `KNOWN_ISSUES.md`.

## Certification criteria

| ID | Criterion | Status |
|---|---|---|
| DP-033-CERT-AC-01 | Previous baseline verified | PASS |
| DP-033-CERT-AC-02 | Final implementation fingerprint verified | PASS |
| DP-033-CERT-AC-03 | Existing regression evidence reconciled | PASS, historical and post-fix results distinguished |
| DP-033-CERT-AC-04 | Complete unit regression | PASS |
| DP-033-CERT-AC-05 | Browser regression | CONDITIONAL: historical complete run plus targeted post-fix run; hosted run pending |
| DP-033-CERT-AC-06 | Integration regression | Historical R1 pass; hosted run pending |
| DP-033-CERT-AC-07 | Accessibility regression | PASS with automated-coverage limitations |
| DP-033-CERT-AC-08 | Visual regression | PASS for configured visual suite and product-owner review; no pixel-comparison baseline |
| DP-033-CERT-AC-09 | Desktop acceptance | PASS |
| DP-033-CERT-AC-10 | Mobile acceptance | PASS |
| DP-033-CERT-AC-11 | Physical-device acceptance | PASS |
| DP-033-CERT-AC-12 | Nine visual requirements accepted | PASS |
| DP-033-CERT-AC-13 | Production artwork deferral | PASS |
| DP-033-CERT-AC-14 | Protected functionality | Historical regression pass; no complete post-fix browser run |
| DP-033-CERT-AC-15 | Production directory empty | PASS locally; hosted verification pending |
| DP-033-CERT-AC-16 | Synthetic fixtures excluded from production | Local package PASS; hosted verification pending |
| DP-033-CERT-AC-17 | CWN-KI-001 disposition | PASS |
| DP-033-CERT-AC-18 | Certification documentation | Pending hosted outcome |
| DP-033-CERT-AC-19 | Staging reviewed | Pending |
| DP-033-CERT-AC-20 | Checkpoint committed | Pending |
| DP-033-CERT-AC-21 | Checkpoint pushed | Pending |
| DP-033-CERT-AC-22 | Hosted regression | Pending |
| DP-033-CERT-AC-23 | Pages deployment | Pending |
| DP-033-CERT-AC-24 | DP-03.4 readiness | Pending checkpoint and hosted verification |
