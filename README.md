# FormGuard AI V7 — Mobile & Cloud Edition

**Start with [START_HERE_V7.md](START_HERE_V7.md).** V7 is a separate, additive upgrade from V6. It keeps the citizen, officer and admin workspaces, six service templates, validation and correction planner, document quality and extraction, localization, audit trail, benchmark and local desktop Chrome extension. It adds responsive navigation, an installable PWA shell and a browser-native validator on the fictional public-service portal for Android/iPhone. The hosted demo is opt-in, password-gated and fictional-only. See [CLOUD_DEPLOYMENT.md](CLOUD_DEPLOYMENT.md) for a stable HTTPS URL and storage limitations. [MOBILE_QA.md](MOBILE_QA.md) documents physical-device acceptance checks.

# FormGuard AI V6 — Unified Citizen Assistance Platform

**Start with START_HERE_V6.md.** V6 extends V5 in-place with a reusable profile, six sample services, document vault, address intelligence, Smart Apply, local guided assistant, notifications, privacy/consent controls and shared localization. All previous V5 features and the Chrome extension remain. The prior project documentation is retained below for reference.

# FormGuard AI Integration v5 — Complete Full-Stack Hackathon Prototype
**PS-INFRA-03 | Detect. Explain. Resolve.**
 
A runnable local prototype for a three-member team. All records, service rules, officer reviews and policy examples are fictional. Never upload real identity, financial, or sensitive government documents.

See QUICK_START.md for the final unified workspace, language coverage, accessibility settings and exact demo steps. See BROWSER_QA.md for live browser acceptance checks and TEST_RESULTS.md for measured automated results. V4 adds bounded document quality inspection, owner-only SQLite autosave/resume and nonblocking same-account duplicate warnings. V5 adds a distinct fictional portal and a Chrome Manifest V3 assistant limited to localhost/127.0.0.1 ports 3006/3007 at /portal.html. See EXTENSION_DEMO.md. See REQUIREMENTS_MATRIX.md for problem statement mapping.

## 1. Run in Windows / VS Code
1. Extract the ZIP into a new **FormGuard_AI_Integration_V5** folder. This ZIP has package.json and server.js at its root. Open that extracted folder in VS Code.
2. Install **Node.js 22.13 or newer (a recent LTS release)** from https://nodejs.org/. Check: `node -v`.
3. Open Terminal > New Terminal. Run:
   ```powershell
   npm start
   ```
   Alternatively, run `node server.js` or double-click `START_FORMGUARD.bat`.
4. Open http://localhost:3006 in Chrome. Keep the terminal open. Ctrl+C stops it.

No npm install, database server or API keys are required for the core application. SQLite is included with modern Node.js. The application automatically creates `data/formguard.sqlite` on first launch. Keep that folder if you want saved records after restarting. If the initial server is already running, stop it before starting again. If port 3006 is occupied, run `$env:PORT=3007; npm start` and open http://localhost:3007.

**If npm says ENOENT/package.json:** in VS Code terminal enter `dir`. You must see package.json. If you see another FormGuard_AI_Integration_V5 folder instead, run `cd FormGuard_AI_Integration_V5` first.

## 2. Demo accounts
Quick demo access buttons on the sign-in page use real server authentication. All three accounts use the password `DemoPass123!`. These intentionally shared credentials are for an isolated local demo.

| Role | Username | What it can do |
|---|---|---|
| Citizen | citizen | Create/edit drafts, confirm evidence and corrections, submit fictional applications |
| Officer | officer | View submitted cases, request revisions or complete simulated review |
| Admin | admin | Version rules, simulate candidate rules, review structured feedback, analytics and audit |

New citizen registration is also implemented. Officer/admin accounts are seed-only (no self-assigned elevated roles).

## 3. Winning 4-minute demo
1. Sign in as **Citizen** and open the preloaded scholarship application in the unified workspace. Click Resolve to inspect the interactive graph or type directly to see non-persistent live validation. It starts with 7 individual warnings across 3 review groups (name, date and mobile). Explain: the engine groups shared field/document dependencies instead of forcing seven separate corrections.
2. Open **Name review**. Compare the evidence nodes and preview the suggested fictional spelling Sai Kumar. Confirm the original evidence. See three warnings disappear. Review the date group and confirm 2005-06-15. Enter fictional mobile 0000000000. All configured demo checks now pass.
3. Click Submit for demo review and confirm fictional data. The signed validation passport appears. Click Verify signature, then download the JSON receipt. Altering its check count makes verification fail. Print/save PDF produces a human-readable report.
4. Sign out and sign in as **Officer**. Open the submitted case. Request revision with category **Missing field**, field **Service reference (optional until required)**, note "Institution reference is missing in this fictional demo." This intentionally models a policy gap: no baseline rule requires that field.
5. Sign in as **Administrator**. Open Rejection Replay. The structured feedback suggests a candidate required-field rule. Simulate it on the fictional service cohort, confirm publication and watch the policy version increment. New/returned drafts use current rules; earlier submitted receipts continue to verify. Then sign in as citizen and confirm the fictional reference DEMO-REF-001 to resolve the new rule. Resubmit and complete simulated officer review.
6. Open Benchmark Lab. It compares exact name matching with an improved transliteration-aware fuzzy matcher using 100 **distinct synthetic name pairs**. Explain both improved false-positive rates **and missed conflicts**. All potential variants are flagged for review, not accepted as identity matches.

**Alternative simple demo:** Use Rule Studio to create a sample numeric policy (income greater than 150000, severity review), preview on cohort, publish version, then evaluate a draft. Do not tell the citizen to reduce truthful income merely to pass; advise review.

## 4. Test actual document extraction
Built-in TXT and JSON extraction works without optional software. Files are processed server-side, and raw uploaded bytes are discarded. Extracted values and metadata are saved after user confirmation.
- In a blank scholarship application, import `sample_documents/scholarship_application.json` (suggested values are not persisted until Confirm details).
- Upload identity TXT or PNG, income TXT and education PDF. Confirm document values.
- Test invalid formats with `unsupported_format.csv`. A false PDF extension is also rejected by file-signature checking.
- A manual evidence entry path remains available if extraction fails. File signature validation is not malware scanning or authenticity verification.

**Optional actual OCR:** Install Tesseract OCR on your Windows system. Make `tesseract.exe` available on PATH, or create a local `.env` from `.env.example` with `TESSERACT_PATH=C:/Program Files/Tesseract-OCR/tesseract.exe` (adjust to your actual install path). Open a new terminal and restart. Verify with `tesseract --version`. The English OCR pack is the default. Other language packs require local installation and `OCR_LANG` configuration.

**Optional PDF extraction:** Install Poppler command-line tools for your OS, put pdftotext/pdftoppm on PATH or set the absolute executable paths in `.env`. Text PDFs: first five pages; scanned PDFs: OCR of the first page. The document UI shows available capabilities. The PDF/PNG fixtures were successfully processed using real local tools during development.

## 5. Optional Gemini integration
The default local validation and recommendation engine works without network access. Name compatibility is heuristic NLP (normalization, Telugu/Devanagari transliteration, initials, reordered tokens and edit similarity), not a trained identity verification model.
To enable optional cloud explanations, get your own Gemini API key from Google AI Studio. Copy .env.example to .env and set GEMINI_API_KEY, optionally GEMINI_MODEL to a model available in your account. Alternatively configure an environment variable in PowerShell before starting. The key stays on the backend. Only generic error codes/status/severity, never names, dates, raw text, filenames or document images, go to Gemini. Output is advisory; it cannot revise fields or change validation results. If unavailable, local translated guidance is returned. Live Gemini calls were not tested without credentials. See https://ai.google.dev/gemini-api/docs.

## 6. Architecture
- **Frontend**: dependency-free responsive HTML/CSS/JavaScript, preserving the previous prototype visual direction.
- **Backend**: Node HTTP REST API; server-generated validation results, simulated submission/role permissions.
- **Data**: persistent SQLite via Node's built-in node:sqlite. Database tables for users, sessions, applications, policies, audit events, structured officer feedback, receipts, settings.
- **Authentication**: scrypt hashed passwords; HttpOnly SameSite session cookies; hashed session tokens and expiration; server-side role enforcement.
- **Resolve engine**: findings grouped by field/document/rule dependencies. Preview recalculates an in-memory copy, while explicit confirmation writes to SQLite.
- **Evidence graph**: displays source values and relationship to a shared root group. OCR uncertainty requires confirmation.
- **Policy lifecycle**: immutable numbered rule-set versions, synthetic-cohort simulation, manual publication and feedback candidate handling.
- **Validation passport**: signed HMAC-SHA256 receipt stored with rule version, counts and keyed snapshot digest. Verified by the issuing server, not a public-key/offline credential, third-party attestation or government approval.
- **Benchmark**: 100 synthetic name pairs, deterministic exact-match baseline and improved matcher, confusion counts, precision, recall, accuracy, and full downloadable dataset. The name benchmark is not a population validation.

## 7. Files
- server.js — REST API, auth and role workflows.
- lib/store.js — SQLite, session and receipt code.
- lib/engine.js — rule evaluation, name similarity and grouping.
- lib/documents.js — signature checking, text/OCR/PDF extraction.
- lib/benchmark.js — reproducible name benchmark and synthetic policy cohort.
- public/ — interface, styles and browser JavaScript.
- sample_documents/ — fictional TXT, JSON, image, PDF, invalid CSV.
- tests/ — automated engine, API integration, extraction and template-render checks.
- DEMO_SCRIPT.md — team roles and presentation.
- TEST_RESULTS.md — measured test results and caveats.

Run tests: `npm test`. Run benchmark: `npm run benchmark`.
The tests create temporary isolated databases and verify server persistence across restarts.

## 8. Limitations and production requirements
This is a local hackathon prototype, not a deployable government system. It binds to loopback and uses intentionally known demo accounts; do not expose it to public networks. SQLite and audit events are not encrypted or independently tamper-proof; raw document values are still stored locally. The signed passport protects the receipt against edits relative to this server, not against database administrators. Production requires authentication provisioning, TLS, encryption, retention/deletion controls, hardened uploads and sandboxed OCR, role review, access auditing, professional threat modeling, verified official policies, multilingual usability validation and government authorization.

The name matcher can miss material differences and cannot establish identity. Root-cause groups are explainable shared-field grouping, not proven causal inference or globally optimal correction planning. The readiness score is checks passed/acknowledged divided by evaluated checks, not likelihood of approval. Acknowledged name variants and policy review flags require officers to examine them. No real government benefit application is submitted or decided here.

The frontend templates were exercised with mocked DOM plus actual validation response fixtures; full browser visual/interaction QA is limited in the development environment. Run the demo locally in your Windows browser before the hackathon. Confirm competition permits prebuilt AI-assisted code.
