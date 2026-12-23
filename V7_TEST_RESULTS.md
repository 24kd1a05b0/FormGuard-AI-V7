# V7 verification

Node.js 24.24.0, Linux workspace. V7 is a separate copy of the V6 archive.

- Full original regression suite and five initial V7 tests: 30/30 passed.
- All six V7 tests, including the additional browser-native checker DOM harness: 6/6 passed.
- Thus 31 distinct tests were verified in source. See console output of npm test for your environment.
- Public binding without a strong gate secret fails closed; authorized cloud requests return Secure and HttpOnly session cookies. Pages, APIs and install assets are gated.
- Manifest icons return PNGs with correct dimensions. Mobile menu and install markup render while retaining role controls. No API responses are cached by the worker.
- Native portal: scholarship demo 59%, seven warnings, three groups; corrected preview 100%; preview does not alter confirmed values; nonconfirmed submit rejected; explicit submit produces receipt. The DOM harness executes the actual native checker, renders real rule groups, stages a suggested value after explicit confirmation and rejects late stale results after a field edit.
- Original V6 source files were compared byte-for-byte with its original ZIP and were unchanged.

Real browser, iOS/Android touch layout, PWA install prompt, camera/gallery permissions, and cloud deployment still require manual QA. Chromium launcher was present but its browser executable was missing in this workspace. Docker image build and Render service provisioning were not executed. No live HTTPS URL has been created here. Free hosting is ephemeral; see CLOUD_DEPLOYMENT.md.
