import test from "node:test";
import assert from "node:assert/strict";
import { normalizeSettings, normalizeDomain, domainIsBlocked, shouldCoverMedia } from "../extension/policy.js";

test("strict is the default and covers ordinary images", () => {
  const settings = normalizeSettings();
  assert.equal(settings.mode, "strict");
  assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind: "ordinary-image" }), true);
});
test("adult mode also fails closed while no classifier is installed", () => {
  const settings = normalizeSettings({ mode: "adult" });
  assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind: "ordinary-image" }), true);
  assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind: "video" }), true);
});
test("unknown mode normalizes to strict", () => assert.equal(normalizeSettings({ mode: "bad" }).mode, "strict"));
test("domain normalization accepts URL and rejects malformed values", () => {
  assert.equal(normalizeDomain(" HTTPS://Example.com/path "), "example.com");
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
