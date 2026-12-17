import { cp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "esbuild";
const out = resolve("build/extension");
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(resolve("extension"), out, { recursive: true });
for (const entry of ["content", "popup", "options"]) {
  await build({ entryPoints: [resolve("extension", entry + ".js")], outfile: resolve(out, entry + ".js"), bundle: true, format: "iife", platform: "browser", target: ["safari15"] });
}
const manifest = JSON.parse(await readFile(resolve(out, "manifest.json"), "utf8"));
if (manifest.manifest_version !== 3) throw new Error("Expected Safari Web Extension manifest v3");
await writeFile(resolve(out, "BUILD-METADATA.json"), JSON.stringify({ offline: true }, null, 2));
console.log("Extension resources bundled and manifest validated.");
