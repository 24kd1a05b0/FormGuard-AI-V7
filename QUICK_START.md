# V6 quick start

For the new features and exact demonstration, see START_HERE_V6.md. The V5 instructions below still apply to the original workflows.

# FormGuard AI Integration v5 — Start here
## Run on Windows (no npm install needed)
1. Extract this ZIP into a new folder. Open the folder with package.json and server.js in VS Code.
2. Terminal > New Terminal.
3. Run node -v (Node 22.13 or newer required; your Node 24 works).
4. Run npm start.
5. Open http://localhost:3006 when the terminal prints the URL. Keep the terminal running. Ctrl+C stops it.
6. If port 3006 is occupied, run $env:PORT=3007 followed by npm start and open http://localhost:3007.
7. Alternative: double-click START_FORMGUARD.bat in the extracted folder.

The frontend and backend start together; SQLite is created automatically in data/. A fresh folder starts with a fresh fictional database. No API key needed for offline core validation. Never expose this local demo to the public internet or use actual sensitive data.

## New V5 portal extension
See EXTENSION_DEMO.md for exact Chrome load-unpacked installation, local portal URL and integrated demonstration. The new browser assistant is restricted to this fictional local simulator; genuine government integration is not implemented.

## 4-minute reliable demo (no OCR or cloud keys needed)
1. Click Citizen quick access. Open seeded scholarship application.
2. Unified workspace shows 59% checks passed, 7 warnings and 3 related review groups.
3. Switch Telugu or Hindi (also five more local languages for error guidance). Accessibility: large text, high contrast, one-question assisted mode. Read aloud if a corresponding local speech voice is installed.
4. Click Resolve without changing the form. Select a graph node. Choose Date of birth or Name review. Compare candidate impacts, preview, then confirm against fictional originals.
5. Or return to Application workspace and type Sai Kumar, 2005-06-15 and 0000000000. Live checks update before you save. Click Save & review, tick confirmation. Correction impact shows baseline vs saved result (59% → 100%).
6. Submit for demo review, explicitly confirm fictional data, verify and download signed passport.
7. Sign out. Officer quick access → open submitted application → request revision, category Missing field, Service reference, note "Fictional institution reference missing".
8. Admin → Rejection Replay → select candidate → simulate → confirm and publish illustrative rule. Citizen reopens returned case, enters reference DEMO-REF-001, saves and resubmits. Officer completes simulated review.
9. Benchmark Lab: explain synthetic name detection metrics including missed conflicts. Not measured government rejection reduction.

## Create and import an application from scratch
1. Citizen → New application → choose Scholarship or Pension → uncheck Load fictional demo data.
2. Fill the website form directly, OR Import form, selecting sample_documents/pension_application.json (for Pension) or scholarship_application.json.
3. Import extracts recognized fields into the unsaved form. Live preflight updates after typing/import. No official record changes.
4. Under Supporting documents, upload matching TXT files from sample_documents. Confirm each extracted name and DOB against its original. Invalid CSV produces a format error.
5. Optional image/PDF extraction requires Tesseract/Poppler. The server discards raw uploaded bytes; browser-local original previews exist only during the current session. If automatic extraction is unavailable, type values from the original manually.
6. Resolve warnings using local language explanations; compare original evidence and make corrections. Save & review explicitly confirms the draft. Submit when the server allows it.
7. The backend stores the new application, events, review state, configured rule version and signed receipt in SQLite.

## Language coverage
- Offline error explanations and suggested actions: English, Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi.
- Key citizen workflow controls and labels: English/Telugu/Hindi. Admin screens and some secondary text remain English.
- Gujarati, Odia, Punjabi, Urdu and Assamese: optional Gemini explanation via Resolve → Explain findings if an API key is configured. English fallback when cloud service is unavailable. No universal language support claim.
- Voice output uses an installed local voice. Dictation uses browser speech recognition where available and requests consent (browser service may need internet). Fictional text only.
- Prototype translations are not professionally reviewed.

## Troubleshooting
- ENOENT package.json: run dir and enter the folder containing package.json.
- EADDRINUSE: use the alternative PORT command above.
- No OCR or PDF tool: TXT/JSON and manual evidence work offline. See README.
- Voice unavailable: displayed text remains available.
- Wait for the autosave success message before refreshing, closing or signing out. Unconfirmed edits are stored separately and resume on reopening; any edits not yet autosaved remain in browser memory.
- Run npm test to rerun the verification suite. See TEST_RESULTS.md.

## Integration V5 enhancements — practical demo
- **Autosave:** type fictional edits, wait for "Unconfirmed edits autosaved", reload, reopen the application. Fields restore; confirmed validation records do not change until Save & review. Discard unconfirmed edits intentionally removes the staged values; Retry autosave attempts again after a temporary server/network interruption. Never close the browser if the status says autosave unavailable.
- **Document quality:** upload quality_blurred_identity.png, quality_low_resolution.png or quality_corrupted.png under supporting documents. The blur and small-resolution samples trigger advisory quality warnings, while the structurally damaged sample is rejected. Replace with scholarship_identity.txt to continue offline. The low-edge sharpness heuristic is supported for bounded common PNG encodings, not a certified blur or authenticity detector. JPEG gets structure/dimensions only and optional OCR.
- **Duplicate warning:** create a second fictional scholarship application with the same applicant name and DOB in the same signed-in account. After the first matching application has confirmed fields, live checks show a possible duplicate. A duplicate does not automatically block submission; compare the applications before proceeding. Separate citizen accounts are not searched or disclosed.
