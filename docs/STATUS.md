# Project status

SafariGuard Ultimate provides local adult-content protection for Safari on iPhone using fail-closed media covering plus an optional on-device NSFWJS classifier.

## Protection model (current — v1.1.0)

**Strict mode is the only mode.**

1. **Domain blocking** – A curated list of high-risk adult hosts is blocked by default. Users can add more domains.
2. **Fail-closed media covering** – Every recognized visual media element (images, videos, iframes, canvases, CSS backgrounds, etc.) is immediately covered with an opaque black overlay.
3. **Local NSFW classifier (NSFWJS MobileNetV2)** – After an image is covered, the extension attempts on-device classification:
   - **safe** (high Neutral / Drawing confidence, low explicit scores) → cover is removed
   - **block** (Porn / Hentai / high Sexy) → stays covered
   - **unknown** (error, timeout, CORS, ambiguous) → stays covered
4. **Local only** – Classification runs in the page context. Images are not uploaded to any server by SafariGuard.

## Implemented

- SwiftUI container app with setup and privacy guidance.
- Safari Web Extension (Manifest V3) with early document_start injection.
- Aggressive black covering of images, videos, picture elements, iframes, canvases, objects, embeds, SVGs, and CSS backgrounds.
- Open Shadow DOM traversal and MutationObserver-based rescanning.
- Curated adult domain blocklist + user-editable domain list.
- **NSFWJS MobileNetV2 integration** with queue, cache, timeouts, and fail-closed defaults.
- Local settings via Safari extension storage.
- Policy unit tests and static offline checks.
- GitHub Actions macOS workflow producing an unsigned IPA + Release.

## Important limitations (honest)

- **Not clothing-aware** – NSFWJS does not distinguish bikini/lingerie from ordinary clothing. It targets nudity and sexual content classes (Porn, Hentai, Sexy, Neutral, Drawing).
- **Cross-origin images** that cannot be drawn to a canvas stay covered (fail-closed).
- Videos, iframes, and CSS backgrounds are covered as whole elements; they are not frame-classified.
- Model weights may load from the NSFWJS default model source on first use unless fully vendored offline.
- The user can still disable the extension in iOS Settings → Safari → Extensions, or delete the app.
- Real iPhone installation still requires sideloading (AltStore) and enabling the extension.

## Latest IPA

[Download the latest unsigned IPA](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/latest/download/SafariGuard-unsigned.ipa)

Sign with AltStore (or equivalent) and enable the extension in Safari settings.
