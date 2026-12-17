# Build report

Current status: initial repository scaffold. No IPA or physical-device installation has been verified.

- Unit tests cover settings normalization, strict defaults, and domain matching.
- Strict mode covers detected media elements; it does not classify clothing or distinguish allowed from prohibited swimwear.
- Adult mode covers unsupported media but currently does not classify ordinary images.
- No cloud inference, media upload, or telemetry is implemented.
- GitHub Actions is configured to build an unsigned IPA and publish an artifact and release.
- AltStore must sign the IPA before installation. Free Apple ID provisioning for Safari Web Extensions must be validated on-device.
- A successful CI archive does not prove Safari activates the extension on a physical iPhone.
