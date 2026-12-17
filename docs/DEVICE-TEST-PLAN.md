# Physical-device acceptance test plan

This document is a test procedure, not a claim that the tests have been run. CI currently checks JavaScript policy, offline-source rules, extension bundling, native archiving, and IPA structure. A physical iPhone and Safari website permission grant are required for the checks below.

## Before testing

- Install the latest unsigned IPA after signing it with a supported provisioning workflow.
- Enable SafariGuard in iOS Settings → Apps → Safari → Extensions.
- Grant SafariGuard access to all websites, if available, or explicitly allow the test site.
- Open SafariGuard's popup and verify that protection is enabled.
- Record iPhone model, iOS version, Safari version, build/release number, and signing method.

## Expected Strict-mode behavior

The current implementation is a conservative media cover, not an image classifier. Every supported media element should be covered, including harmless content.

1. Open a page containing ordinary images. Confirm the image pixels are covered by an opaque black appearance.
2. Check a picture element, an image input, an SVG, a canvas, a video poster, an audio control, an iframe, and an embedded object.
3. Check a CSS background image, a pseudo-element background image, a generated content URL image, and a CSS mask image.
4. Insert an image after the page loads. Confirm it is covered after the next render frame.
5. Add or change a stylesheet dynamically. Confirm the page is rescanned.
6. Hover and focus elements that reveal pseudo-element imagery. Confirm the newly visible image is covered.
7. Test a page with an open Shadow DOM root containing an image.
8. Test a same-permission iframe and a cross-origin iframe after granting SafariGuard access to both sites.
9. Add a domain to the blocklist. Confirm the page is covered. Remove it and reload.
10. Pause protection in the popup. Confirm media covers are removed. Re-enable it and confirm they return.

## Known expected gaps

- Closed Shadow DOM roots cannot be traversed by page scripts.
- Cross-origin frames may not be injected unless Safari grants access to that frame's site.
- Some canvas, WebGL, video overlays, browser-native surfaces, and custom rendering paths may evade element-level coverage.
- Strict mode intentionally hides ordinary media as well as unwanted media.
- There is no clothing-aware classifier, no frame-by-frame video analysis, and no category-specific confidence threshold.

## Pass criteria

Do not mark the product ready for selective filtering until a separate classifier has passed a held-out evaluation across explicit content, swimwear, lingerie, underwear, revealing outfits, ordinary clothing, illustrations, and edge cases. Report per-category false positives and false negatives, latency, memory, and battery impact. Do not infer success from a green CI build or a small hand-picked sample.
