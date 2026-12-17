import test from "node:test";
import assert from "node:assert/strict";
import { normalizeSettings, normalizeDomain, domainIsBlocked, shouldCoverMedia } from "../extension/policy.js";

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
  assert.deepEqual(normalizeSettings(null), { mode: "strict", enabled: true, blockedDomains: [] });
  assert.deepEqual(normalizeSettings("bad"), { mode: "strict", enabled: true, blockedDomains: [] });
});
