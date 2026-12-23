# V7 physical-device acceptance checklist

Test the online HTTPS link on real iPhone Safari and Android Chrome before a judge demo. Also check desktop Chrome on localhost with the original extension. No real personal data.

- [ ] Open the link without installing; website sign-in and all three role buttons visible.
- [ ] If hosted, browser judge gate rejects wrong credentials; correct credentials open site.
- [ ] At widths around 360, 390 and 430 pixels, no global horizontal scrolling. Tables scroll inside their own container.
- [ ] Menu opens and closes. Every citizen module, officer queue and admin module can be reached; sign out visible in header.
- [ ] Language picker and Accessibility controls reachable. Telugu/Hindi new labels plus existing locale coverage (other new strings may fall back to English; no professional translation review).
- [ ] Inputs readable, no forced zoom, controls usable with touch; modal fits viewport and scrolling works.
- [ ] Document vault file picker can select fictional image from gallery/camera if offered by device, plus TXT/JSON/PDF where the device supports them. Confirm extracted values; no fake OCR.
- [ ] Portal: create scholarship sample, run Check this form; 59%/7/3; correct suggested name and DOB, fill fictional phone; re-run 100%; submit only after explicit consent; officer queue sees application.
- [ ] Portal: editing a checked field clears stale advice; no suggestion changes a record before explicit submission.
- [ ] PWA: Chrome install when offered; Safari Share > Add to Home Screen. Launch the icon; confirm URL and authentication. Install is optional.
- [ ] Go offline; neutral connection-needed fallback; reconnect. No cached citizen data or offline eligibility/validation claims.
- [ ] Desktop original extension: localhost 3006/3007, Check this form, manual correction, sync language, submit. No extension injection on HTTPS cloud URLs.
- [ ] Free host sleep/restart: explain loss of demo records. If using persistent disk, verify an application survives restart.

The supported photo formats are JPEG and PNG. HEIC/HEIF from newer iPhones is not a supported extraction format in V6/V7; select or export a JPEG/PNG if necessary. Camera/gallery choices are controlled by the browser and device.
