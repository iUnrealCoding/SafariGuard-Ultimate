# SafariGuard Ultimate

Selective adult-image blocking for Safari on iPhone.

## v1.4.1

- Selective mode: reveal safe images, keep unsafe ones covered
- Local NSFWJS when possible
- **Cloudflare Workers AI backend** (recommended cloud path)
- Optional Sightengine
- Adult domain blocklist still full-blocks known porn hosts

## Cloudflare setup (best selective accuracy on Safari)

```bash
cd cloudflare-worker
npm install
npx wrangler login
npm run deploy
```

Then in extension Settings:

1. Cloud classifier → **Cloudflare Worker**
2. Paste Worker URL
3. Optional shared secret

## Install app

Download the unsigned IPA from [Releases](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/latest), sign with AltStore, enable in Safari Extensions.
