# SafariGuard Cloudflare Worker

Selective image moderation backend using **Cloudflare Workers AI (Clef-2)**.

## Why this exists

Safari often cannot classify cross-origin images in the page (CORS).  
This Worker fetches the image server-side and returns `safe` or `block`.

## Deploy (about 2 minutes)

1. Install Wrangler and log in:

```bash
cd cloudflare-worker
npm install
npx wrangler login
```

2. Deploy:

```bash
npm run deploy
```

3. Optional shared secret:

```bash
npx wrangler secret put SECRET
```

4. Copy the Worker URL, for example:

`https://safariguard-moderator.<your-subdomain>.workers.dev`

## Connect in SafariGuard

Extension Settings → Cloud classifier → **Cloudflare Worker**

- Endpoint: your Worker URL  
- Secret: same value as `SECRET` (if set)

## API

```http
POST /
Content-Type: application/json
x-safariguard-secret: <optional>

{ "url": "https://example.com/photo.jpg" }
```

```json
{ "decision": "safe" }
```

or `{ "decision": "block" }` / `{ "decision": "unknown" }`.
