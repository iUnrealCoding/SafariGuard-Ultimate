# Project status

The repository now contains the native iOS container app, Safari Web Extension target, local extension settings UI, domain blocklist, conservative content-cover policy, unit tests, and an automated macOS IPA workflow.

## Implemented

- SwiftUI container app and Safari Web Extension target.
- Safari Web Extension manifest v3.
- Local settings using Safari's extension storage API.
- Strict default that covers detected media elements.
- User-maintained domain blocklist with exact-host and subdomain matching.
- Mutation observer for dynamically inserted and updated media.
- Offline source check and policy unit tests.
- GitHub Actions workflow modeled on RepUno: push/manual build, unsigned IPA artifact, IPA GitHub Release.

## Not implemented yet

- A validated local image classifier.
- Clothing categories such as bikinis, lingerie, underwear, and revealing outfits.
- Video frame classification. Videos are covered instead.
- Comprehensive detection of CSS backgrounds in external stylesheets, closed shadow roots, or inaccessible cross-origin content.
- Physical iPhone installation and Safari extension activation test.

Strict mode is intentionally broad: it covers detected media instead of claiming a model can distinguish prohibited clothing from ordinary clothing. Adult mode also covers unclassified images. No validated local image classifier is integrated, so the two modes currently share conservative media coverage.

## Build status

The GitHub Actions workflow has been added and its first run has been queued. No successful IPA build or release is claimed until GitHub reports a completed successful run and the artifact is present.
