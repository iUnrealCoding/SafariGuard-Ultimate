import { readFile, access } from "node:fs/promises";

const manifest = JSON.parse(await readFile("extension/manifest.json", "utf8"));
if (manifest.manifest_version !== 3) throw new Error("Manifest must be v3");
if (!manifest.permissions.includes("storage")) throw new Error("storage permission required");
if (!manifest.host_permissions.includes("<all_urls>")) throw new Error("<all_urls> required");
if (!manifest.content_scripts.some(s => s.run_at === "document_start" && s.all_frames === true)) {
  throw new Error("content script must run document_start all_frames");
}

for (const path of [
  "extension/content.js", "extension/policy.js", "extension/classifier.js",
  "extension/styles.css", "extension/ui.css",
  "extension/popup.html", "extension/popup.js", "extension/options.html", "extension/options.js"
]) await access(path);

const classifier = await readFile("extension/classifier.js", "utf8");
if (!classifier.includes("nsfwjs") || !classifier.includes("classifyImageElement")) {
  throw new Error("classifier must expose NSFW path");
}
if (!classifier.includes("sightengine")) {
  throw new Error("classifier should support optional Sightengine cloud path");
}

const policy = await readFile("extension/policy.js", "utf8");
if (!policy.includes("selective") || !policy.includes("onUnknown")) {
  throw new Error("policy must support selective mode and onUnknown");
}

const popup = await readFile("extension/popup.html", "utf8");
const options = await readFile("extension/options.html", "utf8");
if (!/Protection mode:<\/strong> Strict/.test(popup) || !/Protection mode:<\/strong> Strict/.test(options)) {
  throw new Error("Strict protection label must remain visible");
}

console.log("Verify passed for selective hybrid classifier stack.");
