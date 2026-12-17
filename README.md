# SafariGuard Ultimate

SafariGuard is an iOS app with a Safari Web Extension designed to hide potentially explicit or unwanted media while browsing.

## Project goals

- Local-first processing. No cloud inference, telemetry, or media uploads.
- Strict mode is fail-closed: media that cannot be safely evaluated remains covered.
- Standard Adult mode blocks explicit nudity and pornography while allowing more non-explicit content.
- User-managed domain blocklist and local preferences.
- Safari-only filtering through Apple's Safari Web Extension APIs.

## Current implementation status

This repository is being developed. The current source includes the SwiftUI companion app, Safari Web Extension, local settings bridge, content filtering logic, policy tests, and a macOS build workflow.

**Important limitations:** Strict mode currently hides image content rather than claiming to identify every prohibited clothing category. The integrated NSFW model is a broad adult-content classifier and is not a bikini, lingerie, or clothing classifier. Video is hidden rather than frame-classified. The project has not yet been verified in Xcode on a physical iPhone, and no installable signed IPA is published.

See [BUILD-REPORT.md](BUILD-REPORT.md), [LIMITATIONS.md](docs/LIMITATIONS.md), and [TESTING.md](docs/TESTING.md) for the exact validation state.

## Build

The iOS app and Safari extension require macOS with Xcode. The GitHub Actions workflow is intended to run the test suite, bundle the extension's local inference runtime, generate the Xcode project, and package an unsigned IPA artifact.

An unsigned IPA is not directly installable. AltStore must sign it with a provisioning profile compatible with both the app and its Safari extension. The configured App Group entitlement must also be supported by that profile.

## Windows + AltStore

Windows can be used to install AltServer and sideload a compatible IPA, but it cannot compile the native iOS project. Build artifacts must first be produced by the macOS GitHub Actions runner.

## Privacy

The intended design performs inference locally and does not upload page media. Review [NETWORK-AUDIT.md](docs/NETWORK-AUDIT.md) for the current source-level network audit. That audit is not a substitute for runtime packet capture.

## License

Model and dependency licenses are documented in [MODEL-LICENSES.md](docs/MODEL-LICENSES.md). Review those terms before redistribution.
