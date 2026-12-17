import { readFile, access } from "node:fs/promises";
const manifest = JSON.parse(await readFile("extension/manifest.json", "utf8"));
if (manifest.manifest_version !== 3) throw new Error("Manifest must be v3");
for (const path of ["extension/content.js", "extension/policy.js", "extension/styles.css", "extension/popup.html", "extension/options.html"]) await access(path);
const source = await readFile("extension/content.js", "utf8");
if (/https?:\/\//i.test(source)) throw new Error("Unexpected hard-coded network URL");
console.log("Static offline checks passed.");
