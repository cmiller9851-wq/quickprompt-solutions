# Deep-link association files (templates)

Replace the placeholders, then serve the results from the site origin.
Do not deploy the `.template` files as-is.

| Template | Serve at | Placeholder to replace |
| --- | --- | --- |
| `apple-app-site-association.template` | `https://quickprompt.solutions/.well-known/apple-app-site-association` | `TEAMID` — Apple Developer Team ID |
| `assetlinks.json.template` | `https://quickprompt.solutions/.well-known/assetlinks.json` | `REPLACE_WITH_RELEASE_SHA256_FINGERPRINT` — SHA-256 fingerprint of the Android release signing certificate (colon-separated hex) |

Serving requirements (both files):

- `Content-Type: application/json`
- HTTP 200 directly — **no redirect** (no http→https or www hop on these paths)
- No authentication, no cookies required
- Valid JSON, no comments

Notes:

- Android: if Play App Signing is used, the fingerprint must be the
  Play-managed app signing certificate fingerprint from Play Console,
  not only the local upload key. Add both fingerprints to the array if
  sideloaded/internal builds must also verify.
- iOS: the app also needs the Associated Domains entitlement
  (`applinks:quickprompt.solutions`) — see `../RELEASE.md`.
- In-app handling: `www/app.js` maps `https://quickprompt.solutions/<path>`
  onto the hash router (`#/<path>`) via `App.addListener('appUrlOpen')`.
