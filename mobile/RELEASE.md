# Release checklist — QuickPrompt Solutions (Capacitor)

One codebase: `www/` shell + mirrored static assets, wrapped by Capacitor
for iOS and Android. No `server.url`: the live site is never loaded as the
app UI. Deep links to `https://quickprompt.solutions/...` open the app and
map onto the hash router (`www/app.js`).

## Before anything

- [ ] TODO(owner): confirm `appId` `solutions.quickprompt.app`
      (`capacitor.config.ts`). It is permanent per store listing and is
      baked into both well-known association files.
- [ ] `npm install`, then `npm run mirror -- <site-assets-dir>`
      (local copy only; review `www/mirror-manifest.json` skips),
      then `npx cap sync`.
- [ ] `npm run check` (syntax), `npx cap doctor`.
- [ ] Generate native projects if absent: `npx cap add ios` /
      `npx cap add android`. Commit the projects; build outputs and
      signing material stay gitignored (`.gitignore`).
- [ ] Serve the well-known files per `well-known/README.md`
      (`application/json`, 200, no redirect) before testing deep links
      on a device.

## iOS — App Store

- [ ] Apple Developer Program membership: **$99/year**.
- [ ] Build machine: **Mac with Xcode** (current stable). No Mac, no
      iOS build/archive/upload.
- [ ] App ID registered with **Associated Domains** capability;
      entitlement `applinks:quickprompt.solutions` in the Xcode project.
- [ ] `TEAMID` replaced in the served apple-app-site-association file.
- [ ] Privacy: App Privacy labels in App Store Connect must match what
      the app actually collects (account data, user content, diagnostics,
      identifiers as applicable); privacy policy URL live.
- [ ] Age rating questionnaire completed honestly for user-generated
      content / community features; content moderation and reporting
      paths in place if the rating answers require them.
- [ ] Reviewer access: provide a **demo reviewer login** (working test
      account, no 2FA wall) in App Review notes if any feature sits
      behind sign-in. Guideline 4.2 (minimum functionality): the bundled
      shell must offer real native value (deep links, share, haptics,
      offline notice) — do not submit a bare webview of the site.
- [ ] TestFlight build tested on a real device: cold-start deep link,
      warm deep link, share sheet, offline notice, splash/status bar.
- [ ] Screenshots, description, support URL, export-compliance answers.

## Android — Google Play

- [ ] Play Console developer account: **$25 one-time**.
- [ ] Release keystore generated and kept **private** (backed up offline;
      never committed — `.gitignore` covers `*.keystore`/`*.jks`/
      `key.properties`). Losing it without Play App Signing enrollment
      means losing the ability to update the listing.
- [ ] Enroll in Play App Signing; put the Play app-signing SHA-256
      fingerprint (and upload-key fingerprint if needed) into the served
      `assetlinks.json`.
- [ ] Ship an **AAB** (Android App Bundle), not an APK, for production.
- [ ] **Data safety** form in Play Console matching actual collection/
      sharing; privacy policy URL live.
- [ ] New **personal** developer accounts: closed testing with at least
      **12 testers opted in for 14 continuous days** is required before
      production access can be requested. Plan the calendar accordingly;
      organization accounts are exempt.
- [ ] Target API level meets Play's current requirement at submission.
- [ ] Device test: verified App Links (no disambiguation dialog),
      hardware back button behavior, share sheet, offline notice.

## Both stores — account deletion (TODO, blocker)

- [ ] TODO: **in-app account deletion**. Apple (Guideline 5.1.1(v)) and
      Google Play (Data safety / account deletion policy) both require
      apps that support account creation to let users delete their
      account **inside the app** (Play additionally requires a web
      deletion-request URL). The Community surface currently lacks this,
      so it must be built before submission — a "email us to delete"
      flow alone will be rejected.
- [ ] Deletion must remove/queue removal of the account and associated
      user data, with any retention exceptions disclosed in the privacy
      policy and store forms.

## Per-release

- [ ] Bump version/build numbers (iOS `MARKETING_VERSION`/
      `CURRENT_PROJECT_VERSION`, Android `versionName`/`versionCode`).
- [ ] Re-run mirror + `npx cap sync`; confirm no secrets in `www/`
      (check the manifest and grep for key-shaped strings).
- [ ] Verify well-known files still return 200 `application/json`
      with no redirect after any site deploy.
- [ ] Smoke test both platforms before submitting for review.
