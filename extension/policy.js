export const DEFAULT_SETTINGS = Object.freeze({
  mode: "strict",
  enabled: true,
  // When true, attempt local NSFWJS classification and reveal only safe images.
  // When false or when the model fails, all recognized media stays covered.
  classifierEnabled: true,
  thresholds: Object.freeze({
    porn: 0.5,
    hentai: 0.5,
    sexy: 0.7,
    minSafeConfidence: 0.55
  }),
  // Curated high-risk adult hosts. Users can add more via options.
  blockedDomains: [
    "pornhub.com",
    "xvideos.com",
    "xnxx.com",
    "xhamster.com",
    "redtube.com",
    "youporn.com",
    "tube8.com",
    "spankbang.com",
    "hqporner.com",
    "eporner.com",
    "porntrex.com",
    "spankwire.com",
    "tnaflix.com",
    "beeg.com",
    "drtuber.com",
    "nuvid.com",
    "sunporno.com",
    "pornhd.com",
    "pornpics.com",
    "imagefap.com",
    "motherless.com",
    "xhamsterlive.com",
    "chaturbate.com",
    "stripchat.com",
    "bongacams.com",
    "livejasmin.com",
    "camsoda.com",
    "myfreecams.com",
    "onlyfans.com",
    "fansly.com",
    "manyvids.com",
    "clips4sale.com",
    "pornhub.org",
    "pornhub.net",
    "xnxx.tv",
    "xvideos.es",
    "xhamster.desi",
    "nhentai.net",
    "hentaihaven.xxx",
    "hanime.tv",
    "rule34.xxx",
    "e621.net",
    "gelbooru.com",
    "danbooru.donmai.us",
    "sankakucomplex.com",
    "fapello.com",
    "coomer.su",
    "kemono.su",
    "thothub.tv",
    "erome.com",
    "sex.com",
    "porn.com",
    "adultfriendfinder.com",
    "ashleymadison.com"
  ]
});

const MEDIA_KINDS = new Set([
  "image", "picture", "video", "audio", "iframe", "canvas",
  "object", "embed", "svg", "background"
]);

function clamp01(value, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(1, Math.max(0, n));
}

export function normalizeSettings(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) input = {};
  // Strict is the only supported mode.
  const mode = "strict";
  const userDomains = Array.isArray(input.blockedDomains)
    ? input.blockedDomains.map(normalizeDomain).filter(Boolean)
    : [];
  const blockedDomains = [...new Set([...DEFAULT_SETTINGS.blockedDomains, ...userDomains])];

  const srcThresholds = input.thresholds && typeof input.thresholds === "object" ? input.thresholds : {};
  const thresholds = {
    porn: clamp01(srcThresholds.porn, DEFAULT_SETTINGS.thresholds.porn),
    hentai: clamp01(srcThresholds.hentai, DEFAULT_SETTINGS.thresholds.hentai),
    sexy: clamp01(srcThresholds.sexy, DEFAULT_SETTINGS.thresholds.sexy),
    minSafeConfidence: clamp01(srcThresholds.minSafeConfidence, DEFAULT_SETTINGS.thresholds.minSafeConfidence)
  };

  return {
    mode,
    enabled: input.enabled !== false,
    classifierEnabled: input.classifierEnabled !== false,
    thresholds,
    blockedDomains
  };
}

export function normalizeDomain(value) {
  if (typeof value !== "string") return "";
  const candidate = value.trim().toLowerCase().replace(/^https?:\/\//, "").split(/[/?#]/)[0].replace(/\.$/, "");
  if (!candidate || candidate.length > 253 || !candidate.includes(".")) return "";
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(candidate)) return "";
  return candidate;
}

export function domainIsBlocked(hostname, domains) {
  const host = String(hostname || "").toLowerCase().replace(/\.$/, "");
  return domains.some(domain => host === domain || host.endsWith("." + domain));
}

/**
 * Strict policy:
 * - Known adult domains → cover entire page
 * - Any recognized visual media → cover immediately
 * - Classifier (if enabled) may later reveal images classified as safe
 * - Unknown / failed classification stays covered (fail-closed)
 */
export function shouldCoverMedia({ settings, hostname, mediaKind }) {
  const normalized = normalizeSettings(settings);
  if (!normalized.enabled) return false;
  if (domainIsBlocked(hostname, normalized.blockedDomains)) return true;
  return MEDIA_KINDS.has(String(mediaKind || "").toLowerCase());
}

/** Whether an image classification decision allows revealing the cover. */
export function shouldRevealFromClassification(decision) {
  return decision === "safe";
}
