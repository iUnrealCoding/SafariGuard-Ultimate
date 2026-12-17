# Project status

SafariGuard Ultimate provides the strongest practical local adult-content blockage currently achievable without a validated clothing-aware classifier.

## Protection model (current)

**Strict mode is the only mode.**

1. **Domain blocking** – A curated list of high-risk adult hosts is blocked by default. Users can add more domains.
2. **Fail-closed media covering** – Every recognized visual media element (images, videos, iframes, canvases, CSS backgrounds, etc.) is immediately covered with an opaque black overlay.
3. **No selective reveal** – There is no clothing or nudity classifier. Media is never treated as safe by default.
4. **Local only** – No cloud AI, no image uploads, no telemetry.

This design prioritizes minimizing exposure to pornographic, nude, and sexually suggestive visual content over preserving normal images.

## Implemented

- SwiftUI container app with setup and privacy guidance.
- Safari Web Extension (Manifest V3) with early document_start injection.
- Aggressive black covering of images, videos, picture elements, iframes, canvases, objects, embeds, SVGs, and CSS backgrounds.
- Open Shadow DOM traversal and MutationObserver-based rescanning.
- Curated adult domain blocklist + user-editable domain list.
- Local settings via Safari extension storage.
- Policy unit tests and static offline checks.
- GitHub Actions macOS workflow producing an unsigned IPA + Release.

## Important limitations (honest)

- **No clothing-aware AI** – Bikinis, lingerie, and ordinary clothing cannot be distinguished. Strict mode covers media broadly and will hide many harmless photos.
- **No pixel-level nudity classifier is active** in the current shipping extension. Protection is domain + media-cover based.
- Videos are covered as whole elements; individual frames are not classified.
- Closed shadow roots and some cross-origin / inaccessible media cannot be inspected.
- The user (or anyone with the device passcode) can still disable the extension in iOS Settings → Safari → Extensions, or delete the app. A normal app cannot make itself undeletable.
- Real iPhone installation and Safari activation still require the user to sideload and enable the extension.

## Latest IPA

[Download the latest unsigned IPA](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/latest/download/SafariGuard-unsigned.ipa)

Sign with AltStore (or equivalent) and enable the extension in Safari settings.
