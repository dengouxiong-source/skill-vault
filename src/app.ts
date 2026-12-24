import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from "@modelcontextprotocol/ext-apps";

interface SkillItem {
  dirName: string;
  name: string;
  description: string;
  version?: string;
  descChars: number;
  estTokens: number;
  source: string;
  installType: string;
  originUrl: string;
  repoSlug?: string;
  branch?: string;
  subpath?: string;
  commit?: string;
  installedAt: string;
  updatedAt?: string;
  fileCount: number;
  skillDir: string;
  skillMdPath: string;
  exportable: boolean;
  exportBlockReason: string;
}

interface UpstreamSourceItem {
  sourceKey: string;
  packId: string;
  repoSlug: string;
  repoKey: string;
  repoUrl: string;
  displayUrl: string;
  originUrl: string;
  branch: string;
  subpath: string;
  sourceKind: "github" | "plugin-github";
  skillNames: string[];
  skillCount: number;
  localCommit: string;
  localCommitShort: string;
  skillFilter?: string;
  lastUpdatedAt?: string;
}

interface UpstreamSourceStatus extends UpstreamSourceItem {
  remoteCommit: string;
  remoteCommitShort: string;
  checkedAt: string;
  error: string;
  status: "update-available" | "up-to-date" | "untracked" | "error";
  hasUpdate: boolean;
}

interface PackUpstreamStatus {
  packId: string;
  title: string;
  status: "update-available" | "up-to-date" | "untracked" | "error";
  hasUpdate: boolean;
  hasUntracked: boolean;
  hasError: boolean;
  isMixedGithubPack: boolean;
  sources: UpstreamSourceStatus[];
}

interface ExtensionUpstreamSource {
  sourceKey: string;
  extDirName: string;
  repoSlug: string;
  repoKey: string;
  repoUrl: string;
  displayUrl: string;
  originUrl: string;
  branch: string;
  localCommit: string;
  localCommitShort: string;
  lastUpdatedAt?: string;
}

interface ExtensionUpstreamStatus extends ExtensionUpstreamSource {
  title: string;
  remoteCommit: string;
  remoteCommitShort: string;
  checkedAt: string;
  error: string;
  status: "update-available" | "up-to-date" | "untracked" | "error";
  hasUpdate: boolean;
  hasUntracked: boolean;
  hasError: boolean;
}

interface UpstreamCheckResult {
  checkedAt: string;
  summary: {
    totalPacks: number;
    totalExtensions?: number;
    totalSources: number;
    updateCount: number;
    untrackedCount: number;
    upToDateCount: number;
    errorCount: number;
  };
  packs: Record<string, PackUpstreamStatus>;
  extensions?: Record<string, ExtensionUpstreamStatus>;
}

interface ExtensionUpdateReport {
  extDirName: string;
  title: string;
  repoSlug: string;
  previousCommit: string;
  newCommit: string;
  updatedFilesCount: number;
  unchanged: boolean;
  note?: string;
  upstreamCheck?: UpstreamCheckResult;
}

interface UpstreamUpdateReport {
  packId: string;
  packTitle: string;
  updatedSkills: string[];
  addedSkills: string[];
  unchangedSkills: string[];
  missingUpstream: string[];
  skippedConflicts: string[];
  pluginSynced: boolean;
  pluginSyncedCount: number;
  pluginNote?: string;
  errors: string[];
  upstreamCheck?: UpstreamCheckResult;
}

interface UpstreamBatchReport {
  checkedCount: number;
  updatedPacks: string[];
  unchangedPacks: string[];
  updatedSkills: string[];
  addedSkills: string[];
  errors: string[];
  upstreamCheck?: UpstreamCheckResult;
}

interface SplitPackResult {
  originalPackId: string;
  createdPacks: Array<{ packId: string; title: string; repoSlug: string; skillCount: number }>;
}

interface PackItem {
  id: string;
  title: string;
  description: string;
  version?: string;
  versionCommit?: string;
  originalTitle: string;
  originalDisplayTitle: string;
  originalDescription: string;
  githubUrl?: string;
  upstreamSources?: UpstreamSourceItem[];
  isMixedGithubPack?: boolean;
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
  version?: string;
  githubUrl?: string;
  upstreamSource?: ExtensionUpstreamSource | null;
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
  globalRulesCount?: number;
  deletedPluginsCount: number;
  isGitRepo: boolean;
  gitRemote: string;
  gitInstalled?: boolean;
  gitUserName?: string;
  gitUserEmail?: string;
  gitIdentityConfigured?: boolean;
}

interface SyncReport {
  restoredPlugins: string[];
  updatedPlugins?: string[];
  skippedNewer?: string[];
  installedOfficial: string[];
  toggledStates: number;
  deletedCleaned: string[];
  globalSkillsRestored: number;
  globalRulesRestored?: string[];
  gitStashRef?: string;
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
  syncSnapshot?: { savedDir: string; pluginsCount: number; globalSkillsCount: number; globalRulesCount?: number; updatedAt: string } | null;
  syncReport?: SyncReport | null;
  gitConfigResult?: { userName: string; userEmail: string; commands: string[] } | null;
  syncPush?: {
    pushed: boolean;
    hadChanges: boolean;
    remoteUrl: string;
    userName: string;
    userEmail: string;
    pushedAt: string;
    snapshot: { savedDir: string; pluginsCount: number; globalSkillsCount: number; globalRulesCount?: number };
  } | null;
  installed?: string[];
  packagedPlugin?: { pluginName: string; pluginDir: string; skillCount: number } | null;
  upstreamUpdateReport?: UpstreamUpdateReport | null;
  extensionUpdateReport?: ExtensionUpdateReport | null;
  upstreamBatchReport?: UpstreamBatchReport | null;
  splitPackResult?: SplitPackResult | null;
}

interface SelfUpdateInfo {
  currentVersion: string;
  localCommit: string;
  remoteCommit: string;
  hasUpdate: boolean;
  isGitInstall: boolean;
  repoUrl: string;
  checkedAt: string;
  error?: string;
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
  brand: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3L4 7.5 12 12l8-4.5L12 3z"/><path d="M4 12.5L12 17l8-4.5"/><path d="M4 17.5L12 22l8-4.5"/></svg>`,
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
let expandedExts = new Set<string>();
let editingPackId = "";
let editPackTitle = "";
let editPackDesc = "";
let showAddWorkspace = false;
let showEditVaultDir = false;
let showSavePreset = false;
let foldMarketExts = false;
let foldWsMarketExts = false;
let foldWsSkillPacks = false;
let foldGlobalPacks = false;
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
let syncUpdateExisting = true;
let syncAutoStash = false;
let gitUserNameInput = "";
let gitUserEmailInput = "";
let gitIdentityDirty = false;
let foldGitConfig: boolean | null = null;
let gitConfigFeedback: { ok: boolean; title: string; detail: string; commands?: string[] } | null = null;
let syncPushFeedback: { ok: boolean; title: string; detail: string; time: string } | null = null;
let syncPullFeedback: { ok: boolean; title: string; detail: string; time: string } | null = null;
let showSnapshotPicker = false;
let snapshotSaveMode: "current" | "custom" = "current";
let snapshotCustomDir = "";
let lastSnapshotSavedDir = "";
let lastSyncReport: SyncReport | null = null;
let selfUpdateInfo: SelfUpdateInfo | null = null;
let checkingSelfUpdate = false;
let selfUpdateCheckedOnce = false;
let upstreamCheck: UpstreamCheckResult | null = null;
let checkingUpstream = false;
let upstreamCheckedOnce = false;
let updatingPackIds = new Set<string>();
let updatingExtIds = new Set<string>();
let lastUpstreamNotice: { ok: boolean; title: string; detail: string } | null = null;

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
  const duration = kind === "err" ? 7000 : 4500;
  toastTimer = window.setTimeout(() => {
    toastText = "";
    const t = document.getElementById("toast");
    if (t) {
      t.className = "toast hidden";
      t.textContent = "";
    }
  }, duration);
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

const LONG_RUNNING_TOOLS = new Set([
  "app_sync_git_push",
  "app_sync_git_pull",
  "app_sync_restore",
  "app_sync_snapshot",
  "app_install_skill",
  "app_update_pack_upstream",
  "app_update_extension_upstream",
  "app_update_all_upstream",
  "app_run_self_update",
]);

async function callServerResult<T = VaultState>(
  name: string,
  args: Record<string, unknown>,
  opts: { silent?: boolean } = {}
): Promise<{ data: T | null; error: string }> {
  try {
    if (isStandaloneWeb) {
      const resp = await fetch("/api/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, arguments: args }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        const errText = json.error || "操作失败";
        if (!opts.silent) showToast(errText, "err");
        return { data: null, error: errText };
      }
      return { data: json.structuredContent as T, error: "" };
    }

    const reqOptions = LONG_RUNNING_TOOLS.has(name) ? { timeout: 300_000 } : undefined;
    const res = await mcpApp!.callServerTool({ name, arguments: args }, reqOptions);
    if (res?.isError) {
      const txt =
        (res.content || [])
          .map((c: any) => (c.type === "text" ? c.text : ""))
          .join(" ")
          .trim() || "操作失败";
      if (!opts.silent) showToast(txt, "err");
      return { data: null, error: txt };
    }
    return { data: (res?.structuredContent as unknown as T) || null, error: "" };
  } catch (err: any) {
    const msg = err?.message || "请求失败";
    if (!opts.silent) showToast(msg, "err");
    return { data: null, error: msg };
  }
}

function formatMcpErrorHint(rawErr: string): string {
  if (/not found on mcp server/i.test(rawErr)) {
    return `${rawErr}\n提示：Antigravity 后台的 skill-vault MCP 服务尚未重载最新工具，请在插件管理中重载 skill-vault 或重启 Antigravity 后重试。`;
  }
  return rawErr;
}

async function callServer<T = VaultState>(
  name: string,
  args: Record<string, unknown>
): Promise<T | null> {
  const res = await callServerResult<T>(name, args);
  return res.data;
}

function applyState(next: VaultState | null) {
  if (!next) return;
  state = next;
  editVaultInput = next.vaultDir;
  if (!syncRemoteUrl && next.syncInfo?.gitRemote) syncRemoteUrl = next.syncInfo.gitRemote;
  if (!syncLocalFolderInput) syncLocalFolderInput = next.vaultDir;
  if (!gitIdentityDirty && next.syncInfo) {
    gitUserNameInput = next.syncInfo.gitUserName || "";
    gitUserEmailInput = next.syncInfo.gitUserEmail || "";
  }
  if (next.syncSnapshot?.savedDir) lastSnapshotSavedDir = next.syncSnapshot.savedDir;
  if (next.syncReport) lastSyncReport = next.syncReport;
  const exportablePackIds = new Set(next.packs.filter((p) => p.exportable).map((p) => p.id));
  exportSelectedPackIds = new Set(
    Array.from(exportSelectedPackIds).filter((id) => exportablePackIds.has(id))
  );
  render();
  if (!selfUpdateCheckedOnce) {
    selfUpdateCheckedOnce = true;
    void checkSelfUpdateSilent();
  }
  const hasAnyUpstream =
    next.packs.some((p) => (p.upstreamSources?.length || 0) > 0) ||
    (next.installedExtensions || []).some((e) => Boolean(e.upstreamSource));
  if (!upstreamCheckedOnce && hasAnyUpstream) {
    upstreamCheckedOnce = true;
    void checkUpstreamUpdatesSilent();
  }
}

async function checkSelfUpdateSilent() {
  if (checkingSelfUpdate) return;
  checkingSelfUpdate = true;
  try {
    const res = await callServerResult<SelfUpdateInfo>("app_check_self_update", { force: false }, { silent: true });
    if (res.data) {
      selfUpdateInfo = res.data;
      render();
    }
  } finally {
    checkingSelfUpdate = false;
  }
}

async function checkUpstreamUpdatesSilent() {
  if (checkingUpstream) return;
  checkingUpstream = true;
  try {
    const res = await callServerResult<UpstreamCheckResult>(
      "app_check_upstream_updates",
      { force: false },
      { silent: true }
    );
    if (res.data) {
      upstreamCheck = res.data;
      render();
    }
  } finally {
    checkingUpstream = false;
  }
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

function renderUpstreamBar(visiblePacks: PackItem[], visibleExts: ExtensionItem[] = []): string {
  const trackedPacks = visiblePacks.filter((p) => (p.upstreamSources?.length || 0) > 0);
  const trackedExts = visibleExts.filter((e) => Boolean(e.upstreamSource));
  if (trackedPacks.length === 0 && trackedExts.length === 0) return "";

  let totalSources = 0;
  let updateItems = 0;
  let untrackedItems = 0;
  let upToDateSources = 0;
  let errorSources = 0;

  for (const p of trackedPacks) {
    totalSources += p.upstreamSources?.length || 0;
    const st = upstreamCheck?.packs?.[p.id];
    if (!st) continue;
    if (st.hasUpdate) updateItems++;
    else if (st.hasUntracked) untrackedItems++;
    for (const s of st.sources || []) {
      if (s.status === "up-to-date") upToDateSources++;
      if (s.status === "error") errorSources++;
    }
  }

  for (const e of trackedExts) {
    totalSources += 1;
    const st = upstreamCheck?.extensions?.[e.dirName];
    if (!st) continue;
    if (st.hasUpdate) updateItems++;
    else if (st.hasUntracked) untrackedItems++;
    if (st.status === "up-to-date") upToDateSources++;
    if (st.status === "error") errorSources++;
  }

  const checked = Boolean(upstreamCheck);
  const anyUpdating = updatingPackIds.size > 0 || updatingExtIds.size > 0;
  const statusBadges = !checked
    ? `<span class="badge">已关联 ${totalSources} 个原 GitHub 作者源</span>`
    : [
        updateItems > 0 ? `<span class="badge official">${updateItems} 项有新提交</span>` : "",
        untrackedItems > 0 ? `<span class="badge info">${untrackedItems} 项待记录版本</span>` : "",
        updateItems === 0 && untrackedItems === 0 && errorSources === 0
          ? `<span class="badge ok">全部 ${totalSources} 个作者源已是最新</span>`
          : upToDateSources > 0
          ? `<span class="badge ok">${upToDateSources} 个已是最新</span>`
          : "",
        errorSources > 0 ? `<span class="badge err">${errorSources} 个检测失败</span>` : "",
      ]
        .filter(Boolean)
        .join("");

  const noticeHtml = lastUpstreamNotice
    ? `<div class="upstream-notice-box ${lastUpstreamNotice.ok ? "" : "err"}">
        <div>
          <div class="upstream-notice-title">${escapeHtml(lastUpstreamNotice.title)}</div>
          ${lastUpstreamNotice.detail ? `<div class="upstream-notice-detail">${escapeHtml(lastUpstreamNotice.detail)}</div>` : ""}
        </div>
        <button class="btn btn-ghost btn-xs" data-action="dismiss-upstream-notice">关闭</button>
      </div>`
    : "";

  return `
    <div class="upstream-bar top-level ${updateItems > 0 ? "has-update" : ""}">
      <div class="upstream-bar-head">
        <div class="upstream-bar-left">
          <span class="strong-label">GitHub 上游同步</span>
          ${statusBadges}
        </div>
        <div class="upstream-bar-right">
          <button class="btn btn-sm" data-action="check-upstream-updates" ${checkingUpstream || anyUpdating ? "disabled" : ""}>
            ${checkingUpstream ? "检测中..." : "检查 GitHub 更新"}
          </button>
          ${
            updateItems > 0
              ? `<button class="btn btn-update btn-sm" data-action="update-all-upstream" ${checkingUpstream || anyUpdating ? "disabled" : ""}>
                  一键更新全部 (${updateItems})
                </button>`
              : untrackedItems > 0
              ? `<button class="btn btn-sm" data-action="update-all-upstream-untracked" ${checkingUpstream || anyUpdating ? "disabled" : ""} title="首次从原 GitHub 作者仓库拉取最新文件并建立 commit 版本基线，后续即可精准提醒更新">
                  拉取并同步版本 (${untrackedItems})
                </button>`
              : ""
          }
        </div>
      </div>
      <div class="upstream-bar-sub">统一按原 GitHub 作者仓库检测与拉取更新（自动跳过个人 Skill 备份库）</div>
    </div>
    ${noticeHtml}
  `;
}

function formatVersionLabel(rawVersion?: string, shortCommit?: string): { text: string; title: string } {
  const v = String(rawVersion || "").trim();
  const c = String(shortCommit || "").trim();
  if (v) {
    const full = /^[a-z]/i.test(v) ? v : `v${v}`;
    const semverMatch = full.match(/^(v?\d+\.\d+(?:\.\d+)?)(?:[-+].+)$/i);
    const text = full.length > 12 && semverMatch ? semverMatch[1] : full;
    const title = c ? `当前版本 ${full}（Git 提交 ${c}）` : `当前版本 ${full}`;
    return { text, title };
  }
  if (c) {
    return { text: `@${c}`, title: `当前 Git 提交版本 ${c}` };
  }
  return { text: "本地版", title: "本地版本（未声明版本号）" };
}

function renderVersionBadge(rawVersion?: string, shortCommit?: string): string {
  const { text, title } = formatVersionLabel(rawVersion, shortCommit);
  return `<span class="badge ver" title="${escapeHtml(title)}">${escapeHtml(text)}</span>`;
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
  const packUp = upstreamCheck?.packs?.[pack.id] || null;
  const isUpdatingPack = updatingPackIds.has(pack.id);
  const upstreamSources = pack.upstreamSources || [];

  const stateBadge =
    packState === "all"
      ? `<span class="status-dot ok"><i class="dot"></i>${pack.isBundle ? "整包已开" : "已开启"}</span>`
      : packState === "partial"
      ? `<span class="status-dot warn"><i class="dot"></i>已开 ${enabledCount}/${pack.skillCount}</span>`
      : "";

  const upstreamDetailsHtml =
    upstreamSources.length > 0
      ? `<div class="upstream-source-list">
          ${
            pack.isMixedGithubPack
              ? `<div class="upstream-mixed-banner">
                  <span>检测到该套装混合了 <b>${upstreamSources.length}</b> 个不同的 GitHub 仓库（历史同名冲突），可安全拆分为独立套装（不影响已开启的技能与工作区配置）。</span>
                  <button class="btn btn-sm" data-action="split-mixed-pack" data-pack="${escapeHtml(pack.id)}" ${isUpdatingPack ? "disabled" : ""}>安全拆分为独立套装</button>
                </div>`
              : ""
          }
          ${upstreamSources
            .map((src) => {
              const live = packUp?.sources?.find((x) => x.sourceKey === src.sourceKey) || null;
              let statusBadge = `<span class="badge">GitHub${src.localCommitShort ? ` · ${escapeHtml(src.localCommitShort)}` : ""}</span>`;
              if (live?.status === "update-available") {
                statusBadge = `<span class="badge official" title="检测到 GitHub 上游新提交">有新提交 ${escapeHtml(live.localCommitShort || "?")} → ${escapeHtml(live.remoteCommitShort)}</span>`;
              } else if (live?.status === "up-to-date") {
                statusBadge = `<span class="badge ok">已是最新 · ${escapeHtml(live.localCommitShort || live.remoteCommitShort)}</span>`;
              } else if (live?.status === "untracked") {
                statusBadge = `<span class="badge info" title="此前安装时未记录 commit，点击拉取更新即可同步最新版并建立版本基线">待同步基线 · 远端 ${escapeHtml(live.remoteCommitShort)}</span>`;
              } else if (live?.status === "error") {
                statusBadge = `<span class="badge err" title="${escapeHtml(live.error)}">检测失败</span>`;
              }
              const subInfo = [src.branch ? `分支:${src.branch}` : "", src.subpath ? src.subpath : "", `${src.skillCount} 技能`]
                .filter(Boolean)
                .join(" · ");
              return `<div class="upstream-source-row">
                <div class="upstream-source-main">
                  <span class="origin-label">GitHub：</span>
                  <code class="origin-url">${escapeHtml(src.repoSlug)}</code>
                  <span class="meta-sep">${escapeHtml(subInfo)}</span>
                  ${statusBadge}
                </div>
                <div class="upstream-source-ops">
                  <button class="btn btn-xs" data-action="open-external-url" data-url="${escapeHtml(src.displayUrl)}">打开</button>
                  <button class="btn btn-xs" data-action="copy-url" data-url="${escapeHtml(src.originUrl || src.displayUrl)}">复制</button>
                  <button class="btn btn-xs" data-action="check-pack-upstream" data-pack="${escapeHtml(pack.id)}" ${checkingUpstream || isUpdatingPack ? "disabled" : ""}>检查</button>
                  <button class="btn ${live?.hasUpdate ? "btn-update" : ""} btn-xs" data-action="update-pack-upstream" data-pack="${escapeHtml(pack.id)}" data-source-key="${escapeHtml(src.sourceKey)}" ${isUpdatingPack ? "disabled" : ""}>${isUpdatingPack ? "更新中..." : "拉取更新"}</button>
                </div>
              </div>`;
            })
            .join("")}
        </div>`
      : pack.githubUrl
      ? `<div class="origin-row">
          <span class="origin-label">GitHub 地址：</span>
          <code class="origin-url">${escapeHtml(pack.githubUrl)}</code>
          <button class="btn btn-sm" style="padding:2px 9px;font-size:12.5px;" data-action="open-external-url" data-url="${escapeHtml(pack.githubUrl)}">打开</button>
          <button class="btn btn-sm" style="padding:2px 9px;font-size:12.5px;" data-action="copy-url" data-url="${escapeHtml(pack.githubUrl)}">复制</button>
        </div>`
      : "";

  const originMetaHtml = isExpanded
    ? `<div class="origin-meta-box">
        <div class="origin-row">
          <span class="origin-label">原始插件 / 套装名称：</span>
          <span class="origin-val">${escapeHtml(pack.originalDisplayTitle)}</span>
          <code class="origin-id">${escapeHtml(pack.id)}</code>
          ${pack.isRenamed ? `<span class="badge info">已自定义改名</span>` : ""}
        </div>
        ${upstreamDetailsHtml}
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

  const packMetaParts = [
    stateBadge,
    pack.isBundle ? `<span class="meta-sep">${pack.skillCount} 技能</span>` : "",
    !pack.exportable ? `<span class="meta-warn" title="${escapeHtml(pack.exportBlockReason)}">仅 Antigravity</span>` : "",
  ].filter(Boolean);
  const packMetaHtml =
    packMetaParts.length > 0
      ? `<span class="head-meta">${packMetaParts.join(`<span class="meta-dot">·</span>`)}</span>`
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
            <span class="pack-title" title="${escapeHtml(pack.title)}">${escapeHtml(pack.title)}</span>
            <span class="head-badges">
              ${renderVersionBadge(pack.version, pack.versionCommit || pack.upstreamSources?.[0]?.localCommitShort)}
              ${pack.isOfficial ? `<span class="badge official">官方插件</span>` : ""}
              ${packUp?.hasUpdate ? `<span class="badge official">有更新</span>` : pack.isMixedGithubPack ? `<span class="badge warn" title="包含多个不同 GitHub 仓库，展开后可一键安全拆分">多仓混包</span>` : ""}
            </span>
            ${packMetaHtml}
          </div>
          <div class="pack-desc" title="${escapeHtml(pack.description)}">${escapeHtml(pack.description)}</div>
        </div>

        <div class="pack-right">
          ${
            packUp?.hasUpdate
              ? `<button class="btn btn-update btn-sm" data-action="update-pack-upstream" data-pack="${escapeHtml(pack.id)}" ${isUpdatingPack ? "disabled" : ""} title="从 GitHub 上游拉取最新技能文件">${isUpdatingPack ? "更新中..." : "更新"}</button>`
              : ""
          }
          <button class="btn btn-ghost btn-sm" data-action="start-rename-pack" data-pack="${escapeHtml(pack.id)}" title="自定义中文名称与备注">改名</button>
          <button class="btn btn-ghost btn-sm" data-action="${isWs ? "expand-pack" : "expand-global-pack"}" data-pack="${escapeHtml(pack.id)}">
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
  const canSync = ext.skillCount > 0 && ext.dirName !== "skill-vault" && !ext.isOfficial;
  const isExpanded = expandedExts.has(ext.dirName);
  const descText = ext.description || ext.dirName;
  const upSrc = ext.upstreamSource || null;
  const live = upSrc ? upstreamCheck?.extensions?.[ext.dirName] || null : null;
  const isUpdatingExt = updatingExtIds.has(ext.dirName);

  let extUpstreamHtml = "";
  if (upSrc) {
    let statusBadge = `<span class="badge">GitHub${upSrc.localCommitShort ? ` · ${escapeHtml(upSrc.localCommitShort)}` : ""}</span>`;
    if (live?.status === "update-available") {
      statusBadge = `<span class="badge official" title="检测到原 GitHub 作者仓库有新提交">有新提交 ${escapeHtml(live.localCommitShort || "?")} → ${escapeHtml(live.remoteCommitShort)}</span>`;
    } else if (live?.status === "up-to-date") {
      statusBadge = `<span class="badge ok">已是最新 · ${escapeHtml(live.localCommitShort || live.remoteCommitShort)}</span>`;
    } else if (live?.status === "untracked") {
      statusBadge = `<span class="badge info" title="尚未记录本地 commit，点击拉取更新即可同步最新版并建立版本基线">待同步基线 · 远端 ${escapeHtml(live.remoteCommitShort)}</span>`;
    } else if (live?.status === "error") {
      statusBadge = `<span class="badge err" title="${escapeHtml(live.error)}">检测失败</span>`;
    }
    const metaInfo = [ext.version ? `v${ext.version}` : "", ext.kind].filter(Boolean).join(" · ");
    extUpstreamHtml = `<div class="upstream-source-row">
      <div class="upstream-source-main">
        <span class="origin-label">GitHub：</span>
        <code class="origin-url">${escapeHtml(upSrc.repoSlug)}</code>
        ${metaInfo ? `<span class="meta-sep">${escapeHtml(metaInfo)}</span>` : ""}
        ${statusBadge}
      </div>
      <div class="upstream-source-ops">
        <button class="btn btn-xs" data-action="open-external-url" data-url="${escapeHtml(upSrc.displayUrl)}">打开</button>
        <button class="btn btn-xs" data-action="copy-url" data-url="${escapeHtml(upSrc.originUrl || upSrc.displayUrl)}">复制</button>
        <button class="btn btn-xs" data-action="check-ext-upstream" data-ext-dir="${escapeHtml(ext.dirName)}" ${checkingUpstream || isUpdatingExt ? "disabled" : ""}>检查</button>
        <button class="btn ${live?.hasUpdate ? "btn-update" : ""} btn-xs" data-action="update-ext-upstream" data-ext-dir="${escapeHtml(ext.dirName)}" ${isUpdatingExt ? "disabled" : ""}>${isUpdatingExt ? "更新中..." : "拉取更新"}</button>
      </div>
    </div>`;
  } else if (ext.githubUrl) {
    extUpstreamHtml = `<div class="ext-gh-row">
      <span class="muted">GitHub：</span>
      <code>${escapeHtml(ext.githubUrl)}</code>
      ${ext.isOfficial ? `<span class="badge">官方市场托管</span>` : ""}
      <button class="btn btn-xs" data-action="open-external-url" data-url="${escapeHtml(ext.githubUrl)}">打开</button>
      <button class="btn btn-xs" data-action="copy-url" data-url="${escapeHtml(ext.githubUrl)}">复制</button>
    </div>`;
  }

  const fullExtVer = ext.version ? (/^[a-z]/i.test(ext.version) ? ext.version : `v${ext.version}`) : "";
  const detailsHtml = isExpanded
    ? `<div class="ext-details">
        <div class="ext-details-desc">${escapeHtml(descText)}</div>
        ${
          fullExtVer.length > 12
            ? `<div class="ext-gh-row"><span class="muted">完整版本：</span><code>${escapeHtml(fullExtVer)}</code></div>`
            : ""
        }
        ${
          ext.skillNames && ext.skillNames.length > 0
            ? `<div class="ext-skill-chips">
                <span class="muted" style="font-size:var(--text-sm);">内置技能 (${ext.skillNames.length})：</span>
                ${ext.skillNames.map((s) => `<span class="ext-skill-chip">${escapeHtml(s)}</span>`).join("")}
              </div>`
            : ""
        }
        ${extUpstreamHtml}
        ${
          canSync
            ? `<div class="ext-gh-row">
                <button class="btn btn-xs" data-action="sync-ext-pack" data-dir="${escapeHtml(ext.dirName)}" title="重新同步整包进仓库（${ext.skillCount} 技能）">同步进仓库 (${ext.skillCount})</button>
              </div>`
            : ""
        }
      </div>`
    : "";

  const extMetaParts = [
    ext.enabled ? `<span class="status-dot ok"><i class="dot"></i>已开启</span>` : `<span class="meta-sep">已关闭</span>`,
    ext.hasMcp ? `<span class="meta-sep">含 MCP</span>` : "",
    ext.skillCount > 0 ? `<span class="meta-sep">${ext.skillCount} 技能</span>` : "",
  ].filter(Boolean);
  const extMetaHtml = `<span class="head-meta">${extMetaParts.join(`<span class="meta-dot">·</span>`)}</span>`;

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
        <div class="ext-main" data-action="expand-ext" data-ext-dir="${escapeHtml(ext.dirName)}">
          <div class="ext-head">
            <span class="ext-title" title="${escapeHtml(ext.title)}">${escapeHtml(ext.title)}</span>
            <span class="head-badges">
              ${renderVersionBadge(ext.version, ext.upstreamSource?.localCommitShort)}
              ${ext.isOfficial ? `<span class="badge official">官方插件</span>` : `<span class="badge">${escapeHtml(ext.kind)}</span>`}
              ${live?.hasUpdate ? `<span class="badge official">有更新</span>` : ""}
            </span>
            ${extMetaHtml}
          </div>
          <div class="ext-desc" title="${escapeHtml(descText)}">${escapeHtml(descText)}</div>
        </div>
        <div class="ext-right">
          ${
            live?.hasUpdate
              ? `<button class="btn btn-update btn-sm" data-action="update-ext-upstream" data-ext-dir="${escapeHtml(ext.dirName)}" ${isUpdatingExt ? "disabled" : ""} title="从原 GitHub 作者仓库拉取更新">${isUpdatingExt ? "更新中..." : "更新"}</button>`
              : ""
          }
          <button class="btn btn-ghost btn-sm" data-action="expand-ext" data-ext-dir="${escapeHtml(ext.dirName)}">
            ${isExpanded ? "收起 ▴" : "详情 ▾"}
          </button>
          ${
            ext.dirName !== "skill-vault"
              ? `<button class="btn btn-ghost-danger btn-sm btn-icon-text" data-action="ask-delete-ext" data-ext="${escapeHtml(ext.cliName || ext.name)}" data-title="${escapeHtml(ext.title)}" data-skills="${ext.skillCount}" title="卸载整个插件">
                  ${ICONS.trash}<span>卸载</span>
                </button>`
              : ""
          }
        </div>
      </div>
      ${detailsHtml}
    </div>`;
}

function renderGroupedPacks(
  packs: PackItem[],
  scope: "workspace" | "global"
): string {
  if (packs.length === 0) {
    return `<div class="empty-box">没有匹配的套装或技能</div>`;
  }
  return `<div class="pack-list">${packs.map((p) => renderPackCard(p, scope)).join("")}</div>`;
}

function partitionCatalog(s: VaultState) {
  const allExts = (s.installedExtensions || []).filter((e) => e.dirName !== "skill-vault");
  const officialExts = allExts.filter((e) => e.isOfficial);
  const officialDirSet = new Set(officialExts.map((e) => e.dirName));
  const officialPacks = s.packs.filter((p) => p.isOfficial && !officialDirSet.has(p.id));

  const nonOfficialPacks = s.packs.filter((p) => !p.isOfficial && !officialDirSet.has(p.id));
  const nonOfficialPackIdSet = new Set(nonOfficialPacks.map((p) => p.id));
  const nonOfficialExts = allExts.filter(
    (e) => !e.isOfficial && !nonOfficialPackIdSet.has(e.dirName)
  );

  return {
    officialExts,
    officialDirSet,
    officialPacks,
    nonOfficialPacks,
    nonOfficialPackIdSet,
    nonOfficialExts,
    allVisiblePacks: [...officialPacks, ...nonOfficialPacks],
  };
}

function filterExtensions(exts: ExtensionItem[]): ExtensionItem[] {
  const q = searchQuery.trim().toLowerCase();
  return exts.filter((ext) => {
    if (filterMode === "enabled" && !ext.enabled) return false;
    if (filterMode === "disabled" && ext.enabled) return false;
    if (!q) return true;
    return (
      ext.title.toLowerCase().includes(q) ||
      ext.name.toLowerCase().includes(q) ||
      ext.dirName.toLowerCase().includes(q) ||
      (ext.description || "").toLowerCase().includes(q) ||
      (ext.githubUrl || "").toLowerCase().includes(q)
    );
  });
}

function renderCatalogList(
  packs: PackItem[],
  exts: ExtensionItem[],
  scope: "workspace" | "global",
  emptyText: string
): string {
  type Entry =
    | { kind: "pack"; item: PackItem; activeRank: number; weight: number; title: string }
    | { kind: "ext"; item: ExtensionItem; activeRank: number; weight: number; title: string };

  const entries: Entry[] = [
    ...packs.map((p) => {
      const st = scope === "workspace" ? p.wsState : p.globalState;
      const activeRank = st === "all" ? 2 : st === "partial" ? 1 : 0;
      return {
        kind: "pack" as const,
        item: p,
        activeRank,
        weight: p.skillCount,
        title: p.title,
      };
    }),
    ...exts.map((e) => ({
      kind: "ext" as const,
      item: e,
      activeRank: e.enabled ? 2 : 0,
      weight: e.skillCount,
      title: e.title,
    })),
  ];

  if (entries.length === 0) {
    return `<div class="empty-box">${escapeHtml(emptyText)}</div>`;
  }

  entries.sort((a, b) => {
    if (a.activeRank !== b.activeRank) return b.activeRank - a.activeRank;
    if (a.weight !== b.weight) return b.weight - a.weight;
    return a.title.localeCompare(b.title, "zh-CN");
  });

  return `<div class="pack-list">${entries
    .map((entry) =>
      entry.kind === "pack"
        ? renderPackCard(entry.item, scope)
        : renderExtensionCard(entry.item)
    )
    .join("")}</div>`;
}

function renderGlobalTab(): string {
  if (!state) return "";

  const {
    officialExts,
    officialPacks,
    nonOfficialPacks,
    nonOfficialExts,
    allVisiblePacks,
  } = partitionCatalog(state);

  const officialTotal = officialExts.length + officialPacks.length;
  const officialEnabledCount =
    officialExts.filter((e) => e.enabled).length +
    officialPacks.filter((p) => p.globalState !== "none").length;

  const skillSuiteTotal = nonOfficialPacks.length + nonOfficialExts.length;
  const officialListHtml = renderCatalogList(
    officialPacks,
    officialExts,
    "global",
    "未检测到官方插件或官方套装"
  );
  const skillSuiteListHtml = renderCatalogList(
    nonOfficialPacks,
    nonOfficialExts,
    "global",
    "暂无非官方 Skill 套装或扩展"
  );

  return `
    <div class="page-head">
      <h2>全局常驻</h2>
      <p class="page-sub">统一归类为「官方」与「Skill 套装」两大分组，已开启项自动置顶；开启全局常驻后，所有新打开的工作区都会自动加载。</p>
    </div>

    ${renderUpstreamBar(allVisiblePacks, nonOfficialExts)}

    <section class="card-block">
      <button class="fold-section-head" data-action="toggle-fold-market-exts">
        <div class="fold-head-left">
          <span class="fold-caret">${foldMarketExts ? "▸" : "▾"}</span>
          <h3>官方</h3>
          <span class="badge ${officialEnabledCount > 0 ? "ok" : ""}">已开 ${officialEnabledCount} / ${officialTotal}</span>
        </div>
        <span class="fold-toggle-txt">${foldMarketExts ? "展开" : "收起"}</span>
      </button>
      ${
        foldMarketExts
          ? ""
          : `<p class="muted desc-p">所有官方插件与官方 GitHub 技能套装集中在此管理，不与下方 Skill 套装重复。</p>
             ${officialListHtml}`
      }
    </section>

    <section class="card-block">
      <div class="section-head">
        <button class="fold-section-head" style="flex:1;" data-action="toggle-fold-global-packs">
          <div class="fold-head-left">
            <span class="fold-caret">${foldGlobalPacks ? "▸" : "▾"}</span>
            <h3>Skill 套装</h3>
            <span class="badge">共 ${skillSuiteTotal} 项</span>
            <span class="badge ${state.globalSkills.length > 0 ? "ok" : ""}">全局常驻 ${state.globalSkills.length} 项</span>
          </div>
          <span class="fold-toggle-txt">${foldGlobalPacks ? "展开" : "收起"}</span>
        </button>
      </div>
      ${
        foldGlobalPacks
          ? ""
          : `<div class="section-head">
               <p class="muted desc-p">所有非官方 Skill 套装与扩展集中在此管理；开启全局常驻后自动写入 <code>${escapeHtml(state.globalConfigPath || "~/.gemini/config/skills.json")}</code>。</p>
               <button class="btn btn-sm" data-action="clear-global-skills" ${state.globalSkills.length === 0 ? "disabled" : ""}>清空全局常驻</button>
             </div>
             ${skillSuiteListHtml}`
      }
    </section>
  `;
}

function renderWorkspaceTab(): string {
  if (!state) return "";
  const wsSet = new Set(state.enabledSkills);
  const {
    officialExts,
    officialDirSet,
    officialPacks,
    nonOfficialPacks,
    nonOfficialExts,
    allVisiblePacks,
  } = partitionCatalog(state);

  const filteredOfficialExts = filterExtensions(officialExts);
  const filteredOfficialPacks = filterPacks(officialPacks, "workspace");
  const filteredNonOfficialPacks = filterPacks(nonOfficialPacks, "workspace");
  const filteredNonOfficialExts = filterExtensions(nonOfficialExts);

  const officialTotal = officialExts.length + officialPacks.length;
  const enabledOfficialCount =
    officialExts.filter((e) => e.enabled).length +
    officialPacks.filter((p) => p.wsState !== "none").length;

  const skillSuiteTotal = nonOfficialPacks.length + nonOfficialExts.length;
  const allCatalogCount = officialTotal + skillSuiteTotal;
  const q = searchQuery.trim().toLowerCase();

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

  const officialListHtml = renderCatalogList(
    filteredOfficialPacks,
    filteredOfficialExts,
    "workspace",
    "没有匹配的官方插件或套装"
  );

  const skillSuiteListHtml =
    viewMode === "packs"
      ? renderCatalogList(
          filteredNonOfficialPacks,
          filteredNonOfficialExts,
          "workspace",
          "没有匹配的 Skill 套装或扩展"
        )
      : (() => {
          const officialPackIdSet = new Set(officialPacks.map((p) => p.id));
          const flat = state!.skills
            .filter((s) => {
              if (officialDirSet.has(s.source) || officialPackIdSet.has(s.source)) return false;
              const on = wsSet.has(s.dirName);
              if (filterMode === "enabled" && !on) return false;
              if (filterMode === "disabled" && on) return false;
              if (!q) return true;
              return (
                s.dirName.toLowerCase().includes(q) ||
                s.description.toLowerCase().includes(q) ||
                s.source.toLowerCase().includes(q)
              );
            })
            .sort((a, b) => Number(wsSet.has(b.dirName)) - Number(wsSet.has(a.dirName)) || a.dirName.localeCompare(b.dirName));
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
                    ${s.version ? renderVersionBadge(s.version, s.commit?.slice(0, 7)) : ""}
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
          <button class="seg ${filterMode === "all" ? "active" : ""}" data-action="set-filter" data-val="all">全部 (${allCatalogCount})</button>
          <button class="seg ${filterMode === "enabled" ? "active" : ""}" data-action="set-filter" data-val="enabled">已开启</button>
          <button class="seg ${filterMode === "disabled" ? "active" : ""}" data-action="set-filter" data-val="disabled">未开启</button>
        </div>
        <div class="seg-group">
          <button class="seg ${viewMode === "packs" ? "active" : ""}" data-action="set-view" data-val="packs">按套装视图</button>
          <button class="seg ${viewMode === "flat" ? "active" : ""}" data-action="set-view" data-val="flat">全部展开</button>
        </div>
      </div>
    </section>

    ${renderUpstreamBar(allVisiblePacks, nonOfficialExts)}

    ${
      officialTotal > 0
        ? `<section class="card-block" style="margin-bottom:16px;">
            <button class="fold-section-head" data-action="toggle-fold-ws-market-exts">
              <div class="fold-head-left">
                <span class="fold-caret">${foldWsMarketExts ? "▸" : "▾"}</span>
                <h3>官方</h3>
                <span class="badge ${enabledOfficialCount > 0 ? "ok" : ""}">已开 ${enabledOfficialCount} / ${officialTotal}</span>
              </div>
              <span class="fold-toggle-txt">${foldWsMarketExts ? "展开" : "收起"}</span>
            </button>
            ${
              foldWsMarketExts
                ? ""
                : `<p class="muted desc-p">所有官方插件与官方 GitHub 套装；官方插件开关与全局状态实时同步，官方套装按工作区独立勾选。</p>
                   ${officialListHtml}`
            }
          </section>`
        : ""
    }

    <section class="card-block">
      <button class="fold-section-head" data-action="toggle-fold-ws-skill-packs">
        <div class="fold-head-left">
          <span class="fold-caret">${foldWsSkillPacks ? "▸" : "▾"}</span>
          <h3>Skill 套装</h3>
          <span class="badge">共 ${skillSuiteTotal} 项</span>
        </div>
        <span class="fold-toggle-txt">${foldWsSkillPacks ? "展开" : "收起"}</span>
      </button>
      ${foldWsSkillPacks ? "" : skillSuiteListHtml}
    </section>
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
              <span class="pack-title" title="${escapeHtml(p.title)}">${escapeHtml(p.title)}</span>
              <span class="head-badges">
                ${p.isOfficial ? `<span class="badge official">官方插件</span>` : ""}
                <span class="badge bundle">套装 · ${p.exportableCount} 技能</span>
                ${checked ? `<span class="badge ok">已选中打包</span>` : ""}
              </span>
            </div>
            <div class="pack-desc" title="${escapeHtml(p.description)}">${escapeHtml(p.description)}</div>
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
        <div class="ws-select-row">
          <input id="local-input" class="input" placeholder="例如：D:\\my-skills\\my-pack" value="${escapeHtml(localInput)}" />
          <button class="btn btn-md" data-action="browse-local-install">浏览</button>
        </div>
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

function buildGitConfigCmdPreview(name: string, email: string): string {
  const safeName = (name.trim() || "<你的用户名>").replace(/"/g, '\\"');
  const safeEmail = (email.trim() || "<你的邮箱>").replace(/"/g, '\\"');
  return `git config --global user.name "${safeName}" && git config --global user.email "${safeEmail}"`;
}

function renderSyncTab(): string {
  if (!state) return "";
  const info = state.syncInfo;
  const timeText = info?.updatedAt ? new Date(info.updatedAt).toLocaleString("zh-CN") : "尚未生成";
  const gitInstalled = info?.gitInstalled !== false;
  const gitIdentityReady = Boolean(info?.gitIdentityConfigured);
  const isGitConfigFolded = foldGitConfig !== null ? foldGitConfig : gitIdentityReady;
  const cmdPreview = buildGitConfigCmdPreview(gitUserNameInput, gitUserEmailInput);

  return `
    <div class="page-head">
      <h2>换机同步</h2>
      <p class="page-sub">把统一 Skill 仓库、扩展插件镜像、全局规则（GEMINI.md）、全局开关和「已删除记录」完整打包备份，换新电脑后一键拉取并全部复原到 Antigravity。</p>
    </div>

    <section class="card-block">
      <h3>当前仓库同步状态</h3>
      <div class="stats-bar">
        <div class="stats-left">
          <span class="stat-pill strong">同步快照：<b>${info?.hasSnapshot ? "已生成" : "未生成"}</b></span>
          <span class="stat-pill">已记录插件 <b>${info?.pluginsCount ?? 0}</b> 个</span>
          <span class="stat-pill">全局常驻 <b>${info?.globalSkillsCount ?? 0}</b> 项</span>
          <span class="stat-pill">全局规则 <b>${info?.globalRulesCount ?? 0}</b> 份</span>
          <span class="stat-pill">同步删除记录 <b>${info?.deletedPluginsCount ?? 0}</b> 条</span>
          <span class="stat-pill">全局 Git 身份：<b>${!gitInstalled ? "未安装 Git" : gitIdentityReady ? escapeHtml(info?.gitUserName || "已配置") : "未配置"}</b></span>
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

        <div class="git-config-box">
          <button class="fold-section-head" data-action="toggle-fold-git-config">
            <div class="fold-head-left">
              <span class="fold-caret">${isGitConfigFolded ? "▸" : "▾"}</span>
              <span class="strong-label">配置全局 Git 身份（推送到 GitHub 必备，请自行填写）</span>
              ${
                !gitInstalled
                  ? `<span class="badge warn">本机未检测到 Git</span>`
                  : gitIdentityReady
                    ? `<span class="badge ok">已配置：${escapeHtml(info?.gitUserName || "")}</span>`
                    : `<span class="badge warn">未配置 · 需先填写</span>`
              }
            </div>
            <span class="fold-toggle-txt">${isGitConfigFolded ? "展开" : "收起"}</span>
          </button>
          ${
            isGitConfigFolded
              ? ""
              : `<p class="muted small-note">提交并推送备份到 GitHub 需要本机全局 <code>user.name</code> 与 <code>user.email</code>。填写后点击「执行全局 Git 身份配置」，将直接写入本机 <code>~/.gitconfig</code>。</p>
                 <div class="git-form-grid">
                   <div class="git-field">
                     <label class="field-label" for="git-user-name">Git 用户名（<code>user.name</code>）</label>
                     <input id="git-user-name" class="input" placeholder="请自行填写，例如：zhangsan 或 GitHub 用户名" value="${escapeHtml(gitUserNameInput)}" />
                   </div>
                   <div class="git-field">
                     <label class="field-label" for="git-user-email">Git 邮箱（<code>user.email</code>）</label>
                     <input id="git-user-email" class="input" placeholder="请自行填写，例如：you@example.com（建议填写 GitHub 邮箱）" value="${escapeHtml(gitUserEmailInput)}" />
                   </div>
                 </div>
                 <div class="git-cmd-preview">
                   <span class="muted">对应命令：</span>
                   <code id="git-cmd-code">${escapeHtml(cmdPreview)}</code>
                 </div>
                 <div class="export-actions">
                   <button class="btn btn-md" data-action="save-git-identity">执行全局 Git 身份配置</button>
                   <button class="btn btn-sm" data-action="copy-git-config-cmd">复制配置命令</button>
                 </div>
                 ${
                   gitConfigFeedback
                     ? gitConfigFeedback.ok
                       ? `<div class="export-result-box">
                           <div class="export-result-head">
                             <span class="badge ok">配置成功</span>
                             <span class="export-result-name">${escapeHtml(gitConfigFeedback.title)}</span>
                           </div>
                           <div class="export-result-path">${escapeHtml(gitConfigFeedback.detail)}</div>
                         </div>`
                       : `<div class="sync-error-box">
                           <div class="sync-error-head">
                             <span class="badge err">配置失败</span>
                             <span class="sync-error-title">${escapeHtml(gitConfigFeedback.title)}</span>
                           </div>
                           <div class="sync-error-detail">${escapeHtml(gitConfigFeedback.detail)}</div>
                         </div>`
                     : ""
                 }`
          }
        </div>

        <label class="field-label" style="margin-top:6px;">推送到你自己的 GitHub 私有仓库（如 <code>用户名/my-skills-backup</code>，需本机已登录 Git 凭据 / PAT）</label>
        <div class="ws-select-row">
          <input id="sync-remote-input" class="input" placeholder="例如：dengouxiong-source/my-skills-backup 或完整 https://github.com/..." value="${escapeHtml(syncRemoteUrl)}" />
          <button class="btn btn-primary btn-md" data-action="sync-git-push">快照并推送到 GitHub</button>
        </div>

        ${
          syncPushFeedback
            ? syncPushFeedback.ok
              ? `<div class="export-result-box">
                  <div class="export-result-head">
                    <span class="badge ok">推送成功</span>
                    <span class="export-result-name">${escapeHtml(syncPushFeedback.title)}</span>
                  </div>
                  <div class="export-result-path">${escapeHtml(syncPushFeedback.detail)}</div>
                  <div class="muted small-note">完成时间：${escapeHtml(syncPushFeedback.time)}</div>
                </div>`
              : `<div class="sync-error-box">
                  <div class="sync-error-head">
                    <span class="badge err">推送失败</span>
                    <span class="sync-error-title">${escapeHtml(syncPushFeedback.title)}</span>
                  </div>
                  <div class="sync-error-detail">${escapeHtml(syncPushFeedback.detail)}</div>
                  <div class="sync-error-tips">排查建议：① 确认上方全局 Git 用户名与邮箱已配置正确；② 确认 GitHub 仓库已创建且地址无误；③ 确认本机已通过 Git 凭据管理器 / Token (PAT) 或 SSH 完成 GitHub 授权。</div>
                </div>`
            : ""
        }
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

        <label class="check-row" style="margin-top:6px;">
          <input id="sync-update-existing" type="checkbox" ${syncUpdateExisting ? "checked" : ""} />
          <span>覆盖更新已安装的本地备份插件（跳过本机版本更高的插件，不删除本地运行数据）</span>
        </label>
        <label class="check-row">
          <input id="sync-auto-stash" type="checkbox" ${syncAutoStash ? "checked" : ""} />
          <span>拉取前自动暂存本地未提交改动（<code>git stash -u</code>；远端无新提交时自动恢复，有新提交则保留防冲突）</span>
        </label>
      </div>

      ${
        syncPullFeedback && !syncPullFeedback.ok
          ? `<div class="sync-error-box" style="margin-top:10px;">
              <div class="sync-error-head">
                <span class="badge err">拉取失败</span>
                <span class="sync-error-title">${escapeHtml(syncPullFeedback.title)}</span>
              </div>
              <div class="sync-error-detail">${escapeHtml(syncPullFeedback.detail)}</div>
            </div>`
          : ""
      }

      ${
        lastSyncReport
          ? `<div class="export-result-box">
              <div class="export-result-head">
                <span class="badge ok">本机同步完成</span>
                <span class="export-result-name">全局常驻已恢复 ${lastSyncReport.globalSkillsRestored} 项 · 已同步 ${lastSyncReport.toggledStates} 个扩展启停状态</span>
              </div>
              ${lastSyncReport.globalRulesRestored && lastSyncReport.globalRulesRestored.length > 0 ? `<div class="export-result-path">已恢复全局规则：<code>${escapeHtml(lastSyncReport.globalRulesRestored.join("、"))}</code></div>` : ""}
              ${lastSyncReport.installedOfficial.length > 0 ? `<div class="export-result-path">已自动安装官方插件：<code>${escapeHtml(lastSyncReport.installedOfficial.join("、"))}</code></div>` : ""}
              ${lastSyncReport.restoredPlugins.length > 0 ? `<div class="export-result-path">已还原第三方扩展：<code>${escapeHtml(lastSyncReport.restoredPlugins.join("、"))}</code></div>` : ""}
              ${lastSyncReport.updatedPlugins && lastSyncReport.updatedPlugins.length > 0 ? `<div class="export-result-path">已覆盖更新本地备份插件：<code>${escapeHtml(lastSyncReport.updatedPlugins.join("、"))}</code></div>` : ""}
              ${lastSyncReport.skippedNewer && lastSyncReport.skippedNewer.length > 0 ? `<div class="export-result-path">已保护跳过（本机版本更高）：<code>${escapeHtml(lastSyncReport.skippedNewer.join("、"))}</code></div>` : ""}
              ${lastSyncReport.gitStashRef ? `<div class="export-result-path">本地未提交改动已安全暂存：<code>${escapeHtml(lastSyncReport.gitStashRef)}</code></div>` : ""}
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
      <header class="topbar">
        <div class="topbar-inner">
          <div class="topbar-brand">
            <div class="brand-icon">${ICONS.brand}</div>
            <div class="brand-meta">
              <div class="brand-title">Skill 仓库</div>
              <div class="mode-badge">${state.packs.length} 套装 · ${state.skills.length} 技能</div>
            </div>
          </div>

          <div class="topbar-update">
            ${
              selfUpdateInfo?.hasUpdate
                ? `<button class="update-pill has-update" data-action="run-self-update" title="发现远端新提交（${escapeHtml(selfUpdateInfo.localCommit || "本地")} → ${escapeHtml(selfUpdateInfo.remoteCommit)}），点击一键更新本地插件">
                    <span class="update-dot"></span>
                    <span>发现新版本 · 一键更新</span>
                  </button>`
                : `<button class="update-pill" data-action="check-self-update" ${checkingSelfUpdate ? "disabled" : ""} title="自动检测 GitHub 最新版本（当前 v${escapeHtml(selfUpdateInfo?.currentVersion || "2.13.3")}）">
                    <span>v${escapeHtml(selfUpdateInfo?.currentVersion || "2.13.3")}</span>
                    <span class="update-sep">·</span>
                    <span>${checkingSelfUpdate ? "检测中..." : "检查更新"}</span>
                  </button>`
            }
          </div>
        </div>
      </header>

      <div class="body-shell">
        <aside class="left-dock-rail" aria-label="主导航">
          <nav class="left-dock">
            <button class="nav-item ${currentTab === "global" ? "active" : ""}" data-action="switch-tab" data-tab="global">
              <span class="nav-count">${state.globalSkills.length}</span>
              <span class="nav-ico">${ICONS.global}</span>
              <span class="nav-label">全局常驻</span>
            </button>
            <button class="nav-item ${currentTab === "workspace" ? "active" : ""}" data-action="switch-tab" data-tab="workspace">
              <span class="nav-count">${state.enabledSkills.length}</span>
              <span class="nav-ico">${ICONS.workspace}</span>
              <span class="nav-label">工作区套装</span>
            </button>
            <button class="nav-item ${currentTab === "export" ? "active" : ""}" data-action="switch-tab" data-tab="export">
              <span class="nav-count">${exportablePackCount}</span>
              <span class="nav-ico">${ICONS.export}</span>
              <span class="nav-label">Skill 导出</span>
            </button>
            <button class="nav-item ${currentTab === "install" ? "active" : ""}" data-action="switch-tab" data-tab="install">
              <span class="nav-ico">${ICONS.install}</span>
              <span class="nav-label">安装新skill</span>
            </button>
            <button class="nav-item ${currentTab === "sync" ? "active" : ""}" data-action="switch-tab" data-tab="sync">
              <span class="nav-ico">${ICONS.sync}</span>
              <span class="nav-label">换机同步</span>
            </button>

            <div class="dock-sep"></div>

            <button class="nav-item dock-vault-btn" data-action="pick-vault-folder" title="当前本地仓库：${escapeHtml(state.vaultDir)}（点击弹出系统文件夹选择框切换）">
              <span class="nav-ico">${ICONS.folder}</span>
              <span class="nav-label">本地仓库</span>
              <span class="dock-vault-path">${escapeHtml(state.vaultDir)}</span>
            </button>

            <button class="dock-refresh-btn" data-action="refresh" title="刷新同步状态">
              ${ICONS.refresh}<span>刷新</span>
            </button>
          </nav>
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
  bindInput("sync-remote-input", (v) => {
    syncRemoteUrl = v;
    const other = document.getElementById("sync-pull-remote") as HTMLInputElement | null;
    if (other && other.value !== v) other.value = v;
  });
  bindInput("sync-pull-remote", (v) => {
    syncRemoteUrl = v;
    const other = document.getElementById("sync-remote-input") as HTMLInputElement | null;
    if (other && other.value !== v) other.value = v;
  });
  bindInput("sync-local-folder", (v) => (syncLocalFolderInput = v));
  bindInput("snapshot-custom-dir", (v) => (snapshotCustomDir = v));
  const updateGitPreview = () => {
    const codeEl = document.getElementById("git-cmd-code");
    if (codeEl) codeEl.textContent = buildGitConfigCmdPreview(gitUserNameInput, gitUserEmailInput);
  };
  bindInput("git-user-name", (v) => {
    gitUserNameInput = v;
    gitIdentityDirty = true;
    updateGitPreview();
  });
  bindInput("git-user-email", (v) => {
    gitUserEmailInput = v;
    gitIdentityDirty = true;
    updateGitPreview();
  });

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
  bindCheck("sync-update-existing", (v) => (syncUpdateExisting = v));
  bindCheck("sync-auto-stash", (v) => (syncAutoStash = v));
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
        case "check-self-update": {
          if (checkingSelfUpdate) return;
          checkingSelfUpdate = true;
          render();
          const res = await callServerResult<SelfUpdateInfo>("app_check_self_update", { force: true });
          checkingSelfUpdate = false;
          if (res.data) {
            selfUpdateInfo = res.data;
            render();
            if (res.data.error) {
              showToast(res.data.error, "err");
            } else if (res.data.hasUpdate) {
              showToast(`发现新版本（${res.data.remoteCommit}），点击右上角「一键更新」即可更新本地插件！`, "info");
            } else {
              showToast(`当前已是最新版本（v${res.data.currentVersion}${res.data.localCommit ? ` · ${res.data.localCommit}` : ""}）`, "ok");
            }
          } else {
            render();
          }
          break;
        }
        case "run-self-update": {
          setBusy("正在从 GitHub 拉取并自动更新本地 Skill 仓库插件...");
          const res = await callServerResult<VaultState & { selfUpdateResult?: { newVersion: string; newCommit: string; updateInfo?: SelfUpdateInfo } }>(
            "app_run_self_update",
            { workspacePath: state!.activeWorkspace || undefined }
          );
          setBusy("");
          if (res.data) {
            if (res.data.selfUpdateResult?.updateInfo) {
              selfUpdateInfo = res.data.selfUpdateResult.updateInfo;
            }
            applyState(res.data);
            const ver = res.data.selfUpdateResult?.newVersion || selfUpdateInfo?.currentVersion || "";
            if (isStandaloneWeb) {
              showToast(`已更新至最新版（v${ver}），即将自动刷新页面...`, "ok");
              window.setTimeout(() => window.location.reload(), 1400);
            } else {
              showToast(`已更新至最新版（v${ver}）！重新打开面板或重启 Antigravity 即可完整生效。`, "ok");
            }
          }
          break;
        }
        case "dismiss-upstream-notice":
          lastUpstreamNotice = null;
          render();
          break;
        case "check-upstream-updates": {
          if (checkingUpstream) return;
          checkingUpstream = true;
          render();
          const res = await callServerResult<UpstreamCheckResult>("app_check_upstream_updates", { force: true });
          checkingUpstream = false;
          if (res.data) {
            upstreamCheck = res.data;
            const s = res.data.summary;
            render();
            if (s.updateCount > 0) {
              showToast(`检测完成：发现 ${s.updateCount} 个 GitHub 上游源有新提交，可点击「一键更新」拉取`, "info");
            } else if (s.untrackedCount > 0) {
              showToast(`检测完成：有 ${s.untrackedCount} 个 GitHub 源尚未记录版本基线，可点击「拉取并同步版本」同步最新`, "info");
            } else if (s.errorCount > 0) {
              showToast(`检测完成：${s.upToDateCount} 个已是最新，${s.errorCount} 个仓库连接失败`, "err");
            } else {
              showToast(`检测完成：全部 ${s.totalSources} 个 GitHub 源均已是最新！`, "ok");
            }
          } else {
            lastUpstreamNotice = {
              ok: false,
              title: "检查 GitHub 上游更新失败",
              detail: formatMcpErrorHint(res.error || "请检查网络连接或 Git 配置"),
            };
            render();
          }
          break;
        }
        case "check-ext-upstream": {
          const extDirName = el.dataset.extDir || "";
          if (!extDirName || checkingUpstream) return;
          checkingUpstream = true;
          render();
          const res = await callServerResult<UpstreamCheckResult>("app_check_upstream_updates", {
            extDirName,
            force: true,
          });
          checkingUpstream = false;
          if (res.data) {
            if (!upstreamCheck) {
              upstreamCheck = res.data;
            } else {
              upstreamCheck = {
                ...upstreamCheck,
                checkedAt: res.data.checkedAt,
                extensions: { ...(upstreamCheck.extensions || {}), ...(res.data.extensions || {}) },
              };
            }
            const eSt = res.data.extensions?.[extDirName];
            render();
            if (eSt?.hasUpdate) showToast(`「${eSt.title}」发现原 GitHub 作者仓库新提交，可点击拉取更新`, "info");
            else if (eSt?.hasUntracked) showToast(`「${eSt.title}」尚未记录本地版本，点击「拉取更新」即可同步最新并建立基线`, "info");
            else if (eSt?.hasError) showToast(`「${eSt.title}」上游检测失败，请展开查看详情`, "err");
            else showToast(`「${eSt?.title || extDirName}」已是最新版本`, "ok");
          } else {
            render();
          }
          break;
        }
        case "update-ext-upstream": {
          const extDirName = el.dataset.extDir || "";
          if (!extDirName || updatingExtIds.has(extDirName)) return;
          const ext = (state!.installedExtensions || []).find((e) => e.dirName === extDirName);
          updatingExtIds.add(extDirName);
          setBusy(`正在从原 GitHub 作者仓库更新「${ext?.title || extDirName}」...`);
          render();
          const res = await callServerResult<VaultState>("app_update_extension_upstream", {
            extDirName,
            workspacePath: state!.activeWorkspace || undefined,
          });
          updatingExtIds.delete(extDirName);
          setBusy("");
          if (res.data) {
            const rep = res.data.extensionUpdateReport;
            if (rep?.upstreamCheck) upstreamCheck = rep.upstreamCheck;
            const detailParts = [
              rep?.unchanged
                ? `文件内容无变化，已同步最新 commit 版本基线（${rep.newCommit || ""}）`
                : `已从 ${rep?.repoSlug || "GitHub"} 更新 ${rep?.updatedFilesCount || 0} 个文件（${rep?.previousCommit ? `${rep.previousCommit} → ` : ""}${rep?.newCommit || ""}）`,
              rep?.note || "",
            ].filter(Boolean);
            lastUpstreamNotice = {
              ok: true,
              title: `「${rep?.title || ext?.title || extDirName}」上游更新完成`,
              detail: detailParts.join("\n"),
            };
            applyState(res.data);
            showToast(
              rep?.unchanged
                ? `「${rep?.title || extDirName}」已是最新，已同步版本基线`
                : `「${rep?.title || extDirName}」已更新至最新！`,
              "ok"
            );
          } else {
            lastUpstreamNotice = {
              ok: false,
              title: `「${ext?.title || extDirName}」上游更新失败（本地扩展未改动）`,
              detail: formatMcpErrorHint(res.error || "拉取失败"),
            };
            render();
          }
          break;
        }
        case "check-pack-upstream": {
          const packId = el.dataset.pack || "";
          if (!packId || checkingUpstream) return;
          checkingUpstream = true;
          render();
          const res = await callServerResult<UpstreamCheckResult>("app_check_upstream_updates", {
            packId,
            force: true,
          });
          checkingUpstream = false;
          if (res.data) {
            if (!upstreamCheck) {
              upstreamCheck = res.data;
            } else {
              upstreamCheck = {
                ...upstreamCheck,
                checkedAt: res.data.checkedAt,
                packs: { ...upstreamCheck.packs, ...res.data.packs },
              };
            }
            const pSt = res.data.packs?.[packId];
            render();
            if (pSt?.hasUpdate) showToast(`「${pSt.title}」发现 GitHub 上游新提交，可点击拉取更新`, "info");
            else if (pSt?.hasUntracked) showToast(`「${pSt.title}」尚未记录本地版本，点击「拉取更新」即可同步最新并建立基线`, "info");
            else if (pSt?.hasError) showToast(`「${pSt.title}」上游检测失败，请展开查看详情`, "err");
            else showToast(`「${pSt?.title || packId}」已是最新版本`, "ok");
          } else {
            render();
          }
          break;
        }
        case "update-pack-upstream": {
          const packId = el.dataset.pack || "";
          const sourceKey = el.dataset.sourceKey || "";
          if (!packId || updatingPackIds.has(packId)) return;
          const pack = state!.packs.find((p) => p.id === packId);
          updatingPackIds.add(packId);
          setBusy(`正在从 GitHub 拉取并原子更新「${pack?.title || packId}」...`);
          render();
          const res = await callServerResult<VaultState>("app_update_pack_upstream", {
            packId,
            sourceKey: sourceKey || undefined,
            includeNewSkills: true,
            workspacePath: state!.activeWorkspace || undefined,
          });
          updatingPackIds.delete(packId);
          setBusy("");
          if (res.data) {
            const rep = res.data.upstreamUpdateReport;
            if (rep?.upstreamCheck) upstreamCheck = rep.upstreamCheck;
            const changed = rep?.updatedSkills?.length || 0;
            const added = rep?.addedSkills?.length || 0;
            const unchanged = rep?.unchangedSkills?.length || 0;
            const detailParts = [
              changed > 0 ? `已更新 ${changed} 个技能（${rep!.updatedSkills.slice(0, 6).join("、")}${changed > 6 ? " 等" : ""}）` : "",
              added > 0 ? `新增 ${added} 个上游技能（${rep!.addedSkills.slice(0, 6).join("、")}${added > 6 ? " 等" : ""}）` : "",
              changed === 0 && added === 0 && unchanged > 0 ? `文件内容无变化（共 ${unchanged} 个技能），已同步最新 commit 版本基线` : "",
              rep?.pluginSynced ? `已同步更新对应纯技能插件（${rep.pluginSyncedCount} 项）` : "",
              rep?.pluginNote || "",
              rep?.missingUpstream?.length ? `保留了上游未匹配到的本地技能：${rep.missingUpstream.join("、")}` : "",
              rep?.errors?.length ? `部分失败：${rep.errors.join("；")}` : "",
            ].filter(Boolean);
            lastUpstreamNotice = {
              ok: !(rep?.errors?.length),
              title: `「${rep?.packTitle || pack?.title || packId}」上游更新完成`,
              detail: detailParts.join("\n"),
            };
            applyState(res.data);
            showToast(
              changed + added > 0
                ? `已更新「${rep?.packTitle || packId}」：更新 ${changed} 项${added > 0 ? `，新增 ${added} 项` : ""}`
                : `「${rep?.packTitle || packId}」已是最新，已同步版本记录`,
              "ok"
            );
          } else {
            lastUpstreamNotice = {
              ok: false,
              title: `「${pack?.title || packId}」上游更新失败（本地仓库未改动）`,
              detail: formatMcpErrorHint(res.error || "拉取失败"),
            };
            render();
          }
          break;
        }
        case "update-all-upstream":
        case "update-all-upstream-untracked": {
          const includeUntracked = action === "update-all-upstream-untracked";
          setBusy(
            includeUntracked
              ? "正在拉取 GitHub 最新版本并建立本地版本基线（采用原子替换保护仓库）..."
              : "正在批量从 GitHub 拉取更新（采用原子替换保护仓库）..."
          );
          const res = await callServerResult<VaultState>("app_update_all_upstream", {
            includeUntracked,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (res.data) {
            const rep = res.data.upstreamBatchReport;
            if (rep?.upstreamCheck) upstreamCheck = rep.upstreamCheck;
            const detailParts = [
              rep?.updatedPacks?.length ? `内容有变更的套装：${rep.updatedPacks.join("、")}（更新 ${rep.updatedSkills.length} 项${rep.addedSkills.length ? `，新增 ${rep.addedSkills.length} 项` : ""}）` : "",
              rep?.unchangedPacks?.length ? `内容无变更（仅同步版本基线）：${rep.unchangedPacks.join("、")}` : "",
              rep?.errors?.length ? `失败项（已跳过，未损坏本地）：\n${rep.errors.join("\n")}` : "",
            ].filter(Boolean);
            lastUpstreamNotice = {
              ok: !(rep?.errors?.length),
              title: `GitHub 上游批量同步完成（处理 ${rep?.checkedCount ?? 0} 个套装）`,
              detail: detailParts.join("\n") || "全部套装均已是最新。",
            };
            applyState(res.data);
            showToast(
              rep?.errors?.length
                ? `批量更新完成（含 ${rep.errors.length} 项失败，已保护跳过）`
                : `全部 GitHub 技能已同步至最新！`,
              rep?.errors?.length ? "info" : "ok"
            );
          } else {
            lastUpstreamNotice = {
              ok: false,
              title: "批量上游更新失败",
              detail: formatMcpErrorHint(res.error || "批量更新失败"),
            };
            render();
          }
          break;
        }
        case "split-mixed-pack": {
          const packId = el.dataset.pack || "";
          if (!packId) return;
          setBusy("正在安全拆分多仓库混合套装（不改动技能文件与工作区配置）...");
          const res = await callServerResult<VaultState>("app_split_mixed_pack", {
            packId,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (res.data) {
            const split = res.data.splitPackResult;
            upstreamCheck = null;
            upstreamCheckedOnce = false;
            lastUpstreamNotice = {
              ok: true,
              title: `已安全拆分为 ${split?.createdPacks?.length || 0} 个独立套装`,
              detail: (split?.createdPacks || [])
                .map((c) => `• ${c.title}（${c.packId} · ${c.repoSlug} · ${c.skillCount} 技能）`)
                .join("\n"),
            };
            applyState(res.data);
            showToast("多仓库混包已安全拆分为独立套装！", "ok");
          } else {
            lastUpstreamNotice = {
              ok: false,
              title: "拆分混包失败",
              detail: formatMcpErrorHint(res.error || "拆分失败"),
            };
            render();
          }
          break;
        }
        case "switch-tab":
          currentTab = (el.dataset.tab as TabKey) || "global";
          render();
          window.scrollTo(0, 0);
          break;
        case "set-filter":
          filterMode = (el.dataset.val as FilterMode) || "all";
          render();
          break;
        case "set-view":
          viewMode = (el.dataset.val as ViewMode) || "packs";
          render();
          break;
        case "expand-ext": {
          const dir = el.dataset.extDir || "";
          if (dir) {
            if (expandedExts.has(dir)) expandedExts.delete(dir);
            else expandedExts.add(dir);
            render();
          }
          break;
        }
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
        case "browse-local-install": {
          const picked = await callServer<{ cancelled: boolean; path: string }>("app_pick_folder", {
            title: "请选择要导入的本地 Skill 文件夹",
            initialDir: localInput || state!.vaultDir,
          });
          if (picked && !picked.cancelled && picked.path) {
            localInput = picked.path;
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
        case "toggle-fold-market-exts":
          foldMarketExts = !foldMarketExts;
          render();
          break;
        case "toggle-fold-ws-market-exts":
          foldWsMarketExts = !foldWsMarketExts;
          render();
          break;
        case "toggle-fold-ws-skill-packs":
          foldWsSkillPacks = !foldWsSkillPacks;
          render();
          break;
        case "toggle-fold-global-packs":
          foldGlobalPacks = !foldGlobalPacks;
          if (foldGlobalPacks) {
            expandedGlobalPacks.clear();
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
            updateExisting: syncUpdateExisting,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            applyState(next);
            showToast("已一键同步恢复到本机 Antigravity！", "ok");
          }
          break;
        }
        case "toggle-fold-git-config": {
          const currentlyFolded = foldGitConfig !== null ? foldGitConfig : Boolean(state!.syncInfo?.gitIdentityConfigured);
          foldGitConfig = !currentlyFolded;
          render();
          break;
        }
        case "save-git-identity": {
          const userName = gitUserNameInput.trim();
          const userEmail = gitUserEmailInput.trim();
          if (!userName || !userEmail) {
            const msg = "请先自行填写全局 Git 用户名（user.name）和邮箱（user.email）";
            gitConfigFeedback = { ok: false, title: "参数未填写完整", detail: msg };
            showToast(msg, "err");
            render();
            return;
          }
          setBusy("正在执行全局 Git 身份配置...");
          const res = await callServerResult<VaultState>("app_sync_git_config", {
            userName,
            userEmail,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (res.data) {
            gitIdentityDirty = false;
            const cfg = res.data.gitConfigResult;
            gitConfigFeedback = {
              ok: true,
              title: "已写入本机全局 Git 配置（~/.gitconfig）",
              detail: `当前身份：${cfg?.userName || userName} <${cfg?.userEmail || userEmail}>`,
              commands: cfg?.commands,
            };
            applyState(res.data);
            showToast("全局 Git 身份配置成功！", "ok");
          } else {
            const rawErr = res.error || "未知错误，请检查本机 Git 安装与 ~/.gitconfig 权限。";
            const detail = /not found on mcp server/i.test(rawErr)
              ? `${rawErr}\n提示：Antigravity 后台的 skill-vault MCP 服务尚未重启加载新工具，请在插件管理中重载/重启 skill-vault（或重启 Antigravity）后重试，也可先点击上方「复制配置命令」在终端执行。`
              : rawErr;
            gitConfigFeedback = {
              ok: false,
              title: "全局 Git 身份配置失败",
              detail,
            };
            render();
          }
          break;
        }
        case "copy-git-config-cmd": {
          const cmd = buildGitConfigCmdPreview(gitUserNameInput, gitUserEmailInput);
          try {
            await navigator.clipboard.writeText(cmd);
            showToast("已复制全局 Git 配置命令", "ok");
          } catch {
            const ta = document.createElement("textarea");
            ta.value = cmd;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
            showToast("已复制全局 Git 配置命令", "ok");
          }
          break;
        }
        case "sync-git-push": {
          const remoteTrimmed = syncRemoteUrl.trim();
          if (!remoteTrimmed && !state!.syncInfo?.gitRemote) {
            const msg = "请先填写你的 GitHub 私有备份仓库地址（如 用户名/my-skills-backup）";
            syncPushFeedback = { ok: false, title: "缺少 Git 仓库地址", detail: msg, time: new Date().toLocaleTimeString("zh-CN") };
            showToast(msg, "err");
            render();
            return;
          }
          setBusy("正在生成快照并推送整个 Skill 仓库到 GitHub...");
          const res = await callServerResult<VaultState>("app_sync_git_push", {
            remoteUrl: remoteTrimmed || undefined,
            userName: gitUserNameInput.trim() || undefined,
            userEmail: gitUserEmailInput.trim() || undefined,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          const nowStr = new Date().toLocaleTimeString("zh-CN");
          if (res.data) {
            gitIdentityDirty = false;
            const pushInfo = res.data.syncPush;
            syncPushFeedback = {
              ok: true,
              title: pushInfo?.hadChanges ? "已生成快照提交并推送到 GitHub" : "本地与远端已是最新状态，推送完成",
              detail: `目标仓库：${pushInfo?.remoteUrl || remoteTrimmed || state!.syncInfo?.gitRemote || "origin"} · 提交身份：${pushInfo?.userName || gitUserNameInput} <${pushInfo?.userEmail || gitUserEmailInput}>`,
              time: nowStr,
            };
            applyState(res.data);
            showToast("已成功生成快照并推送到 GitHub 备份库！", "ok");
          } else {
            syncPushFeedback = {
              ok: false,
              title: "推送到 GitHub 失败",
              detail: res.error || "推送失败，请检查 Git 身份、仓库地址及 GitHub 授权凭据。",
              time: nowStr,
            };
            render();
          }
          break;
        }
        case "sync-git-pull": {
          if (!syncRemoteUrl.trim()) {
            const msg = "请填写你的私有 Git 备份库地址";
            syncPullFeedback = { ok: false, title: "缺少 Git 仓库地址", detail: msg, time: new Date().toLocaleTimeString("zh-CN") };
            showToast(msg, "err");
            render();
            return;
          }
          setBusy(`正在从 Git 拉取到 ${state!.vaultDir} 并一键恢复到本机 Antigravity...`);
          const res = await callServerResult<VaultState>("app_sync_git_pull", {
            remoteUrl: syncRemoteUrl.trim(),
            targetDir: state!.vaultDir,
            autoRestore: true,
            updateExisting: syncUpdateExisting,
            autoStash: syncAutoStash,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (res.data) {
            syncPullFeedback = null;
            applyState(res.data);
            showToast("已从 Git 拉取完成并一键同步恢复到本机 Antigravity！", "ok");
          } else {
            syncPullFeedback = {
              ok: false,
              title: "从 Git 拉取或同步恢复失败",
              detail: res.error || "拉取失败，请检查仓库地址、网络连接或 GitHub 授权凭据。",
              time: new Date().toLocaleTimeString("zh-CN"),
            };
            render();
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
