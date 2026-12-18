/**
 * SafariGuard moderation Worker
 * Deploy on Cloudflare Workers with an AI binding named "AI".
 *
 * Request:  POST { "url": "https://example.com/image.jpg" }
 * Response: { "decision": "safe" | "block" | "unknown" }
 *
 * Optional: set SECRET in Worker vars and send header x-safariguard-secret
 */

const MODEL = "@cf/cloudflare/clef-2";

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return cors(new Response(null, { status: 204 }));
    }

    if (request.method !== "POST") {
      return cors(json({ error: "POST only" }, 405));
    }

    if (env.SECRET) {
      const got = request.headers.get("x-safariguard-secret") || "";
      if (got !== env.SECRET) {
        return cors(json({ error: "unauthorized" }, 401));
      }
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return cors(json({ error: "invalid json" }, 400));
    }

    const imageUrl = typeof body?.url === "string" ? body.url.trim() : "";
    if (!/^https?:\/\//i.test(imageUrl)) {
      return cors(json({ decision: "unknown", error: "url required" }, 400));
    }

    try {
      // Fetch the image on the Worker (bypasses browser CORS limits).
      const imgRes = await fetch(imageUrl, {
        redirect: "follow",
        headers: { "User-Agent": "SafariGuard-Moderator/1.0" }
      });
      if (!imgRes.ok) {
        return cors(json({ decision: "unknown", error: "fetch failed" }));
      }

      const contentType = (imgRes.headers.get("content-type") || "").toLowerCase();
      if (contentType && !contentType.startsWith("image/")) {
        return cors(json({ decision: "unknown", error: "not an image" }));
      }

      const bytes = new Uint8Array(await imgRes.arrayBuffer());
      if (bytes.byteLength < 32 || bytes.byteLength > 8_000_000) {
        return cors(json({ decision: "unknown", error: "bad size" }));
      }

      // Clef-2 decision model: structured sexual-content question.
      const result = await env.AI.run(MODEL, {
        model: "clef-2",
        state: {
          image: [...bytes]
        },
        questions: [
          {
            id: "sexual",
            type: "enum",
            options: ["none", "suggestive", "explicit"]
          }
        ]
      });

      const sexual = pickAnswer(result, "sexual");
      let decision = "unknown";
      if (sexual === "explicit") decision = "block";
      else if (sexual === "none") decision = "safe";
      else if (sexual === "suggestive") {
        // Treat clearly suggestive as block for Maximum-like policy;
        // still selective vs full-page blackout.
        decision = "block";
      }

      return cors(json({ decision, sexual }));
    } catch (err) {
      return cors(json({ decision: "unknown", error: "model failed" }));
    }
  }
};

function pickAnswer(result, id) {
  // Clef response shapes can vary slightly by platform version.
  if (!result) return null;
  if (Array.isArray(result.answers)) {
    const hit = result.answers.find(a => a && (a.id === id || a.question_id === id));
    if (hit) return hit.value || hit.answer || hit.choice || null;
  }
  if (result[id]) {
    const v = result[id];
    if (typeof v === "string") return v;
    if (v && typeof v === "object") {
      // pick highest-probability option
      let best = null;
      let bestScore = -1;
      for (const [k, score] of Object.entries(v)) {
        const n = Number(score);
        if (Number.isFinite(n) && n > bestScore) {
          bestScore = n;
          best = k;
        }
      }
      return best;
    }
  }
  if (result.result) return pickAnswer(result.result, id);
  return null;
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}

function cors(response) {
  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", "*");
  headers.set("access-control-allow-methods", "POST, OPTIONS");
  headers.set(
    "access-control-allow-headers",
    "content-type, x-safariguard-secret"
  );
  return new Response(response.body, { status: response.status, headers });
}
