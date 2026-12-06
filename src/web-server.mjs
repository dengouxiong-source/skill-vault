import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { resolveDataDir, loadSettings } from "./vault-core.mjs";
import { dispatchAppAction } from "./actions.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolveDataDir();

function parsePort() {
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--port=")) {
      const n = Number(arg.slice("--port=".length));
      if (n > 0 && n < 65536) return n;
    }
  }
  return Number(process.env.SKILL_VAULT_PORT) || 4173;
}

const noOpen = process.argv.includes("--no-open");

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 5 * 1024 * 1024) {
        reject(new Error("请求体过大"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

function openBrowser(url) {
  if (noOpen) return;
  try {
    if (process.platform === "win32") {
      spawn("cmd.exe", ["/c", "start", "", url], { detached: true, stdio: "ignore" }).unref();
    } else if (process.platform === "darwin") {
      spawn("open", [url], { detached: true, stdio: "ignore" }).unref();
    } else {
      spawn("xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
    }
  } catch {
    // ignore
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");

  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    try {
      const html = fs.readFileSync(path.resolve(__dirname, "app.html"), "utf8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
    } catch (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("未找到 dist/app.html，请先运行 npm run build");
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/call") {
    try {
      const raw = await readBody(req);
      const { name, arguments: args } = JSON.parse(raw || "{}");
      const data = await dispatchAppAction(DATA_DIR, name, args || {});
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, structuredContent: data }));
    } catch (err) {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: err?.message || "执行失败" }));
    }
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/download") {
    const fileName = path.basename(url.searchParams.get("file") || "");
    const settings = loadSettings(DATA_DIR);
    const full = path.join(settings.vaultDir, "_exports", fileName);
    if (!fileName.endsWith(".zip") || !fs.existsSync(full)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("文件不存在");
      return;
    }
    res.writeHead(200, {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`,
    });
    fs.createReadStream(full).pipe(res);
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: true, mode: "standalone-web" }));
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not Found");
});

const port = parsePort();
server.listen(port, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${port}`;
  console.log(`\n  [Skill 仓库 · 独立中文管理面板已启动]`);
  console.log(`  访问地址: ${url}`);
  console.log(`  支持 Antigravity / DeepSeek / 豆包 / Cursor / Claude Code`);
  console.log(`  按 Ctrl+C 可关闭服务\n`);
  openBrowser(url);
});
