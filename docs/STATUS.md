# Project status

The repository contains a native iOS container app, Safari Web Extension target, local settings UI, domain blocklist, conservative media-cover policy, tests, and an automated macOS IPA workflow.

## Implemented

- SwiftUI container app with setup, privacy, and honest capability guidance.
- Safari Web Extension manifest v3 and bundled content scripts.
- Local settings using Safari's extension storage API.
- Single supported Strict protection mode, with no misleading unimplemented mode selector.
- User-maintained domain blocklist with exact-host and subdomain matching.
- Batched MutationObserver coverage for inserted and updated media.
- Rescans after dynamic stylesheet changes, focus/hover states, and viewport resize.
- Detection of image inputs, CSS masks, border images, list-style images, and generated pseudo-element URLs.
- CSS background and pseudo-element background checks.
- Open shadow-root traversal and observer registration.
- Settings changes clear coverage recursively through open shadow roots.
- Policy unit tests for supported media kinds, disabled protection, and malformed domains.
- Static checks for offline source, local-only UI assets, early injection, and extension permissions.
- GitHub Actions macOS workflow that archives the app, packages an unsigned IPA, validates the app and embedded extension executables, uploads an artifact, and publishes a GitHub Release.

## Not implemented / not verified

- A validated clothing-aware classifier for bikinis, one-piece/two-piece swimwear, lingerie, underwear/thongs, revealing outfits, or sexualized poses.
- Selective filtering that reliably allows ordinary clothing and blocks only the requested categories.
- Video frame classification. Video elements are visually covered rather than analyzed frame-by-frame.
- Closed shadow roots, inaccessible cross-origin media, and every possible browser rendering path.
- Physical iPhone installation, AltStore provisioning, and Safari extension activation test. Apple's documentation states that physical-device testing of Safari Web Extensions requires Apple Developer Program membership; free-account AltStore signing is not a verified provisioning route.
- Independent classifier accuracy, performance, memory, and battery benchmarks.

Strict mode covers detected media broadly. It can hide ordinary photos, diagrams, and other harmless media. It is an intentionally conservative media cover, not the requested clothing-aware classifier. The classifier feasibility review documents why the current public model candidates are not suitable for direct integration.

## Latest verified IPA

The latest source commit was successfully built and published as a GitHub Release. The workflow passed policy tests, static offline checks, extension bundling, Xcode project generation, native archive, IPA packaging, embedded-extension resource validation, artifact upload, and release publishing.

[Download the latest unsigned IPA](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/latest/download/SafariGuard-unsigned.ipa)

The IPA is unsigned and must be signed by AltStore or another supported signing workflow. A successful archive does not prove installation or Safari activation on a physical iPhone.
