# SafariGuard Ultimate

Local Safari Web Extension + iOS container app that applies the strongest practical blockage of adult visual content currently possible without a clothing-aware classifier.

## What it does

- **Strict mode only** – every recognized image, video, iframe, canvas, and CSS background starts black.
- **Adult domain blocklist** – known high-risk hosts are blocked by default; you can add more.
- **Fail-closed** – media is never treated as safe by default.
- **Fully local** – no cloud AI, no image uploads, no accounts, no telemetry.

## What it does not do

- It does **not** intelligently allow ordinary clothing while blocking only bikinis/lingerie. No validated on-device model for that policy is integrated.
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
- `extension/` – content script, policy, styles, popup, options
- `.github/workflows/` – macOS IPA build + release

See `docs/STATUS.md` and `docs/CLASSIFIER-RESEARCH.md` for detailed limitations.

## Development

```bash
npm ci
npm test
npm run build
```

## Privacy

No page media, URLs, or classification results leave the device. The extension only uses Safari’s local storage for settings.
