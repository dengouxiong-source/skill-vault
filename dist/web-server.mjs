import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);

// C:/Users/ADMIN/.gemini/config/plugins/skill-vault/src/web-server.mjs
import http from "node:http";
import fs3 from "node:fs";
import path2 from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";
import { spawn } from "node:child_process";

// C:/Users/ADMIN/.gemini/config/plugins/skill-vault/src/vault-core.mjs
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
var execFileAsync = promisify(execFile);
var VAULT_LINK_DIR_NAME = "skill-vault-link";
var VAULT_LINK_TILDE_PATH = `~/.gemini/${VAULT_LINK_DIR_NAME}`;
var SKIP_DIRS = /* @__PURE__ */ new Set([".git", "node_modules", "__pycache__", ".venv", ".next", ".turbo"]);
var BUILTIN_PACK_META = {
  "cine-studio": {
    title: "Cine Studio AI \u5F71\u89C6\u5BFC\u6F14\u5168\u5957",
    description: "AI \u77ED\u5267\u4E0E\u6F2B\u5267\u5BFC\u6F14\u5168\u6D41\u7A0B\u5957\u4EF6\uFF1A\u5267\u672C\u89C4\u5212\u3001\u524D\u671F\u8D44\u4EA7\u3001\u5206\u955C\u3001\u8868\u6F14\u6253\u620F\u3001\u63D0\u793A\u8BCD\u4E0E\u53C2\u8003\u901F\u67E5\u3002",
    category: "\u521B\u4F5C\u4E0E\u5F71\u89C6"
  },
  "antigravity-flow": {
    title: "Google Flow \u89C6\u9891\u751F\u6210\u5957\u4EF6",
    description: "\u901A\u8FC7\u5185\u7F6E\u6D4F\u89C8\u5668\u64CD\u4F5C Google Flow \u8FDB\u884C\u955C\u5934\u89C4\u5212\u3001\u7D20\u6750\u51C6\u5907\u4E0E\u89C6\u9891\u751F\u6210\u3002",
    category: "\u521B\u4F5C\u4E0E\u5F71\u89C6"
  },
  "video-shotcraft": {
    title: "VibeCoding \u521B\u610F\u52A8\u753B\u955C\u5934\u5E93",
    description: "\u57FA\u4E8E Remotion \u7684 201 \u79CD\u89C6\u89C9\u98CE\u683C\u4E0E 124 \u79CD\u955C\u5934\u8FD0\u52A8\u6A21\u677F\u5E93\u3002",
    category: "\u521B\u4F5C\u4E0E\u5F71\u89C6"
  },
  multiplane: {
    title: "Multiplane HTML \u89C6\u9891\u6E32\u67D3\u5668",
    description: "\u5C06 HTML \u52A8\u753B\u955C\u5934\u65E0\u5934\u6E32\u67D3\u4E3A\u786E\u5B9A\u5E27\u7387 MP4 \u89C6\u9891\u3002",
    category: "\u521B\u4F5C\u4E0E\u5F71\u89C6"
  },
  earshot: {
    title: "Earshot \u97F3\u6548\u751F\u6210\u4E0E\u542C\u89C9\u5206\u6790",
    description: "\u7528\u6587\u5B57\u751F\u6210\u62DF\u97F3/\u73AF\u5883/\u5F71\u89C6/UI \u97F3\u6548\uFF0C\u5E76\u5BF9\u97F3\u9891\u8FDB\u884C\u542C\u6D4B\u5206\u6790\u3002",
    category: "\u97F3\u9891\u4E0E\u97F3\u6548"
  },
  cloudflare: {
    title: "Cloudflare \u4E91\u5F00\u53D1\u5168\u5957\u6280\u80FD",
    description: "Cloudflare Workers\u3001Durable Objects\u3001Wrangler\u3001Next.js \u90E8\u7F72\u4E0E\u6027\u80FD\u8C03\u4F18\u5168\u5957\u5F00\u53D1\u89C4\u8303\u3002",
    category: "\u5F00\u53D1\u4E0E\u90E8\u7F72"
  },
  "chrome-devtools-plugin": {
    title: "Chrome DevTools \u7F51\u9875\u8C03\u8BD5\u5957\u4EF6",
    description: "\u6D4F\u89C8\u5668\u81EA\u52A8\u5316\u3001LCP \u6027\u80FD\u4F18\u5316\u3001\u5185\u5B58\u6CC4\u6F0F\u6392\u67E5\u3001Cookie \u4E0E\u65E0\u969C\u788D\u8C03\u8BD5\u3002",
    category: "\u5F00\u53D1\u4E0E\u90E8\u7F72"
  },
  "agy-fast": {
    title: "AGY-Fast \u6279\u91CF\u5DE5\u5177\u52A0\u901F",
    description: "\u901A\u8FC7\u6279\u91CF\u641C\u7D22\u3001\u591A\u5904\u539F\u5B50\u7F16\u8F91\u4E0E\u5E76\u884C\u6821\u9A8C\u51CF\u5C11 Antigravity \u5EF6\u8FDF\u4E0E\u5DE5\u5177\u8F6E\u6B21\u3002",
    category: "\u6548\u7387\u4E0E\u4F18\u5316"
  },
  "chuanban-antigravity-themes": {
    title: "\u4F20\u677F Antigravity \u4E3B\u9898\u5408\u96C6",
    description: "8 \u5957\u6696\u7EB8\u6742\u5FD7\u611F\u4E0E\u4F4E\u9971\u548C\u690D\u7269\u8272\u7CFB\u4E3B\u9898\u76AE\u80A4\u3002",
    category: "\u754C\u9762\u4E3B\u9898"
  },
  "chuanban-token-analytics": {
    title: "Token \u6D88\u8017\u79BB\u7EBF\u5206\u6790\u9762\u677F",
    description: "\u672C\u5730 SQLite \u79BB\u7EBF\u8BFB\u53D6\u4E0E\u53EF\u89C6\u5316\u5206\u6790 Token \u4F7F\u7528\u8D8B\u52BF\u3002",
    category: "\u6548\u7387\u4E0E\u4F18\u5316"
  },
  "google-gemini/demolab": {
    title: "Google Gemini DemoLab \u5B98\u65B9\u5957\u4EF6",
    description: "\u8C37\u6B4C Gemini \u56E2\u961F\u5F00\u6E90\u7684\u6DF1\u5EA6\u7814\u7A76\uFF08deep-research\uFF09\u4E0E\u9AD8\u8D28\u611F\u524D\u7AEF\u8BBE\u8BA1\uFF08gemini-frontend-design\uFF09\u6280\u80FD\u3002",
    category: "\u5B98\u65B9\u5957\u4EF6"
  },
  "google-gemini/gemini-skills": {
    title: "Google Gemini API \u5B98\u65B9\u5F00\u53D1\u5957\u4EF6",
    description: "\u8C37\u6B4C\u5B98\u65B9 Gemini SDK\u3001Live API\u3001Omni \u591A\u6A21\u6001\u4E0E CLI \u5F00\u53D1\u89C4\u8303\u3002",
    category: "\u5B98\u65B9\u5957\u4EF6"
  },
  "global-loose": {
    title: "\u672C\u5730\u81EA\u5B9A\u4E49\u6280\u80FD",
    description: "\u672C\u673A\u81EA\u5B9A\u4E49\u4E0E\u5B66\u4E60\u6C89\u6DC0\u7684\u672C\u5730 Skill\u3002",
    category: "\u72EC\u7ACB\u6280\u80FD"
  },
  manual: {
    title: "\u624B\u52A8\u653E\u5165\u7684\u72EC\u7ACB\u6280\u80FD",
    description: "\u76F4\u63A5\u5B58\u653E\u5728\u7EDF\u4E00\u4ED3\u5E93\u6839\u76EE\u5F55\u4E0B\u7684\u72EC\u7ACB Skill\u3002",
    category: "\u72EC\u7ACB\u6280\u80FD"
  },
  "local-import": {
    title: "\u672C\u5730\u5BFC\u5165\u6280\u80FD\u5305",
    description: "\u4ECE\u672C\u5730\u6587\u4EF6\u5939\u5BFC\u5165\u5230\u7EDF\u4E00\u4ED3\u5E93\u7684 Skill\u3002",
    category: "\u72EC\u7ACB\u6280\u80FD"
  }
};
function getHomeGeminiDir() {
  if (process.env.SKILL_VAULT_GEMINI_DIR && process.env.SKILL_VAULT_GEMINI_DIR.trim()) {
    return path.resolve(process.env.SKILL_VAULT_GEMINI_DIR.trim());
  }
  return path.join(os.homedir(), ".gemini");
}
function getDefaultVaultDir() {
  return path.join(getHomeGeminiDir(), "skill-vault");
}
function getVaultLinkFsPath() {
  return path.join(getHomeGeminiDir(), VAULT_LINK_DIR_NAME);
}
function resolveDataDir(cliDataDir) {
  const dir = cliDataDir || process.env.PLUGIN_DATA || path.join(getHomeGeminiDir(), "skill-vault-data");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
function normalizeFsPath(p) {
  if (!p) return "";
  let cleaned = String(p).trim().replace(/^["']|["']$/g, "");
  if (cleaned.startsWith("file:///")) {
    cleaned = decodeURIComponent(cleaned.slice(8));
    if (process.platform !== "win32" && !cleaned.startsWith("/")) {
      cleaned = "/" + cleaned;
    }
  }
  if (cleaned.startsWith("~/") || cleaned.startsWith("~\\")) {
    cleaned = path.join(os.homedir(), cleaned.slice(2));
  }
  return path.resolve(cleaned);
}
function samePath(a, b) {
  if (!a || !b) return false;
  const na = normalizeFsPath(a);
  const nb = normalizeFsPath(b);
  return process.platform === "win32" ? na.toLowerCase() === nb.toLowerCase() : na === nb;
}
function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8");
      const clean = raw.replace(/^\uFEFF/, "").replace(/^\s*\/\/.*$/gm, "");
      return JSON.parse(clean);
    }
  } catch {
  }
  return fallback;
}
function loadSettings(dataDir) {
  const file = path.join(dataDir, "settings.json");
  const fallbackFile = path.join(getHomeGeminiDir(), "skill-vault-data", "settings.json");
  let parsed = readJsonSafe(file, null);
  if (!parsed && file !== fallbackFile) {
    parsed = readJsonSafe(fallbackFile, null);
  }
  const vaultDir = parsed && typeof parsed.vaultDir === "string" && parsed.vaultDir.trim() ? normalizeFsPath(parsed.vaultDir) : detectExistingVaultDir();
  return {
    ...parsed || {},
    vaultDir
  };
}
function detectExistingVaultDir() {
  const linkPath = getVaultLinkFsPath();
  try {
    if (fs.existsSync(linkPath)) {
      return fs.realpathSync(linkPath);
    }
  } catch {
  }
  return getDefaultVaultDir();
}
function saveSettings(dataDir, nextSettings) {
  fs.mkdirSync(dataDir, { recursive: true });
  const current = loadSettings(dataDir);
  const merged = {
    ...current,
    ...nextSettings,
    vaultDir: normalizeFsPath(nextSettings.vaultDir || current.vaultDir || getDefaultVaultDir())
  };
  fs.mkdirSync(merged.vaultDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, "settings.json"), JSON.stringify(merged, null, 2), "utf8");
  const sharedDir = path.join(getHomeGeminiDir(), "skill-vault-data");
  if (!samePath(sharedDir, dataDir)) {
    fs.mkdirSync(sharedDir, { recursive: true });
    fs.writeFileSync(path.join(sharedDir, "settings.json"), JSON.stringify(merged, null, 2), "utf8");
  }
  ensureVaultLink(merged.vaultDir);
  return merged;
}
function ensureVaultLink(vaultDir) {
  const target = normalizeFsPath(vaultDir);
  fs.mkdirSync(target, { recursive: true });
  const linkPath = getVaultLinkFsPath();
  try {
    const stat = fs.lstatSync(linkPath);
    if (stat.isSymbolicLink() || stat.isDirectory()) {
      try {
        const resolved = fs.realpathSync(linkPath);
        if (samePath(resolved, target)) {
          return { ok: true, linkPath, target };
        }
      } catch {
      }
      if (process.platform === "win32") {
        execFileSync("cmd.exe", ["/c", "rmdir", linkPath], { stdio: "ignore" });
      } else {
        fs.rmSync(linkPath, { recursive: true, force: true });
      }
    }
  } catch {
  }
  fs.mkdirSync(path.dirname(linkPath), { recursive: true });
  if (process.platform === "win32") {
    execFileSync("cmd.exe", ["/c", "mklink", "/J", linkPath, target], { stdio: "ignore" });
  } else {
    fs.symlinkSync(target, linkPath, "dir");
  }
  return { ok: true, linkPath, target };
}
function getWorkspacesFile(dataDir) {
  const sharedDir = path.join(getHomeGeminiDir(), "skill-vault-data");
  fs.mkdirSync(sharedDir, { recursive: true });
  return path.join(sharedDir, "workspaces.json");
}
function loadWorkspaces(dataDir) {
  const file = getWorkspacesFile(dataDir);
  const parsed = readJsonSafe(file, { workspaces: [] });
  if (Array.isArray(parsed?.workspaces)) {
    return parsed.workspaces.filter((w) => w && typeof w.path === "string" && fs.existsSync(w.path));
  }
  return [];
}
function saveWorkspaces(dataDir, workspaces) {
  const file = getWorkspacesFile(dataDir);
  fs.writeFileSync(file, JSON.stringify({ workspaces }, null, 2), "utf8");
}
function recordWorkspace(dataDir, wsPath) {
  if (!wsPath) return loadWorkspaces(dataDir);
  const norm = normalizeFsPath(wsPath);
  if (!fs.existsSync(norm)) return loadWorkspaces(dataDir);
  const list = loadWorkspaces(dataDir).filter((w) => !samePath(w.path, norm));
  const entry = {
    path: norm,
    name: path.basename(norm) || norm,
    lastOpenedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  const next = [entry, ...list].slice(0, 30);
  saveWorkspaces(dataDir, next);
  return next;
}
function removeWorkspaceRecord(dataDir, wsPath) {
  const norm = normalizeFsPath(wsPath);
  const next = loadWorkspaces(dataDir).filter((w) => !samePath(w.path, norm));
  saveWorkspaces(dataDir, next);
  return next;
}
function loadVaultRegistry(vaultDir) {
  const file = path.join(vaultDir, ".vault-registry.json");
  const parsed = readJsonSafe(file, null);
  return {
    version: 2,
    skills: parsed?.skills && typeof parsed.skills === "object" ? parsed.skills : {},
    packAliases: parsed?.packAliases && typeof parsed.packAliases === "object" ? parsed.packAliases : {},
    presets: Array.isArray(parsed?.presets) ? parsed.presets : [],
    extensionUpstream: parsed?.extensionUpstream && typeof parsed.extensionUpstream === "object" ? parsed.extensionUpstream : {}
  };
}
function saveVaultRegistry(vaultDir, registry) {
  fs.mkdirSync(vaultDir, { recursive: true });
  const file = path.join(vaultDir, ".vault-registry.json");
  const tmpFile = path.join(
    vaultDir,
    `.vault-registry.${process.pid}.${Date.now()}.${crypto.randomBytes(3).toString("hex")}.tmp`
  );
  const content = JSON.stringify(registry, null, 2);
  fs.writeFileSync(tmpFile, content, "utf8");
  try {
    fs.renameSync(tmpFile, file);
  } catch {
    fs.writeFileSync(file, content, "utf8");
    try {
      fs.rmSync(tmpFile, { force: true });
    } catch {
    }
  }
}
function estimateTokens(text) {
  if (!text) return 0;
  let cjk = 0;
  let other = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code >= 19968 && code <= 40959 || code >= 12288 && code <= 12351 || code >= 65280 && code <= 65519) {
      cjk++;
    } else {
      other++;
    }
  }
  return Math.max(1, Math.round(cjk * 1.3 + other / 4));
}
function parseSkillFrontmatter(mdText, fallbackName) {
  const result = { name: fallbackName, description: "", version: "" };
  if (!mdText) return result;
  const normalized = mdText.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return result;
  const lines = match[1].split("\n");
  let currentKey = null;
  let blockMode = null;
  let blockLines = [];
  let inMetadata = false;
  const flushBlock = () => {
    if (currentKey && blockLines.length > 0) {
      const joined = blockMode === "folded" ? blockLines.map((l) => l.trim()).join(" ").trim() : blockLines.join("\n").trim();
      if (currentKey === "name" && joined) result.name = joined;
      if (currentKey === "description") result.description = joined;
      if (currentKey === "version" && joined) result.version = joined.replace(/^["']|["']$/g, "");
    }
    currentKey = null;
    blockMode = null;
    blockLines = [];
  };
  for (const line of lines) {
    if (inMetadata && (line.startsWith("  ") || line.startsWith("	"))) {
      const subKv = line.trim().match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
      if (subKv && subKv[1].toLowerCase() === "version" && !result.version) {
        const v = subKv[2].trim().replace(/^["']|["']$/g, "");
        if (v) result.version = v;
      }
      continue;
    }
    if (currentKey && (line.startsWith("  ") || line.startsWith("	") || line.trim() === "")) {
      blockLines.push(line.replace(/^\s+/, ""));
      continue;
    }
    flushBlock();
    inMetadata = false;
    const kv = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    const rawVal = kv[2].trim();
    if (key === "metadata" && rawVal === "") {
      inMetadata = true;
      continue;
    }
    if (key !== "name" && key !== "description" && key !== "version") continue;
    if (rawVal === ">" || rawVal === ">-" || rawVal === "|-" || rawVal === "|") {
      currentKey = key;
      blockMode = rawVal.startsWith(">") ? "folded" : "literal";
      blockLines = [];
    } else if (rawVal === "") {
      currentKey = key;
      blockMode = "folded";
      blockLines = [];
    } else {
      const unquoted = rawVal.replace(/^["']|["']$/g, "");
      if (key === "name") result.name = unquoted;
      if (key === "description") result.description = unquoted;
      if (key === "version" && unquoted) result.version = unquoted;
    }
  }
  flushBlock();
  return result;
}
function countFilesShallow(dirPath, maxCount = 200) {
  let count = 0;
  const stack = [dirPath];
  while (stack.length > 0 && count < maxCount) {
    const cur = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (SKIP_DIRS.has(e.name)) continue;
      if (e.isDirectory()) stack.push(path.join(cur, e.name));
      else {
        count++;
        if (count >= maxCount) break;
      }
    }
  }
  return count;
}
function findAgyCliPath() {
  const candidates = process.platform === "win32" ? [
    path.join(getHomeGeminiDir(), "bin", "agy.exe"),
    path.join(getHomeGeminiDir(), "bin", "agy.cmd"),
    "agy.exe",
    "agy"
  ] : [path.join(getHomeGeminiDir(), "bin", "agy"), "/usr/local/bin/agy", "agy"];
  for (const c of candidates) {
    if (path.isAbsolute(c)) {
      if (fs.existsSync(c)) return c;
    } else {
      try {
        execFileSync(c, ["--version"], { stdio: "ignore", timeout: 3e3 });
        return c;
      } catch {
      }
    }
  }
  return "";
}
function toggleInstalledExtension(pluginName, enabled) {
  const safe = String(pluginName || "").trim();
  if (!safe || safe === "skill-vault" || safe.includes("/") || safe.includes("\\") || safe.includes("..")) {
    throw new Error("\u4E0D\u5141\u8BB8\u5207\u6362\u6B64\u6269\u5C55\u72B6\u6001");
  }
  const agyBin = findAgyCliPath();
  if (!agyBin) {
    throw new Error("\u672A\u627E\u5230 Antigravity \u5B98\u65B9 CLI\uFF08agy\uFF09\uFF0C\u8BF7\u5728 Antigravity\u300C\u6280\u80FD\u4E0E\u81EA\u5B9A\u4E49 \u2192 \u5DF2\u5B89\u88C5\u300D\u9875\u624B\u52A8\u5207\u6362");
  }
  const subCmd = enabled ? "enable" : "disable";
  execFileSync(agyBin, ["plugin", subCmd, safe], { stdio: "pipe", timeout: 15e3 });
  return { name: safe, enabled: Boolean(enabled) };
}
function normalizeGithubUrl(raw) {
  if (!raw) return "";
  let val = typeof raw === "object" && raw !== null ? raw.url || "" : String(raw);
  val = val.trim();
  if (!val) return "";
  const ssh = val.match(/^git@github\.com:([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?$/i);
  if (ssh) return `https://github.com/${ssh[1]}`;
  const short = val.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?$/);
  if (short) return `https://github.com/${short[1]}/${short[2]}`;
  val = val.replace(/^git\+/i, "");
  if (/^https?:\/\/github\.com\//i.test(val)) {
    return val.replace(/\.git$/i, "").replace(/#.*$/, "");
  }
  return "";
}
function extractPluginGithubUrl(pluginDir, manifest) {
  const fromManifest = normalizeGithubUrl(manifest?.repository) || normalizeGithubUrl(manifest?.homepage);
  if (fromManifest) return fromManifest;
  const pkg = readJsonSafe(path.join(pluginDir, "package.json"), null);
  const fromPkg = normalizeGithubUrl(pkg?.repository) || normalizeGithubUrl(pkg?.homepage);
  if (fromPkg) return fromPkg;
  const receipt = readJsonSafe(path.join(pluginDir, ".agy-market-receipt.json"), null);
  const fromReceipt = normalizeGithubUrl(receipt?.repositoryUrl) || normalizeGithubUrl(receipt?.githubSource?.inputUrl);
  if (fromReceipt) return fromReceipt;
  const gitCfg = path.join(pluginDir, ".git", "config");
  if (fs.existsSync(gitCfg)) {
    try {
      const m = fs.readFileSync(gitCfg, "utf8").match(/url\s*=\s*(.+)/);
      const fromGit = normalizeGithubUrl(m?.[1]);
      if (fromGit) return fromGit;
    } catch {
    }
  }
  return "";
}
function getVaultBackupRepoKey(vaultDir) {
  if (!vaultDir) return "";
  try {
    const gitCfg = path.join(normalizeFsPath(vaultDir), ".git", "config");
    if (!fs.existsSync(gitCfg)) return "";
    const text = fs.readFileSync(gitCfg, "utf8");
    const m = text.match(/\[remote\s+"origin"\][\s\S]*?url\s*=\s*(.+)/i) || text.match(/url\s*=\s*(.+)/);
    if (!m?.[1]) return "";
    const parsed = tryParseGitHubInput(m[1].trim());
    return parsed?.repoKey || "";
  } catch {
    return "";
  }
}
function readLocalExtensionCommit(pluginDir, regEntry = null) {
  const tracked = String(regEntry?.commit || "").trim();
  if (/^[0-9a-f]{7,40}$/i.test(tracked)) return tracked;
  if (pluginDir && fs.existsSync(path.join(pluginDir, ".git"))) {
    try {
      const out = execFileSync("git", ["-C", pluginDir, "rev-parse", "HEAD"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 4e3
      }).trim();
      if (/^[0-9a-f]{40}$/i.test(out)) return out;
    } catch {
    }
  }
  const receipt = readJsonSafe(path.join(pluginDir, ".agy-market-receipt.json"), null);
  const receiptSha = String(receipt?.commitSha || "").trim();
  if (/^[0-9a-f]{7,40}$/i.test(receiptSha)) return receiptSha;
  return "";
}
function collectExtensionUpstreamSource(ext, registry = null, excludedRepoKey = "") {
  if (!ext || ext.dirName === "skill-vault" || ext.isOfficial) return null;
  const parsed = tryParseGitHubInput(ext.githubUrl || "");
  if (!parsed) return null;
  if (excludedRepoKey && parsed.repoKey === excludedRepoKey) return null;
  const regEntry = registry?.extensionUpstream?.[ext.dirName] || null;
  const branch = String(regEntry?.branch || parsed.branch || "").trim();
  const localCommit = readLocalExtensionCommit(ext.pluginPath, regEntry);
  return {
    sourceKey: `ext:${ext.dirName}#${parsed.repoKey}#${branch || "HEAD"}`,
    extDirName: ext.dirName,
    repoSlug: parsed.repoSlug,
    repoKey: parsed.repoKey,
    repoUrl: parsed.repoUrl,
    displayUrl: parsed.displayUrl,
    originUrl: ext.githubUrl || parsed.displayUrl,
    branch,
    localCommit,
    localCommitShort: localCommit ? localCommit.slice(0, 7) : "",
    lastUpdatedAt: regEntry?.updatedAt || ""
  };
}
function scanInstalledExtensions(vaultSkillSet = /* @__PURE__ */ new Set(), vaultDir = "") {
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  const agyBin = findAgyCliPath();
  const registry = vaultDir ? loadVaultRegistry(normalizeFsPath(vaultDir)) : null;
  const backupRepoKey = getVaultBackupRepoKey(vaultDir);
  const cliInfoMap = /* @__PURE__ */ new Map();
  if (agyBin) {
    try {
      const out = execFileSync(agyBin, ["plugin", "list", "--json"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 8e3
      });
      const arr = JSON.parse(out);
      if (Array.isArray(arr)) {
        for (const item of arr) {
          if (item?.name) cliInfoMap.set(item.name, item);
          if (item?.path) cliInfoMap.set(path.basename(item.path), item);
        }
      }
    } catch {
    }
  }
  const configJsonPath = path.join(getHomeGeminiDir(), "config", "config.json");
  const configJson = readJsonSafe(configJsonPath, {});
  const pluginStates = configJson?.plugins && typeof configJson.plugins === "object" ? configJson.plugins : {};
  if (!fs.existsSync(pluginsRoot)) return [];
  const extensions = [];
  for (const entry of fs.readdirSync(pluginsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const dirName = entry.name;
    const fullDir = path.join(pluginsRoot, dirName);
    const manifest = readJsonSafe(path.join(fullDir, "plugin.json"), {});
    const pkgJson = readJsonSafe(path.join(fullDir, "package.json"), {});
    const builtin = BUILTIN_PACK_META[dirName] || {};
    const cliInfo = cliInfoMap.get(dirName) || cliInfoMap.get(manifest.name) || null;
    const skillsDir = path.join(fullDir, "skills");
    const skillNames = [];
    if (fs.existsSync(skillsDir)) {
      for (const s of fs.readdirSync(skillsDir, { withFileTypes: true })) {
        if (s.isDirectory() && fs.existsSync(path.join(skillsDir, s.name, "SKILL.md"))) {
          skillNames.push(s.name);
        }
      }
    }
    const hasMcp = Array.isArray(cliInfo?.mcpServers) && cliInfo.mcpServers.length > 0 || fs.existsSync(path.join(fullDir, "mcp_config.json"));
    const hasHooks = Array.isArray(cliInfo?.hooks) && cliInfo.hooks.length > 0 || fs.existsSync(path.join(fullDir, "hooks.json"));
    const hasRules = Array.isArray(cliInfo?.rules) && cliInfo.rules.length > 0 || fs.existsSync(path.join(fullDir, "rules"));
    const hasSidecars = fs.existsSync(path.join(fullDir, "sidecars")) || fs.existsSync(path.join(fullDir, "sidecars.json"));
    let enabled = manifest.disabled ? false : true;
    if (typeof cliInfo?.enabled === "boolean") {
      enabled = cliInfo.enabled;
    } else if (pluginStates[dirName] && typeof pluginStates[dirName].enabled === "boolean") {
      enabled = pluginStates[dirName].enabled;
    }
    let kind = "\u6280\u80FD\u5957\u4EF6";
    if (dirName.includes("theme")) kind = "\u754C\u9762\u4E3B\u9898";
    else if (hasSidecars && skillNames.length === 0) kind = "\u4FA7\u8FB9\u680F\u9762\u677F";
    else if ((hasMcp || hasRules || hasHooks) && skillNames.length === 0) kind = "\u6548\u7387\u4E0E\u5DE5\u5177";
    else if (hasMcp && skillNames.length > 0) kind = "\u6280\u80FD + MCP \u6269\u5C55";
    const allSkillsInVault = skillNames.length > 0 && skillNames.every((s) => vaultSkillSet.has(s));
    const isPureSkillRedundant = allSkillsInVault && !hasMcp && !hasSidecars && !dirName.includes("theme") && dirName !== "skill-vault";
    const marketplaceSource = String(cliInfo?.source || "");
    const isOfficial = marketplaceSource.startsWith("antigravity-plugins-") || dirName === "chrome-devtools-plugin" || dirName === "cloudflare";
    const githubUrl = extractPluginGithubUrl(fullDir, manifest);
    const extBase = {
      dirName,
      name: manifest.name || dirName,
      cliName: cliInfo?.name || manifest.name || dirName,
      title: builtin.title || manifest.displayName || manifest.name || dirName,
      description: builtin.description || manifest.description || "",
      rawDescription: manifest.description || "",
      version: String(manifest.version || pkgJson?.version || "").trim(),
      githubUrl,
      marketplaceSource,
      isOfficial,
      kind,
      enabled,
      canToggle: Boolean(agyBin) && dirName !== "skill-vault",
      skillCount: skillNames.length,
      skillNames,
      allSkillsInVault,
      isPureSkillRedundant,
      hasMcp,
      hasHooks,
      hasRules,
      hasSidecars,
      pluginPath: fullDir
    };
    const upstreamSource = collectExtensionUpstreamSource(extBase, registry, backupRepoKey);
    extensions.push({
      ...extBase,
      upstreamSource
    });
  }
  extensions.sort((a, b) => Number(b.enabled) - Number(a.enabled) || a.title.localeCompare(b.title, "zh-CN"));
  return extensions;
}
var ANTIGRAVITY_ONLY_SOURCES = {
  "antigravity-flow": "\u4F9D\u8D56 Antigravity \u5185\u7F6E\u6D4F\u89C8\u5668\u81EA\u52A8\u5316\u64CD\u4F5C Google Flow",
  earshot: "\u4F9D\u8D56\u672C\u5730 Earshot MCP \u670D\u52A1\u5668\u751F\u6210\u4E0E\u5206\u6790\u97F3\u9891",
  "chrome-devtools-plugin": "\u4F9D\u8D56\u672C\u5730 Chrome DevTools MCP \u63A7\u5236\u6D4F\u89C8\u5668\u8C03\u8BD5",
  "skill-vault": "Skill \u4ED3\u5E93\u81EA\u8EAB\u7BA1\u7406\u63D2\u4EF6",
  "agy-fast": "Antigravity \u4E13\u5C5E\u6279\u91CF\u5DE5\u5177\u52A0\u901F\u6269\u5C55",
  "chuanban-antigravity-themes": "Antigravity \u4E13\u5C5E\u754C\u9762\u4E3B\u9898\u63D2\u4EF6",
  "chuanban-token-analytics": "Antigravity \u4E13\u5C5E\u672C\u5730 Token \u5206\u6790\u4FA7\u8FB9\u680F"
};
function checkCrossAiCompatibility(dirName, source, mdText) {
  if (ANTIGRAVITY_ONLY_SOURCES[source]) {
    return { exportable: false, reason: ANTIGRAVITY_ONLY_SOURCES[source] };
  }
  const text = String(mdText || "");
  if (/customization:\/\/|sidecar:\/\//i.test(text)) {
    return { exportable: false, reason: "\u4F9D\u8D56 Antigravity \u4E13\u5C5E\u754C\u9762\u534F\u8BAE\uFF08customization:// / sidecar://\uFF09" };
  }
  if (/browser_subagent|browser_sandbox|invoke_subagent/i.test(text)) {
    return { exportable: false, reason: "\u4F9D\u8D56 Antigravity \u5185\u7F6E\u5B50\u4EE3\u7406\u6216\u6D4F\u89C8\u5668\u6C99\u7BB1" };
  }
  if (/mcp_[a-z0-9_-]+|call_mcp_tool/i.test(text)) {
    return { exportable: false, reason: "\u4F9D\u8D56\u672C\u5730\u4E13\u5C5E MCP \u5DE5\u5177\u8C03\u7528" };
  }
  return { exportable: true, reason: "" };
}
function scanVaultSkills(vaultDir) {
  const target = normalizeFsPath(vaultDir);
  if (!fs.existsSync(target)) return [];
  const registry = loadVaultRegistry(target);
  const items = [];
  let entries;
  try {
    entries = fs.readdirSync(target, { withFileTypes: true });
  } catch {
    return [];
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const skillDir = path.join(target, entry.name);
    const skillMd = path.join(skillDir, "SKILL.md");
    if (!fs.existsSync(skillMd)) continue;
    let mdText = "";
    try {
      mdText = fs.readFileSync(skillMd, "utf8");
    } catch {
    }
    const meta = parseSkillFrontmatter(mdText, entry.name);
    const regInfo = registry.skills[entry.name] || {};
    const desc = meta.description || "";
    const estTokens = estimateTokens(`${meta.name}: ${desc}`) + 18;
    const source = regInfo.source || "manual";
    const compat = checkCrossAiCompatibility(entry.name, source, mdText);
    items.push({
      dirName: entry.name,
      name: meta.name || entry.name,
      description: desc,
      version: meta.version || "",
      descChars: desc.length,
      estTokens,
      source,
      installType: regInfo.installType || "local",
      originUrl: regInfo.originUrl || regInfo.originPath || "",
      repoSlug: regInfo.repoSlug || "",
      branch: regInfo.branch || "",
      subpath: regInfo.subpath || "",
      skillFilter: regInfo.skillFilter || "",
      commit: regInfo.commit || "",
      installedAt: regInfo.installedAt || "",
      updatedAt: regInfo.updatedAt || "",
      fileCount: countFilesShallow(skillDir, 200),
      skillDir,
      skillMdPath: skillMd,
      exportable: compat.exportable,
      exportBlockReason: compat.reason
    });
  }
  items.sort((a, b) => a.dirName.localeCompare(b.dirName));
  return items;
}
function buildPacks(skills, enabledWorkspaceSkills, enabledGlobalSkills, vaultDir, installedExtensions) {
  const wsSet = new Set(enabledWorkspaceSkills || []);
  const glSet = new Set(enabledGlobalSkills || []);
  const registry = loadVaultRegistry(vaultDir);
  const aliases = registry.packAliases || {};
  const extMap = new Map((installedExtensions || []).map((e) => [e.dirName, e]));
  const groupMap = /* @__PURE__ */ new Map();
  for (const s of skills) {
    const key = s.source || "manual";
    const arr = groupMap.get(key) || [];
    arr.push(s);
    groupMap.set(key, arr);
  }
  const packs = [];
  for (const [sourceId, packSkills] of groupMap.entries()) {
    const builtin = BUILTIN_PACK_META[sourceId] || {};
    const ext = extMap.get(sourceId);
    const alias = aliases[sourceId] || {};
    const title = alias.title || builtin.title || ext?.title || sourceId;
    const description = alias.description || builtin.description || ext?.description || (packSkills.length === 1 ? packSkills[0].description : `\u5305\u542B ${packSkills.length} \u4E2A Skill \u7684\u6280\u80FD\u5957\u4EF6`);
    const originalTitle = ext?.name || ext?.title || sourceId;
    const originalDisplayTitle = ext?.title || builtin.title || sourceId;
    const originalDescription = ext?.rawDescription || ext?.description || builtin.description || (packSkills.length === 1 ? packSkills[0].description : "");
    const isRenamed = Boolean(alias.title && alias.title.trim() && alias.title.trim() !== originalDisplayTitle);
    const totalEstTokens = packSkills.reduce((sum, s) => sum + s.estTokens, 0);
    const wsEnabledCount = packSkills.filter((s) => wsSet.has(s.dirName)).length;
    const globalEnabledCount = packSkills.filter((s) => glSet.has(s.dirName)).length;
    const wsState = wsEnabledCount === 0 ? "none" : wsEnabledCount === packSkills.length ? "all" : "partial";
    const globalState = globalEnabledCount === 0 ? "none" : globalEnabledCount === packSkills.length ? "all" : "partial";
    const exportableSkills = packSkills.filter((s) => s.exportable);
    const exportableCount = exportableSkills.length;
    const blockedSkill = packSkills.find((s) => !s.exportable);
    const exportBlockReason = ANTIGRAVITY_ONLY_SOURCES[sourceId] || blockedSkill?.exportBlockReason || "";
    const isOfficial = Boolean(
      ext?.isOfficial || /^google(-gemini|-deepmind|-antigravity)?\//i.test(sourceId)
    );
    const backupRepoKey = getVaultBackupRepoKey(vaultDir);
    const upstreamSources = collectPackUpstreamSources(sourceId, packSkills, ext, backupRepoKey);
    const distinctRepos = new Set(upstreamSources.map((u) => u.repoKey));
    const isMixedGithubPack = distinctRepos.size > 1;
    const skillOriginGithub = packSkills.map((s) => normalizeGithubUrl(s.originUrl)).find(Boolean) || "";
    const githubUrl = upstreamSources[0]?.displayUrl || ext?.githubUrl || skillOriginGithub || normalizeGithubUrl(sourceId) || "";
    const skillVersions = Array.from(
      new Set(packSkills.map((s) => String(s.version || "").trim()).filter(Boolean))
    );
    const extVer = String(ext?.version || "").trim();
    let version = "";
    if (extVer && (extVer !== "1.0.0" || skillVersions.length === 0 || isMixedGithubPack)) {
      version = extVer;
    } else if (skillVersions.length === 1) {
      version = skillVersions[0];
    } else if (extVer) {
      version = extVer;
    } else if (skillVersions.length > 0) {
      version = skillVersions[0];
    }
    const primaryCommitShort = upstreamSources.length === 1 && upstreamSources[0].localCommitShort ? upstreamSources[0].localCommitShort : "";
    packs.push({
      id: sourceId,
      title,
      description,
      version,
      versionCommit: primaryCommitShort,
      originalTitle,
      originalDisplayTitle,
      originalDescription,
      githubUrl,
      upstreamSources,
      isMixedGithubPack,
      isRenamed,
      isOfficial,
      hasInstalledPlugin: Boolean(ext && ext.dirName !== "skill-vault"),
      installedPluginCliName: ext?.cliName || "",
      skillCount: packSkills.length,
      isBundle: packSkills.length > 1,
      wsEnabledCount,
      globalEnabledCount,
      wsState,
      globalState,
      exportableCount,
      exportable: exportableCount > 0,
      exportBlockReason,
      skills: packSkills
    });
  }
  packs.sort((a, b) => {
    const aActive = a.wsEnabledCount + a.globalEnabledCount > 0 ? 1 : 0;
    const bActive = b.wsEnabledCount + b.globalEnabledCount > 0 ? 1 : 0;
    if (aActive !== bActive) return bActive - aActive;
    if (a.isBundle !== b.isBundle) return Number(b.isBundle) - Number(a.isBundle);
    return b.skillCount - a.skillCount || a.title.localeCompare(b.title, "zh-CN");
  });
  return packs;
}
function isManagedVaultEntry(entryPath, vaultDir) {
  if (!entryPath || typeof entryPath !== "string") return false;
  const trimmed = entryPath.trim();
  if (trimmed === VAULT_LINK_TILDE_PATH || trimmed.replace(/\\/g, "/").toLowerCase().endsWith(`/.gemini/${VAULT_LINK_DIR_NAME}`)) {
    return true;
  }
  try {
    const normEntry = normalizeFsPath(trimmed);
    if (samePath(normEntry, getVaultLinkFsPath()) || samePath(normEntry, vaultDir)) {
      return true;
    }
  } catch {
  }
  return false;
}
function readSkillsJsonAt(configPath, vaultDir) {
  if (!configPath || !fs.existsSync(configPath)) {
    return { exists: false, enabledSkills: [], otherEntriesCount: 0, configPath };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(configPath, "utf8"));
    const entries = Array.isArray(parsed.entries) ? parsed.entries : [];
    const enabled = /* @__PURE__ */ new Set();
    let otherCount = 0;
    for (const entry of entries) {
      if (isManagedVaultEntry(entry?.path, vaultDir)) {
        if (Array.isArray(entry.include_only)) {
          for (const s of entry.include_only) {
            if (typeof s === "string" && s.trim()) enabled.add(s.trim());
          }
        }
      } else {
        otherCount++;
      }
    }
    return {
      exists: true,
      enabledSkills: Array.from(enabled).sort(),
      otherEntriesCount: otherCount,
      configPath
    };
  } catch {
    return { exists: true, enabledSkills: [], otherEntriesCount: 0, configPath, parseError: true };
  }
}
function writeSkillsJsonAt(configPath, selectedSkills, vaultDir) {
  ensureVaultLink(vaultDir);
  const uniqueSkills = Array.from(
    new Set(
      (selectedSkills || []).map((s) => String(s || "").trim()).filter((s) => s && !s.includes("/") && !s.includes("\\") && !s.includes(".."))
    )
  ).sort();
  let existing = {};
  if (fs.existsSync(configPath)) {
    try {
      existing = JSON.parse(fs.readFileSync(configPath, "utf8")) || {};
    } catch {
      existing = {};
    }
  }
  const prevEntries = Array.isArray(existing.entries) ? existing.entries : [];
  const otherEntries = prevEntries.filter((e) => !isManagedVaultEntry(e?.path, vaultDir));
  const nextEntries = [...otherEntries];
  if (uniqueSkills.length > 0) {
    nextEntries.push({
      path: VAULT_LINK_TILDE_PATH,
      include_only: uniqueSkills
    });
  }
  const hasInherits = Array.isArray(existing.inherits) && existing.inherits.length > 0;
  if (nextEntries.length === 0 && !hasInherits) {
    if (fs.existsSync(configPath)) fs.unlinkSync(configPath);
    return { configPath, enabledSkills: [], removedFile: true };
  }
  const nextConfig = { ...existing, entries: nextEntries };
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(nextConfig, null, 2) + "\n", "utf8");
  return { configPath, enabledSkills: uniqueSkills, removedFile: false };
}
function readWorkspaceSkillsConfig(workspacePath, vaultDir) {
  if (!workspacePath) {
    return { exists: false, enabledSkills: [], otherEntriesCount: 0, configPath: "" };
  }
  const configPath = path.join(normalizeFsPath(workspacePath), ".agents", "skills.json");
  return readSkillsJsonAt(configPath, vaultDir);
}
function writeWorkspaceSkillsConfig(workspacePath, selectedSkills, vaultDir) {
  const wsNorm = normalizeFsPath(workspacePath);
  if (!fs.existsSync(wsNorm)) {
    throw new Error(`\u5DE5\u4F5C\u533A\u76EE\u5F55\u4E0D\u5B58\u5728: ${wsNorm}`);
  }
  const configPath = path.join(wsNorm, ".agents", "skills.json");
  return writeSkillsJsonAt(configPath, selectedSkills, vaultDir);
}
function getGlobalSkillsJsonPath() {
  return path.join(getHomeGeminiDir(), "config", "skills.json");
}
function readGlobalSkillsConfig(vaultDir) {
  return readSkillsJsonAt(getGlobalSkillsJsonPath(), vaultDir);
}
function writeGlobalSkillsConfig(selectedSkills, vaultDir) {
  return writeSkillsJsonAt(getGlobalSkillsJsonPath(), selectedSkills, vaultDir);
}
function copyDirFiltered(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirFiltered(srcPath, destPath);
    else if (entry.isFile()) fs.copyFileSync(srcPath, destPath);
  }
}
function findSkillDirsRecursive(rootDir, maxDepth = 4) {
  const results = [];
  const walk = (dir, depth) => {
    if (depth > maxDepth) return;
    if (fs.existsSync(path.join(dir, "SKILL.md"))) {
      results.push(dir);
      return;
    }
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!e.isDirectory() || SKIP_DIRS.has(e.name) || e.name.startsWith(".")) continue;
      walk(path.join(dir, e.name), depth + 1);
    }
  };
  walk(rootDir, 0);
  return results;
}
function parseGitHubInput(input) {
  let raw = String(input || "").trim();
  const ssh = raw.match(/^git@github\.com:([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?$/i);
  if (ssh) {
    const repoSlug2 = `${ssh[1]}/${ssh[2]}`;
    return {
      repoUrl: `https://github.com/${repoSlug2}.git`,
      displayUrl: `https://github.com/${repoSlug2}`,
      repoSlug: repoSlug2,
      repoKey: repoSlug2.toLowerCase(),
      branch: "",
      subpath: ""
    };
  }
  raw = raw.replace(/^git\+/i, "");
  const shorthand = raw.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?$/);
  if (shorthand) {
    const repoSlug2 = `${shorthand[1]}/${shorthand[2]}`;
    return {
      repoUrl: `https://github.com/${repoSlug2}.git`,
      displayUrl: `https://github.com/${repoSlug2}`,
      repoSlug: repoSlug2,
      repoKey: repoSlug2.toLowerCase(),
      branch: "",
      subpath: ""
    };
  }
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("\u8BF7\u8F93\u5165\u6709\u6548\u7684 GitHub \u5730\u5740\uFF08\u5982 google-gemini/demolab \u6216\u5B8C\u6574 https://github.com/... \u94FE\u63A5\uFF09");
  }
  if (!/github\.com$/i.test(url.hostname)) {
    throw new Error("\u76EE\u524D\u4EC5\u652F\u6301 GitHub \u4ED3\u5E93\u94FE\u63A5\u6216 owner/repo \u7B80\u5199");
  }
  const parts = url.pathname.replace(/^\/+|\/+$/g, "").split("/");
  if (parts.length < 2) throw new Error("GitHub \u5730\u5740\u7F3A\u5C11 owner/repo \u8DEF\u5F84");
  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/i, "");
  let branch = "";
  let subpath = "";
  if (parts.length >= 4 && (parts[2] === "tree" || parts[2] === "blob")) {
    branch = parts[3];
    const rest = parts.slice(4);
    if (parts[2] === "blob" && rest.length > 0 && rest[rest.length - 1].toLowerCase() === "skill.md") {
      rest.pop();
    }
    subpath = rest.join("/");
  }
  const repoSlug = `${owner}/${repo}`;
  return {
    repoUrl: `https://github.com/${repoSlug}.git`,
    displayUrl: `https://github.com/${repoSlug}`,
    repoSlug,
    repoKey: repoSlug.toLowerCase(),
    branch,
    subpath
  };
}
function tryParseGitHubInput(input) {
  if (!input || typeof input !== "string") return null;
  try {
    return parseGitHubInput(input);
  } catch {
    return null;
  }
}
var GENERIC_REPO_NAMES = /* @__PURE__ */ new Set([
  "skills",
  "skill",
  "agent-skills",
  "ai-skills",
  "claude-skills",
  "gemini-skills",
  "plugins",
  "plugin",
  "prompts",
  "tools",
  "extensions"
]);
function deriveGithubPluginDirName(repoSlug, repoPluginMeta, registry) {
  const repoKey = String(repoSlug || "").toLowerCase();
  const repoShortName = String(repoSlug || "").split("/")[1] || repoSlug;
  const slugCandidate = sanitizePluginDirName(repoSlug);
  if (registry?.skills && typeof registry.skills === "object") {
    const bySource = /* @__PURE__ */ new Map();
    for (const info of Object.values(registry.skills)) {
      if (!info || info.installType !== "github" || !info.source) continue;
      const parsed = tryParseGitHubInput(info.repoSlug || info.originUrl);
      if (!parsed) continue;
      const set = bySource.get(info.source) || /* @__PURE__ */ new Set();
      set.add(parsed.repoKey);
      bySource.set(info.source, set);
    }
    for (const [sourceId, keys] of bySource.entries()) {
      if (keys.size === 1 && keys.has(repoKey)) {
        return sanitizePluginDirName(sourceId);
      }
    }
  }
  const rawCandidate = sanitizePluginDirName(repoPluginMeta?.name || repoShortName || repoSlug);
  if (GENERIC_REPO_NAMES.has(rawCandidate)) {
    return slugCandidate;
  }
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  const existingDir = path.join(pluginsRoot, rawCandidate);
  if (fs.existsSync(existingDir)) {
    const existingManifest = readJsonSafe(path.join(existingDir, "plugin.json"), {});
    const existingGh = extractPluginGithubUrl(existingDir, existingManifest);
    const existingParsed = tryParseGitHubInput(existingGh);
    if (!existingParsed || existingParsed.repoKey !== repoKey) {
      return slugCandidate;
    }
  }
  return rawCandidate;
}
function hashBufferNormalizedForSync(buf) {
  const probeLen = Math.min(buf.length, 8192);
  let isBinary = false;
  for (let i = 0; i < probeLen; i++) {
    if (buf[i] === 0) {
      isBinary = true;
      break;
    }
  }
  if (isBinary) return buf;
  return Buffer.from(buf.toString("utf8").replace(/\r\n/g, "\n"), "utf8");
}
function hashDirNormalizedForSync(dirPath) {
  if (!dirPath || !fs.existsSync(dirPath)) return { digest: "", fileCount: 0 };
  const relFiles = [];
  const walk = (cur, prefix) => {
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (SKIP_DIRS.has(e.name) || shouldSkipSyncEntry(e.name)) continue;
      const rel = prefix ? `${prefix}/${e.name}` : e.name;
      const full = path.join(cur, e.name);
      if (e.isDirectory()) walk(full, rel);
      else if (e.isFile()) relFiles.push({ rel, full });
    }
  };
  walk(dirPath, "");
  relFiles.sort((a, b) => a.rel.localeCompare(b.rel));
  const h = crypto.createHash("sha256");
  for (const f of relFiles) {
    h.update(f.rel);
    h.update("\0");
    h.update(hashBufferNormalizedForSync(fs.readFileSync(f.full)));
    h.update("\0");
  }
  return { digest: h.digest("hex"), fileCount: relFiles.length };
}
function hashDirFiltered(dirPath) {
  if (!dirPath || !fs.existsSync(dirPath)) return { digest: "", fileCount: 0 };
  const relFiles = [];
  const walk = (cur, prefix) => {
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (SKIP_DIRS.has(e.name)) continue;
      const rel = prefix ? `${prefix}/${e.name}` : e.name;
      const full = path.join(cur, e.name);
      if (e.isDirectory()) walk(full, rel);
      else if (e.isFile()) relFiles.push({ rel, full });
    }
  };
  walk(dirPath, "");
  relFiles.sort((a, b) => a.rel.localeCompare(b.rel));
  const h = crypto.createHash("sha256");
  for (const f of relFiles) {
    h.update(f.rel);
    h.update("\0");
    h.update(fs.readFileSync(f.full));
    h.update("\0");
  }
  return { digest: h.digest("hex"), fileCount: relFiles.length };
}
function mirrorDirInPlace(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const srcNames = /* @__PURE__ */ new Set();
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    srcNames.add(entry.name.toLowerCase());
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      mirrorDirInPlace(srcPath, dstPath);
    } else if (entry.isFile()) {
      const same = fs.existsSync(dstPath) && hashSingleFile(srcPath) === hashSingleFile(dstPath);
      if (!same) {
        fs.copyFileSync(srcPath, dstPath);
      }
    }
  }
  try {
    for (const existing of fs.readdirSync(destDir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(existing.name)) continue;
      if (!srcNames.has(existing.name.toLowerCase())) {
        try {
          fs.rmSync(path.join(destDir, existing.name), { recursive: true, force: true });
        } catch {
        }
      }
    }
  } catch {
  }
}
function replaceSkillDirAtomically(srcDir, destDir, stagingParentDir) {
  const srcSkillMd = path.join(srcDir, "SKILL.md");
  if (!fs.existsSync(srcSkillMd) || fs.statSync(srcSkillMd).size === 0) {
    throw new Error(`\u6E90\u76EE\u5F55\u7F3A\u5C11\u6709\u6548 SKILL.md\uFF0C\u5DF2\u62D2\u7EDD\u8986\u76D6\uFF1A${path.basename(destDir)}`);
  }
  fs.mkdirSync(stagingParentDir, { recursive: true });
  const stageRoot = path.join(
    stagingParentDir,
    `.skill-vault-tmp-${process.pid}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`
  );
  const stagedDir = path.join(stageRoot, "staged");
  const backupDir = path.join(stageRoot, "backup");
  let movedOldToBackup = false;
  try {
    fs.mkdirSync(stageRoot, { recursive: true });
    copyDirFiltered(srcDir, stagedDir);
    const stagedSkillMd = path.join(stagedDir, "SKILL.md");
    if (!fs.existsSync(stagedSkillMd) || fs.statSync(stagedSkillMd).size === 0) {
      throw new Error(`\u6682\u5B58\u6821\u9A8C\u5931\u8D25\uFF08SKILL.md \u4E3A\u7A7A\uFF09\uFF0C\u5DF2\u4E2D\u6B62\u66F4\u65B0\uFF1A${path.basename(destDir)}`);
    }
    if (fs.existsSync(destDir)) {
      try {
        fs.renameSync(destDir, backupDir);
        movedOldToBackup = true;
      } catch (renameErr) {
        const code = String(renameErr?.code || "");
        if (code === "EPERM" || code === "EBUSY" || code === "EACCES") {
          mirrorDirInPlace(stagedDir, destDir);
          const finalSkillMd = path.join(destDir, "SKILL.md");
          if (!fs.existsSync(finalSkillMd) || fs.statSync(finalSkillMd).size === 0) {
            throw new Error(`\u539F\u5730\u540C\u6B65\u6821\u9A8C\u5931\u8D25\uFF08SKILL.md \u5F02\u5E38\uFF09\uFF1A${path.basename(destDir)}`);
          }
          return { replaced: true, mode: "in-place" };
        }
        throw renameErr;
      }
    }
    fs.renameSync(stagedDir, destDir);
    return { replaced: true, mode: "atomic" };
  } catch (err) {
    if (movedOldToBackup && fs.existsSync(backupDir) && !fs.existsSync(destDir)) {
      try {
        fs.renameSync(backupDir, destDir);
      } catch {
      }
    }
    throw err;
  } finally {
    try {
      fs.rmSync(stageRoot, { recursive: true, force: true });
    } catch {
    }
  }
}
function isSafePureSkillPluginDir(pluginDir, extInfo = null) {
  if (!pluginDir || !fs.existsSync(pluginDir)) return false;
  const dirName = path.basename(pluginDir);
  if (dirName === "skill-vault") return false;
  if (extInfo?.isOfficial) return false;
  if (!fs.existsSync(path.join(pluginDir, "plugin.json"))) return false;
  if (!fs.existsSync(path.join(pluginDir, "skills"))) return false;
  const protectedEntries = ["mcp_config.json", "sidecars", "sidecars.json", "node_modules", "dist", ".git"];
  for (const name of protectedEntries) {
    if (fs.existsSync(path.join(pluginDir, name))) return false;
  }
  return true;
}
function collectPackUpstreamSources(packId, packSkills, ext, excludedRepoKey = "") {
  const byKey = /* @__PURE__ */ new Map();
  const extParsed = tryParseGitHubInput(ext?.githubUrl || "");
  for (const s of packSkills || []) {
    let parsed = tryParseGitHubInput(s.originUrl);
    let sourceKind = "github";
    let originUrl = s.originUrl || "";
    if (!parsed && s.repoSlug) {
      parsed = tryParseGitHubInput(s.repoSlug);
      if (parsed) {
        if (s.branch) parsed.branch = s.branch;
        if (s.subpath) parsed.subpath = s.subpath;
        originUrl = originUrl || parsed.displayUrl;
      }
    }
    if (!parsed && extParsed) {
      parsed = { ...extParsed };
      sourceKind = "plugin-github";
      originUrl = ext?.githubUrl || extParsed.displayUrl;
    }
    if (!parsed) continue;
    if (excludedRepoKey && parsed.repoKey === excludedRepoKey) continue;
    const branch = s.branch || parsed.branch || "";
    const subpath = s.subpath || parsed.subpath || "";
    const sourceKey = `${parsed.repoKey}#${branch || "HEAD"}#${subpath}`;
    let group = byKey.get(sourceKey);
    if (!group) {
      group = {
        sourceKey,
        packId,
        repoSlug: parsed.repoSlug,
        repoKey: parsed.repoKey,
        repoUrl: parsed.repoUrl,
        displayUrl: parsed.displayUrl,
        originUrl: originUrl || parsed.displayUrl,
        branch,
        subpath,
        sourceKind,
        skillNames: [],
        commits: [],
        skillFilters: [],
        lastUpdatedAt: ""
      };
      byKey.set(sourceKey, group);
    }
    if (sourceKind === "github") group.sourceKind = "github";
    group.skillNames.push(s.dirName);
    group.commits.push(String(s.commit || "").trim());
    if (s.skillFilter) group.skillFilters.push(String(s.skillFilter).trim());
    const ts = s.updatedAt || s.installedAt || "";
    if (ts && (!group.lastUpdatedAt || ts > group.lastUpdatedAt)) {
      group.lastUpdatedAt = ts;
    }
  }
  return Array.from(byKey.values()).map((g) => {
    const nonEmptyCommits = g.commits.filter(Boolean);
    const allTrackedSame = nonEmptyCommits.length === g.skillNames.length && new Set(nonEmptyCommits).size === 1;
    const localCommit = allTrackedSame ? nonEmptyCommits[0] : "";
    const uniqueFilters = Array.from(new Set(g.skillFilters));
    return {
      sourceKey: g.sourceKey,
      packId: g.packId,
      repoSlug: g.repoSlug,
      repoKey: g.repoKey,
      repoUrl: g.repoUrl,
      displayUrl: g.displayUrl,
      originUrl: g.originUrl,
      branch: g.branch,
      subpath: g.subpath,
      sourceKind: g.sourceKind,
      skillNames: g.skillNames.sort(),
      skillCount: g.skillNames.length,
      localCommit,
      localCommitShort: localCommit ? localCommit.slice(0, 7) : "",
      skillFilter: uniqueFilters.length === 1 ? uniqueFilters[0] : "",
      lastUpdatedAt: g.lastUpdatedAt
    };
  });
}
function makeDefaultPluginLogoSvg(label) {
  const ch = String(label || "S").trim().slice(0, 1).toUpperCase() || "S";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5B8CFF"/>
      <stop offset="100%" stop-color="#8166FF"/>
    </linearGradient>
  </defs>
  <rect x="14" y="14" width="100" height="100" rx="24" fill="url(#g)"/>
  <text x="64" y="80" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="52" font-weight="700">${ch}</text>
</svg>
`;
}
function sanitizePluginDirName(raw) {
  return String(raw || "custom-pack").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "custom-pack";
}
function packageMultiSkillsAsAntigravityPlugin({
  cloneDir,
  skillDirs,
  pluginDirName,
  displayName,
  description,
  repositoryUrl,
  enableGlobally = false
}) {
  const safeName = sanitizePluginDirName(pluginDirName);
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  const targetPluginDir = path.join(pluginsRoot, safeName);
  fs.mkdirSync(path.join(targetPluginDir, "skills"), { recursive: true });
  fs.mkdirSync(path.join(targetPluginDir, "assets"), { recursive: true });
  for (const srcDir of skillDirs) {
    const sName = path.basename(srcDir);
    const dest = path.join(targetPluginDir, "skills", sName);
    if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
    copyDirFiltered(srcDir, dest);
  }
  if (cloneDir) {
    for (const extraFile of ["mcp_config.json", "hooks.json", "README.md"]) {
      const srcFile = path.join(cloneDir, extraFile);
      if (fs.existsSync(srcFile)) {
        fs.copyFileSync(srcFile, path.join(targetPluginDir, extraFile));
      }
    }
    const srcRules = path.join(cloneDir, "rules");
    if (fs.existsSync(srcRules)) {
      copyDirFiltered(srcRules, path.join(targetPluginDir, "rules"));
    }
  }
  const logoRel = "assets/logo.svg";
  const logoDest = path.join(targetPluginDir, logoRel);
  if (!fs.existsSync(logoDest)) {
    fs.writeFileSync(logoDest, makeDefaultPluginLogoSvg(displayName || safeName), "utf8");
  }
  const manifest = {
    name: safeName,
    displayName: displayName || safeName,
    version: "1.0.0",
    description: description || `\u6253\u5305\u81EA ${repositoryUrl || safeName}\uFF0C\u5305\u542B ${skillDirs.length} \u4E2A Skill\u3002`,
    logo: logoRel,
    ...repositoryUrl && /^https:\/\//i.test(repositoryUrl) ? { repository: repositoryUrl } : {},
    ...!enableGlobally ? { disabled: true } : {}
  };
  fs.writeFileSync(path.join(targetPluginDir, "plugin.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  return { pluginName: safeName, pluginDir: targetPluginDir, skillCount: skillDirs.length };
}
function installSkillsFromGitHub({
  input,
  skillFilter,
  packName,
  packageAsPlugin = true,
  enableGlobal = false,
  vaultDir
}) {
  const parsed = parseGitHubInput(input);
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-git-"));
  const cloneDir = path.join(tmpBase, "repo");
  try {
    const args = ["clone", "--depth", "1"];
    if (parsed.branch) args.push("--branch", parsed.branch);
    args.push(parsed.repoUrl, cloneDir);
    runGit(args, {
      actionLabel: "\u514B\u9686 GitHub \u4ED3\u5E93",
      timeout: 18e4,
      nonInteractive: true,
      network: true
    });
    let headCommit = "";
    try {
      headCommit = execFileSync("git", ["-C", cloneDir, "rev-parse", "HEAD"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 5e3
      }).trim();
    } catch {
      headCommit = "";
    }
    const searchRoot = parsed.subpath ? path.join(cloneDir, parsed.subpath) : cloneDir;
    if (!fs.existsSync(searchRoot)) {
      throw new Error(`\u4ED3\u5E93\u4E2D\u672A\u627E\u5230\u6307\u5B9A\u8DEF\u5F84: ${parsed.subpath}`);
    }
    let skillDirs = findSkillDirsRecursive(searchRoot, 4);
    if (skillFilter && skillFilter.trim()) {
      const wanted = new Set(
        skillFilter.split(/[,\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean)
      );
      skillDirs = skillDirs.filter((d) => wanted.has(path.basename(d).toLowerCase()));
    }
    if (skillDirs.length === 0) {
      throw new Error("\u672A\u5728\u8BE5 GitHub \u8DEF\u5F84\u4E0B\u627E\u5230\u5305\u542B SKILL.md \u7684 Skill \u76EE\u5F55");
    }
    const targetVault = normalizeFsPath(vaultDir);
    fs.mkdirSync(targetVault, { recursive: true });
    const registry = loadVaultRegistry(targetVault);
    const repoPluginMeta = readJsonSafe(path.join(cloneDir, "plugin.json"), null);
    let packagedPlugin = null;
    const derivedPluginName = deriveGithubPluginDirName(parsed.repoSlug, repoPluginMeta, registry);
    let groupId = parsed.repoSlug;
    const existingAlias = registry.packAliases[derivedPluginName] || registry.packAliases[parsed.repoSlug] || {};
    const finalDisplayTitle = packName && packName.trim() || existingAlias.title || repoPluginMeta?.displayName || repoPluginMeta?.name || parsed.repoSlug;
    const finalDesc = existingAlias.description || repoPluginMeta?.description || `\u6765\u81EA GitHub\uFF08${parsed.repoSlug}\uFF09\u7684\u591A\u6280\u80FD\u5957\u88C5\uFF0C\u5171 ${skillDirs.length} \u4E2A Skill\u3002`;
    if (packageAsPlugin && skillDirs.length > 1) {
      packagedPlugin = packageMultiSkillsAsAntigravityPlugin({
        cloneDir,
        skillDirs,
        pluginDirName: derivedPluginName,
        displayName: finalDisplayTitle,
        description: finalDesc,
        repositoryUrl: `https://github.com/${parsed.repoSlug}`,
        enableGlobally: Boolean(enableGlobal)
      });
      groupId = packagedPlugin.pluginName;
    }
    registry.packAliases[groupId] = {
      ...registry.packAliases[groupId] || {},
      title: finalDisplayTitle,
      description: finalDesc
    };
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const installed = [];
    for (const srcDir of skillDirs) {
      const dirName = path.basename(srcDir);
      const destDir = path.join(targetVault, dirName);
      replaceSkillDirAtomically(srcDir, destDir, targetVault);
      const prev = registry.skills[dirName] || {};
      registry.skills[dirName] = {
        source: groupId,
        originUrl: input.trim(),
        repoSlug: parsed.repoSlug,
        branch: parsed.branch || "",
        subpath: parsed.subpath || "",
        skillFilter: (skillFilter || "").trim(),
        commit: headCommit,
        installedAt: prev.installedAt || nowIso,
        updatedAt: nowIso,
        installType: "github"
      };
      installed.push(dirName);
    }
    saveVaultRegistry(targetVault, registry);
    clearDeletedSkillsTombstone(targetVault, installed);
    ensureVaultLink(targetVault);
    return { installed, packId: groupId, packagedPlugin, commit: headCommit };
  } finally {
    try {
      fs.rmSync(tmpBase, { recursive: true, force: true });
    } catch {
    }
  }
}
function installSkillsFromLocal({ localPath, sourceLabel, packTitle, vaultDir }) {
  const srcRoot = normalizeFsPath(localPath);
  if (!fs.existsSync(srcRoot)) throw new Error(`\u672C\u5730\u8DEF\u5F84\u4E0D\u5B58\u5728: ${srcRoot}`);
  const skillDirs = findSkillDirsRecursive(srcRoot, 3);
  if (skillDirs.length === 0) {
    throw new Error(`\u5728 ${srcRoot} \u4E0B\u672A\u627E\u5230\u5305\u542B SKILL.md \u7684 Skill \u76EE\u5F55`);
  }
  const targetVault = normalizeFsPath(vaultDir);
  fs.mkdirSync(targetVault, { recursive: true });
  const registry = loadVaultRegistry(targetVault);
  const groupId = (sourceLabel || "").trim() || (skillDirs.length > 1 ? path.basename(srcRoot) : "local-import");
  if (packTitle && packTitle.trim()) {
    registry.packAliases[groupId] = {
      ...registry.packAliases[groupId] || {},
      title: packTitle.trim()
    };
  }
  const installed = [];
  for (const srcDir of skillDirs) {
    const dirName = path.basename(srcDir);
    if (samePath(srcDir, path.join(targetVault, dirName))) continue;
    const destDir = path.join(targetVault, dirName);
    if (fs.existsSync(destDir)) fs.rmSync(destDir, { recursive: true, force: true });
    copyDirFiltered(srcDir, destDir);
    registry.skills[dirName] = {
      source: groupId,
      originPath: srcDir,
      installedAt: (/* @__PURE__ */ new Date()).toISOString(),
      installType: "local"
    };
    installed.push(dirName);
  }
  saveVaultRegistry(targetVault, registry);
  clearDeletedSkillsTombstone(targetVault, installed);
  ensureVaultLink(targetVault);
  return { installed, packId: groupId };
}
function renamePack(vaultDir, packId, title, description) {
  const targetVault = normalizeFsPath(vaultDir);
  const registry = loadVaultRegistry(targetVault);
  registry.packAliases[packId] = {
    ...registry.packAliases[packId] || {},
    title: String(title || "").trim() || packId,
    ...typeof description === "string" ? { description: description.trim() } : {}
  };
  saveVaultRegistry(targetVault, registry);
}
function removeSkillFromVault(skillName, vaultDir, workspacePath, options = {}) {
  const { removeStandalone = true } = options || {};
  const safeName = String(skillName || "").trim();
  if (!safeName || safeName.includes("/") || safeName.includes("\\") || safeName.includes("..")) {
    throw new Error("\u975E\u6CD5\u7684 Skill \u540D\u79F0");
  }
  const targetVault = normalizeFsPath(vaultDir);
  const targetDir = path.join(targetVault, safeName);
  if (!samePath(path.dirname(targetDir), targetVault)) {
    throw new Error("\u62D2\u7EDD\u8D8A\u754C\u5220\u9664\u8DEF\u5F84");
  }
  if (fs.existsSync(targetDir)) fs.rmSync(targetDir, { recursive: true, force: true });
  const registry = loadVaultRegistry(targetVault);
  delete registry.skills[safeName];
  saveVaultRegistry(targetVault, registry);
  let removedStandalone = false;
  if (removeStandalone) {
    const looseRoot = path.join(getHomeGeminiDir(), "config", "skills");
    const standaloneDir = path.join(looseRoot, safeName);
    if (samePath(path.dirname(standaloneDir), looseRoot) && fs.existsSync(standaloneDir)) {
      fs.rmSync(standaloneDir, { recursive: true, force: true });
      removedStandalone = true;
    }
  }
  if (workspacePath && fs.existsSync(normalizeFsPath(workspacePath))) {
    const wsCfg = readWorkspaceSkillsConfig(workspacePath, targetVault);
    if (wsCfg.enabledSkills.includes(safeName)) {
      writeWorkspaceSkillsConfig(
        workspacePath,
        wsCfg.enabledSkills.filter((s) => s !== safeName),
        targetVault
      );
    }
  }
  const glCfg = readGlobalSkillsConfig(targetVault);
  if (glCfg.enabledSkills.includes(safeName)) {
    writeGlobalSkillsConfig(
      glCfg.enabledSkills.filter((s) => s !== safeName),
      targetVault
    );
  }
  recordDeletedSkillsTombstone(targetVault, [safeName]);
  return { removed: safeName, removedStandalone };
}
function scanImportableSources(vaultDir) {
  const targetVault = normalizeFsPath(vaultDir);
  const existingSet = new Set(scanVaultSkills(targetVault).map((s) => s.dirName));
  const candidates = [];
  const looseRoot = path.join(getHomeGeminiDir(), "config", "skills");
  if (fs.existsSync(looseRoot)) {
    for (const e of fs.readdirSync(looseRoot, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const p = path.join(looseRoot, e.name);
      if (fs.existsSync(path.join(p, "SKILL.md"))) {
        candidates.push({
          dirName: e.name,
          source: "global-loose",
          sourceTitle: BUILTIN_PACK_META["global-loose"].title,
          path: p,
          inVault: existingSet.has(e.name)
        });
      }
    }
  }
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  if (fs.existsSync(pluginsRoot)) {
    for (const pEntry of fs.readdirSync(pluginsRoot, { withFileTypes: true })) {
      if (!pEntry.isDirectory() || pEntry.name === "skill-vault") continue;
      const pFull = path.join(pluginsRoot, pEntry.name);
      const manifest = readJsonSafe(path.join(pFull, "plugin.json"), {});
      const sourceTitle = BUILTIN_PACK_META[pEntry.name]?.title || manifest.displayName || manifest.name || pEntry.name;
      const sDir = path.join(pFull, "skills");
      if (!fs.existsSync(sDir)) continue;
      for (const sEntry of fs.readdirSync(sDir, { withFileTypes: true })) {
        if (!sEntry.isDirectory()) continue;
        const full = path.join(sDir, sEntry.name);
        if (fs.existsSync(path.join(full, "SKILL.md"))) {
          candidates.push({
            dirName: sEntry.name,
            source: pEntry.name,
            sourceTitle,
            path: full,
            inVault: existingSet.has(sEntry.name)
          });
        }
      }
    }
  }
  return candidates.sort((a, b) => a.source.localeCompare(b.source) || a.dirName.localeCompare(b.dirName));
}
function recordDeletedSkillsTombstone(targetVault, skillNames) {
  const cleanNames = Array.from(
    new Set(
      (skillNames || []).map((x) => String(x || "").trim()).filter((x) => x && !x.includes("/") && !x.includes("\\") && !x.includes(".."))
    )
  );
  if (cleanNames.length === 0) return;
  const manifestPath = path.join(targetVault, ".vault-sync-manifest.json");
  const manifest = readJsonSafe(manifestPath, null);
  if (!manifest) return;
  const removeSet = new Set(cleanNames);
  manifest.deletedSkills = Array.from(/* @__PURE__ */ new Set([...manifest.deletedSkills || [], ...cleanNames])).sort();
  if (Array.isArray(manifest.looseSkills)) {
    manifest.looseSkills = manifest.looseSkills.filter((x) => !removeSet.has(typeof x === "string" ? x : x?.dirName));
  }
  if (Array.isArray(manifest.vaultSkills)) {
    manifest.vaultSkills = manifest.vaultSkills.filter((x) => !removeSet.has(typeof x === "string" ? x : x?.dirName));
  }
  if (Array.isArray(manifest.globalSkills)) {
    manifest.globalSkills = manifest.globalSkills.filter((s) => !removeSet.has(s));
  }
  manifest.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
}
function clearDeletedSkillsTombstone(targetVault, skillNames) {
  const cleanNames = new Set(
    (skillNames || []).map((x) => String(x || "").trim()).filter(Boolean)
  );
  if (cleanNames.size === 0) return;
  const manifestPath = path.join(targetVault, ".vault-sync-manifest.json");
  const manifest = readJsonSafe(manifestPath, null);
  if (!manifest || !Array.isArray(manifest.deletedSkills) || manifest.deletedSkills.length === 0) return;
  const next = manifest.deletedSkills.filter((s) => !cleanNames.has(s));
  if (next.length === manifest.deletedSkills.length) return;
  manifest.deletedSkills = next;
  manifest.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
}
function removeBackupAndRecordTombstone(targetVault, idsToTombstone) {
  const cleanIds = Array.from(new Set((idsToTombstone || []).map((x) => String(x || "").trim()).filter(Boolean)));
  const backupRoot = path.join(targetVault, "_plugins_backup");
  for (const id of cleanIds) {
    const bDir = path.join(backupRoot, id);
    if (samePath(path.dirname(bDir), backupRoot) && fs.existsSync(bDir)) {
      fs.rmSync(bDir, { recursive: true, force: true });
    }
  }
  const manifestPath = path.join(targetVault, ".vault-sync-manifest.json");
  const manifest = readJsonSafe(manifestPath, null);
  if (manifest) {
    const idSet = new Set(cleanIds);
    manifest.plugins = (manifest.plugins || []).filter(
      (p) => !idSet.has(p.dirName) && !idSet.has(p.cliName) && !idSet.has(p.name)
    );
    manifest.deletedPlugins = Array.from(/* @__PURE__ */ new Set([...manifest.deletedPlugins || [], ...cleanIds])).sort();
    manifest.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  }
}
function removePackFromVault(packId, { uninstallPlugin = true, vaultDir, workspacePath }) {
  const safeId = String(packId || "").trim();
  if (!safeId || safeId === "skill-vault") {
    throw new Error("\u4E0D\u5141\u8BB8\u5220\u9664\u6B64\u5957\u88C5");
  }
  const targetVault = normalizeFsPath(vaultDir);
  const allSkills = scanVaultSkills(targetVault);
  const toRemove = allSkills.filter((s) => (s.source || "manual") === safeId).map((s) => s.dirName);
  const removeSet = new Set(toRemove);
  const looseRoot = path.join(getHomeGeminiDir(), "config", "skills");
  for (const dirName of toRemove) {
    const targetDir = path.join(targetVault, dirName);
    if (samePath(path.dirname(targetDir), targetVault) && fs.existsSync(targetDir)) {
      fs.rmSync(targetDir, { recursive: true, force: true });
    }
    const standaloneDir = path.join(looseRoot, dirName);
    if (samePath(path.dirname(standaloneDir), looseRoot) && fs.existsSync(standaloneDir)) {
      fs.rmSync(standaloneDir, { recursive: true, force: true });
    }
  }
  const registry = loadVaultRegistry(targetVault);
  for (const dirName of toRemove) {
    delete registry.skills[dirName];
  }
  delete registry.packAliases[safeId];
  saveVaultRegistry(targetVault, registry);
  if (workspacePath && fs.existsSync(normalizeFsPath(workspacePath))) {
    const wsCfg = readWorkspaceSkillsConfig(workspacePath, targetVault);
    const nextWs = wsCfg.enabledSkills.filter((s) => !removeSet.has(s));
    if (nextWs.length !== wsCfg.enabledSkills.length) {
      writeWorkspaceSkillsConfig(workspacePath, nextWs, targetVault);
    }
  }
  const glCfg = readGlobalSkillsConfig(targetVault);
  const nextGl = glCfg.enabledSkills.filter((s) => !removeSet.has(s));
  if (nextGl.length !== glCfg.enabledSkills.length) {
    writeGlobalSkillsConfig(nextGl, targetVault);
  }
  let uninstalledPlugin = false;
  const tombstoneIds = [safeId];
  if (uninstallPlugin) {
    const extList = scanInstalledExtensions();
    const matchedExt = extList.find((e) => e.dirName === safeId || e.cliName === safeId || e.name === safeId);
    if (matchedExt && matchedExt.dirName !== "skill-vault") {
      tombstoneIds.push(matchedExt.dirName, matchedExt.cliName, matchedExt.name);
      uninstallInstalledExtension(matchedExt.cliName || matchedExt.dirName, matchedExt.dirName);
      uninstalledPlugin = true;
    }
  }
  removeBackupAndRecordTombstone(targetVault, tombstoneIds);
  if (toRemove.length > 0) recordDeletedSkillsTombstone(targetVault, toRemove);
  return { packId: safeId, removedSkillsCount: toRemove.length, uninstalledPlugin };
}
function uninstallInstalledExtension(pluginName, dirNameHint = "") {
  const safe = String(pluginName || "").trim();
  if (!safe || safe === "skill-vault" || safe.includes("/") || safe.includes("\\") || safe.includes("..")) {
    throw new Error("\u4E0D\u5141\u8BB8\u5378\u8F7D\u6B64\u6269\u5C55");
  }
  const agyBin = findAgyCliPath();
  let cliOk = false;
  if (agyBin) {
    try {
      execFileSync(agyBin, ["plugin", "uninstall", safe], { stdio: "pipe", timeout: 2e4 });
      cliOk = true;
    } catch {
      cliOk = false;
    }
  }
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  const candidateNames = Array.from(new Set([safe, dirNameHint].filter(Boolean)));
  let removedFs = false;
  for (const name of candidateNames) {
    if (name === "skill-vault" || name.includes("/") || name.includes("\\") || name.includes("..")) continue;
    const candidate = path.join(pluginsRoot, name);
    if (samePath(path.dirname(candidate), pluginsRoot) && fs.existsSync(candidate)) {
      fs.rmSync(candidate, { recursive: true, force: true });
      removedFs = true;
    }
  }
  if (!cliOk && !removedFs) {
    throw new Error(`\u672A\u627E\u5230\u6216\u65E0\u6CD5\u5378\u8F7D\u6269\u5C55 ${safe}`);
  }
  return { uninstalled: safe, method: cliOk ? "agy-cli" : "fs-remove" };
}
function uninstallExtensionAndVaultSync(pluginName, { vaultDir, workspacePath }) {
  const targetVault = normalizeFsPath(vaultDir);
  const extList = scanInstalledExtensions();
  const matched = extList.find(
    (e) => e.cliName === pluginName || e.dirName === pluginName || e.name === pluginName
  );
  const dirName = matched?.dirName || pluginName;
  const cliName = matched?.cliName || pluginName;
  uninstallInstalledExtension(cliName, dirName);
  const allSkills = scanVaultSkills(targetVault);
  const pluginSkillNameSet = new Set(matched?.skillNames || []);
  const toRemove = allSkills.filter(
    (s) => s.source === dirName || s.source === cliName || pluginSkillNameSet.size > 0 && pluginSkillNameSet.has(s.dirName)
  ).map((s) => s.dirName);
  const removeSet = new Set(toRemove);
  for (const sDir of toRemove) {
    const full = path.join(targetVault, sDir);
    if (samePath(path.dirname(full), targetVault) && fs.existsSync(full)) {
      fs.rmSync(full, { recursive: true, force: true });
    }
  }
  const registry = loadVaultRegistry(targetVault);
  for (const sDir of toRemove) delete registry.skills[sDir];
  delete registry.packAliases[dirName];
  delete registry.packAliases[cliName];
  saveVaultRegistry(targetVault, registry);
  if (workspacePath && fs.existsSync(normalizeFsPath(workspacePath)) && removeSet.size > 0) {
    const wsCfg = readWorkspaceSkillsConfig(workspacePath, targetVault);
    writeWorkspaceSkillsConfig(
      workspacePath,
      wsCfg.enabledSkills.filter((s) => !removeSet.has(s)),
      targetVault
    );
  }
  if (removeSet.size > 0) {
    const glCfg = readGlobalSkillsConfig(targetVault);
    writeGlobalSkillsConfig(
      glCfg.enabledSkills.filter((s) => !removeSet.has(s)),
      targetVault
    );
  }
  removeBackupAndRecordTombstone(targetVault, [dirName, cliName, matched?.name]);
  return { uninstalled: cliName, removedVaultSkills: toRemove.length };
}
function formatGitError(err, actionLabel = "Git \u64CD\u4F5C") {
  if (err?.code === "ENOENT") {
    return `${actionLabel}\u5931\u8D25\uFF1A\u672A\u68C0\u6D4B\u5230 Git \u547D\u4EE4\uFF0C\u8BF7\u5148\u5728\u672C\u673A\u5B89\u88C5 Git \u5E76\u91CD\u542F\u9762\u677F\u3002`;
  }
  const stderr = Buffer.isBuffer(err?.stderr) ? err.stderr.toString("utf8") : String(err?.stderr || "");
  const stdout = Buffer.isBuffer(err?.stdout) ? err.stdout.toString("utf8") : String(err?.stdout || "");
  const rawMsg = [stderr, stdout].map((s) => s.trim()).filter(Boolean).join("\n") || String(err?.message || "").replace(/^Command failed:[^\n]*\n?/i, "").trim();
  let reason = `${actionLabel}\u5931\u8D25`;
  if (/Author identity unknown|unable to auto-detect email address|Please tell me who you are/i.test(rawMsg)) {
    reason = `${actionLabel}\u5931\u8D25\uFF1A\u672A\u914D\u7F6E\u5168\u5C40 Git \u8EAB\u4EFD\uFF08user.name / user.email\uFF09\uFF0C\u8BF7\u5148\u5728\u4E0A\u65B9\u586B\u5199\u5E76\u4FDD\u5B58\u5168\u5C40 Git \u8EAB\u4EFD\u540E\u518D\u63A8\u9001\u3002`;
  } else if (/Authentication failed|Invalid username or token|Logon failed|could not read Username|Permission denied \(publickey\)|403|terminal prompts disabled/i.test(
    rawMsg
  )) {
    reason = `${actionLabel}\u5931\u8D25\uFF1AGitHub \u8EAB\u4EFD\u8BA4\u8BC1\u5931\u8D25\uFF0C\u8BF7\u786E\u8BA4\u672C\u673A\u5DF2\u767B\u5F55 Git \u51ED\u636E\u7BA1\u7406\u5668 / \u914D\u7F6E\u6709\u6548\u7684 Personal Access Token (PAT) \u6216 SSH \u5BC6\u94A5\uFF0C\u4E14\u5BF9\u8BE5\u4ED3\u5E93\u6709\u5199\u5165\u6743\u9650\u3002`;
  } else if (/Repository not found|does not appear to be a git repository|404/i.test(rawMsg)) {
    reason = `${actionLabel}\u5931\u8D25\uFF1A\u672A\u627E\u5230\u76EE\u6807 Git \u4ED3\u5E93\uFF0C\u8BF7\u68C0\u67E5\u4ED3\u5E93\u5730\u5740\u662F\u5426\u6B63\u786E\u3001\u662F\u5426\u5DF2\u5728 GitHub \u521B\u5EFA\u4E14\u5F53\u524D\u8D26\u53F7\u6709\u6743\u9650\u8BBF\u95EE\u3002`;
  } else if (/non-fast-forward|fetch first|rejected|failed to push some refs/i.test(rawMsg)) {
    reason = `${actionLabel}\u5931\u8D25\uFF1A\u8FDC\u7AEF\u5206\u652F\u5B58\u5728\u672C\u5730\u6CA1\u6709\u7684\u65B0\u63D0\u4EA4\uFF0C\u63A8\u9001\u88AB GitHub \u62D2\u7EDD\uFF1B\u8BF7\u5148\u62C9\u53D6\u5408\u5E76\u6216\u786E\u8BA4\u76EE\u6807\u4ED3\u5E93\u5206\u652F\u72B6\u6001\u3002`;
  } else if (/Could not resolve host|Failed to connect|timed out|ETIMEDOUT|Connection reset|Recv failure|SSL/i.test(rawMsg)) {
    reason = `${actionLabel}\u5931\u8D25\uFF1A\u8FDE\u63A5 GitHub \u7F51\u7EDC\u8D85\u65F6\u6216\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8FDE\u63A5\u6216\u4EE3\u7406\u8BBE\u7F6E\u540E\u91CD\u8BD5\u3002`;
  } else if (/src refspec .* does not match any/i.test(rawMsg)) {
    reason = `${actionLabel}\u5931\u8D25\uFF1A\u672C\u5730\u4ED3\u5E93\u6682\u65E0\u6709\u6548\u5206\u652F\u63D0\u4EA4\uFF0C\u65E0\u6CD5\u63A8\u9001\u5230\u8FDC\u7AEF main \u5206\u652F\u3002`;
  } else if (err?.killed || /ETIMEDOUT/i.test(String(err?.code || ""))) {
    reason = `${actionLabel}\u8D85\u65F6\uFF1AGit \u6267\u884C\u65F6\u95F4\u8FC7\u957F\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8FDE\u63A5\u6216\u51ED\u636E\u5F39\u7A97\u540E\u91CD\u8BD5\u3002`;
  }
  return rawMsg ? `${reason}
\u8BE6\u60C5\uFF1A${rawMsg}` : reason;
}
var GIT_NETWORK_SUBCOMMANDS = /* @__PURE__ */ new Set(["clone", "fetch", "pull", "push", "ls-remote"]);
var WIN_PROXY_CACHE_TTL_MS = 5e3;
var winProxyCache = { checkedAt: 0, value: null };
var gitExplicitProxyCache = /* @__PURE__ */ new Map();
function getGitSubcommand(args) {
  if (!Array.isArray(args)) return "";
  for (let i = 0; i < args.length; i++) {
    const token = String(args[i] || "");
    if (token === "-C" || token === "-c" || token === "--git-dir" || token === "--work-tree" || token === "--namespace") {
      i++;
      continue;
    }
    if (token.startsWith("-")) continue;
    return token.toLowerCase();
  }
  return "";
}
function getGitRepoDirArg(args) {
  if (!Array.isArray(args)) return "";
  for (let i = 0; i < args.length - 1; i++) {
    if (args[i] === "-C") return String(args[i + 1] || "");
  }
  return "";
}
function normalizeProxyEntry(value, defaultScheme = "http") {
  const cleaned = String(value || "").trim();
  if (!cleaned) return "";
  if (/^socks:\/\//i.test(cleaned)) {
    return `socks5h://${cleaned.slice("socks://".length)}`;
  }
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(cleaned)) {
    return cleaned;
  }
  return `${defaultScheme}://${cleaned}`;
}
function parseWindowsProxyServer(raw) {
  const text = String(raw || "").trim();
  if (!text) return null;
  if (text.includes("=")) {
    const map = {};
    for (const part of text.split(";")) {
      const idx = part.indexOf("=");
      if (idx <= 0) continue;
      const key = part.slice(0, idx).trim().toLowerCase();
      const val = part.slice(idx + 1).trim();
      if (key && val) map[key] = val;
    }
    const httpProxy = map.http ? normalizeProxyEntry(map.http, "http") : "";
    const httpsProxy = map.https ? normalizeProxyEntry(map.https, "http") : "";
    const socksProxy = map.socks ? normalizeProxyEntry(map.socks, "socks5h") : "";
    const resolvedHttps = httpsProxy || httpProxy || socksProxy;
    const resolvedHttp = httpProxy || httpsProxy || socksProxy;
    if (!resolvedHttp && !resolvedHttps) return null;
    return { http: resolvedHttp, https: resolvedHttps, raw: text };
  }
  const normalized = normalizeProxyEntry(text, "http");
  if (!normalized) return null;
  return { http: normalized, https: normalized, raw: text };
}
function detectWindowsSystemProxy({ force = false } = {}) {
  const disabled = { enabled: false, http: "", https: "", raw: "" };
  if (process.platform !== "win32") return disabled;
  const now = Date.now();
  if (!force && winProxyCache.value && now - winProxyCache.checkedAt < WIN_PROXY_CACHE_TTL_MS) {
    return winProxyCache.value;
  }
  let result = disabled;
  try {
    const out = execFileSync(
      "reg.exe",
      ["query", "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings"],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 3e3
      }
    );
    const enableMatch = out.match(/^\s*ProxyEnable\s+REG_DWORD\s+(0x[0-9a-f]+|\d+)/im);
    const enabled = enableMatch ? Number.parseInt(enableMatch[1], enableMatch[1].toLowerCase().startsWith("0x") ? 16 : 10) === 1 : false;
    if (enabled) {
      const serverMatch = out.match(/^\s*ProxyServer\s+REG_(?:SZ|EXPAND_SZ)\s+(.+)$/im);
      const parsed = serverMatch ? parseWindowsProxyServer(serverMatch[1]) : null;
      if (parsed) {
        result = { enabled: true, ...parsed };
      }
    }
  } catch {
    result = disabled;
  }
  winProxyCache = { checkedAt: now, value: result };
  return result;
}
function hasExplicitEnvProxy(envObj = process.env) {
  return Boolean(
    envObj.HTTPS_PROXY || envObj.https_proxy || envObj.HTTP_PROXY || envObj.http_proxy || envObj.ALL_PROXY || envObj.all_proxy
  );
}
function hasExplicitGitProxy(repoDir = "") {
  const now = Date.now();
  const useRepoDir = repoDir && fs.existsSync(repoDir) ? repoDir : "";
  const repoKey = useRepoDir || "__global__";
  const cached = gitExplicitProxyCache.get(repoKey);
  if (cached && now - cached.checkedAt < WIN_PROXY_CACHE_TTL_MS) {
    return cached.value;
  }
  let configured = false;
  try {
    const cfgArgs = useRepoDir ? ["-C", useRepoDir, "config", "--get-regexp", "^(https?\\.proxy|http\\.https://github\\.com\\.proxy)$"] : ["config", "--get-regexp", "^(https?\\.proxy|http\\.https://github\\.com\\.proxy)$"];
    const out = execFileSync("git", cfgArgs, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 3e3
    });
    configured = String(out || "").split(/\r?\n/).some((line) => {
      const idx = line.indexOf(" ");
      return idx > 0 && line.slice(idx + 1).trim().length > 0;
    });
  } catch {
    configured = false;
  }
  gitExplicitProxyCache.set(repoKey, { checkedAt: now, value: configured });
  return configured;
}
function buildGitExecutionEnv(args, { nonInteractive = false, network } = {}) {
  const baseEnv = nonInteractive ? { ...process.env, GIT_TERMINAL_PROMPT: "0" } : { ...process.env };
  const isNetwork = typeof network === "boolean" ? network : GIT_NETWORK_SUBCOMMANDS.has(getGitSubcommand(args));
  if (!isNetwork || process.platform !== "win32") {
    return { env: baseEnv, baseEnv, injectedProxies: [] };
  }
  if (hasExplicitEnvProxy(baseEnv) || hasExplicitGitProxy(getGitRepoDirArg(args))) {
    return { env: baseEnv, baseEnv, injectedProxies: [] };
  }
  const sysProxy = detectWindowsSystemProxy();
  if (!sysProxy.enabled || !sysProxy.http && !sysProxy.https) {
    return { env: baseEnv, baseEnv, injectedProxies: [] };
  }
  const env = { ...baseEnv };
  const injectedProxies = [];
  if (sysProxy.http) {
    env.HTTP_PROXY = sysProxy.http;
    env.http_proxy = sysProxy.http;
    injectedProxies.push(sysProxy.http);
  }
  if (sysProxy.https) {
    env.HTTPS_PROXY = sysProxy.https;
    env.https_proxy = sysProxy.https;
    if (!injectedProxies.includes(sysProxy.https)) injectedProxies.push(sysProxy.https);
  }
  if (!env.NO_PROXY && !env.no_proxy) {
    env.NO_PROXY = "localhost,127.0.0.1,::1";
    env.no_proxy = "localhost,127.0.0.1,::1";
  }
  return { env, baseEnv, injectedProxies };
}
function isInjectedProxyError(err, injectedProxies = []) {
  if (!Array.isArray(injectedProxies) || injectedProxies.length === 0) return false;
  const stderr = Buffer.isBuffer(err?.stderr) ? err.stderr.toString("utf8") : String(err?.stderr || "");
  const stdout = Buffer.isBuffer(err?.stdout) ? err.stdout.toString("utf8") : String(err?.stdout || "");
  const rawMsg = `${stderr}
${stdout}
${err?.message || ""}`;
  if (/Could not resolve proxy|Could not connect to proxy|Proxy CONNECT aborted|Received HTTP code (?:407|502|503|504) from proxy|Unsupported proxy/i.test(
    rawMsg
  )) {
    return true;
  }
  const lower = rawMsg.toLowerCase();
  for (const proxyUrl of injectedProxies) {
    try {
      const u = new URL(proxyUrl);
      const host = (u.hostname || "").toLowerCase();
      const port2 = u.port || "";
      if (host && lower.includes(host) && (!port2 || rawMsg.includes(port2)) && /Failed to connect|Could not connect|Connection refused|Connection reset|timed out|ECONNREFUSED|Recv failure|Empty reply/i.test(
        rawMsg
      )) {
        return true;
      }
    } catch {
    }
  }
  return false;
}
function runGit(args, { actionLabel = "Git \u64CD\u4F5C", timeout = 3e4, nonInteractive = false, network } = {}) {
  const { env, baseEnv, injectedProxies } = buildGitExecutionEnv(args, { nonInteractive, network });
  try {
    return execFileSync("git", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      timeout,
      maxBuffer: 8 * 1024 * 1024,
      env
    }).trim();
  } catch (err) {
    if (isInjectedProxyError(err, injectedProxies)) {
      winProxyCache = { checkedAt: 0, value: null };
      try {
        return execFileSync("git", args, {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
          timeout,
          maxBuffer: 8 * 1024 * 1024,
          env: baseEnv
        }).trim();
      } catch (retryErr) {
        throw new Error(formatGitError(retryErr, actionLabel));
      }
    }
    throw new Error(formatGitError(err, actionLabel));
  }
}
async function runGitAsync(args, { timeout = 3e4, maxBuffer = 4 * 1024 * 1024, nonInteractive = false, network } = {}) {
  const { env, baseEnv, injectedProxies } = buildGitExecutionEnv(args, { nonInteractive, network });
  try {
    return await execFileAsync("git", args, {
      encoding: "utf8",
      timeout,
      maxBuffer,
      env
    });
  } catch (err) {
    if (isInjectedProxyError(err, injectedProxies)) {
      winProxyCache = { checkedAt: 0, value: null };
      return await execFileAsync("git", args, {
        encoding: "utf8",
        timeout,
        maxBuffer,
        env: baseEnv
      });
    }
    throw err;
  }
}
function getGlobalGitIdentity() {
  let gitInstalled = true;
  try {
    execFileSync("git", ["--version"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 4e3 });
  } catch (err) {
    if (err?.code === "ENOENT") gitInstalled = false;
  }
  if (!gitInstalled) {
    return { gitInstalled: false, userName: "", userEmail: "", configured: false };
  }
  const readGlobalKey = (key) => {
    try {
      return execFileSync("git", ["config", "--global", "--get", key], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 4e3
      }).trim();
    } catch {
      return "";
    }
  };
  const userName = readGlobalKey("user.name");
  const userEmail = readGlobalKey("user.email");
  return {
    gitInstalled: true,
    userName,
    userEmail,
    configured: Boolean(userName && userEmail)
  };
}
function setGlobalGitIdentity({ userName, userEmail }) {
  const name = String(userName || "").trim();
  const email = String(userEmail || "").trim();
  if (!name) {
    throw new Error("\u8BF7\u586B\u5199\u5168\u5C40 Git \u7528\u6237\u540D\uFF08user.name\uFF09");
  }
  if (!email) {
    throw new Error("\u8BF7\u586B\u5199\u5168\u5C40 Git \u90AE\u7BB1\uFF08user.email\uFF09");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("\u8BF7\u8F93\u5165\u6709\u6548\u7684 Git \u90AE\u7BB1\u5730\u5740\uFF08\u4F8B\u5982 name@example.com\uFF09");
  }
  runGit(["config", "--global", "user.name", name], { actionLabel: "\u914D\u7F6E\u5168\u5C40 Git \u7528\u6237\u540D", timeout: 1e4 });
  runGit(["config", "--global", "user.email", email], { actionLabel: "\u914D\u7F6E\u5168\u5C40 Git \u90AE\u7BB1", timeout: 1e4 });
  const saved = getGlobalGitIdentity();
  if (!saved.userName || !saved.userEmail) {
    throw new Error("\u5168\u5C40 Git \u8EAB\u4EFD\u5199\u5165\u540E\u6821\u9A8C\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u672C\u673A ~/.gitconfig \u6743\u9650");
  }
  return {
    userName: saved.userName,
    userEmail: saved.userEmail,
    commands: [
      `git config --global user.name "${saved.userName}"`,
      `git config --global user.email "${saved.userEmail}"`
    ]
  };
}
function getSyncInfo(vaultDir) {
  const targetVault = normalizeFsPath(vaultDir);
  const manifestPath = path.join(targetVault, ".vault-sync-manifest.json");
  const manifest = readJsonSafe(manifestPath, null);
  let gitRemote = "";
  let localHead = "";
  const isGitRepo = fs.existsSync(path.join(targetVault, ".git"));
  if (isGitRepo) {
    try {
      gitRemote = execFileSync("git", ["-C", targetVault, "remote", "get-url", "origin"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 4e3
      }).trim();
    } catch {
      gitRemote = "";
    }
    localHead = getGitHeadCommit(targetVault);
  }
  const identity = getGlobalGitIdentity();
  const managedSet = buildManagedPluginSkillSet(scanInstalledExtensions());
  const standaloneList = scanStandaloneLooseGlobalSkills(getHomeGeminiDir(), managedSet);
  const untrackedLooseSkills = [];
  for (const item of standaloneList) {
    if (item.isPluginManaged) continue;
    const vaultSkillDir = path.join(targetVault, item.dirName);
    if (!fs.existsSync(path.join(vaultSkillDir, "SKILL.md"))) {
      untrackedLooseSkills.push(item.dirName);
    } else {
      const vHash = hashDirNormalizedForSync(vaultSkillDir);
      if (vHash.digest !== item.digest) untrackedLooseSkills.push(item.dirName);
    }
  }
  return {
    hasSnapshot: Boolean(manifest),
    manifestVersion: manifest?.version || 0,
    updatedAt: manifest?.updatedAt || "",
    sourceHost: manifest?.sourceHost || "",
    vaultSkillsCount: Array.isArray(manifest?.vaultSkills) ? manifest.vaultSkills.length : scanVaultSkills(targetVault).length,
    looseSkillsCount: Array.isArray(manifest?.looseSkills) ? manifest.looseSkills.length : 0,
    untrackedLooseSkills,
    pluginsCount: Array.isArray(manifest?.plugins) ? manifest.plugins.length : 0,
    globalSkillsCount: Array.isArray(manifest?.globalSkills) ? manifest.globalSkills.length : 0,
    globalRulesCount: Array.isArray(manifest?.globalRules) ? manifest.globalRules.length : listBackedUpUserRuleFiles(path.join(targetVault, USER_RULES_BACKUP_DIR)).length,
    deletedPluginsCount: Array.isArray(manifest?.deletedPlugins) ? manifest.deletedPlugins.length : 0,
    deletedSkillsCount: Array.isArray(manifest?.deletedSkills) ? manifest.deletedSkills.length : 0,
    isGitRepo,
    gitRemote,
    localHead: localHead ? localHead.slice(0, 7) : "",
    gitInstalled: identity.gitInstalled,
    gitUserName: identity.userName,
    gitUserEmail: identity.userEmail,
    gitIdentityConfigured: identity.configured
  };
}
var USER_RULES_BACKUP_DIR = "_user_rules";
function collectLocalGlobalRuleFiles(homeGeminiDir = getHomeGeminiDir()) {
  const base = normalizeFsPath(homeGeminiDir);
  const found = [];
  const fixedRelPaths = [
    "GEMINI.md",
    "AGENTS.md",
    path.join("config", "GEMINI.md"),
    path.join("config", "AGENTS.md")
  ];
  for (const rel of fixedRelPaths) {
    const full = path.join(base, rel);
    try {
      if (fs.existsSync(full) && fs.statSync(full).isFile()) {
        found.push({ rel: rel.replace(/\\/g, "/"), fullPath: full });
      }
    } catch {
    }
  }
  const globalRulesDir = path.join(base, "config", "rules");
  if (fs.existsSync(globalRulesDir)) {
    const walkRules = (dir, prefix) => {
      let entries = [];
      try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name)) continue;
        const full = path.join(dir, entry.name);
        const rel = `${prefix}/${entry.name}`;
        if (entry.isDirectory()) {
          walkRules(full, rel);
        } else if (entry.isFile() && /\.md$/i.test(entry.name)) {
          found.push({ rel, fullPath: full });
        }
      }
    };
    walkRules(globalRulesDir, "config/rules");
  }
  found.sort((a, b) => a.rel.localeCompare(b.rel));
  return found;
}
function listBackedUpUserRuleFiles(rulesBackupRoot) {
  if (!fs.existsSync(rulesBackupRoot)) return [];
  const found = [];
  const walk = (dir, prefix = "") => {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(full, rel);
      else if (entry.isFile() && /\.md$/i.test(entry.name)) found.push(rel);
    }
  };
  walk(rulesBackupRoot, "");
  found.sort((a, b) => a.localeCompare(b));
  return found;
}
function normalizeRuleTextForCompare(filePath) {
  return fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
}
function isSafeGlobalRuleRelPath(rel) {
  const norm = String(rel || "").replace(/\\/g, "/").replace(/^\/+/, "");
  if (!norm || norm.includes("..") || !/\.md$/i.test(norm)) return false;
  return norm === "GEMINI.md" || norm === "AGENTS.md" || norm === "config/GEMINI.md" || norm === "config/AGENTS.md" || norm.startsWith("config/rules/");
}
function backupGlobalUserRulesToVault(vaultDir, homeGeminiDir = getHomeGeminiDir()) {
  const targetVault = normalizeFsPath(vaultDir);
  const rulesBackupRoot = path.join(targetVault, USER_RULES_BACKUP_DIR);
  const localRules = collectLocalGlobalRuleFiles(homeGeminiDir);
  if (fs.existsSync(rulesBackupRoot)) {
    fs.rmSync(rulesBackupRoot, { recursive: true, force: true });
  }
  const backedUp = [];
  for (const item of localRules) {
    const dest = path.join(rulesBackupRoot, ...item.rel.split("/"));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(item.fullPath, dest);
    backedUp.push(item.rel);
  }
  return backedUp;
}
function restoreGlobalUserRulesFromVault(vaultDir, dataDir, { updateExisting = true, manifestRules = null, homeGeminiDir = getHomeGeminiDir() } = {}) {
  const targetVault = normalizeFsPath(vaultDir);
  const rulesBackupRoot = path.join(targetVault, USER_RULES_BACKUP_DIR);
  const relList = Array.isArray(manifestRules) && manifestRules.length > 0 ? manifestRules : listBackedUpUserRuleFiles(rulesBackupRoot);
  const restored = [];
  const skippedExisting = [];
  const warnings = [];
  if (relList.length === 0) return { restored, skippedExisting, warnings };
  const baseHome = normalizeFsPath(homeGeminiDir);
  const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const backupBaseDir = path.join(resolveDataDir(dataDir), "rules-backups", stamp);
  for (const rawRel of relList) {
    const rel = String(rawRel || "").replace(/\\/g, "/");
    if (!isSafeGlobalRuleRelPath(rel)) continue;
    const src = path.join(rulesBackupRoot, ...rel.split("/"));
    if (!fs.existsSync(src) || !fs.statSync(src).isFile()) continue;
    const dest = path.join(baseHome, ...rel.split("/"));
    const resolvedDest = normalizeFsPath(dest);
    if (!resolvedDest.startsWith(baseHome + path.sep)) continue;
    try {
      if (!fs.existsSync(resolvedDest)) {
        fs.mkdirSync(path.dirname(resolvedDest), { recursive: true });
        fs.copyFileSync(src, resolvedDest);
        restored.push(rel);
      } else {
        const srcText = normalizeRuleTextForCompare(src);
        const dstText = normalizeRuleTextForCompare(resolvedDest);
        if (srcText === dstText) continue;
        if (!updateExisting) {
          skippedExisting.push(rel);
          continue;
        }
        const bakPath = path.join(backupBaseDir, ...rel.split("/"));
        fs.mkdirSync(path.dirname(bakPath), { recursive: true });
        fs.copyFileSync(resolvedDest, bakPath);
        fs.copyFileSync(src, resolvedDest);
        restored.push(rel);
        warnings.push(`\u5DF2\u66F4\u65B0\u5168\u5C40\u89C4\u5219 ${rel}\uFF08\u672C\u673A\u65E7\u7248\u5DF2\u81EA\u52A8\u5907\u4EFD\u5230 ${bakPath}\uFF09`);
      }
    } catch (err) {
      warnings.push(`\u6062\u590D\u5168\u5C40\u89C4\u5219 ${rel} \u5931\u8D25: ${err.message}`);
    }
  }
  return { restored, skippedExisting, warnings };
}
function copyPluginDirForBackup(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (shouldSkipSyncEntry(entry.name) || entry.name === "Thumbs.db") continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyPluginDirForBackup(s, d);
    else if (entry.isFile()) fs.copyFileSync(s, d);
  }
}
function buildManagedPluginSkillSet(exts = []) {
  const managed = /* @__PURE__ */ new Set();
  for (const e of exts || []) {
    if (!e || e.dirName === "skill-vault") continue;
    for (const s of e.skillNames || []) managed.add(s);
  }
  return managed;
}
function scanStandaloneLooseGlobalSkills(homeGeminiDir = getHomeGeminiDir(), managedPluginSkillSet = /* @__PURE__ */ new Set()) {
  const looseRoot = path.join(normalizeFsPath(homeGeminiDir), "config", "skills");
  if (!fs.existsSync(looseRoot)) return [];
  const items = [];
  let entries = [];
  try {
    entries = fs.readdirSync(looseRoot, { withFileTypes: true });
  } catch {
    return [];
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name) || shouldSkipSyncEntry(entry.name)) continue;
    const fullPath = path.join(looseRoot, entry.name);
    if (!fs.existsSync(path.join(fullPath, "SKILL.md"))) continue;
    const hash = hashDirNormalizedForSync(fullPath);
    items.push({
      dirName: entry.name,
      fullPath,
      digest: hash.digest,
      fileCount: hash.fileCount,
      isPluginManaged: managedPluginSkillSet.has(entry.name)
    });
  }
  items.sort((a, b) => a.dirName.localeCompare(b.dirName));
  return items;
}
function autoCollectLooseGlobalSkillsToVault(targetVault, homeGeminiDir = getHomeGeminiDir(), { managedPluginSkillSet = /* @__PURE__ */ new Set(), deletedSkillsSet = /* @__PURE__ */ new Set() } = {}) {
  const standaloneItems = scanStandaloneLooseGlobalSkills(homeGeminiDir, managedPluginSkillSet);
  const registry = loadVaultRegistry(targetVault);
  let registryDirty = false;
  const collected = [];
  const updated = [];
  const skippedPluginShadow = [];
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  for (const item of standaloneItems) {
    if (item.isPluginManaged) {
      skippedPluginShadow.push(item.dirName);
      continue;
    }
    const destDir = path.join(targetVault, item.dirName);
    let realSrc = item.fullPath;
    let realDest = destDir;
    try {
      realSrc = fs.realpathSync(item.fullPath);
      if (fs.existsSync(destDir)) realDest = fs.realpathSync(destDir);
    } catch {
    }
    const isSameRealDir = fs.existsSync(destDir) && normalizeFsPath(realSrc) === normalizeFsPath(realDest);
    const existedInVault = fs.existsSync(path.join(destDir, "SKILL.md"));
    const prevHash = existedInVault ? hashDirNormalizedForSync(destDir) : { digest: "", fileCount: 0 };
    if (!isSameRealDir && (!existedInVault || prevHash.digest !== item.digest)) {
      replaceSkillDirAtomically(item.fullPath, destDir, targetVault);
      if (existedInVault) updated.push(item.dirName);
      else collected.push(item.dirName);
    }
    const prevReg = registry.skills[item.dirName];
    if (!prevReg || collected.includes(item.dirName) || updated.includes(item.dirName)) {
      registry.skills[item.dirName] = {
        ...prevReg || {},
        source: prevReg?.source || "global-loose",
        originPath: item.fullPath,
        installedAt: prevReg?.installedAt || nowIso,
        updatedAt: nowIso,
        installType: prevReg?.installType || "local"
      };
      if (!registry.packAliases["global-loose"]) {
        registry.packAliases["global-loose"] = {
          title: BUILTIN_PACK_META["global-loose"].title,
          description: BUILTIN_PACK_META["global-loose"].description
        };
      }
      registryDirty = true;
    }
    if (deletedSkillsSet.has(item.dirName)) {
      deletedSkillsSet.delete(item.dirName);
    }
  }
  const prunedRegistry = [];
  for (const skillName of Object.keys(registry.skills || {})) {
    const skillMd = path.join(targetVault, skillName, "SKILL.md");
    if (!fs.existsSync(skillMd)) {
      delete registry.skills[skillName];
      prunedRegistry.push(skillName);
      registryDirty = true;
    }
  }
  if (registryDirty) {
    saveVaultRegistry(targetVault, registry);
  }
  return {
    collected,
    updated,
    skippedPluginShadow,
    prunedRegistry,
    standaloneItems
  };
}
function restoreLooseGlobalSkillsFromVault(targetVault, dataDir, {
  manifestLooseSkills = [],
  globalSkillsSet = /* @__PURE__ */ new Set(),
  deletedSkills = [],
  updateExisting = true,
  homeGeminiDir = getHomeGeminiDir()
} = {}) {
  const baseHome = normalizeFsPath(homeGeminiDir);
  const looseRoot = path.join(baseHome, "config", "skills");
  const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const removedBackupRoot = path.join(resolveDataDir(dataDir), "removed-skills-backup", stamp);
  const updatedBackupRoot = path.join(resolveDataDir(dataDir), "loose-skills-backup", stamp);
  const cleanedDeletedSkills = [];
  const restoredLooseSkills = [];
  const updatedLooseSkills = [];
  const skippedLooseSkills = [];
  const warnings = [];
  for (const rawName of deletedSkills || []) {
    const safeName = String(rawName || "").trim();
    if (!safeName || safeName.includes("/") || safeName.includes("\\") || safeName.includes("..")) continue;
    const standaloneDir = path.join(looseRoot, safeName);
    if (!samePath(path.dirname(standaloneDir), looseRoot) || !fs.existsSync(standaloneDir)) continue;
    try {
      const bakDir = path.join(removedBackupRoot, safeName);
      copyDirFiltered(standaloneDir, bakDir);
      fs.rmSync(standaloneDir, { recursive: true, force: true });
      cleanedDeletedSkills.push(safeName);
      warnings.push(`\u5DF2\u6309\u5220\u9664\u5893\u7891\u6E05\u7406\u672C\u673A\u6563\u88C5\u6280\u80FD ${safeName}\uFF08\u539F\u6587\u4EF6\u5DF2\u5B89\u5168\u5907\u4EFD\u5230 ${bakDir}\uFF09`);
    } catch (err) {
      warnings.push(`\u6E05\u7406\u5DF2\u5220\u6563\u88C5\u6280\u80FD ${safeName} \u5931\u8D25: ${err.message}`);
    }
  }
  for (const entry of manifestLooseSkills || []) {
    const dirName = String(typeof entry === "string" ? entry : entry?.dirName || "").trim();
    if (!dirName || dirName.includes("/") || dirName.includes("\\") || dirName.includes("..")) continue;
    if (globalSkillsSet.has(dirName)) continue;
    const srcDir = path.join(targetVault, dirName);
    if (!fs.existsSync(path.join(srcDir, "SKILL.md"))) {
      warnings.push(`\u4ED3\u5E93\u4E2D\u7F3A\u5C11\u6563\u88C5\u6280\u80FD ${dirName}\uFF0C\u65E0\u6CD5\u8FD8\u539F\u5230\u672C\u673A`);
      continue;
    }
    const destDir = path.join(looseRoot, dirName);
    if (!samePath(path.dirname(destDir), looseRoot)) continue;
    try {
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(looseRoot, { recursive: true });
        copyDirFiltered(srcDir, destDir);
        restoredLooseSkills.push(dirName);
      } else {
        const srcHash = hashDirNormalizedForSync(srcDir);
        const dstHash = hashDirNormalizedForSync(destDir);
        if (srcHash.digest === dstHash.digest) continue;
        if (!updateExisting) {
          skippedLooseSkills.push(dirName);
          continue;
        }
        const bakDir = path.join(updatedBackupRoot, dirName);
        copyDirFiltered(destDir, bakDir);
        mirrorDirInPlace(srcDir, destDir);
        updatedLooseSkills.push(dirName);
        warnings.push(`\u5DF2\u8986\u76D6\u66F4\u65B0\u672C\u673A\u6563\u88C5\u6280\u80FD ${dirName}\uFF08\u672C\u673A\u65E7\u7248\u5DF2\u5907\u4EFD\u5230 ${bakDir}\uFF09`);
      }
    } catch (err) {
      warnings.push(`\u8FD8\u539F\u6563\u88C5\u6280\u80FD ${dirName} \u5931\u8D25: ${err.message}`);
    }
  }
  return {
    cleanedDeletedSkills,
    restoredLooseSkills,
    updatedLooseSkills,
    skippedLooseSkills,
    warnings
  };
}
function createVaultSyncSnapshot(vaultDir, customOutputDir = "") {
  const targetVault = normalizeFsPath(vaultDir);
  fs.mkdirSync(targetVault, { recursive: true });
  const backupRoot = path.join(targetVault, "_plugins_backup");
  fs.mkdirSync(backupRoot, { recursive: true });
  const prevManifest = readJsonSafe(path.join(targetVault, ".vault-sync-manifest.json"), {});
  const prevDeleted = new Set(Array.isArray(prevManifest?.deletedPlugins) ? prevManifest.deletedPlugins : []);
  const prevDeletedSkills = new Set(Array.isArray(prevManifest?.deletedSkills) ? prevManifest.deletedSkills : []);
  const preExts = scanInstalledExtensions().filter((e) => e.dirName !== "skill-vault");
  const managedPluginSkillSet = buildManagedPluginSkillSet(preExts);
  const looseSync = autoCollectLooseGlobalSkillsToVault(targetVault, getHomeGeminiDir(), {
    managedPluginSkillSet,
    deletedSkillsSet: prevDeletedSkills
  });
  const skills = scanVaultSkills(targetVault);
  const vaultSkillSet = new Set(skills.map((s) => s.dirName));
  const exts = scanInstalledExtensions(vaultSkillSet, targetVault).filter((e) => e.dirName !== "skill-vault");
  const glCfg = readGlobalSkillsConfig(targetVault);
  const globalSkillsSet = new Set(glCfg.enabledSkills || []);
  const activeDirNames = /* @__PURE__ */ new Set();
  const pluginEntries = [];
  for (const ext of exts) {
    activeDirNames.add(ext.dirName);
    prevDeleted.delete(ext.dirName);
    prevDeleted.delete(ext.cliName);
    prevDeleted.delete(ext.name);
    const hasBackup = !ext.marketplaceSource;
    if (hasBackup && fs.existsSync(ext.pluginPath)) {
      const destBackup = path.join(backupRoot, ext.dirName);
      if (fs.existsSync(destBackup)) fs.rmSync(destBackup, { recursive: true, force: true });
      copyPluginDirForBackup(ext.pluginPath, destBackup);
    }
    pluginEntries.push({
      dirName: ext.dirName,
      cliName: ext.cliName,
      name: ext.name,
      title: ext.title,
      enabled: ext.enabled,
      marketplaceSource: ext.marketplaceSource || "",
      isOfficial: Boolean(ext.isOfficial),
      backedUpLocally: hasBackup,
      skillNames: ext.skillNames || []
    });
  }
  if (fs.existsSync(backupRoot)) {
    for (const d of fs.readdirSync(backupRoot, { withFileTypes: true })) {
      if (d.isDirectory() && !activeDirNames.has(d.name)) {
        fs.rmSync(path.join(backupRoot, d.name), { recursive: true, force: true });
      }
    }
  }
  const backedUpRules = backupGlobalUserRulesToVault(targetVault);
  const standaloneNonPluginSet = new Set(
    looseSync.standaloneItems.filter((x) => !x.isPluginManaged).map((x) => x.dirName)
  );
  const vaultSkillsManifest = [];
  const looseSkillsManifest = [];
  for (const s of skills) {
    const h = hashDirNormalizedForSync(s.skillDir);
    prevDeletedSkills.delete(s.dirName);
    vaultSkillsManifest.push({
      dirName: s.dirName,
      source: s.source || "manual",
      digest: h.digest,
      fileCount: h.fileCount
    });
    if (s.source === "global-loose" || standaloneNonPluginSet.has(s.dirName)) {
      looseSkillsManifest.push({
        dirName: s.dirName,
        digest: h.digest,
        fileCount: h.fileCount,
        inGlobalSkills: globalSkillsSet.has(s.dirName)
      });
    }
  }
  const manifest = {
    version: 2,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    sourceHost: os.hostname(),
    globalSkills: glCfg.enabledSkills || [],
    globalRules: backedUpRules,
    vaultSkills: vaultSkillsManifest,
    looseSkills: looseSkillsManifest,
    plugins: pluginEntries,
    deletedPlugins: Array.from(prevDeleted).sort(),
    deletedSkills: Array.from(prevDeletedSkills).sort()
  };
  fs.writeFileSync(
    path.join(targetVault, ".vault-sync-manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  );
  const giPath = path.join(targetVault, ".gitignore");
  if (!fs.existsSync(giPath)) {
    fs.writeFileSync(giPath, "_exports/\nnode_modules/\n*.log\n.DS_Store\nThumbs.db\n", "utf8");
  }
  let savedDir = targetVault;
  const trimmedCustom = String(customOutputDir || "").trim();
  if (trimmedCustom) {
    const dest = normalizeFsPath(trimmedCustom);
    if (!samePath(dest, targetVault)) {
      fs.mkdirSync(dest, { recursive: true });
      for (const e of fs.readdirSync(targetVault, { withFileTypes: true })) {
        if (e.name === "_exports" || SKIP_DIRS.has(e.name)) continue;
        const srcPath = path.join(targetVault, e.name);
        const dstPath = path.join(dest, e.name);
        if (e.isDirectory()) {
          if (fs.existsSync(dstPath)) fs.rmSync(dstPath, { recursive: true, force: true });
          copyDirFiltered(srcPath, dstPath);
        } else if (e.isFile()) {
          fs.copyFileSync(srcPath, dstPath);
        }
      }
      savedDir = dest;
    }
  }
  const selfCheck = runVaultSyncSelfCheck(targetVault, { mode: "snapshot", checkRemote: false });
  return {
    savedDir,
    vaultSkillsCount: vaultSkillsManifest.length,
    looseSkillsCount: looseSkillsManifest.length,
    autoCollectedLooseSkills: looseSync.collected,
    autoUpdatedLooseSkills: looseSync.updated,
    prunedRegistrySkills: looseSync.prunedRegistry,
    pluginsCount: pluginEntries.length,
    globalSkillsCount: manifest.globalSkills.length,
    globalRulesCount: backedUpRules.length,
    deletedPluginsCount: manifest.deletedPlugins.length,
    deletedSkillsCount: manifest.deletedSkills.length,
    updatedAt: manifest.updatedAt,
    selfCheck
  };
}
var RUNTIME_SKIP_NAMES = /* @__PURE__ */ new Set(["daemon.log", ".daemon.pid", ".bundle-cache", "backups"]);
function shouldSkipSyncEntry(name) {
  return SKIP_DIRS.has(name) || RUNTIME_SKIP_NAMES.has(name) || name === ".DS_Store" || name.startsWith(".staging-") || name.startsWith(".rollback-") || /\.(?:log|pid)$/i.test(name);
}
function parseSemver(ver) {
  const m = String(ver || "").trim().match(/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/);
  if (!m) return null;
  const pre = m[4] ? m[4].split(".").map((part) => /^\d+$/.test(part) ? Number(part) : part) : [];
  return { core: [Number(m[1]), Number(m[2]), Number(m[3])], pre };
}
function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return null;
  for (let i = 0; i < 3; i++) {
    if (pa.core[i] !== pb.core[i]) return pa.core[i] > pb.core[i] ? 1 : -1;
  }
  if (pa.pre.length === 0 && pb.pre.length === 0) return 0;
  if (pa.pre.length === 0) return 1;
  if (pb.pre.length === 0) return -1;
  const len = Math.max(pa.pre.length, pb.pre.length);
  for (let i = 0; i < len; i++) {
    const x = pa.pre[i];
    const y = pb.pre[i];
    if (x === void 0) return -1;
    if (y === void 0) return 1;
    if (x === y) continue;
    const xNum = typeof x === "number";
    const yNum = typeof y === "number";
    if (xNum && yNum) return x > y ? 1 : -1;
    if (xNum !== yNum) return xNum ? -1 : 1;
    return String(x) > String(y) ? 1 : -1;
  }
  return 0;
}
function readPluginVersion(dir) {
  const json = readJsonSafe(path.join(dir, "plugin.json"), null);
  return String(json?.version || "").trim();
}
function hashFileSha256(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}
function walkSyncFiles(rootDir, baseDir = rootDir, acc = []) {
  if (!fs.existsSync(rootDir)) return acc;
  const entries = fs.readdirSync(rootDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (shouldSkipSyncEntry(entry.name) || entry.isSymbolicLink()) continue;
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) walkSyncFiles(fullPath, baseDir, acc);
    else if (entry.isFile()) {
      acc.push(path.relative(baseDir, fullPath));
    }
  }
  return acc;
}
function filesEqualSafe(srcFile, destFile) {
  let destStat;
  try {
    destStat = fs.lstatSync(destFile);
  } catch {
    return false;
  }
  if (!destStat.isFile()) return false;
  const srcStat = fs.statSync(srcFile);
  if (srcStat.size !== destStat.size) return false;
  return hashFileSha256(srcFile) === hashFileSha256(destFile);
}
function computeSyncOverlayDiff(srcRoot, destRoot) {
  const relFiles = walkSyncFiles(srcRoot);
  let changedCount = 0;
  for (const rel of relFiles) {
    if (!filesEqualSafe(path.join(srcRoot, rel), path.join(destRoot, rel))) {
      changedCount++;
    }
  }
  return { changedCount, srcFileCount: relFiles.length };
}
function applySyncOverlay(srcRoot, destRoot) {
  const relFiles = walkSyncFiles(srcRoot);
  let copiedCount = 0;
  for (const rel of relFiles) {
    const srcFile = path.join(srcRoot, rel);
    const destFile = path.join(destRoot, rel);
    if (!filesEqualSafe(srcFile, destFile)) {
      fs.mkdirSync(path.dirname(destFile), { recursive: true });
      fs.copyFileSync(srcFile, destFile);
      copiedCount++;
    }
  }
  return copiedCount;
}
function detectDirtyWorkingTree(repoDir) {
  const out = runGit(["-C", repoDir, "status", "--porcelain"], {
    actionLabel: "\u68C0\u67E5\u672C\u5730\u4ED3\u5E93\u53D8\u66F4\u72B6\u6001",
    timeout: 15e3
  });
  const lines = out.split(/\r?\n/).map((l) => l.trimEnd()).filter(Boolean);
  return { dirty: lines.length > 0, count: lines.length, sample: lines.slice(0, 6) };
}
function getGitHeadCommit(repoDir) {
  try {
    return execFileSync("git", ["-C", repoDir, "rev-parse", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 5e3
    }).trim();
  } catch {
    return "";
  }
}
function detectShadowingStandaloneSkills(targetVault, manifest) {
  const globalSkillsDir = path.join(getHomeGeminiDir(), "config", "skills");
  if (!fs.existsSync(globalSkillsDir)) return [];
  const managedSet = /* @__PURE__ */ new Set();
  for (const p of manifest?.plugins || []) {
    if (p.dirName === "skill-vault") continue;
    for (const s of p.skillNames || []) managedSet.add(s);
  }
  if (managedSet.size === 0) return [];
  const found = [];
  let entries = [];
  try {
    entries = fs.readdirSync(globalSkillsDir, { withFileTypes: true });
  } catch {
    return [];
  }
  for (const e of entries) {
    if (!managedSet.has(e.name)) continue;
    const standaloneDir = path.join(globalSkillsDir, e.name);
    const vaultSkillDir = path.join(targetVault, e.name);
    let realStandalone = standaloneDir;
    let realVault = vaultSkillDir;
    try {
      realStandalone = fs.realpathSync(standaloneDir);
      if (fs.existsSync(vaultSkillDir)) realVault = fs.realpathSync(vaultSkillDir);
    } catch {
    }
    if (fs.existsSync(vaultSkillDir) && normalizeFsPath(realStandalone) === normalizeFsPath(realVault)) {
      continue;
    }
    let differs = false;
    if (fs.existsSync(vaultSkillDir)) {
      const d1 = computeSyncOverlayDiff(vaultSkillDir, standaloneDir);
      const d2 = computeSyncOverlayDiff(standaloneDir, vaultSkillDir);
      differs = d1.changedCount > 0 || d2.changedCount > 0;
    }
    found.push({ name: e.name, differs });
  }
  return found;
}
function getGitRefCommit(repoDir, refName) {
  try {
    return execFileSync("git", ["-C", repoDir, "rev-parse", "--verify", refName], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 5e3
    }).trim();
  } catch {
    return "";
  }
}
function getGitRemoteBranchHead(repoDir, branch = "main") {
  try {
    const out = runGit(["-C", repoDir, "ls-remote", "--heads", "origin", branch], {
      actionLabel: "\u6821\u9A8C\u8FDC\u7AEF\u6700\u65B0\u63D0\u4EA4",
      timeout: 2e4,
      nonInteractive: true,
      network: true
    });
    const first = out.split(/\r?\n/).map((l) => l.trim()).find(Boolean);
    return first ? first.split(/\s+/)[0] : "";
  } catch {
    return "";
  }
}
function detectGitRemoteDefaultBranch(repoDir) {
  try {
    const sym = execFileSync("git", ["-C", repoDir, "symbolic-ref", "--short", "refs/remotes/origin/HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 5e3
    }).trim();
    if (sym && sym.startsWith("origin/")) return sym.slice("origin/".length);
  } catch {
  }
  if (getGitRefCommit(repoDir, "refs/remotes/origin/main")) return "main";
  if (getGitRefCommit(repoDir, "refs/remotes/origin/master")) return "master";
  return "main";
}
function runVaultSyncSelfCheck(vaultDir, options = {}) {
  const {
    mode = "manual",
    checkRemote = false,
    expectedRemoteHead = "",
    homeGeminiDir = getHomeGeminiDir()
  } = options || {};
  const targetVault = normalizeFsPath(vaultDir);
  const baseHome = normalizeFsPath(homeGeminiDir);
  const checks = [];
  const addCheck = (id, label, status, summary, details = []) => {
    checks.push({ id, label, status, summary, details });
  };
  const linkPath = path.join(baseHome, VAULT_LINK_DIR_NAME);
  if (!fs.existsSync(targetVault)) {
    addCheck("vault_link", "\u4ED3\u5E93\u76EE\u5F55\u4E0E\u7CFB\u7EDF\u8054\u63A5", "fail", `\u7EDF\u4E00\u4ED3\u5E93\u76EE\u5F55\u4E0D\u5B58\u5728\uFF1A${targetVault}`);
  } else {
    let linkOk = false;
    let resolvedLink = "";
    try {
      if (fs.existsSync(linkPath)) {
        resolvedLink = normalizeFsPath(fs.realpathSync(linkPath));
        const resolvedVault = normalizeFsPath(fs.realpathSync(targetVault));
        linkOk = resolvedLink === resolvedVault;
      }
    } catch {
      linkOk = false;
    }
    if (linkOk) {
      addCheck("vault_link", "\u4ED3\u5E93\u76EE\u5F55\u4E0E\u7CFB\u7EDF\u8054\u63A5", "pass", `\u5DF2\u6B63\u786E\u7ED1\u5B9A\u81F3 ${targetVault}`);
    } else {
      addCheck(
        "vault_link",
        "\u4ED3\u5E93\u76EE\u5F55\u4E0E\u7CFB\u7EDF\u8054\u63A5",
        "fail",
        `~/.gemini/${VAULT_LINK_DIR_NAME} \u672A\u6B63\u786E\u6307\u5411\u5F53\u524D\u4ED3\u5E93`,
        [resolvedLink ? `\u5F53\u524D\u6307\u5411\uFF1A${resolvedLink}\uFF0C\u671F\u671B\uFF1A${targetVault}` : `\u8054\u63A5\u4E0D\u5B58\u5728\uFF1A${linkPath}`]
      );
    }
  }
  const manifestPath = path.join(targetVault, ".vault-sync-manifest.json");
  const registryPath = path.join(targetVault, ".vault-registry.json");
  const manifest = readJsonSafe(manifestPath, null);
  const registry = readJsonSafe(registryPath, null);
  const orphanRegSkills = [];
  if (registry?.skills && typeof registry.skills === "object") {
    for (const name of Object.keys(registry.skills)) {
      if (!fs.existsSync(path.join(targetVault, name, "SKILL.md"))) orphanRegSkills.push(name);
    }
  }
  if (!manifest) {
    addCheck("manifest_registry", "\u540C\u6B65\u6E05\u5355\u4E0E\u6CE8\u518C\u8868", "warn", "\u5C1A\u672A\u751F\u6210 .vault-sync-manifest.json \u5FEB\u7167");
  } else if (!registry) {
    addCheck("manifest_registry", "\u540C\u6B65\u6E05\u5355\u4E0E\u6CE8\u518C\u8868", "fail", "\u6CE8\u518C\u8868 .vault-registry.json \u7F3A\u5931\u6216\u635F\u574F");
  } else if (orphanRegSkills.length > 0) {
    addCheck(
      "manifest_registry",
      "\u540C\u6B65\u6E05\u5355\u4E0E\u6CE8\u518C\u8868",
      "warn",
      `\u53D1\u73B0 ${orphanRegSkills.length} \u4E2A\u6307\u5411\u7F3A\u5931\u76EE\u5F55\u7684\u5B64\u513F\u6CE8\u518C\u9879`,
      orphanRegSkills
    );
  } else {
    addCheck(
      "manifest_registry",
      "\u540C\u6B65\u6E05\u5355\u4E0E\u6CE8\u518C\u8868",
      "pass",
      `\u6E05\u5355 v${manifest.version || 1} \u4E0E\u6CE8\u518C\u8868\u5B8C\u6574\u4E00\u81F4\uFF08${Object.keys(registry.skills || {}).length} \u6761\u767B\u8BB0\uFF09`
    );
  }
  let localHead = "";
  let remoteHead = expectedRemoteHead || "";
  const isGitRepo = fs.existsSync(path.join(targetVault, ".git"));
  if (!isGitRepo) {
    addCheck("git_sync", "Git \u4ED3\u5E93\u4E0E\u8FDC\u7AEF\u5BF9\u9F50", "warn", "\u5F53\u524D\u4ED3\u5E93\u5C1A\u672A\u521D\u59CB\u5316\u6216\u7ED1\u5B9A Git \u8FDC\u7AEF");
  } else {
    localHead = getGitHeadCommit(targetVault);
    const branch = detectGitRemoteDefaultBranch(targetVault);
    let dirty = { dirty: false, count: 0, sample: [] };
    try {
      dirty = detectDirtyWorkingTree(targetVault);
    } catch {
    }
    if (!remoteHead && checkRemote) {
      remoteHead = getGitRemoteBranchHead(targetVault, branch);
    }
    if (!remoteHead) {
      remoteHead = getGitRefCommit(targetVault, `refs/remotes/origin/${branch}`);
    }
    const details = [];
    if (localHead) details.push(`\u672C\u5730 HEAD\uFF1A${localHead.slice(0, 7)}`);
    if (remoteHead) details.push(`\u8FDC\u7AEF ${branch}\uFF1A${remoteHead.slice(0, 7)}`);
    if (dirty.dirty) details.push(`\u672A\u63D0\u4EA4\u6539\u52A8\uFF08${dirty.count} \u9879\uFF09\uFF1A${dirty.sample.join("\u3001")}`);
    if (remoteHead && localHead && localHead !== remoteHead) {
      addCheck(
        "git_sync",
        "Git \u4ED3\u5E93\u4E0E\u8FDC\u7AEF\u5BF9\u9F50",
        mode === "push" || mode === "pull" ? "fail" : "warn",
        `\u672C\u5730 HEAD (${localHead.slice(0, 7)}) \u4E0E\u8FDC\u7AEF ${branch} (${remoteHead.slice(0, 7)}) \u4E0D\u4E00\u81F4`,
        details
      );
    } else if (dirty.dirty) {
      addCheck(
        "git_sync",
        "Git \u4ED3\u5E93\u4E0E\u8FDC\u7AEF\u5BF9\u9F50",
        mode === "push" ? "warn" : "warn",
        `\u672C\u5730\u4ED3\u5E93\u6709 ${dirty.count} \u9879\u672A\u63D0\u4EA4\u53D8\u66F4\uFF08\u63A8\u9001\u540E\u53EF\u5BF9\u9F50\uFF09`,
        details
      );
    } else if (localHead && remoteHead) {
      addCheck(
        "git_sync",
        "Git \u4ED3\u5E93\u4E0E\u8FDC\u7AEF\u5BF9\u9F50",
        "pass",
        `\u672C\u5730\u4E0E\u8FDC\u7AEF ${branch} \u5B8C\u5168\u4E00\u81F4\uFF08${localHead.slice(0, 7)}\uFF09\uFF0C\u5DE5\u4F5C\u533A\u5E72\u51C0`,
        details
      );
    } else {
      addCheck("git_sync", "Git \u4ED3\u5E93\u4E0E\u8FDC\u7AEF\u5BF9\u9F50", "warn", "\u672C\u5730 Git \u6B63\u5E38\uFF0C\u4F46\u5C1A\u672A\u83B7\u53D6\u5230\u8FDC\u7AEF\u63D0\u4EA4\u54C8\u5E0C", details);
    }
  }
  const actualSkills = scanVaultSkills(targetVault);
  const actualSkillMap = new Map(actualSkills.map((s) => [s.dirName, s]));
  const manifestVaultSkills = Array.isArray(manifest?.vaultSkills) ? manifest.vaultSkills : [];
  if (manifestVaultSkills.length > 0) {
    const missing = [];
    const mismatched = [];
    for (const item of manifestVaultSkills) {
      const name = typeof item === "string" ? item : item?.dirName;
      if (!name) continue;
      const actual = actualSkillMap.get(name);
      if (!actual) {
        missing.push(name);
        continue;
      }
      if (item?.digest) {
        const curHash = hashDirNormalizedForSync(actual.skillDir);
        if (curHash.digest !== item.digest) mismatched.push(name);
      }
    }
    const expectedSet = new Set(manifestVaultSkills.map((x) => typeof x === "string" ? x : x?.dirName));
    const extraInVault = actualSkills.filter((s) => !expectedSet.has(s.dirName)).map((s) => s.dirName);
    const details = [];
    if (missing.length > 0) details.push(`\u7F3A\u5931 Skill\uFF1A${missing.join("\u3001")}`);
    if (mismatched.length > 0) details.push(`\u5185\u5BB9\u4E0E\u5FEB\u7167\u54C8\u5E0C\u4E0D\u4E00\u81F4\uFF1A${mismatched.join("\u3001")}`);
    if (extraInVault.length > 0) details.push(`\u4ED3\u5E93\u591A\u51FA\u672A\u5165\u5FEB\u7167 Skill\uFF1A${extraInVault.join("\u3001")}`);
    if (missing.length > 0 || mismatched.length > 0) {
      addCheck(
        "skills_integrity",
        "Skill \u5B8C\u6574\u5EA6\u4E0E\u6587\u4EF6\u6307\u7EB9",
        "fail",
        `\u7F3A\u5931 ${missing.length} \u9879 / \u6307\u7EB9\u4E0D\u4E00\u81F4 ${mismatched.length} \u9879\uFF08\u5171\u5E94\u6709 ${manifestVaultSkills.length} \u9879\uFF09`,
        details
      );
    } else if (extraInVault.length > 0) {
      addCheck(
        "skills_integrity",
        "Skill \u5B8C\u6574\u5EA6\u4E0E\u6587\u4EF6\u6307\u7EB9",
        "warn",
        `\u6E05\u5355 ${manifestVaultSkills.length} \u9879\u5168\u90E8\u901A\u8FC7\u6821\u9A8C\uFF0C\u4F46\u4ED3\u5E93\u53E6\u6709 ${extraInVault.length} \u9879\u672A\u5165\u5FEB\u7167`,
        details
      );
    } else {
      addCheck(
        "skills_integrity",
        "Skill \u5B8C\u6574\u5EA6\u4E0E\u6587\u4EF6\u6307\u7EB9",
        "pass",
        `\u5168\u90E8 ${manifestVaultSkills.length} \u4E2A Skill \u76EE\u5F55\u5B58\u5728\u4E14 SHA-256 \u6307\u7EB9 100% \u4E00\u81F4`
      );
    }
  } else {
    addCheck(
      "skills_integrity",
      "Skill \u5B8C\u6574\u5EA6\u4E0E\u6587\u4EF6\u6307\u7EB9",
      actualSkills.length > 0 ? "pass" : "warn",
      `\u5F53\u524D\u4ED3\u5E93\u5171\u6709 ${actualSkills.length} \u4E2A\u6709\u6548 Skill\uFF08\u65E7\u7248\u5FEB\u7167\u4E0D\u542B\u6307\u7EB9\uFF0C\u4E0B\u6B21\u5907\u4EFD\u5C06\u81EA\u52A8\u5347\u7EA7\u4E3A v2 \u6307\u7EB9\u6821\u9A8C\uFF09`
    );
  }
  const glCfg = readGlobalSkillsConfig(targetVault);
  const expectedGl = Array.isArray(manifest?.globalSkills) ? [...manifest.globalSkills].sort() : [];
  const actualGl = [...glCfg.enabledSkills || []].sort();
  const brokenGl = actualGl.filter((s) => !actualSkillMap.has(s));
  const glDiffers = manifest && JSON.stringify(expectedGl) !== JSON.stringify(actualGl);
  if (brokenGl.length > 0) {
    addCheck(
      "global_skills",
      "\u5168\u5C40\u5E38\u9A7B\u6280\u80FD\u914D\u7F6E",
      "fail",
      `skills.json \u5F15\u7528\u4E86 ${brokenGl.length} \u4E2A\u4ED3\u5E93\u4E2D\u4E0D\u5B58\u5728\u7684 Skill`,
      brokenGl
    );
  } else if (glDiffers) {
    addCheck(
      "global_skills",
      "\u5168\u5C40\u5E38\u9A7B\u6280\u80FD\u914D\u7F6E",
      "warn",
      `\u672C\u673A\u5168\u5C40\u5E38\u9A7B\uFF08${actualGl.length} \u9879\uFF09\u4E0E\u5FEB\u7167\u6E05\u5355\uFF08${expectedGl.length} \u9879\uFF09\u4E0D\u4E00\u81F4`,
      [`\u672C\u673A\uFF1A${actualGl.join("\u3001") || "\u65E0"}`, `\u5FEB\u7167\uFF1A${expectedGl.join("\u3001") || "\u65E0"}`]
    );
  } else {
    addCheck(
      "global_skills",
      "\u5168\u5C40\u5E38\u9A7B\u6280\u80FD\u914D\u7F6E",
      "pass",
      actualGl.length > 0 ? `\u5DF2\u4E0E\u5FEB\u7167\u5B8C\u5168\u5BF9\u9F50\uFF08${actualGl.length} \u9879\uFF1A${actualGl.join("\u3001")}\uFF09` : "\u5DF2\u4E0E\u5FEB\u7167\u5B8C\u5168\u5BF9\u9F50\uFF08\u5F53\u524D\u65E0\u5168\u5C40\u5E38\u9A7B Skill\uFF09"
    );
  }
  const rulesBackupRoot = path.join(targetVault, USER_RULES_BACKUP_DIR);
  const expectedRules = Array.isArray(manifest?.globalRules) ? manifest.globalRules : listBackedUpUserRuleFiles(rulesBackupRoot);
  const localRules = collectLocalGlobalRuleFiles(baseHome);
  const localRuleMap = new Map(localRules.map((r) => [r.rel, r.fullPath]));
  const missingRules = [];
  const diffRules = [];
  const unbackedLocalRules = [];
  for (const rel of expectedRules) {
    const src = path.join(rulesBackupRoot, ...rel.split("/"));
    const dst = localRuleMap.get(rel);
    if (!dst || !fs.existsSync(dst)) {
      missingRules.push(rel);
      continue;
    }
    if (fs.existsSync(src) && normalizeRuleTextForCompare(src) !== normalizeRuleTextForCompare(dst)) {
      diffRules.push(rel);
    }
  }
  const expectedRuleSet = new Set(expectedRules);
  for (const item of localRules) {
    if (!expectedRuleSet.has(item.rel)) unbackedLocalRules.push(item.rel);
  }
  if (missingRules.length > 0) {
    addCheck("global_rules", "\u5168\u5C40\u89C4\u5219\u4E0E\u5B66\u4E60\u6C89\u6DC0", "fail", `\u672C\u673A\u7F3A\u5C11 ${missingRules.length} \u4EFD\u5168\u5C40\u89C4\u5219\u6587\u4EF6`, missingRules);
  } else if (diffRules.length > 0 || unbackedLocalRules.length > 0) {
    const details = [];
    if (diffRules.length > 0) details.push(`\u672C\u673A\u4E0E\u4ED3\u5E93\u5185\u5BB9\u4E0D\u540C\uFF1A${diffRules.join("\u3001")}`);
    if (unbackedLocalRules.length > 0) details.push(`\u672C\u673A\u65B0\u589E\u672A\u5907\u4EFD\u89C4\u5219\uFF1A${unbackedLocalRules.join("\u3001")}`);
    addCheck("global_rules", "\u5168\u5C40\u89C4\u5219\u4E0E\u5B66\u4E60\u6C89\u6DC0", "warn", "\u672C\u673A\u5168\u5C40\u89C4\u5219\u4E0E\u4ED3\u5E93\u5907\u4EFD\u5B58\u5728\u5DEE\u5F02", details);
  } else {
    addCheck(
      "global_rules",
      "\u5168\u5C40\u89C4\u5219\u4E0E\u5B66\u4E60\u6C89\u6DC0",
      "pass",
      expectedRules.length > 0 ? `\u5168\u90E8 ${expectedRules.length} \u4EFD\u5168\u5C40\u89C4\u5219\uFF08${expectedRules.join("\u3001")}\uFF09\u9010\u5B57\u4E00\u81F4` : "\u5F53\u524D\u65E0\u5168\u5C40\u89C4\u5219\u6587\u4EF6"
    );
  }
  const installedExts = scanInstalledExtensions(new Set(actualSkills.map((s) => s.dirName)), targetVault).filter(
    (e) => e.dirName !== "skill-vault"
  );
  const extMap = new Map(installedExts.map((e) => [e.dirName, e]));
  const backupRoot = path.join(targetVault, "_plugins_backup");
  const missingPlugins = [];
  const stateMismatchPlugins = [];
  const missingBackupMirror = [];
  const leftoverTombstonePlugins = [];
  if (manifest) {
    for (const p of manifest.plugins || []) {
      if (p.dirName === "skill-vault") continue;
      const cur = extMap.get(p.dirName);
      if (!cur) {
        missingPlugins.push(p.title || p.dirName);
      } else if (Boolean(cur.enabled) !== Boolean(p.enabled)) {
        stateMismatchPlugins.push(`${p.title || p.dirName}\uFF08\u672C\u673A${cur.enabled ? "\u5DF2\u542F\u7528" : "\u5DF2\u7981\u7528"}/\u5FEB\u7167${p.enabled ? "\u5E94\u542F\u7528" : "\u5E94\u7981\u7528"}\uFF09`);
      }
      if (p.backedUpLocally && !fs.existsSync(path.join(backupRoot, p.dirName))) {
        missingBackupMirror.push(p.dirName);
      }
    }
    const deletedPluginSet = new Set(manifest.deletedPlugins || []);
    for (const e of installedExts) {
      if (deletedPluginSet.has(e.dirName) || deletedPluginSet.has(e.cliName) || deletedPluginSet.has(e.name)) {
        leftoverTombstonePlugins.push(e.title || e.dirName);
      }
    }
  }
  const pluginDetails = [];
  if (missingPlugins.length > 0) pluginDetails.push(`\u672C\u673A\u7F3A\u5931\u63D2\u4EF6\uFF1A${missingPlugins.join("\u3001")}`);
  if (stateMismatchPlugins.length > 0) pluginDetails.push(`\u542F\u505C\u72B6\u6001\u4E0D\u4E00\u81F4\uFF1A${stateMismatchPlugins.join("\u3001")}`);
  if (missingBackupMirror.length > 0) pluginDetails.push(`\u7F3A\u5C11 _plugins_backup \u955C\u50CF\uFF1A${missingBackupMirror.join("\u3001")}`);
  if (leftoverTombstonePlugins.length > 0) pluginDetails.push(`\u5893\u7891\u5DF2\u5220\u63D2\u4EF6\u4ECD\u6709\u6B8B\u7559\uFF1A${leftoverTombstonePlugins.join("\u3001")}`);
  if (missingPlugins.length > 0 || missingBackupMirror.length > 0) {
    addCheck(
      "plugins_state",
      "\u6269\u5C55\u63D2\u4EF6\u4E0E\u955C\u50CF\u72B6\u6001",
      "fail",
      `\u7F3A\u5931\u63D2\u4EF6 ${missingPlugins.length} \u4E2A / \u7F3A\u5931\u955C\u50CF ${missingBackupMirror.length} \u4E2A`,
      pluginDetails
    );
  } else if (stateMismatchPlugins.length > 0 || leftoverTombstonePlugins.length > 0) {
    addCheck("plugins_state", "\u6269\u5C55\u63D2\u4EF6\u4E0E\u955C\u50CF\u72B6\u6001", "warn", "\u63D2\u4EF6\u542F\u505C\u72B6\u6001\u6216\u5893\u7891\u6E05\u7406\u5B58\u5728\u504F\u5DEE", pluginDetails);
  } else {
    addCheck(
      "plugins_state",
      "\u6269\u5C55\u63D2\u4EF6\u4E0E\u955C\u50CF\u72B6\u6001",
      "pass",
      `\u5168\u90E8 ${manifest?.plugins?.length ?? installedExts.length} \u4E2A\u63D2\u4EF6\u5DF2\u5C31\u4F4D\u3001\u955C\u50CF\u5B8C\u6574\u4E14\u542F\u505C\u72B6\u6001\u4E00\u81F4`
    );
  }
  const managedSet = buildManagedPluginSkillSet(installedExts);
  const standaloneList = scanStandaloneLooseGlobalSkills(baseHome, managedSet);
  const deletedSkillSet = new Set(manifest?.deletedSkills || []);
  const untrackedLoose = [];
  const driftedLoose = [];
  const leftoverDeletedLoose = [];
  for (const item of standaloneList) {
    if (item.isPluginManaged) continue;
    if (deletedSkillSet.has(item.dirName)) {
      leftoverDeletedLoose.push(item.dirName);
      continue;
    }
    const vSkill = actualSkillMap.get(item.dirName);
    if (!vSkill) {
      untrackedLoose.push(item.dirName);
    } else if (hashDirNormalizedForSync(vSkill.skillDir).digest !== item.digest) {
      driftedLoose.push(item.dirName);
    }
  }
  const shadowSkills = manifest ? detectShadowingStandaloneSkills(targetVault, manifest) : [];
  const looseDetails = [];
  if (untrackedLoose.length > 0) looseDetails.push(`\u672C\u673A ~/.gemini/config/skills/ \u6709\u672A\u5165\u5E93\u6563\u88C5\u6280\u80FD\uFF1A${untrackedLoose.join("\u3001")}\uFF08\u4E0B\u6B21\u63A8\u9001\u5C06\u81EA\u52A8\u6536\u5F55\uFF09`);
  if (driftedLoose.length > 0) looseDetails.push(`\u672C\u673A\u6563\u88C5\u6280\u80FD\u4E0E\u4ED3\u5E93\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF1A${driftedLoose.join("\u3001")}`);
  if (leftoverDeletedLoose.length > 0) looseDetails.push(`\u5DF2\u5220\u5893\u7891\u6563\u88C5\u6280\u80FD\u4ECD\u6709\u672C\u673A\u6B8B\u7559\uFF1A${leftoverDeletedLoose.join("\u3001")}`);
  if (shadowSkills.length > 0) looseDetails.push(`\u4E0E\u63D2\u4EF6\u540C\u540D\u906E\u853D\u526F\u672C\uFF1A${shadowSkills.map((s) => s.name).join("\u3001")}`);
  if (leftoverDeletedLoose.length > 0) {
    addCheck("loose_and_shadow", "\u6563\u88C5\u81EA\u5B9A\u4E49\u6280\u80FD\u4E0E\u51B2\u7A81", "fail", `\u53D1\u73B0 ${leftoverDeletedLoose.length} \u9879\u5DF2\u5220\u6563\u88C5\u6280\u80FD\u6B8B\u7559`, looseDetails);
  } else if (untrackedLoose.length > 0 || driftedLoose.length > 0 || shadowSkills.length > 0) {
    addCheck("loose_and_shadow", "\u6563\u88C5\u81EA\u5B9A\u4E49\u6280\u80FD\u4E0E\u51B2\u7A81", "warn", `\u53D1\u73B0 ${looseDetails.length} \u7C7B\u6563\u88C5\u6280\u80FD\u5F85\u540C\u6B65\u6216\u51B2\u7A81\u63D0\u793A`, looseDetails);
  } else {
    const looseCount = Array.isArray(manifest?.looseSkills) ? manifest.looseSkills.length : 0;
    addCheck(
      "loose_and_shadow",
      "\u6563\u88C5\u81EA\u5B9A\u4E49\u6280\u80FD\u4E0E\u51B2\u7A81",
      "pass",
      looseCount > 0 ? `${looseCount} \u9879\u672C\u5730\u81EA\u5B9A\u4E49\u6280\u80FD\u5DF2\u5168\u90E8\u5BF9\u9F50\uFF0C\u65E0\u9634\u5F71\u51B2\u7A81` : "\u65E0\u591A\u4F59\u6563\u88C5\u6280\u80FD\u6B8B\u7559\uFF0C\u65E0\u9634\u5F71\u51B2\u7A81"
    );
  }
  const passCount = checks.filter((c) => c.status === "pass").length;
  const warnCount = checks.filter((c) => c.status === "warn").length;
  const failCount = checks.filter((c) => c.status === "fail").length;
  return {
    checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
    mode,
    ok: failCount === 0,
    status: failCount > 0 ? "fail" : warnCount > 0 ? "warn" : "pass",
    passCount,
    warnCount,
    failCount,
    totalCount: checks.length,
    localHead: localHead ? localHead.slice(0, 7) : "",
    remoteHead: remoteHead ? remoteHead.slice(0, 7) : "",
    checks
  };
}
function restoreVaultSyncToMachine(vaultDir, dataDir, options = {}) {
  const { updateExisting = true, checkRemote = false, expectedRemoteHead = "" } = options || {};
  const targetVault = normalizeFsPath(vaultDir);
  if (!fs.existsSync(targetVault)) {
    throw new Error(`\u4ED3\u5E93\u76EE\u5F55\u4E0D\u5B58\u5728: ${targetVault}`);
  }
  ensureVaultLink(targetVault);
  saveSettings(dataDir, { vaultDir: targetVault });
  const manifestPath = path.join(targetVault, ".vault-sync-manifest.json");
  const manifest = readJsonSafe(manifestPath, null);
  const report = {
    restoredPlugins: [],
    updatedPlugins: [],
    skippedNewer: [],
    installedOfficial: [],
    toggledStates: 0,
    deletedCleaned: [],
    deletedSkillsCleaned: [],
    globalSkillsRestored: 0,
    looseSkillsRestored: [],
    looseSkillsUpdated: [],
    globalRulesRestored: [],
    gitStashRef: "",
    warnings: [],
    selfCheck: null
  };
  if (!manifest) {
    report.warnings.push("\u672A\u53D1\u73B0 .vault-sync-manifest.json \u540C\u6B65\u6E05\u5355\uFF0C\u4EC5\u5B8C\u6210\u4E86 Skill \u4ED3\u5E93\u76EE\u5F55\u4E0E\u7CFB\u7EDF\u8054\u63A5\u7ED1\u5B9A\u3002");
    report.selfCheck = runVaultSyncSelfCheck(targetVault, { mode: "pull", checkRemote, expectedRemoteHead });
    return report;
  }
  const agyBin = findAgyCliPath();
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  fs.mkdirSync(pluginsRoot, { recursive: true });
  const backupRoot = path.join(targetVault, "_plugins_backup");
  const localExtsBefore = scanInstalledExtensions();
  const deletedSet = new Set(manifest.deletedPlugins || []);
  for (const ext of localExtsBefore) {
    if (ext.dirName === "skill-vault") continue;
    if (deletedSet.has(ext.dirName) || deletedSet.has(ext.cliName) || deletedSet.has(ext.name)) {
      try {
        uninstallInstalledExtension(ext.cliName, ext.dirName);
        report.deletedCleaned.push(ext.title || ext.dirName);
      } catch (err) {
        report.warnings.push(`\u6E05\u7406\u5DF2\u5220\u63D2\u4EF6 ${ext.dirName} \u5931\u8D25: ${err.message}`);
      }
    }
  }
  const currentExtMap = new Map(scanInstalledExtensions().map((e) => [e.dirName, e]));
  for (const p of manifest.plugins || []) {
    if (p.dirName === "skill-vault") continue;
    const alreadyExists = currentExtMap.has(p.dirName);
    if (!alreadyExists) {
      if (p.marketplaceSource && agyBin) {
        try {
          execFileSync(agyBin, ["plugin", "install", `${p.cliName}@${p.marketplaceSource}`], {
            stdio: "pipe",
            timeout: 6e4
          });
          report.installedOfficial.push(p.title || p.cliName);
        } catch {
          const fallbackBackup = path.join(backupRoot, p.dirName);
          if (fs.existsSync(fallbackBackup)) {
            copyDirFiltered(fallbackBackup, path.join(pluginsRoot, p.dirName));
            report.restoredPlugins.push(p.title || p.dirName);
          } else {
            report.warnings.push(`\u5B98\u65B9\u63D2\u4EF6 ${p.title || p.cliName} \u81EA\u52A8\u5B89\u88C5\u5931\u8D25\uFF0C\u8BF7\u5728\u63D2\u4EF6\u5E02\u573A\u624B\u52A8\u70B9\u51FB\u5B89\u88C5`);
          }
        }
      } else {
        const srcBackup = path.join(backupRoot, p.dirName);
        if (fs.existsSync(srcBackup)) {
          const destPlugin = path.join(pluginsRoot, p.dirName);
          copyDirFiltered(srcBackup, destPlugin);
          report.restoredPlugins.push(p.title || p.dirName);
        } else {
          report.warnings.push(`\u63D2\u4EF6 ${p.title || p.dirName} \u672A\u627E\u5230\u672C\u5730\u955C\u50CF\u5907\u4EFD`);
        }
      }
    } else if (updateExisting && !p.isOfficial && !p.marketplaceSource) {
      const srcBackup = path.join(backupRoot, p.dirName);
      if (fs.existsSync(srcBackup)) {
        const destPlugin = path.join(pluginsRoot, p.dirName);
        const destVer = readPluginVersion(destPlugin);
        const srcVer = readPluginVersion(srcBackup);
        const cmp = compareSemver(destVer, srcVer);
        if (cmp !== null && cmp > 0) {
          report.skippedNewer.push(`${p.title || p.dirName}\uFF08\u672C\u673A ${destVer} > \u5907\u4EFD ${srcVer}\uFF09`);
        } else {
          try {
            const diff = computeSyncOverlayDiff(srcBackup, destPlugin);
            if (diff.changedCount > 0) {
              const copied = applySyncOverlay(srcBackup, destPlugin);
              report.updatedPlugins.push(`${p.title || p.dirName}\uFF08${copied} \u4E2A\u6587\u4EF6\uFF09`);
            }
          } catch (err) {
            report.warnings.push(`\u8986\u76D6\u66F4\u65B0\u63D2\u4EF6 ${p.title || p.dirName} \u5931\u8D25: ${err.message}`);
          }
        }
      }
    }
    if (agyBin) {
      try {
        execFileSync(agyBin, ["plugin", p.enabled ? "enable" : "disable", p.cliName || p.dirName], {
          stdio: "pipe",
          timeout: 15e3
        });
        report.toggledStates++;
      } catch {
      }
    }
  }
  const availableSkillSet = new Set(scanVaultSkills(targetVault).map((s) => s.dirName));
  const validGlobalSkills = (manifest.globalSkills || []).filter((s) => availableSkillSet.has(s));
  writeGlobalSkillsConfig(validGlobalSkills, targetVault);
  report.globalSkillsRestored = validGlobalSkills.length;
  const looseRes = restoreLooseGlobalSkillsFromVault(targetVault, dataDir, {
    manifestLooseSkills: manifest.looseSkills || [],
    globalSkillsSet: new Set(validGlobalSkills),
    deletedSkills: manifest.deletedSkills || [],
    updateExisting
  });
  report.deletedSkillsCleaned = looseRes.cleanedDeletedSkills;
  report.looseSkillsRestored = looseRes.restoredLooseSkills;
  report.looseSkillsUpdated = looseRes.updatedLooseSkills;
  if (looseRes.skippedLooseSkills.length > 0) {
    report.warnings.push(
      `\u4EE5\u4E0B\u672C\u673A\u5DF2\u6709\u6563\u88C5\u81EA\u5B9A\u4E49\u6280\u80FD\u56E0\u672A\u52FE\u9009\u300C\u8986\u76D6\u66F4\u65B0\u300D\u5DF2\u4FDD\u7559\u672A\u6539\uFF1A${looseRes.skippedLooseSkills.join("\u3001")}`
    );
  }
  if (looseRes.warnings.length > 0) {
    report.warnings.push(...looseRes.warnings);
  }
  const rulesRes = restoreGlobalUserRulesFromVault(targetVault, dataDir, {
    updateExisting,
    manifestRules: manifest.globalRules
  });
  report.globalRulesRestored = rulesRes.restored;
  if (rulesRes.skippedExisting.length > 0) {
    report.warnings.push(
      `\u4EE5\u4E0B\u672C\u673A\u5DF2\u6709\u5168\u5C40\u89C4\u5219\u56E0\u672A\u52FE\u9009\u300C\u8986\u76D6\u66F4\u65B0\u300D\u5DF2\u4FDD\u7559\u672A\u6539\uFF1A${rulesRes.skippedExisting.join("\u3001")}`
    );
  }
  if (rulesRes.warnings.length > 0) {
    report.warnings.push(...rulesRes.warnings);
  }
  const shadowSkills = detectShadowingStandaloneSkills(targetVault, manifest);
  if (shadowSkills.length > 0) {
    const staleCount = shadowSkills.filter((x) => x.differs).length;
    const preview = shadowSkills.slice(0, 5).map((x) => x.name).join("\u3001");
    const suffix = shadowSkills.length > 5 ? ` \u7B49 ${shadowSkills.length} \u9879` : "";
    const diffNote = staleCount > 0 ? `\uFF0C\u5176\u4E2D ${staleCount} \u9879\u5185\u5BB9\u4E0E\u4ED3\u5E93\u4E0D\u4E00\u81F4` : "";
    report.warnings.push(
      `\u68C0\u6D4B\u5230 ~/.gemini/config/skills/ \u5B58\u5728\u540C\u540D\u72EC\u7ACB\u526F\u672C\uFF08${preview}${suffix}${diffNote}\uFF09\uFF0C\u53EF\u80FD\u906E\u853D\u4ED3\u5E93\u6700\u65B0\u7248\uFF1B\u5EFA\u8BAE\u5148\u5907\u4EFD\u540E\u518D\u6E05\u7406\u3002`
    );
  }
  report.selfCheck = runVaultSyncSelfCheck(targetVault, {
    mode: "pull",
    checkRemote,
    expectedRemoteHead
  });
  return report;
}
function resolveGitRemoteUrl(input) {
  const trimmed = String(input || "").trim();
  if (!trimmed) return "";
  if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(trimmed)) {
    return `https://github.com/${trimmed}.git`;
  }
  return trimmed;
}
function gitPushVaultBackup({ vaultDir, remoteUrl, userName, userEmail }) {
  const currentIdentity = getGlobalGitIdentity();
  if (!currentIdentity.gitInstalled) {
    throw new Error("\u672A\u68C0\u6D4B\u5230 Git \u547D\u4EE4\uFF0C\u8BF7\u5148\u5728\u672C\u673A\u5B89\u88C5 Git \u5E76\u91CD\u542F\u9762\u677F\u540E\u518D\u63A8\u9001\u3002");
  }
  const inputName = String(userName || "").trim();
  const inputEmail = String(userEmail || "").trim();
  if (inputName || inputEmail) {
    if (!inputName || !inputEmail) {
      throw new Error("\u5168\u5C40 Git \u7528\u6237\u540D\uFF08user.name\uFF09\u548C\u90AE\u7BB1\uFF08user.email\uFF09\u9700\u540C\u65F6\u586B\u5199\u5B8C\u6574\u540E\u518D\u914D\u7F6E\u6216\u63A8\u9001\u3002");
    }
    if (inputName !== currentIdentity.userName || inputEmail !== currentIdentity.userEmail) {
      setGlobalGitIdentity({ userName: inputName, userEmail: inputEmail });
    }
  }
  const verifiedIdentity = getGlobalGitIdentity();
  if (!verifiedIdentity.configured) {
    throw new Error("\u5C1A\u672A\u914D\u7F6E\u5168\u5C40 Git \u8EAB\u4EFD\uFF08user.name \u548C user.email\uFF09\uFF0C\u8BF7\u5148\u5728\u4E0A\u65B9\u586B\u5199\u5E76\u6267\u884C\u914D\u7F6E\u540E\u518D\u63A8\u9001\u5230 GitHub\u3002");
  }
  const targetVault = normalizeFsPath(vaultDir);
  const snapshot = createVaultSyncSnapshot(targetVault);
  if (!fs.existsSync(path.join(targetVault, ".git"))) {
    runGit(["-C", targetVault, "init", "-b", "main"], { actionLabel: "\u521D\u59CB\u5316 Git \u4ED3\u5E93", timeout: 15e3 });
  }
  const resolvedUrl = resolveGitRemoteUrl(remoteUrl);
  if (resolvedUrl) {
    try {
      runGit(["-C", targetVault, "remote", "set-url", "origin", resolvedUrl], {
        actionLabel: "\u66F4\u65B0 Git \u8FDC\u7A0B\u4ED3\u5E93\u5730\u5740",
        timeout: 1e4
      });
    } catch {
      runGit(["-C", targetVault, "remote", "add", "origin", resolvedUrl], {
        actionLabel: "\u7ED1\u5B9A Git \u8FDC\u7A0B\u4ED3\u5E93\u5730\u5740",
        timeout: 1e4
      });
    }
  }
  let actualRemote = "";
  try {
    actualRemote = runGit(["-C", targetVault, "remote", "get-url", "origin"], {
      actionLabel: "\u8BFB\u53D6\u8FDC\u7A0B\u4ED3\u5E93\u5730\u5740",
      timeout: 5e3
    });
  } catch {
    actualRemote = "";
  }
  if (!actualRemote) {
    throw new Error("\u8BF7\u5148\u586B\u5199\u4F60\u7684 GitHub \u79C1\u6709\u5907\u4EFD\u4ED3\u5E93\u5730\u5740\uFF08\u5982 \u7528\u6237\u540D/my-skills-backup \u6216\u5B8C\u6574\u4ED3\u5E93 URL\uFF09\u3002");
  }
  runGit(["-C", targetVault, "add", "-A"], { actionLabel: "\u6682\u5B58\u4ED3\u5E93\u6587\u4EF6", timeout: 6e4 });
  const status = runGit(["-C", targetVault, "status", "--short"], { actionLabel: "\u68C0\u67E5\u4ED3\u5E93\u53D8\u66F4", timeout: 2e4 });
  if (status) {
    const msg = `sync: backup skills & plugins (${(/* @__PURE__ */ new Date()).toISOString().slice(0, 19)})`;
    runGit(["-C", targetVault, "commit", "-m", msg], { actionLabel: "\u63D0\u4EA4\u5907\u4EFD\u5FEB\u7167", timeout: 6e4 });
  }
  let hasHead = false;
  try {
    execFileSync("git", ["-C", targetVault, "rev-parse", "--verify", "HEAD"], {
      stdio: "ignore",
      timeout: 5e3
    });
    hasHead = true;
  } catch {
    hasHead = false;
  }
  if (!hasHead) {
    throw new Error("\u672C\u5730\u4ED3\u5E93\u6CA1\u6709\u4EFB\u4F55\u53EF\u63D0\u4EA4\u7684\u5907\u4EFD\u6587\u4EF6\uFF0C\u65E0\u6CD5\u63A8\u9001\u5230\u8FDC\u7AEF\u3002");
  }
  runGit(["-C", targetVault, "branch", "-M", "main"], { actionLabel: "\u5207\u6362\u672C\u5730\u4E3B\u5206\u652F\u4E3A main", timeout: 1e4 });
  runGit(["-C", targetVault, "push", "-u", "origin", "main"], {
    actionLabel: "\u63A8\u9001\u5230 GitHub",
    timeout: 24e4,
    nonInteractive: true,
    network: true
  });
  const localHead = getGitHeadCommit(targetVault);
  const remoteHead = getGitRemoteBranchHead(targetVault, "main") || getGitRefCommit(targetVault, "refs/remotes/origin/main");
  const selfCheck = runVaultSyncSelfCheck(targetVault, {
    mode: "push",
    checkRemote: false,
    expectedRemoteHead: remoteHead
  });
  return {
    pushed: true,
    snapshot,
    hadChanges: Boolean(status),
    remoteUrl: actualRemote,
    userName: verifiedIdentity.userName,
    userEmail: verifiedIdentity.userEmail,
    pushedAt: (/* @__PURE__ */ new Date()).toISOString(),
    localHead: localHead ? localHead.slice(0, 7) : "",
    remoteHead: remoteHead ? remoteHead.slice(0, 7) : "",
    selfCheck
  };
}
function gitPullVaultBackup({
  remoteUrl,
  targetDir,
  dataDir,
  autoRestore = true,
  updateExisting = true,
  autoStash = false
}) {
  const dest = normalizeFsPath(targetDir);
  const resolvedUrl = resolveGitRemoteUrl(remoteUrl);
  let stashRef = "";
  let stashWarning = "";
  let remoteHead = "";
  let branch = "main";
  if (fs.existsSync(path.join(dest, ".git"))) {
    const beforeHead = getGitHeadCommit(dest);
    const dirty = detectDirtyWorkingTree(dest);
    if (dirty.dirty) {
      if (!autoStash) {
        const preview = dirty.sample.join("\u3001");
        const more = dirty.count > dirty.sample.length ? " \u7B49" : "";
        throw new Error(
          `\u672C\u5730\u4ED3\u5E93\u5B58\u5728 ${dirty.count} \u9879\u672A\u63D0\u4EA4\u53D8\u66F4\uFF0C\u65E0\u6CD5\u76F4\u63A5\u6267\u884C\u5168\u91CF\u62C9\u53D6\u3002
\u793A\u4F8B\uFF1A${preview}${more}
\u8BF7\u5148\u63D0\u4EA4\u6216\u6E05\u7406\u8FD9\u4E9B\u6539\u52A8\uFF0C\u6216\u52FE\u9009\u300C\u62C9\u53D6\u524D\u81EA\u52A8\u6682\u5B58\u672C\u5730\u672A\u63D0\u4EA4\u6539\u52A8\u300D\u540E\u91CD\u8BD5\u3002`
        );
      }
      const stashMsg = `skill-vault auto-stash before pull (${(/* @__PURE__ */ new Date()).toISOString().slice(0, 19)})`;
      runGit(["-C", dest, "stash", "push", "-u", "-m", stashMsg], {
        actionLabel: "\u81EA\u52A8\u6682\u5B58\u672C\u5730\u672A\u63D0\u4EA4\u6539\u52A8",
        timeout: 3e4
      });
      stashRef = "stash@{0}";
    }
    if (resolvedUrl) {
      try {
        runGit(["-C", dest, "remote", "set-url", "origin", resolvedUrl], {
          actionLabel: "\u66F4\u65B0\u8FDC\u7A0B\u4ED3\u5E93\u5730\u5740",
          timeout: 1e4
        });
      } catch {
        runGit(["-C", dest, "remote", "add", "origin", resolvedUrl], {
          actionLabel: "\u7ED1\u5B9A\u8FDC\u7A0B\u4ED3\u5E93\u5730\u5740",
          timeout: 1e4
        });
      }
    }
    try {
      runGit(["-C", dest, "fetch", "origin", "--prune"], {
        actionLabel: "\u83B7\u53D6\u8FDC\u7AEF\u5168\u91CF\u5F15\u7528",
        timeout: 12e4,
        nonInteractive: true,
        network: true
      });
      branch = detectGitRemoteDefaultBranch(dest);
      remoteHead = getGitRefCommit(dest, `refs/remotes/origin/${branch}`);
      runGit(["-C", dest, "pull", "--rebase", "origin", branch], {
        actionLabel: "\u4ECE Git \u5168\u91CF\u62C9\u53D6\u6700\u65B0\u5907\u4EFD",
        timeout: 24e4,
        nonInteractive: true,
        network: true
      });
    } catch (err) {
      if (stashRef) {
        throw new Error(
          `${err.message}
\u63D0\u793A\uFF1A\u62C9\u53D6\u524D\u6682\u5B58\u7684\u672C\u5730\u672A\u63D0\u4EA4\u6539\u52A8\u4ECD\u5B89\u5168\u4FDD\u5B58\u5728 ${stashRef}\uFF0C\u53EF\u7528 git stash list / pop \u67E5\u770B\u6216\u6062\u590D\u3002`
        );
      }
      throw err;
    }
    if (stashRef) {
      const afterHead = getGitHeadCommit(dest);
      if (beforeHead && afterHead && beforeHead === afterHead) {
        try {
          runGit(["-C", dest, "stash", "pop"], {
            actionLabel: "\u6062\u590D\u81EA\u52A8\u6682\u5B58\u7684\u672C\u5730\u6539\u52A8",
            timeout: 3e4
          });
          stashRef = "";
        } catch (err) {
          stashWarning = `\u8FDC\u7AEF\u65E0\u65B0\u63D0\u4EA4\uFF0C\u4F46\u81EA\u52A8\u6062\u590D\u6682\u5B58\u5931\u8D25\uFF08${err.message}\uFF09\uFF1B\u6539\u52A8\u4ECD\u4FDD\u7559\u5728 ${stashRef}\u3002`;
        }
      } else {
        stashWarning = `\u62C9\u53D6\u524D\u5DF2\u5C06 ${dirty.count} \u9879\u672C\u5730\u672A\u63D0\u4EA4\u6539\u52A8\u5B89\u5168\u6682\u5B58\u5230 ${stashRef}\uFF08\u56E0\u8FDC\u7AEF\u6709\u65B0\u63D0\u4EA4\uFF0C\u672A\u81EA\u52A8 pop \u4EE5\u9632\u51B2\u7A81\uFF1B\u786E\u8BA4\u540E\u53EF\u7528 git stash list / pop \u67E5\u770B\u6216\u6062\u590D\uFF09\u3002`;
      }
    }
  } else {
    if (!resolvedUrl) {
      throw new Error("\u8BF7\u8F93\u5165 Git \u5907\u4EFD\u4ED3\u5E93\u5730\u5740");
    }
    if (fs.existsSync(dest) && fs.readdirSync(dest).length > 0) {
      const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-pull-"));
      const cloneTmp = path.join(tmpBase, "repo");
      try {
        runGit(["clone", resolvedUrl, cloneTmp], {
          actionLabel: "\u514B\u9686 Git \u5907\u4EFD\u4ED3\u5E93",
          timeout: 24e4,
          nonInteractive: true,
          network: true
        });
        for (const e of fs.readdirSync(cloneTmp, { withFileTypes: true })) {
          const srcPath = path.join(cloneTmp, e.name);
          const dstPath = path.join(dest, e.name);
          if (e.isDirectory()) {
            if (fs.existsSync(dstPath)) fs.rmSync(dstPath, { recursive: true, force: true });
            fs.cpSync(srcPath, dstPath, { recursive: true, force: true });
          } else if (e.isFile()) {
            fs.copyFileSync(srcPath, dstPath);
          }
        }
      } finally {
        try {
          fs.rmSync(tmpBase, { recursive: true, force: true });
        } catch {
        }
      }
    } else {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      runGit(["clone", resolvedUrl, dest], {
        actionLabel: "\u514B\u9686 Git \u5907\u4EFD\u4ED3\u5E93",
        timeout: 24e4,
        nonInteractive: true,
        network: true
      });
    }
    if (!getGitHeadCommit(dest)) {
      const fallbackBranch = getGitRefCommit(dest, "refs/remotes/origin/main") ? "main" : getGitRefCommit(dest, "refs/remotes/origin/master") ? "master" : "";
      if (fallbackBranch) {
        runGit(["-C", dest, "checkout", "-B", fallbackBranch, `origin/${fallbackBranch}`], {
          actionLabel: `\u68C0\u51FA\u8FDC\u7AEF\u5206\u652F ${fallbackBranch}`,
          timeout: 3e4
        });
      }
    }
    branch = detectGitRemoteDefaultBranch(dest);
    remoteHead = getGitRefCommit(dest, `refs/remotes/origin/${branch}`) || getGitHeadCommit(dest);
  }
  saveSettings(dataDir, { vaultDir: dest });
  const report = autoRestore ? restoreVaultSyncToMachine(dest, dataDir, {
    updateExisting,
    checkRemote: false,
    expectedRemoteHead: remoteHead
  }) : null;
  const selfCheck = report?.selfCheck || runVaultSyncSelfCheck(dest, { mode: "pull", checkRemote: false, expectedRemoteHead: remoteHead });
  if (report) {
    report.gitStashRef = stashRef;
    if (stashWarning) report.warnings.unshift(stashWarning);
  }
  return { vaultDir: dest, report, selfCheck, gitStashRef: stashRef, stashWarning };
}
function exportSkillPackageZip({ packIds, skillNames, targetPlatform, outputDir, vaultDir }) {
  const targetVault = normalizeFsPath(vaultDir);
  const allSkills = scanVaultSkills(targetVault);
  let matched = [];
  if (Array.isArray(packIds) && packIds.length > 0) {
    const packSet = new Set(packIds);
    matched = allSkills.filter((s) => packSet.has(s.source || "manual"));
  } else {
    const wanted = new Set(skillNames || []);
    matched = allSkills.filter((s) => wanted.has(s.dirName));
  }
  const selected = matched.filter((s) => s.exportable);
  const skipped = matched.filter((s) => !s.exportable).map((s) => s.dirName);
  if (selected.length === 0) {
    if (skipped.length > 0) {
      throw new Error(`\u6240\u9009\u5957\u88C5/\u6280\u80FD\u4EC5\u9650 Antigravity \u4F7F\u7528\uFF0C\u5DF2\u7981\u6B62\u5BFC\u51FA\uFF08${skipped.join(", ")}\uFF09`);
    }
    throw new Error("\u8BF7\u81F3\u5C11\u9009\u62E9 1 \u4E2A\u53EF\u5BFC\u51FA\u7684\u901A\u7528 Skill \u5957\u88C5");
  }
  const platformKey = ["deepseek", "claude", "chatgpt", "other"].includes(targetPlatform) ? targetPlatform : "other";
  const platformLabelMap = {
    deepseek: "DeepSeek",
    claude: "Claude",
    chatgpt: "ChatGPT",
    other: "OtherAI"
  };
  const platformLabel = platformLabelMap[platformKey];
  const outBase = outputDir ? normalizeFsPath(outputDir) : path.join(targetVault, "_exports");
  fs.mkdirSync(outBase, { recursive: true });
  const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const zipFileName = `SkillPackage_${platformLabel}_${stamp}.zip`;
  const zipPath = path.join(outBase, zipFileName);
  const stageBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-pack-"));
  try {
    const skillsRootInPkg = platformKey === "claude" ? stageBase : path.join(stageBase, "skills");
    fs.mkdirSync(skillsRootInPkg, { recursive: true });
    const manifestSkills = [];
    for (const s of selected) {
      const destSkillDir = path.join(skillsRootInPkg, s.dirName);
      copyDirFiltered(s.skillDir, destSkillDir);
      manifestSkills.push({
        name: s.name,
        dir: platformKey === "claude" ? s.dirName : `skills/${s.dirName}`,
        pack: s.source,
        description: s.description
      });
    }
    const manifest = {
      format: "agent-skills-package/v1",
      targetPlatform: platformLabel,
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      skillCount: manifestSkills.length,
      skills: manifestSkills
    };
    fs.writeFileSync(path.join(stageBase, "skill-package.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
    let zipped = false;
    try {
      const pyScript = [
        "import os, sys, zipfile",
        "src, dst = sys.argv[1], sys.argv[2]",
        "with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as zf:",
        "  for root, _, files in os.walk(src):",
        "    for f in files:",
        "      full = os.path.join(root, f)",
        "      arc = os.path.relpath(full, src).replace('\\\\', '/')",
        "      zf.write(full, arc)"
      ].join("\n");
      execFileSync("python", ["-c", pyScript, stageBase, zipPath], { stdio: "pipe", timeout: 6e4 });
      zipped = fs.existsSync(zipPath);
    } catch {
      zipped = false;
    }
    if (!zipped && process.platform === "win32") {
      execFileSync(
        "powershell.exe",
        [
          "-NoProfile",
          "-Command",
          `Compress-Archive -Path '${stageBase.replace(/'/g, "''")}\\*' -DestinationPath '${zipPath.replace(/'/g, "''")}' -Force`
        ],
        { stdio: "pipe", timeout: 6e4 }
      );
      zipped = fs.existsSync(zipPath);
    }
    if (!zipped) {
      throw new Error("\u6253\u5305 .zip \u538B\u7F29\u5305\u5931\u8D25\uFF0C\u8BF7\u786E\u8BA4\u7CFB\u7EDF\u5B89\u88C5\u4E86 Python \u6216 PowerShell");
    }
    const sizeBytes = fs.statSync(zipPath).size;
    return {
      zipPath,
      zipFileName,
      sizeBytes,
      targetPlatform: platformLabel,
      skillCount: selected.length,
      skippedCount: skipped.length,
      skippedSkills: skipped
    };
  } finally {
    try {
      fs.rmSync(stageBase, { recursive: true, force: true });
    } catch {
    }
  }
}
function pickFolderDialog(title = "\u8BF7\u9009\u62E9 Skill \u7EDF\u4E00\u4ED3\u5E93\u6587\u4EF6\u5939", initialDir = "") {
  if (process.platform === "win32") {
    const safeTitle = String(title || "\u8BF7\u9009\u62E9\u6587\u4EF6\u5939").replace(/'/g, "''");
    const safeInit = initialDir && fs.existsSync(initialDir) ? initialDir.replace(/'/g, "''") : "";
    const psScript = [
      "[Console]::OutputEncoding = [System.Text.Encoding]::UTF8",
      "Add-Type -AssemblyName System.Windows.Forms",
      "$owner = New-Object System.Windows.Forms.Form",
      "$owner.TopMost = $true",
      "$owner.StartPosition = 'CenterScreen'",
      "$owner.Width = 0; $owner.Height = 0",
      "$owner.ShowInTaskbar = $false",
      "$dlg = New-Object System.Windows.Forms.FolderBrowserDialog",
      `$dlg.Description = '${safeTitle}'`,
      "$dlg.UseDescriptionForTitle = $true",
      "$dlg.ShowNewFolderButton = $true",
      safeInit ? `$dlg.SelectedPath = '${safeInit}'` : "",
      "$res = $dlg.ShowDialog($owner)",
      "$owner.Dispose()",
      "if ($res -eq [System.Windows.Forms.DialogResult]::OK) { Write-Output $dlg.SelectedPath }"
    ].filter(Boolean).join("; ");
    const out = execFileSync(
      "powershell.exe",
      ["-NoProfile", "-STA", "-Command", psScript],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 12e4 }
    ).trim();
    return { cancelled: !out, path: out };
  }
  if (process.platform === "darwin") {
    try {
      const safeTitle = String(title || "\u8BF7\u9009\u62E9\u6587\u4EF6\u5939").replace(/"/g, '\\"');
      const out = execFileSync(
        "osascript",
        ["-e", `POSIX path of (choose folder with prompt "${safeTitle}")`],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 12e4 }
      ).trim();
      return { cancelled: !out, path: out };
    } catch {
      return { cancelled: true, path: "" };
    }
  }
  try {
    const out = execFileSync("zenity", ["--file-selection", "--directory", `--title=${title}`], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 12e4
    }).trim();
    return { cancelled: !out, path: out };
  } catch {
    return { cancelled: true, path: "" };
  }
}
function revealPathInExplorer(targetPath) {
  const norm = normalizeFsPath(targetPath);
  if (!fs.existsSync(norm)) throw new Error(`\u8DEF\u5F84\u4E0D\u5B58\u5728: ${norm}`);
  if (process.platform === "win32") {
    try {
      execFileSync("explorer.exe", [`/select,${norm}`], { stdio: "ignore" });
    } catch {
    }
    return { opened: norm };
  }
  if (process.platform === "darwin") {
    execFileSync("open", ["-R", norm], { stdio: "ignore" });
    return { opened: norm };
  }
  execFileSync("xdg-open", [path.dirname(norm)], { stdio: "ignore" });
  return { opened: norm };
}
function buildCrossAiPrompt({ skillNames, targetPlatform, vaultDir }) {
  const targetVault = normalizeFsPath(vaultDir);
  const allSkills = scanVaultSkills(targetVault);
  const wanted = new Set(skillNames || []);
  const matched = allSkills.filter((s) => wanted.has(s.dirName));
  const selected = matched.filter((s) => s.exportable);
  const skipped = matched.filter((s) => !s.exportable).map((s) => s.dirName);
  if (selected.length === 0) {
    if (skipped.length > 0) {
      throw new Error(`\u6240\u9009\u6280\u80FD\u5747\u4F9D\u8D56 Antigravity \u4E13\u5C5E\u8FD0\u884C\u65F6/MCP\uFF0C\u4E0D\u652F\u6301\u8DE8 AI \u5BFC\u51FA\uFF08\u5DF2\u62E6\u622A\uFF1A${skipped.join(", ")}\uFF09`);
    }
    throw new Error("\u8BF7\u81F3\u5C11\u9009\u62E9 1 \u4E2A\u53EF\u5BFC\u51FA\u7684\u901A\u7528 Skill");
  }
  const headers = {
    deepseek: `# DeepSeek \u4E13\u5C5E\u6280\u80FD\u534F\u8BAE\u5305\uFF08\u5171 ${selected.length} \u9879\uFF09

> \u4F7F\u7528\u65B9\u5F0F\uFF1A\u76F4\u63A5\u590D\u5236\u4EE5\u4E0B\u5168\u90E8\u5185\u5BB9\u7C98\u8D34\u5230 DeepSeek \u7684\u7CFB\u7EDF\u63D0\u793A\u8BCD / \u65B0\u5BF9\u8BDD\u9996\u6761\u6D88\u606F\uFF0C\u6216\u4E0A\u4F20\u5BFC\u51FA\u7684 \`.md\` \u6587\u4EF6\u4F5C\u4E3A\u9644\u4EF6\uFF0C\u7136\u540E\u76F4\u63A5\u63D0\u51FA\u4F60\u7684\u9700\u6C42\u5373\u53EF\u3002

\u4F60\u73B0\u5728\u5DF2\u88C5\u8F7D\u4EE5\u4E0B ${selected.length} \u9879\u4E13\u4E1A\u6280\u80FD\u89C4\u8303\u3002\u5F53\u7528\u6237\u7684\u8BF7\u6C42\u5339\u914D\u67D0\u9879\u6280\u80FD\u65F6\uFF0C\u8BF7\u4E25\u683C\u9075\u5FAA\u5BF9\u5E94\u6280\u80FD\u7684\u5DE5\u4F5C\u6D41\u7A0B\u3001\u8F93\u51FA\u683C\u5F0F\u4E0E\u7EA6\u675F\u6267\u884C\uFF1B\u5982\u540C\u65F6\u6D89\u53CA\u591A\u9879\u6280\u80FD\uFF0C\u6309\u6B65\u9AA4\u534F\u540C\u5B8C\u6210\u3002
`,
    doubao: `# \u8C46\u5305\u4E13\u5C5E\u6280\u80FD\u8BBE\u5B9A\u6587\u6863\uFF08\u5171 ${selected.length} \u9879\uFF09

> \u4F7F\u7528\u65B9\u5F0F\uFF1A\u53EF\u5C06\u4EE5\u4E0B\u5185\u5BB9\u76F4\u63A5\u7C98\u8D34\u5230\u8C46\u5305\u300C\u521B\u5EFA\u667A\u80FD\u4F53 \u2192 \u4EBA\u8BBE\u4E0E\u56DE\u590D\u903B\u8F91\u300D\uFF0C\u6216\u76F4\u63A5\u4FDD\u5B58\u4E3A \`.md\` \u6587\u4EF6\u4E0A\u4F20\u5230\u8C46\u5305\u77E5\u8BC6\u5E93 / \u5BF9\u8BDD\u9644\u4EF6\u4E2D\u3002

\u4F60\u662F\u5DF2\u6302\u8F7D\u4EE5\u4E0B\u4E13\u4E1A\u6280\u80FD\u5305\u7684\u4E2D\u6587 AI \u52A9\u624B\u3002\u8BF7\u6839\u636E\u7528\u6237\u5F53\u524D\u4EFB\u52A1\u81EA\u52A8\u542F\u7528\u5BF9\u5E94\u6280\u80FD\u7AE0\u8282\u7684\u89C4\u5219\u4E0E\u6B65\u9AA4\uFF0C\u9AD8\u8D28\u91CF\u5B8C\u6210\u4EA4\u4ED8\u3002
`,
    universal: `# \u901A\u7528 AI \u6280\u80FD\u63D0\u793A\u8BCD\u624B\u518C\uFF08\u5171 ${selected.length} \u9879\uFF09

> \u9002\u7528\u4E8E ChatGPT\u3001Claude\u3001Kimi\u3001\u901A\u4E49\u5343\u95EE\u7B49\u4EFB\u610F\u652F\u6301\u7CFB\u7EDF\u63D0\u793A\u8BCD\u6216\u9644\u4EF6\u4E0A\u4F20\u7684\u5927\u6A21\u578B\u5E73\u53F0\u3002
`
  };
  const parts = [headers[targetPlatform] || headers.universal];
  parts.push("## \u5DF2\u88C5\u8F7D\u6280\u80FD\u76EE\u5F55\n");
  for (const s of selected) {
    parts.push(`- **${s.dirName}**\uFF1A${s.description || "\u4E13\u4E1A\u6280\u80FD\u6307\u4EE4"}`);
  }
  parts.push("\n---\n");
  for (const s of selected) {
    let body = "";
    try {
      body = fs.readFileSync(s.skillMdPath, "utf8").replace(/\r\n/g, "\n");
      body = body.replace(/^---\n[\s\S]*?\n---\n*/, "").trim();
    } catch {
      body = s.description || "";
    }
    parts.push(`## \u6280\u80FD\uFF1A${s.dirName}
`);
    if (s.description) parts.push(`> \u89E6\u53D1\u573A\u666F\uFF1A${s.description}
`);
    parts.push(body);
    parts.push("\n---\n");
  }
  const markdown = parts.join("\n").trim() + "\n";
  return {
    markdown,
    skillCount: selected.length,
    skippedCount: skipped.length,
    skippedSkills: skipped,
    charCount: markdown.length,
    estTokens: estimateTokens(markdown)
  };
}
function exportPromptToFile({ skillNames, targetPlatform, outputDir, vaultDir }) {
  const built = buildCrossAiPrompt({ skillNames, targetPlatform, vaultDir });
  const dir = outputDir ? normalizeFsPath(outputDir) : path.join(normalizeFsPath(vaultDir), "_exports");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const label = targetPlatform === "deepseek" ? "DeepSeek" : targetPlatform === "doubao" ? "Doubao" : "Universal";
  const filePath = path.join(dir, `Skill\u5305_${label}_${stamp}.md`);
  fs.writeFileSync(filePath, built.markdown, "utf8");
  return { ...built, filePath };
}
function syncToExternalIde({ workspacePath, skillNames, targetIde, vaultDir }) {
  const wsNorm = normalizeFsPath(workspacePath);
  if (!fs.existsSync(wsNorm)) throw new Error(`\u5DE5\u4F5C\u533A\u76EE\u5F55\u4E0D\u5B58\u5728: ${wsNorm}`);
  const targetVault = normalizeFsPath(vaultDir);
  const allSkills = scanVaultSkills(targetVault);
  const wanted = new Set(skillNames || []);
  const selected = allSkills.filter((s) => wanted.has(s.dirName));
  if (targetIde === "claude") {
    const baseDir = path.join(wsNorm, ".claude", "skills");
    fs.mkdirSync(baseDir, { recursive: true });
    for (const s of selected) {
      const dest = path.join(baseDir, s.dirName);
      if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
      copyDirFiltered(s.skillDir, dest);
    }
    return { targetDir: baseDir, count: selected.length };
  }
  if (targetIde === "cursor") {
    const baseDir = path.join(wsNorm, ".cursor", "rules");
    fs.mkdirSync(baseDir, { recursive: true });
    for (const s of selected) {
      let body = fs.readFileSync(s.skillMdPath, "utf8").replace(/\r\n/g, "\n");
      body = body.replace(/^---\n[\s\S]*?\n---\n*/, "").trim();
      const mdc = `---
description: ${JSON.stringify(s.description || s.dirName)}
alwaysApply: false
---

${body}
`;
      fs.writeFileSync(path.join(baseDir, `skill-${s.dirName}.mdc`), mdc, "utf8");
    }
    return { targetDir: baseDir, count: selected.length };
  }
  throw new Error(`\u4E0D\u652F\u6301\u7684\u76EE\u6807\u5DE5\u5177: ${targetIde}`);
}
var DEFAULT_PLUGIN_REPO_URL = "https://github.com/dengouxiong-source/skill-vault.git";
var UPDATE_CACHE_TTL_MS = 30 * 60 * 1e3;
function getPluginRootDir() {
  const selfDir = path.dirname(fileURLToPath(import.meta.url));
  const candidate = path.resolve(selfDir, "..");
  if (fs.existsSync(path.join(candidate, "plugin.json")) || fs.existsSync(path.join(candidate, "package.json"))) {
    return candidate;
  }
  return path.join(getHomeGeminiDir(), "config", "plugins", "skill-vault");
}
function readPluginManifestMeta(pluginRoot) {
  const pj = readJsonSafe(path.join(pluginRoot, "plugin.json"), {});
  const pkg = readJsonSafe(path.join(pluginRoot, "package.json"), {});
  const rawRepo = String(pj.repository || pkg.repository?.url || pkg.repository || DEFAULT_PLUGIN_REPO_URL).trim();
  const repoUrl = rawRepo.endsWith(".git") ? rawRepo : `${rawRepo.replace(/\/+$/, "")}.git`;
  return {
    version: String(pj.version || pkg.version || "2.11.0"),
    repoUrl
  };
}
function checkPluginSelfUpdate({ force = false } = {}) {
  const pluginRoot = getPluginRootDir();
  const { version: currentVersion, repoUrl } = readPluginManifestMeta(pluginRoot);
  const cachePath = path.join(pluginRoot, ".update-check-cache.json");
  const isGitInstall = fs.existsSync(path.join(pluginRoot, ".git"));
  let localFull = "";
  let localCommit = "";
  if (isGitInstall) {
    try {
      localFull = execFileSync("git", ["-C", pluginRoot, "rev-parse", "HEAD"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 4e3
      }).trim();
      localCommit = localFull.slice(0, 7);
    } catch {
      localFull = "";
    }
  }
  if (!force) {
    const cached = readJsonSafe(cachePath, null);
    if (cached && cached.checkedAt && Date.now() - new Date(cached.checkedAt).getTime() < UPDATE_CACHE_TTL_MS && cached.localFull === localFull && cached.currentVersion === currentVersion) {
      return cached;
    }
  }
  let remoteFull = "";
  let remoteCommit = "";
  let error = "";
  try {
    const out = runGit(["ls-remote", repoUrl, "refs/heads/main"], {
      actionLabel: "\u68C0\u67E5\u63D2\u4EF6\u66F4\u65B0",
      timeout: 15e3,
      nonInteractive: true,
      network: true
    });
    const firstToken = out.split(/\s+/)[0] || "";
    if (/^[0-9a-f]{40}$/i.test(firstToken)) {
      remoteFull = firstToken;
      remoteCommit = firstToken.slice(0, 7);
    }
  } catch (err) {
    error = err instanceof Error ? err.message : formatGitError(err, "\u68C0\u67E5\u63D2\u4EF6\u66F4\u65B0");
  }
  const hasUpdate = Boolean(remoteFull && (!localFull || remoteFull !== localFull));
  const result = {
    currentVersion,
    localFull,
    localCommit,
    remoteFull,
    remoteCommit,
    hasUpdate,
    isGitInstall,
    repoUrl,
    checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
    error
  };
  if (!error) {
    try {
      fs.writeFileSync(cachePath, JSON.stringify(result, null, 2) + "\n", "utf8");
    } catch {
    }
  }
  return result;
}
function runPluginSelfUpdate() {
  const pluginRoot = getPluginRootDir();
  const { version: prevVersion, repoUrl } = readPluginManifestMeta(pluginRoot);
  const isGitInstall = fs.existsSync(path.join(pluginRoot, ".git"));
  let previousCommit = "";
  let newCommit = "";
  if (isGitInstall) {
    try {
      previousCommit = execFileSync("git", ["-C", pluginRoot, "rev-parse", "--short", "HEAD"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 4e3
      }).trim();
    } catch {
      previousCommit = "";
    }
    const dirty = runGit(["-C", pluginRoot, "status", "--porcelain"], {
      actionLabel: "\u68C0\u67E5\u63D2\u4EF6\u672C\u5730\u4FEE\u6539",
      timeout: 8e3
    });
    if (dirty) {
      throw new Error("\u68C0\u6D4B\u5230\u63D2\u4EF6\u76EE\u5F55\u5B58\u5728\u672A\u63D0\u4EA4\u7684\u672C\u5730\u4FEE\u6539\uFF0C\u4E3A\u907F\u514D\u8986\u76D6\u4F60\u7684\u6539\u52A8\uFF0C\u8BF7\u5148\u63D0\u4EA4\u6216\u6E05\u7406\u540E\u518D\u6267\u884C\u81EA\u52A8\u66F4\u65B0\u3002");
    }
    runGit(["-C", pluginRoot, "fetch", "origin", "main"], {
      actionLabel: "\u83B7\u53D6\u8FDC\u7AEF\u6700\u65B0\u7248\u672C",
      timeout: 6e4,
      nonInteractive: true,
      network: true
    });
    runGit(["-C", pluginRoot, "pull", "--ff-only", "origin", "main"], {
      actionLabel: "\u66F4\u65B0\u672C\u5730 Skill \u4ED3\u5E93\u63D2\u4EF6",
      timeout: 9e4,
      nonInteractive: true,
      network: true
    });
    try {
      newCommit = execFileSync("git", ["-C", pluginRoot, "rev-parse", "--short", "HEAD"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 4e3
      }).trim();
    } catch {
      newCommit = "";
    }
  } else {
    const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-self-update-"));
    const cloneTmp = path.join(tmpBase, "repo");
    try {
      runGit(["clone", "--depth", "1", "--branch", "main", repoUrl, cloneTmp], {
        actionLabel: "\u4E0B\u8F7D\u6700\u65B0\u63D2\u4EF6\u7248\u672C",
        timeout: 12e4,
        nonInteractive: true,
        network: true
      });
      const copyEntries = ["dist", "src", "assets", "skills", "plugin.json", "package.json", "README.md", "mcp_config.json", "hooks.json", "start-web.sh", "\u542F\u52A8Skill\u4ED3\u5E93\u9762\u677F.bat"];
      for (const rel of copyEntries) {
        const srcPath = path.join(cloneTmp, rel);
        const dstPath = path.join(pluginRoot, rel);
        if (!fs.existsSync(srcPath)) continue;
        const st = fs.statSync(srcPath);
        if (st.isDirectory()) {
          if (fs.existsSync(dstPath)) fs.rmSync(dstPath, { recursive: true, force: true });
          copyDirFiltered(srcPath, dstPath);
        } else {
          fs.copyFileSync(srcPath, dstPath);
        }
      }
      try {
        newCommit = execFileSync("git", ["-C", cloneTmp, "rev-parse", "--short", "HEAD"], {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
          timeout: 4e3
        }).trim();
      } catch {
        newCommit = "";
      }
    } finally {
      try {
        fs.rmSync(tmpBase, { recursive: true, force: true });
      } catch {
      }
    }
  }
  const afterMeta = readPluginManifestMeta(pluginRoot);
  const refreshed = checkPluginSelfUpdate({ force: true });
  return {
    updated: true,
    previousVersion: prevVersion,
    newVersion: afterMeta.version,
    previousCommit,
    newCommit: newCommit || refreshed.localCommit,
    updateInfo: refreshed
  };
}
var UPSTREAM_CACHE_FILE_NAME = "upstream-updates-cache.json";
var UPSTREAM_CACHE_TTL_MS = 30 * 60 * 1e3;
function getUpstreamCachePath(dataDir) {
  const dir = dataDir ? normalizeFsPath(dataDir) : path.join(getHomeGeminiDir(), "skill-vault-data");
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, UPSTREAM_CACHE_FILE_NAME);
}
function readUpstreamCache(dataDir) {
  const parsed = readJsonSafe(getUpstreamCachePath(dataDir), null);
  return {
    version: 1,
    remotes: parsed?.remotes && typeof parsed.remotes === "object" ? parsed.remotes : {}
  };
}
function writeUpstreamCache(dataDir, cache) {
  try {
    const file = getUpstreamCachePath(dataDir);
    fs.writeFileSync(file, JSON.stringify(cache, null, 2) + "\n", "utf8");
  } catch {
  }
}
async function queryGitRemoteHead(repoUrl, branch = "") {
  const refsToTry = branch ? [`refs/heads/${branch}`, "HEAD"] : ["HEAD"];
  let lastErr = null;
  for (const ref of refsToTry) {
    try {
      const { stdout } = await runGitAsync(["ls-remote", repoUrl, ref], {
        timeout: 15e3,
        maxBuffer: 2 * 1024 * 1024,
        nonInteractive: true,
        network: true
      });
      const firstLine = String(stdout || "").trim().split(/\r?\n/)[0] || "";
      const token = firstLine.split(/\s+/)[0] || "";
      if (/^[0-9a-f]{40}$/i.test(token)) {
        return { remoteCommit: token, remoteCommitShort: token.slice(0, 7), error: "" };
      }
    } catch (err) {
      lastErr = err;
    }
  }
  return {
    remoteCommit: "",
    remoteCommitShort: "",
    error: lastErr ? formatGitError(lastErr, "\u68C0\u6D4B\u4E0A\u6E38\u66F4\u65B0") : "\u672A\u80FD\u89E3\u6790\u8FDC\u7AEF\u6700\u65B0\u63D0\u4EA4"
  };
}
async function runWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const idx = cursor++;
      if (idx >= items.length) break;
      results[idx] = await worker(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return results;
}
async function checkUpstreamSkillUpdates({
  vaultDir,
  dataDir,
  packId = "",
  extDirName = "",
  force = false,
  includeOfficial = false
} = {}) {
  const targetVault = normalizeFsPath(vaultDir);
  const skills = scanVaultSkills(targetVault);
  const vaultSkillSet = new Set(skills.map((s) => s.dirName));
  const installedExtensions = scanInstalledExtensions(vaultSkillSet, targetVault);
  const packs = buildPacks(skills, [], [], targetVault, installedExtensions);
  const officialDirSet = new Set(
    installedExtensions.filter((e) => e.dirName !== "skill-vault" && e.isOfficial).map((e) => e.dirName)
  );
  const visiblePackIdSet = new Set(
    packs.filter((p) => !officialDirSet.has(p.id)).map((p) => p.id)
  );
  const targetPacks = extDirName && !packId ? [] : packs.filter((p) => {
    if (packId) return p.id === packId;
    if (!includeOfficial && officialDirSet.has(p.id)) return false;
    return Array.isArray(p.upstreamSources) && p.upstreamSources.length > 0;
  });
  const targetExts = packId && !extDirName ? [] : installedExtensions.filter((e) => {
    if (e.dirName === "skill-vault" || e.isOfficial || !e.upstreamSource) return false;
    if (extDirName) return e.dirName === extDirName;
    return !visiblePackIdSet.has(e.dirName);
  });
  const cache = readUpstreamCache(dataDir);
  const now = Date.now();
  const uniqueRemotes = /* @__PURE__ */ new Map();
  for (const p of targetPacks) {
    for (const src of p.upstreamSources || []) {
      const remoteKey = `${src.repoUrl}|${src.branch || "HEAD"}`;
      if (!uniqueRemotes.has(remoteKey)) {
        uniqueRemotes.set(remoteKey, { remoteKey, repoUrl: src.repoUrl, branch: src.branch || "" });
      }
    }
  }
  for (const ext of targetExts) {
    const src = ext.upstreamSource;
    if (!src) continue;
    const remoteKey = `${src.repoUrl}|${src.branch || "HEAD"}`;
    if (!uniqueRemotes.has(remoteKey)) {
      uniqueRemotes.set(remoteKey, { remoteKey, repoUrl: src.repoUrl, branch: src.branch || "" });
    }
  }
  const toFetch = [];
  for (const item of uniqueRemotes.values()) {
    const cached = cache.remotes[item.remoteKey];
    const fresh = !force && cached && cached.checkedAt && !cached.error && cached.remoteCommit && now - new Date(cached.checkedAt).getTime() < UPSTREAM_CACHE_TTL_MS;
    if (!fresh) toFetch.push(item);
  }
  if (toFetch.length > 0) {
    const fetched = await runWithConcurrency(toFetch, 4, async (item) => {
      const res = await queryGitRemoteHead(item.repoUrl, item.branch);
      return {
        remoteKey: item.remoteKey,
        remoteCommit: res.remoteCommit,
        remoteCommitShort: res.remoteCommitShort,
        error: res.error,
        checkedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
    });
    for (const entry of fetched) {
      cache.remotes[entry.remoteKey] = entry;
    }
    writeUpstreamCache(dataDir, cache);
  }
  const packStatuses = {};
  const extStatuses = {};
  let totalSources = 0;
  let updateCount = 0;
  let untrackedCount = 0;
  let upToDateCount = 0;
  let errorCount = 0;
  for (const p of targetPacks) {
    const sourceResults = [];
    let packHasUpdate = false;
    let packHasUntracked = false;
    let packHasError = false;
    for (const src of p.upstreamSources || []) {
      totalSources++;
      const remoteKey = `${src.repoUrl}|${src.branch || "HEAD"}`;
      const remote = cache.remotes[remoteKey] || { remoteCommit: "", remoteCommitShort: "", error: "\u5C1A\u672A\u68C0\u6D4B", checkedAt: "" };
      let status = "up-to-date";
      if (remote.error || !remote.remoteCommit) {
        status = "error";
        packHasError = true;
        errorCount++;
      } else if (!src.localCommit) {
        status = "untracked";
        packHasUntracked = true;
        untrackedCount++;
      } else if (src.localCommit.toLowerCase() !== remote.remoteCommit.toLowerCase()) {
        status = "update-available";
        packHasUpdate = true;
        updateCount++;
      } else {
        status = "up-to-date";
        upToDateCount++;
      }
      sourceResults.push({
        ...src,
        remoteCommit: remote.remoteCommit || "",
        remoteCommitShort: remote.remoteCommitShort || "",
        checkedAt: remote.checkedAt || "",
        error: remote.error || "",
        status,
        hasUpdate: status === "update-available"
      });
    }
    const packStatus = packHasUpdate ? "update-available" : packHasUntracked ? "untracked" : packHasError ? "error" : "up-to-date";
    packStatuses[p.id] = {
      packId: p.id,
      title: p.title,
      status: packStatus,
      hasUpdate: packHasUpdate,
      hasUntracked: packHasUntracked,
      hasError: packHasError,
      isMixedGithubPack: Boolean(p.isMixedGithubPack),
      sources: sourceResults
    };
  }
  for (const ext of targetExts) {
    const src = ext.upstreamSource;
    if (!src) continue;
    totalSources++;
    const remoteKey = `${src.repoUrl}|${src.branch || "HEAD"}`;
    const remote = cache.remotes[remoteKey] || { remoteCommit: "", remoteCommitShort: "", error: "\u5C1A\u672A\u68C0\u6D4B", checkedAt: "" };
    let status = "up-to-date";
    if (remote.error || !remote.remoteCommit) {
      status = "error";
      errorCount++;
    } else if (!src.localCommit) {
      status = "untracked";
      untrackedCount++;
    } else if (src.localCommit.toLowerCase() !== remote.remoteCommit.toLowerCase()) {
      status = "update-available";
      updateCount++;
    } else {
      status = "up-to-date";
      upToDateCount++;
    }
    extStatuses[ext.dirName] = {
      ...src,
      title: ext.title,
      remoteCommit: remote.remoteCommit || "",
      remoteCommitShort: remote.remoteCommitShort || "",
      checkedAt: remote.checkedAt || "",
      error: remote.error || "",
      status,
      hasUpdate: status === "update-available",
      hasUntracked: status === "untracked",
      hasError: status === "error"
    };
  }
  return {
    checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
    summary: {
      totalPacks: targetPacks.length,
      totalExtensions: targetExts.length,
      totalSources,
      updateCount,
      untrackedCount,
      upToDateCount,
      errorCount
    },
    packs: packStatuses,
    extensions: extStatuses
  };
}
async function updatePackFromUpstream({
  vaultDir,
  dataDir,
  packId,
  sourceKey = "",
  includeNewSkills = true
} = {}) {
  const safePackId = String(packId || "").trim();
  if (!safePackId) throw new Error("\u7F3A\u5C11\u8981\u66F4\u65B0\u7684\u5957\u88C5 ID");
  const targetVault = normalizeFsPath(vaultDir);
  const skills = scanVaultSkills(targetVault);
  const vaultSkillSet = new Set(skills.map((s) => s.dirName));
  const installedExtensions = scanInstalledExtensions(vaultSkillSet, targetVault);
  const packs = buildPacks(skills, [], [], targetVault, installedExtensions);
  const pack = packs.find((p) => p.id === safePackId);
  if (!pack) throw new Error(`\u672A\u627E\u5230\u5957\u88C5\uFF1A${safePackId}`);
  const sources = (pack.upstreamSources || []).filter((s) => !sourceKey ? true : s.sourceKey === sourceKey);
  if (sources.length === 0) {
    throw new Error(`\u5957\u88C5\u300C${pack.title}\u300D\u672A\u5173\u8054\u53EF\u66F4\u65B0\u7684 GitHub \u4E0A\u6E38\u4ED3\u5E93`);
  }
  const registry = loadVaultRegistry(targetVault);
  const cache = readUpstreamCache(dataDir);
  const matchedExt = installedExtensions.find(
    (e) => e.dirName === safePackId || e.cliName === safePackId || e.name === safePackId
  );
  const pluginDir = matchedExt?.pluginPath || path.join(getHomeGeminiDir(), "config", "plugins", safePackId);
  const canSyncPluginDir = isSafePureSkillPluginDir(pluginDir, matchedExt);
  let pluginNote = "";
  if (matchedExt && !canSyncPluginDir) {
    pluginNote = "\u4EC5\u66F4\u65B0\u4E86\u7EDF\u4E00\u4ED3\u5E93\u5185\u7684 Skill \u6587\u4EF6\uFF1B\u539F\u6269\u5C55\u542B MCP/\u539F\u751F\u7A0B\u5E8F\u6216\u5C5E\u5B98\u65B9\u63D2\u4EF6\uFF0C\u672A\u6539\u52A8\u5176\u63D2\u4EF6\u672C\u4F53\u76EE\u5F55\u3002";
  }
  const updatedSkills = [];
  const addedSkills = [];
  const unchangedSkills = [];
  const missingUpstream = [];
  const skippedConflicts = [];
  const sourceReports = [];
  const errors = [];
  let pluginSyncedCount = 0;
  for (const src of sources) {
    const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-up-"));
    const cloneDir = path.join(tmpBase, "repo");
    try {
      const cloneArgs = ["clone", "--depth", "1"];
      if (src.branch) cloneArgs.push("--branch", src.branch);
      cloneArgs.push(src.repoUrl, cloneDir);
      await runGitAsync(cloneArgs, {
        timeout: 15e4,
        maxBuffer: 4 * 1024 * 1024,
        nonInteractive: true,
        network: true
      });
      const { stdout: headOut } = await execFileAsync("git", ["-C", cloneDir, "rev-parse", "HEAD"], {
        encoding: "utf8",
        timeout: 5e3
      });
      const headCommit = String(headOut || "").trim();
      const searchRoot = src.subpath ? path.join(cloneDir, src.subpath) : cloneDir;
      if (!fs.existsSync(searchRoot)) {
        throw new Error(`\u4E0A\u6E38\u4ED3\u5E93\u4E2D\u672A\u627E\u5230\u8DEF\u5F84\uFF1A${src.subpath}`);
      }
      let foundDirs = findSkillDirsRecursive(searchRoot, 4);
      if (src.skillFilter) {
        const wanted = new Set(
          src.skillFilter.split(/[,\s]+/).map((x) => x.trim().toLowerCase()).filter(Boolean)
        );
        foundDirs = foundDirs.filter((d) => wanted.has(path.basename(d).toLowerCase()));
      }
      if (foundDirs.length === 0) {
        throw new Error("\u4E0A\u6E38\u4ED3\u5E93\u672A\u626B\u63CF\u5230\u6709\u6548 SKILL.md\uFF0C\u5DF2\u4E2D\u6B62\u66F4\u65B0\u4EE5\u4FDD\u62A4\u672C\u5730\u4ED3\u5E93");
      }
      const upstreamByLower = /* @__PURE__ */ new Map();
      for (const d of foundDirs) {
        upstreamByLower.set(path.basename(d).toLowerCase(), d);
      }
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      const srcUpdated = [];
      const srcAdded = [];
      const srcUnchanged = [];
      const srcMissing = [];
      let matchedExistingCount = 0;
      for (const skillName of src.skillNames) {
        const upstreamDir = upstreamByLower.get(skillName.toLowerCase());
        if (!upstreamDir) {
          srcMissing.push(skillName);
          missingUpstream.push(skillName);
          continue;
        }
        matchedExistingCount++;
        const destDir = path.join(targetVault, skillName);
        const beforeHash = hashDirFiltered(destDir).digest;
        const afterHash = hashDirFiltered(upstreamDir).digest;
        if (beforeHash && beforeHash === afterHash) {
          srcUnchanged.push(skillName);
          unchangedSkills.push(skillName);
        } else {
          replaceSkillDirAtomically(upstreamDir, destDir, targetVault);
          srcUpdated.push(skillName);
          updatedSkills.push(skillName);
          if (canSyncPluginDir) {
            try {
              const pluginSkillDest = path.join(pluginDir, "skills", skillName);
              replaceSkillDirAtomically(upstreamDir, pluginSkillDest, path.join(pluginDir, "skills"));
              pluginSyncedCount++;
            } catch (syncErr) {
              pluginNote = pluginNote || `\u7EDF\u4E00\u4ED3\u5E93\u5DF2\u66F4\u65B0\u6210\u529F\uFF1B\u90E8\u5206\u63D2\u4EF6\u955C\u50CF\u76EE\u5F55\u6B63\u88AB\u7CFB\u7EDF\u5360\u7528\uFF08${syncErr?.code || "\u9501\u5B9A"}\uFF09\uFF0C\u91CD\u542F Antigravity \u540E\u91CD\u8BD5\u540C\u6B65\u5373\u53EF\u3002`;
            }
          }
        }
        const prev = registry.skills[skillName] || {};
        registry.skills[skillName] = {
          ...prev,
          source: prev.source || safePackId,
          originUrl: prev.originUrl || src.originUrl,
          repoSlug: src.repoSlug,
          branch: src.branch || prev.branch || "",
          subpath: src.subpath || prev.subpath || "",
          commit: headCommit,
          installedAt: prev.installedAt || nowIso,
          updatedAt: nowIso,
          installType: prev.installType || (src.sourceKind === "github" ? "github" : "imported")
        };
      }
      const trackedLowerSet = new Set(src.skillNames.map((n) => n.toLowerCase()));
      if (includeNewSkills && src.sourceKind === "github" && !src.subpath && !src.skillFilter) {
        for (const upstreamDir of foundDirs) {
          const dirName = path.basename(upstreamDir);
          if (trackedLowerSet.has(dirName.toLowerCase())) continue;
          const existingReg = registry.skills[dirName];
          const destDir = path.join(targetVault, dirName);
          if (existingReg && existingReg.source && existingReg.source !== safePackId || fs.existsSync(destDir) && !existingReg) {
            skippedConflicts.push(dirName);
            continue;
          }
          replaceSkillDirAtomically(upstreamDir, destDir, targetVault);
          if (canSyncPluginDir) {
            try {
              const pluginSkillDest = path.join(pluginDir, "skills", dirName);
              replaceSkillDirAtomically(upstreamDir, pluginSkillDest, path.join(pluginDir, "skills"));
              pluginSyncedCount++;
            } catch (syncErr) {
              pluginNote = pluginNote || `\u7EDF\u4E00\u4ED3\u5E93\u5DF2\u65B0\u589E\u6210\u529F\uFF1B\u90E8\u5206\u63D2\u4EF6\u955C\u50CF\u76EE\u5F55\u6B63\u88AB\u7CFB\u7EDF\u5360\u7528\uFF08${syncErr?.code || "\u9501\u5B9A"}\uFF09\uFF0C\u91CD\u542F Antigravity \u540E\u91CD\u8BD5\u540C\u6B65\u5373\u53EF\u3002`;
            }
          }
          registry.skills[dirName] = {
            source: safePackId,
            originUrl: src.originUrl,
            repoSlug: src.repoSlug,
            branch: src.branch || "",
            subpath: "",
            skillFilter: "",
            commit: headCommit,
            installedAt: nowIso,
            updatedAt: nowIso,
            installType: "github"
          };
          srcAdded.push(dirName);
          addedSkills.push(dirName);
        }
      }
      if (matchedExistingCount === 0 && srcAdded.length === 0) {
        throw new Error(
          `\u4E0A\u6E38\u4ED3\u5E93 ${src.repoSlug} \u4E2D\u672A\u627E\u5230\u4E0E\u672C\u5730\u5339\u914D\u7684\u6280\u80FD\u76EE\u5F55\uFF0C\u5DF2\u4E2D\u6B62\u8986\u76D6\u4EE5\u4FDD\u62A4\u73B0\u6709\u6587\u4EF6`
        );
      }
      saveVaultRegistry(targetVault, registry);
      const remoteKey = `${src.repoUrl}|${src.branch || "HEAD"}`;
      cache.remotes[remoteKey] = {
        remoteKey,
        remoteCommit: headCommit,
        remoteCommitShort: headCommit.slice(0, 7),
        error: "",
        checkedAt: nowIso
      };
      writeUpstreamCache(dataDir, cache);
      sourceReports.push({
        sourceKey: src.sourceKey,
        repoSlug: src.repoSlug,
        previousCommit: src.localCommitShort || "",
        newCommit: headCommit.slice(0, 7),
        updatedSkills: srcUpdated,
        addedSkills: srcAdded,
        unchangedSkills: srcUnchanged,
        missingUpstream: srcMissing
      });
    } catch (err) {
      const msg = err?.stderr || err?.cmd || err?.code === "ENOENT" ? formatGitError(err, "\u62C9\u53D6\u4E0A\u6E38\u66F4\u65B0") : err?.message || "\u62C9\u53D6\u4E0A\u6E38\u66F4\u65B0\u5931\u8D25";
      errors.push(`${src.repoSlug}: ${msg}`);
    } finally {
      try {
        fs.rmSync(tmpBase, { recursive: true, force: true });
      } catch {
      }
    }
  }
  if (sourceReports.length === 0 && errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
  const upstreamCheck = await checkUpstreamSkillUpdates({ vaultDir: targetVault, dataDir, force: false });
  return {
    packId: safePackId,
    packTitle: pack.title,
    updatedSkills,
    addedSkills,
    unchangedSkills,
    missingUpstream,
    skippedConflicts,
    pluginSynced: pluginSyncedCount > 0,
    pluginSyncedCount,
    pluginNote,
    sources: sourceReports,
    errors,
    upstreamCheck
  };
}
var PRESERVED_EXT_TOP_ENTRIES = /* @__PURE__ */ new Set([
  ".git",
  "node_modules",
  "config.json",
  "backups",
  ".bundle-cache",
  ".daemon.pid",
  "daemon.log",
  ".patched-shortcuts.json",
  ".agy-market-receipt.json",
  "repo-meta.json"
]);
function isPreservedLocalFileName(name) {
  const lower = String(name || "").toLowerCase();
  return lower === ".ds_store" || lower === "thumbs.db" || lower.endsWith(".pid") || lower.endsWith(".log") || lower.includes(".local.") || lower.startsWith(".staging-") || lower.startsWith(".rollback-");
}
function hashSingleFile(filePath) {
  try {
    return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
  } catch {
    return "";
  }
}
function syncPluginDirPreservingLocal(srcDir, destDir, isTop = true) {
  fs.mkdirSync(destDir, { recursive: true });
  let updatedFiles = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const name = entry.name;
    if (SKIP_DIRS.has(name)) continue;
    if (isTop && PRESERVED_EXT_TOP_ENTRIES.has(name)) continue;
    if (isPreservedLocalFileName(name)) continue;
    const srcPath = path.join(srcDir, name);
    const dstPath = path.join(destDir, name);
    if (entry.isDirectory()) {
      updatedFiles += syncPluginDirPreservingLocal(srcPath, dstPath, false);
    } else if (entry.isFile()) {
      const same = fs.existsSync(dstPath) && hashSingleFile(srcPath) === hashSingleFile(dstPath);
      if (!same) {
        fs.copyFileSync(srcPath, dstPath);
        updatedFiles++;
      }
    }
  }
  return updatedFiles;
}
function dirHasJsFiles(dirPath) {
  if (!dirPath || !fs.existsSync(dirPath)) return false;
  try {
    return fs.readdirSync(dirPath).some((f) => /\.(m|c)?js$/i.test(f));
  } catch {
    return false;
  }
}
async function updateExtensionFromUpstream({
  vaultDir,
  dataDir,
  extDirName
} = {}) {
  const safeDir = String(extDirName || "").trim();
  if (!safeDir) throw new Error("\u7F3A\u5C11\u8981\u66F4\u65B0\u7684\u6269\u5C55\u6807\u8BC6");
  if (safeDir === "skill-vault") throw new Error("Skill \u4ED3\u5E93\u81EA\u8EAB\u8BF7\u70B9\u51FB\u53F3\u4E0A\u89D2\u7248\u672C\u53F7\u6309\u94AE\u6267\u884C\u81EA\u66F4\u65B0");
  const targetVault = normalizeFsPath(vaultDir);
  const skills = scanVaultSkills(targetVault);
  const vaultSkillSet = new Set(skills.map((s) => s.dirName));
  const installedExtensions = scanInstalledExtensions(vaultSkillSet, targetVault);
  const ext = installedExtensions.find((e) => e.dirName === safeDir);
  if (!ext) throw new Error(`\u672A\u627E\u5230\u5DF2\u5B89\u88C5\u7684\u6269\u5C55\uFF1A${safeDir}`);
  if (ext.isOfficial) throw new Error(`\u300C${ext.title}\u300D\u4E3A\u5B98\u65B9\u5E02\u573A\u63D2\u4EF6\uFF0C\u8BF7\u901A\u8FC7 Antigravity \u5B98\u65B9\u63D2\u4EF6\u5E02\u573A\u66F4\u65B0`);
  const src = ext.upstreamSource;
  if (!src) {
    throw new Error(`\u300C${ext.title}\u300D\u672A\u5173\u8054\u53EF\u66F4\u65B0\u7684\u539F GitHub \u4F5C\u8005\u4ED3\u5E93`);
  }
  const backupRepoKey = getVaultBackupRepoKey(targetVault);
  if (backupRepoKey && src.repoKey === backupRepoKey) {
    throw new Error("\u5DF2\u62E6\u622A\uFF1A\u4E2A\u4EBA Skill \u5907\u4EFD\u4ED3\u5E93\u4EC5\u7528\u4E8E\u5907\u4EFD\uFF0C\u4E0D\u4F5C\u4E3A\u4E0A\u6E38\u4F5C\u8005\u6E90\u62C9\u53D6\u66F4\u65B0");
  }
  const registry = loadVaultRegistry(targetVault);
  const cache = readUpstreamCache(dataDir);
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  let headCommit = "";
  let updatedFilesCount = 0;
  let note = "";
  const isGitInstall = fs.existsSync(path.join(ext.pluginPath, ".git"));
  if (isGitInstall) {
    const dirty = runGit(["-C", ext.pluginPath, "status", "--porcelain"], {
      actionLabel: "\u68C0\u67E5\u6269\u5C55\u672C\u5730\u4FEE\u6539",
      timeout: 8e3
    });
    if (dirty) {
      throw new Error(`\u68C0\u6D4B\u5230\u300C${ext.title}\u300D\u76EE\u5F55\u5B58\u5728\u672A\u63D0\u4EA4\u7684\u672C\u5730\u4FEE\u6539\uFF0C\u4E3A\u4FDD\u62A4\u672C\u5730\u6539\u52A8\u5DF2\u4E2D\u6B62\u66F4\u65B0`);
    }
    const prevHead = readLocalExtensionCommit(ext.pluginPath);
    const pullArgs = ["-C", ext.pluginPath, "pull", "--ff-only", "origin"];
    if (src.branch) pullArgs.push(src.branch);
    runGit(pullArgs, {
      actionLabel: `\u62C9\u53D6\u300C${ext.title}\u300DGitHub \u66F4\u65B0`,
      timeout: 12e4,
      nonInteractive: true,
      network: true
    });
    headCommit = readLocalExtensionCommit(ext.pluginPath);
    updatedFilesCount = prevHead && headCommit && prevHead !== headCommit ? 1 : 0;
  } else {
    const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-ext-up-"));
    const cloneDir = path.join(tmpBase, "repo");
    try {
      const cloneArgs = ["clone", "--depth", "1"];
      if (src.branch) cloneArgs.push("--branch", src.branch);
      cloneArgs.push(src.repoUrl, cloneDir);
      await runGitAsync(cloneArgs, {
        timeout: 15e4,
        maxBuffer: 4 * 1024 * 1024,
        nonInteractive: true,
        network: true
      });
      const { stdout: headOut } = await execFileAsync("git", ["-C", cloneDir, "rev-parse", "HEAD"], {
        encoding: "utf8",
        timeout: 5e3
      });
      headCommit = String(headOut || "").trim();
      const candidateRoots = [
        cloneDir,
        path.join(cloneDir, ext.dirName),
        path.join(cloneDir, "plugins", ext.dirName)
      ];
      const sourceRoot = candidateRoots.find((r) => fs.existsSync(path.join(r, "plugin.json")));
      if (!sourceRoot) {
        throw new Error(`\u4E0A\u6E38\u4ED3\u5E93 ${src.repoSlug} \u4E2D\u672A\u627E\u5230 plugin.json\uFF0C\u5DF2\u4E2D\u6B62\u8986\u76D6\u4EE5\u4FDD\u62A4\u672C\u5730\u6269\u5C55`);
      }
      const localHasBuiltDist = dirHasJsFiles(path.join(ext.pluginPath, "dist"));
      const remoteHasBuiltDist = dirHasJsFiles(path.join(sourceRoot, "dist"));
      if (localHasBuiltDist && !remoteHasBuiltDist) {
        throw new Error(
          `\u4E0A\u6E38\u4ED3\u5E93 ${src.repoSlug} \u672A\u9644\u5E26\u9884\u6784\u5EFA dist \u4EA7\u7269\uFF0C\u4E3A\u907F\u514D\u635F\u574F\u672C\u5730\u6269\u5C55\u5DF2\u4E2D\u6B62\u8986\u76D6\uFF1B\u8BF7\u70B9\u51FB\u300C\u6253\u5F00\u300D\u6309\u4F5C\u8005\u4ED3\u5E93\u8BF4\u660E\u5347\u7EA7`
        );
      }
      updatedFilesCount = syncPluginDirPreservingLocal(sourceRoot, ext.pluginPath, true);
      if (updatedFilesCount > 0 && (ext.hasMcp || ext.hasSidecars)) {
        note = "\u5DF2\u4FDD\u7559\u672C\u5730\u914D\u7F6E\u4E0E\u8FD0\u884C\u6570\u636E\uFF1B\u82E5\u6269\u5C55\u542B MCP \u6216\u4FA7\u8FB9\u680F\u5B88\u62A4\u8FDB\u7A0B\uFF0C\u91CD\u542F Antigravity \u540E\u5C06\u5B8C\u6574\u751F\u6548\u3002";
      }
    } finally {
      try {
        fs.rmSync(tmpBase, { recursive: true, force: true });
      } catch {
      }
    }
  }
  registry.extensionUpstream = registry.extensionUpstream || {};
  registry.extensionUpstream[ext.dirName] = {
    repoSlug: src.repoSlug,
    originUrl: src.originUrl,
    branch: src.branch || "",
    commit: headCommit,
    updatedAt: nowIso
  };
  saveVaultRegistry(targetVault, registry);
  if (headCommit) {
    const remoteKey = `${src.repoUrl}|${src.branch || "HEAD"}`;
    cache.remotes[remoteKey] = {
      remoteKey,
      remoteCommit: headCommit,
      remoteCommitShort: headCommit.slice(0, 7),
      error: "",
      checkedAt: nowIso
    };
    writeUpstreamCache(dataDir, cache);
  }
  const upstreamCheck = await checkUpstreamSkillUpdates({ vaultDir: targetVault, dataDir, force: false });
  return {
    extDirName: ext.dirName,
    title: ext.title,
    repoSlug: src.repoSlug,
    previousCommit: src.localCommitShort || "",
    newCommit: headCommit ? headCommit.slice(0, 7) : "",
    updatedFilesCount,
    unchanged: updatedFilesCount === 0,
    note,
    upstreamCheck
  };
}
async function updateAllUpstreamSkills({
  vaultDir,
  dataDir,
  includeUntracked = false
} = {}) {
  const targetVault = normalizeFsPath(vaultDir);
  const check = await checkUpstreamSkillUpdates({ vaultDir: targetVault, dataDir, force: true });
  const targetPackIds = Object.values(check.packs || {}).filter((p) => p.hasUpdate || includeUntracked && p.hasUntracked).map((p) => p.packId);
  const targetExtDirs = Object.values(check.extensions || {}).filter((e) => e.hasUpdate || includeUntracked && e.hasUntracked).map((e) => e.extDirName);
  const updatedPacks = [];
  const unchangedPacks = [];
  const updatedSkills = [];
  const addedSkills = [];
  const errors = [];
  for (const pid of targetPackIds) {
    try {
      const r = await updatePackFromUpstream({ vaultDir: targetVault, dataDir, packId: pid });
      if (r.updatedSkills.length > 0 || r.addedSkills.length > 0) {
        updatedPacks.push(r.packTitle || pid);
        updatedSkills.push(...r.updatedSkills);
        addedSkills.push(...r.addedSkills);
      } else {
        unchangedPacks.push(r.packTitle || pid);
      }
      if (r.errors.length > 0) {
        errors.push(...r.errors);
      }
    } catch (err) {
      errors.push(`${pid}: ${err?.message || "\u66F4\u65B0\u5931\u8D25"}`);
    }
  }
  for (const dir of targetExtDirs) {
    try {
      const r = await updateExtensionFromUpstream({ vaultDir: targetVault, dataDir, extDirName: dir });
      if (!r.unchanged) {
        updatedPacks.push(r.title || dir);
      } else {
        unchangedPacks.push(r.title || dir);
      }
    } catch (err) {
      errors.push(`${dir}: ${err?.message || "\u66F4\u65B0\u5931\u8D25"}`);
    }
  }
  const finalCheck = await checkUpstreamSkillUpdates({ vaultDir: targetVault, dataDir, force: false });
  return {
    checkedCount: targetPackIds.length + targetExtDirs.length,
    updatedPacks,
    unchangedPacks,
    updatedSkills,
    addedSkills,
    errors,
    upstreamCheck: finalCheck
  };
}
function splitMixedPack({ vaultDir, packId }) {
  const safePackId = String(packId || "").trim();
  if (!safePackId) throw new Error("\u7F3A\u5C11\u8981\u62C6\u5206\u7684\u5957\u88C5 ID");
  const targetVault = normalizeFsPath(vaultDir);
  const skills = scanVaultSkills(targetVault);
  const packSkills = skills.filter((s) => (s.source || "manual") === safePackId);
  if (packSkills.length === 0) throw new Error(`\u672A\u627E\u5230\u5957\u88C5\uFF1A${safePackId}`);
  const repoGroups = /* @__PURE__ */ new Map();
  const nonGithubSkills = [];
  for (const s of packSkills) {
    const parsed = tryParseGitHubInput(s.originUrl || s.repoSlug);
    if (!parsed) {
      nonGithubSkills.push(s);
      continue;
    }
    let grp = repoGroups.get(parsed.repoKey);
    if (!grp) {
      grp = {
        repoKey: parsed.repoKey,
        repoSlug: parsed.repoSlug,
        displayUrl: parsed.displayUrl,
        skills: [],
        latestInstalledAt: ""
      };
      repoGroups.set(parsed.repoKey, grp);
    }
    grp.skills.push(s);
    const ts = s.installedAt || "";
    if (ts > grp.latestInstalledAt) grp.latestInstalledAt = ts;
  }
  if (repoGroups.size < 2) {
    throw new Error("\u8BE5\u5957\u88C5\u5E76\u672A\u6DF7\u5408\u591A\u4E2A\u4E0D\u540C\u7684 GitHub \u4ED3\u5E93\uFF0C\u65E0\u9700\u62C6\u5206");
  }
  const registry = loadVaultRegistry(targetVault);
  const existingAlias = registry.packAliases[safePackId] || {};
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  const oldPluginDir = path.join(pluginsRoot, safePackId);
  const oldPluginManifest = fs.existsSync(oldPluginDir) ? readJsonSafe(path.join(oldPluginDir, "plugin.json"), {}) : {};
  const oldPluginRepo = tryParseGitHubInput(oldPluginManifest.repository || "");
  const canSplitPlugin = isSafePureSkillPluginDir(oldPluginDir);
  let primaryRepoKey = "";
  if (oldPluginRepo && repoGroups.has(oldPluginRepo.repoKey)) {
    primaryRepoKey = oldPluginRepo.repoKey;
  } else {
    for (const grp of repoGroups.values()) {
      if (String(existingAlias.description || "").toLowerCase().includes(grp.repoKey)) {
        primaryRepoKey = grp.repoKey;
        break;
      }
    }
  }
  if (!primaryRepoKey) {
    primaryRepoKey = Array.from(repoGroups.values()).sort(
      (a, b) => b.latestInstalledAt.localeCompare(a.latestInstalledAt)
    )[0].repoKey;
  }
  const usedSourceIds = new Set(
    Object.values(registry.skills || {}).map((v) => v?.source).filter((s) => s && s !== safePackId)
  );
  const createdPacks = [];
  const createdPluginDirs = [];
  for (const grp of repoGroups.values()) {
    let newPackId = sanitizePluginDirName(grp.repoSlug);
    if (usedSourceIds.has(newPackId)) {
      let n = 2;
      while (usedSourceIds.has(`${newPackId}-${n}`)) n++;
      newPackId = `${newPackId}-${n}`;
    }
    usedSourceIds.add(newPackId);
    const isPrimary = grp.repoKey === primaryRepoKey;
    const title = isPrimary && existingAlias.title ? existingAlias.title : grp.repoSlug;
    const description = isPrimary && existingAlias.description ? existingAlias.description : `\u6765\u81EA GitHub\uFF08${grp.repoSlug}\uFF09\u7684\u591A\u6280\u80FD\u5957\u88C5\uFF0C\u5171 ${grp.skills.length} \u4E2A Skill\u3002`;
    registry.packAliases[newPackId] = { title, description };
    for (const s of grp.skills) {
      const prev = registry.skills[s.dirName] || {};
      registry.skills[s.dirName] = {
        ...prev,
        source: newPackId,
        repoSlug: grp.repoSlug
      };
    }
    if (canSplitPlugin && grp.skills.length > 1) {
      const skillDirs = grp.skills.map((s) => path.join(targetVault, s.dirName)).filter((d) => fs.existsSync(path.join(d, "SKILL.md")));
      if (skillDirs.length > 0) {
        const res = packageMultiSkillsAsAntigravityPlugin({
          cloneDir: "",
          skillDirs,
          pluginDirName: newPackId,
          displayName: title,
          description,
          repositoryUrl: grp.displayUrl,
          enableGlobally: !oldPluginManifest.disabled
        });
        createdPluginDirs.push(res.pluginDir);
      }
    }
    createdPacks.push({
      packId: newPackId,
      title,
      repoSlug: grp.repoSlug,
      skillCount: grp.skills.length
    });
  }
  if (nonGithubSkills.length === 0) {
    if (!createdPacks.some((p) => p.packId === safePackId)) {
      delete registry.packAliases[safePackId];
    }
    if (canSplitPlugin && createdPluginDirs.length > 0 && !createdPluginDirs.some((d) => samePath(d, oldPluginDir)) && createdPluginDirs.every((d) => fs.existsSync(path.join(d, "plugin.json")))) {
      try {
        fs.rmSync(oldPluginDir, { recursive: true, force: true });
      } catch {
      }
    }
  }
  saveVaultRegistry(targetVault, registry);
  return { originalPackId: safePackId, createdPacks };
}

// C:/Users/ADMIN/.gemini/config/plugins/skill-vault/src/actions.mjs
import fs2 from "node:fs";
function buildFullState(dataDir, requestedWorkspace) {
  const settings = loadSettings(dataDir);
  try {
    ensureVaultLink(settings.vaultDir);
  } catch {
  }
  let workspaces = loadWorkspaces(dataDir);
  if (requestedWorkspace && fs2.existsSync(normalizeFsPath(requestedWorkspace))) {
    workspaces = recordWorkspace(dataDir, requestedWorkspace);
  }
  const activeWorkspace = requestedWorkspace ? normalizeFsPath(requestedWorkspace) : workspaces[0]?.path || "";
  const skills = scanVaultSkills(settings.vaultDir);
  const vaultSkillSet = new Set(skills.map((s) => s.dirName));
  const wsConfig = readWorkspaceSkillsConfig(activeWorkspace, settings.vaultDir);
  const globalConfig = readGlobalSkillsConfig(settings.vaultDir);
  const installedExtensions = scanInstalledExtensions(vaultSkillSet, settings.vaultDir);
  const packs = buildPacks(
    skills,
    wsConfig.enabledSkills,
    globalConfig.enabledSkills,
    settings.vaultDir,
    installedExtensions
  );
  const registry = loadVaultRegistry(settings.vaultDir);
  const importables = scanImportableSources(settings.vaultDir);
  const syncInfo = getSyncInfo(settings.vaultDir);
  return {
    vaultDir: settings.vaultDir,
    vaultLinkPath: VAULT_LINK_TILDE_PATH,
    activeWorkspace,
    workspaces,
    skills,
    packs,
    enabledSkills: wsConfig.enabledSkills,
    globalSkills: globalConfig.enabledSkills,
    workspaceConfigPath: wsConfig.configPath,
    globalConfigPath: globalConfig.configPath,
    otherEntriesCount: wsConfig.otherEntriesCount,
    presets: registry.presets || [],
    importables,
    installedExtensions,
    syncInfo
  };
}
async function dispatchAppAction(dataDir, action, args = {}) {
  const settings = loadSettings(dataDir);
  switch (action) {
    case "app_get_state":
      return buildFullState(dataDir, args.workspacePath);
    case "app_set_workspace_skills": {
      recordWorkspace(dataDir, args.workspacePath);
      const res = writeWorkspaceSkillsConfig(args.workspacePath, args.enabledSkills, settings.vaultDir);
      return { ...buildFullState(dataDir, args.workspacePath), lastAction: res };
    }
    case "app_set_global_skills": {
      const res = writeGlobalSkillsConfig(args.globalSkills, settings.vaultDir);
      return { ...buildFullState(dataDir, args.workspacePath), lastAction: res };
    }
    case "app_toggle_extension": {
      const res = toggleInstalledExtension(args.pluginName, args.enabled);
      return { ...buildFullState(dataDir, args.workspacePath), lastAction: res };
    }
    case "app_install_skill": {
      const res = args.sourceType === "github" ? installSkillsFromGitHub({
        input: args.input,
        skillFilter: args.skillFilter,
        packName: args.packName,
        packageAsPlugin: args.packageAsPlugin !== false,
        enableGlobal: Boolean(args.enableGlobal),
        vaultDir: settings.vaultDir
      }) : installSkillsFromLocal({
        localPath: args.input,
        sourceLabel: args.sourceLabel,
        packTitle: args.packName,
        vaultDir: settings.vaultDir
      });
      if (args.enableInWorkspace && args.workspacePath && res.installed.length > 0) {
        const wsCfg = readWorkspaceSkillsConfig(args.workspacePath, settings.vaultDir);
        const merged = Array.from(/* @__PURE__ */ new Set([...wsCfg.enabledSkills, ...res.installed]));
        writeWorkspaceSkillsConfig(args.workspacePath, merged, settings.vaultDir);
      }
      if (args.enableGlobal && res.installed.length > 0) {
        const glCfg = readGlobalSkillsConfig(settings.vaultDir);
        const merged = Array.from(/* @__PURE__ */ new Set([...glCfg.enabledSkills, ...res.installed]));
        writeGlobalSkillsConfig(merged, settings.vaultDir);
      }
      return {
        ...buildFullState(dataDir, args.workspacePath),
        installed: res.installed,
        installedPackId: res.packId,
        packagedPlugin: res.packagedPlugin || null
      };
    }
    case "app_rename_pack": {
      renamePack(settings.vaultDir, args.packId, args.title, args.description);
      return buildFullState(dataDir, args.workspacePath);
    }
    case "app_remove_skill": {
      removeSkillFromVault(args.skillName, settings.vaultDir, args.workspacePath);
      return buildFullState(dataDir, args.workspacePath);
    }
    case "app_remove_pack": {
      const res = removePackFromVault(args.packId, {
        uninstallPlugin: args.uninstallPlugin !== false,
        vaultDir: settings.vaultDir,
        workspacePath: args.workspacePath
      });
      return { ...buildFullState(dataDir, args.workspacePath), lastAction: res };
    }
    case "app_uninstall_extension": {
      const res = uninstallExtensionAndVaultSync(args.pluginName, {
        vaultDir: settings.vaultDir,
        workspacePath: args.workspacePath
      });
      return { ...buildFullState(dataDir, args.workspacePath), lastAction: res };
    }
    case "app_sync_snapshot": {
      const snap = createVaultSyncSnapshot(settings.vaultDir, args.outputDir || "");
      return { ...buildFullState(dataDir, args.workspacePath), syncSnapshot: snap };
    }
    case "app_sync_restore": {
      const report = restoreVaultSyncToMachine(args.vaultDir || settings.vaultDir, dataDir, {
        updateExisting: args.updateExisting !== false
      });
      return { ...buildFullState(dataDir, args.workspacePath), syncReport: report };
    }
    case "app_sync_git_config": {
      const cfg = setGlobalGitIdentity({
        userName: args.userName,
        userEmail: args.userEmail
      });
      return { ...buildFullState(dataDir, args.workspacePath), gitConfigResult: cfg };
    }
    case "app_sync_git_push": {
      const res = gitPushVaultBackup({
        vaultDir: settings.vaultDir,
        remoteUrl: args.remoteUrl,
        userName: args.userName,
        userEmail: args.userEmail
      });
      return { ...buildFullState(dataDir, args.workspacePath), syncPush: res };
    }
    case "app_sync_git_pull": {
      const res = gitPullVaultBackup({
        remoteUrl: args.remoteUrl,
        targetDir: args.targetDir || settings.vaultDir,
        dataDir,
        autoRestore: args.autoRestore !== false,
        updateExisting: args.updateExisting !== false,
        autoStash: Boolean(args.autoStash)
      });
      return { ...buildFullState(dataDir, args.workspacePath), syncReport: res.report, syncSelfCheck: res.selfCheck };
    }
    case "app_sync_self_check": {
      const selfCheck = runVaultSyncSelfCheck(args.vaultDir || settings.vaultDir, {
        mode: "manual",
        checkRemote: args.checkRemote !== false
      });
      return { ...buildFullState(dataDir, args.workspacePath), syncSelfCheck: selfCheck };
    }
    case "app_export_skill_zip": {
      return exportSkillPackageZip({
        packIds: args.packIds,
        skillNames: args.skillNames,
        targetPlatform: args.targetPlatform || "deepseek",
        outputDir: args.outputDir,
        vaultDir: settings.vaultDir
      });
    }
    case "app_pick_folder": {
      return pickFolderDialog(args.title || "\u8BF7\u9009\u62E9\u6587\u4EF6\u5939", args.initialDir || settings.vaultDir);
    }
    case "app_reveal_path": {
      return revealPathInExplorer(args.targetPath);
    }
    case "app_import_existing": {
      const allInstalled = [];
      for (const item of args.items || []) {
        const r = installSkillsFromLocal({
          localPath: item.path,
          sourceLabel: item.source,
          vaultDir: settings.vaultDir
        });
        allInstalled.push(...r.installed);
      }
      return { ...buildFullState(dataDir, args.workspacePath), installed: allInstalled };
    }
    case "app_manage_workspace": {
      const norm = normalizeFsPath(args.workspacePath);
      if (args.action === "add") {
        if (!fs2.existsSync(norm)) throw new Error(`\u76EE\u5F55\u4E0D\u5B58\u5728: ${norm}`);
        recordWorkspace(dataDir, norm);
        return buildFullState(dataDir, norm);
      }
      removeWorkspaceRecord(dataDir, norm);
      return buildFullState(dataDir, "");
    }
    case "app_manage_preset": {
      const registry = loadVaultRegistry(settings.vaultDir);
      if (args.action === "save") {
        const presetId = args.id || `preset-${Date.now()}`;
        const presetName = (args.name || "\u672A\u547D\u540D\u9884\u8BBE").trim();
        const next = (registry.presets || []).filter((p) => p.id !== presetId);
        next.push({ id: presetId, name: presetName, skills: args.skills || [] });
        registry.presets = next;
      } else if (args.action === "delete" && args.id) {
        registry.presets = (registry.presets || []).filter((p) => p.id !== args.id);
      }
      saveVaultRegistry(settings.vaultDir, registry);
      return buildFullState(dataDir, args.workspacePath);
    }
    case "app_update_settings": {
      saveSettings(dataDir, { vaultDir: args.vaultDir });
      return buildFullState(dataDir, args.workspacePath);
    }
    case "app_export_cross_ai": {
      if (args.mode === "file") {
        return exportPromptToFile({
          skillNames: args.skillNames,
          targetPlatform: args.targetPlatform || "deepseek",
          outputDir: args.outputDir,
          vaultDir: settings.vaultDir
        });
      }
      if (args.mode === "ide") {
        return syncToExternalIde({
          workspacePath: args.workspacePath,
          skillNames: args.skillNames,
          targetIde: args.targetIde || "cursor",
          vaultDir: settings.vaultDir
        });
      }
      return buildCrossAiPrompt({
        skillNames: args.skillNames,
        targetPlatform: args.targetPlatform || "deepseek",
        vaultDir: settings.vaultDir
      });
    }
    case "app_check_self_update": {
      return checkPluginSelfUpdate({ force: Boolean(args.force) });
    }
    case "app_run_self_update": {
      const res = runPluginSelfUpdate();
      return { ...buildFullState(dataDir, args.workspacePath), selfUpdateResult: res };
    }
    case "app_check_upstream_updates": {
      return checkUpstreamSkillUpdates({
        vaultDir: settings.vaultDir,
        dataDir,
        packId: args.packId || "",
        extDirName: args.extDirName || "",
        force: Boolean(args.force),
        includeOfficial: Boolean(args.includeOfficial)
      });
    }
    case "app_update_pack_upstream": {
      const res = await updatePackFromUpstream({
        vaultDir: settings.vaultDir,
        dataDir,
        packId: args.packId,
        sourceKey: args.sourceKey || "",
        includeNewSkills: args.includeNewSkills !== false
      });
      return { ...buildFullState(dataDir, args.workspacePath), upstreamUpdateReport: res };
    }
    case "app_update_extension_upstream": {
      const res = await updateExtensionFromUpstream({
        vaultDir: settings.vaultDir,
        dataDir,
        extDirName: args.extDirName
      });
      return { ...buildFullState(dataDir, args.workspacePath), extensionUpdateReport: res };
    }
    case "app_update_all_upstream": {
      const res = await updateAllUpstreamSkills({
        vaultDir: settings.vaultDir,
        dataDir,
        includeUntracked: Boolean(args.includeUntracked)
      });
      return { ...buildFullState(dataDir, args.workspacePath), upstreamBatchReport: res };
    }
    case "app_split_mixed_pack": {
      const res = splitMixedPack({
        vaultDir: settings.vaultDir,
        packId: args.packId
      });
      return { ...buildFullState(dataDir, args.workspacePath), splitPackResult: res };
    }
    default:
      throw new Error(`\u672A\u77E5\u64CD\u4F5C: ${action}`);
  }
}

// C:/Users/ADMIN/.gemini/config/plugins/skill-vault/src/web-server.mjs
var __dirname = path2.dirname(fileURLToPath2(import.meta.url));
var DATA_DIR = resolveDataDir();
function parsePort() {
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--port=")) {
      const n = Number(arg.slice("--port=".length));
      if (n > 0 && n < 65536) return n;
    }
  }
  return Number(process.env.SKILL_VAULT_PORT) || 4173;
}
var noOpen = process.argv.includes("--no-open");
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 5 * 1024 * 1024) {
        reject(new Error("\u8BF7\u6C42\u4F53\u8FC7\u5927"));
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
  }
}
var server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    try {
      const html = fs3.readFileSync(path2.resolve(__dirname, "app.html"), "utf8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
    } catch (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("\u672A\u627E\u5230 dist/app.html\uFF0C\u8BF7\u5148\u8FD0\u884C npm run build");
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
      res.end(JSON.stringify({ ok: false, error: err?.message || "\u6267\u884C\u5931\u8D25" }));
    }
    return;
  }
  if (req.method === "GET" && url.pathname === "/api/download") {
    const fileName = path2.basename(url.searchParams.get("file") || "");
    const settings = loadSettings(DATA_DIR);
    const full = path2.join(settings.vaultDir, "_exports", fileName);
    if (!fileName.endsWith(".zip") || !fs3.existsSync(full)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("\u6587\u4EF6\u4E0D\u5B58\u5728");
      return;
    }
    res.writeHead(200, {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`
    });
    fs3.createReadStream(full).pipe(res);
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
var port = parsePort();
server.listen(port, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${port}`;
  console.log(`
  [Skill \u4ED3\u5E93 \xB7 \u72EC\u7ACB\u4E2D\u6587\u7BA1\u7406\u9762\u677F\u5DF2\u542F\u52A8]`);
  console.log(`  \u8BBF\u95EE\u5730\u5740: ${url}`);
  console.log(`  \u652F\u6301 Antigravity / DeepSeek / \u8C46\u5305 / Cursor / Claude Code`);
  console.log(`  \u6309 Ctrl+C \u53EF\u5173\u95ED\u670D\u52A1
`);
  openBrowser(url);
});
