// C:/Users/ADMIN/.gemini/config/plugins/skill-vault/src/session-hook.mjs
import fs2 from "node:fs";
import path2 from "node:path";

// C:/Users/ADMIN/.gemini/config/plugins/skill-vault/src/vault-core.mjs
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
var execFileAsync = promisify(execFile);
var VAULT_LINK_DIR_NAME = "skill-vault-link";
var VAULT_LINK_TILDE_PATH = `~/.gemini/${VAULT_LINK_DIR_NAME}`;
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
function readWorkspaceSkillsConfig(workspacePath, vaultDir) {
  if (!workspacePath) {
    return { exists: false, enabledSkills: [], otherEntriesCount: 0, configPath: "" };
  }
  const configPath = path.join(normalizeFsPath(workspacePath), ".agents", "skills.json");
  return readSkillsJsonAt(configPath, vaultDir);
}
function getGlobalSkillsJsonPath() {
  return path.join(getHomeGeminiDir(), "config", "skills.json");
}
function readGlobalSkillsConfig(vaultDir) {
  return readSkillsJsonAt(getGlobalSkillsJsonPath(), vaultDir);
}
var UPDATE_CACHE_TTL_MS = 30 * 60 * 1e3;
var UPSTREAM_CACHE_TTL_MS = 30 * 60 * 1e3;

// C:/Users/ADMIN/.gemini/config/plugins/skill-vault/src/session-hook.mjs
function readStdin() {
  try {
    return fs2.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}
function main() {
  const raw = readStdin();
  let payload = {};
  try {
    payload = raw ? JSON.parse(raw) : {};
  } catch {
    payload = {};
  }
  const dataDir = resolveDataDir();
  const settings = loadSettings(dataDir);
  try {
    ensureVaultLink(settings.vaultDir);
  } catch {
  }
  const wsPath = Array.isArray(payload.workspacePaths) && payload.workspacePaths[0] || payload.cwd || "";
  if (!wsPath) {
    process.stdout.write(JSON.stringify({}));
    return;
  }
  recordWorkspace(dataDir, wsPath);
  const wsCfg = readWorkspaceSkillsConfig(wsPath, settings.vaultDir);
  const glCfg = readGlobalSkillsConfig(settings.vaultDir);
  const wsName = path2.basename(wsPath) || wsPath;
  const parts = [];
  if (wsCfg.enabledSkills.length > 0) {
    const preview = wsCfg.enabledSkills.length <= 5 ? wsCfg.enabledSkills.map((s) => `\`${s}\``).join("\u3001") : `${wsCfg.enabledSkills.slice(0, 5).map((s) => `\`${s}\``).join("\u3001")} \u7B49 ${wsCfg.enabledSkills.length} \u4E2A`;
    parts.push(`\u5DE5\u4F5C\u533A\u5DF2\u542F\u7528 **${wsCfg.enabledSkills.length}** \u4E2A\uFF08${preview}\uFF09`);
  } else {
    parts.push("\u5F53\u524D\u5DE5\u4F5C\u533A\u672A\u542F\u7528\u4ED3\u5E93\u6280\u80FD");
  }
  if (glCfg.enabledSkills.length > 0) {
    parts.push(`\u5168\u5C40\u5E38\u9A7B **${glCfg.enabledSkills.length}** \u4E2A`);
  }
  const md = `**Skill \u4ED3\u5E93**\uFF08\`${wsName}\`\uFF09\uFF1A${parts.join(" \xB7 ")} \xB7 \u53EF\u5728\u53F3\u4FA7\u8FB9\u680F \`+\` \u6216\u5DE6\u4FA7\u5BFC\u822A\u6253\u5F00 **Skill \u4ED3\u5E93** \u4E00\u952E\u6309\u5957\u88C5\u5F00\u5173`;
  const out = {
    injectSteps: [
      {
        systemMessage: {
          systemMessage: "",
          metadata: {
            user_markdown: md
          }
        }
      }
    ]
  };
  process.stdout.write(JSON.stringify(out));
}
try {
  main();
} catch {
  process.stdout.write(JSON.stringify({}));
}
