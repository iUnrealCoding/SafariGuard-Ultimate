# Build report

A successful macOS GitHub Actions build completed and published release `ipa-12`.

- JavaScript dependencies installed successfully.
- Policy tests and static offline checks passed in the successful build.
- Safari Web Extension scripts bundled successfully.
- XcodeGen generated the iOS project.
- Xcode archived the unsigned iOS app and embedded Safari extension.
- The IPA package was created and the original structural checker passed.
- GitHub Actions uploaded the IPA artifact and published a GitHub Release.

[Download the unsigned IPA release](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/download/ipa-12/SafariGuard-unsigned.ipa)

Subsequent source changes improve fail-closed policy tests, CSS pseudo-element background coverage, open shadow-root traversal, settings reset behavior, and executable-level IPA checks. Those newer changes are not considered release-verified until their own workflow run succeeds.

## Product limitations

- No validated clothing-aware classifier is integrated.
- The app does not distinguish bikinis, lingerie, underwear, revealing outfits, or sexualized poses from ordinary clothes.
- Strict mode covers detected media broadly. The Adult mode is disabled until a separate classifier is implemented.
- Videos are covered entirely, not frame-classified.
- Closed shadow roots and some inaccessible/cross-origin media remain outside guaranteed coverage.
- No physical iPhone, AltStore signing, or Safari activation test has been completed.

The IPA is unsigned. AltStore must sign it before installation. Do not interpret a successful archive as proof of physical-device compatibility.
