# FormGuard AI V6 — Unified Citizen Assistance Platform

## One-minute Windows setup
1. Extract this ZIP into a **new folder**, e.g. C:\FormGuard_AI_V6. Do not overwrite V5.
2. Stop V5 using Ctrl+C in its VS Code terminal if it is still running.
3. In VS Code choose File > Open Folder and select the folder **containing package.json** (not its parent). In the integrated PowerShell terminal run:
   ```powershell
   dir package.json
   node -v
   npm start
   ```
   Node 22.13+ with node:sqlite (Node 24 LTS recommended). No npm install, separate backend process, API key or online database required.
4. Open http://localhost:3006. Citizen, Officer and Administrator demo access buttons use the public local test credentials (password DemoPass123!). Use fictional information only.
5. If port 3006 is occupied, stop the older terminal or use:
   ```powershell
   $env:PORT=3007
   npm start
   ```
   Open http://localhost:3007. Use the same hostname and port for the workspace and sandbox.

## 5-minute winning demo — Smart Apply
- Sign in as Citizen. Click Smart Citizen Profile.
- Select **Load fictional demo data** and explicitly confirm. This only works when the profile and vault are empty. It creates a clearly fictional profile and six sample TXT evidence records processed by the existing extraction engine and marked confirmed only after the user's demo confirmation.
- Open Document vault. Show each document category, extracted fields and confirmation status. For actual extraction on stage, upload a separate sample TXT file (e.g. sample_documents/profile_identity.txt or profile_residence.txt after using a new registered account or empty vault).
- Open Smart Apply; choose Passport application or Income certificate. The preview uses confirmed profile values, document provenance and current rule configuration. It creates no application until you tick reuse consent and click Create draft and open validator.
- The fully prepared sample should have 100% of configured checks. Intentionally change the PIN in the address (530017 to 530018). Watch live validation identify a real mismatch, then correct against residence evidence and save. Name, DOB and other V5 checks remain.
- Choose Resolve, inspect the evidence graph and address component table. A score is configured-check completion, not eligibility or approval. Submit for simulated review, get the signed validation passport, then log in as Officer to review or return the application. Show Notifications in the Citizen account.
- Address intelligence page accepts two addresses directly; use House: 12-45, Street: Demo Colony, Town: Vizag, State: AP, PIN: 530017 vs House: 12-45, Street: Demo Colony, Town: Visakhapatnam, State: Andhra Pradesh, PIN: 530018. Aliases match conservatively; PIN mismatch is flagged.
- Switch to తెలుగు or हिन्दी on the top bar. UI labels, error explanations, reports and major prompts have expanded offline translations. Some dynamic/custom technical content remains English; names and documents are not translated. The main website keeps the existing eight offline explanation languages and five optional Gemini language choices. Core labels have translations for eight languages; the new and extended UI primarily targets English, Telugu, Hindi. No claim of complete native-speaker-reviewed localization.
- Application assistant: choose service and press a question chip (required docs, missing information, errors, steps, eligibility), or type a short question. This is a deterministic grounded service/profile assistant. Original optional Gemini explanation is still in Resolve and sends only generic error categories (configured key required); no fabricated official rules.

## Chrome extension — keep the existing integration
1. Keep the server running. In Chrome navigate to chrome://extensions.
2. Disable the old V5 extension to avoid confusion. Developer mode > Load unpacked.
3. Select **the V6 chrome-extension directory** (the one containing manifest.json). Do not select the parent project folder.
4. Open the FormGuard citizen dashboard and click **Public-service portal demo**, or open http://localhost:3006/portal.html (3007 if selected).
5. Choose an existing editable draft or New scholarship sample. Click the V6 extension toolbar icon, then Check this form.
6. The original scholarship demo should show 59%, with seven warnings in three groups. Review name (Sai Kumar), DOB (2005-06-15), and fill fictional phone 0000000000. Confirm suggestions individually. Recheck for 100%. Only the local demo form is supported.
7. Choose Telugu/Hindi inside the portal or extension; the portal and extension share the selected language while values stay unchanged. Confirm the portal's submission checkbox and submit. Officer queue receives the demo application.
8. For Smart Apply drafts: the portal lists drafts from all six services. No live government website access, automatic submission, DigiLocker or real approval.

## Data migration (optional)
For a fresh demo, do nothing; the V6 SQLite database is created automatically on first start. To retain V5 records, STOP both servers, back up the entire V5 data folder, copy it into the new V6 directory, and start V6. Existing schema/tables remain, new tables and sample policies are created additively. Never share a ZIP containing your data folder, secrets, or user records.

## Admin controls
Admin > Service templates: edit sample service descriptions; click Configure rules to access existing versioned Rule Studio. Toggle required field/document rules, simulate and publish rule versions, inspect Rejection Replay, audit and analytics. The six code-defined templates use the original application schema; arbitrary new field schemas or external API integration management are not implemented.

## Tests
```powershell
npm test
```
See TEST_RESULTS.md. Automated tests use temporary SQLite folders and do not modify your local project records. Tests cover real HTTP APIs, document processing (optional tools available), unit logic, template rendering and V5 regression. Real Chrome injection, mobile visuals, screen reader and installed voice support must be checked on the hackathon laptop. See BROWSER_QA.md.

## Optional real OCR/PDF tools
TXT/JSON extraction works without external executables. To extract from actual images or PDFs, install Tesseract and Poppler separately and set their paths in .env based on .env.example, then restart. Confirm capability indicators in Supporting evidence. The supported fallback is manual evidence entry and confirmation; no pretend OCR. Document classification is a filename hint, not trained semantic classification; quality checking detects supported image/PDF problems, not authenticity. Raw files are discarded; extracted metadata and confirmed fields are retained in SQLite.

## Security/production limits
Local fictional hackathon prototype, not production-ready for real citizen data. Hashing, HttpOnly/SameSite cookies, role/owner checks, file restrictions, audit, consent history and profile export/deletion are implemented. Database is not encrypted at rest; localhost uses HTTP. Public demo accounts cannot change passwords; newly registered accounts can change passwords with their current password (revokes prior sessions). Email recovery requires verified infrastructure and is clearly unavailable in demo mode. Profile deletion retains existing application snapshots/audit events deliberately. No government credentials or API access supplied; official integration requires consent, authorized API credentials, secure hosting, TLS, encryption, data retention and security review. No fabricated eligibility or approval.
