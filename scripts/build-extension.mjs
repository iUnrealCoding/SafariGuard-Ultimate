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
    // NSFWJS + TF.js are large; keep names readable for debugging.
    minify: entry !== "content",
    logLevel: "warning",
    // Allow dynamic import of nsfwjs to be resolved at build time for content.
    mainFields: ["browser", "module", "main"]
  });
}

const manifest = JSON.parse(await readFile(resolve(out, "manifest.json"), "utf8"));
if (manifest.manifest_version !== 3) throw new Error("Expected Safari Web Extension manifest v3");
manifest.version = "1.1.0";
manifest.description = "Local Safari media filter with fail-closed covering and optional on-device NSFWJS classification.";
await writeFile(resolve(out, "manifest.json"), JSON.stringify(manifest, null, 2));
await writeFile(
  resolve(out, "BUILD-METADATA.json"),
  JSON.stringify({ offline: true, classifier: "nsfwjs-mobilenetv2", version: "1.1.0" }, null, 2)
);
console.log("Extension resources bundled and manifest validated (v1.1.0, NSFWJS)." );
