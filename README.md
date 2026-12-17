# SafariGuard Ultimate

SafariGuard is an iPhone app containing a Safari Web Extension. Its purpose is to cover media that may be unwanted while browsing Safari.

## Build and install

This repository follows the release workflow used by [RepUno](https://github.com/iUnrealCoding/RepUno): every push to `main` runs the iOS build, and the workflow publishes an unsigned IPA as both an Actions artifact and a GitHub Release.

1. Open **Actions → SafariGuard unsigned IPA**.
2. Download `SafariGuard-unsigned.ipa` from the latest successful run, or use the latest IPA release.
3. On Windows, install AltServer, connect the iPhone, and use AltStore to sideload the IPA.
4. Sign in with an Apple ID when AltStore asks. A free-account signature normally needs refreshing about every seven days.

An unsigned IPA is not directly installable. AltStore must sign it. Safari Web Extensions also need to be enabled in iOS Settings → Apps → Safari → Extensions after installation.

## Protection behavior

The first production milestone uses conservative fail-closed behavior. Strict mode covers media by default rather than pretending a broad adult-content model can reliably identify swimwear, underwear, or revealing clothing. Unsupported media is not treated as safe. This is intentionally safer than making up classifier accuracy. The Adult/clothing-aware mode is not exposed until a model passes the project's acceptance tests. See [the classifier feasibility review](docs/CLASSIFIER-RESEARCH.md) for why the available candidates are not safe to ship as-is.

The project does not upload page media, call cloud inference APIs, or include telemetry. Extension preferences are stored locally by Safari.

## Platform limits

The iOS app and Safari extension must be built on macOS with Xcode. Windows is for sideloading the resulting IPA, not compiling it. App Groups are deliberately not required by this initial build because free Apple ID provisioning does not support that entitlement.

## Repository map

- `ios/`: SwiftUI container app, Safari Web Extension handler, and XcodeGen project.
- `extension/`: Safari Web Extension manifest, scripts, popup, and options.
- `scripts/`: extension build and validation helpers.
- `tests/`: policy tests.
- `.github/workflows/ios-ipa.yml`: macOS build, unsigned IPA packaging, artifact upload, and release publishing.

## Development

```bash
npm ci
npm test
npm run build
```

See [BUILD-REPORT.md](BUILD-REPORT.md) for what has and has not been verified. A green CI build is not a substitute for testing the extension on a physical iPhone.
