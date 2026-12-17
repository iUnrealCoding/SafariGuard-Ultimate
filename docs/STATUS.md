# Project status

The repository contains a native iOS container app, Safari Web Extension target, local settings UI, domain blocklist, conservative media-cover policy, tests, and an automated macOS IPA workflow.

## Implemented

- SwiftUI container app and Safari Web Extension target.
- Safari Web Extension manifest v3 and bundled content scripts.
- Local settings using Safari's extension storage API.
- Strict default that covers detected media instead of classifying unknown images as safe.
- User-maintained domain blocklist with exact-host and subdomain matching.
- MutationObserver coverage for inserted and updated media.
- CSS background and pseudo-element background checks.
- Open shadow-root traversal and observer registration.
- Settings changes clear coverage recursively through open shadow roots.
- Unit tests for fail-closed behavior and malformed domain entries.
- GitHub Actions macOS workflow that archives the app, packages an unsigned IPA, validates the app and embedded extension executables, uploads an artifact, and publishes a GitHub Release.

## Not implemented / not verified

- A validated local image classifier.
- Classification of swimwear, lingerie, underwear, revealing outfits, or sexualized poses while allowing ordinary clothing.
- Video frame classification. Videos are covered entirely.
- Closed shadow roots, inaccessible cross-origin media, and all possible browser rendering paths.
- Physical iPhone installation, AltStore provisioning, and Safari extension activation test.
- Independent classifier accuracy, performance, and battery benchmarks.

The Adult mode is disabled in the UI until a separate classifier is integrated and validated. Strict mode is deliberately broad and covers detected media. This is a conservative filter, not the requested fine-grained clothing classifier.

## Build and release

A successful CI run produced unsigned IPA release **ipa-12**. The latest source changes after that release are still being rebuilt and must pass CI before replacing that artifact.

[Download the ipa-12 unsigned IPA](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/download/ipa-12/SafariGuard-unsigned.ipa)

The IPA is unsigned and must be signed by AltStore or another supported signing workflow. A successful CI archive does not prove installation or Safari activation on a physical iPhone.
