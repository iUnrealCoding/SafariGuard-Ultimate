# SafariGuard Ultimate

SafariGuard is an iPhone app containing a Safari Web Extension. Its purpose is to cover media that may be unwanted while browsing Safari.

## Build and install

This repository follows the release workflow used by [RepUno](https://github.com/iUnrealCoding/RepUno): every push to `main` runs the iOS build, and the workflow publishes an unsigned IPA as both an Actions artifact and a GitHub Release.

1. Open **Actions → SafariGuard unsigned IPA**.
2. Download `SafariGuard-unsigned.ipa` from the latest successful run, or use the latest IPA release.
3. On Windows, install AltServer, connect the iPhone, and use AltStore to sideload the IPA.
4. Sign in with an Apple ID when AltStore asks. Free Apple ID signatures commonly need refreshing after seven days.

An unsigned IPA is not directly installable. It must be signed with a compatible provisioning profile. **Important:** Apple's current Safari Web Extension documentation says on-device testing requires Apple Developer Program membership. A free-account AltStore signature is therefore not a verified way to activate this iOS Safari extension. Use a compatible developer provisioning profile and do not assume that successfully installing the container app means SafariGuard is active.

After installation, enable SafariGuard in iOS Settings → Apps → Safari → Extensions. In Safari's More menu, select SafariGuard and grant access to all websites or to each site you want protected.

## Protection behavior

The current build uses conservative fail-closed behavior. Strict mode covers detected media broadly rather than pretending a generic adult-content model can reliably identify swimwear, underwear, or revealing clothing. It can hide ordinary photographs, graphics, and diagrams. The Adult/clothing-aware mode is not exposed until a model passes the project's acceptance tests. See [the classifier feasibility review](docs/CLASSIFIER-RESEARCH.md) for why available candidates are not safe to ship as-is.

The extension inspects page structure locally to locate supported media elements and apply cover styling. It does not analyze image pixels with an AI classifier, upload page media, call cloud inference APIs, or include telemetry. Extension preferences are stored locally by Safari.

## Platform limits

The iOS app and Safari extension must be built on macOS with Xcode. Windows is for sideloading the resulting IPA, not compiling it. App Groups are deliberately not required by this initial build.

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

See [BUILD-REPORT.md](BUILD-REPORT.md) and [the physical-device test plan](docs/DEVICE-TEST-PLAN.md) for what has and has not been verified. A green CI build is not a substitute for testing the extension on a physical iPhone.
