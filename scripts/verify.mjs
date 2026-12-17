import { readFile, access } from "node:fs/promises";

const manifest = JSON.parse(await readFile("extension/manifest.json", "utf8"));
if (manifest.manifest_version !== 3) throw new Error("Manifest must be v3");
if (!manifest.permissions.includes("storage")) throw new Error("Extension storage permission is required");
if (!manifest.host_permissions.includes("<all_urls>")) throw new Error("All-sites permission is required for site-wide filtering");
if (!manifest.content_scripts.some(script => script.run_at === "document_start" && script.all_frames === true)) {
  throw new Error("Content script must run early in all accessible frames");
}
if (!manifest.action?.default_popup || !manifest.options_page) {
  throw new Error("Popup and options pages must be configured in the manifest");
}

for (const path of [
  "extension/content.js", "extension/policy.js", "extension/classifier.js", "extension/styles.css", "extension/ui.css",
  "extension/popup.html", "extension/popup.js", "extension/options.html", "extension/options.js"
]) await access(path);

// Core policy/UI sources must not call remote network APIs directly.
// The classifier module may use TensorFlow.js / NSFWJS (bundled) and is checked separately.
for (const path of ["extension/content.js", "extension/popup.js", "extension/options.js", "extension/policy.js"]) {
  const source = await readFile(path, "utf8");
  if (/\b(fetch|XMLHttpRequest|WebSocket|EventSource)\b|\bsendBeacon\s*\(/.test(source)) {
    throw new Error(`Unexpected network-capable API in offline extension source: ${path}`);
  }
}

const classifier = await readFile("extension/classifier.js", "utf8");
if (!classifier.includes("nsfwjs") || !classifier.includes("classifyImageElement")) {
  throw new Error("Classifier module must expose NSFWJS-based classifyImageElement");
}
if (!classifier.includes("fail-closed") && !classifier.includes("unknown")) {
  throw new Error("Classifier must document fail-closed / unknown behavior");
}

for (const path of ["extension/popup.html", "extension/options.html"]) {
  const html = await readFile(path, "utf8");
  if (/<(?:script|link)[^>]+(?:src|href)=["']https?:/i.test(html)) {
    throw new Error(`Remote script or stylesheet is not allowed: ${path}`);
  }
  for (const asset of ["ui.css", path.includes("popup") ? "popup.js" : "options.js"]) {
    if (!html.includes(asset)) throw new Error(`Missing local UI asset reference: ${asset} in ${path}`);
  }
}

const popup = await readFile("extension/popup.html", "utf8");
const options = await readFile("extension/options.html", "utf8");
if (/<select[^>]+id=["']mode["']/.test(popup) || /<select[^>]+id=["']mode["']/.test(options)) {
  throw new Error("Unsupported filtering modes must not be exposed in the UI");
}
if (!/Protection mode:<\/strong> Strict/.test(popup) || !/Protection mode:<\/strong> Strict/.test(options)) {
  throw new Error("The supported Strict mode must be clearly identified");
}

console.log("Static offline, permissions, classifier module, local UI assets, early-injection, and supported-mode checks passed.");
