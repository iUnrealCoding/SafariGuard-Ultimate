# SafariGuard Ultimate

Local Safari Web Extension + iOS container app that blocks adult visual content with fail-closed covering and an optional on-device NSFWJS classifier.

## What it does (v1.1.0)

- **Strict mode** – every recognized image, video, iframe, canvas, and CSS background starts black.
- **Adult domain blocklist** – known high-risk hosts are blocked by default; you can add more.
- **Local NSFWJS classifier** – after covering, images are classified on-device:
  - Safe (Neutral / Drawing) → revealed
  - Explicit (Porn / Hentai / high Sexy) or unknown → stay covered
- **Fail-closed** – errors, timeouts, and unreadable images stay covered.
- **No cloud uploads** of page images by SafariGuard.

## What it does not do

- It does **not** intelligently allow ordinary clothing while blocking only bikinis/lingerie.
- It cannot prevent the user from disabling the extension in iOS Settings or deleting the app.
- It is not a device-wide monitor or Screen Time replacement.

## Install (Windows → iPhone)

1. Download the latest unsigned IPA from [Releases](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/latest).
2. Use AltStore (or another supported sideloading tool) to sign and install on the iPhone.
3. Open **Settings → Safari → Extensions** and enable SafariGuard Ultimate.
4. Grant website access when prompted (required for the filter to run).

Free Apple ID signing typically expires after about seven days and must be refreshed.

## Architecture

- `ios/` – SwiftUI container app + Safari Web Extension handler
- `extension/` – content script, policy, classifier, styles, popup, options
- `.github/workflows/` – macOS IPA build + release

See `docs/STATUS.md` and `docs/CLASSIFIER-RESEARCH.md` for detailed limitations.

## Development

```bash
npm ci
npm test
npm run build
```

## Privacy

Classification runs locally in the extension context. SafariGuard does not upload page media for moderation. Model files may be fetched from the NSFWJS model host on first load unless fully vendored offline.
