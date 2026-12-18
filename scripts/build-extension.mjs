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
manifest.version = "1.4.1";
await writeFile(resolve(out, "manifest.json"), JSON.stringify(manifest, null, 2));
await writeFile(
  resolve(out, "BUILD-METADATA.json"),
  JSON.stringify({
    version: "1.4.1",
    filterModeDefault: "selective",
    cloud: ["cloudflare-worker", "sightengine"],
    onUnknownDefault: "reveal"
  }, null, 2)
);
console.log("Extension bundled v1.4.1 with Cloudflare support.");
