import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeSettings,
  normalizeDomain,
  domainIsBlocked,
  domainIsAllowed,
  shouldCoverMedia,
  shouldRevealFromClassification,
  DEFAULT_SETTINGS,
  STRICTNESS_PRESETS
} from "../extension/policy.js";

test("strict is the default and covers ordinary images", () => {
  const settings = normalizeSettings();
  assert.equal(settings.mode, "strict");
  assert.equal(settings.strictness, "maximum");
  assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind: "image" }), true);
});

test("all supported media kinds fail closed", () => {
  const settings = normalizeSettings();
  for (const mediaKind of ["picture", "video", "audio", "iframe", "canvas", "object", "embed", "svg", "background"]) {
    assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind }), true, mediaKind);
  }
});

test("allowed domains skip covering", () => {
  const settings = normalizeSettings({ allowedDomains: ["wikipedia.org"] });
  assert.equal(shouldCoverMedia({ settings, hostname: "en.wikipedia.org", mediaKind: "image" }), false);
  assert.equal(domainIsAllowed("en.wikipedia.org", settings.allowedDomains), true);
});

test("blocked domains cover even non-media", () => {
  assert.equal(
    shouldCoverMedia({
      settings: { blockedDomains: ["example.com"] },
      hostname: "www.example.com",
      mediaKind: "paragraph"
    }),
    true
  );
});

test("strictness presets apply thresholds", () => {
  const max = normalizeSettings({ strictness: "maximum" });
  assert.equal(max.thresholds.porn, STRICTNESS_PRESETS.maximum.porn);
  const soft = normalizeSettings({ strictness: "soft" });
  assert.equal(soft.thresholds.sexy, STRICTNESS_PRESETS.soft.sexy);
});

test("unknown strictness falls back to maximum", () => {
  assert.equal(normalizeSettings({ strictness: "ultra" }).strictness, "maximum");
});

test("domain normalization", () => {
  assert.equal(normalizeDomain(" HTTPS://Example.com/path "), "example.com");
  assert.equal(normalizeDomain("localhost"), "");
});

test("blocklist matching", () => {
  assert.equal(domainIsBlocked("a.example.com", ["example.com"]), true);
  assert.equal(domainIsBlocked("notexample.com", ["example.com"]), false);
});

test("disabled protection does not cover", () => {
  assert.equal(shouldCoverMedia({ settings: { enabled: false }, hostname: "x.com", mediaKind: "video" }), false);
});

test("classifier reveal is fail-closed", () => {
  assert.equal(shouldRevealFromClassification("safe"), true);
  assert.equal(shouldRevealFromClassification("block"), false);
  assert.equal(shouldRevealFromClassification("unknown"), false);
});

test("defaults include curated blocked domains", () => {
  const settings = normalizeSettings(null);
  assert.ok(settings.blockedDomains.length >= DEFAULT_SETTINGS.blockedDomains.length);
  assert.equal(settings.classifierEnabled, true);
});
