export const DEFAULT_SETTINGS = Object.freeze({
  mode: "strict",
  enabled: true,
  // Curated high-risk adult hosts. Users can add more via options.
  // This list is intentionally incomplete; media covering is the primary protection.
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

export function normalizeSettings(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) input = {};
  // Strict is the only supported mode. Do not allow switching to a selective mode
  // until a validated clothing-aware classifier exists.
  const mode = "strict";
  const userDomains = Array.isArray(input.blockedDomains)
    ? input.blockedDomains.map(normalizeDomain).filter(Boolean)
    : [];
  const blockedDomains = [...new Set([...DEFAULT_SETTINGS.blockedDomains, ...userDomains])];
  return {
    mode,
    // Protection stays on unless explicitly disabled. Prefer fail-closed.
    enabled: input.enabled !== false,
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
 * - No classifier is used; unknown media is never treated as safe
 * This is the strongest practical blockage without a clothing-aware model.
 */
export function shouldCoverMedia({ settings, hostname, mediaKind }) {
  const normalized = normalizeSettings(settings);
  if (!normalized.enabled) return false;
  if (domainIsBlocked(hostname, normalized.blockedDomains)) return true;
  return MEDIA_KINDS.has(String(mediaKind || "").toLowerCase());
}
