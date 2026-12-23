# PS-INFRA-03 compliance & scope

| Organizer requirement | Implemented behavior | Verification |
|---|---|---|
| Pre-submission intelligent validation | Live server-side non-mutating preview, persisted validation and submission gate | V3 blank form API test |
| Missing fields | Required field and missing document checks, configurable rules | Engine/API tests |
| Inconsistent entries | Confirmed multi-document name and DOB comparison, interactive graph | Engine tests, UI render |
| Invalid document formats | Extension/content-signature checks, JSON/TXT parse validation | Upload tests and blank workflow |
| Likely data-entry errors | Date, mobile, numeric amount and transliteration-aware name heuristic | Engine tests, benchmark |
| Clear multilingual explanations | Eight local error/action language packs; optional Gemini for five additional languages | Locale test; cloud calls unverified |
| Suggest corrections without automatic record changes | Staged import/direct edits, candidate simulations, explicit review/confirm | Non-mutation and permission tests |
| Configurable rules for different services | Versioned pension/scholarship rules, toggles, simulation and publication | API integration |
| Audit trail | Persistent draft confirmations, validation runs, document events, submission and officer feedback | API integration |
| Reduce avoidable rejections | Fix and recheck; per-rule-version before/after; Rejection Replay | Synthetic fixtures only; real rejection impact not measured |
| Authority retains final decisions | Server-enforced roles; officer alone reviews or returns | API authorization tests |

Additional features: accessible UI controls and assisted mode, local read-aloud and consent-based browser dictation where supported, evidence graph, ambiguity-aware candidate comparison, per-case impact metrics, HMAC validation passport, audit and analytics, synthetic benchmark. Local fictional pilot only, not a real government service, identity verifier, policy eligibility engine or accessibility-certified production app.

## Final V4 additions
| Enhancement | Verification |
|---|---|
| Smart document quality | Bounded PNG pixel sharpness/contrast, PNG CRC, basic JPEG/PDF structure and image dimensions, extracted-field completeness and optional OCR confidence. Five synthetic quality/structure fixtures, unit tests. |
| Save and resume | Separate owner-only SQLite staged edits; explicit confirmed application record remains unchanged; stale base versions refused, stage restored across restart, pending staged edits block submission. |
| Duplicate advisory | Same citizen account + service + normalized matching name and DOB across confirmed records, nonblocking warning. No cross-account lookup exposed. |
| Resilience and QA | API tests and UI templates exercised; actual browser checklist supplied. |

## V5 integration model
The standalone workflow remains available. The separate simulated public-service form demonstrates a browser-assisted pre-submission validation layer. The extension is deliberately restricted to the local fictional simulator, not real government sites. Owner-only advisory preview does not write records; an explicit portal submission atomically saves only a validated application and produces the existing signed demo receipt. See EXTENSION_DEMO.md and V5 automated test additions.

## V6 additive master-prompt scope
| Feature | Implementation |
|---|---|
| Smart profile | Owner-scoped profile fields, source document IDs, actual extraction confidence when available, user confirmation, dates and stale-source detection |
| Smart Apply | Six configured sample services, explicit new-draft reuse, source snapshots, missing-field/evidence checks, existing submit/review workflow |
| Document vault | TXT/JSON + locally configured OCR/PDF, manual/filename category hint, content hash duplicate prevention, confirmation, metadata persistence/deletion |
| Address intelligence | Local structured component parser; aliases; PIN conflict; compare residence evidence and other confirmed documents with addresses for four new templates |
| Multilingual | Expanded shared offline label catalog (English/Telugu/Hindi main focus, common labels in eight), synchronized portal/extension; retains eight prior error-guidance packs and optional five Gemini locales |
| Assistant | Grounded question intents based on profile, configured service and validation; optional browser speech; earlier Gemini guidance retained |
| Notifications and privacy | User-owned audit-derived activity feed, consent history, profile export/delete, authenticated password change |
| Admin | Service descriptions and existing versioned rules with required fields/docs; fixed six templates, not arbitrary schema building |
| Security/deployment | Local demo, existing auth/RBAC; no TLS, at-rest encryption or email reset; production and government integration not claimed |
