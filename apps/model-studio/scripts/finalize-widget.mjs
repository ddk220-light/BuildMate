// Post-build step for the embeddable widget:
//  - minifies dist/widget.js (the tiny loader copied from public/)
//  - stamps it with the content hash of dist/widget-app.js, so the loader URL stays stable
//    (/widget.js, 5-min cache) while the app bundle is fetched as /widget-app.js?v=<hash> (immutable cache)
//  - prints gzip sizes
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { transform } from "esbuild";

const dist = new URL("../dist/", import.meta.url);
const appPath = new URL("widget-app.js", dist);
const loaderPath = new URL("widget.js", dist);
if (!existsSync(appPath) || !existsSync(loaderPath)) {
  console.error("finalize-widget: dist/widget-app.js or dist/widget.js missing");
  process.exit(1);
}
const app = readFileSync(appPath);
const hash = createHash("sha256").update(app).digest("hex").slice(0, 10);
const src = readFileSync(loaderPath, "utf8").replace("__BM_APP_VERSION__", hash);
const out = await transform(src, { minify: true, target: "es2017", legalComments: "inline" });
writeFileSync(loaderPath, out.code);
writeFileSync(new URL("widget-version.json", dist), JSON.stringify({ app_version: hash, built_at: new Date().toISOString() }) + "\n");

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const loader = readFileSync(loaderPath);
console.log(`widget.js      ${kb(loader.length)} raw · ${kb(gzipSync(loader).length)} gzip`);
console.log(`widget-app.js  ${kb(app.length)} raw · ${kb(gzipSync(app).length)} gzip · v=${hash}`);
if (gzipSync(loader).length > 4096) {
  console.error("finalize-widget: widget.js exceeds the 4 KB gzip budget");
  process.exit(1);
}
