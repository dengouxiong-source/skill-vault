import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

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
    title: "独立自定义技能",
    description: "从全局散装目录导入或单独添加的独立 Skill。",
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
  };
}

export function saveVaultRegistry(vaultDir, registry) {
  fs.mkdirSync(vaultDir, { recursive: true });
  const file = path.join(vaultDir, ".vault-registry.json");
  fs.writeFileSync(file, JSON.stringify(registry, null, 2), "utf8");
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
  const result = { name: fallbackName, description: "" };
  if (!mdText) return result;
  const normalized = mdText.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return result;

  const lines = match[1].split("\n");
  let currentKey = null;
  let blockMode = null;
  let blockLines = [];

  const flushBlock = () => {
    if (currentKey && blockLines.length > 0) {
      const joined =
        blockMode === "folded"
          ? blockLines.map((l) => l.trim()).join(" ").trim()
          : blockLines.join("\n").trim();
      if (currentKey === "name" && joined) result.name = joined;
      if (currentKey === "description") result.description = joined;
    }
    currentKey = null;
    blockMode = null;
    blockLines = [];
  };

  for (const line of lines) {
    if (currentKey && (line.startsWith("  ") || line.startsWith("\t") || line.trim() === "")) {
      blockLines.push(line.replace(/^\s+/, ""));
      continue;
    }
    flushBlock();

    const kv = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    const rawVal = kv[2].trim();
    if (key !== "name" && key !== "description") continue;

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

export function scanInstalledExtensions(vaultSkillSet = new Set()) {
  const pluginsRoot = path.join(getHomeGeminiDir(), "config", "plugins");
  const agyBin = findAgyCliPath();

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

    extensions.push({
      dirName,
      name: manifest.name || dirName,
      cliName: cliInfo?.name || manifest.name || dirName,
      title: builtin.title || manifest.displayName || manifest.name || dirName,
      description: builtin.description || manifest.description || "",
      rawDescription: manifest.description || "",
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
      descChars: desc.length,
      estTokens,
      source,
      installType: regInfo.installType || "local",
      originUrl: regInfo.originUrl || regInfo.originPath || "",
      installedAt: regInfo.installedAt || "",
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

    const skillOriginGithub = packSkills.map((s) => normalizeGithubUrl(s.originUrl)).find(Boolean) || "";
    const githubUrl =
      ext?.githubUrl || skillOriginGithub || normalizeGithubUrl(sourceId) || "";

    packs.push({
      id: sourceId,
      title,
      description,
      originalTitle,
      originalDisplayTitle,
      originalDescription,
      githubUrl,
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
  const raw = String(input || "").trim();
  const shorthand = raw.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?$/);
  if (shorthand) {
    return {
      repoUrl: `https://github.com/${shorthand[1]}/${shorthand[2]}.git`,
      repoSlug: `${shorthand[1]}/${shorthand[2]}`,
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
  return {
    repoUrl: `https://github.com/${owner}/${repo}.git`,
    repoSlug: `${owner}/${repo}`,
    branch,
    subpath,
  };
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
    execFileSync("git", args, { stdio: "pipe", timeout: 90000 });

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
    let packagedPlugin = null;
    const repoShortName = parsed.repoSlug.split("/")[1] || parsed.repoSlug;
    let groupId = parsed.repoSlug;
    const finalDisplayTitle =
      (packName && packName.trim()) ||
      repoPluginMeta?.displayName ||
      repoPluginMeta?.name ||
      parsed.repoSlug;
    const finalDesc =
      repoPluginMeta?.description || `来自 GitHub（${parsed.repoSlug}）的多技能套装，共 ${skillDirs.length} 个 Skill。`;

    if (packageAsPlugin && skillDirs.length > 1) {
      packagedPlugin = packageMultiSkillsAsAntigravityPlugin({
        cloneDir,
        skillDirs,
        pluginDirName: repoPluginMeta?.name || repoShortName,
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

    const installed = [];
    for (const srcDir of skillDirs) {
      const dirName = path.basename(srcDir);
      const destDir = path.join(targetVault, dirName);
      if (fs.existsSync(destDir)) fs.rmSync(destDir, { recursive: true, force: true });
      copyDirFiltered(srcDir, destDir);
      registry.skills[dirName] = {
        source: groupId,
        originUrl: input.trim(),
        installedAt: new Date().toISOString(),
        installType: "github",
      };
      installed.push(dirName);
    }

    saveVaultRegistry(targetVault, registry);
    ensureVaultLink(targetVault);
    return { installed, packId: groupId, packagedPlugin };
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

export function removeSkillFromVault(skillName, vaultDir, workspacePath) {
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
  return { removed: safeName };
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

  // 1. 删除统一仓库里的全部 Skill 文件夹
  for (const dirName of toRemove) {
    const targetDir = path.join(targetVault, dirName);
    if (samePath(path.dirname(targetDir), targetVault) && fs.existsSync(targetDir)) {
      fs.rmSync(targetDir, { recursive: true, force: true });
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

export function getSyncInfo(vaultDir) {
  const targetVault = normalizeFsPath(vaultDir);
  const manifestPath = path.join(targetVault, ".vault-sync-manifest.json");
  const manifest = readJsonSafe(manifestPath, null);
  let gitRemote = "";
  let isGitRepo = fs.existsSync(path.join(targetVault, ".git"));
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
  }
  return {
    hasSnapshot: Boolean(manifest),
    updatedAt: manifest?.updatedAt || "",
    sourceHost: manifest?.sourceHost || "",
    pluginsCount: Array.isArray(manifest?.plugins) ? manifest.plugins.length : 0,
    globalSkillsCount: Array.isArray(manifest?.globalSkills) ? manifest.globalSkills.length : 0,
    deletedPluginsCount: Array.isArray(manifest?.deletedPlugins) ? manifest.deletedPlugins.length : 0,
    isGitRepo,
    gitRemote,
  };
}

export function createVaultSyncSnapshot(vaultDir, customOutputDir = "") {
  const targetVault = normalizeFsPath(vaultDir);
  fs.mkdirSync(targetVault, { recursive: true });
  const backupRoot = path.join(targetVault, "_plugins_backup");
  fs.mkdirSync(backupRoot, { recursive: true });

  const prevManifest = readJsonSafe(path.join(targetVault, ".vault-sync-manifest.json"), {});
  const prevDeleted = new Set(Array.isArray(prevManifest?.deletedPlugins) ? prevManifest.deletedPlugins : []);

  const skills = scanVaultSkills(targetVault);
  const vaultSkillSet = new Set(skills.map((s) => s.dirName));
  const exts = scanInstalledExtensions(vaultSkillSet).filter((e) => e.dirName !== "skill-vault");
  const glCfg = readGlobalSkillsConfig(targetVault);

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
      copyDirFiltered(ext.pluginPath, destBackup);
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

  const manifest = {
    version: 1,
    updatedAt: new Date().toISOString(),
    sourceHost: os.hostname(),
    globalSkills: glCfg.enabledSkills || [],
    plugins: pluginEntries,
    deletedPlugins: Array.from(prevDeleted).sort(),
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

  return {
    savedDir,
    pluginsCount: pluginEntries.length,
    globalSkillsCount: manifest.globalSkills.length,
    deletedPluginsCount: manifest.deletedPlugins.length,
    updatedAt: manifest.updatedAt,
  };
}

export function restoreVaultSyncToMachine(vaultDir, dataDir) {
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
    installedOfficial: [],
    toggledStates: 0,
    deletedCleaned: [],
    globalSkillsRestored: 0,
    warnings: [],
  };

  if (!manifest) {
    report.warnings.push("未发现 .vault-sync-manifest.json 同步清单，仅完成了 Skill 仓库目录与系统联接绑定。");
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

  return report;
}

export function gitPushVaultBackup({ vaultDir, remoteUrl }) {
  const targetVault = normalizeFsPath(vaultDir);
  const snapshot = createVaultSyncSnapshot(targetVault);

  if (!fs.existsSync(path.join(targetVault, ".git"))) {
    execFileSync("git", ["-C", targetVault, "init", "-b", "main"], { stdio: "pipe", timeout: 15000 });
  }

  const trimmedRemote = String(remoteUrl || "").trim();
  if (trimmedRemote) {
    let resolvedUrl = trimmedRemote;
    if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(trimmedRemote)) {
      resolvedUrl = `https://github.com/${trimmedRemote}.git`;
    }
    try {
      execFileSync("git", ["-C", targetVault, "remote", "set-url", "origin", resolvedUrl], { stdio: "pipe" });
    } catch {
      execFileSync("git", ["-C", targetVault, "remote", "add", "origin", resolvedUrl], { stdio: "pipe" });
    }
  }

  let hasOrigin = false;
  try {
    const u = execFileSync("git", ["-C", targetVault, "remote", "get-url", "origin"], { encoding: "utf8" }).trim();
    hasOrigin = Boolean(u);
  } catch {
    hasOrigin = false;
  }
  if (!hasOrigin) {
    throw new Error("请先填写你的私有 Git 备份仓库地址（如 用户名/my-skill-backup）");
  }

  execFileSync("git", ["-C", targetVault, "add", "-A"], { stdio: "pipe", timeout: 30000 });
  const status = execFileSync("git", ["-C", targetVault, "status", "--short"], { encoding: "utf8" }).trim();
  if (status) {
    const msg = `sync: backup skills & plugins (${new Date().toISOString().slice(0, 19)})`;
    execFileSync("git", ["-C", targetVault, "commit", "-m", msg], { stdio: "pipe", timeout: 30000 });
  }
  execFileSync("git", ["-C", targetVault, "push", "-u", "origin", "main"], { stdio: "pipe", timeout: 90000 });
  return { pushed: true, snapshot, hadChanges: Boolean(status) };
}

export function gitPullVaultBackup({ remoteUrl, targetDir, dataDir, autoRestore = true }) {
  const dest = normalizeFsPath(targetDir);
  const trimmedRemote = String(remoteUrl || "").trim();

  if (fs.existsSync(path.join(dest, ".git"))) {
    execFileSync("git", ["-C", dest, "pull", "--rebase", "origin", "main"], { stdio: "pipe", timeout: 90000 });
  } else {
    if (!trimmedRemote) {
      throw new Error("请输入 Git 备份仓库地址");
    }
    let resolvedUrl = trimmedRemote;
    if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(trimmedRemote)) {
      resolvedUrl = `https://github.com/${trimmedRemote}.git`;
    }
    if (fs.existsSync(dest) && fs.readdirSync(dest).length > 0) {
      // 若当前统一仓库已有本地文件但尚未绑定 Git，先拉到临时目录再合并同步到目标目录
      const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "skill-vault-pull-"));
      const cloneTmp = path.join(tmpBase, "repo");
      try {
        execFileSync("git", ["clone", resolvedUrl, cloneTmp], { stdio: "pipe", timeout: 120000 });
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
      execFileSync("git", ["clone", resolvedUrl, dest], { stdio: "pipe", timeout: 120000 });
    }
  }

  saveSettings(dataDir, { vaultDir: dest });
  const report = autoRestore ? restoreVaultSyncToMachine(dest, dataDir) : null;
  return { vaultDir: dest, report };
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
