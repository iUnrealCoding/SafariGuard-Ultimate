export const DEFAULT_SETTINGS = Object.freeze({ mode: "strict", enabled: true, blockedDomains: [] });

const MEDIA_KINDS = new Set([
  "image", "picture", "video", "audio", "iframe", "canvas",
  "object", "embed", "svg", "background"
]);

export function normalizeSettings(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) input = {};
  const mode = "strict";
  const blockedDomains = Array.isArray(input.blockedDomains)
    ? [...new Set(input.blockedDomains.map(normalizeDomain).filter(Boolean))]
    : [];
  return { mode, enabled: input.enabled !== false, blockedDomains };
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

export function shouldCoverMedia({ settings, hostname, mediaKind }) {
  const normalized = normalizeSettings(settings);
  if (!normalized.enabled) return false;
  if (domainIsBlocked(hostname, normalized.blockedDomains)) return true;
  // No validated clothing-aware classifier is integrated. Unknown media must
  // never be passed through as safe, so every recognized media kind is covered.
  return MEDIA_KINDS.has(String(mediaKind || "").toLowerCase());
}
