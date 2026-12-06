import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, "dist");
fs.mkdirSync(distDir, { recursive: true });

// 1. Bundle browser UI into a single self-contained HTML file (MCP App + Standalone Web dual-mode)
const uiResult = await esbuild.build({
  entryPoints: [path.join(__dirname, "src", "app.ts")],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  write: false,
});

const jsBundle = uiResult.outputFiles[0].text.replace(/<\/script>/gi, "<\\/script>");
const template = fs.readFileSync(path.join(__dirname, "src", "template.html"), "utf8");
const finalHtml = template.replace("/*__INLINE_APP_BUNDLE__*/", () => jsBundle);
fs.writeFileSync(path.join(distDir, "app.html"), finalHtml, "utf8");

const nodeBanner = {
  js: 'import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);',
};

// 2. Bundle MCP server, Standalone Web server & SessionStart hook
await esbuild.build({
  entryPoints: [path.join(__dirname, "src", "server.mjs")],
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  outfile: path.join(distDir, "server.mjs"),
  banner: nodeBanner,
});

await esbuild.build({
  entryPoints: [path.join(__dirname, "src", "web-server.mjs")],
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  outfile: path.join(distDir, "web-server.mjs"),
  banner: nodeBanner,
});

await esbuild.build({
  entryPoints: [path.join(__dirname, "src", "session-hook.mjs")],
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  outfile: path.join(distDir, "session-hook.mjs"),
});

const htmlKb = (Buffer.byteLength(finalHtml, "utf8") / 1024).toFixed(1);
console.log(
  `Build complete: dist/app.html (${htmlKb} KB), dist/server.mjs, dist/web-server.mjs, dist/session-hook.mjs`
);
