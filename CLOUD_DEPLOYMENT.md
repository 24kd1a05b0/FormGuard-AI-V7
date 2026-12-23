# Stable HTTPS judge-demo deployment (Render)

This is a fictional-data prototype, not production infrastructure. All three demo roles use shared publicly known prototype credentials inside the site. V7 therefore refuses non-loopback binding without a separate judge password. No actual public-service integration, real identity/financial documents, or citizen records. Keep the judge password private; it is NOT the inner demo password.

## Option A — Render web service
1. Upload the V7 project to a new GitHub repository, preserving V6.
2. Open https://dashboard.render.com/ and connect GitHub.
3. New > Web Service > connect the V7 repository. Choose main branch.
4. Choose **Docker** runtime (root Dockerfile), Free instance for a temporary review.
5. Set environment variable FORMGUARD_DEMO_PASSWORD to a unique random password at least 16 characters long. Prefer 24+ random characters. Never commit it, put it in .env.example, or send it in a public link. FORMGUARD_HOST must be 0.0.0.0 (already set in the Dockerfile). Render sets PORT; the Dockerfile fallback is 10000.
6. Leave the HTTP health-check path blank (default TCP check), because all HTTP endpoints require judge authentication. Create Web Service and wait for logs to report successful startup.
7. Render generates an HTTPS URL. Visit that URL. Browser's access prompt: username judge, password your secret. Then choose the normal Citizen/Officer/Administrator demo account inside FormGuard.
8. Test the website on a phone and a second browser. Share URL and gate password separately and privately with judges. If the review system cannot accept credentials, provide the URL and ask the organizer how to securely supply demo access.

Docker installs Tesseract and Poppler at build time for real supported OCR/PDF extraction. The image build was not run against the real Render service here. The app detects tool capabilities; TXT/JSON and manual confirmed evidence always work without them.

## Option B — Render Blueprint
New > Blueprint > select this repo. render.yaml specifies Docker and the free plan and requests the secret. Enter FORMGUARD_DEMO_PASSWORD at the prompt. If Blueprint is unavailable, use Option A.

## Native Node fallback (only if Docker build fails)
- Runtime: Node
- Build: npm install
- Start: npm start
- NODE_VERSION: 24
- FORMGUARD_HOST: 0.0.0.0
- FORMGUARD_DEMO_PASSWORD: random secret (16+ characters)
- The system capability indicators show if OCR tools are missing. Do not claim OCR from actual images without available Tesseract/Poppler.

## SQLite persistence
Render Free provides a stable web address, but the local filesystem is ephemeral. It can erase SQLite data on idle spin-down, restart or redeployment. Receipts may also become unverifiable after the signing key/database is reset. Do not promise permanent records on this plan. For a durable demo, choose a paid web service with a persistent disk mounted at /var/data and set FORMGUARD_DATA_DIR=/var/data/formguard; verify the running app can create/write this directory and test restart recovery. A managed relational database migration is not included.

## Safety and limits
- Host binding remains 127.0.0.1 by default; existing local extension continues unchanged.
- Cloud mode requires the judge access gate for every page, API and static asset. Session cookie Secure in cloud mode. Use HTTPS termination from the hosting provider. The gate is one shared secret, not a production identity/access-management system. Share with trusted evaluators only. Do not collect sensitive data. Database is unencrypted at rest in this prototype; production requires security review, authorization and durable storage.
- The mobile website's native checker replaces the need for Chrome extension on the fictional portal. The original extension will not work on a cloud URL or in ordinary mobile Safari/Chrome.
- Browser install availability can depend on basic authentication and browser policies; use Add to Home Screen if native install prompt is unavailable. The website is usable without installing.
- The hosted demo cannot be published from this ZIP alone: you must create/authorize the hosting service and verify its live URL.
- No application/evidence/API contents are cached by the PWA service worker.

Official deployment references:
https://render.com/docs/web-services
https://render.com/docs/free
https://render.com/docs/node-version
https://render.com/docs/disks
https://render.com/docs/docker
