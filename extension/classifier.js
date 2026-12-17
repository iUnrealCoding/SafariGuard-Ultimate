/**
 * Local NSFW image classifier for SafariGuard.
 * Uses NSFWJS (MobileNetV2) via TensorFlow.js.
 * Fail-closed: any error, timeout, or unreadable image stays covered.
 */

const MODEL_ID = "MobileNetV2";
const CLASSIFY_TIMEOUT_MS = 4000;
const MAX_CONCURRENT = 2;
const MAX_QUEUE = 40;
const INPUT_SIZE = 224;

// Default thresholds (can be overridden by settings)
export const DEFAULT_THRESHOLDS = Object.freeze({
  porn: 0.5,
  hentai: 0.5,
  sexy: 0.7,
  // Image is treated as safe only when Neutral or Drawing is dominant
  // and explicit classes stay below their thresholds.
  minSafeConfidence: 0.55
});

let modelPromise = null;
let modelFailed = false;
let activeCount = 0;
const queue = [];
const resultCache = new Map(); // key -> "safe" | "block" | "unknown"
const CACHE_LIMIT = 300;

function cacheKey(src) {
  if (!src || typeof src !== "string") return "";
  // Truncate very long data URLs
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

async function loadModel() {
  if (modelFailed) throw new Error("model previously failed");
  if (modelPromise) return modelPromise;

  modelPromise = (async () => {
    // Dynamic import so the content script can still run if TF fails to load.
    const nsfwjs = await import("nsfwjs");
    // Prefer WebGL / WASM backends that TensorFlow.js selects automatically.
    const model = await nsfwjs.load(MODEL_ID);
    return model;
  })().catch(err => {
    modelFailed = true;
    modelPromise = null;
    throw err;
  });

  return modelPromise;
}

/**
 * Draw an <img> into a canvas for classification.
 * Returns null if the image cannot be read (CORS, not loaded, etc.).
 */
function imageToCanvas(img) {
  if (!(img instanceof HTMLImageElement)) return null;
  if (!img.complete || img.naturalWidth < 8 || img.naturalHeight < 8) return null;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = INPUT_SIZE;
    canvas.height = INPUT_SIZE;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;

    // Letterbox into square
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

  if (porn >= thresholds.porn || hentai >= thresholds.hentai || sexy >= thresholds.sexy) {
    return "block";
  }

  const bestSafe = Math.max(neutral, drawing);
  if (bestSafe >= thresholds.minSafeConfidence) {
    return "safe";
  }

  // Ambiguous → keep covered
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

/**
 * Classify an HTMLImageElement.
 * Returns: "safe" | "block" | "unknown"
 * Always fail-closed on problems.
 */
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

    queue.push({
      canvas,
      key,
      resolve
    });
    pump(thresholds);
  });
}

export function isClassifierAvailable() {
  return !modelFailed;
}

/** Prefetch model so first real image is faster. Safe to call multiple times. */
export function warmClassifier() {
  loadModel().catch(() => {
    // fail-closed; modelFailed is set inside loadModel
  });
}
