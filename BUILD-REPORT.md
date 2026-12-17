# Build report

The latest source commit was successfully built by GitHub Actions and published as a GitHub Release. The IPA validation now checks both executables, the Safari extension point, manifest version, early all-frame injection, and required web resources.

- JavaScript dependencies installed successfully.
- Policy unit tests passed.
- Static offline, permissions, early-injection, and supported-mode checks passed.
- Safari Web Extension scripts bundled successfully.
- XcodeGen generated the iOS project.
- Xcode archived the unsigned iOS app and embedded Safari extension.
- The IPA package was created.
- The IPA validator confirmed the app executable, embedded extension executable, and Safari Web Extension point.
- GitHub Actions uploaded the IPA artifact and published the GitHub Release.

[Download the latest unsigned IPA](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/latest/download/SafariGuard-unsigned.ipa)

## Implemented in this source

- Fail-closed media policy routed through a tested helper.
- Immediate conservative coverage while local preferences load.
- Batched dynamic media scanning and open Shadow DOM traversal.
- Rescans for dynamic stylesheets, hover/focus states, and viewport changes.
- Detection of image inputs and additional CSS-generated image surfaces.
- CSS background and pseudo-element background checks.
- Local settings persistence with error handling.
- Simplified UI that exposes only the implemented Strict mode.
- Better iOS setup and privacy guidance. Privacy copy now clarifies that no AI image-pixel inference is active.
- Offline/source validation and policy tests.
- Classifier feasibility review documenting why available public models are not safe substitutes for the requested arbitrary-web-image classifier.

## Product limitations

- No validated clothing-aware classifier is integrated.
- The extension does not reliably distinguish bikinis, lingerie, underwear, revealing outfits, or sexualized poses from ordinary clothes.
- Strict mode broadly covers detected media and may hide harmless photos, diagrams, and graphics.
- Videos are covered, not frame-classified.
- Closed shadow roots, inaccessible cross-origin media, and some rendering paths remain outside guaranteed coverage.
- No physical iPhone, AltStore provisioning, or Safari activation test has been completed.

The IPA is unsigned. AltStore must sign it before installation. A successful CI archive and structural validation do not prove physical-device compatibility or classifier accuracy.
