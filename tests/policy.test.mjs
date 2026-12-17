import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeSettings,
  normalizeDomain,
  domainIsBlocked,
  shouldCoverMedia,
  shouldRevealFromClassification,
  DEFAULT_SETTINGS
} from "../extension/policy.js";

test("strict is the default and covers ordinary images", () => {
  const settings = normalizeSettings();
  assert.equal(settings.mode, "strict");
  assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind: "image" }), true);
});

test("all supported media kinds fail closed", () => {
  const settings = normalizeSettings();
  for (const mediaKind of ["picture", "video", "audio", "iframe", "canvas", "object", "embed", "svg", "background"]) {
    assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind }), true, mediaKind);
  }
});

test("non-media elements are not treated as media by the policy helper", () => {
  assert.equal(shouldCoverMedia({ settings: normalizeSettings(), hostname: "example.com", mediaKind: "paragraph" }), false);
});

test("unknown mode normalizes to strict", () => assert.equal(normalizeSettings({ mode: "adult" }).mode, "strict"));

test("domain normalization accepts URL and rejects malformed values", () => {
  assert.equal(normalizeDomain(" HTTPS://Example.com/path "), "example.com");
  assert.equal(normalizeDomain("example.com."), "example.com");
  assert.equal(normalizeDomain("localhost"), "");
  assert.equal(normalizeDomain("https://-bad.example"), "");
  assert.equal(normalizeDomain("bad..example.com"), "");
});

test("blocklist matches exact hosts and subdomains, not suffix lookalikes", () => {
  assert.equal(domainIsBlocked("example.com", ["example.com"]), true);
  assert.equal(domainIsBlocked("a.example.com", ["example.com"]), true);
  assert.equal(domainIsBlocked("notexample.com", ["example.com"]), false);
});

test("disabled protection does not cover", () => {
  assert.equal(shouldCoverMedia({ settings: { enabled: false }, hostname: "x.com", mediaKind: "video" }), false);
});

test("blocked domains cover even non-media content at policy level", () => {
  assert.equal(shouldCoverMedia({ settings: { blockedDomains: ["example.com"] }, hostname: "www.example.com", mediaKind: "paragraph" }), true);
});

test("null and malformed stored settings fall back safely", () => {
  const fallback = normalizeSettings(null);
  assert.equal(fallback.mode, "strict");
  assert.equal(fallback.enabled, true);
  assert.equal(fallback.classifierEnabled, true);
  assert.ok(Array.isArray(fallback.blockedDomains));
  assert.ok(fallback.blockedDomains.length >= DEFAULT_SETTINGS.blockedDomains.length);
});

test("classifier reveal policy is fail-closed", () => {
  assert.equal(shouldRevealFromClassification("safe"), true);
  assert.equal(shouldRevealFromClassification("block"), false);
  assert.equal(shouldRevealFromClassification("unknown"), false);
  assert.equal(shouldRevealFromClassification(null), false);
});

test("thresholds normalize into 0..1 range", () => {
  const settings = normalizeSettings({
    thresholds: { porn: 2, hentai: -1, sexy: 0.4, minSafeConfidence: "nope" }
  });
  assert.equal(settings.thresholds.porn, 1);
  assert.equal(settings.thresholds.hentai, 0);
  assert.equal(settings.thresholds.sexy, 0.4);
  assert.equal(settings.thresholds.minSafeConfidence, DEFAULT_SETTINGS.thresholds.minSafeConfidence);
});
