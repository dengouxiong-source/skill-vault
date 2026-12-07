import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from "@modelcontextprotocol/ext-apps";

interface SkillItem {
  dirName: string;
  name: string;
  description: string;
  descChars: number;
  estTokens: number;
  source: string;
  installType: string;
  originUrl: string;
  installedAt: string;
  fileCount: number;
  skillDir: string;
  skillMdPath: string;
  exportable: boolean;
  exportBlockReason: string;
}

interface PackItem {
  id: string;
  title: string;
  description: string;
  originalTitle: string;
  originalDisplayTitle: string;
  originalDescription: string;
  githubUrl?: string;
  isRenamed: boolean;
  isOfficial: boolean;
  hasInstalledPlugin: boolean;
  installedPluginCliName: string;
  skillCount: number;
  isBundle: boolean;
  wsEnabledCount: number;
  globalEnabledCount: number;
  wsState: "none" | "partial" | "all";
  globalState: "none" | "partial" | "all";
  exportableCount: number;
  exportable: boolean;
  exportBlockReason: string;
  skills: SkillItem[];
}

interface WorkspaceEntry {
  path: string;
  name: string;
  lastOpenedAt: string;
}

interface PresetItem {
  id: string;
  name: string;
  skills: string[];
}

interface ImportableItem {
  dirName: string;
  source: string;
  sourceTitle: string;
  path: string;
  inVault: boolean;
}

interface ExtensionItem {
  dirName: string;
  name: string;
  cliName: string;
  title: string;
  description: string;
  rawDescription?: string;
  githubUrl?: string;
  marketplaceSource?: string;
  isOfficial?: boolean;
  kind: string;
  enabled: boolean;
  canToggle: boolean;
  skillCount: number;
  skillNames: string[];
  allSkillsInVault: boolean;
  isPureSkillRedundant: boolean;
  hasMcp: boolean;
  hasHooks: boolean;
  hasRules: boolean;
  hasSidecars: boolean;
  pluginPath: string;
}

interface SyncInfo {
  hasSnapshot: boolean;
  updatedAt: string;
  sourceHost: string;
  pluginsCount: number;
  globalSkillsCount: number;
  deletedPluginsCount: number;
  isGitRepo: boolean;
  gitRemote: string;
}

interface SyncReport {
  restoredPlugins: string[];
  installedOfficial: string[];
  toggledStates: number;
  deletedCleaned: string[];
  globalSkillsRestored: number;
  warnings: string[];
}

interface VaultState {
  vaultDir: string;
  vaultLinkPath: string;
  activeWorkspace: string;
  workspaces: WorkspaceEntry[];
  skills: SkillItem[];
  packs: PackItem[];
  enabledSkills: string[];
  globalSkills: string[];
  workspaceConfigPath: string;
  globalConfigPath: string;
  otherEntriesCount: number;
  presets: PresetItem[];
  importables: ImportableItem[];
  installedExtensions: ExtensionItem[];
  syncInfo?: SyncInfo;
  syncSnapshot?: { savedDir: string; pluginsCount: number; globalSkillsCount: number; updatedAt: string } | null;
  syncReport?: SyncReport | null;
  installed?: string[];
  packagedPlugin?: { pluginName: string; pluginDir: string; skillCount: number } | null;
}

interface ExportZipResult {
  zipPath: string;
  zipFileName: string;
  sizeBytes: number;
  targetPlatform: string;
  skillCount: number;
  skippedCount?: number;
}

interface PendingDeleteModal {
  kind: "pack" | "extension";
  id: string;
  title: string;
  originalName: string;
  skillCount: number;
  hasInstalledPlugin: boolean;
  alsoRemoveRelated: boolean;
  countdown: number;
}

type TabKey = "global" | "workspace" | "export" | "install" | "sync";
type FilterMode = "all" | "enabled" | "disabled";
type ViewMode = "packs" | "flat";
type ExportPlatform = "deepseek" | "claude" | "chatgpt" | "other";

const ICONS = {
  global: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18"/></svg>`,
  workspace: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4.5l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/><path d="M9 13l2 2 4-4"/></svg>`,
  export: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>`,
  install: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>`,
  sync: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/><path d="M8 16l4-4 4 4"/><path d="M12 12v9"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4.5l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></svg>`,
  shieldWarn: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.8-3.4 8.3-8 9-4.6-.7-8-4.2-8-9V6l8-3z"/><path d="M12 8v4"/><circle cx="12" cy="16" r="0.8" fill="currentColor"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  search: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  zip: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l7 5z"/><path d="M14 3v5h7"/><path d="M10 12h4M10 16h4"/></svg>`,
};

const isStandaloneWeb =
  typeof window !== "undefined" &&
  window.location.protocol.startsWith("http") &&
  window.self === window.top;

const mcpApp = isStandaloneWeb ? null : new App({ name: "Skill 仓库", version: "2.3.0" }, {});

let state: VaultState | null = null;
let currentTab: TabKey = "global";
let filterMode: FilterMode = "all";
let viewMode: ViewMode = "packs";
let searchQuery = "";
let expandedPacks = new Set<string>();
let expandedGlobalPacks = new Set<string>();
let editingPackId = "";
let editPackTitle = "";
let editPackDesc = "";
let showAddWorkspace = false;
let showEditVaultDir = false;
let showSavePreset = false;
let foldSystemExts = false;
let foldGlobalPacks = false;
let foldGlobalOfficial = true;
let foldGlobalUser = true;
let foldWsOfficial = true;
let foldWsUser = true;
let busyMessage = "";
let toastText = "";
let toastKind: "ok" | "err" | "info" = "info";
let toastTimer: number | null = null;

// 3 秒倒计时整包删除弹窗状态
let deleteModal: PendingDeleteModal | null = null;
let deleteTimer: number | null = null;

// 表单状态
let newWsPath = "";
let editVaultInput = "";
let newPresetName = "";
let ghInput = "";
let ghPackName = "";
let ghFilter = "";
let ghPackageAsPlugin = true;
let ghAutoEnableWs = true;
let ghAutoEnableGlobal = false;
let localInput = "";
let localPackName = "";
let localAutoEnableWs = true;

// Skill 导出状态（直接按可导出套装勾选，导出标准 Skill .zip 包）
let exportPlatform: ExportPlatform = "deepseek";
let exportSelectedPackIds = new Set<string>();
let lastExportZip: ExportZipResult | null = null;

// 换机同步表单与报告状态
let syncRemoteUrl = "";
let syncLocalFolderInput = "";
let showSnapshotPicker = false;
let snapshotSaveMode: "current" | "custom" = "current";
let snapshotCustomDir = "";
let lastSnapshotSavedDir = "";
let lastSyncReport: SyncReport | null = null;

function escapeHtml(s: string): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function showToast(msg: string, kind: "ok" | "err" | "info" = "ok") {
  toastText = msg;
  toastKind = kind;
  const el = document.getElementById("toast");
  if (el) {
    el.className = `toast ${kind}`;
    el.textContent = msg;
  }
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastText = "";
    const t = document.getElementById("toast");
    if (t) {
      t.className = "toast hidden";
      t.textContent = "";
    }
  }, 4500);
}

function setBusy(msg: string) {
  busyMessage = msg;
  const bar = document.getElementById("busy-bar");
  if (bar) {
    bar.className = msg ? "busy-bar" : "busy-bar hidden";
    bar.textContent = msg;
  }
}

function clearDeleteTimer() {
  if (deleteTimer) {
    window.clearInterval(deleteTimer);
    deleteTimer = null;
  }
}

function openDeleteModal(modal: Omit<PendingDeleteModal, "countdown">) {
  clearDeleteTimer();
  deleteModal = { ...modal, countdown: 3 };
  render();
  deleteTimer = window.setInterval(() => {
    if (!deleteModal) {
      clearDeleteTimer();
      return;
    }
    if (deleteModal.countdown > 1) {
      deleteModal.countdown -= 1;
      updateDeleteModalButton();
    } else {
      deleteModal.countdown = 0;
      clearDeleteTimer();
      updateDeleteModalButton();
    }
  }, 1000);
}

function updateDeleteModalButton() {
  const btn = document.getElementById("confirm-delete-modal-btn") as HTMLButtonElement | null;
  if (!btn || !deleteModal) return;
  if (deleteModal.countdown > 0) {
    btn.disabled = true;
    btn.textContent = `请等待 ${deleteModal.countdown} 秒后可删除...`;
  } else {
    btn.disabled = false;
    btn.textContent = "确认彻底删除";
  }
}

function closeDeleteModal() {
  clearDeleteTimer();
  deleteModal = null;
  render();
}

async function callServer<T = VaultState>(
  name: string,
  args: Record<string, unknown>
): Promise<T | null> {
  try {
    if (isStandaloneWeb) {
      const resp = await fetch("/api/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, arguments: args }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        showToast(json.error || "操作失败", "err");
        return null;
      }
      return json.structuredContent as T;
    }

    const res = await mcpApp!.callServerTool({ name, arguments: args });
    if (res?.isError) {
      const txt =
        (res.content || [])
          .map((c: any) => (c.type === "text" ? c.text : ""))
          .join(" ") || "操作失败";
      showToast(txt, "err");
      return null;
    }
    return (res?.structuredContent as unknown as T) || null;
  } catch (err: any) {
    showToast(err?.message || "请求失败", "err");
    return null;
  }
}

function applyState(next: VaultState | null) {
  if (!next) return;
  state = next;
  editVaultInput = next.vaultDir;
  if (!syncRemoteUrl && next.syncInfo?.gitRemote) syncRemoteUrl = next.syncInfo.gitRemote;
  if (!syncLocalFolderInput) syncLocalFolderInput = next.vaultDir;
  if (next.syncSnapshot?.savedDir) lastSnapshotSavedDir = next.syncSnapshot.savedDir;
  if (next.syncReport) lastSyncReport = next.syncReport;
  const exportablePackIds = new Set(next.packs.filter((p) => p.exportable).map((p) => p.id));
  exportSelectedPackIds = new Set(
    Array.from(exportSelectedPackIds).filter((id) => exportablePackIds.has(id))
  );
  render();
}

async function refreshState(workspacePath?: string) {
  setBusy("正在同步仓库、套装与工作区状态...");
  const next = await callServer<VaultState>("app_get_state", {
    workspacePath: workspacePath ?? state?.activeWorkspace ?? undefined,
  });
  setBusy("");
  if (next) applyState(next);
}

async function saveWorkspaceSkills(nextEnabled: string[], feedback?: string) {
  if (!state?.activeWorkspace) {
    showToast("请先选择或添加一个工作区目录", "err");
    return;
  }
  const unique = Array.from(new Set(nextEnabled)).sort();
  const next = await callServer<VaultState>("app_set_workspace_skills", {
    workspacePath: state.activeWorkspace,
    enabledSkills: unique,
  });
  if (next) {
    applyState(next);
    showToast(feedback || `已保存：当前工作区已开启 ${next.enabledSkills.length} 个技能`, "ok");
  }
}

async function saveGlobalSkills(nextGlobal: string[], feedback?: string) {
  if (!state) return;
  const unique = Array.from(new Set(nextGlobal)).sort();
  const next = await callServer<VaultState>("app_set_global_skills", {
    globalSkills: unique,
    workspacePath: state.activeWorkspace || undefined,
  });
  if (next) {
    applyState(next);
    showToast(feedback || `已保存全局常驻：共 ${next.globalSkills.length} 个技能`, "ok");
  }
}

function togglePackWorkspace(pack: PackItem) {
  if (!state) return;
  const set = new Set(state.enabledSkills);
  const turningOn = pack.wsState !== "all";
  for (const s of pack.skills) {
    if (turningOn) set.add(s.dirName);
    else set.delete(s.dirName);
  }
  void saveWorkspaceSkills(
    Array.from(set),
    turningOn
      ? `已一键开启套装「${pack.title}」（${pack.skillCount} 个技能）`
      : `已一键关闭套装「${pack.title}」`
  );
}

function togglePackGlobal(pack: PackItem) {
  if (!state) return;
  const set = new Set(state.globalSkills);
  const turningOn = pack.globalState !== "all";
  for (const s of pack.skills) {
    if (turningOn) set.add(s.dirName);
    else set.delete(s.dirName);
  }
  void saveGlobalSkills(
    Array.from(set),
    turningOn
      ? `已将套装「${pack.title}」设为全局常驻`
      : `已取消套装「${pack.title}」的全局常驻`
  );
}

function toggleSingleSkillWorkspace(dirName: string) {
  if (!state) return;
  const set = new Set(state.enabledSkills);
  const on = !set.has(dirName);
  if (on) set.add(dirName);
  else set.delete(dirName);
  void saveWorkspaceSkills(Array.from(set), on ? `已开启 ${dirName}` : `已关闭 ${dirName}`);
}

function toggleSingleSkillGlobal(dirName: string) {
  if (!state) return;
  const set = new Set(state.globalSkills);
  const on = !set.has(dirName);
  if (on) set.add(dirName);
  else set.delete(dirName);
  void saveGlobalSkills(Array.from(set), on ? `已将 ${dirName} 设为全局常驻` : `已取消 ${dirName} 全局常驻`);
}

function filterPacks(packs: PackItem[], scope: "workspace" | "global"): PackItem[] {
  const q = searchQuery.trim().toLowerCase();
  return packs.filter((p) => {
    const count = scope === "workspace" ? p.wsEnabledCount : p.globalEnabledCount;
    if (filterMode === "enabled" && count === 0) return false;
    if (filterMode === "disabled" && count === p.skillCount) return false;
    if (!q) return true;
    if (
      p.title.toLowerCase().includes(q) ||
      p.originalDisplayTitle.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    ) {
      return true;
    }
    return p.skills.some(
      (s) => s.dirName.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
    );
  });
}

function renderPackCard(pack: PackItem, scope: "workspace" | "global"): string {
  if (!state) return "";
  const isWs = scope === "workspace";
  const packState = isWs ? pack.wsState : pack.globalState;
  const enabledCount = isWs ? pack.wsEnabledCount : pack.globalEnabledCount;
  const enabledSet = new Set(isWs ? state.enabledSkills : state.globalSkills);
  const globalSet = new Set(state.globalSkills);
  const expSet = isWs ? expandedPacks : expandedGlobalPacks;
  const isExpanded = expSet.has(pack.id);
  const isEditing = editingPackId === pack.id;
  const disabledAttr = isWs && !state.activeWorkspace ? "disabled" : "";

  const stateBadge =
    packState === "all"
      ? `<span class="badge ok">${pack.isBundle ? "整包已开" : "已开启"}</span>`
      : packState === "partial"
      ? `<span class="badge warn">已开 ${enabledCount}/${pack.skillCount}</span>`
      : `<span class="badge">未开启</span>`;

  const originMetaHtml = isExpanded
    ? `<div class="origin-meta-box">
        <div class="origin-row">
          <span class="origin-label">原始插件 / 套装名称：</span>
          <span class="origin-val">${escapeHtml(pack.originalDisplayTitle)}</span>
          <code class="origin-id">${escapeHtml(pack.id)}</code>
          ${pack.isRenamed ? `<span class="badge info">已自定义改名</span>` : ""}
        </div>
        ${
          pack.githubUrl
            ? `<div class="origin-row">
                <span class="origin-label">GitHub 地址：</span>
                <code class="origin-url">${escapeHtml(pack.githubUrl)}</code>
                <button class="btn btn-sm" style="padding:2px 9px;font-size:12.5px;" data-action="open-external-url" data-url="${escapeHtml(pack.githubUrl)}">打开</button>
                <button class="btn btn-sm" style="padding:2px 9px;font-size:12.5px;" data-action="copy-url" data-url="${escapeHtml(pack.githubUrl)}">复制</button>
              </div>`
            : ""
        }
        ${
          pack.originalDescription
            ? `<div class="origin-row origin-desc-row">
                <span class="origin-label">原始介绍：</span>
                <span class="origin-desc">${escapeHtml(pack.originalDescription)}</span>
              </div>`
            : ""
        }
      </div>`
    : "";

  const subSkillsHtml = isExpanded
    ? `<div class="sub-list">
        ${originMetaHtml}
        ${pack.skills
          .map((s) => {
            const on = enabledSet.has(s.dirName);
            const isGl = globalSet.has(s.dirName);
            return `
            <div class="sub-item ${on ? "on" : ""}">
              <label class="switch switch-sm">
                <input type="checkbox" data-action="${
                  isWs ? "toggle-skill-ws" : "toggle-skill-global"
                }" data-skill="${escapeHtml(s.dirName)}" ${on ? "checked" : ""} ${disabledAttr} />
                <span class="slider"></span>
              </label>
              <div class="sub-info">
                <div class="sub-head">
                  <span class="sub-name">${escapeHtml(s.dirName)}</span>
                  ${isWs && isGl ? `<span class="badge info">全局常驻</span>` : ""}
                  ${!s.exportable ? `<span class="badge warn" title="${escapeHtml(s.exportBlockReason)}">仅 Antigravity</span>` : ""}
                </div>
                <div class="sub-desc">${escapeHtml(s.description || "（无简介）")}</div>
              </div>
            </div>`;
          })
          .join("")}
      </div>`
    : "";

  return `
    <div class="pack-card state-${packState}">
      <div class="pack-top">
        <label class="switch" title="${packState === "all" ? "一键关闭整包" : "一键开启整包"}">
          <input type="checkbox"
            data-action="${isWs ? "toggle-pack-ws" : "toggle-pack-global"}"
            data-pack="${escapeHtml(pack.id)}"
            ${packState === "all" ? "checked" : ""}
            ${disabledAttr} />
          <span class="slider ${packState === "partial" ? "partial" : ""}"></span>
        </label>

        <div class="pack-main" data-action="${isWs ? "expand-pack" : "expand-global-pack"}" data-pack="${escapeHtml(pack.id)}">
          <div class="pack-head">
            <span class="pack-title">${escapeHtml(pack.title)}</span>
            ${pack.isOfficial ? `<span class="badge official">官方插件</span>` : ""}
            ${pack.isBundle ? `<span class="badge bundle">套装 · ${pack.skillCount} 技能</span>` : ""}
            ${stateBadge}
            ${!pack.exportable ? `<span class="badge agy-only" title="${escapeHtml(pack.exportBlockReason)}">仅 Antigravity</span>` : ""}
          </div>
          <div class="pack-desc">${escapeHtml(pack.description)}</div>
        </div>

        <div class="pack-right">
          <button class="btn btn-sm" data-action="start-rename-pack" data-pack="${escapeHtml(pack.id)}" title="自定义中文名称与备注">改名</button>
          <button class="btn btn-sm" data-action="${isWs ? "expand-pack" : "expand-global-pack"}" data-pack="${escapeHtml(pack.id)}">
            ${isExpanded ? "收起 ▴" : `展开 (${pack.skillCount}) ▾`}
          </button>
          <button class="btn btn-ghost-danger btn-sm btn-icon-text" data-action="ask-delete-pack" data-pack="${escapeHtml(pack.id)}" title="整包删除该套装（含 3 秒确认）">
            ${ICONS.trash}<span>删除</span>
          </button>
        </div>
      </div>

      ${
        isEditing
          ? `<div class="inline-form pack-rename-form">
              <input id="edit-pack-title" class="input" placeholder="输入中文套装名称" value="${escapeHtml(editPackTitle)}" />
              <input id="edit-pack-desc" class="input" placeholder="简短中文说明（可选）" value="${escapeHtml(editPackDesc)}" />
              <button class="btn btn-primary btn-sm" data-action="save-rename-pack" data-pack="${escapeHtml(pack.id)}">保存</button>
              <button class="btn btn-sm" data-action="cancel-rename-pack">取消</button>
            </div>`
          : ""
      }

      ${subSkillsHtml}
    </div>
  `;
}

function renderExtensionCard(ext: ExtensionItem): string {
  const canSync = ext.skillCount > 0 && ext.dirName !== "skill-vault";
  return `
    <div class="ext-card ${ext.enabled ? "ext-on" : ""}">
      <div class="ext-row">
        <label class="switch" title="${
          ext.canToggle
            ? ext.enabled
              ? "点击关闭该扩展"
              : "点击开启该扩展"
            : "当前环境不支持一键切换"
        }">
          <input type="checkbox"
            data-action="toggle-extension"
            data-ext="${escapeHtml(ext.cliName || ext.name)}"
            data-title="${escapeHtml(ext.title)}"
            ${ext.enabled ? "checked" : ""}
            ${ext.canToggle ? "" : "disabled"} />
          <span class="slider"></span>
        </label>
        <div class="ext-main">
          <div class="ext-top-line">
            <div class="ext-head">
              <span class="ext-title">${escapeHtml(ext.title)}</span>
              ${ext.isOfficial ? `<span class="badge official">官方插件</span>` : ""}
              <span class="badge ${ext.enabled ? "ok" : ""}">${ext.enabled ? "已开启" : "已关闭"}</span>
              ${ext.hasMcp ? `<span class="badge info">含 MCP 工具</span>` : ""}
              ${ext.allSkillsInVault ? `<span class="badge">技能已入库</span>` : ""}
            </div>
            <div class="ext-right">
              ${
                canSync
                  ? `<button class="btn btn-xs" data-action="sync-ext-pack" data-dir="${escapeHtml(ext.dirName)}" title="重新同步整包进仓库（${ext.skillCount} 技能）">同步 (${ext.skillCount})</button>`
                  : ""
              }
              ${
                ext.dirName !== "skill-vault"
                  ? `<button class="btn btn-ghost-danger btn-xs btn-icon-text" data-action="ask-delete-ext" data-ext="${escapeHtml(ext.cliName || ext.name)}" data-title="${escapeHtml(ext.title)}" data-skills="${ext.skillCount}" title="卸载整个插件">
                      ${ICONS.trash}<span>卸载</span>
                    </button>`
                  : ""
              }
            </div>
          </div>
          <div class="ext-desc">${escapeHtml(ext.description || ext.dirName)}</div>
          ${
            ext.githubUrl
              ? `<div class="ext-gh-row">
                  <span class="muted">GitHub：</span>
                  <code>${escapeHtml(ext.githubUrl)}</code>
                  <button class="btn btn-xs" data-action="open-external-url" data-url="${escapeHtml(ext.githubUrl)}">打开</button>
                  <button class="btn btn-xs" data-action="copy-url" data-url="${escapeHtml(ext.githubUrl)}">复制</button>
                </div>`
              : ""
          }
        </div>
      </div>
    </div>`;
}

function renderGroupedPacks(
  packs: PackItem[],
  scope: "workspace" | "global"
): string {
  if (packs.length === 0) {
    return `<div class="empty-box">没有匹配的套装或技能</div>`;
  }
  const officialPacks = packs.filter((p) => p.isOfficial);
  const userPacks = packs.filter((p) => !p.isOfficial);
  const isWs = scope === "workspace";

  const renderGroup = (
    title: string,
    list: PackItem[],
    folded: boolean,
    foldAction: string,
    isOfficialGroup: boolean
  ) => {
    if (list.length === 0) return "";
    const activePacksCount = list.filter((p) =>
      isWs ? p.wsEnabledCount > 0 : p.globalEnabledCount > 0
    ).length;
    return `
      <div class="fold-group">
        <button class="fold-head" data-action="${foldAction}">
          <div class="fold-head-left">
            <span class="fold-caret">${folded ? "▸" : "▾"}</span>
            <span class="fold-title">${escapeHtml(title)}</span>
            ${isOfficialGroup ? `<span class="badge official">官方</span>` : ""}
            <span class="badge">${list.length} 套装</span>
            <span class="badge ${activePacksCount > 0 ? "ok" : ""}">已开 ${activePacksCount}</span>
          </div>
          <span class="fold-toggle-txt">${folded ? "展开" : "收起"}</span>
        </button>
        ${
          folded
            ? ""
            : `<div class="pack-list fold-body">${list.map((p) => renderPackCard(p, scope)).join("")}</div>`
        }
      </div>
    `;
  };

  return `
    <div class="fold-groups-wrap">
      ${renderGroup(
        "用户安装",
        userPacks,
        isWs ? foldWsUser : foldGlobalUser,
        isWs ? "toggle-fold-ws-user" : "toggle-fold-global-user",
        false
      )}
      ${renderGroup(
        "官方插件",
        officialPacks,
        isWs ? foldWsOfficial : foldGlobalOfficial,
        isWs ? "toggle-fold-ws-official" : "toggle-fold-global-official",
        true
      )}
    </div>
  `;
}

function renderGlobalTab(): string {
  if (!state) return "";

  // 扩展与主题：仅识别纯工具/界面/主题/监测面板类扩展（skillCount === 0），绝不与下方 Skill 套装重复
  const allExts = (state.installedExtensions || []).filter((e) => e.dirName !== "skill-vault");
  const systemExts = allExts.filter(
    (e) => e.skillCount === 0 || e.dirName.includes("theme") || e.hasSidecars
  );
  const enabledSysCount = systemExts.filter((e) => e.enabled).length;

  return `
    <div class="page-head">
      <h2>全局常驻</h2>
      <p class="page-sub">集中管理 Antigravity 主题、监测面板、工具扩展，以及所有工作区启动时自动开启的全局 Skill 套装。</p>
    </div>

    <section class="card-block">
      <button class="fold-section-head" data-action="toggle-fold-sys-exts">
        <div class="fold-head-left">
          <span class="fold-caret">${foldSystemExts ? "▸" : "▾"}</span>
          <h3>扩展与主题</h3>
          <span class="badge ${enabledSysCount > 0 ? "ok" : ""}">已开 ${enabledSysCount} / ${systemExts.length}</span>
        </div>
        <span class="fold-toggle-txt">${foldSystemExts ? "展开" : "收起"}</span>
      </button>
      ${
        foldSystemExts
          ? ""
          : `<p class="muted desc-p">自动识别本机安装的主题皮肤、Token 监测面板、工具加速等系统扩展；支持一键开关与卸载。</p>
             <div class="ext-list">
               ${systemExts.map(renderExtensionCard).join("") || `<div class="empty-box">未检测到主题或工具类扩展插件</div>`}
             </div>`
      }
    </section>

    <section class="card-block">
      <div class="section-head">
        <button class="fold-section-head" style="flex:1;" data-action="toggle-fold-global-packs">
          <div class="fold-head-left">
            <span class="fold-caret">${foldGlobalPacks ? "▸" : "▾"}</span>
            <h3>全局常驻 Skill 套装（所有工作区自动带上）</h3>
            <span class="badge ${state.globalSkills.length > 0 ? "ok" : ""}">已设 ${state.globalSkills.length} 项</span>
          </div>
          <span class="fold-toggle-txt">${foldGlobalPacks ? "展开" : "收起"}</span>
        </button>
      </div>
      ${
        foldGlobalPacks
          ? ""
          : `<div class="section-head">
               <p class="muted desc-p">开启后自动写入 <code>${escapeHtml(state.globalConfigPath || "~/.gemini/config/skills.json")}</code>，无论打开哪个新工作区都会自动加载。</p>
               <button class="btn btn-sm" data-action="clear-global-skills" ${state.globalSkills.length === 0 ? "disabled" : ""}>清空全局常驻</button>
             </div>
             ${renderGroupedPacks(state.packs, "global")}`
      }
    </section>
  `;
}

function renderWorkspaceTab(): string {
  if (!state) return "";
  const wsSet = new Set(state.enabledSkills);

  const filteredPacks = filterPacks(state.packs, "workspace");

  const presetChips = state.presets
    .map(
      (p) => `
      <span class="preset-chip">
        <button class="preset-apply" data-action="apply-preset" data-id="${escapeHtml(p.id)}" title="点击叠加启用 ${escapeHtml(p.skills.join(", "))}">
          ${escapeHtml(p.name)} <span class="muted">(${p.skills.length})</span>
        </button>
        <button class="preset-del" data-action="delete-preset" data-id="${escapeHtml(p.id)}" title="删除预设">×</button>
      </span>`
    )
    .join("");

  const listHtml =
    viewMode === "packs"
      ? renderGroupedPacks(filteredPacks, "workspace")
      : (() => {
          const q = searchQuery.trim().toLowerCase();
          const flat = state!.skills.filter((s) => {
            const on = wsSet.has(s.dirName);
            if (filterMode === "enabled" && !on) return false;
            if (filterMode === "disabled" && on) return false;
            if (!q) return true;
            return (
              s.dirName.toLowerCase().includes(q) ||
              s.description.toLowerCase().includes(q) ||
              s.source.toLowerCase().includes(q)
            );
          });
          if (flat.length === 0) return `<div class="empty-box">没有匹配的技能</div>`;
          return `<div class="flat-box">${flat
            .map((s) => {
              const on = wsSet.has(s.dirName);
              return `
              <div class="sub-item ${on ? "on" : ""}">
                <label class="switch switch-sm">
                  <input type="checkbox" data-action="toggle-skill-ws" data-skill="${escapeHtml(s.dirName)}" ${on ? "checked" : ""} ${!state!.activeWorkspace ? "disabled" : ""} />
                  <span class="slider"></span>
                </label>
                <div class="sub-info">
                  <div class="sub-head">
                    <span class="sub-name">${escapeHtml(s.dirName)}</span>
                    <span class="badge">${escapeHtml(s.source)}</span>
                  </div>
                  <div class="sub-desc">${escapeHtml(s.description || "（无简介）")}</div>
                </div>
              </div>`;
            })
            .join("")}</div>`;
        })();

  return `
    <div class="page-head">
      <h2>工作区套装</h2>
      <p class="page-sub">按项目独立启用或关闭技能套装，避免无关 Skill 在每轮对话白白消耗 Token。</p>
    </div>

    <section class="ws-panel">
      <div class="ws-select-wrap">
        <label class="field-label strong-label">当前配置的工作区</label>
        <div class="ws-select-row">
          <select id="ws-select" class="select select-lg">
            ${
              state.workspaces.length === 0
                ? `<option value="">（请先点击右侧「+ 添加目录」选择工作区）</option>`
                : state.workspaces
                    .map(
                      (w, idx) =>
                        `<option value="${escapeHtml(w.path)}" ${
                          w.path.toLowerCase() === state!.activeWorkspace.toLowerCase() ? "selected" : ""
                        }>${idx === 0 ? "★ " : ""}${escapeHtml(w.name)} — ${escapeHtml(w.path)}</option>`
                    )
                    .join("")
            }
          </select>
          <button class="btn btn-md" data-action="toggle-add-ws">+ 添加目录</button>
        </div>
      </div>

      ${
        showAddWorkspace
          ? `<div class="inline-form">
              <input id="new-ws-input" class="input" style="flex:1;" placeholder="输入项目绝对路径，例如 F:\\AIGC\\other" value="${escapeHtml(newWsPath)}" />
              <button class="btn btn-md" data-action="browse-new-ws">浏览文件夹</button>
              <button class="btn btn-primary btn-md" data-action="submit-add-ws">添加并切换</button>
              <button class="btn btn-md" data-action="toggle-add-ws">取消</button>
            </div>`
          : ""
      }

      <div class="stats-bar">
        <div class="stats-left">
          <span class="stat-pill strong">工作区已开 <b>${state.enabledSkills.length}</b> 项</span>
          <span class="stat-pill">全局常驻 <b>${state.globalSkills.length}</b> 项</span>
        </div>
        <div class="stats-right">
          <button class="btn btn-sm" data-action="toggle-save-preset" ${state.enabledSkills.length === 0 ? "disabled" : ""}>+ 存为预设</button>
          <button class="btn btn-sm" data-action="clear-ws-skills" ${state.enabledSkills.length === 0 ? "disabled" : ""}>清空工作区</button>
        </div>
      </div>

      ${
        showSavePreset
          ? `<div class="inline-form">
              <input id="preset-name-input" class="input" placeholder="输入预设名称，例如：短剧分镜套装" value="${escapeHtml(newPresetName)}" />
              <button class="btn btn-primary btn-sm" data-action="submit-save-preset">保存</button>
              <button class="btn btn-sm" data-action="toggle-save-preset">取消</button>
            </div>`
          : ""
      }

      ${
        state.presets.length > 0
          ? `<div class="presets-row"><span class="label-inline">快捷预设：</span>${presetChips}</div>`
          : ""
      }

      <div class="ws-hint ${state.activeWorkspace ? "" : "warn"}">
        ${
          state.activeWorkspace
            ? `已自动绑定配置：<code>${escapeHtml(state.workspaceConfigPath)}</code> · 多技能插件已按套装聚合，拨动开关即刻生效`
            : "请先选择或添加一个工作区路径，再勾选要为该工作区启用的技能套装。"
        }
      </div>
    </section>

    <section class="toolbar">
      <div class="search-box">
        <span class="search-ico">${ICONS.search}</span>
        <input id="search-input" class="input search-input" placeholder="搜索套装中文名、原插件名或用途..." value="${escapeHtml(searchQuery)}" />
      </div>
      <div class="filter-row">
        <div class="seg-group">
          <button class="seg ${filterMode === "all" ? "active" : ""}" data-action="set-filter" data-val="all">全部 (${state.packs.length} 套装)</button>
          <button class="seg ${filterMode === "enabled" ? "active" : ""}" data-action="set-filter" data-val="enabled">已开启</button>
          <button class="seg ${filterMode === "disabled" ? "active" : ""}" data-action="set-filter" data-val="disabled">未开启</button>
        </div>
        <div class="seg-group">
          <button class="seg ${viewMode === "packs" ? "active" : ""}" data-action="set-view" data-val="packs">按套装视图</button>
          <button class="seg ${viewMode === "flat" ? "active" : ""}" data-action="set-view" data-val="flat">全部展开</button>
        </div>
      </div>
    </section>

    <section class="pack-list">${listHtml}</section>
  `;
}

function renderExportTab(): string {
  if (!state) return "";
  const exportablePacks = state.packs.filter((p) => p.exportable);
  const blockedPacks = state.packs.filter((p) => !p.exportable);
  const systemOnlyExts = (state.installedExtensions || []).filter(
    (e) => e.dirName !== "skill-vault" && (e.skillCount === 0 || e.dirName.includes("theme") || e.hasSidecars)
  );

  const selectedPacks = exportablePacks.filter((p) => exportSelectedPackIds.has(p.id));
  const selectedSkillTotal = selectedPacks.reduce((sum, p) => sum + p.exportableCount, 0);

  const packCardsHtml = exportablePacks
    .map((p) => {
      const checked = exportSelectedPackIds.has(p.id);
      return `
      <div class="pack-card export-pack-card ${checked ? "state-all" : ""}" data-action="toggle-export-pack" data-pack="${escapeHtml(p.id)}">
        <div class="pack-top">
          <label class="switch" onclick="event.stopPropagation()">
            <input type="checkbox" data-action="toggle-export-pack-check" data-pack="${escapeHtml(p.id)}" ${checked ? "checked" : ""} />
            <span class="slider"></span>
          </label>
          <div class="pack-main">
            <div class="pack-head">
              <span class="pack-title">${escapeHtml(p.title)}</span>
              ${p.isOfficial ? `<span class="badge official">官方插件</span>` : ""}
              <span class="badge bundle">套装 · ${p.exportableCount} 技能</span>
              ${checked ? `<span class="badge ok">已选中打包</span>` : ""}
            </div>
            <div class="pack-desc">${escapeHtml(p.description)}</div>
          </div>
        </div>
      </div>`;
    })
    .join("");

  const blockedItemsHtml = [
    ...blockedPacks.map(
      (p) => `
      <div class="blocked-item">
        <span class="blocked-ico">${ICONS.lock}</span>
        <div class="blocked-main">
          <div class="blocked-head">
            <span class="blocked-title">${escapeHtml(p.title)}</span>
            <span class="badge warn">不可导出</span>
          </div>
          <div class="blocked-reason">${escapeHtml(p.exportBlockReason || "依赖 Antigravity 专属运行时")}</div>
        </div>
      </div>`
    ),
    ...systemOnlyExts.map(
      (e) => `
      <div class="blocked-item">
        <span class="blocked-ico">${ICONS.lock}</span>
        <div class="blocked-main">
          <div class="blocked-head">
            <span class="blocked-title">${escapeHtml(e.title)}</span>
            <span class="badge">${escapeHtml(e.kind)}</span>
            <span class="badge warn">不可导出</span>
          </div>
          <div class="blocked-reason">Antigravity 专属系统级扩展/主题插件，无法打包导出给外部 AI 软件运行</div>
        </div>
      </div>`
    ),
  ].join("");

  return `
    <div class="page-head">
      <h2>Skill 导出</h2>
      <p class="page-sub">直接勾选需要导出的通用 Skill 套装，打包为完整标准的 <code>.zip</code> Skill 压缩包（含完整目录结构、<code>SKILL.md</code> 与附属脚本资源）。</p>
    </div>

    <div class="notice-banner">
      <span class="notice-ico">${ICONS.shieldWarn}</span>
      <div class="notice-body">
        <div class="notice-title">导出范围提醒：已自动排除只能由 Antigravity 运行的技能与插件</div>
        <div class="notice-text">本页仅列出可跨平台运行的通用 Skill 套装。依赖 Antigravity 内置浏览器、本地 MCP 工具、主题或侧边栏的专属项（共 <b>${blockedPacks.length + systemOnlyExts.length}</b> 项）已在下方自动隔离并禁止导出。</div>
      </div>
    </div>

    <section class="card-block">
      <h3>勾选要导出的 Skill 套装（共 ${exportablePacks.length} 个可导出）</h3>

      <div class="pack-list">
        ${packCardsHtml || `<div class="empty-box">暂无可跨平台导出的通用 Skill 套装</div>`}
      </div>

      <div class="export-footer-bar">
        <div class="platform-row">
          <span class="strong-label">目标 AI 平台：</span>
          <div class="seg-group">
            <button class="seg ${exportPlatform === "deepseek" ? "active" : ""}" data-action="set-export-platform" data-val="deepseek">DeepSeek</button>
            <button class="seg ${exportPlatform === "claude" ? "active" : ""}" data-action="set-export-platform" data-val="claude">Claude</button>
            <button class="seg ${exportPlatform === "chatgpt" ? "active" : ""}" data-action="set-export-platform" data-val="chatgpt">ChatGPT</button>
            <button class="seg ${exportPlatform === "other" ? "active" : ""}" data-action="set-export-platform" data-val="other">其余大模型</button>
          </div>
        </div>

        <div class="export-actions">
          <button class="btn btn-primary btn-lg btn-icon-text" data-action="export-skill-zip" ${selectedPacks.length === 0 ? "disabled" : ""}>
            ${ICONS.zip}<span>一键打包导出 Skill（已选 ${selectedPacks.length} 套装 / ${selectedSkillTotal} 技能）</span>
          </button>
        </div>
      </div>

      ${
        lastExportZip
          ? `<div class="export-result-box">
              <div class="export-result-head">
                <span class="badge ok">打包完成</span>
                <span class="export-result-name">${escapeHtml(lastExportZip.zipFileName)}</span>
                <span class="muted">（${escapeHtml(lastExportZip.targetPlatform)} · ${lastExportZip.skillCount} 个技能 · ${formatBytes(lastExportZip.sizeBytes)}）</span>
              </div>
              <div class="export-result-path">保存路径：<code>${escapeHtml(lastExportZip.zipPath)}</code></div>
              <div class="export-result-ops">
                <button class="btn btn-sm" data-action="reveal-export-zip">打开所在文件夹定位</button>
                ${
                  isStandaloneWeb
                    ? `<a class="btn btn-primary btn-sm" href="/api/download?file=${encodeURIComponent(lastExportZip.zipFileName)}" download>直接下载 .zip 包</a>`
                    : ""
                }
              </div>
            </div>`
          : ""
      }
    </section>

    ${
      blockedItemsHtml
        ? `<section class="card-block blocked-section">
            <h3>已自动隔离：仅限 Antigravity 使用（不可导出）</h3>
            <p class="muted desc-p">以下技能套件或系统扩展强依赖 Antigravity 本地环境，已禁止导出：</p>
            <div class="blocked-list">${blockedItemsHtml}</div>
          </section>`
        : ""
    }
  `;
}

function renderInstallTab(): string {
  if (!state) return "";
  return `
    <div class="page-head">
      <h2>安装新skill</h2>
      <p class="page-sub">从 GitHub 仓库或本地目录安装新 Skill 到统一仓库 <code>${escapeHtml(state.vaultDir)}</code>；若 GitHub 仓库包含多个 Skill，将按 Antigravity <code>/plugin</code> 规范自动完整打包成一个插件进入反重力。</p>
    </div>

    <div class="card-block">
      <h3>从 GitHub 安装整包或单个 Skill</h3>
      <p class="muted desc-p">支持仓库简写（如 <code>google-gemini/demolab</code>）或完整目录链接，自动扫描仓库内的全部 <code>SKILL.md</code>。</p>
      <div class="form-col">
        <label class="field-label">GitHub 仓库或目录地址</label>
        <input id="gh-input" class="input" placeholder="例如：google-gemini/demolab 或完整 https://github.com/... 链接" value="${escapeHtml(ghInput)}" />
        <div class="quick-links">
          <span class="muted">官方示例：</span>
          <button class="link-btn" data-action="fill-gh" data-val="google-gemini/demolab">google-gemini/demolab</button>
          <button class="link-btn" data-action="fill-gh" data-val="google-gemini/gemini-skills">google-gemini/gemini-skills</button>
        </div>

        <label class="field-label">自定义中文套装名称（可选，留空自动识别）</label>
        <input id="gh-pack-name" class="input" placeholder="例如：谷歌官方深度研究与前端设计套装" value="${escapeHtml(ghPackName)}" />

        <label class="field-label">只安装指定 Skill（可选，留空则整包安装）</label>
        <input id="gh-filter" class="input" placeholder="例如：deep-research, gemini-frontend-design" value="${escapeHtml(ghFilter)}" />

        <label class="check-row">
          <input id="gh-pkg-plugin" type="checkbox" ${ghPackageAsPlugin ? "checked" : ""} />
          <span>多 Skill 仓库自动按 <code>/plugin</code> 规范完整打包为一个独立插件进入 Antigravity（推荐）</span>
        </label>
        <label class="check-row">
          <input id="gh-auto-ws" type="checkbox" ${ghAutoEnableWs ? "checked" : ""} />
          <span>安装后立即为当前工作区整包开启</span>
        </label>
        <label class="check-row">
          <input id="gh-auto-global" type="checkbox" ${ghAutoEnableGlobal ? "checked" : ""} />
          <span>安装后立即设为全局常驻</span>
        </label>

        <div>
          <button class="btn btn-primary btn-md" data-action="install-github">拉取并整包安装</button>
        </div>
      </div>
    </div>

    <div class="card-block">
      <h3>从本地文件夹导入套装</h3>
      <p class="muted desc-p">支持单个包含 <code>SKILL.md</code> 的目录，或包含多个 Skill 子目录的套装父文件夹（自动跳过 <code>node_modules</code> 和 <code>.git</code>）。</p>
      <div class="form-col">
        <label class="field-label">本地文件夹绝对路径</label>
        <input id="local-input" class="input" placeholder="例如：D:\\my-skills\\my-pack" value="${escapeHtml(localInput)}" />
        <label class="field-label">中文套装名称（可选）</label>
        <input id="local-pack-name" class="input" placeholder="例如：我的自定义文案套装" value="${escapeHtml(localPackName)}" />
        <label class="check-row">
          <input id="local-auto-ws" type="checkbox" ${localAutoEnableWs ? "checked" : ""} />
          <span>导入后立即在当前工作区开启</span>
        </label>
        <div>
          <button class="btn btn-primary btn-md" data-action="install-local">导入到统一仓库</button>
        </div>
      </div>
    </div>
  `;
}

function renderSyncTab(): string {
  if (!state) return "";
  const info = state.syncInfo;
  const timeText = info?.updatedAt ? new Date(info.updatedAt).toLocaleString("zh-CN") : "尚未生成";

  return `
    <div class="page-head">
      <h2>换机同步</h2>
      <p class="page-sub">把统一 Skill 仓库、扩展插件镜像、全局开关和「已删除记录」完整打包备份，换新电脑后一键拉取并全部复原到 Antigravity。</p>
    </div>

    <section class="card-block">
      <h3>当前仓库同步状态</h3>
      <div class="stats-bar">
        <div class="stats-left">
          <span class="stat-pill strong">同步快照：<b>${info?.hasSnapshot ? "已生成" : "未生成"}</b></span>
          <span class="stat-pill">已记录插件 <b>${info?.pluginsCount ?? 0}</b> 个</span>
          <span class="stat-pill">全局常驻 <b>${info?.globalSkillsCount ?? 0}</b> 项</span>
          <span class="stat-pill">同步删除记录 <b>${info?.deletedPluginsCount ?? 0}</b> 条</span>
        </div>
      </div>
      <div class="ws-hint">最近快照时间：<code>${escapeHtml(timeText)}</code>${info?.sourceHost ? ` · 来源设备：<code>${escapeHtml(info.sourceHost)}</code>` : ""}${info?.gitRemote ? ` · Git 远端：<code>${escapeHtml(info.gitRemote)}</code>` : ""}</div>
    </section>

    <section class="card-block">
      <h3>① 旧电脑：备份与推送同步</h3>
      <p class="muted desc-p">生成同步快照会把当前本机全部扩展插件（官方市场 ID + 第三方扩展完整镜像）、启停状态、全局常驻配置和删除记录一并存入本地 Skill 文件夹，拷到新电脑即可直接同步恢复。</p>
      <div class="form-col">
        <div class="export-actions">
          <button class="btn btn-primary btn-md" data-action="toggle-snapshot-picker">一键生成换机同步快照</button>
          ${
            lastSnapshotSavedDir
              ? `<button class="btn btn-sm" data-action="reveal-snapshot-dir">打开备份文件夹</button>`
              : ""
          }
        </div>

        ${
          showSnapshotPicker
            ? `<div class="origin-meta-box" style="gap:10px; padding:13px 15px;">
                <div class="strong-label">选择同步快照的保存位置：</div>
                <label class="check-row">
                  <input type="radio" name="snap-mode" data-action="set-snap-mode" value="current" ${snapshotSaveMode === "current" ? "checked" : ""} />
                  <span>保存在当前仓库文件夹（<code>${escapeHtml(state.vaultDir)}</code>）</span>
                </label>
                <label class="check-row">
                  <input type="radio" name="snap-mode" data-action="set-snap-mode" value="custom" ${snapshotSaveMode === "custom" ? "checked" : ""} />
                  <span>更换保存位置（另存一份完整 Skill + 快照备份到其他文件夹）</span>
                </label>
                ${
                  snapshotSaveMode === "custom"
                    ? `<div class="ws-select-row">
                        <input id="snapshot-custom-dir" class="input" placeholder="输入或选择目标备份文件夹，例如 E:\\U盘备份\\skill" value="${escapeHtml(snapshotCustomDir)}" />
                        <button class="btn btn-md" data-action="browse-snapshot-dir">浏览文件夹</button>
                      </div>`
                    : ""
                }
                <div class="export-actions">
                  <button class="btn btn-primary btn-sm" data-action="confirm-create-snapshot">开始生成快照</button>
                  <button class="btn btn-sm" data-action="toggle-snapshot-picker">取消</button>
                </div>
              </div>`
            : ""
        }

        <label class="field-label" style="margin-top:6px;">或推送到你自己的私有 Git 仓库（如 <code>用户名/my-skills-backup</code>）</label>
        <div class="ws-select-row">
          <input id="sync-remote-input" class="input" placeholder="例如：dengouxiong-source/my-skills-backup 或完整 https://github.com/..." value="${escapeHtml(syncRemoteUrl)}" />
          <button class="btn btn-md" data-action="sync-git-push">快照并推送到 Git</button>
        </div>
      </div>
    </section>

    <section class="card-block">
      <h3>② 新电脑：拉取仓库并一键同步到 Antigravity</h3>
      <p class="muted desc-p">在新电脑安装好 <code>skill-vault</code> 插件后，选择下面任意一种方式，即可自动安装官方插件、还原第三方扩展、恢复开关状态，并同步清理已删除的旧插件。</p>

      <div class="form-col">
        <label class="field-label strong-label">方式 A：从已拷贝 / 网盘同步过来的本地文件夹一键恢复</label>
        <div class="ws-select-row">
          <input id="sync-local-folder" class="input" placeholder="输入或选择新电脑上的 Skill 仓库路径，例如 D:\\skill" value="${escapeHtml(syncLocalFolderInput)}" />
          <button class="btn btn-md" data-action="browse-sync-local">浏览</button>
          <button class="btn btn-primary btn-md" data-action="sync-restore-local">一键同步恢复到本机</button>
        </div>

        <label class="field-label strong-label" style="margin-top:8px;">方式 B：从私有 Git 备份库拉取并一键恢复（自动同步到当前仓库 <code>${escapeHtml(state.vaultDir)}</code>）</label>
        <div class="ws-select-row">
          <input id="sync-pull-remote" class="input" placeholder="你的私有 Git 备份库地址，例如：dengouxiong-source/my-skills-backup" value="${escapeHtml(syncRemoteUrl)}" />
          <button class="btn btn-primary btn-md" data-action="sync-git-pull">从 Git 拉取并一键恢复</button>
        </div>
      </div>

      ${
        lastSyncReport
          ? `<div class="export-result-box">
              <div class="export-result-head">
                <span class="badge ok">本机同步完成</span>
                <span class="export-result-name">全局常驻已恢复 ${lastSyncReport.globalSkillsRestored} 项 · 已同步 ${lastSyncReport.toggledStates} 个扩展启停状态</span>
              </div>
              ${lastSyncReport.installedOfficial.length > 0 ? `<div class="export-result-path">已自动安装官方插件：<code>${escapeHtml(lastSyncReport.installedOfficial.join("、"))}</code></div>` : ""}
              ${lastSyncReport.restoredPlugins.length > 0 ? `<div class="export-result-path">已还原第三方扩展：<code>${escapeHtml(lastSyncReport.restoredPlugins.join("、"))}</code></div>` : ""}
              ${lastSyncReport.deletedCleaned.length > 0 ? `<div class="export-result-path">已按墓碑清单同步删除旧插件：<code>${escapeHtml(lastSyncReport.deletedCleaned.join("、"))}</code></div>` : ""}
              ${lastSyncReport.warnings.length > 0 ? `<div class="export-result-path" style="color:var(--warn);">提示：${escapeHtml(lastSyncReport.warnings.join("；"))}</div>` : ""}
            </div>`
          : ""
      }
    </section>
  `;
}

function renderDeleteModal(): string {
  if (!deleteModal) return "";
  const isPack = deleteModal.kind === "pack";
  return `
    <div class="modal-backdrop">
      <div class="modal-box">
        <div class="modal-title">确认三端彻底删除？</div>
        <div class="modal-body">
          <p>你即将彻底删除 <strong>${escapeHtml(deleteModal.title)}</strong>（原始标识：<code>${escapeHtml(deleteModal.originalName)}</code>）。</p>
          <p class="muted">将同时从以下三个位置彻底删除并写入换机删除记录（防止换电脑同步时复活）：</p>
          <p class="muted">① 统一仓库目录（${escapeHtml(state?.vaultDir || "")}）中对应的全部 <b>${deleteModal.skillCount}</b> 个 Skill 文件夹；<br/>② Antigravity 本机已安装的整个扩展插件；<br/>③ 换机同步备份镜像与全局/工作区引用。</p>
          ${
            isPack && deleteModal.hasInstalledPlugin
              ? `<label class="check-row modal-check">
                  <input id="modal-also-related" type="checkbox" ${deleteModal.alsoRemoveRelated ? "checked" : ""} />
                  <span>同步彻底卸载 Antigravity 中的原扩展插件（推荐保持勾选）</span>
                </label>`
              : ""
          }
        </div>
        <div class="modal-actions">
          <button class="btn btn-md" data-action="cancel-delete-modal">取消</button>
          <button id="confirm-delete-modal-btn" class="btn btn-danger btn-md" data-action="execute-delete-modal" ${
            deleteModal.countdown > 0 ? "disabled" : ""
          }>
            ${
              deleteModal.countdown > 0
                ? `请等待 ${deleteModal.countdown} 秒后可删除...`
                : "确认彻底删除"
            }
          </button>
        </div>
      </div>
    </div>
  `;
}

function render() {
  const root = document.getElementById("app");
  if (!root) return;

  if (!state) {
    root.innerHTML = `<div class="loading-box">正在加载 Skill 仓库...</div>`;
    return;
  }

  const exportablePackCount = state.packs.filter((p) => p.exportable).length;

  root.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sb-brand">
          <div class="brand-icon">仓</div>
          <div class="brand-meta">
            <div class="brand-title">Skill 仓库</div>
            <div class="mode-badge">${isStandaloneWeb ? "独立 Web 版" : "Antigravity 面板"}</div>
          </div>
        </div>

        <nav class="sb-nav">
          <button class="nav-item ${currentTab === "global" ? "active" : ""}" data-action="switch-tab" data-tab="global">
            <span class="nav-ico">${ICONS.global}</span>
            <span class="nav-label">全局常驻</span>
            <span class="nav-count">${state.globalSkills.length}</span>
          </button>
          <button class="nav-item ${currentTab === "workspace" ? "active" : ""}" data-action="switch-tab" data-tab="workspace">
            <span class="nav-ico">${ICONS.workspace}</span>
            <span class="nav-label">工作区套装</span>
            <span class="nav-count">${state.enabledSkills.length}</span>
          </button>
          <button class="nav-item ${currentTab === "export" ? "active" : ""}" data-action="switch-tab" data-tab="export">
            <span class="nav-ico">${ICONS.export}</span>
            <span class="nav-label">Skill 导出</span>
            <span class="nav-count">${exportablePackCount}</span>
          </button>
          <button class="nav-item ${currentTab === "install" ? "active" : ""}" data-action="switch-tab" data-tab="install">
            <span class="nav-ico">${ICONS.install}</span>
            <span class="nav-label">安装新skill</span>
          </button>
          <button class="nav-item ${currentTab === "sync" ? "active" : ""}" data-action="switch-tab" data-tab="sync">
            <span class="nav-ico">${ICONS.sync}</span>
            <span class="nav-label">换机同步</span>
          </button>
        </nav>

        <div class="sb-footer">
          <button class="vault-card" data-action="pick-vault-folder" title="点击弹出系统文件夹选择框，切换本机 Skill 统一仓库路径">
            <div class="vault-card-top">
              <span class="vault-ico">${ICONS.folder}</span>
              <span class="vault-card-title">统一仓库路径</span>
            </div>
            <div class="vault-card-path">${escapeHtml(state.vaultDir)}</div>
            <div class="vault-card-stat">${state.packs.length} 个套装 · ${state.skills.length} 个技能</div>
          </button>
          <button class="btn btn-sm sb-refresh" data-action="refresh">
            ${ICONS.refresh}<span>刷新同步</span>
          </button>
        </div>
      </aside>

      <div class="content-pane">
        ${
          showEditVaultDir
            ? `<div class="vault-edit-bar">
                <input id="vault-dir-input" class="input" placeholder="统一仓库目录，例如 H:\\skill" value="${escapeHtml(editVaultInput)}" />
                <button class="btn btn-primary btn-sm" data-action="save-vault-dir">保存路径</button>
                <button class="btn btn-sm" data-action="toggle-edit-vault">取消</button>
              </div>`
            : ""
        }

        <div id="busy-bar" class="busy-bar ${busyMessage ? "" : "hidden"}">${escapeHtml(busyMessage)}</div>

        <main class="main-body">
          ${
            currentTab === "global"
              ? renderGlobalTab()
              : currentTab === "workspace"
              ? renderWorkspaceTab()
              : currentTab === "export"
              ? renderExportTab()
              : currentTab === "install"
              ? renderInstallTab()
              : renderSyncTab()
          }
        </main>
      </div>
    </div>

    ${renderDeleteModal()}
    <div id="toast" class="toast ${toastText ? toastKind : "hidden"}">${escapeHtml(toastText)}</div>
  `;

  bindEvents();
}

function bindEvents() {
  const root = document.getElementById("app");
  if (!root) return;

  const wsSelect = document.getElementById("ws-select") as HTMLSelectElement | null;
  if (wsSelect) {
    wsSelect.onchange = () => {
      if (wsSelect.value) void refreshState(wsSelect.value);
    };
  }

  const searchInput = document.getElementById("search-input") as HTMLInputElement | null;
  if (searchInput) {
    searchInput.oninput = () => {
      searchQuery = searchInput.value;
      const cursor = searchInput.selectionStart;
      render();
      const nextEl = document.getElementById("search-input") as HTMLInputElement | null;
      if (nextEl) {
        nextEl.focus();
        if (cursor !== null) nextEl.setSelectionRange(cursor, cursor);
      }
    };
  }

  const bindInput = (id: string, setter: (v: string) => void) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) el.oninput = () => setter(el.value);
  };
  bindInput("new-ws-input", (v) => (newWsPath = v));
  bindInput("vault-dir-input", (v) => (editVaultInput = v));
  bindInput("preset-name-input", (v) => (newPresetName = v));
  bindInput("edit-pack-title", (v) => (editPackTitle = v));
  bindInput("edit-pack-desc", (v) => (editPackDesc = v));
  bindInput("gh-input", (v) => (ghInput = v));
  bindInput("gh-pack-name", (v) => (ghPackName = v));
  bindInput("gh-filter", (v) => (ghFilter = v));
  bindInput("local-input", (v) => (localInput = v));
  bindInput("local-pack-name", (v) => (localPackName = v));
  bindInput("sync-remote-input", (v) => (syncRemoteUrl = v));
  bindInput("sync-pull-remote", (v) => (syncRemoteUrl = v));
  bindInput("sync-local-folder", (v) => (syncLocalFolderInput = v));
  bindInput("snapshot-custom-dir", (v) => (snapshotCustomDir = v));

  root.querySelectorAll<HTMLInputElement>('input[type="radio"][data-action="set-snap-mode"]').forEach((el) => {
    el.onchange = () => {
      snapshotSaveMode = el.value === "custom" ? "custom" : "current";
      render();
    };
  });

  const bindCheck = (id: string, setter: (v: boolean) => void) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) el.onchange = () => setter(el.checked);
  };
  bindCheck("gh-pkg-plugin", (v) => (ghPackageAsPlugin = v));
  bindCheck("gh-auto-ws", (v) => (ghAutoEnableWs = v));
  bindCheck("gh-auto-global", (v) => (ghAutoEnableGlobal = v));
  bindCheck("local-auto-ws", (v) => (localAutoEnableWs = v));
  bindCheck("modal-also-related", (v) => {
    if (deleteModal) deleteModal.alsoRemoveRelated = v;
  });

  root.querySelectorAll<HTMLInputElement>('input[type="checkbox"][data-action]').forEach((el) => {
    el.onchange = () => {
      const action = el.dataset.action;
      if (!state) return;
      if (action === "toggle-pack-ws") {
        const pack = state.packs.find((p) => p.id === el.dataset.pack);
        if (pack) togglePackWorkspace(pack);
      } else if (action === "toggle-pack-global") {
        const pack = state.packs.find((p) => p.id === el.dataset.pack);
        if (pack) togglePackGlobal(pack);
      } else if (action === "toggle-skill-ws" && el.dataset.skill) {
        toggleSingleSkillWorkspace(el.dataset.skill);
      } else if (action === "toggle-skill-global" && el.dataset.skill) {
        toggleSingleSkillGlobal(el.dataset.skill);
      } else if (action === "toggle-export-pack-check" && el.dataset.pack) {
        if (el.checked) exportSelectedPackIds.add(el.dataset.pack);
        else exportSelectedPackIds.delete(el.dataset.pack);
        render();
      } else if (action === "toggle-extension" && el.dataset.ext) {
        const pluginName = el.dataset.ext;
        const title = el.dataset.title || pluginName;
        const targetEnabled = el.checked;
        void (async () => {
          setBusy(`正在${targetEnabled ? "开启" : "关闭"}「${title}」...`);
          const next = await callServer<VaultState>("app_toggle_extension", {
            pluginName,
            enabled: targetEnabled,
            workspacePath: state?.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            applyState(next);
            showToast(`已${targetEnabled ? "开启" : "关闭"}扩展「${title}」`, "ok");
          } else {
            render();
          }
        })();
      }
    };
  });

  root.querySelectorAll<HTMLElement>("[data-action]").forEach((el) => {
    if (el.tagName === "INPUT") return;
    const action = el.dataset.action;
    el.onclick = async () => {
      if (!state && action !== "refresh") return;
      switch (action) {
        case "refresh":
          await refreshState();
          showToast("已刷新仓库与工作区状态", "info");
          break;
        case "switch-tab":
          currentTab = (el.dataset.tab as TabKey) || "global";
          render();
          break;
        case "set-filter":
          filterMode = (el.dataset.val as FilterMode) || "all";
          render();
          break;
        case "set-view":
          viewMode = (el.dataset.val as ViewMode) || "packs";
          render();
          break;
        case "expand-pack": {
          const id = el.dataset.pack || "";
          if (expandedPacks.has(id)) expandedPacks.delete(id);
          else expandedPacks.add(id);
          render();
          break;
        }
        case "expand-global-pack": {
          const id = el.dataset.pack || "";
          if (expandedGlobalPacks.has(id)) expandedGlobalPacks.delete(id);
          else expandedGlobalPacks.add(id);
          render();
          break;
        }
        case "start-rename-pack": {
          const pack = state!.packs.find((p) => p.id === el.dataset.pack);
          if (!pack) return;
          editingPackId = pack.id;
          editPackTitle = pack.title;
          editPackDesc = pack.description;
          render();
          break;
        }
        case "cancel-rename-pack":
          editingPackId = "";
          render();
          break;
        case "save-rename-pack": {
          const packId = el.dataset.pack || "";
          const next = await callServer<VaultState>("app_rename_pack", {
            packId,
            title: editPackTitle,
            description: editPackDesc,
            workspacePath: state!.activeWorkspace || undefined,
          });
          editingPackId = "";
          if (next) {
            applyState(next);
            showToast("套装中文名称已保存（展开可随时查看原始插件名与介绍）", "ok");
          }
          break;
        }
        case "ask-delete-pack": {
          const pack = state!.packs.find((p) => p.id === el.dataset.pack);
          if (!pack) return;
          openDeleteModal({
            kind: "pack",
            id: pack.id,
            title: pack.title,
            originalName: pack.originalDisplayTitle,
            skillCount: pack.skillCount,
            hasInstalledPlugin: pack.hasInstalledPlugin,
            alsoRemoveRelated: pack.hasInstalledPlugin,
          });
          break;
        }
        case "ask-delete-ext": {
          const extId = el.dataset.ext || "";
          const extTitle = el.dataset.title || extId;
          const sCount = Number(el.dataset.skills || "0");
          openDeleteModal({
            kind: "extension",
            id: extId,
            title: extTitle,
            originalName: extId,
            skillCount: sCount,
            hasInstalledPlugin: true,
            alsoRemoveRelated: sCount > 0,
          });
          break;
        }
        case "cancel-delete-modal":
          closeDeleteModal();
          break;
        case "execute-delete-modal": {
          if (!deleteModal || deleteModal.countdown > 0) return;
          const target = { ...deleteModal };
          closeDeleteModal();
          setBusy(`正在彻底删除「${target.title}」...`);
          let next: VaultState | null = null;
          if (target.kind === "pack") {
            next = await callServer<VaultState>("app_remove_pack", {
              packId: target.id,
              uninstallPlugin: target.alsoRemoveRelated,
              workspacePath: state!.activeWorkspace || undefined,
            });
          } else {
            next = await callServer<VaultState>("app_uninstall_extension", {
              pluginName: target.id,
              alsoRemoveVaultPack: target.alsoRemoveRelated,
              workspacePath: state!.activeWorkspace || undefined,
            });
          }
          setBusy("");
          if (next) {
            applyState(next);
            showToast(`已彻底删除「${target.title}」`, "ok");
          }
          break;
        }
        case "toggle-add-ws":
          showAddWorkspace = !showAddWorkspace;
          render();
          break;
        case "submit-add-ws": {
          if (!newWsPath.trim()) {
            showToast("请输入工作区绝对路径", "err");
            return;
          }
          setBusy("正在切换工作区...");
          const next = await callServer<VaultState>("app_manage_workspace", {
            action: "add",
            workspacePath: newWsPath.trim(),
          });
          setBusy("");
          if (next) {
            newWsPath = "";
            showAddWorkspace = false;
            applyState(next);
            showToast("已切换到工作区", "ok");
          }
          break;
        }
        case "pick-vault-folder": {
          setBusy("请在弹出的系统窗口中选择 Skill 统一仓库文件夹...");
          const picked = await callServer<{ cancelled: boolean; path: string }>("app_pick_folder", {
            title: "请选择本机 Skill 统一仓库文件夹",
            initialDir: state!.vaultDir,
          });
          setBusy("");
          if (picked && !picked.cancelled && picked.path) {
            setBusy(`正在切换统一仓库至 ${picked.path} 并更新联接...`);
            const next = await callServer<VaultState>("app_update_settings", {
              vaultDir: picked.path,
              workspacePath: state!.activeWorkspace || undefined,
            });
            setBusy("");
            if (next) {
              applyState(next);
              showToast(`统一仓库路径已切换为：${next.vaultDir}`, "ok");
            }
          }
          break;
        }
        case "browse-new-ws": {
          const picked = await callServer<{ cancelled: boolean; path: string }>("app_pick_folder", {
            title: "请选择工作区项目文件夹",
            initialDir: state!.activeWorkspace || state!.vaultDir,
          });
          if (picked && !picked.cancelled && picked.path) {
            newWsPath = picked.path;
            render();
          }
          break;
        }
        case "browse-snapshot-dir": {
          const picked = await callServer<{ cancelled: boolean; path: string }>("app_pick_folder", {
            title: "请选择换机同步快照的保存文件夹",
            initialDir: snapshotCustomDir || state!.vaultDir,
          });
          if (picked && !picked.cancelled && picked.path) {
            snapshotCustomDir = picked.path;
            render();
          }
          break;
        }
        case "browse-sync-local": {
          const picked = await callServer<{ cancelled: boolean; path: string }>("app_pick_folder", {
            title: "请选择备份的 Skill 仓库文件夹",
            initialDir: syncLocalFolderInput || state!.vaultDir,
          });
          if (picked && !picked.cancelled && picked.path) {
            syncLocalFolderInput = picked.path;
            render();
          }
          break;
        }
        case "toggle-edit-vault":
          showEditVaultDir = !showEditVaultDir;
          if (state) editVaultInput = state.vaultDir;
          render();
          break;
        case "save-vault-dir": {
          if (!editVaultInput.trim()) return;
          setBusy("正在切换统一仓库路径并更新联接...");
          const next = await callServer<VaultState>("app_update_settings", {
            vaultDir: editVaultInput.trim(),
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            showEditVaultDir = false;
            applyState(next);
            showToast(`统一仓库已切换为 ${next.vaultDir}`, "ok");
          }
          break;
        }
        case "clear-ws-skills":
          await saveWorkspaceSkills([], "已关闭当前工作区的所有仓库技能");
          break;
        case "clear-global-skills":
          await saveGlobalSkills([], "已清空所有全局常驻技能");
          break;
        case "toggle-save-preset":
          showSavePreset = !showSavePreset;
          render();
          break;
        case "submit-save-preset": {
          if (!newPresetName.trim()) {
            showToast("请输入预设名称", "err");
            return;
          }
          const next = await callServer<VaultState>("app_manage_preset", {
            action: "save",
            name: newPresetName.trim(),
            skills: state!.enabledSkills,
            workspacePath: state!.activeWorkspace || undefined,
          });
          if (next) {
            newPresetName = "";
            showSavePreset = false;
            applyState(next);
            showToast("预设方案已保存", "ok");
          }
          break;
        }
        case "apply-preset": {
          const preset = state!.presets.find((p) => p.id === el.dataset.id);
          if (!preset) return;
          const avail = new Set(state!.skills.map((s) => s.dirName));
          const valid = preset.skills.filter((s) => avail.has(s));
          const merged = Array.from(new Set([...state!.enabledSkills, ...valid]));
          await saveWorkspaceSkills(merged, `已套用预设「${preset.name}」（+${valid.length} 项）`);
          break;
        }
        case "delete-preset": {
          const next = await callServer<VaultState>("app_manage_preset", {
            action: "delete",
            id: el.dataset.id,
            workspacePath: state!.activeWorkspace || undefined,
          });
          if (next) {
            applyState(next);
            showToast("已删除预设", "info");
          }
          break;
        }
        case "toggle-fold-sys-exts":
          foldSystemExts = !foldSystemExts;
          render();
          break;
        case "toggle-fold-global-packs":
          foldGlobalPacks = !foldGlobalPacks;
          if (foldGlobalPacks) {
            // 折叠大区块时，把下面所有子标题和子技能一并收起
            foldGlobalOfficial = true;
            foldGlobalUser = true;
            expandedGlobalPacks.clear();
          }
          render();
          break;
        case "toggle-fold-global-official":
          foldGlobalOfficial = !foldGlobalOfficial;
          if (foldGlobalOfficial && state) {
            for (const p of state.packs) if (p.isOfficial) expandedGlobalPacks.delete(p.id);
          }
          render();
          break;
        case "toggle-fold-global-user":
          foldGlobalUser = !foldGlobalUser;
          if (foldGlobalUser && state) {
            for (const p of state.packs) if (!p.isOfficial) expandedGlobalPacks.delete(p.id);
          }
          render();
          break;
        case "toggle-fold-ws-official":
          foldWsOfficial = !foldWsOfficial;
          if (foldWsOfficial && state) {
            for (const p of state.packs) if (p.isOfficial) expandedPacks.delete(p.id);
          }
          render();
          break;
        case "toggle-fold-ws-user":
          foldWsUser = !foldWsUser;
          if (foldWsUser && state) {
            for (const p of state.packs) if (!p.isOfficial) expandedPacks.delete(p.id);
          }
          render();
          break;
        case "sync-ext-pack": {
          const dir = el.dataset.dir || "";
          const items = state!.importables
            .filter((it) => it.source === dir)
            .map((it) => ({ path: it.path, source: it.source }));
          if (items.length === 0) {
            showToast("该扩展未发现可同步的 Skill", "info");
            return;
          }
          setBusy(`正在整包同步 ${dir}（${items.length} 个技能）...`);
          const next = await callServer<VaultState>("app_import_existing", {
            items,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            applyState(next);
            showToast(`已整包同步 ${items.length} 个技能到统一仓库`, "ok");
          }
          break;
        }
        case "toggle-export-pack": {
          const packId = el.dataset.pack || "";
          if (!packId) return;
          if (exportSelectedPackIds.has(packId)) exportSelectedPackIds.delete(packId);
          else exportSelectedPackIds.add(packId);
          render();
          break;
        }
        case "set-export-platform":
          exportPlatform = (el.dataset.val as ExportPlatform) || "deepseek";
          render();
          break;
        case "export-skill-zip": {
          if (exportSelectedPackIds.size === 0) return;
          setBusy("正在打包标准 Skill 压缩包（.zip）...");
          const res = await callServer<ExportZipResult>("app_export_skill_zip", {
            packIds: Array.from(exportSelectedPackIds),
            targetPlatform: exportPlatform,
          });
          setBusy("");
          if (res?.zipPath) {
            lastExportZip = res;
            render();
            showToast(`Skill 打包成功：${res.zipFileName}（共 ${res.skillCount} 个技能）`, "ok");
          }
          break;
        }
        case "reveal-export-zip": {
          if (!lastExportZip?.zipPath) return;
          await callServer("app_reveal_path", { targetPath: lastExportZip.zipPath });
          break;
        }
        case "toggle-snapshot-picker":
          showSnapshotPicker = !showSnapshotPicker;
          render();
          break;
        case "confirm-create-snapshot": {
          if (snapshotSaveMode === "custom" && !snapshotCustomDir.trim()) {
            showToast("请填写要另存的目标文件夹路径", "err");
            return;
          }
          const customOut = snapshotSaveMode === "custom" ? snapshotCustomDir.trim() : "";
          setBusy(customOut ? `正在生成快照并完整备份到 ${customOut}...` : "正在生成换机同步快照与插件镜像...");
          const next = await callServer<VaultState>("app_sync_snapshot", {
            outputDir: customOut || undefined,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            showSnapshotPicker = false;
            applyState(next);
            const saved = next.syncSnapshot?.savedDir || state!.vaultDir;
            showToast(`换机同步快照已保存至：${saved}`, "ok");
          }
          break;
        }
        case "reveal-snapshot-dir": {
          const target = lastSnapshotSavedDir || state!.vaultDir;
          if (target) await callServer("app_reveal_path", { targetPath: target });
          break;
        }
        case "sync-restore-local": {
          const dir = syncLocalFolderInput.trim() || state!.vaultDir;
          setBusy("正在同步恢复扩展插件、启停状态与全局常驻配置（可能需要 10–30 秒）...");
          const next = await callServer<VaultState>("app_sync_restore", {
            vaultDir: dir,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            applyState(next);
            showToast("已一键同步恢复到本机 Antigravity！", "ok");
          }
          break;
        }
        case "sync-git-push": {
          setBusy("正在生成快照并推送整个 Skill 仓库到私有 Git 备份库...");
          const next = await callServer<VaultState>("app_sync_git_push", {
            remoteUrl: syncRemoteUrl.trim() || undefined,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            applyState(next);
            showToast("已成功生成快照并推送到 Git 备份库！", "ok");
          }
          break;
        }
        case "sync-git-pull": {
          if (!syncRemoteUrl.trim()) {
            showToast("请填写你的私有 Git 备份库地址", "err");
            return;
          }
          setBusy(`正在从 Git 拉取到 ${state!.vaultDir} 并一键恢复到本机 Antigravity...`);
          const next = await callServer<VaultState>("app_sync_git_pull", {
            remoteUrl: syncRemoteUrl.trim(),
            targetDir: state!.vaultDir,
            autoRestore: true,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            applyState(next);
            showToast("已从 Git 拉取完成并一键同步恢复到本机 Antigravity！", "ok");
          }
          break;
        }
        case "open-external-url": {
          const url = el.dataset.url || "";
          if (!url) return;
          if (isStandaloneWeb) {
            window.open(url, "_blank", "noopener,noreferrer");
          } else if (mcpApp) {
            try {
              await mcpApp.openLink({ url });
            } catch {
              showToast(`请点击“复制”后在浏览器打开：${url}`, "info");
            }
          }
          break;
        }
        case "copy-url": {
          const url = el.dataset.url || "";
          if (!url) return;
          try {
            await navigator.clipboard.writeText(url);
            showToast(`已复制 GitHub 地址：${url}`, "ok");
          } catch {
            const ta = document.createElement("textarea");
            ta.value = url;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
            showToast(`已复制 GitHub 地址：${url}`, "ok");
          }
          break;
        }
        case "fill-gh":
          ghInput = el.dataset.val || "";
          render();
          break;
        case "install-github": {
          if (!ghInput.trim()) {
            showToast("请输入 GitHub 仓库地址", "err");
            return;
          }
          setBusy("正在克隆 GitHub 仓库并打包入库...");
          const next = await callServer<VaultState>("app_install_skill", {
            sourceType: "github",
            input: ghInput.trim(),
            packName: ghPackName.trim() || undefined,
            skillFilter: ghFilter.trim() || undefined,
            packageAsPlugin: ghPackageAsPlugin,
            enableInWorkspace: ghAutoEnableWs,
            enableGlobal: ghAutoEnableGlobal,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            const count = next.installed?.length || 0;
            const pkg = next.packagedPlugin;
            ghInput = "";
            ghPackName = "";
            ghFilter = "";
            currentTab = "workspace";
            applyState(next);
            showToast(
              pkg
                ? `已完整打包为 Antigravity 插件「${pkg.pluginName}」并入库（共 ${count} 个 Skill）`
                : `安装成功（共 ${count} 个 Skill）`,
              "ok"
            );
          }
          break;
        }
        case "install-local": {
          if (!localInput.trim()) {
            showToast("请输入本地目录路径", "err");
            return;
          }
          setBusy("正在导入本地目录到统一仓库...");
          const next = await callServer<VaultState>("app_install_skill", {
            sourceType: "local",
            input: localInput.trim(),
            packName: localPackName.trim() || undefined,
            enableInWorkspace: localAutoEnableWs,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            const count = next.installed?.length || 0;
            localInput = "";
            localPackName = "";
            currentTab = "workspace";
            applyState(next);
            showToast(`已导入 ${count} 个技能到统一仓库`, "ok");
          }
          break;
        }
      }
    };
  });
}

async function init() {
  render();
  if (isStandaloneWeb) {
    await refreshState();
    return;
  }

  mcpApp!.ontoolinput = () => {
    if (!state) render();
  };
  mcpApp!.ontoolresult = (result: any) => {
    if (result?.structuredContent) {
      applyState(result.structuredContent as VaultState);
    }
  };
  mcpApp!.onhostcontextchanged = (ctx: any) => {
    if (ctx?.theme) applyDocumentTheme(ctx.theme);
    if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
  };

  await mcpApp!.connect();
  const ctx = mcpApp!.getHostContext();
  if (ctx?.theme) applyDocumentTheme(ctx.theme);
  if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);

  window.setTimeout(() => {
    if (!state) void refreshState();
  }, 350);
}

void init();
