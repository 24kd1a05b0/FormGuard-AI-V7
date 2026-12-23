# Start FormGuard V7 without touching V6

## 1. Keep your previous version
- Extract this ZIP to a NEW folder, e.g. C:\FormGuard_AI_V7. Never overwrite the working V6 folder.
- VS Code > File > Open Folder > choose the V7 folder containing package.json.
- Node.js 24 recommended (22.13+ supported). No npm install required locally.
- If V6 already runs at localhost:3006, leave it running; start V7 on 3007 in a NEW PowerShell terminal:
  ```powershell
  $env:PORT="3007"
  npm start
  ```
- Open http://localhost:3007. If no other server is running, npm start alone uses 3006.
- V7 starts with its own separate SQLite database, no copying necessary. Demo buttons are available for citizen, officer and administrator. Fictional data only.

## 2. Demonstrate the mobile workflow (no extension needed)
1. Sign in as Citizen.
2. Open Public-service portal demo, or http://localhost:3007/portal.html.
3. Select New scholarship sample.
4. Tap Check this form. Expected: 59% of configured checks, 7 warnings grouped into 3 actions.
5. Review evidence. Confirm the suggested name Sai Kumar and DOB 2005-06-15, and fill fictional phone 0000000000 manually. Tap Check this form again. Expected: 100% of configured checks, not a prediction of official approval.
6. Tick explicit fictional consent and submit the demo application. View validation passport in FormGuard.
7. Sign out and choose Officer, open review queue and complete or return the application.
8. On a phone, use Menu to access all workspace modules. The existing language and accessibility settings remain available.

This browser-native portal checks the same rules as the existing Chrome extension. The extension is still optional for desktop and retains the original local allowlist (3006/3007, localhost/127.0.0.1 only).

## 3. Use on Android or iPhone
A phone cannot reach your computer using localhost. For online access, use the HTTPS deployment from CLOUD_DEPLOYMENT.md or a temporary tunnel forwarding to the V7 server. A tunnel must point to a fictional-only separate database and remain running; never share real personal data. For a password-protected stable HTTPS demo, follow CLOUD_DEPLOYMENT.md.

- Android Chrome: open the HTTPS link, sign in, tap Install app / Add to Home screen when available.
- iPhone Safari: open the link, tap Share > Add to Home Screen. The Install app button provides instructions.
- PWA installation depends on the browser, valid HTTPS (localhost for development), and operating system. It is not an App Store or Play Store native app.
- The full service requires a running server. The service worker caches only a neutral offline message, never the application records or API responses. No offline form processing.

## 4. Local tests
```powershell
npm test
```
The test runner uses temporary databases. See V7_TEST_RESULTS.md and MOBILE_QA.md. Physical iPhone/Android and actual hosted deployment require manual verification.

## 5. Upload to a new GitHub repository
Use a new repository such as FormGuard-AI-V7 (do not overwrite the existing hackathon repository). Upload all source files, including the Dockerfile and render.yaml. .gitignore excludes local databases and .env. Do not share credentials or actual documents. GitHub itself does not run the Node.js backend.

For the existing feature walkthrough, use START_HERE_V6.md, EXTENSION_DEMO.md and DEMO_SCRIPT.md. They describe unchanged functionality and prior results.
