# V5 integration verification results

## Executed automated suite
Node v24.24.0. npm test: **19 tests passed, 0 failures**.

- Existing end-to-end API integration: auth, permissions, correction confirmation, uploads, signed receipt tamper rejection, officer return, structured feedback → policy candidate, rule update, resubmission, completed review, persistence across restart.
- Engine: two services, 7 warnings grouped into 3 actions; verified corrections reach 100% of configured checks.
- Name matching, real calendar date checks, policy flags, localized guidance, TXT/JSON and invalid signature tests.
- Optional OCR and PDF tests conditionally exercise local tools when available. User's Windows setup determines OCR/PDF availability.
- Benchmark: 100 distinct synthetic name pairs; metrics include missed conflicts.
- Frontend template VM render: unified workspace and citizen, officer and admin screens.
- V3 locale test: eight offline languages; conflicting confirmed evidence offers multiple candidates and does not preselect consensus.
- V3 fresh blank pension API: import remains uncommitted, live preview does not mutate stored fields, Tamil guidance, invalid CSV, refusal of incomplete submission, supporting TXT upload/confirmation, baseline 7 warnings, evidence candidate impact, corrected 100% preview, persistence after confirmation, submission and receipt verification, locked draft rejection.

## Browser QA limitation
Headless Chromium launcher existed but actual executable was missing (/usr/lib/chromium/chromium), so real browser automation could not start. New workflow tested through actual HTTP/SQLite backend and template rendering, not a visually inspected interactive browser run. Rehearse QUICK_START.md locally in Chrome/Edge on the hackathon laptop. Voice recognition and local voice availability were not tested; Gemini live integration was not tested without credentials. Native-language translations are not professionally reviewed. Screen reader/WCAG certification is not claimed.

## Synthetic name benchmark
| Metric | Exact matching | Improved name matcher |
|---|---:|---:|
| Correct conflict detections | 20 | 14 |
| False conflict flags | 60 | 2 |
| Correct non-conflict classifications | 20 | 78 |
| Missed conflict flags | 0 | 6 |
| Accuracy | 40% | 92% |
| Precision | 25% | 87.5% |
| Recall | 100% | 70% |

Synthetic-pair results only. Lower false flags trade off against missed conflicts. No real approval or rejection-rate claim.

## Final V4 test additions
- Known truncated PNG and PDF are rejected; small blank PNG is flagged.
- Low-edge sharpness gradient triggers possible blur, sharp synthetic pattern does not; damaged PNG checksum is identified.
- Missing extracted DOB produces incomplete evidence warning, without inventing a value.
- SQLite autosave persists across process restart; owner-only access, confirmed fields unaffected, stale version refusal and discard.
- Duplicate warning confined to the same account/service and matching normalized name plus date of birth; no automatic rejection. Outstanding staged edits prevent submission; locked forms reject autosave.
- UI template test checks restored staged data, quality display, duplicate warning and discard action with mocked DOM.

Actual real browser interaction, mobile layout, installed voice support and screen reader operation still require laptop rehearsal. Browser recovery behavior was tested at API and template level; the actual network drop and reconnect interaction is included in BROWSER_QA.md.

## V5 integration test additions
- Manifest permissions and strict local URL allowlist: rejects real or unrelated websites; no broad host permissions, no background scanner.
- Mapped adapter: reads exactly six named fields; requires confirmation before applying a value; refuses unknown fields or stale form state.
- Actual HTTP and SQLite portal-submission integration: verifies served portal, nonmutating multilingual preview, explicit confirmation, stale version and staged-edit rejection, blocking error refusal, citizen/role checks, atomic successful submission, signed receipt and officer queue visibility.

The Chrome installation, actual injection UI, and speech interaction have not been run in a browser because no working Chromium binary is available in this environment. EXTENSION_DEMO.md contains a manual rehearsal checklist. Test count includes the 16 earlier backend/unit/template tests, not 19 separate browser test executions.

## V6 final verification (2026-12-22)
Executed npm test on a **fresh extraction of the V6 ZIP**, using Node v24.24.0. **25 tests passed, 0 failures.** All 19 earlier V5 regression cases passed; the old two-service engine test retains its exact original assertions for scholarship/pension, and new tests cover four added services independently.

New six test cases:
1. Address parser, labels, aliases, PIN conflict and missing components.
2. Four new service templates, address correction, 100% configured checks after resolution, missing evidence refusal.
3. Shared offline language catalog and preservation of input values.
4. Address text extraction and conservative filename-based document category hints.
5. Real HTTP and SQLite flow: profile creation, source evidence confirmation, identical upload rejection, no silent draft creation, consent/stale version checks, complete Smart Apply passport submission, receipt, officer review, notifications, template admin authorization, profile deletion and stale-source detection, retained existing snapshots, six-service seed fixture, registration and password change with old-password refusal.
6. Frontend template VM renders the new citizen screens in Telugu and old/new dashboard/module navigation in English; admin template catalogue renders.

Browser limitation remains: the Chromium launcher does not have an installed browser binary in this environment. Actual extension installation/panel injection, visual/mobile layout and speech require manual rehearsal on the user's machine. The translation catalog is expanded and tested at template level, not professionally reviewed for complete linguistic coverage. OCR/PDF fixture tests exercised available local tools; the user's Windows installation may differ.
