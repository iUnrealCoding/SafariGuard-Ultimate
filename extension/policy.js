export const STRICTNESS_PRESETS = Object.freeze({
  maximum: Object.freeze({
    porn: 0.35, hentai: 0.35, sexy: 0.45, minSafeConfidence: 0.72, combinedExplicit: 0.55
  }),
  balanced: Object.freeze({
    porn: 0.5, hentai: 0.5, sexy: 0.7, minSafeConfidence: 0.5, combinedExplicit: 0.75
  }),
  soft: Object.freeze({
    porn: 0.65, hentai: 0.65, sexy: 0.85, minSafeConfidence: 0.4, combinedExplicit: 0.9
  })
});

export const DEFAULT_SETTINGS = Object.freeze({
  mode: "strict",
  filterMode: "selective",
  enabled: true,
  classifierEnabled: true,
  strictness: "balanced",
  thresholds: STRICTNESS_PRESETS.balanced,
  onUnknown: "reveal",
  cloudProvider: "none",
  cloudApiUser: "",
  cloudApiSecret: "",
  cloudEndpoint: "",
  cloudSecret: "",
  allowedDomains: [],
  blockedDomains: [
    "pornhub.com", "xvideos.com", "xnxx.com", "xhamster.com", "redtube.com",
    "youporn.com", "tube8.com", "spankbang.com", "hqporner.com", "eporner.com",
    "porntrex.com", "spankwire.com", "tnaflix.com", "beeg.com", "drtuber.com",
    "nuvid.com", "sunporno.com", "pornhd.com", "pornpics.com", "imagefap.com",
    "motherless.com", "xhamsterlive.com", "chaturbate.com", "stripchat.com",
    "bongacams.com", "livejasmin.com", "camsoda.com", "myfreecams.com",
    "onlyfans.com", "fansly.com", "manyvids.com", "clips4sale.com",
    "pornhub.org", "pornhub.net", "xnxx.tv", "xvideos.es", "xhamster.desi",
    "nhentai.net", "hentaihaven.xxx", "hanime.tv", "rule34.xxx", "e621.net",
    "gelbooru.com", "danbooru.donmai.us", "sankakucomplex.com", "fapello.com",
    "coomer.su", "kemono.su", "thothub.tv", "erome.com", "sex.com", "porn.com",
    "adultfriendfinder.com", "ashleymadison.com", "pornhubpremium.com",
    "brazzers.com", "realitykings.com", "bangbros.com", "naughtyamerica.com",
    "digitalplayground.com", "youjizz.com", "porntube.com", "txxx.com",
    "hclips.com", "upornia.com", "hotmovs.com", "sxyprn.com", "ixxx.com",
    "porn300.com", "hqcollect.net", "javhd.com", "missav.com", "avgle.com",
    "jable.tv", "netflav.com", "f95zone.to"
  ]
});

const MEDIA_KINDS = new Set([
  "image", "picture", "video", "audio", "iframe", "canvas",
  "object", "embed", "svg", "background"
]);
const SELECTIVE_COVER_KINDS = new Set(["image", "picture"]);

function clamp01(value, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(1, Math.max(0, n));
}

function normalizeStrictness(value) {
  const key = String(value || "").toLowerCase();
  return STRICTNESS_PRESETS[key] ? key : "balanced";
}

export function normalizeDomain(value) {
  if (typeof value !== "string") return "";
  const candidate = value.trim().toLowerCase().replace(/^https?:\/\//, "").split(/[/?#]/)[0].replace(/\.$/, "");
  if (!candidate || candidate.length > 253 || !candidate.includes(".")) return "";
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(candidate)) return "";
  return candidate;
}

function normalizeDomainList(list) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.map(normalizeDomain).filter(Boolean))];
}

export function normalizeSettings(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) input = {};
  const filterMode = input.filterMode === "cover_all" ? "cover_all" : "selective";
  const strictness = normalizeStrictness(input.strictness);
  const preset = STRICTNESS_PRESETS[strictness];
  const onUnknown = input.onUnknown === "keep" ? "keep" : "reveal";
  let cloudProvider = "none";
  if (input.cloudProvider === "sightengine") cloudProvider = "sightengine";
  if (input.cloudProvider === "cloudflare") cloudProvider = "cloudflare";

  return {
    mode: "strict",
    filterMode,
    enabled: input.enabled !== false,
    classifierEnabled: input.classifierEnabled !== false,
    strictness,
    thresholds: {
      porn: clamp01(preset.porn, 0.5),
      hentai: clamp01(preset.hentai, 0.5),
      sexy: clamp01(preset.sexy, 0.7),
      minSafeConfidence: clamp01(preset.minSafeConfidence, 0.5),
      combinedExplicit: clamp01(preset.combinedExplicit, 0.75)
    },
    onUnknown,
    cloudProvider,
    cloudApiUser: typeof input.cloudApiUser === "string" ? input.cloudApiUser.trim() : "",
    cloudApiSecret: typeof input.cloudApiSecret === "string" ? input.cloudApiSecret.trim() : "",
    cloudEndpoint: typeof input.cloudEndpoint === "string" ? input.cloudEndpoint.trim() : "",
    cloudSecret: typeof input.cloudSecret === "string" ? input.cloudSecret.trim() : "",
    blockedDomains: [...new Set([...DEFAULT_SETTINGS.blockedDomains, ...normalizeDomainList(input.blockedDomains)])],
    allowedDomains: normalizeDomainList(input.allowedDomains)
  };
}

export function domainIsBlocked(hostname, domains) {
  const host = String(hostname || "").toLowerCase().replace(/\.$/, "");
  return domains.some(domain => host === domain || host.endsWith("." + domain));
}

export function domainIsAllowed(hostname, domains) {
  return domainIsBlocked(hostname, domains || []);
}

export function shouldCoverMedia({ settings, hostname, mediaKind }) {
  const normalized = normalizeSettings(settings);
  if (!normalized.enabled) return false;
  if (domainIsAllowed(hostname, normalized.allowedDomains)) return false;
  if (domainIsBlocked(hostname, normalized.blockedDomains)) return true;
  const kind = String(mediaKind || "").toLowerCase();
  if (normalized.filterMode === "selective") return SELECTIVE_COVER_KINDS.has(kind);
  return MEDIA_KINDS.has(kind);
}

export function shouldRevealFromClassification(decision, settings) {
  const normalized = normalizeSettings(settings);
  if (decision === "safe") return true;
  if (decision === "block") return false;
  return normalized.onUnknown === "reveal";
}
