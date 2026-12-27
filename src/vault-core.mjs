import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export const VAULT_LINK_DIR_NAME = "skill-vault-link";
export const VAULT_LINK_TILDE_PATH = `~/.gemini/${VAULT_LINK_DIR_NAME}`;

const SKIP_DIRS = new Set([".git", "node_modules", "__pycache__", ".venv", ".next", ".turbo"]);

// 内置常见插件/套件的中文友好映射（也会自动读取本地 plugin.json 补全）
const BUILTIN_PACK_META = {
  "cine-studio": {
    title: "Cine Studio AI 影视导演全套",
    description: "AI 短剧与漫剧导演全流程套件：剧本规划、前期资产、分镜、表演打戏、提示词与参考速查。",
    category: "创作与影视",
  },
  "antigravity-flow": {
    title: "Google Flow 视频生成套件",
    description: "通过内置浏览器操作 Google Flow 进行镜头规划、素材准备与视频生成。",
    category: "创作与影视",
  },
  "video-shotcraft": {
    title: "VibeCoding 创意动画镜头库",
    description: "基于 Remotion 的 201 种视觉风格与 124 种镜头运动模板库。",
    category: "创作与影视",
  },
  multiplane: {
    title: "Multiplane HTML 视频渲染器",
    description: "将 HTML 动画镜头无头渲染为确定帧率 MP4 视频。",
    category: "创作与影视",
  },
  earshot: {
    title: "Earshot 音效生成与听觉分析",
    description: "用文字生成拟音/环境/影视/UI 音效，并对音频进行听测分析。",
    category: "音频与音效",
  },
  cloudflare: {
    title: "Cloudflare 云开发全套技能",
    description: "Cloudflare Workers、Durable Objects、Wrangler、Next.js 部署与性能调优全套开发规范。",
    category: "开发与部署",
  },
  "chrome-devtools-plugin": {
    title: "Chrome DevTools 网页调试套件",
    description: "浏览器自动化、LCP 性能优化、内存泄漏排查、Cookie 与无障碍调试。",
    category: "开发与部署",
  },
  "agy-fast": {
    title: "AGY-Fast 批量工具加速",
    description: "通过批量搜索、多处原子编辑与并行校验减少 Antigravity 延迟与工具轮次。",
    category: "效率与优化",
  },
  "chuanban-antigravity-themes": {
    title: "传板 Antigravity 主题合集",
    description: "8 套暖纸杂志感与低饱和植物色系主题皮肤。",
    category: "界面主题",
  },
  "chuanban-token-analytics": {
    title: "Token 消耗离线分析面板",
    description: "本地 SQLite 离线读取与可视化分析 Token 使用趋势。",
    category: "效率与优化",
  },
  "google-gemini/demolab": {
    title: "Google Gemini DemoLab 官方套件",
    description: "谷歌 Gemini 团队开源的深度研究（deep-research）与高质感前端设计（gemini-frontend-design）技能。",
    category: "官方套件",
  },
  "google-gemini/gemini-skills": {
    title: "Google Gemini API 官方开发套件",
    description: "谷歌官方 Gemini SDK、Live API、Omni 多模态与 CLI 开发规范。",
    category: "官方套件",
  },
  "global-loose": {
    title: "本地自定义技能",
    description: "本机自定义与学习沉淀的本地 Skill。",
    category: "独立技能",
  },
  manual: {
    title: "手动放入的独立技能",
    description: "直接存放在统一仓库根目录下的独立 Skill。",
    category: "独立技能",
  },
  "local-import": {
    title: "本地导入技能包",
    description: "从本地文件夹导入到统一仓库的 Skill。",
    category: "独立技能",
  },
};

export function getHomeGeminiDir() {
  if (process.env.SKILL_VAULT_GEMINI_DIR && process.env.SKILL_VAULT_GEMINI_DIR.trim()) {
    return path.resolve(process.env.SKILL_VAULT_GEMINI_DIR.trim());
  }
  return path.join(os.homedir(), ".gemini");
}

export function getDefaultVaultDir() {
  return path.join(getHomeGeminiDir(), "skill-vault");
}

export function getVaultLinkFsPath() {
  return path.join(getHomeGeminiDir(), VAULT_LINK_DIR_NAME);
}

export function resolveDataDir(cliDataDir) {
  const dir = cliDataDir || process.env.PLUGIN_DATA || path.join(getHomeGeminiDir(), "skill-vault-data");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function normalizeFsPath(p) {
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
    // fallback
  }
  return fallback;
}

export function loadSettings(dataDir) {
  const file = path.join(dataDir, "settings.json");
  const fallbackFile = path.join(getHomeGeminiDir(), "skill-vault-data", "settings.json");
  let parsed = readJsonSafe(file, null);
  if (!parsed && file !== fallbackFile) {
    parsed = readJsonSafe(fallbackFile, null);
  }
  const vaultDir =
    parsed && typeof parsed.vaultDir === "string" && parsed.vaultDir.trim()
      ? normalizeFsPath(parsed.vaultDir)
      : detectExistingVaultDir();
  return {
    ...(parsed || {}),
    vaultDir,
  };
}

function detectExistingVaultDir() {
  // 如果本机已存在 skill-vault-link 联接，自动优先复用其目标路径
  const linkPath = getVaultLinkFsPath();
  try {
    if (fs.existsSync(linkPath)) {
      return fs.realpathSync(linkPath);
    }
  } catch {
    // ignore
  }
  return getDefaultVaultDir();
}

export function saveSettings(dataDir, nextSettings) {
  fs.mkdirSync(dataDir, { recursive: true });
  const current = loadSettings(dataDir);
  const merged = {
    ...current,
    ...nextSettings,
    vaultDir: normalizeFsPath(nextSettings.vaultDir || current.vaultDir || getDefaultVaultDir()),
  };
  fs.mkdirSync(merged.vaultDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, "settings.json"), JSON.stringify(merged, null, 2), "utf8");

  // 同步写入通用兜底位置，确保 MCP 模式与独立 Web 模式读到同一个仓库路径
  const sharedDir = path.join(getHomeGeminiDir(), "skill-vault-data");
  if (!samePath(sharedDir, dataDir)) {
    fs.mkdirSync(sharedDir, { recursive: true });
    fs.writeFileSync(path.join(sharedDir, "settings.json"), JSON.stringify(merged, null, 2), "utf8");
  }

  ensureVaultLink(merged.vaultDir);
  return merged;
}

export function ensureVaultLink(vaultDir) {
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
        // broken link
      }
      if (process.platform === "win32") {
        execFileSync("cmd.exe", ["/c", "rmdir", linkPath], { stdio: "ignore" });
      } else {
        fs.rmSync(linkPath, { recursive: true, force: true });
      }
    }
  } catch {
    // not exist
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
  // 优先共用 skill-vault-data/workspaces.json，让 Hook、MCP 和独立 Web 共享历史工作区
  const sharedDir = path.join(getHomeGeminiDir(), "skill-vault-data");
  fs.mkdirSync(sharedDir, { recursive: true });
  return path.join(sharedDir, "workspaces.json");
}

export function loadWorkspaces(dataDir) {
  const file = getWorkspacesFile(dataDir);
  const parsed = readJsonSafe(file, { workspaces: [] });
  if (Array.isArray(parsed?.workspaces)) {
    return parsed.workspaces.filter((w) => w && typeof w.path === "string" && fs.existsSync(w.path));
  }
  return [];
}

export function saveWorkspaces(dataDir, workspaces) {
  const file = getWorkspacesFile(dataDir);
  fs.writeFileSync(file, JSON.stringify({ workspaces }, null, 2), "utf8");
}

export function recordWorkspace(dataDir, wsPath) {
  if (!wsPath) return loadWorkspaces(dataDir);
  const norm = normalizeFsPath(wsPath);
  if (!fs.existsSync(norm)) return loadWorkspaces(dataDir);

  const list = loadWorkspaces(dataDir).filter((w) => !samePath(w.path, norm));
  const entry = {
    path: norm,
    name: path.basename(norm) || norm,
    lastOpenedAt: new Date().toISOString(),
  };
  const next = [entry, ...list].slice(0, 30);
  saveWorkspaces(dataDir, next);
  return next;
}

export function removeWorkspaceRecord(dataDir, wsPath) {
  const norm = normalizeFsPath(wsPath);
  const next = loadWorkspaces(dataDir).filter((w) => !samePath(w.path, norm));
  saveWorkspaces(dataDir, next);
  return next;
}

export function loadVaultRegistry(vaultDir) {
  const file = path.join(vaultDir, ".vault-registry.json");
  const parsed = readJsonSafe(file, null);
  return {
    version: 2,
    skills: parsed?.skills && typeof parsed.skills === "object" ? parsed.skills : {},
    packAliases: parsed?.packAliases && typeof parsed.packAliases === "object" ? parsed.packAliases : {},
    presets: Array.isArray(parsed?.presets) ? parsed.presets : [],
    extensionUpstream:
      parsed?.extensionUpstream && typeof parsed.extensionUpstream === "object"
        ? parsed.extensionUpstream
        : {},
  };
}

export function saveVaultRegistry(vaultDir, registry) {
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
      // ignore
    }
  }
}

export function estimateTokens(text) {
  if (!text) return 0;
  let cjk = 0;
  let other = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (
      (code >= 0x4e00 && code <= 0x9fff) ||
      (code >= 0x3000 && code <= 0x303f) ||
      (code >= 0xff00 && code <= 0xffef)
    ) {
      cjk++;
    } else {
      other++;
    }
  }
  return Math.max(1, Math.round(cjk * 1.3 + other / 4));
}

export function parseSkillFrontmatter(mdText, fallbackName) {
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
      const joined =
        blockMode === "folded"
          ? blockLines.map((l) => l.trim()).join(" ").trim()
          : blockLines.join("\n").trim();
      if (currentKey === "name" && joined) result.name = joined;
      if (currentKey === "description") result.description = joined;
      if (currentKey === "version" && joined) result.version = joined.replace(/^["']|["']$/g, "");
    }
    currentKey = null;
    blockMode = null;
    blockLines = [];
  };

  for (const line of lines) {
    if (inMetadata && (line.startsWith("  ") || line.startsWith("\t"))) {
      const subKv = line.trim().match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
      if (subKv && subKv[1].toLowerCase() === "version" && !result.version) {
        const v = subKv[2].trim().replace(/^["']|["']$/g, "");
        if (v) result.version = v;
      }
      continue;
    }
    if (currentKey && (line.startsWith("  ") || line.startsWith("\t") || line.trim() === "")) {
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

export function findAgyCliPath() {
  const candidates =
    process.platform === "win32"
      ? [
          path.join(getHomeGeminiDir(), "bin", "agy.exe"),
          path.join(getHomeGeminiDir(), "bin", "agy.cmd"),
          "agy.exe",
          "agy",
        ]
      : [path.join(getHomeGeminiDir(), "bin", "agy"), "/usr/local/bin/agy", "agy"];

  for (const c of candidates) {
    if (path.isAbsolute(c)) {
      if (fs.existsSync(c)) return c;
    } else {
      try {
        execFileSync(c, ["--version"], { stdio: "ignore", timeout: 3000 });
        return c;
      } catch {
        // continue
      }
    }
  }
  return "";
}

export function toggleInstalledExtension(pluginName, enabled) {
  const safe = String(pluginName || "").trim();
  if (!safe || safe === "skill-vault" || safe.includes("/") || safe.includes("\\") || safe.includes("..")) {
    throw new Error("不允许切换此扩展状态");
  }
  const agyBin = findAgyCliPath();
  if (!agyBin) {
    throw new Error("未找到 Antigravity 官方 CLI（agy），请在 Antigravity「技能与自定义 → 已安装」页手动切换");
  }
  const subCmd = enabled ? "enable" : "disable";
  execFileSync(agyBin, ["plugin", subCmd, safe], { stdio: "pipe", timeout: 15000 });
  return { name: safe, enabled: Boolean(enabled) };
}

function normalizeGithubUrl(raw) {
  if (!raw) return "";
  let val = typeof raw === "object" && raw !== null ? raw.url || "" : String(raw);
  val = val.trim();
  if (!val) return "";
  // git@github.com:owner/repo.git -> https://github.com/owner/repo
  const ssh = val.match(/^git@github\.com:([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?$/i);
  if (ssh) return `https://github.com/${ssh[1]}`;
  // owner/repo shorthand
  const short = val.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?$/);
  if (short) return `https://github.com/${short[1]}/${short[2]}`;
  // git+https://github.com/...
  val = val.replace(/^git\+/i, "");
  if (/^https?:\/\/github\.com\//i.test(val)) {
    return val.replace(/\.git$/i, "").replace(/#.*$/, "");
  }
  return "";
}

function extractPluginGithubUrl(pluginDir, manifest) {
  const fromManifest =
    normalizeGithubUrl(manifest?.repository) || normalizeGithubUrl(manifest?.homepage);
  if (fromManifest) return fromManifest;

  const pkg = readJsonSafe(path.join(pluginDir, "package.json"), null);
  const fromPkg = normalizeGithubUrl(pkg?.repository) || normalizeGithubUrl(pkg?.homepage);
  if (fromPkg) return fromPkg;

  const receipt = readJsonSafe(path.join(pluginDir, ".agy-market-receipt.json"), null);
  const fromReceipt =
    normalizeGithubUrl(receipt?.repositoryUrl) ||
    normalizeGithubUrl(receipt?.githubSource?.inputUrl);
  if (fromReceipt) return fromReceipt;

  const gitCfg = path.join(pluginDir, ".git", "config");
  if (fs.existsSync(gitCfg)) {
    try {
      const m = fs.readFileSync(gitCfg, "utf8").match(/url\s*=\s*(.+)/);
      const fromGit = normalizeGithubUrl(m?.[1]);
      if (fromGit) return fromGit;
    } catch {
      // ignore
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
        timeout: 4000,
      }).trim();
      if (/^[0-9a-f]{40}$/i.test(out)) return out;
    } catch {
      // ignore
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
    lastUpdatedAt: regEntry?.updatedAt || "",
  };
}

export function scanInstalledExtensions(vaultSkillSet = new Set(), vaultDir = "") {
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  const agyBin = findAgyCliPath();
  const registry = vaultDir ? loadVaultRegistry(normalizeFsPath(vaultDir)) : null;
  const backupRepoKey = getVaultBackupRepoKey(vaultDir);

  // 优先通过官方 agy plugin list --json 获取 100% 准确的启停状态与能力信息
  const cliInfoMap = new Map();
  if (agyBin) {
    try {
      const out = execFileSync(agyBin, ["plugin", "list", "--json"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 8000,
      });
      const arr = JSON.parse(out);
      if (Array.isArray(arr)) {
        for (const item of arr) {
          if (item?.name) cliInfoMap.set(item.name, item);
          if (item?.path) cliInfoMap.set(path.basename(item.path), item);
        }
      }
    } catch {
      // fallback to filesystem scan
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

    const hasMcp =
      (Array.isArray(cliInfo?.mcpServers) && cliInfo.mcpServers.length > 0) ||
      fs.existsSync(path.join(fullDir, "mcp_config.json"));
    const hasHooks =
      (Array.isArray(cliInfo?.hooks) && cliInfo.hooks.length > 0) ||
      fs.existsSync(path.join(fullDir, "hooks.json"));
    const hasRules =
      (Array.isArray(cliInfo?.rules) && cliInfo.rules.length > 0) ||
      fs.existsSync(path.join(fullDir, "rules"));
    const hasSidecars =
      fs.existsSync(path.join(fullDir, "sidecars")) || fs.existsSync(path.join(fullDir, "sidecars.json"));

    let enabled = manifest.disabled ? false : true;
    if (typeof cliInfo?.enabled === "boolean") {
      enabled = cliInfo.enabled;
    } else if (pluginStates[dirName] && typeof pluginStates[dirName].enabled === "boolean") {
      enabled = pluginStates[dirName].enabled;
    }

    let kind = "技能套件";
    if (dirName.includes("theme")) kind = "界面主题";
    else if (hasSidecars && skillNames.length === 0) kind = "侧边栏面板";
    else if ((hasMcp || hasRules || hasHooks) && skillNames.length === 0) kind = "效率与工具";
    else if (hasMcp && skillNames.length > 0) kind = "技能 + MCP 扩展";

    // 是否已全部收编进统一仓库（且无独立主题/侧边栏/MCP）
    const allSkillsInVault =
      skillNames.length > 0 && skillNames.every((s) => vaultSkillSet.has(s));
    const isPureSkillRedundant =
      allSkillsInVault && !hasMcp && !hasSidecars && !dirName.includes("theme") && dirName !== "skill-vault";

    const marketplaceSource = String(cliInfo?.source || "");
    const isOfficial =
      marketplaceSource.startsWith("antigravity-plugins-") ||
      dirName === "chrome-devtools-plugin" ||
      dirName === "cloudflare";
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
      pluginPath: fullDir,
    };
    const upstreamSource = collectExtensionUpstreamSource(extBase, registry, backupRepoKey);

    extensions.push({
      ...extBase,
      upstreamSource,
    });
  }

  extensions.sort((a, b) => Number(b.enabled) - Number(a.enabled) || a.title.localeCompare(b.title, "zh-CN"));
  return extensions;
}

// 已知强依赖 Antigravity 内置浏览器 / 本地专属 MCP 运行时的套装（禁止跨 AI 导出）
const ANTIGRAVITY_ONLY_SOURCES = {
  "antigravity-flow": "依赖 Antigravity 内置浏览器自动化操作 Google Flow",
  earshot: "依赖本地 Earshot MCP 服务器生成与分析音频",
  "chrome-devtools-plugin": "依赖本地 Chrome DevTools MCP 控制浏览器调试",
  "skill-vault": "Skill 仓库自身管理插件",
  "agy-fast": "Antigravity 专属批量工具加速扩展",
  "chuanban-antigravity-themes": "Antigravity 专属界面主题插件",
  "chuanban-token-analytics": "Antigravity 专属本地 Token 分析侧边栏",
};

export function checkCrossAiCompatibility(dirName, source, mdText) {
  if (ANTIGRAVITY_ONLY_SOURCES[source]) {
    return { exportable: false, reason: ANTIGRAVITY_ONLY_SOURCES[source] };
  }
  const text = String(mdText || "");
  if (/customization:\/\/|sidecar:\/\//i.test(text)) {
    return { exportable: false, reason: "依赖 Antigravity 专属界面协议（customization:// / sidecar://）" };
  }
  if (/browser_subagent|browser_sandbox|invoke_subagent/i.test(text)) {
    return { exportable: false, reason: "依赖 Antigravity 内置子代理或浏览器沙箱" };
  }
  if (/mcp_[a-z0-9_-]+|call_mcp_tool/i.test(text)) {
    return { exportable: false, reason: "依赖本地专属 MCP 工具调用" };
  }
  return { exportable: true, reason: "" };
}

export function scanVaultSkills(vaultDir) {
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
      // ignore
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
      exportBlockReason: compat.reason,
    });
  }

  items.sort((a, b) => a.dirName.localeCompare(b.dirName));
  return items;
}

export function buildPacks(skills, enabledWorkspaceSkills, enabledGlobalSkills, vaultDir, installedExtensions) {
  const wsSet = new Set(enabledWorkspaceSkills || []);
  const glSet = new Set(enabledGlobalSkills || []);
  const registry = loadVaultRegistry(vaultDir);
  const aliases = registry.packAliases || {};
  const extMap = new Map((installedExtensions || []).map((e) => [e.dirName, e]));

  const groupMap = new Map();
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
    const description =
      alias.description ||
      builtin.description ||
      ext?.description ||
      (packSkills.length === 1 ? packSkills[0].description : `包含 ${packSkills.length} 个 Skill 的技能套件`);

    const originalTitle = ext?.name || ext?.title || sourceId;
    const originalDisplayTitle = ext?.title || builtin.title || sourceId;
    const originalDescription =
      ext?.rawDescription ||
      ext?.description ||
      builtin.description ||
      (packSkills.length === 1 ? packSkills[0].description : "");
    const isRenamed = Boolean(alias.title && alias.title.trim() && alias.title.trim() !== originalDisplayTitle);

    const totalEstTokens = packSkills.reduce((sum, s) => sum + s.estTokens, 0);
    const wsEnabledCount = packSkills.filter((s) => wsSet.has(s.dirName)).length;
    const globalEnabledCount = packSkills.filter((s) => glSet.has(s.dirName)).length;

    const wsState =
      wsEnabledCount === 0 ? "none" : wsEnabledCount === packSkills.length ? "all" : "partial";
    const globalState =
      globalEnabledCount === 0 ? "none" : globalEnabledCount === packSkills.length ? "all" : "partial";

    const exportableSkills = packSkills.filter((s) => s.exportable);
    const exportableCount = exportableSkills.length;
    const blockedSkill = packSkills.find((s) => !s.exportable);
    const exportBlockReason =
      ANTIGRAVITY_ONLY_SOURCES[sourceId] || blockedSkill?.exportBlockReason || "";

    const isOfficial = Boolean(
      ext?.isOfficial ||
        /^google(-gemini|-deepmind|-antigravity)?\//i.test(sourceId)
    );

    const backupRepoKey = getVaultBackupRepoKey(vaultDir);
    const upstreamSources = collectPackUpstreamSources(sourceId, packSkills, ext, backupRepoKey);
    const distinctRepos = new Set(upstreamSources.map((u) => u.repoKey));
    const isMixedGithubPack = distinctRepos.size > 1;
    const skillOriginGithub = packSkills.map((s) => normalizeGithubUrl(s.originUrl)).find(Boolean) || "";
    const githubUrl =
      upstreamSources[0]?.displayUrl || ext?.githubUrl || skillOriginGithub || normalizeGithubUrl(sourceId) || "";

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
    const primaryCommitShort =
      upstreamSources.length === 1 && upstreamSources[0].localCommitShort
        ? upstreamSources[0].localCommitShort
        : "";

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
      skills: packSkills,
    });
  }

  // 多 Skill 套件排前面，已启用的靠前，方便一眼管理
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
  if (
    trimmed === VAULT_LINK_TILDE_PATH ||
    trimmed.replace(/\\/g, "/").toLowerCase().endsWith(`/.gemini/${VAULT_LINK_DIR_NAME}`)
  ) {
    return true;
  }
  try {
    const normEntry = normalizeFsPath(trimmed);
    if (samePath(normEntry, getVaultLinkFsPath()) || samePath(normEntry, vaultDir)) {
      return true;
    }
  } catch {
    // ignore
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
    const enabled = new Set();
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
      configPath,
    };
  } catch {
    return { exists: true, enabledSkills: [], otherEntriesCount: 0, configPath, parseError: true };
  }
}

function writeSkillsJsonAt(configPath, selectedSkills, vaultDir) {
  ensureVaultLink(vaultDir);

  const uniqueSkills = Array.from(
    new Set(
      (selectedSkills || [])
        .map((s) => String(s || "").trim())
        .filter((s) => s && !s.includes("/") && !s.includes("\\") && !s.includes(".."))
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
      include_only: uniqueSkills,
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

export function readWorkspaceSkillsConfig(workspacePath, vaultDir) {
  if (!workspacePath) {
    return { exists: false, enabledSkills: [], otherEntriesCount: 0, configPath: "" };
  }
  const configPath = path.join(normalizeFsPath(workspacePath), ".agents", "skills.json");
  return readSkillsJsonAt(configPath, vaultDir);
}

export function writeWorkspaceSkillsConfig(workspacePath, selectedSkills, vaultDir) {
  const wsNorm = normalizeFsPath(workspacePath);
  if (!fs.existsSync(wsNorm)) {
    throw new Error(`工作区目录不存在: ${wsNorm}`);
  }
  const configPath = path.join(wsNorm, ".agents", "skills.json");
  return writeSkillsJsonAt(configPath, selectedSkills, vaultDir);
}

// 全局常驻 Skill 配置：~/.gemini/config/skills.json（Antigravity 官方原生支持）
export function getGlobalSkillsJsonPath() {
  return path.join(getHomeGeminiDir(), "config", "skills.json");
}

export function readGlobalSkillsConfig(vaultDir) {
  return readSkillsJsonAt(getGlobalSkillsJsonPath(), vaultDir);
}

export function writeGlobalSkillsConfig(selectedSkills, vaultDir) {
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
    const repoSlug = `${ssh[1]}/${ssh[2]}`;
    return {
      repoUrl: `https://github.com/${repoSlug}.git`,
      displayUrl: `https://github.com/${repoSlug}`,
      repoSlug,
      repoKey: repoSlug.toLowerCase(),
      branch: "",
      subpath: "",
    };
  }

  raw = raw.replace(/^git\+/i, "");
  const shorthand = raw.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?$/);
  if (shorthand) {
    const repoSlug = `${shorthand[1]}/${shorthand[2]}`;
    return {
      repoUrl: `https://github.com/${repoSlug}.git`,
      displayUrl: `https://github.com/${repoSlug}`,
      repoSlug,
      repoKey: repoSlug.toLowerCase(),
      branch: "",
      subpath: "",
    };
  }

  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("请输入有效的 GitHub 地址（如 google-gemini/demolab 或完整 https://github.com/... 链接）");
  }
  if (!/github\.com$/i.test(url.hostname)) {
    throw new Error("目前仅支持 GitHub 仓库链接或 owner/repo 简写");
  }

  const parts = url.pathname.replace(/^\/+|\/+$/g, "").split("/");
  if (parts.length < 2) throw new Error("GitHub 地址缺少 owner/repo 路径");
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
    subpath,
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

const GENERIC_REPO_NAMES = new Set([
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
  "extensions",
]);

function deriveGithubPluginDirName(repoSlug, repoPluginMeta, registry) {
  const repoKey = String(repoSlug || "").toLowerCase();
  const repoShortName = String(repoSlug || "").split("/")[1] || repoSlug;
  const slugCandidate = sanitizePluginDirName(repoSlug);

  // 1. 如果仓库已有某个套装且其下所有 Skill 都来自同一个 repoSlug（非混包），优先沿用旧套装名避免重复建包
  if (registry?.skills && typeof registry.skills === "object") {
    const bySource = new Map();
    for (const info of Object.values(registry.skills)) {
      if (!info || info.installType !== "github" || !info.source) continue;
      const parsed = tryParseGitHubInput(info.repoSlug || info.originUrl);
      if (!parsed) continue;
      const set = bySource.get(info.source) || new Set();
      set.add(parsed.repoKey);
      bySource.set(info.source, set);
    }
    for (const [sourceId, keys] of bySource.entries()) {
      if (keys.size === 1 && keys.has(repoKey)) {
        return sanitizePluginDirName(sourceId);
      }
    }
  }

  // 2. 避免通用短名（如 anthropics/skills 与 remotion-dev/skills 都叫 skills）撞车
  const rawCandidate = sanitizePluginDirName(repoPluginMeta?.name || repoShortName || repoSlug);
  if (GENERIC_REPO_NAMES.has(rawCandidate)) {
    return slugCandidate;
  }

  // 3. 若同名插件目录已存在且指向不同 GitHub 仓库，同样自动加上 owner 前缀隔离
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
  const srcNames = new Set();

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

  // 清理目标目录中已被上游移除的旧文件（若个别句柄被系统暂时占用则跳过，不影响核心文件更新）
  try {
    for (const existing of fs.readdirSync(destDir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(existing.name)) continue;
      if (!srcNames.has(existing.name.toLowerCase())) {
        try {
          fs.rmSync(path.join(destDir, existing.name), { recursive: true, force: true });
        } catch {
          // ignore locked stale file
        }
      }
    }
  } catch {
    // ignore
  }
}

function replaceSkillDirAtomically(srcDir, destDir, stagingParentDir) {
  const srcSkillMd = path.join(srcDir, "SKILL.md");
  if (!fs.existsSync(srcSkillMd) || fs.statSync(srcSkillMd).size === 0) {
    throw new Error(`源目录缺少有效 SKILL.md，已拒绝覆盖：${path.basename(destDir)}`);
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
      throw new Error(`暂存校验失败（SKILL.md 为空），已中止更新：${path.basename(destDir)}`);
    }

    if (fs.existsSync(destDir)) {
      try {
        fs.renameSync(destDir, backupDir);
        movedOldToBackup = true;
      } catch (renameErr) {
        const code = String(renameErr?.code || "");
        if (code === "EPERM" || code === "EBUSY" || code === "EACCES") {
          // Windows 下 Antigravity / 杀软监听插件目录时会锁住目录重命名，自动降级为校验后的安全原地覆盖同步
          mirrorDirInPlace(stagedDir, destDir);
          const finalSkillMd = path.join(destDir, "SKILL.md");
          if (!fs.existsSync(finalSkillMd) || fs.statSync(finalSkillMd).size === 0) {
            throw new Error(`原地同步校验失败（SKILL.md 异常）：${path.basename(destDir)}`);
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
        // rollback best effort
      }
    }
    throw err;
  } finally {
    try {
      fs.rmSync(stageRoot, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup failure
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
  const byKey = new Map();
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
    // 严格排除用户自己的 Skill 仓库 GitHub 备份地址：个人备份库只用于备份/换机，不作为上游作者源拉取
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
        lastUpdatedAt: "",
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
    const allTrackedSame =
      nonEmptyCommits.length === g.skillNames.length && new Set(nonEmptyCommits).size === 1;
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
      lastUpdatedAt: g.lastUpdatedAt,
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
</svg>\n`;
}

function sanitizePluginDirName(raw) {
  return String(raw || "custom-pack")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "custom-pack";
}

export function packageMultiSkillsAsAntigravityPlugin({
  cloneDir,
  skillDirs,
  pluginDirName,
  displayName,
  description,
  repositoryUrl,
  enableGlobally = false,
}) {
  const safeName = sanitizePluginDirName(pluginDirName);
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  const targetPluginDir = path.join(pluginsRoot, safeName);
  fs.mkdirSync(path.join(targetPluginDir, "skills"), { recursive: true });
  fs.mkdirSync(path.join(targetPluginDir, "assets"), { recursive: true });

  // 复制全部子 skill
  for (const srcDir of skillDirs) {
    const sName = path.basename(srcDir);
    const dest = path.join(targetPluginDir, "skills", sName);
    if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
    copyDirFiltered(srcDir, dest);
  }

  // 如果原仓库自带 rules / mcp_config.json / hooks.json / assets，一并保留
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

  // 生成默认图标（若原插件没有图标）
  const logoRel = "assets/logo.svg";
  const logoDest = path.join(targetPluginDir, logoRel);
  if (!fs.existsSync(logoDest)) {
    fs.writeFileSync(logoDest, makeDefaultPluginLogoSvg(displayName || safeName), "utf8");
  }

  // 按官方 plugin 规范只写合法顶层字段
  const manifest = {
    name: safeName,
    displayName: displayName || safeName,
    version: "1.0.0",
    description:
      description || `打包自 ${repositoryUrl || safeName}，包含 ${skillDirs.length} 个 Skill。`,
    logo: logoRel,
    ...(repositoryUrl && /^https:\/\//i.test(repositoryUrl) ? { repository: repositoryUrl } : {}),
    ...(!enableGlobally ? { disabled: true } : {}),
  };
  fs.writeFileSync(path.join(targetPluginDir, "plugin.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

  return { pluginName: safeName, pluginDir: targetPluginDir, skillCount: skillDirs.length };
}

export function installSkillsFromGitHub({
  input,
  skillFilter,
  packName,
  packageAsPlugin = true,
  enableGlobal = false,
  vaultDir,
}) {
  const parsed = parseGitHubInput(input);
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-git-"));
  const cloneDir = path.join(tmpBase, "repo");

  try {
    const args = ["clone", "--depth", "1"];
    if (parsed.branch) args.push("--branch", parsed.branch);
    args.push(parsed.repoUrl, cloneDir);
    runGit(args, {
      actionLabel: "克隆 GitHub 仓库",
      timeout: 180000,
      nonInteractive: true,
      network: true,
    });

    let headCommit = "";
    try {
      headCommit = execFileSync("git", ["-C", cloneDir, "rev-parse", "HEAD"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 5000,
      }).trim();
    } catch {
      headCommit = "";
    }

    const searchRoot = parsed.subpath ? path.join(cloneDir, parsed.subpath) : cloneDir;
    if (!fs.existsSync(searchRoot)) {
      throw new Error(`仓库中未找到指定路径: ${parsed.subpath}`);
    }

    let skillDirs = findSkillDirsRecursive(searchRoot, 4);
    if (skillFilter && skillFilter.trim()) {
      const wanted = new Set(
        skillFilter
          .split(/[,\s]+/)
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      );
      skillDirs = skillDirs.filter((d) => wanted.has(path.basename(d).toLowerCase()));
    }

    if (skillDirs.length === 0) {
      throw new Error("未在该 GitHub 路径下找到包含 SKILL.md 的 Skill 目录");
    }

    const targetVault = normalizeFsPath(vaultDir);
    fs.mkdirSync(targetVault, { recursive: true });
    const registry = loadVaultRegistry(targetVault);
    const repoPluginMeta = readJsonSafe(path.join(cloneDir, "plugin.json"), null);

    // 多 Skill 仓库：按 Antigravity /plugin 规范自动完整打包成一个独立插件进入 Antigravity！
    // 使用带碰撞检测的插件名（如 anthropics-skills / remotion-dev-skills），避免不同仓库都叫 skills 时互相覆盖
    let packagedPlugin = null;
    const derivedPluginName = deriveGithubPluginDirName(parsed.repoSlug, repoPluginMeta, registry);
    let groupId = parsed.repoSlug;
    const existingAlias = registry.packAliases[derivedPluginName] || registry.packAliases[parsed.repoSlug] || {};
    const finalDisplayTitle =
      (packName && packName.trim()) ||
      existingAlias.title ||
      repoPluginMeta?.displayName ||
      repoPluginMeta?.name ||
      parsed.repoSlug;
    const finalDesc =
      existingAlias.description ||
      repoPluginMeta?.description ||
      `来自 GitHub（${parsed.repoSlug}）的多技能套装，共 ${skillDirs.length} 个 Skill。`;

    if (packageAsPlugin && skillDirs.length > 1) {
      packagedPlugin = packageMultiSkillsAsAntigravityPlugin({
        cloneDir,
        skillDirs,
        pluginDirName: derivedPluginName,
        displayName: finalDisplayTitle,
        description: finalDesc,
        repositoryUrl: `https://github.com/${parsed.repoSlug}`,
        enableGlobally: Boolean(enableGlobal),
      });
      groupId = packagedPlugin.pluginName;
    }

    registry.packAliases[groupId] = {
      ...(registry.packAliases[groupId] || {}),
      title: finalDisplayTitle,
      description: finalDesc,
    };

    const nowIso = new Date().toISOString();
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
        installType: "github",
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
      // ignore
    }
  }
}

export function installSkillsFromLocal({ localPath, sourceLabel, packTitle, vaultDir }) {
  const srcRoot = normalizeFsPath(localPath);
  if (!fs.existsSync(srcRoot)) throw new Error(`本地路径不存在: ${srcRoot}`);
  const skillDirs = findSkillDirsRecursive(srcRoot, 3);
  if (skillDirs.length === 0) {
    throw new Error(`在 ${srcRoot} 下未找到包含 SKILL.md 的 Skill 目录`);
  }

  const targetVault = normalizeFsPath(vaultDir);
  fs.mkdirSync(targetVault, { recursive: true });
  const registry = loadVaultRegistry(targetVault);
  const groupId = (sourceLabel || "").trim() || (skillDirs.length > 1 ? path.basename(srcRoot) : "local-import");
  if (packTitle && packTitle.trim()) {
    registry.packAliases[groupId] = {
      ...(registry.packAliases[groupId] || {}),
      title: packTitle.trim(),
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
      installedAt: new Date().toISOString(),
      installType: "local",
    };
    installed.push(dirName);
  }

  saveVaultRegistry(targetVault, registry);
  clearDeletedSkillsTombstone(targetVault, installed);
  ensureVaultLink(targetVault);
  return { installed, packId: groupId };
}

export function renamePack(vaultDir, packId, title, description) {
  const targetVault = normalizeFsPath(vaultDir);
  const registry = loadVaultRegistry(targetVault);
  registry.packAliases[packId] = {
    ...(registry.packAliases[packId] || {}),
    title: String(title || "").trim() || packId,
    ...(typeof description === "string" ? { description: description.trim() } : {}),
  };
  saveVaultRegistry(targetVault, registry);
}

export function removeSkillFromVault(skillName, vaultDir, workspacePath, options = {}) {
  const { removeStandalone = true } = options || {};
  const safeName = String(skillName || "").trim();
  if (!safeName || safeName.includes("/") || safeName.includes("\\") || safeName.includes("..")) {
    throw new Error("非法的 Skill 名称");
  }
  const targetVault = normalizeFsPath(vaultDir);
  const targetDir = path.join(targetVault, safeName);
  if (!samePath(path.dirname(targetDir), targetVault)) {
    throw new Error("拒绝越界删除路径");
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

export function scanImportableSources(vaultDir) {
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
          inVault: existingSet.has(e.name),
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
      const sourceTitle =
        BUILTIN_PACK_META[pEntry.name]?.title || manifest.displayName || manifest.name || pEntry.name;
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
            inVault: existingSet.has(sEntry.name),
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
      (skillNames || [])
        .map((x) => String(x || "").trim())
        .filter((x) => x && !x.includes("/") && !x.includes("\\") && !x.includes(".."))
    )
  );
  if (cleanNames.length === 0) return;
  const manifestPath = path.join(targetVault, ".vault-sync-manifest.json");
  const manifest = readJsonSafe(manifestPath, null);
  if (!manifest) return;
  const removeSet = new Set(cleanNames);
  manifest.deletedSkills = Array.from(new Set([...(manifest.deletedSkills || []), ...cleanNames])).sort();
  if (Array.isArray(manifest.looseSkills)) {
    manifest.looseSkills = manifest.looseSkills.filter((x) => !removeSet.has(typeof x === "string" ? x : x?.dirName));
  }
  if (Array.isArray(manifest.vaultSkills)) {
    manifest.vaultSkills = manifest.vaultSkills.filter((x) => !removeSet.has(typeof x === "string" ? x : x?.dirName));
  }
  if (Array.isArray(manifest.globalSkills)) {
    manifest.globalSkills = manifest.globalSkills.filter((s) => !removeSet.has(s));
  }
  manifest.updatedAt = new Date().toISOString();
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
  manifest.updatedAt = new Date().toISOString();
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
    manifest.deletedPlugins = Array.from(new Set([...(manifest.deletedPlugins || []), ...cleanIds])).sort();
    manifest.updatedAt = new Date().toISOString();
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  }
}

export function removePackFromVault(packId, { uninstallPlugin = true, vaultDir, workspacePath }) {
  const safeId = String(packId || "").trim();
  if (!safeId || safeId === "skill-vault") {
    throw new Error("不允许删除此套装");
  }

  const targetVault = normalizeFsPath(vaultDir);
  const allSkills = scanVaultSkills(targetVault);
  const toRemove = allSkills.filter((s) => (s.source || "manual") === safeId).map((s) => s.dirName);
  const removeSet = new Set(toRemove);

  // 1. 删除统一仓库里的全部 Skill 文件夹（及对应散装目录）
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

  // 2. 同步删除 Antigravity 扩展插件（始终彻底卸载匹配扩展）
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

  // 3. 同步删除换机备份镜像并写入墓碑清单，避免多设备同步时复活
  removeBackupAndRecordTombstone(targetVault, tombstoneIds);
  if (toRemove.length > 0) recordDeletedSkillsTombstone(targetVault, toRemove);

  return { packId: safeId, removedSkillsCount: toRemove.length, uninstalledPlugin };
}

export function uninstallInstalledExtension(pluginName, dirNameHint = "") {
  const safe = String(pluginName || "").trim();
  if (!safe || safe === "skill-vault" || safe.includes("/") || safe.includes("\\") || safe.includes("..")) {
    throw new Error("不允许卸载此扩展");
  }
  const agyBin = findAgyCliPath();
  let cliOk = false;
  if (agyBin) {
    try {
      execFileSync(agyBin, ["plugin", "uninstall", safe], { stdio: "pipe", timeout: 20000 });
      cliOk = true;
    } catch {
      cliOk = false;
    }
  }

  // 双重保障：确认 ~/.gemini/config/plugins/ 下对应目录已被彻底清理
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
    throw new Error(`未找到或无法卸载扩展 ${safe}`);
  }
  return { uninstalled: safe, method: cliOk ? "agy-cli" : "fs-remove" };
}

export function uninstallExtensionAndVaultSync(pluginName, { vaultDir, workspacePath }) {
  const targetVault = normalizeFsPath(vaultDir);
  const extList = scanInstalledExtensions();
  const matched = extList.find(
    (e) => e.cliName === pluginName || e.dirName === pluginName || e.name === pluginName
  );
  const dirName = matched?.dirName || pluginName;
  const cliName = matched?.cliName || pluginName;

  // 1. 卸载 Antigravity 扩展插件
  uninstallInstalledExtension(cliName, dirName);

  // 2. 同步删除统一仓库中该插件对应的全部 Skill（同时兼容按 source 与按原插件 skillNames 匹配）
  const allSkills = scanVaultSkills(targetVault);
  const pluginSkillNameSet = new Set(matched?.skillNames || []);
  const toRemove = allSkills
    .filter(
      (s) =>
        s.source === dirName ||
        s.source === cliName ||
        (pluginSkillNameSet.size > 0 && pluginSkillNameSet.has(s.dirName))
    )
    .map((s) => s.dirName);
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

  // 3. 同步删除换机镜像并记录墓碑
  removeBackupAndRecordTombstone(targetVault, [dirName, cliName, matched?.name]);

  return { uninstalled: cliName, removedVaultSkills: toRemove.length };
}

// === 跨电脑换机同步引擎 ===

function formatGitError(err, actionLabel = "Git 操作") {
  if (err?.code === "ENOENT") {
    return `${actionLabel}失败：未检测到 Git 命令，请先在本机安装 Git 并重启面板。`;
  }
  const stderr = Buffer.isBuffer(err?.stderr) ? err.stderr.toString("utf8") : String(err?.stderr || "");
  const stdout = Buffer.isBuffer(err?.stdout) ? err.stdout.toString("utf8") : String(err?.stdout || "");
  const rawMsg = [stderr, stdout]
    .map((s) => s.trim())
    .filter(Boolean)
    .join("\n") || String(err?.message || "").replace(/^Command failed:[^\n]*\n?/i, "").trim();

  let reason = `${actionLabel}失败`;
  if (/Author identity unknown|unable to auto-detect email address|Please tell me who you are/i.test(rawMsg)) {
    reason = `${actionLabel}失败：未配置全局 Git 身份（user.name / user.email），请先在上方填写并保存全局 Git 身份后再推送。`;
  } else if (
    /Authentication failed|Invalid username or token|Logon failed|could not read Username|Permission denied \(publickey\)|403|terminal prompts disabled/i.test(
      rawMsg
    )
  ) {
    reason = `${actionLabel}失败：GitHub 身份认证失败，请确认本机已登录 Git 凭据管理器 / 配置有效的 Personal Access Token (PAT) 或 SSH 密钥，且对该仓库有写入权限。`;
  } else if (/Repository not found|does not appear to be a git repository|404/i.test(rawMsg)) {
    reason = `${actionLabel}失败：未找到目标 Git 仓库，请检查仓库地址是否正确、是否已在 GitHub 创建且当前账号有权限访问。`;
  } else if (/non-fast-forward|fetch first|rejected|failed to push some refs/i.test(rawMsg)) {
    reason = `${actionLabel}失败：远端分支存在本地没有的新提交，推送被 GitHub 拒绝；请先拉取合并或确认目标仓库分支状态。`;
  } else if (/Could not resolve host|Failed to connect|timed out|ETIMEDOUT|Connection reset|Recv failure|SSL/i.test(rawMsg)) {
    reason = `${actionLabel}失败：连接 GitHub 网络超时或失败，请检查网络连接或代理设置后重试。`;
  } else if (/src refspec .* does not match any/i.test(rawMsg)) {
    reason = `${actionLabel}失败：本地仓库暂无有效分支提交，无法推送到远端 main 分支。`;
  } else if (err?.killed || /ETIMEDOUT/i.test(String(err?.code || ""))) {
    reason = `${actionLabel}超时：Git 执行时间过长，请检查网络连接或凭据弹窗后重试。`;
  }

  return rawMsg ? `${reason}\n详情：${rawMsg}` : reason;
}

const GIT_NETWORK_SUBCOMMANDS = new Set(["clone", "fetch", "pull", "push", "ls-remote"]);
const WIN_PROXY_CACHE_TTL_MS = 5000;
let winProxyCache = { checkedAt: 0, value: null };
const gitExplicitProxyCache = new Map();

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

export function parseWindowsProxyServer(raw) {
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

export function detectWindowsSystemProxy({ force = false } = {}) {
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
        timeout: 3000,
      }
    );
    const enableMatch = out.match(/^\s*ProxyEnable\s+REG_DWORD\s+(0x[0-9a-f]+|\d+)/im);
    const enabled = enableMatch
      ? Number.parseInt(enableMatch[1], enableMatch[1].toLowerCase().startsWith("0x") ? 16 : 10) === 1
      : false;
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
    envObj.HTTPS_PROXY ||
      envObj.https_proxy ||
      envObj.HTTP_PROXY ||
      envObj.http_proxy ||
      envObj.ALL_PROXY ||
      envObj.all_proxy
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
    const cfgArgs = useRepoDir
      ? ["-C", useRepoDir, "config", "--get-regexp", "^(https?\\.proxy|http\\.https://github\\.com\\.proxy)$"]
      : ["config", "--get-regexp", "^(https?\\.proxy|http\\.https://github\\.com\\.proxy)$"];
    const out = execFileSync("git", cfgArgs, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 3000,
    });
    configured = String(out || "")
      .split(/\r?\n/)
      .some((line) => {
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
  if (!sysProxy.enabled || (!sysProxy.http && !sysProxy.https)) {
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
  const rawMsg = `${stderr}\n${stdout}\n${err?.message || ""}`;
  if (
    /Could not resolve proxy|Could not connect to proxy|Proxy CONNECT aborted|Received HTTP code (?:407|502|503|504) from proxy|Unsupported proxy/i.test(
      rawMsg
    )
  ) {
    return true;
  }
  const lower = rawMsg.toLowerCase();
  for (const proxyUrl of injectedProxies) {
    try {
      const u = new URL(proxyUrl);
      const host = (u.hostname || "").toLowerCase();
      const port = u.port || "";
      if (
        host &&
        lower.includes(host) &&
        (!port || rawMsg.includes(port)) &&
        /Failed to connect|Could not connect|Connection refused|Connection reset|timed out|ECONNREFUSED|Recv failure|Empty reply/i.test(
          rawMsg
        )
      ) {
        return true;
      }
    } catch {
      // ignore invalid URL
    }
  }
  return false;
}

function runGit(args, { actionLabel = "Git 操作", timeout = 30000, nonInteractive = false, network } = {}) {
  const { env, baseEnv, injectedProxies } = buildGitExecutionEnv(args, { nonInteractive, network });
  try {
    return execFileSync("git", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      timeout,
      maxBuffer: 8 * 1024 * 1024,
      env,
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
          env: baseEnv,
        }).trim();
      } catch (retryErr) {
        throw new Error(formatGitError(retryErr, actionLabel));
      }
    }
    throw new Error(formatGitError(err, actionLabel));
  }
}

async function runGitAsync(
  args,
  { timeout = 30000, maxBuffer = 4 * 1024 * 1024, nonInteractive = false, network } = {}
) {
  const { env, baseEnv, injectedProxies } = buildGitExecutionEnv(args, { nonInteractive, network });
  try {
    return await execFileAsync("git", args, {
      encoding: "utf8",
      timeout,
      maxBuffer,
      env,
    });
  } catch (err) {
    if (isInjectedProxyError(err, injectedProxies)) {
      winProxyCache = { checkedAt: 0, value: null };
      return await execFileAsync("git", args, {
        encoding: "utf8",
        timeout,
        maxBuffer,
        env: baseEnv,
      });
    }
    throw err;
  }
}

export function getGlobalGitIdentity() {
  let gitInstalled = true;
  try {
    execFileSync("git", ["--version"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 4000 });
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
        timeout: 4000,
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
    configured: Boolean(userName && userEmail),
  };
}

export function setGlobalGitIdentity({ userName, userEmail }) {
  const name = String(userName || "").trim();
  const email = String(userEmail || "").trim();
  if (!name) {
    throw new Error("请填写全局 Git 用户名（user.name）");
  }
  if (!email) {
    throw new Error("请填写全局 Git 邮箱（user.email）");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("请输入有效的 Git 邮箱地址（例如 name@example.com）");
  }
  runGit(["config", "--global", "user.name", name], { actionLabel: "配置全局 Git 用户名", timeout: 10000 });
  runGit(["config", "--global", "user.email", email], { actionLabel: "配置全局 Git 邮箱", timeout: 10000 });
  const saved = getGlobalGitIdentity();
  if (!saved.userName || !saved.userEmail) {
    throw new Error("全局 Git 身份写入后校验失败，请检查本机 ~/.gitconfig 权限");
  }
  return {
    userName: saved.userName,
    userEmail: saved.userEmail,
    commands: [
      `git config --global user.name "${saved.userName}"`,
      `git config --global user.email "${saved.userEmail}"`,
    ],
  };
}

export function getSyncInfo(vaultDir) {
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
        timeout: 4000,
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
    vaultSkillsCount: Array.isArray(manifest?.vaultSkills)
      ? manifest.vaultSkills.length
      : scanVaultSkills(targetVault).length,
    looseSkillsCount: Array.isArray(manifest?.looseSkills) ? manifest.looseSkills.length : 0,
    untrackedLooseSkills,
    pluginsCount: Array.isArray(manifest?.plugins) ? manifest.plugins.length : 0,
    globalSkillsCount: Array.isArray(manifest?.globalSkills) ? manifest.globalSkills.length : 0,
    globalRulesCount: Array.isArray(manifest?.globalRules)
      ? manifest.globalRules.length
      : listBackedUpUserRuleFiles(path.join(targetVault, USER_RULES_BACKUP_DIR)).length,
    deletedPluginsCount: Array.isArray(manifest?.deletedPlugins) ? manifest.deletedPlugins.length : 0,
    deletedSkillsCount: Array.isArray(manifest?.deletedSkills) ? manifest.deletedSkills.length : 0,
    isGitRepo,
    gitRemote,
    localHead: localHead ? localHead.slice(0, 7) : "",
    gitInstalled: identity.gitInstalled,
    gitUserName: identity.userName,
    gitUserEmail: identity.userEmail,
    gitIdentityConfigured: identity.configured,
  };
}

const USER_RULES_BACKUP_DIR = "_user_rules";

function collectLocalGlobalRuleFiles(homeGeminiDir = getHomeGeminiDir()) {
  const base = normalizeFsPath(homeGeminiDir);
  const found = [];
  const fixedRelPaths = [
    "GEMINI.md",
    "AGENTS.md",
    path.join("config", "GEMINI.md"),
    path.join("config", "AGENTS.md"),
  ];

  for (const rel of fixedRelPaths) {
    const full = path.join(base, rel);
    try {
      if (fs.existsSync(full) && fs.statSync(full).isFile()) {
        found.push({ rel: rel.replace(/\\/g, "/"), fullPath: full });
      }
    } catch {
      // ignore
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
  return (
    norm === "GEMINI.md" ||
    norm === "AGENTS.md" ||
    norm === "config/GEMINI.md" ||
    norm === "config/AGENTS.md" ||
    norm.startsWith("config/rules/")
  );
}

export function backupGlobalUserRulesToVault(vaultDir, homeGeminiDir = getHomeGeminiDir()) {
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

export function restoreGlobalUserRulesFromVault(
  vaultDir,
  dataDir,
  { updateExisting = true, manifestRules = null, homeGeminiDir = getHomeGeminiDir() } = {}
) {
  const targetVault = normalizeFsPath(vaultDir);
  const rulesBackupRoot = path.join(targetVault, USER_RULES_BACKUP_DIR);
  const relList =
    Array.isArray(manifestRules) && manifestRules.length > 0
      ? manifestRules
      : listBackedUpUserRuleFiles(rulesBackupRoot);

  const restored = [];
  const skippedExisting = [];
  const warnings = [];
  if (relList.length === 0) return { restored, skippedExisting, warnings };

  const baseHome = normalizeFsPath(homeGeminiDir);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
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
        warnings.push(`已更新全局规则 ${rel}（本机旧版已自动备份到 ${bakPath}）`);
      }
    } catch (err) {
      warnings.push(`恢复全局规则 ${rel} 失败: ${err.message}`);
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
  const managed = new Set();
  for (const e of exts || []) {
    if (!e || e.dirName === "skill-vault") continue;
    for (const s of e.skillNames || []) managed.add(s);
  }
  return managed;
}

function scanStandaloneLooseGlobalSkills(homeGeminiDir = getHomeGeminiDir(), managedPluginSkillSet = new Set()) {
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
      isPluginManaged: managedPluginSkillSet.has(entry.name),
    });
  }
  items.sort((a, b) => a.dirName.localeCompare(b.dirName));
  return items;
}

function autoCollectLooseGlobalSkillsToVault(
  targetVault,
  homeGeminiDir = getHomeGeminiDir(),
  { managedPluginSkillSet = new Set(), deletedSkillsSet = new Set() } = {}
) {
  const standaloneItems = scanStandaloneLooseGlobalSkills(homeGeminiDir, managedPluginSkillSet);
  const registry = loadVaultRegistry(targetVault);
  let registryDirty = false;
  const collected = [];
  const updated = [];
  const skippedPluginShadow = [];
  const nowIso = new Date().toISOString();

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
      // ignore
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
        ...(prevReg || {}),
        source: prevReg?.source || "global-loose",
        originPath: item.fullPath,
        installedAt: prevReg?.installedAt || nowIso,
        updatedAt: nowIso,
        installType: prevReg?.installType || "local",
      };
      if (!registry.packAliases["global-loose"]) {
        registry.packAliases["global-loose"] = {
          title: BUILTIN_PACK_META["global-loose"].title,
          description: BUILTIN_PACK_META["global-loose"].description,
        };
      }
      registryDirty = true;
    }

    if (deletedSkillsSet.has(item.dirName)) {
      deletedSkillsSet.delete(item.dirName);
    }
  }

  // 清理注册表中指向已不存在 Skill 目录的孤儿条目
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
    standaloneItems,
  };
}

function restoreLooseGlobalSkillsFromVault(
  targetVault,
  dataDir,
  {
    manifestLooseSkills = [],
    globalSkillsSet = new Set(),
    deletedSkills = [],
    updateExisting = true,
    homeGeminiDir = getHomeGeminiDir(),
  } = {}
) {
  const baseHome = normalizeFsPath(homeGeminiDir);
  const looseRoot = path.join(baseHome, "config", "skills");
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const removedBackupRoot = path.join(resolveDataDir(dataDir), "removed-skills-backup", stamp);
  const updatedBackupRoot = path.join(resolveDataDir(dataDir), "loose-skills-backup", stamp);

  const cleanedDeletedSkills = [];
  const restoredLooseSkills = [];
  const updatedLooseSkills = [];
  const skippedLooseSkills = [];
  const warnings = [];

  // 1. 按已删 Skill 墓碑清理本机散装残留（先自动安全备份再删，防误删也防幽灵复活）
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
      warnings.push(`已按删除墓碑清理本机散装技能 ${safeName}（原文件已安全备份到 ${bakDir}）`);
    } catch (err) {
      warnings.push(`清理已删散装技能 ${safeName} 失败: ${err.message}`);
    }
  }

  // 2. 全量还原清单中的独立散装自定义技能（若已通过全局常驻 skills.json 挂载则不重复写入散装目录）
  for (const entry of manifestLooseSkills || []) {
    const dirName = String(typeof entry === "string" ? entry : entry?.dirName || "").trim();
    if (!dirName || dirName.includes("/") || dirName.includes("\\") || dirName.includes("..")) continue;
    if (globalSkillsSet.has(dirName)) continue;

    const srcDir = path.join(targetVault, dirName);
    if (!fs.existsSync(path.join(srcDir, "SKILL.md"))) {
      warnings.push(`仓库中缺少散装技能 ${dirName}，无法还原到本机`);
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
        warnings.push(`已覆盖更新本机散装技能 ${dirName}（本机旧版已备份到 ${bakDir}）`);
      }
    } catch (err) {
      warnings.push(`还原散装技能 ${dirName} 失败: ${err.message}`);
    }
  }

  return {
    cleanedDeletedSkills,
    restoredLooseSkills,
    updatedLooseSkills,
    skippedLooseSkills,
    warnings,
  };
}

export function createVaultSyncSnapshot(vaultDir, customOutputDir = "") {
  const targetVault = normalizeFsPath(vaultDir);
  fs.mkdirSync(targetVault, { recursive: true });
  const backupRoot = path.join(targetVault, "_plugins_backup");
  fs.mkdirSync(backupRoot, { recursive: true });

  const prevManifest = readJsonSafe(path.join(targetVault, ".vault-sync-manifest.json"), {});
  const prevDeleted = new Set(Array.isArray(prevManifest?.deletedPlugins) ? prevManifest.deletedPlugins : []);
  const prevDeletedSkills = new Set(Array.isArray(prevManifest?.deletedSkills) ? prevManifest.deletedSkills : []);

  const preExts = scanInstalledExtensions().filter((e) => e.dirName !== "skill-vault");
  const managedPluginSkillSet = buildManagedPluginSkillSet(preExts);

  // 0. 自动扫描并收录 ~/.gemini/config/skills/ 中的本机散装/学习沉淀 Skill（含内容变更同步）
  const looseSync = autoCollectLooseGlobalSkillsToVault(targetVault, getHomeGeminiDir(), {
    managedPluginSkillSet,
    deletedSkillsSet: prevDeletedSkills,
  });

  const skills = scanVaultSkills(targetVault);
  const vaultSkillSet = new Set(skills.map((s) => s.dirName));
  const exts = scanInstalledExtensions(vaultSkillSet, targetVault).filter((e) => e.dirName !== "skill-vault");
  const glCfg = readGlobalSkillsConfig(targetVault);
  const globalSkillsSet = new Set(glCfg.enabledSkills || []);

  const activeDirNames = new Set();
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
      skillNames: ext.skillNames || [],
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

  // 为所有仓库 Skill 与散装自定义 Skill 生成 SHA-256 指纹清单，供拉取后全量校验自检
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
      fileCount: h.fileCount,
    });
    if (s.source === "global-loose" || standaloneNonPluginSet.has(s.dirName)) {
      looseSkillsManifest.push({
        dirName: s.dirName,
        digest: h.digest,
        fileCount: h.fileCount,
        inGlobalSkills: globalSkillsSet.has(s.dirName),
      });
    }
  }

  const manifest = {
    version: 2,
    updatedAt: new Date().toISOString(),
    sourceHost: os.hostname(),
    globalSkills: glCfg.enabledSkills || [],
    globalRules: backedUpRules,
    vaultSkills: vaultSkillsManifest,
    looseSkills: looseSkillsManifest,
    plugins: pluginEntries,
    deletedPlugins: Array.from(prevDeleted).sort(),
    deletedSkills: Array.from(prevDeletedSkills).sort(),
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

  // 如果用户指定了更换保存的文件夹位置，把整套 Skill + 快照 + 插件镜像完整备份过去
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
    selfCheck,
  };
}

const RUNTIME_SKIP_NAMES = new Set(["daemon.log", ".daemon.pid", ".bundle-cache", "backups"]);

function shouldSkipSyncEntry(name) {
  return (
    SKIP_DIRS.has(name) ||
    RUNTIME_SKIP_NAMES.has(name) ||
    name === ".DS_Store" ||
    name.startsWith(".staging-") ||
    name.startsWith(".rollback-") ||
    /\.(?:log|pid)$/i.test(name)
  );
}

function parseSemver(ver) {
  const m = String(ver || "")
    .trim()
    .match(/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/);
  if (!m) return null;
  const pre = m[4]
    ? m[4].split(".").map((part) => (/^\d+$/.test(part) ? Number(part) : part))
    : [];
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
    if (x === undefined) return -1;
    if (y === undefined) return 1;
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
    actionLabel: "检查本地仓库变更状态",
    timeout: 15000,
  });
  const lines = out
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter(Boolean);
  return { dirty: lines.length > 0, count: lines.length, sample: lines.slice(0, 6) };
}

function getGitHeadCommit(repoDir) {
  try {
    return execFileSync("git", ["-C", repoDir, "rev-parse", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 5000,
    }).trim();
  } catch {
    return "";
  }
}

function detectShadowingStandaloneSkills(targetVault, manifest) {
  const globalSkillsDir = path.join(getHomeGeminiDir(), "config", "skills");
  if (!fs.existsSync(globalSkillsDir)) return [];
  const managedSet = new Set();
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
      // ignore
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
      timeout: 5000,
    }).trim();
  } catch {
    return "";
  }
}

function getGitRemoteBranchHead(repoDir, branch = "main") {
  try {
    const out = runGit(["-C", repoDir, "ls-remote", "--heads", "origin", branch], {
      actionLabel: "校验远端最新提交",
      timeout: 20000,
      nonInteractive: true,
      network: true,
    });
    const first = out
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find(Boolean);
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
      timeout: 5000,
    }).trim();
    if (sym && sym.startsWith("origin/")) return sym.slice("origin/".length);
  } catch {
    // fallback below
  }
  if (getGitRefCommit(repoDir, "refs/remotes/origin/main")) return "main";
  if (getGitRefCommit(repoDir, "refs/remotes/origin/master")) return "master";
  return "main";
}

export function runVaultSyncSelfCheck(vaultDir, options = {}) {
  const {
    mode = "manual",
    checkRemote = false,
    expectedRemoteHead = "",
    homeGeminiDir = getHomeGeminiDir(),
  } = options || {};
  const targetVault = normalizeFsPath(vaultDir);
  const baseHome = normalizeFsPath(homeGeminiDir);
  const checks = [];
  const addCheck = (id, label, status, summary, details = []) => {
    checks.push({ id, label, status, summary, details });
  };

  // 1. 仓库目录与系统软链检查
  const linkPath = path.join(baseHome, VAULT_LINK_DIR_NAME);
  if (!fs.existsSync(targetVault)) {
    addCheck("vault_link", "仓库目录与系统联接", "fail", `统一仓库目录不存在：${targetVault}`);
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
      addCheck("vault_link", "仓库目录与系统联接", "pass", `已正确绑定至 ${targetVault}`);
    } else {
      addCheck(
        "vault_link",
        "仓库目录与系统联接",
        "fail",
        `~/.gemini/${VAULT_LINK_DIR_NAME} 未正确指向当前仓库`,
        [resolvedLink ? `当前指向：${resolvedLink}，期望：${targetVault}` : `联接不存在：${linkPath}`]
      );
    }
  }

  // 2. 清单与注册表完整性自检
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
    addCheck("manifest_registry", "同步清单与注册表", "warn", "尚未生成 .vault-sync-manifest.json 快照");
  } else if (!registry) {
    addCheck("manifest_registry", "同步清单与注册表", "fail", "注册表 .vault-registry.json 缺失或损坏");
  } else if (orphanRegSkills.length > 0) {
    addCheck(
      "manifest_registry",
      "同步清单与注册表",
      "warn",
      `发现 ${orphanRegSkills.length} 个指向缺失目录的孤儿注册项`,
      orphanRegSkills
    );
  } else {
    addCheck(
      "manifest_registry",
      "同步清单与注册表",
      "pass",
      `清单 v${manifest.version || 1} 与注册表完整一致（${Object.keys(registry.skills || {}).length} 条登记）`
    );
  }

  // 3. Git 同步状态与远端提交一致自检
  let localHead = "";
  let remoteHead = expectedRemoteHead || "";
  const isGitRepo = fs.existsSync(path.join(targetVault, ".git"));
  if (!isGitRepo) {
    addCheck("git_sync", "Git 仓库与远端对齐", "warn", "当前仓库尚未初始化或绑定 Git 远端");
  } else {
    localHead = getGitHeadCommit(targetVault);
    const branch = detectGitRemoteDefaultBranch(targetVault);
    let dirty = { dirty: false, count: 0, sample: [] };
    try {
      dirty = detectDirtyWorkingTree(targetVault);
    } catch {
      // ignore
    }
    if (!remoteHead && checkRemote) {
      remoteHead = getGitRemoteBranchHead(targetVault, branch);
    }
    if (!remoteHead) {
      remoteHead = getGitRefCommit(targetVault, `refs/remotes/origin/${branch}`);
    }
    const details = [];
    if (localHead) details.push(`本地 HEAD：${localHead.slice(0, 7)}`);
    if (remoteHead) details.push(`远端 ${branch}：${remoteHead.slice(0, 7)}`);
    if (dirty.dirty) details.push(`未提交改动（${dirty.count} 项）：${dirty.sample.join("、")}`);

    if (remoteHead && localHead && localHead !== remoteHead) {
      addCheck(
        "git_sync",
        "Git 仓库与远端对齐",
        mode === "push" || mode === "pull" ? "fail" : "warn",
        `本地 HEAD (${localHead.slice(0, 7)}) 与远端 ${branch} (${remoteHead.slice(0, 7)}) 不一致`,
        details
      );
    } else if (dirty.dirty) {
      addCheck(
        "git_sync",
        "Git 仓库与远端对齐",
        mode === "push" ? "warn" : "warn",
        `本地仓库有 ${dirty.count} 项未提交变更（推送后可对齐）`,
        details
      );
    } else if (localHead && remoteHead) {
      addCheck(
        "git_sync",
        "Git 仓库与远端对齐",
        "pass",
        `本地与远端 ${branch} 完全一致（${localHead.slice(0, 7)}），工作区干净`,
        details
      );
    } else {
      addCheck("git_sync", "Git 仓库与远端对齐", "warn", "本地 Git 正常，但尚未获取到远端提交哈希", details);
    }
  }

  // 4. Skill 仓库本体与 SHA-256 指纹完整性自检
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
    const expectedSet = new Set(manifestVaultSkills.map((x) => (typeof x === "string" ? x : x?.dirName)));
    const extraInVault = actualSkills.filter((s) => !expectedSet.has(s.dirName)).map((s) => s.dirName);
    const details = [];
    if (missing.length > 0) details.push(`缺失 Skill：${missing.join("、")}`);
    if (mismatched.length > 0) details.push(`内容与快照哈希不一致：${mismatched.join("、")}`);
    if (extraInVault.length > 0) details.push(`仓库多出未入快照 Skill：${extraInVault.join("、")}`);

    if (missing.length > 0 || mismatched.length > 0) {
      addCheck(
        "skills_integrity",
        "Skill 完整度与文件指纹",
        "fail",
        `缺失 ${missing.length} 项 / 指纹不一致 ${mismatched.length} 项（共应有 ${manifestVaultSkills.length} 项）`,
        details
      );
    } else if (extraInVault.length > 0) {
      addCheck(
        "skills_integrity",
        "Skill 完整度与文件指纹",
        "warn",
        `清单 ${manifestVaultSkills.length} 项全部通过校验，但仓库另有 ${extraInVault.length} 项未入快照`,
        details
      );
    } else {
      addCheck(
        "skills_integrity",
        "Skill 完整度与文件指纹",
        "pass",
        `全部 ${manifestVaultSkills.length} 个 Skill 目录存在且 SHA-256 指纹 100% 一致`
      );
    }
  } else {
    addCheck(
      "skills_integrity",
      "Skill 完整度与文件指纹",
      actualSkills.length > 0 ? "pass" : "warn",
      `当前仓库共有 ${actualSkills.length} 个有效 Skill（旧版快照不含指纹，下次备份将自动升级为 v2 指纹校验）`
    );
  }

  // 5. 全局常驻 Skill 配置一致性自检
  const glCfg = readGlobalSkillsConfig(targetVault);
  const expectedGl = Array.isArray(manifest?.globalSkills) ? [...manifest.globalSkills].sort() : [];
  const actualGl = [...(glCfg.enabledSkills || [])].sort();
  const brokenGl = actualGl.filter((s) => !actualSkillMap.has(s));
  const glDiffers = manifest && JSON.stringify(expectedGl) !== JSON.stringify(actualGl);
  if (brokenGl.length > 0) {
    addCheck(
      "global_skills",
      "全局常驻技能配置",
      "fail",
      `skills.json 引用了 ${brokenGl.length} 个仓库中不存在的 Skill`,
      brokenGl
    );
  } else if (glDiffers) {
    addCheck(
      "global_skills",
      "全局常驻技能配置",
      "warn",
      `本机全局常驻（${actualGl.length} 项）与快照清单（${expectedGl.length} 项）不一致`,
      [`本机：${actualGl.join("、") || "无"}`, `快照：${expectedGl.join("、") || "无"}`]
    );
  } else {
    addCheck(
      "global_skills",
      "全局常驻技能配置",
      "pass",
      actualGl.length > 0
        ? `已与快照完全对齐（${actualGl.length} 项：${actualGl.join("、")}）`
        : "已与快照完全对齐（当前无全局常驻 Skill）"
    );
  }

  // 6. 全局规则（GEMINI.md 等）与学习沉淀逐字一致性自检
  const rulesBackupRoot = path.join(targetVault, USER_RULES_BACKUP_DIR);
  const expectedRules = Array.isArray(manifest?.globalRules)
    ? manifest.globalRules
    : listBackedUpUserRuleFiles(rulesBackupRoot);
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
    addCheck("global_rules", "全局规则与学习沉淀", "fail", `本机缺少 ${missingRules.length} 份全局规则文件`, missingRules);
  } else if (diffRules.length > 0 || unbackedLocalRules.length > 0) {
    const details = [];
    if (diffRules.length > 0) details.push(`本机与仓库内容不同：${diffRules.join("、")}`);
    if (unbackedLocalRules.length > 0) details.push(`本机新增未备份规则：${unbackedLocalRules.join("、")}`);
    addCheck("global_rules", "全局规则与学习沉淀", "warn", "本机全局规则与仓库备份存在差异", details);
  } else {
    addCheck(
      "global_rules",
      "全局规则与学习沉淀",
      "pass",
      expectedRules.length > 0
        ? `全部 ${expectedRules.length} 份全局规则（${expectedRules.join("、")}）逐字一致`
        : "当前无全局规则文件"
    );
  }

  // 7. 扩展插件、备份镜像、启停状态与墓碑自检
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
        stateMismatchPlugins.push(`${p.title || p.dirName}（本机${cur.enabled ? "已启用" : "已禁用"}/快照${p.enabled ? "应启用" : "应禁用"}）`);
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
  if (missingPlugins.length > 0) pluginDetails.push(`本机缺失插件：${missingPlugins.join("、")}`);
  if (stateMismatchPlugins.length > 0) pluginDetails.push(`启停状态不一致：${stateMismatchPlugins.join("、")}`);
  if (missingBackupMirror.length > 0) pluginDetails.push(`缺少 _plugins_backup 镜像：${missingBackupMirror.join("、")}`);
  if (leftoverTombstonePlugins.length > 0) pluginDetails.push(`墓碑已删插件仍有残留：${leftoverTombstonePlugins.join("、")}`);

  if (missingPlugins.length > 0 || missingBackupMirror.length > 0) {
    addCheck(
      "plugins_state",
      "扩展插件与镜像状态",
      "fail",
      `缺失插件 ${missingPlugins.length} 个 / 缺失镜像 ${missingBackupMirror.length} 个`,
      pluginDetails
    );
  } else if (stateMismatchPlugins.length > 0 || leftoverTombstonePlugins.length > 0) {
    addCheck("plugins_state", "扩展插件与镜像状态", "warn", "插件启停状态或墓碑清理存在偏差", pluginDetails);
  } else {
    addCheck(
      "plugins_state",
      "扩展插件与镜像状态",
      "pass",
      `全部 ${manifest?.plugins?.length ?? installedExts.length} 个插件已就位、镜像完整且启停状态一致`
    );
  }

  // 8. 散装自定义技能与阴影冲突自检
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
  if (untrackedLoose.length > 0) looseDetails.push(`本机 ~/.gemini/config/skills/ 有未入库散装技能：${untrackedLoose.join("、")}（下次推送将自动收录）`);
  if (driftedLoose.length > 0) looseDetails.push(`本机散装技能与仓库内容不一致：${driftedLoose.join("、")}`);
  if (leftoverDeletedLoose.length > 0) looseDetails.push(`已删墓碑散装技能仍有本机残留：${leftoverDeletedLoose.join("、")}`);
  if (shadowSkills.length > 0) looseDetails.push(`与插件同名遮蔽副本：${shadowSkills.map((s) => s.name).join("、")}`);

  if (leftoverDeletedLoose.length > 0) {
    addCheck("loose_and_shadow", "散装自定义技能与冲突", "fail", `发现 ${leftoverDeletedLoose.length} 项已删散装技能残留`, looseDetails);
  } else if (untrackedLoose.length > 0 || driftedLoose.length > 0 || shadowSkills.length > 0) {
    addCheck("loose_and_shadow", "散装自定义技能与冲突", "warn", `发现 ${looseDetails.length} 类散装技能待同步或冲突提示`, looseDetails);
  } else {
    const looseCount = Array.isArray(manifest?.looseSkills) ? manifest.looseSkills.length : 0;
    addCheck(
      "loose_and_shadow",
      "散装自定义技能与冲突",
      "pass",
      looseCount > 0 ? `${looseCount} 项本地自定义技能已全部对齐，无阴影冲突` : "无多余散装技能残留，无阴影冲突"
    );
  }

  const passCount = checks.filter((c) => c.status === "pass").length;
  const warnCount = checks.filter((c) => c.status === "warn").length;
  const failCount = checks.filter((c) => c.status === "fail").length;

  return {
    checkedAt: new Date().toISOString(),
    mode,
    ok: failCount === 0,
    status: failCount > 0 ? "fail" : warnCount > 0 ? "warn" : "pass",
    passCount,
    warnCount,
    failCount,
    totalCount: checks.length,
    localHead: localHead ? localHead.slice(0, 7) : "",
    remoteHead: remoteHead ? remoteHead.slice(0, 7) : "",
    checks,
  };
}

export function restoreVaultSyncToMachine(vaultDir, dataDir, options = {}) {
  const { updateExisting = true, checkRemote = false, expectedRemoteHead = "" } = options || {};
  const targetVault = normalizeFsPath(vaultDir);
  if (!fs.existsSync(targetVault)) {
    throw new Error(`仓库目录不存在: ${targetVault}`);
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
    selfCheck: null,
  };

  if (!manifest) {
    report.warnings.push("未发现 .vault-sync-manifest.json 同步清单，仅完成了 Skill 仓库目录与系统联接绑定。");
    report.selfCheck = runVaultSyncSelfCheck(targetVault, { mode: "pull", checkRemote, expectedRemoteHead });
    return report;
  }

  const agyBin = findAgyCliPath();
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  fs.mkdirSync(pluginsRoot, { recursive: true });
  const backupRoot = path.join(targetVault, "_plugins_backup");

  // 1. 按墓碑清单同步删除本机残留的已删插件与 Skill 文件夹
  const localExtsBefore = scanInstalledExtensions();
  const deletedSet = new Set(manifest.deletedPlugins || []);
  for (const ext of localExtsBefore) {
    if (ext.dirName === "skill-vault") continue;
    if (deletedSet.has(ext.dirName) || deletedSet.has(ext.cliName) || deletedSet.has(ext.name)) {
      try {
        uninstallInstalledExtension(ext.cliName, ext.dirName);
        report.deletedCleaned.push(ext.title || ext.dirName);
      } catch (err) {
        report.warnings.push(`清理已删插件 ${ext.dirName} 失败: ${err.message}`);
      }
    }
  }

  // 2. 恢复/安装清单中的所有扩展插件
  const currentExtMap = new Map(scanInstalledExtensions().map((e) => [e.dirName, e]));
  for (const p of manifest.plugins || []) {
    if (p.dirName === "skill-vault") continue;
    const alreadyExists = currentExtMap.has(p.dirName);

    if (!alreadyExists) {
      if (p.marketplaceSource && agyBin) {
        try {
          execFileSync(agyBin, ["plugin", "install", `${p.cliName}@${p.marketplaceSource}`], {
            stdio: "pipe",
            timeout: 60000,
          });
          report.installedOfficial.push(p.title || p.cliName);
        } catch {
          // 如果市场源安装失败，有本地备份则兜底还原
          const fallbackBackup = path.join(backupRoot, p.dirName);
          if (fs.existsSync(fallbackBackup)) {
            copyDirFiltered(fallbackBackup, path.join(pluginsRoot, p.dirName));
            report.restoredPlugins.push(p.title || p.dirName);
          } else {
            report.warnings.push(`官方插件 ${p.title || p.cliName} 自动安装失败，请在插件市场手动点击安装`);
          }
        }
      } else {
        const srcBackup = path.join(backupRoot, p.dirName);
        if (fs.existsSync(srcBackup)) {
          const destPlugin = path.join(pluginsRoot, p.dirName);
          copyDirFiltered(srcBackup, destPlugin);
          report.restoredPlugins.push(p.title || p.dirName);
        } else {
          report.warnings.push(`插件 ${p.title || p.dirName} 未找到本地镜像备份`);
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
          report.skippedNewer.push(`${p.title || p.dirName}（本机 ${destVer} > 备份 ${srcVer}）`);
        } else {
          try {
            const diff = computeSyncOverlayDiff(srcBackup, destPlugin);
            if (diff.changedCount > 0) {
              const copied = applySyncOverlay(srcBackup, destPlugin);
              report.updatedPlugins.push(`${p.title || p.dirName}（${copied} 个文件）`);
            }
          } catch (err) {
            report.warnings.push(`覆盖更新插件 ${p.title || p.dirName} 失败: ${err.message}`);
          }
        }
      }
    }

    // 恢复启停状态
    if (agyBin) {
      try {
        execFileSync(agyBin, ["plugin", p.enabled ? "enable" : "disable", p.cliName || p.dirName], {
          stdio: "pipe",
          timeout: 15000,
        });
        report.toggledStates++;
      } catch {
        // non-fatal
      }
    }
  }

  // 3. 恢复全局常驻 Skill 配置
  const availableSkillSet = new Set(scanVaultSkills(targetVault).map((s) => s.dirName));
  const validGlobalSkills = (manifest.globalSkills || []).filter((s) => availableSkillSet.has(s));
  writeGlobalSkillsConfig(validGlobalSkills, targetVault);
  report.globalSkillsRestored = validGlobalSkills.length;

  // 3.2 全量同步散装自定义技能 & 按删除墓碑清理本机旧散装残留
  const looseRes = restoreLooseGlobalSkillsFromVault(targetVault, dataDir, {
    manifestLooseSkills: manifest.looseSkills || [],
    globalSkillsSet: new Set(validGlobalSkills),
    deletedSkills: manifest.deletedSkills || [],
    updateExisting,
  });
  report.deletedSkillsCleaned = looseRes.cleanedDeletedSkills;
  report.looseSkillsRestored = looseRes.restoredLooseSkills;
  report.looseSkillsUpdated = looseRes.updatedLooseSkills;
  if (looseRes.skippedLooseSkills.length > 0) {
    report.warnings.push(
      `以下本机已有散装自定义技能因未勾选「覆盖更新」已保留未改：${looseRes.skippedLooseSkills.join("、")}`
    );
  }
  if (looseRes.warnings.length > 0) {
    report.warnings.push(...looseRes.warnings);
  }

  // 3.5 恢复用户全局规则（~/.gemini/GEMINI.md、AGENTS.md、config/rules/*.md）
  const rulesRes = restoreGlobalUserRulesFromVault(targetVault, dataDir, {
    updateExisting,
    manifestRules: manifest.globalRules,
  });
  report.globalRulesRestored = rulesRes.restored;
  if (rulesRes.skippedExisting.length > 0) {
    report.warnings.push(
      `以下本机已有全局规则因未勾选「覆盖更新」已保留未改：${rulesRes.skippedExisting.join("、")}`
    );
  }
  if (rulesRes.warnings.length > 0) {
    report.warnings.push(...rulesRes.warnings);
  }

  // 4. 检测 ~/.gemini/config/skills/ 下未被托管且可能遮蔽仓库最新版的同名副本（只提示不删文件）
  const shadowSkills = detectShadowingStandaloneSkills(targetVault, manifest);
  if (shadowSkills.length > 0) {
    const staleCount = shadowSkills.filter((x) => x.differs).length;
    const preview = shadowSkills
      .slice(0, 5)
      .map((x) => x.name)
      .join("、");
    const suffix = shadowSkills.length > 5 ? ` 等 ${shadowSkills.length} 项` : "";
    const diffNote = staleCount > 0 ? `，其中 ${staleCount} 项内容与仓库不一致` : "";
    report.warnings.push(
      `检测到 ~/.gemini/config/skills/ 存在同名独立副本（${preview}${suffix}${diffNote}），可能遮蔽仓库最新版；建议先备份后再清理。`
    );
  }

  // 5. 全量恢复后自动执行同步自检
  report.selfCheck = runVaultSyncSelfCheck(targetVault, {
    mode: "pull",
    checkRemote,
    expectedRemoteHead,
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

export function gitPushVaultBackup({ vaultDir, remoteUrl, userName, userEmail }) {
  const currentIdentity = getGlobalGitIdentity();
  if (!currentIdentity.gitInstalled) {
    throw new Error("未检测到 Git 命令，请先在本机安装 Git 并重启面板后再推送。");
  }

  const inputName = String(userName || "").trim();
  const inputEmail = String(userEmail || "").trim();
  if (inputName || inputEmail) {
    if (!inputName || !inputEmail) {
      throw new Error("全局 Git 用户名（user.name）和邮箱（user.email）需同时填写完整后再配置或推送。");
    }
    if (inputName !== currentIdentity.userName || inputEmail !== currentIdentity.userEmail) {
      setGlobalGitIdentity({ userName: inputName, userEmail: inputEmail });
    }
  }

  const verifiedIdentity = getGlobalGitIdentity();
  if (!verifiedIdentity.configured) {
    throw new Error("尚未配置全局 Git 身份（user.name 和 user.email），请先在上方填写并执行配置后再推送到 GitHub。");
  }

  const targetVault = normalizeFsPath(vaultDir);
  const snapshot = createVaultSyncSnapshot(targetVault);

  if (!fs.existsSync(path.join(targetVault, ".git"))) {
    runGit(["-C", targetVault, "init", "-b", "main"], { actionLabel: "初始化 Git 仓库", timeout: 15000 });
  }

  const resolvedUrl = resolveGitRemoteUrl(remoteUrl);
  if (resolvedUrl) {
    try {
      runGit(["-C", targetVault, "remote", "set-url", "origin", resolvedUrl], {
        actionLabel: "更新 Git 远程仓库地址",
        timeout: 10000,
      });
    } catch {
      runGit(["-C", targetVault, "remote", "add", "origin", resolvedUrl], {
        actionLabel: "绑定 Git 远程仓库地址",
        timeout: 10000,
      });
    }
  }

  let actualRemote = "";
  try {
    actualRemote = runGit(["-C", targetVault, "remote", "get-url", "origin"], {
      actionLabel: "读取远程仓库地址",
      timeout: 5000,
    });
  } catch {
    actualRemote = "";
  }
  if (!actualRemote) {
    throw new Error("请先填写你的 GitHub 私有备份仓库地址（如 用户名/my-skills-backup 或完整仓库 URL）。");
  }

  runGit(["-C", targetVault, "add", "-A"], { actionLabel: "暂存仓库文件", timeout: 60000 });
  const status = runGit(["-C", targetVault, "status", "--short"], { actionLabel: "检查仓库变更", timeout: 20000 });
  if (status) {
    const msg = `sync: backup skills & plugins (${new Date().toISOString().slice(0, 19)})`;
    runGit(["-C", targetVault, "commit", "-m", msg], { actionLabel: "提交备份快照", timeout: 60000 });
  }

  let hasHead = false;
  try {
    execFileSync("git", ["-C", targetVault, "rev-parse", "--verify", "HEAD"], {
      stdio: "ignore",
      timeout: 5000,
    });
    hasHead = true;
  } catch {
    hasHead = false;
  }
  if (!hasHead) {
    throw new Error("本地仓库没有任何可提交的备份文件，无法推送到远端。");
  }

  runGit(["-C", targetVault, "branch", "-M", "main"], { actionLabel: "切换本地主分支为 main", timeout: 10000 });
  runGit(["-C", targetVault, "push", "-u", "origin", "main"], {
    actionLabel: "推送到 GitHub",
    timeout: 240000,
    nonInteractive: true,
    network: true,
  });

  const localHead = getGitHeadCommit(targetVault);
  const remoteHead = getGitRemoteBranchHead(targetVault, "main") || getGitRefCommit(targetVault, "refs/remotes/origin/main");
  const selfCheck = runVaultSyncSelfCheck(targetVault, {
    mode: "push",
    checkRemote: false,
    expectedRemoteHead: remoteHead,
  });

  return {
    pushed: true,
    snapshot,
    hadChanges: Boolean(status),
    remoteUrl: actualRemote,
    userName: verifiedIdentity.userName,
    userEmail: verifiedIdentity.userEmail,
    pushedAt: new Date().toISOString(),
    localHead: localHead ? localHead.slice(0, 7) : "",
    remoteHead: remoteHead ? remoteHead.slice(0, 7) : "",
    selfCheck,
  };
}

export function gitPullVaultBackup({
  remoteUrl,
  targetDir,
  dataDir,
  autoRestore = true,
  updateExisting = true,
  autoStash = false,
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
        const preview = dirty.sample.join("、");
        const more = dirty.count > dirty.sample.length ? " 等" : "";
        throw new Error(
          `本地仓库存在 ${dirty.count} 项未提交变更，无法直接执行全量拉取。\n示例：${preview}${more}\n请先提交或清理这些改动，或勾选「拉取前自动暂存本地未提交改动」后重试。`
        );
      }
      const stashMsg = `skill-vault auto-stash before pull (${new Date().toISOString().slice(0, 19)})`;
      runGit(["-C", dest, "stash", "push", "-u", "-m", stashMsg], {
        actionLabel: "自动暂存本地未提交改动",
        timeout: 30000,
      });
      stashRef = "stash@{0}";
    }

    if (resolvedUrl) {
      try {
        runGit(["-C", dest, "remote", "set-url", "origin", resolvedUrl], {
          actionLabel: "更新远程仓库地址",
          timeout: 10000,
        });
      } catch {
        runGit(["-C", dest, "remote", "add", "origin", resolvedUrl], {
          actionLabel: "绑定远程仓库地址",
          timeout: 10000,
        });
      }
    }

    try {
      // 全量拉取前先执行 fetch --prune，刷新远端全部引用与最新提交
      runGit(["-C", dest, "fetch", "origin", "--prune"], {
        actionLabel: "获取远端全量引用",
        timeout: 120000,
        nonInteractive: true,
        network: true,
      });
      branch = detectGitRemoteDefaultBranch(dest);
      remoteHead = getGitRefCommit(dest, `refs/remotes/origin/${branch}`);

      runGit(["-C", dest, "pull", "--rebase", "origin", branch], {
        actionLabel: "从 Git 全量拉取最新备份",
        timeout: 240000,
        nonInteractive: true,
        network: true,
      });
    } catch (err) {
      if (stashRef) {
        throw new Error(
          `${err.message}\n提示：拉取前暂存的本地未提交改动仍安全保存在 ${stashRef}，可用 git stash list / pop 查看或恢复。`
        );
      }
      throw err;
    }

    if (stashRef) {
      const afterHead = getGitHeadCommit(dest);
      if (beforeHead && afterHead && beforeHead === afterHead) {
        try {
          runGit(["-C", dest, "stash", "pop"], {
            actionLabel: "恢复自动暂存的本地改动",
            timeout: 30000,
          });
          stashRef = "";
        } catch (err) {
          stashWarning = `远端无新提交，但自动恢复暂存失败（${err.message}）；改动仍保留在 ${stashRef}。`;
        }
      } else {
        stashWarning = `拉取前已将 ${dirty.count} 项本地未提交改动安全暂存到 ${stashRef}（因远端有新提交，未自动 pop 以防冲突；确认后可用 git stash list / pop 查看或恢复）。`;
      }
    }
  } else {
    if (!resolvedUrl) {
      throw new Error("请输入 Git 备份仓库地址");
    }
    if (fs.existsSync(dest) && fs.readdirSync(dest).length > 0) {
      // 若当前统一仓库已有本地文件但尚未绑定 Git，先拉到临时目录再合并同步到目标目录
      const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-pull-"));
      const cloneTmp = path.join(tmpBase, "repo");
      try {
        runGit(["clone", resolvedUrl, cloneTmp], {
          actionLabel: "克隆 Git 备份仓库",
          timeout: 240000,
          nonInteractive: true,
          network: true,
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
          // ignore
        }
      }
    } else {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      runGit(["clone", resolvedUrl, dest], {
        actionLabel: "克隆 Git 备份仓库",
        timeout: 240000,
        nonInteractive: true,
        network: true,
      });
    }
    if (!getGitHeadCommit(dest)) {
      const fallbackBranch = getGitRefCommit(dest, "refs/remotes/origin/main")
        ? "main"
        : getGitRefCommit(dest, "refs/remotes/origin/master")
          ? "master"
          : "";
      if (fallbackBranch) {
        runGit(["-C", dest, "checkout", "-B", fallbackBranch, `origin/${fallbackBranch}`], {
          actionLabel: `检出远端分支 ${fallbackBranch}`,
          timeout: 30000,
        });
      }
    }
    branch = detectGitRemoteDefaultBranch(dest);
    remoteHead = getGitRefCommit(dest, `refs/remotes/origin/${branch}`) || getGitHeadCommit(dest);
  }

  saveSettings(dataDir, { vaultDir: dest });
  const report = autoRestore
    ? restoreVaultSyncToMachine(dest, dataDir, {
        updateExisting,
        checkRemote: false,
        expectedRemoteHead: remoteHead,
      })
    : null;
  const selfCheck =
    report?.selfCheck ||
    runVaultSyncSelfCheck(dest, { mode: "pull", checkRemote: false, expectedRemoteHead: remoteHead });
  if (report) {
    report.gitStashRef = stashRef;
    if (stashWarning) report.warnings.unshift(stashWarning);
  }
  return { vaultDir: dest, report, selfCheck, gitStashRef: stashRef, stashWarning };
}

// 标准 Skill 打包导出（输出完整可移植的 .zip 技能包，非提示词、非 .md 文档）
export function exportSkillPackageZip({ packIds, skillNames, targetPlatform, outputDir, vaultDir }) {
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
      throw new Error(`所选套装/技能仅限 Antigravity 使用，已禁止导出（${skipped.join(", ")}）`);
    }
    throw new Error("请至少选择 1 个可导出的通用 Skill 套装");
  }

  const platformKey = ["deepseek", "claude", "chatgpt", "other"].includes(targetPlatform)
    ? targetPlatform
    : "other";
  const platformLabelMap = {
    deepseek: "DeepSeek",
    claude: "Claude",
    chatgpt: "ChatGPT",
    other: "OtherAI",
  };
  const platformLabel = platformLabelMap[platformKey];

  const outBase = outputDir ? normalizeFsPath(outputDir) : path.join(targetVault, "_exports");
  fs.mkdirSync(outBase, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const zipFileName = `SkillPackage_${platformLabel}_${stamp}.zip`;
  const zipPath = path.join(outBase, zipFileName);

  const stageBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-pack-"));
  try {
    // Claude 原生标准：顶层直接放 <skill-name>/SKILL.md；其余平台放 skills/<skill-name>/SKILL.md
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
        description: s.description,
      });
    }

    const manifest = {
      format: "agent-skills-package/v1",
      targetPlatform: platformLabel,
      exportedAt: new Date().toISOString(),
      skillCount: manifestSkills.length,
      skills: manifestSkills,
    };
    fs.writeFileSync(path.join(stageBase, "skill-package.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

    // 优先使用 Python zipfile（UTF-8 无中文文件名乱码、跨平台且快速）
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
        "      zf.write(full, arc)",
      ].join("\n");
      execFileSync("python", ["-c", pyScript, stageBase, zipPath], { stdio: "pipe", timeout: 60000 });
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
          `Compress-Archive -Path '${stageBase.replace(/'/g, "''")}\\*' -DestinationPath '${zipPath.replace(/'/g, "''")}' -Force`,
        ],
        { stdio: "pipe", timeout: 60000 }
      );
      zipped = fs.existsSync(zipPath);
    }

    if (!zipped) {
      throw new Error("打包 .zip 压缩包失败，请确认系统安装了 Python 或 PowerShell");
    }

    const sizeBytes = fs.statSync(zipPath).size;
    return {
      zipPath,
      zipFileName,
      sizeBytes,
      targetPlatform: platformLabel,
      skillCount: selected.length,
      skippedCount: skipped.length,
      skippedSkills: skipped,
    };
  } finally {
    try {
      fs.rmSync(stageBase, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
}

export function pickFolderDialog(title = "请选择 Skill 统一仓库文件夹", initialDir = "") {
  if (process.platform === "win32") {
    const safeTitle = String(title || "请选择文件夹").replace(/'/g, "''");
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
      "if ($res -eq [System.Windows.Forms.DialogResult]::OK) { Write-Output $dlg.SelectedPath }",
    ]
      .filter(Boolean)
      .join("; ");

    const out = execFileSync(
      "powershell.exe",
      ["-NoProfile", "-STA", "-Command", psScript],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 120000 }
    ).trim();
    return { cancelled: !out, path: out };
  }

  if (process.platform === "darwin") {
    try {
      const safeTitle = String(title || "请选择文件夹").replace(/"/g, '\\"');
      const out = execFileSync(
        "osascript",
        ["-e", `POSIX path of (choose folder with prompt "${safeTitle}")`],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 120000 }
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
      timeout: 120000,
    }).trim();
    return { cancelled: !out, path: out };
  } catch {
    return { cancelled: true, path: "" };
  }
}

export function revealPathInExplorer(targetPath) {
  const norm = normalizeFsPath(targetPath);
  if (!fs.existsSync(norm)) throw new Error(`路径不存在: ${norm}`);
  if (process.platform === "win32") {
    try {
      execFileSync("explorer.exe", [`/select,${norm}`], { stdio: "ignore" });
    } catch {
      // explorer.exe often exits with code 1 even on success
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

// 跨 AI 软件导出：生成 DeepSeek / 豆包 / 通用提示词，或同步写入 Cursor / Claude Code 目录
export function buildCrossAiPrompt({ skillNames, targetPlatform, vaultDir }) {
  const targetVault = normalizeFsPath(vaultDir);
  const allSkills = scanVaultSkills(targetVault);
  const wanted = new Set(skillNames || []);
  const matched = allSkills.filter((s) => wanted.has(s.dirName));
  const selected = matched.filter((s) => s.exportable);
  const skipped = matched.filter((s) => !s.exportable).map((s) => s.dirName);

  if (selected.length === 0) {
    if (skipped.length > 0) {
      throw new Error(`所选技能均依赖 Antigravity 专属运行时/MCP，不支持跨 AI 导出（已拦截：${skipped.join(", ")}）`);
    }
    throw new Error("请至少选择 1 个可导出的通用 Skill");
  }

  const headers = {
    deepseek: `# DeepSeek 专属技能协议包（共 ${selected.length} 项）

> 使用方式：直接复制以下全部内容粘贴到 DeepSeek 的系统提示词 / 新对话首条消息，或上传导出的 \`.md\` 文件作为附件，然后直接提出你的需求即可。

你现在已装载以下 ${selected.length} 项专业技能规范。当用户的请求匹配某项技能时，请严格遵循对应技能的工作流程、输出格式与约束执行；如同时涉及多项技能，按步骤协同完成。\n`,
    doubao: `# 豆包专属技能设定文档（共 ${selected.length} 项）

> 使用方式：可将以下内容直接粘贴到豆包「创建智能体 → 人设与回复逻辑」，或直接保存为 \`.md\` 文件上传到豆包知识库 / 对话附件中。

你是已挂载以下专业技能包的中文 AI 助手。请根据用户当前任务自动启用对应技能章节的规则与步骤，高质量完成交付。\n`,
    universal: `# 通用 AI 技能提示词手册（共 ${selected.length} 项）

> 适用于 ChatGPT、Claude、Kimi、通义千问等任意支持系统提示词或附件上传的大模型平台。\n`,
  };

  const parts = [headers[targetPlatform] || headers.universal];
  parts.push("## 已装载技能目录\n");
  for (const s of selected) {
    parts.push(`- **${s.dirName}**：${s.description || "专业技能指令"}`);
  }
  parts.push("\n---\n");

  for (const s of selected) {
    let body = "";
    try {
      body = fs.readFileSync(s.skillMdPath, "utf8").replace(/\r\n/g, "\n");
      // 去掉 YAML frontmatter，让 DeepSeek / 豆包读起来更干净
      body = body.replace(/^---\n[\s\S]*?\n---\n*/, "").trim();
    } catch {
      body = s.description || "";
    }
    parts.push(`## 技能：${s.dirName}\n`);
    if (s.description) parts.push(`> 触发场景：${s.description}\n`);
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
    estTokens: estimateTokens(markdown),
  };
}

export function exportPromptToFile({ skillNames, targetPlatform, outputDir, vaultDir }) {
  const built = buildCrossAiPrompt({ skillNames, targetPlatform, vaultDir });
  const dir = outputDir ? normalizeFsPath(outputDir) : path.join(normalizeFsPath(vaultDir), "_exports");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const label = targetPlatform === "deepseek" ? "DeepSeek" : targetPlatform === "doubao" ? "Doubao" : "Universal";
  const filePath = path.join(dir, `Skill包_${label}_${stamp}.md`);
  fs.writeFileSync(filePath, built.markdown, "utf8");
  return { ...built, filePath };
}

export function syncToExternalIde({ workspacePath, skillNames, targetIde, vaultDir }) {
  const wsNorm = normalizeFsPath(workspacePath);
  if (!fs.existsSync(wsNorm)) throw new Error(`工作区目录不存在: ${wsNorm}`);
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
      const mdc = `---\ndescription: ${JSON.stringify(s.description || s.dirName)}\nalwaysApply: false\n---\n\n${body}\n`;
      fs.writeFileSync(path.join(baseDir, `skill-${s.dirName}.mdc`), mdc, "utf8");
    }
    return { targetDir: baseDir, count: selected.length };
  }

  throw new Error(`不支持的目标工具: ${targetIde}`);
}

// === 插件自动检测更新与一键本地自更新 ===

const DEFAULT_PLUGIN_REPO_URL = "https://github.com/dengouxiong-source/skill-vault.git";
const UPDATE_CACHE_TTL_MS = 30 * 60 * 1000;

export function getPluginRootDir() {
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
    repoUrl,
  };
}

export function checkPluginSelfUpdate({ force = false } = {}) {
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
        timeout: 4000,
      }).trim();
      localCommit = localFull.slice(0, 7);
    } catch {
      localFull = "";
    }
  }

  if (!force) {
    const cached = readJsonSafe(cachePath, null);
    if (
      cached &&
      cached.checkedAt &&
      Date.now() - new Date(cached.checkedAt).getTime() < UPDATE_CACHE_TTL_MS &&
      cached.localFull === localFull &&
      cached.currentVersion === currentVersion
    ) {
      return cached;
    }
  }

  let remoteFull = "";
  let remoteCommit = "";
  let error = "";
  try {
    const out = runGit(["ls-remote", repoUrl, "refs/heads/main"], {
      actionLabel: "检查插件更新",
      timeout: 15000,
      nonInteractive: true,
      network: true,
    });
    const firstToken = out.split(/\s+/)[0] || "";
    if (/^[0-9a-f]{40}$/i.test(firstToken)) {
      remoteFull = firstToken;
      remoteCommit = firstToken.slice(0, 7);
    }
  } catch (err) {
    error = err instanceof Error ? err.message : formatGitError(err, "检查插件更新");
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
    checkedAt: new Date().toISOString(),
    error,
  };

  if (!error) {
    try {
      fs.writeFileSync(cachePath, JSON.stringify(result, null, 2) + "\n", "utf8");
    } catch {
      // ignore cache write failure
    }
  }
  return result;
}

export function runPluginSelfUpdate() {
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
        timeout: 4000,
      }).trim();
    } catch {
      previousCommit = "";
    }

    const dirty = runGit(["-C", pluginRoot, "status", "--porcelain"], {
      actionLabel: "检查插件本地修改",
      timeout: 8000,
    });
    if (dirty) {
      throw new Error("检测到插件目录存在未提交的本地修改，为避免覆盖你的改动，请先提交或清理后再执行自动更新。");
    }

    runGit(["-C", pluginRoot, "fetch", "origin", "main"], {
      actionLabel: "获取远端最新版本",
      timeout: 60000,
      nonInteractive: true,
      network: true,
    });
    runGit(["-C", pluginRoot, "pull", "--ff-only", "origin", "main"], {
      actionLabel: "更新本地 Skill 仓库插件",
      timeout: 90000,
      nonInteractive: true,
      network: true,
    });

    try {
      newCommit = execFileSync("git", ["-C", pluginRoot, "rev-parse", "--short", "HEAD"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 4000,
      }).trim();
    } catch {
      newCommit = "";
    }
  } else {
    // 非 Git 克隆安装：克隆最新仓库到临时目录并覆盖更新核心文件与预构建产物
    const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-self-update-"));
    const cloneTmp = path.join(tmpBase, "repo");
    try {
      runGit(["clone", "--depth", "1", "--branch", "main", repoUrl, cloneTmp], {
        actionLabel: "下载最新插件版本",
        timeout: 120000,
        nonInteractive: true,
        network: true,
      });
      const copyEntries = ["dist", "src", "assets", "skills", "plugin.json", "package.json", "README.md", "mcp_config.json", "hooks.json", "start-web.sh", "启动Skill仓库面板.bat"];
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
          timeout: 4000,
        }).trim();
      } catch {
        newCommit = "";
      }
    } finally {
      try {
        fs.rmSync(tmpBase, { recursive: true, force: true });
      } catch {
        // ignore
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
    updateInfo: refreshed,
  };
}

// === 上游 GitHub Skill 自动更新检测、原子拉取更新与混包安全拆分 ===

const UPSTREAM_CACHE_FILE_NAME = "upstream-updates-cache.json";
const UPSTREAM_CACHE_TTL_MS = 30 * 60 * 1000;

function getUpstreamCachePath(dataDir) {
  const dir = dataDir ? normalizeFsPath(dataDir) : path.join(getHomeGeminiDir(), "skill-vault-data");
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, UPSTREAM_CACHE_FILE_NAME);
}

function readUpstreamCache(dataDir) {
  const parsed = readJsonSafe(getUpstreamCachePath(dataDir), null);
  return {
    version: 1,
    remotes: parsed?.remotes && typeof parsed.remotes === "object" ? parsed.remotes : {},
  };
}

function writeUpstreamCache(dataDir, cache) {
  try {
    const file = getUpstreamCachePath(dataDir);
    fs.writeFileSync(file, JSON.stringify(cache, null, 2) + "\n", "utf8");
  } catch {
    // ignore cache write errors
  }
}

async function queryGitRemoteHead(repoUrl, branch = "") {
  const refsToTry = branch ? [`refs/heads/${branch}`, "HEAD"] : ["HEAD"];
  let lastErr = null;

  for (const ref of refsToTry) {
    try {
      const { stdout } = await runGitAsync(["ls-remote", repoUrl, ref], {
        timeout: 15000,
        maxBuffer: 2 * 1024 * 1024,
        nonInteractive: true,
        network: true,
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
    error: lastErr ? formatGitError(lastErr, "检测上游更新") : "未能解析远端最新提交",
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

export async function checkUpstreamSkillUpdates({
  vaultDir,
  dataDir,
  packId = "",
  extDirName = "",
  force = false,
  includeOfficial = false,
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

  const targetPacks =
    extDirName && !packId
      ? []
      : packs.filter((p) => {
          if (packId) return p.id === packId;
          if (!includeOfficial && officialDirSet.has(p.id)) return false;
          return Array.isArray(p.upstreamSources) && p.upstreamSources.length > 0;
        });

  const targetExts =
    packId && !extDirName
      ? []
      : installedExtensions.filter((e) => {
          if (e.dirName === "skill-vault" || e.isOfficial || !e.upstreamSource) return false;
          if (extDirName) return e.dirName === extDirName;
          return !visiblePackIdSet.has(e.dirName);
        });

  const cache = readUpstreamCache(dataDir);
  const now = Date.now();
  const uniqueRemotes = new Map();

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
    const fresh =
      !force &&
      cached &&
      cached.checkedAt &&
      !cached.error &&
      cached.remoteCommit &&
      now - new Date(cached.checkedAt).getTime() < UPSTREAM_CACHE_TTL_MS;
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
        checkedAt: new Date().toISOString(),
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
      const remote = cache.remotes[remoteKey] || { remoteCommit: "", remoteCommitShort: "", error: "尚未检测", checkedAt: "" };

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
        hasUpdate: status === "update-available",
      });
    }

    const packStatus = packHasUpdate
      ? "update-available"
      : packHasUntracked
      ? "untracked"
      : packHasError
      ? "error"
      : "up-to-date";

    packStatuses[p.id] = {
      packId: p.id,
      title: p.title,
      status: packStatus,
      hasUpdate: packHasUpdate,
      hasUntracked: packHasUntracked,
      hasError: packHasError,
      isMixedGithubPack: Boolean(p.isMixedGithubPack),
      sources: sourceResults,
    };
  }

  for (const ext of targetExts) {
    const src = ext.upstreamSource;
    if (!src) continue;
    totalSources++;
    const remoteKey = `${src.repoUrl}|${src.branch || "HEAD"}`;
    const remote = cache.remotes[remoteKey] || { remoteCommit: "", remoteCommitShort: "", error: "尚未检测", checkedAt: "" };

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
      hasError: status === "error",
    };
  }

  return {
    checkedAt: new Date().toISOString(),
    summary: {
      totalPacks: targetPacks.length,
      totalExtensions: targetExts.length,
      totalSources,
      updateCount,
      untrackedCount,
      upToDateCount,
      errorCount,
    },
    packs: packStatuses,
    extensions: extStatuses,
  };
}

export async function updatePackFromUpstream({
  vaultDir,
  dataDir,
  packId,
  sourceKey = "",
  includeNewSkills = true,
} = {}) {
  const safePackId = String(packId || "").trim();
  if (!safePackId) throw new Error("缺少要更新的套装 ID");

  const targetVault = normalizeFsPath(vaultDir);
  const skills = scanVaultSkills(targetVault);
  const vaultSkillSet = new Set(skills.map((s) => s.dirName));
  const installedExtensions = scanInstalledExtensions(vaultSkillSet, targetVault);
  const packs = buildPacks(skills, [], [], targetVault, installedExtensions);
  const pack = packs.find((p) => p.id === safePackId);
  if (!pack) throw new Error(`未找到套装：${safePackId}`);

  const sources = (pack.upstreamSources || []).filter((s) => (!sourceKey ? true : s.sourceKey === sourceKey));
  if (sources.length === 0) {
    throw new Error(`套装「${pack.title}」未关联可更新的 GitHub 上游仓库`);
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
    pluginNote = "仅更新了统一仓库内的 Skill 文件；原扩展含 MCP/原生程序或属官方插件，未改动其插件本体目录。";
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
        timeout: 150000,
        maxBuffer: 4 * 1024 * 1024,
        nonInteractive: true,
        network: true,
      });

      const { stdout: headOut } = await execFileAsync("git", ["-C", cloneDir, "rev-parse", "HEAD"], {
        encoding: "utf8",
        timeout: 5000,
      });
      const headCommit = String(headOut || "").trim();

      const searchRoot = src.subpath ? path.join(cloneDir, src.subpath) : cloneDir;
      if (!fs.existsSync(searchRoot)) {
        throw new Error(`上游仓库中未找到路径：${src.subpath}`);
      }

      let foundDirs = findSkillDirsRecursive(searchRoot, 4);
      if (src.skillFilter) {
        const wanted = new Set(
          src.skillFilter
            .split(/[,\s]+/)
            .map((x) => x.trim().toLowerCase())
            .filter(Boolean)
        );
        foundDirs = foundDirs.filter((d) => wanted.has(path.basename(d).toLowerCase()));
      }

      if (foundDirs.length === 0) {
        throw new Error("上游仓库未扫描到有效 SKILL.md，已中止更新以保护本地仓库");
      }

      const upstreamByLower = new Map();
      for (const d of foundDirs) {
        upstreamByLower.set(path.basename(d).toLowerCase(), d);
      }

      const nowIso = new Date().toISOString();
      const srcUpdated = [];
      const srcAdded = [];
      const srcUnchanged = [];
      const srcMissing = [];
      let matchedExistingCount = 0;

      // 1. 更新当前套装中归属于该上游源的已有 Skill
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
              pluginNote =
                pluginNote ||
                `统一仓库已更新成功；部分插件镜像目录正被系统占用（${syncErr?.code || "锁定"}），重启 Antigravity 后重试同步即可。`;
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
          installType: prev.installType || (src.sourceKind === "github" ? "github" : "imported"),
        };
      }

      // 2. 若是整仓直接从 GitHub 安装（无单技能 subpath 且无 skillFilter），自动吸收上游新增 Skill
      const trackedLowerSet = new Set(src.skillNames.map((n) => n.toLowerCase()));
      if (includeNewSkills && src.sourceKind === "github" && !src.subpath && !src.skillFilter) {
        for (const upstreamDir of foundDirs) {
          const dirName = path.basename(upstreamDir);
          if (trackedLowerSet.has(dirName.toLowerCase())) continue;

          const existingReg = registry.skills[dirName];
          const destDir = path.join(targetVault, dirName);
          if (
            (existingReg && existingReg.source && existingReg.source !== safePackId) ||
            (fs.existsSync(destDir) && !existingReg)
          ) {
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
              pluginNote =
                pluginNote ||
                `统一仓库已新增成功；部分插件镜像目录正被系统占用（${syncErr?.code || "锁定"}），重启 Antigravity 后重试同步即可。`;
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
            installType: "github",
          };
          srcAdded.push(dirName);
          addedSkills.push(dirName);
        }
      }

      if (matchedExistingCount === 0 && srcAdded.length === 0) {
        throw new Error(
          `上游仓库 ${src.repoSlug} 中未找到与本地匹配的技能目录，已中止覆盖以保护现有文件`
        );
      }

      saveVaultRegistry(targetVault, registry);

      const remoteKey = `${src.repoUrl}|${src.branch || "HEAD"}`;
      cache.remotes[remoteKey] = {
        remoteKey,
        remoteCommit: headCommit,
        remoteCommitShort: headCommit.slice(0, 7),
        error: "",
        checkedAt: nowIso,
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
        missingUpstream: srcMissing,
      });
    } catch (err) {
      const msg =
        err?.stderr || err?.cmd || err?.code === "ENOENT"
          ? formatGitError(err, "拉取上游更新")
          : err?.message || "拉取上游更新失败";
      errors.push(`${src.repoSlug}: ${msg}`);
    } finally {
      try {
        fs.rmSync(tmpBase, { recursive: true, force: true });
      } catch {
        // ignore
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
    upstreamCheck,
  };
}

const PRESERVED_EXT_TOP_ENTRIES = new Set([
  ".git",
  "node_modules",
  "config.json",
  "backups",
  ".bundle-cache",
  ".daemon.pid",
  "daemon.log",
  ".patched-shortcuts.json",
  ".agy-market-receipt.json",
  "repo-meta.json",
]);

function isPreservedLocalFileName(name) {
  const lower = String(name || "").toLowerCase();
  return (
    lower === ".ds_store" ||
    lower === "thumbs.db" ||
    lower.endsWith(".pid") ||
    lower.endsWith(".log") ||
    lower.includes(".local.") ||
    lower.startsWith(".staging-") ||
    lower.startsWith(".rollback-")
  );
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

export async function updateExtensionFromUpstream({
  vaultDir,
  dataDir,
  extDirName,
} = {}) {
  const safeDir = String(extDirName || "").trim();
  if (!safeDir) throw new Error("缺少要更新的扩展标识");
  if (safeDir === "skill-vault") throw new Error("Skill 仓库自身请点击右上角版本号按钮执行自更新");

  const targetVault = normalizeFsPath(vaultDir);
  const skills = scanVaultSkills(targetVault);
  const vaultSkillSet = new Set(skills.map((s) => s.dirName));
  const installedExtensions = scanInstalledExtensions(vaultSkillSet, targetVault);
  const ext = installedExtensions.find((e) => e.dirName === safeDir);
  if (!ext) throw new Error(`未找到已安装的扩展：${safeDir}`);
  if (ext.isOfficial) throw new Error(`「${ext.title}」为官方市场插件，请通过 Antigravity 官方插件市场更新`);

  const src = ext.upstreamSource;
  if (!src) {
    throw new Error(`「${ext.title}」未关联可更新的原 GitHub 作者仓库`);
  }

  const backupRepoKey = getVaultBackupRepoKey(targetVault);
  if (backupRepoKey && src.repoKey === backupRepoKey) {
    throw new Error("已拦截：个人 Skill 备份仓库仅用于备份，不作为上游作者源拉取更新");
  }

  const registry = loadVaultRegistry(targetVault);
  const cache = readUpstreamCache(dataDir);
  const nowIso = new Date().toISOString();
  let headCommit = "";
  let updatedFilesCount = 0;
  let note = "";

  const isGitInstall = fs.existsSync(path.join(ext.pluginPath, ".git"));
  if (isGitInstall) {
    const dirty = runGit(["-C", ext.pluginPath, "status", "--porcelain"], {
      actionLabel: "检查扩展本地修改",
      timeout: 8000,
    });
    if (dirty) {
      throw new Error(`检测到「${ext.title}」目录存在未提交的本地修改，为保护本地改动已中止更新`);
    }
    const prevHead = readLocalExtensionCommit(ext.pluginPath);
    const pullArgs = ["-C", ext.pluginPath, "pull", "--ff-only", "origin"];
    if (src.branch) pullArgs.push(src.branch);
    runGit(pullArgs, {
      actionLabel: `拉取「${ext.title}」GitHub 更新`,
      timeout: 120000,
      nonInteractive: true,
      network: true,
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
        timeout: 150000,
        maxBuffer: 4 * 1024 * 1024,
        nonInteractive: true,
        network: true,
      });

      const { stdout: headOut } = await execFileAsync("git", ["-C", cloneDir, "rev-parse", "HEAD"], {
        encoding: "utf8",
        timeout: 5000,
      });
      headCommit = String(headOut || "").trim();

      const candidateRoots = [
        cloneDir,
        path.join(cloneDir, ext.dirName),
        path.join(cloneDir, "plugins", ext.dirName),
      ];
      const sourceRoot = candidateRoots.find((r) => fs.existsSync(path.join(r, "plugin.json")));
      if (!sourceRoot) {
        throw new Error(`上游仓库 ${src.repoSlug} 中未找到 plugin.json，已中止覆盖以保护本地扩展`);
      }

      const localHasBuiltDist = dirHasJsFiles(path.join(ext.pluginPath, "dist"));
      const remoteHasBuiltDist = dirHasJsFiles(path.join(sourceRoot, "dist"));
      if (localHasBuiltDist && !remoteHasBuiltDist) {
        throw new Error(
          `上游仓库 ${src.repoSlug} 未附带预构建 dist 产物，为避免损坏本地扩展已中止覆盖；请点击「打开」按作者仓库说明升级`
        );
      }

      updatedFilesCount = syncPluginDirPreservingLocal(sourceRoot, ext.pluginPath, true);
      if (updatedFilesCount > 0 && (ext.hasMcp || ext.hasSidecars)) {
        note = "已保留本地配置与运行数据；若扩展含 MCP 或侧边栏守护进程，重启 Antigravity 后将完整生效。";
      }
    } finally {
      try {
        fs.rmSync(tmpBase, { recursive: true, force: true });
      } catch {
        // ignore
      }
    }
  }

  registry.extensionUpstream = registry.extensionUpstream || {};
  registry.extensionUpstream[ext.dirName] = {
    repoSlug: src.repoSlug,
    originUrl: src.originUrl,
    branch: src.branch || "",
    commit: headCommit,
    updatedAt: nowIso,
  };
  saveVaultRegistry(targetVault, registry);

  if (headCommit) {
    const remoteKey = `${src.repoUrl}|${src.branch || "HEAD"}`;
    cache.remotes[remoteKey] = {
      remoteKey,
      remoteCommit: headCommit,
      remoteCommitShort: headCommit.slice(0, 7),
      error: "",
      checkedAt: nowIso,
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
    upstreamCheck,
  };
}

export async function updateAllUpstreamSkills({
  vaultDir,
  dataDir,
  includeUntracked = false,
} = {}) {
  const targetVault = normalizeFsPath(vaultDir);
  const check = await checkUpstreamSkillUpdates({ vaultDir: targetVault, dataDir, force: true });
  const targetPackIds = Object.values(check.packs || {})
    .filter((p) => p.hasUpdate || (includeUntracked && p.hasUntracked))
    .map((p) => p.packId);
  const targetExtDirs = Object.values(check.extensions || {})
    .filter((e) => e.hasUpdate || (includeUntracked && e.hasUntracked))
    .map((e) => e.extDirName);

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
      errors.push(`${pid}: ${err?.message || "更新失败"}`);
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
      errors.push(`${dir}: ${err?.message || "更新失败"}`);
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
    upstreamCheck: finalCheck,
  };
}

export function splitMixedPack({ vaultDir, packId }) {
  const safePackId = String(packId || "").trim();
  if (!safePackId) throw new Error("缺少要拆分的套装 ID");

  const targetVault = normalizeFsPath(vaultDir);
  const skills = scanVaultSkills(targetVault);
  const packSkills = skills.filter((s) => (s.source || "manual") === safePackId);
  if (packSkills.length === 0) throw new Error(`未找到套装：${safePackId}`);

  const repoGroups = new Map();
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
        latestInstalledAt: "",
      };
      repoGroups.set(parsed.repoKey, grp);
    }
    grp.skills.push(s);
    const ts = s.installedAt || "";
    if (ts > grp.latestInstalledAt) grp.latestInstalledAt = ts;
  }

  if (repoGroups.size < 2) {
    throw new Error("该套装并未混合多个不同的 GitHub 仓库，无需拆分");
  }

  const registry = loadVaultRegistry(targetVault);
  const existingAlias = registry.packAliases[safePackId] || {};
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  const oldPluginDir = path.join(pluginsRoot, safePackId);
  const oldPluginManifest = fs.existsSync(oldPluginDir)
    ? readJsonSafe(path.join(oldPluginDir, "plugin.json"), {})
    : {};
  const oldPluginRepo = tryParseGitHubInput(oldPluginManifest.repository || "");
  const canSplitPlugin = isSafePureSkillPluginDir(oldPluginDir);

  // 决定哪个仓库继承原来的自定义中文名称（优先匹配旧 plugin.json.repository 或备注中出现的 repoSlug）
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
    primaryRepoKey = Array.from(repoGroups.values()).sort((a, b) =>
      b.latestInstalledAt.localeCompare(a.latestInstalledAt)
    )[0].repoKey;
  }

  const usedSourceIds = new Set(
    Object.values(registry.skills || {})
      .map((v) => v?.source)
      .filter((s) => s && s !== safePackId)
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
    const description =
      isPrimary && existingAlias.description
        ? existingAlias.description
        : `来自 GitHub（${grp.repoSlug}）的多技能套装，共 ${grp.skills.length} 个 Skill。`;

    registry.packAliases[newPackId] = { title, description };

    for (const s of grp.skills) {
      const prev = registry.skills[s.dirName] || {};
      registry.skills[s.dirName] = {
        ...prev,
        source: newPackId,
        repoSlug: grp.repoSlug,
      };
    }

    if (canSplitPlugin && grp.skills.length > 1) {
      const skillDirs = grp.skills
        .map((s) => path.join(targetVault, s.dirName))
        .filter((d) => fs.existsSync(path.join(d, "SKILL.md")));
      if (skillDirs.length > 0) {
        const res = packageMultiSkillsAsAntigravityPlugin({
          cloneDir: "",
          skillDirs,
          pluginDirName: newPackId,
          displayName: title,
          description,
          repositoryUrl: grp.displayUrl,
          enableGlobally: !oldPluginManifest.disabled,
        });
        createdPluginDirs.push(res.pluginDir);
      }
    }

    createdPacks.push({
      packId: newPackId,
      title,
      repoSlug: grp.repoSlug,
      skillCount: grp.skills.length,
    });
  }

  // 若原有旧混包下没有残余非 GitHub Skill，清理旧 packAlias 与旧混合插件目录
  if (nonGithubSkills.length === 0) {
    if (!createdPacks.some((p) => p.packId === safePackId)) {
      delete registry.packAliases[safePackId];
    }
    if (
      canSplitPlugin &&
      createdPluginDirs.length > 0 &&
      !createdPluginDirs.some((d) => samePath(d, oldPluginDir)) &&
      createdPluginDirs.every((d) => fs.existsSync(path.join(d, "plugin.json")))
    ) {
      try {
        fs.rmSync(oldPluginDir, { recursive: true, force: true });
      } catch {
        // ignore old plugin cleanup failure
      }
    }
  }

  saveVaultRegistry(targetVault, registry);
  return { originalPackId: safePackId, createdPacks };
}
