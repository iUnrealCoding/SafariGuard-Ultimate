import { cp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "esbuild";

const out = resolve("build/extension");
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(resolve("extension"), out, { recursive: true });

for (const entry of ["content", "popup", "options"]) {
  await build({
    entryPoints: [resolve("extension", entry + ".js")],
    outfile: resolve(out, entry + ".js"),
    bundle: true,
    format: "iife",
    platform: "browser",
    target: ["safari15"],
    minify: entry !== "content",
    logLevel: "warning",
    mainFields: ["browser", "module", "main"]
  });
}

const manifest = JSON.parse(await readFile(resolve(out, "manifest.json"), "utf8"));
if (manifest.manifest_version !== 3) throw new Error("Expected Safari Web Extension manifest v3");
manifest.version = "1.3.0";
manifest.description =
  "Best practical stacked local adult-content protection: fail-closed covering, NSFWJS MobileNetV2Mid, URL heuristics, domain lists, strictness presets.";
await writeFile(resolve(out, "manifest.json"), JSON.stringify(manifest, null, 2));
await writeFile(
  resolve(out, "BUILD-METADATA.json"),
  JSON.stringify(
    {
      offline: true,
      classifier: "nsfwjs-mobilenetv2mid-multisignal",
      version: "1.3.0",
      strictnessDefault: "maximum",
      signals: ["cover-first", "url-heuristic", "nsfwjs", "domain-blocklist", "allowlist"]
    },
    null,
    2
  )
);
console.log("Extension resources bundled and manifest validated (v1.3.0 best stack).");
