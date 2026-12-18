import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeSettings,
  shouldCoverMedia,
  shouldRevealFromClassification,
  domainIsAllowed
} from "../extension/policy.js";

test("selective mode only covers images by default", () => {
  const settings = normalizeSettings({ filterMode: "selective" });
  assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind: "image" }), true);
  assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind: "video" }), false);
  assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind: "iframe" }), false);
});

test("cover_all covers videos too", () => {
  const settings = normalizeSettings({ filterMode: "cover_all" });
  assert.equal(shouldCoverMedia({ settings, hostname: "example.com", mediaKind: "video" }), true);
});

test("blocked domains still full-cover", () => {
  const settings = normalizeSettings({ filterMode: "selective" });
  assert.equal(shouldCoverMedia({ settings, hostname: "www.pornhub.com", mediaKind: "paragraph" }), true);
});

test("allowed domains skip covering", () => {
  const settings = normalizeSettings({ allowedDomains: ["wikipedia.org"] });
  assert.equal(domainIsAllowed("en.wikipedia.org", settings.allowedDomains), true);
  assert.equal(shouldCoverMedia({ settings, hostname: "en.wikipedia.org", mediaKind: "image" }), false);
});

test("reveal policy for selective browsing", () => {
  const settings = normalizeSettings({ onUnknown: "reveal" });
  assert.equal(shouldRevealFromClassification("safe", settings), true);
  assert.equal(shouldRevealFromClassification("block", settings), false);
  assert.equal(shouldRevealFromClassification("unknown", settings), true);
});

test("keep unknown stays covered", () => {
  const settings = normalizeSettings({ onUnknown: "keep" });
  assert.equal(shouldRevealFromClassification("unknown", settings), false);
});

test("defaults are selective + balanced + reveal", () => {
  const settings = normalizeSettings();
  assert.equal(settings.filterMode, "selective");
  assert.equal(settings.strictness, "balanced");
  assert.equal(settings.onUnknown, "reveal");
});
