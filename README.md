# SafariGuard Ultimate

Selective adult-image blocking for Safari on iPhone.

## What v1.4.0 does

1. **Adult domains** stay fully blocked
2. **Selective mode (default)** covers images briefly, classifies them, then **reveals safe images**
3. **Unsafe images stay black**
4. **Local NSFWJS** when the image pixels are readable
5. **Optional Sightengine cloud** URL check (helps when Safari cannot read cross-origin images)
6. **Unknown handling**: default **Reveal** so normal sites stay usable when classification cannot run

## Why older builds blacked everything

Safari often cannot run pixel classification on cross-origin images (CORS). The old fail-closed policy treated every failure as unsafe, so almost everything stayed black.

## Install

1. Download the unsigned IPA from [Releases](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/latest)
2. Sign with AltStore
3. Enable in Settings → Safari → Extensions
4. Optional: create a free Sightengine account and paste API user/secret in Settings for better selective accuracy

## Development

```bash
npm ci
npm test
npm run build
```
