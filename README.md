# SafariGuard Ultimate

Best practical stacked local adult-content protection for Safari on iPhone.

## Stack (v1.3.0)

1. Strict fail-closed covering
2. Adult domain blocklist + allowlist
3. URL/path adult-token heuristics
4. On-device NSFWJS **MobileNetV2Mid** multi-signal classifier
5. Strictness presets (Maximum default)
6. Visible-only classification

## Install

1. Download the unsigned IPA from [Releases](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/latest)
2. Sign with AltStore
3. Enable in **Settings → Safari → Extensions**
4. For maximum coverage also use **Screen Time → Limit Adult Websites** and a family DNS filter

## Development

```bash
npm ci
npm test
npm run build
```
