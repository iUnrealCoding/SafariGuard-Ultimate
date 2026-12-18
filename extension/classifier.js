/**
 * Local multi-signal NSFW classifier.
 * Model: NSFWJS MobileNetV2Mid (higher accuracy than MobileNetV2).
 * Extra signal: URL/path keyword heuristics (fail-closed).
 * Fail-closed: errors, timeouts, unreadable images → "unknown" (stay covered).
 */

const MODEL_ID = "MobileNetV2Mid";
const CLASSIFY_TIMEOUT_MS = 5000;
const MAX_CONCURRENT = 2;
const MAX_QUEUE = 48;
const INPUT_SIZE = 224;
const CACHE_LIMIT = 400;

// Conservative URL path heuristics used as an *additional* block signal.
// Match only strong adult tokens in the image URL/path, not general English words.
const URL_BLOCK_RE =
  /(?:^|[\/._\-?&=])(?:porn|xxx|nsfw|nude|naked|hentai|onlyfans|fansly|xvideos|xnxx|pornhub|xhamster|redtube|spankbang|camgirl|sexact|explicit)(?:[\/._\-?&=]|$)/i;

export const DEFAULT_THRESHOLDS = Object.freeze({
  porn: 0.35,
  hentai: 0.35,
  sexy: 0.45,
  minSafeConfidence: 0.72,
  combinedExplicit: 0.55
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
    const hay = `${u.hostname}${u.pathname}${u.search}`;
    return URL_BLOCK_RE.test(hay);
  } catch {
    return URL_BLOCK_RE.test(src);
  }
}

async function loadModel() {
  if (modelFailed) throw new Error("model previously failed");
  if (modelPromise) return modelPromise;

  modelPromise = (async () => {
    const nsfwjs = await import("nsfwjs");
    // MobileNetV2Mid: better accuracy, still small enough for on-device use.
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
    // Probe for tainted canvas (cross-origin without CORS)
    ctx.getImageData(0, 0, 1, 1);
    return canvas;
  } catch {
    return null;
  }
}

/**
 * Multi-signal decision:
 * 1) Any single explicit class over its threshold → block
 * 2) Combined porn+hentai+sexy over combinedExplicit → block
 * 3) Neutral/Drawing must clear minSafeConfidence → safe
 * 4) Else unknown (fail-closed)
 */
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
    combined >= (thresholds.combinedExplicit ?? 0.55)
  ) {
    return "block";
  }

  const bestSafe = Math.max(neutral, drawing);
  if (bestSafe >= thresholds.minSafeConfidence) {
    return "safe";
  }

  return "unknown";
}

async function classifyCanvas(canvas, thresholds) {
  const model = await loadModel();
  const predictions = await Promise.race([
    model.classify(canvas),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("classify timeout")), CLASSIFY_TIMEOUT_MS)
    )
  ]);
  return decideFromPredictions(predictions, thresholds);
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

export function classifyImageElement(img, thresholds = DEFAULT_THRESHOLDS) {
  return new Promise(resolve => {
    if (!(img instanceof HTMLImageElement)) {
      resolve("unknown");
      return;
    }

    const src = img.currentSrc || img.src || "";
    const key = cacheKey(src);
    if (key && resultCache.has(key)) {
      resolve(resultCache.get(key));
      return;
    }

    // URL heuristic: strong adult tokens in the resource URL → block without ML
    if (urlLooksExplicit(src)) {
      remember(key, "block");
      resolve("block");
      return;
    }

    if (modelFailed) {
      resolve("unknown");
      return;
    }

    const canvas = imageToCanvas(img);
    if (!canvas) {
      resolve("unknown");
      return;
    }

    if (queue.length >= MAX_QUEUE) {
      resolve("unknown");
      return;
    }

    queue.push({ canvas, key, resolve });
    pump(thresholds);
  });
}

export function isClassifierAvailable() {
  return !modelFailed;
}

export function warmClassifier() {
  loadModel().catch(() => {});
}
