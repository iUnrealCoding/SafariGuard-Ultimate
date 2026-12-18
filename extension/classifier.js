/**
 * Hybrid image classifier for selective blocking.
 * 1) URL heuristic → block
 * 2) Local NSFWJS when canvas is readable
 * 3) Optional Sightengine cloud URL API (works without CORS/canvas)
 * Fail policy is controlled by settings.onUnknown (reveal vs keep).
 */

const MODEL_ID = "MobileNetV2Mid";
const CLASSIFY_TIMEOUT_MS = 5000;
const CLOUD_TIMEOUT_MS = 6000;
const MAX_CONCURRENT = 2;
const MAX_QUEUE = 48;
const INPUT_SIZE = 224;
const CACHE_LIMIT = 400;

const URL_BLOCK_RE =
  /(?:^|[\/._\-?&=])(?:porn|xxx|nsfw|nude|naked|hentai|onlyfans|fansly|xvideos|xnxx|pornhub|xhamster|redtube|spankbang|camgirl|sexact|explicit)(?:[\/._\-?&=]|$)/i;

export const DEFAULT_THRESHOLDS = Object.freeze({
  porn: 0.5,
  hentai: 0.5,
  sexy: 0.7,
  minSafeConfidence: 0.5,
  combinedExplicit: 0.75
});

let modelPromise = null;
let modelFailed = false;
let activeCount = 0;
const queue = [];
const resultCache = new Map();

function cacheKey(src) {
  if (!src || typeof src !== "string") return "";
  return src.length > 512 ? src.slice(0, 256) + "#" + src.length : src;
}

function remember(key, decision) {
  if (!key) return;
  if (resultCache.size >= CACHE_LIMIT) {
    const first = resultCache.keys().next().value;
    resultCache.delete(first);
  }
  resultCache.set(key, decision);
}

function urlLooksExplicit(src) {
  if (!src || typeof src !== "string") return false;
  if (src.startsWith("data:")) return false;
  try {
    const u = new URL(src, location.href);
    return URL_BLOCK_RE.test(`${u.hostname}${u.pathname}${u.search}`);
  } catch {
    return URL_BLOCK_RE.test(src);
  }
}

async function loadModel() {
  if (modelFailed) throw new Error("model previously failed");
  if (modelPromise) return modelPromise;
  modelPromise = (async () => {
    const nsfwjs = await import("nsfwjs");
    return nsfwjs.load(MODEL_ID);
  })().catch(err => {
    modelFailed = true;
    modelPromise = null;
    throw err;
  });
  return modelPromise;
}

function imageToCanvas(img) {
  if (!(img instanceof HTMLImageElement)) return null;
  if (!img.complete || img.naturalWidth < 8 || img.naturalHeight < 8) return null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = INPUT_SIZE;
    canvas.height = INPUT_SIZE;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    const scale = Math.min(INPUT_SIZE / img.naturalWidth, INPUT_SIZE / img.naturalHeight);
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const x = Math.floor((INPUT_SIZE - w) / 2);
    const y = Math.floor((INPUT_SIZE - h) / 2);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, INPUT_SIZE, INPUT_SIZE);
    ctx.drawImage(img, x, y, w, h);
    ctx.getImageData(0, 0, 1, 1);
    return canvas;
  } catch {
    return null;
  }
}

function decideFromPredictions(predictions, thresholds) {
  const scores = {};
  for (const p of predictions || []) {
    if (p && typeof p.className === "string") {
      scores[p.className.toLowerCase()] = Number(p.probability) || 0;
    }
  }
  const porn = scores.porn || 0;
  const hentai = scores.hentai || 0;
  const sexy = scores.sexy || 0;
  const neutral = scores.neutral || 0;
  const drawing = scores.drawing || 0;
  const combined = porn + hentai + sexy;

  if (
    porn >= thresholds.porn ||
    hentai >= thresholds.hentai ||
    sexy >= thresholds.sexy ||
    combined >= (thresholds.combinedExplicit ?? 0.75)
  ) {
    return "block";
  }
  if (Math.max(neutral, drawing) >= thresholds.minSafeConfidence) return "safe";
  return "unknown";
}

async function classifyCanvas(canvas, thresholds) {
  const model = await loadModel();
  const predictions = await Promise.race([
    model.classify(canvas),
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), CLASSIFY_TIMEOUT_MS))
  ]);
  return decideFromPredictions(predictions, thresholds);
}

/** Sightengine nudity check by public image URL (no local pixel read required). */
async function classifyWithSightengine(src, apiUser, apiSecret) {
  if (!apiUser || !apiSecret || !src || src.startsWith("data:")) return "unknown";
  let absolute;
  try {
    absolute = new URL(src, location.href).href;
  } catch {
    return "unknown";
  }
  if (!/^https?:/i.test(absolute)) return "unknown";

  const endpoint = new URL("https://api.sightengine.com/1.0/check.json");
  endpoint.searchParams.set("url", absolute);
  endpoint.searchParams.set("models", "nudity-2.0");
  endpoint.searchParams.set("api_user", apiUser);
  endpoint.searchParams.set("api_secret", apiSecret);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLOUD_TIMEOUT_MS);
  try {
    const res = await fetch(endpoint.toString(), { method: "GET", signal: controller.signal });
    if (!res.ok) return "unknown";
    const data = await res.json();
    const n = data && data.nudity ? data.nudity : null;
    if (!n) return "unknown";
    // Sightengine nudity-2.0: sexual_activity, sexual_display, erotica, very_suggestive, etc.
    const explicit =
      Number(n.sexual_activity || 0) > 0.35 ||
      Number(n.sexual_display || 0) > 0.4 ||
      Number(n.erotica || 0) > 0.5 ||
      Number(n.very_suggestive || 0) > 0.7;
    if (explicit) return "block";
    const none = Number(n.none || 0);
    if (none >= 0.55) return "safe";
    return "unknown";
  } catch {
    return "unknown";
  } finally {
    clearTimeout(timer);
  }
}

function pump(thresholds) {
  while (activeCount < MAX_CONCURRENT && queue.length > 0) {
    const job = queue.shift();
    activeCount += 1;
    (async () => {
      try {
        const decision = await classifyCanvas(job.canvas, thresholds);
        remember(job.key, decision);
        job.resolve(decision);
      } catch {
        remember(job.key, "unknown");
        job.resolve("unknown");
      } finally {
        activeCount -= 1;
        pump(thresholds);
      }
    })();
  }
}

/**
 * Classify an image element.
 * options: { thresholds, cloudProvider, cloudApiUser, cloudApiSecret }
 * Returns: "safe" | "block" | "unknown"
 */
export async function classifyImageElement(img, options = {}) {
  const thresholds = options.thresholds || DEFAULT_THRESHOLDS;
  if (!(img instanceof HTMLImageElement)) return "unknown";

  const src = img.currentSrc || img.src || "";
  const key = cacheKey(src);
  if (key && resultCache.has(key)) return resultCache.get(key);

  if (urlLooksExplicit(src)) {
    remember(key, "block");
    return "block";
  }

  // 1) Local ML when pixels are readable
  const canvas = imageToCanvas(img);
  if (canvas && !modelFailed) {
    const local = await new Promise(resolve => {
      if (queue.length >= MAX_QUEUE) {
        resolve("unknown");
        return;
      }
      queue.push({ canvas, key: "", resolve });
      pump(thresholds);
    });
    if (local === "safe" || local === "block") {
      remember(key, local);
      return local;
    }
  }

  // 2) Optional cloud URL API (helps on Safari when canvas is tainted)
  if (options.cloudProvider === "sightengine") {
    const cloud = await classifyWithSightengine(src, options.cloudApiUser, options.cloudApiSecret);
    if (cloud === "safe" || cloud === "block") {
      remember(key, cloud);
      return cloud;
    }
  }

  remember(key, "unknown");
  return "unknown";
}

export function isClassifierAvailable() {
  return true; // hybrid path always available; local may degrade to unknown/cloud
}

export function warmClassifier() {
  loadModel().catch(() => {});
}
