# Browser acceptance checklist — run on your hackathon laptop
Start with npm start at http://localhost:3006. Use fictional data only. Automated API and template tests are separate from this manual browser test.

| Test | Expected result |
|---|---|
| Seeded citizen application | 59% readiness, 7 warnings, 3 correction groups |
| Edit name/date/phone | Live checks update without confirmation; Save & review persists only after checkbox |
| Reload after autosave success | Open same application and staged values restore with status message |
| Temporary network/server interruption | Edits remain in open browser memory, error status appears; restart server with same data folder, reconnect then Retry autosave; verify restored value |
| Discard staged edits | Confirmed form data returns, documents preserved |
| Invalid CSV | Rejected format, replacement required |
| quality_corrupted.png | Damage warning and confirmation unavailable |
| quality_blurred_identity.png | Possible blur advisory; replace with readable file |
| quality_low_resolution.png | Low resolution advisory |
| quality_incomplete.txt | Missing extracted value warning; inspect and enter verified fictional values |
| Conflicting documents | No automatic consensus when confirmed values disagree; candidate preview explains impact |
| Duplicate same account and service | Confirmed matching name/DOB in another application triggers nonblocking advisory |
| Different citizen account/service | No duplicate warning from the other citizen/service |
| Telugu/Hindi and other offline guidance | Error solutions update; some navigation remains English |
| Accessibility controls | Large text, high contrast, assisted one-question mode, keyboard focus visible |
| Mobile/tablet | In browser developer tools select 390px and 768px widths; no horizontal page overflow; form/actions usable |
| Read aloud/dictation | Works only if appropriate OS/browser local speech voice and recognition are available; display text fallback |
| Officer review | Citizen submits; officer cannot modify citizen record, may return issue; admin simulation and rule publication; citizen resubmits |
| Receipt verification | Genuine receipt verifies; intentionally modified JSON receipt fails |
| Restart | Submitted application, autosaved drafts, audit and rule versions persist |

## Rehearsal order (3 people)
1. Citizen shows direct form entry, accessible language guidance, evidence graph, 59% to 100%, and signed receipt.
2. Officer returns a fictional application and admin demonstrates Rejection Replay.
3. Third member shows benchmark, test results, configurable rules, and explains limitations honestly.

## V6 laptop QA checklist
- Load index from extracted V6; click each new sidebar item.
- Switch English → Telugu → Hindi → English on dashboard, profile, application, report, and sandbox. Verify values and IDs remain unchanged. Some dynamic technical text/custom labels can remain English.
- Load a fictional profile into an empty vault; verify duplicate load is refused. Upload a TXT document separately, edit/confirm it, ensure raw files are not retained.
- In Smart Apply select each of six services; preview and cancel; no new record should exist until consent. Create a draft and verify profile source details. Edit the PIN in passport, revalidate, fix, submit. Review as Officer. Check Notifications and consent history.
- In Chrome load V6 unpacked extension; test language from both portal and extension. Test correct-value confirmation declined and accepted; verify only intended form input changes. Explicit submission required.
- Resize smartphone viewport, use keyboard navigation and browser zoom, check installed local voices. Browser automation not available in build environment.
