# V6 extension update

Disable the existing V5 installation and load the new V6 chrome-extension folder. The allowlist, explicit confirmation and no-automatic-submit behavior are unchanged. Language preference synchronizes between the main site, portal and extension for eight supported portal locales. Existing V5 workflow follows.

# FormGuard AI V5 — simulated public-service portal integration

## Start the local backend
1. Extract the ZIP into a new folder, open it in VS Code, and run npm start in the folder containing package.json.
2. Open http://localhost:3006 in Chrome and enter the Citizen demo workspace. Keep it running.
3. The Citizen home has a "Public-service portal demo" link. You can also open http://localhost:3006/portal.html directly in the same Chrome profile.
4. Choose an existing draft or create a new fictional scholarship or pension sample. The portal shows a separate application form, document evidence status, and explicit submission control. Manage evidence via the FormGuard link.

If port 3006 is occupied, run $env:PORT=3007 then npm start, and use http://localhost:3007/portal.html. The extension supports both listed ports and loopback hosts only. Use the same hostname (localhost or 127.0.0.1) for both pages so your local session is shared.

## Load the Chrome extension (developer mode)
1. In Chrome, enter chrome://extensions in the address bar.
2. Turn on Developer mode.
3. Click Load unpacked.
4. Select the chrome-extension folder inside the extracted project (the folder containing manifest.json).
5. From the puzzle icon, pin **FormGuard AI — Portal Assistant** if desired.
6. Return to the local portal, select a draft, click the extension toolbar icon, and click **Check this form**.

Official Chrome installation tutorial: https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world
Permission model: https://developer.chrome.com/docs/extensions/develop/concepts/activeTab

## Demo sequence
- Create a new scholarship sample. Initial expected readiness is 59%, seven warnings grouped into three actions.
- Open the extension. It reads only six mapped fields from this local simulator and calls the existing server-side draft-preview endpoint. It shows warnings, group count, guidance and available suggested values.
- Change language to Telugu/Hindi or another available local explanation language.
- Confirm use of a suggested name and date value if the verified fictional evidence supports it. Type fictional mobile 0000000000. The example expected values are Sai Kumar and 2005-06-15. The preview should reach 100%.
- The portal fields have changed only in the browser. Open FormGuard separately to verify confirmed data is unchanged until explicit submission.
- Tick the portal's confirmation checkbox and press Submit application. The server performs final validation on the supplied fields and existing confirmed documents; on blocking errors, nothing is written. On success it stores the application and receipt in a single transaction.
- Sign out in FormGuard and sign in as Officer. The case is visible in the same review queue. Return it and run Rejection Replay as in V4 if time permits.

## What this demonstrates (and what it does not)
- A browser-extension-assisted form validation adapter, not a replica of an actual government website.
- The simulator is a distinct interface served by the same local server; a genuine third-party integration would require authorized site access, service-specific field mapping, policy mapping, secure session/API architecture and privacy review.
- There is no blanket host access, background script, automatic submission or data transmission to an external server. The local preview is non-mutating; manual confirmation is required to apply a suggestion in the simulator.
- If there is a pending staged draft in FormGuard, the portal blocks submission until it is confirmed/discarded there. Portal edits are temporary; V4 autosave/resume is available in the main FormGuard workspace.
- The extension offers offline explanation text in eight languages and local speech synthesis where supported; it is not a verified accessibility-certified product.
- The same-origin demo is intentional; it does not prove compatibility with private real-government portals.
- Real Chrome extension install/injection was not verified here because Chromium's executable is unavailable. Rehearse on your actual laptop. Follow the manual QA below.

## Manual extension acceptance checklist
- Install the unpacked extension without manifest errors.
- Open the main FormGuard page or any unrelated site; the extension should say unsupported and not inject.
- Open the simulated portal with an editable draft. Click Check this form. The assistant should appear.
- Change a field: the assistant should rerun after a short pause, without saving.
- Switch explanation language. Output should update.
- Decline a suggested value confirmation: form is unchanged. Accept after verifying original: only the mapped input changes.
- Close assistant: overlay disappears. Reopen: one panel only.
- Try submitting the invalid demo: blocked; confirmed application unchanged.
- Correct fields, confirm, submit: receipt issued and application appears in officer queue.
- Open a returned draft after admin policy update: latest configured rules should be evaluated.
