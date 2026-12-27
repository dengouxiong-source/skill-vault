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

interface SyncSelfCheckItem {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  summary: string;
  details?: string[];
}

interface SyncSelfCheckReport {
  checkedAt: string;
  mode: "push" | "pull" | "snapshot" | "manual";
  ok: boolean;
  status: "pass" | "warn" | "fail";
  passCount: number;
  warnCount: number;
  failCount: number;
  totalCount: number;
  localHead?: string;
  remoteHead?: string;
  checks: SyncSelfCheckItem[];
}

interface SyncInfo {
  hasSnapshot: boolean;
  manifestVersion?: number;
  updatedAt: string;
  sourceHost: string;
  vaultSkillsCount?: number;
  looseSkillsCount?: number;
  untrackedLooseSkills?: string[];
  pluginsCount: number;
  globalSkillsCount: number;
  globalRulesCount?: number;
  deletedPluginsCount: number;
  deletedSkillsCount?: number;
  isGitRepo: boolean;
  gitRemote: string;
  localHead?: string;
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
  deletedSkillsCleaned?: string[];
  globalSkillsRestored: number;
  looseSkillsRestored?: string[];
  looseSkillsUpdated?: string[];
  globalRulesRestored?: string[];
  gitStashRef?: string;
  warnings: string[];
  selfCheck?: SyncSelfCheckReport | null;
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
  importables: ImportableItem[];
  installedExtensions: ExtensionItem[];
  syncInfo?: SyncInfo;
  syncSnapshot?: {
    savedDir: string;
    vaultSkillsCount?: number;
    looseSkillsCount?: number;
    autoCollectedLooseSkills?: string[];
    autoUpdatedLooseSkills?: string[];
    pluginsCount: number;
    globalSkillsCount: number;
    globalRulesCount?: number;
    updatedAt: string;
    selfCheck?: SyncSelfCheckReport | null;
  } | null;
  syncReport?: SyncReport | null;
  syncSelfCheck?: SyncSelfCheckReport | null;
  gitConfigResult?: { userName: string; userEmail: string; commands: string[] } | null;
  syncPush?: {
    pushed: boolean;
    hadChanges: boolean;
    remoteUrl: string;
    userName: string;
    userEmail: string;
    pushedAt: string;
    localHead?: string;
    remoteHead?: string;
    selfCheck?: SyncSelfCheckReport | null;
    snapshot: {
      savedDir: string;
      vaultSkillsCount?: number;
      looseSkillsCount?: number;
      autoCollectedLooseSkills?: string[];
      autoUpdatedLooseSkills?: string[];
      pluginsCount: number;
      globalSkillsCount: number;
      globalRulesCount?: number;
    };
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
  // 左侧导航与操作双色矢量图标（保留左侧导航图标，移除无意义的列表项图标）
  global: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.20" stroke="currentColor" stroke-width="1.85"/><path d="M3.6 9.5h16.8M3.6 14.5h16.8M12 3a13.5 13.5 0 0 0 0 18M12 3a13.5 13.5 0 0 1 0 18" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/></svg>`,
  workspace: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><rect x="3" y="4" width="8" height="7" rx="2.2" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.85"/><rect x="13" y="4" width="8" height="10" rx="2.2" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><rect x="3" y="13" width="8" height="7" rx="2.2" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><rect x="13" y="16" width="8" height="4" rx="1.8" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.85"/></svg>`,
  export: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M4 14.5v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M12 15V4m0 0L7.5 8.5M12 4l4.5 4.5" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  install: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2L12 3z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"/></svg>`,
  sync: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M19.5 16.5A4.5 4.5 0 0 0 18 7.7h-1.2A7 7 0 1 0 4.5 14.8" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 15l3-3 3 3M12 12v8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none"><path d="M3 7a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><rect x="4" y="11" width="16" height="10" rx="2.2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  search: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  zip: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><path d="M20 8.5V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8.5L20 8.5z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3v5.5h6M10 12h4M10 16h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  chevron: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  brand: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M12 2.8L3.8 7.4 12 12l8.2-4.6L12 2.8z" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="M3.8 12.2L12 16.8l8.2-4.6" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.8 16.8L12 21.4l8.2-4.6" stroke="currentColor" stroke-width="1.85" stroke-opacity="0.72" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

const isStandaloneWeb =
  typeof window !== "undefined" &&
  window.location.protocol.startsWith("http") &&
  window.self === window.top;

const mcpApp = isStandaloneWeb ? null : new App({ name: "Skill 仓库", version: "2.16.0" }, {});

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
let showWsDropdown = false;
let showEditVaultDir = false;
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
let lastSyncSelfCheck: SyncSelfCheckReport | null = null;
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
  "app_sync_self_check",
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
  const nextCheck =
    next.syncSelfCheck ||
    next.syncReport?.selfCheck ||
    next.syncPush?.selfCheck ||
    next.syncSnapshot?.selfCheck ||
    null;
  if (nextCheck) lastSyncSelfCheck = nextCheck;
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
  let statusText = `已关联 ${totalSources} 个 GitHub 作者源`;
  let statusClass = "";
  if (checked) {
    const parts: string[] = [];
    if (updateItems > 0) parts.push(`${updateItems} 项有新提交`);
    if (untrackedItems > 0) parts.push(`${untrackedItems} 项待记录基线`);
    if (errorSources > 0) parts.push(`${errorSources} 个检测失败`);
    if (parts.length === 0) {
      statusText = `全部 ${totalSources} 个作者源已是最新`;
      statusClass = "ok";
    } else {
      if (upToDateSources > 0) parts.push(`${upToDateSources} 个最新`);
      statusText = parts.join(" · ");
      statusClass = updateItems > 0 ? "warn" : errorSources > 0 ? "err" : "";
    }
  }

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
    <div class="upstream-bar ${updateItems > 0 ? "has-update" : ""}">
      <div class="upstream-bar-left">
        <span class="upstream-dot ${statusClass}"></span>
        <span class="strong-label">GitHub 上游</span>
        <span class="meta-dot">·</span>
        <span class="upstream-status-text ${statusClass}">${escapeHtml(statusText)}</span>
      </div>
      <div class="upstream-bar-right">
        <button class="btn btn-tonal btn-sm" data-action="check-upstream-updates" ${checkingUpstream || anyUpdating ? "disabled" : ""}>
          ${checkingUpstream ? "检测中..." : "检查更新"}
        </button>
        ${
          updateItems > 0
            ? `<button class="btn btn-update btn-sm" data-action="update-all-upstream" ${checkingUpstream || anyUpdating ? "disabled" : ""}>
                一键更新全部 (${updateItems})
              </button>`
            : untrackedItems > 0
            ? `<button class="btn btn-sm" data-action="update-all-upstream-untracked" ${checkingUpstream || anyUpdating ? "disabled" : ""} title="首次从原 GitHub 作者仓库拉取最新文件并建立 commit 版本基线，后续即可精准提醒更新">
                同步基线 (${untrackedItems})
              </button>`
            : ""
        }
      </div>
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
  return `<span class="meta-ver" title="${escapeHtml(title)}">${escapeHtml(text)}</span>`;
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
          <button class="btn btn-tonal btn-xs" data-action="open-external-url" data-url="${escapeHtml(pack.githubUrl)}">打开</button>
          <button class="btn btn-tonal btn-xs" data-action="copy-url" data-url="${escapeHtml(pack.githubUrl)}">复制</button>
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
    renderVersionBadge(pack.version, pack.versionCommit || pack.upstreamSources?.[0]?.localCommitShort),
    pack.isOfficial ? `<span class="meta-official">官方</span>` : "",
    pack.isBundle ? `<span>${pack.skillCount} 技能</span>` : "",
    packState === "partial" ? `<span class="meta-warn">已开 ${enabledCount}/${pack.skillCount}</span>` : "",
    packUp?.hasUpdate ? `<span class="meta-warn">有更新</span>` : "",
    pack.isMixedGithubPack ? `<span class="meta-warn" title="包含多个不同 GitHub 仓库，展开后可一键安全拆分">多仓混包</span>` : "",
    !pack.exportable ? `<span class="meta-warn" title="${escapeHtml(pack.exportBlockReason)}">仅 Antigravity</span>` : "",
  ].filter(Boolean);
  const packMetaHtml = `<span class="row-meta">${packMetaParts.join(`<span class="meta-dot">·</span>`)}</span>`;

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
          <button class="btn btn-tonal btn-sm" data-action="start-rename-pack" data-pack="${escapeHtml(pack.id)}" title="自定义中文名称与备注">改名</button>
          <button class="btn btn-tonal btn-sm btn-icon-text" data-action="${isWs ? "expand-pack" : "expand-global-pack"}" data-pack="${escapeHtml(pack.id)}">
            <span>${isExpanded ? "收起" : "展开"}</span><span class="btn-chevron ${isExpanded ? "up" : ""}">${ICONS.chevron}</span>
          </button>
          <button class="btn btn-ghost-danger btn-sm btn-icon-text" data-action="ask-delete-pack" data-pack="${escapeHtml(pack.id)}" title="整包删除该套装（含 3 秒确认）">
            ${ICONS.trash}<span class="btn-label-hide">删除</span>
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
        <div class="ext-details-inner">
          <div class="ext-details-desc">${escapeHtml(descText)}</div>
          ${
            fullExtVer.length > 12
              ? `<div class="ext-gh-row"><span class="muted">完整版本：</span><code>${escapeHtml(fullExtVer)}</code></div>`
              : ""
          }
          ${
            ext.skillNames && ext.skillNames.length > 0
              ? `<div class="ext-skill-chips">
                  <span class="muted">内置技能 (${ext.skillNames.length})：</span>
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
        </div>
      </div>`
    : "";

  const extMetaParts = [
    renderVersionBadge(ext.version, ext.upstreamSource?.localCommitShort),
    ext.isOfficial ? `<span class="meta-official">官方</span>` : `<span>${escapeHtml(ext.kind)}</span>`,
    ext.hasMcp ? `<span>含 MCP</span>` : "",
    ext.skillCount > 0 ? `<span>${ext.skillCount} 技能</span>` : "",
    live?.hasUpdate ? `<span class="meta-warn">有更新</span>` : "",
  ].filter(Boolean);
  const extMetaHtml = `<span class="row-meta">${extMetaParts.join(`<span class="meta-dot">·</span>`)}</span>`;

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
          <button class="btn btn-tonal btn-sm btn-icon-text" data-action="expand-ext" data-ext-dir="${escapeHtml(ext.dirName)}">
            <span>${isExpanded ? "收起" : "详情"}</span><span class="btn-chevron ${isExpanded ? "up" : ""}">${ICONS.chevron}</span>
          </button>
          ${
            ext.dirName !== "skill-vault"
              ? `<button class="btn btn-ghost-danger btn-sm btn-icon-text" data-action="ask-delete-ext" data-ext="${escapeHtml(ext.cliName || ext.name)}" data-title="${escapeHtml(ext.title)}" data-skills="${ext.skillCount}" title="卸载整个插件">
                  ${ICONS.trash}<span class="btn-label-hide">卸载</span>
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
      <p class="page-sub">开启后所有工作区自动加载，已开启项置顶显示。</p>
    </div>

    ${renderUpstreamBar(allVisiblePacks, nonOfficialExts)}

    <section class="catalog-section ${foldMarketExts ? "is-collapsed" : "is-open"}">
      <div class="catalog-section-head">
        <button class="fold-section-head" data-action="toggle-fold-market-exts">
          <div class="fold-head-left">
            <span class="section-accent-bar"></span>
            <h3>官方</h3>
            <span class="fold-count-pill ${officialEnabledCount > 0 ? "active" : ""}">已开 ${officialEnabledCount} / ${officialTotal}</span>
          </div>
          <span class="fold-pill"><span>${foldMarketExts ? "展开" : "收起"}</span><span class="btn-chevron ${foldMarketExts ? "" : "up"}">${ICONS.chevron}</span></span>
        </button>
      </div>
      ${foldMarketExts ? "" : officialListHtml}
    </section>

    <section class="catalog-section ${foldGlobalPacks ? "is-collapsed" : "is-open"}">
      <div class="catalog-section-head">
        <button class="fold-section-head" data-action="toggle-fold-global-packs">
          <div class="fold-head-left">
            <span class="section-accent-bar"></span>
            <h3>Skill 套装</h3>
            <span class="fold-count-pill">共 ${skillSuiteTotal} 项</span>
            ${state.globalSkills.length > 0 ? `<span class="fold-count-pill active">全局常驻 ${state.globalSkills.length} 项</span>` : ""}
          </div>
        </button>
        <div class="section-head-actions">
          ${
            !foldGlobalPacks && state.globalSkills.length > 0
              ? `<button class="btn btn-tonal btn-sm" data-action="clear-global-skills">清空常驻</button>`
              : ""
          }
          <button class="fold-pill" data-action="toggle-fold-global-packs">
            <span>${foldGlobalPacks ? "展开" : "收起"}</span><span class="btn-chevron ${foldGlobalPacks ? "" : "up"}">${ICONS.chevron}</span>
          </button>
        </div>
      </div>
      ${foldGlobalPacks ? "" : skillSuiteListHtml}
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
                  <div class="sub-desc" title="${escapeHtml(s.description || "")}">${escapeHtml(s.description || "（无简介）")}</div>
                </div>
              </div>`;
            })
            .join("")}</div>`;
        })();

  const activeWsIndex = state.workspaces.findIndex(
    (w) => w.path.toLowerCase() === state!.activeWorkspace.toLowerCase()
  );
  const activeWsEntry = activeWsIndex >= 0 ? state.workspaces[activeWsIndex] : null;
  const activeWsLabel = activeWsEntry
    ? `${activeWsIndex === 0 ? "★ " : ""}${activeWsEntry.name} (${activeWsEntry.path})`
    : state.activeWorkspace || "请先添加工作区目录";

  return `
    <div class="page-head">
      <h2>工作区套装</h2>
      <p class="page-sub">按项目隔离技能套装，减少无关 Skill 的上下文消耗。</p>
    </div>

    <section class="ws-panel">
      <div class="ws-select-wrap">
        <div class="ws-select-row">
          <div class="ws-dropdown" id="ws-dropdown">
            <button
              type="button"
              id="ws-select"
              class="ws-dropdown-trigger"
              data-action="toggle-ws-dropdown"
              aria-haspopup="listbox"
              aria-expanded="${showWsDropdown ? "true" : "false"}"
              title="${escapeHtml(activeWsLabel)}"
            >
              <span class="ws-dropdown-text">${escapeHtml(activeWsLabel)}</span>
              <span class="btn-chevron ${showWsDropdown ? "up" : ""}">${ICONS.chevron}</span>
            </button>
            ${
              showWsDropdown
                ? `<div class="ws-dropdown-menu" role="listbox">
                    ${
                      state.workspaces.length === 0
                        ? `<div class="ws-dropdown-empty">暂无已记录工作区，请点击右侧「+ 添加目录」</div>`
                        : state.workspaces
                            .map((w, idx) => {
                              const isActive = w.path.toLowerCase() === state!.activeWorkspace.toLowerCase();
                              return `<button
                                type="button"
                                class="ws-dropdown-item ${isActive ? "active" : ""}"
                                role="option"
                                aria-selected="${isActive ? "true" : "false"}"
                                data-action="select-workspace"
                                data-ws-path="${escapeHtml(w.path)}"
                              >
                                <div class="ws-dropdown-item-main">
                                  <span class="ws-dropdown-item-name">${idx === 0 ? "★ " : ""}${escapeHtml(w.name)}</span>
                                  <span class="ws-dropdown-item-path">${escapeHtml(w.path)}</span>
                                </div>
                                ${isActive ? `<span class="ws-dropdown-check">${ICONS.check}</span>` : ""}
                              </button>`;
                            })
                            .join("")
                    }
                  </div>`
                : ""
            }
          </div>
          <button class="btn btn-tonal btn-md" data-action="toggle-add-ws">+ 添加目录</button>
        </div>
      </div>

      ${
        showAddWorkspace
          ? `<div class="inline-form">
              <input id="new-ws-input" class="input" placeholder="输入项目绝对路径，例如 F:\\AIGC\\other" value="${escapeHtml(newWsPath)}" />
              <button class="btn btn-md" data-action="browse-new-ws">浏览</button>
              <button class="btn btn-primary btn-md" data-action="submit-add-ws">添加并切换</button>
              <button class="btn btn-ghost btn-md" data-action="toggle-add-ws">取消</button>
            </div>`
          : ""
      }

      <div class="stats-bar">
        <div class="stats-left">
          <span class="stat-item strong">工作区已开 <b>${state.enabledSkills.length}</b> 项</span>
          <span class="stat-item">全局常驻 <b>${state.globalSkills.length}</b> 项</span>
        </div>
        <div class="stats-right">
          <button class="btn btn-tonal btn-sm" data-action="clear-ws-skills" ${state.enabledSkills.length === 0 ? "disabled" : ""}>清空工作区</button>
        </div>
      </div>

      <div class="ws-hint ${state.activeWorkspace ? "" : "warn"}">
        ${
          state.activeWorkspace
            ? `配置文件：<code>${escapeHtml(state.workspaceConfigPath)}</code>`
            : "请先选择或添加一个工作区目录，再开启所需技能套装。"
        }
      </div>
    </section>

    <section class="toolbar">
      <div class="search-box">
        <span class="search-ico">${ICONS.search}</span>
        <input id="search-input" class="input search-input" placeholder="搜索套装名称、插件名或用途..." value="${escapeHtml(searchQuery)}" />
      </div>
      <div class="toolbar-controls">
        <div class="seg-group">
          <button class="seg ${filterMode === "all" ? "active" : ""}" data-action="set-filter" data-val="all">全部 (${allCatalogCount})</button>
          <button class="seg ${filterMode === "enabled" ? "active" : ""}" data-action="set-filter" data-val="enabled">已开</button>
          <button class="seg ${filterMode === "disabled" ? "active" : ""}" data-action="set-filter" data-val="disabled">未开</button>
        </div>
        <div class="seg-group">
          <button class="seg ${viewMode === "packs" ? "active" : ""}" data-action="set-view" data-val="packs">套装</button>
          <button class="seg ${viewMode === "flat" ? "active" : ""}" data-action="set-view" data-val="flat">平铺</button>
        </div>
      </div>
    </section>

    ${renderUpstreamBar(allVisiblePacks, nonOfficialExts)}

    ${
      officialTotal > 0
        ? `<section class="catalog-section ${foldWsMarketExts ? "is-collapsed" : "is-open"}">
            <div class="catalog-section-head">
              <button class="fold-section-head" data-action="toggle-fold-ws-market-exts">
                <div class="fold-head-left">
                  <span class="section-accent-bar"></span>
                  <h3>官方</h3>
                  <span class="fold-count-pill ${enabledOfficialCount > 0 ? "active" : ""}">已开 ${enabledOfficialCount} / ${officialTotal}</span>
                </div>
                <span class="fold-pill"><span>${foldWsMarketExts ? "展开" : "收起"}</span><span class="btn-chevron ${foldWsMarketExts ? "" : "up"}">${ICONS.chevron}</span></span>
              </button>
            </div>
            ${foldWsMarketExts ? "" : officialListHtml}
          </section>`
        : ""
    }

    <section class="catalog-section ${foldWsSkillPacks ? "is-collapsed" : "is-open"}">
      <div class="catalog-section-head">
        <button class="fold-section-head" data-action="toggle-fold-ws-skill-packs">
          <div class="fold-head-left">
            <span class="section-accent-bar"></span>
            <h3>Skill 套装</h3>
            <span class="fold-count-pill">共 ${skillSuiteTotal} 项</span>
          </div>
          <span class="fold-pill"><span>${foldWsSkillPacks ? "展开" : "收起"}</span><span class="btn-chevron ${foldWsSkillPacks ? "" : "up"}">${ICONS.chevron}</span></span>
        </button>
      </div>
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
              <span class="row-meta">
                ${p.isOfficial ? `<span class="meta-official">官方</span><span class="meta-dot">·</span>` : ""}
                <span>${p.exportableCount} 技能</span>
                ${checked ? `<span class="meta-dot">·</span><span class="meta-ok">已选中</span>` : ""}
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
            <span class="row-meta"><span class="meta-dot">·</span><span>技能套件</span></span>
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
            <span class="row-meta"><span class="meta-dot">·</span><span>${escapeHtml(e.kind || "系统扩展")}</span></span>
          </div>
          <div class="blocked-reason">Antigravity 专属系统扩展或主题插件，无法打包导出给外部 AI 软件运行</div>
        </div>
      </div>`
    ),
  ].join("");

  return `
    <div class="page-head">
      <h2>Skill 导出</h2>
      <p class="page-sub">勾选通用 Skill 套装，导出标准 <code>.zip</code> 压缩包用于外部 AI 平台。</p>
    </div>

    <section class="catalog-section is-open">
      <div class="catalog-section-head">
        <div class="fold-head-left">
          <span class="section-accent-bar"></span>
          <h3 class="section-head-title">可导出套装</h3>
          <span class="fold-count-pill">共 ${exportablePacks.length} 个 · 已排除 ${blockedPacks.length + systemOnlyExts.length} 项专属扩展</span>
        </div>
      </div>

      <div class="pack-list">
        ${packCardsHtml || `<div class="empty-box">暂无可跨平台导出的通用 Skill 套装</div>`}
      </div>
    </section>

    <section class="card-block">
      <div class="export-footer-bar">
        <div class="platform-row">
          <span class="field-label">目标平台</span>
          <div class="seg-group">
            <button class="seg ${exportPlatform === "deepseek" ? "active" : ""}" data-action="set-export-platform" data-val="deepseek">DeepSeek</button>
            <button class="seg ${exportPlatform === "claude" ? "active" : ""}" data-action="set-export-platform" data-val="claude">Claude</button>
            <button class="seg ${exportPlatform === "chatgpt" ? "active" : ""}" data-action="set-export-platform" data-val="chatgpt">ChatGPT</button>
            <button class="seg ${exportPlatform === "other" ? "active" : ""}" data-action="set-export-platform" data-val="other">其他</button>
          </div>
        </div>

        <div class="export-actions">
          <button class="btn btn-primary btn-lg btn-icon-text" data-action="export-skill-zip" ${selectedPacks.length === 0 ? "disabled" : ""}>
            ${ICONS.zip}<span>打包导出 (${selectedPacks.length} 套装 / ${selectedSkillTotal} 技能)</span>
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
                <button class="btn btn-sm" data-action="reveal-export-zip">打开所在文件夹</button>
                ${
                  isStandaloneWeb
                    ? `<a class="btn btn-primary btn-sm" href="/api/download?file=${encodeURIComponent(lastExportZip.zipFileName)}" download>下载 .zip</a>`
                    : ""
                }
              </div>
            </div>`
          : ""
      }
    </section>

    ${
      blockedItemsHtml
        ? `<section class="card-block">
            <h3>仅限 Antigravity 运行（已自动排除）</h3>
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
      <h2>安装新 Skill</h2>
      <p class="page-sub">从 GitHub 或本地文件夹收纳至 <code>${escapeHtml(state.vaultDir)}</code>，多 Skill 仓库自动打包为插件。</p>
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

        <div class="check-group">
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
        </div>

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
          <button class="btn btn-tonal btn-md" data-action="browse-local-install">浏览</button>
        </div>
        <label class="field-label">中文套装名称（可选）</label>
        <input id="local-pack-name" class="input" placeholder="例如：我的自定义文案套装" value="${escapeHtml(localPackName)}" />
        <div class="check-group">
          <label class="check-row">
            <input id="local-auto-ws" type="checkbox" ${localAutoEnableWs ? "checked" : ""} />
            <span>导入后立即在当前工作区开启</span>
          </label>
        </div>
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

function renderSyncSelfCheckCard(check: SyncSelfCheckReport | null): string {
  if (!check) return "";
  const modeLabelMap: Record<SyncSelfCheckReport["mode"], string> = {
    push: "推送后全量自检",
    pull: "拉取后全量自检",
    snapshot: "快照后全量自检",
    manual: "手动全量自检",
  };
  const badgeClass = check.status === "pass" ? "ok" : check.status === "warn" ? "warn" : "err";
  const badgeText =
    check.status === "pass"
      ? `自检全部通过 (${check.passCount}/${check.totalCount})`
      : check.status === "warn"
        ? `自检有提醒 (${check.passCount} 通过 · ${check.warnCount} 提醒)`
        : `自检发现异常 (${check.failCount} 失败 · ${check.warnCount} 提醒)`;
  const timeStr = check.checkedAt ? new Date(check.checkedAt).toLocaleTimeString("zh-CN") : "";
  const commitText =
    check.localHead && check.remoteHead
      ? check.localHead === check.remoteHead
        ? `本地/远端提交一致：${check.localHead}`
        : `本地 ${check.localHead} ≠ 远端 ${check.remoteHead}`
      : check.localHead
        ? `本地提交：${check.localHead}`
        : "";

  return `
    <div class="self-check-card status-${check.status}">
      <div class="self-check-head">
        <div class="export-result-head">
          <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
          <span class="strong-label">${escapeHtml(modeLabelMap[check.mode] || "全量同步自检")}</span>
          ${commitText ? `<code class="sync-meta-code">${escapeHtml(commitText)}</code>` : ""}
        </div>
        ${timeStr ? `<span class="muted small-note">${escapeHtml(timeStr)}</span>` : ""}
      </div>
      <div class="self-check-list">
        ${check.checks
          .map((item) => {
            const dotCls = item.status === "pass" ? "ok" : item.status === "warn" ? "warn" : "err";
            const statusText = item.status === "pass" ? "通过" : item.status === "warn" ? "提醒" : "异常";
            const detailsHtml =
              item.details && item.details.length > 0
                ? `<div class="self-check-details">${item.details.map((d) => `<div>· ${escapeHtml(d)}</div>`).join("")}</div>`
                : "";
            return `
              <div class="self-check-row">
                <span class="self-check-dot ${dotCls}" title="${statusText}"></span>
                <div class="self-check-body">
                  <div class="self-check-main">
                    <span class="self-check-label">${escapeHtml(item.label)}</span>
                    <span class="self-check-summary">${escapeHtml(item.summary)}</span>
                  </div>
                  ${detailsHtml}
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderSyncTab(): string {
  if (!state) return "";
  const info = state.syncInfo;
  const timeText = info?.updatedAt ? new Date(info.updatedAt).toLocaleString("zh-CN") : "尚未生成";
  const gitInstalled = info?.gitInstalled !== false;
  const gitIdentityReady = Boolean(info?.gitIdentityConfigured);
  const isGitConfigFolded = foldGitConfig !== null ? foldGitConfig : gitIdentityReady;
  const cmdPreview = buildGitConfigCmdPreview(gitUserNameInput, gitUserEmailInput);
  const untrackedLoose = info?.untrackedLooseSkills || [];

  return `
    <div class="page-head">
      <h2>换机同步</h2>
      <p class="page-sub">全量备份与拉取 Skill 仓库、本机散装学习技能、插件镜像、<span class="nowrap-inline">全局规则（<code>GEMINI.md</code>）</span>与启停状态，并自动执行全量自检。</p>
    </div>

    <div class="sync-overview-card">
      <div class="kpi-grid">
        <div class="kpi-cell">
          <span class="kpi-label">同步快照</span>
          <span class="kpi-val ${info?.hasSnapshot ? "accent" : "warn"}">${info?.hasSnapshot ? `v${info?.manifestVersion || 1} 已生成` : "未生成"}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">仓库 Skill</span>
          <span class="kpi-val">${info?.vaultSkillsCount ?? state.skills.length}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">已备插件</span>
          <span class="kpi-val">${info?.pluginsCount ?? 0}</span>
        </div>
        <div class="kpi-cell kpi-cell-half">
          <span class="kpi-label">全局常驻 / 规则</span>
          <span class="kpi-val">${info?.globalSkillsCount ?? 0} / ${info?.globalRulesCount ?? 0}</span>
        </div>
        <div class="kpi-cell kpi-cell-half">
          <span class="kpi-label">删除墓碑</span>
          <span class="kpi-val">${(info?.deletedPluginsCount ?? 0) + (info?.deletedSkillsCount ?? 0)}</span>
        </div>
        <div class="kpi-cell kpi-cell-wide">
          <span class="kpi-label">Git 身份</span>
          <span class="kpi-val ${!gitInstalled || !gitIdentityReady ? "warn" : "ok"}" title="${escapeHtml(info?.gitUserName || "")}">${!gitInstalled ? "未安装" : gitIdentityReady ? escapeHtml(info?.gitUserName || "已配置") : "未配置"}</span>
        </div>
      </div>
      <div class="sync-meta-strip">
        <div class="sync-meta-line">
          <span class="sync-meta-item"><span class="meta-key">最近快照</span><code class="sync-meta-code" title="${escapeHtml(timeText)}">${escapeHtml(timeText)}</code></span>
          ${info?.sourceHost ? `<span class="sync-meta-item"><span class="meta-key">来源设备</span><code class="sync-meta-code" title="${escapeHtml(info.sourceHost)}">${escapeHtml(info.sourceHost)}</code></span>` : ""}
          ${info?.localHead ? `<span class="sync-meta-item"><span class="meta-key">本地提交</span><code class="sync-meta-code">${escapeHtml(info.localHead)}</code></span>` : ""}
        </div>
        ${info?.gitRemote ? `<div class="sync-meta-line"><span class="sync-meta-item"><span class="meta-key">远端仓库</span><code class="sync-meta-code" title="${escapeHtml(info.gitRemote)}">${escapeHtml(info.gitRemote)}</code></span></div>` : ""}
      </div>
      <div class="sync-overview-actions">
        <button class="btn btn-tonal btn-sm" data-action="sync-self-check">运行全量同步自检</button>
        ${
          untrackedLoose.length > 0
            ? `<span class="badge warn" title="${escapeHtml(untrackedLoose.join("、"))}">发现 ${untrackedLoose.length} 项未入库散装技能（推送时将自动收录）</span>`
            : `<span class="badge ok">本机散装技能已对齐</span>`
        }
      </div>
      ${renderSyncSelfCheckCard(lastSyncSelfCheck)}
    </div>

    <section class="card-block">
      <h3>旧电脑全量备份与推送</h3>
      <p class="muted desc-p">生成快照时会自动扫描并收录 <code>~/.gemini/config/skills/</code> 下的本机自定义/学习沉淀技能，生成全量 Skill 文件指纹、非官方扩展镜像、全局规则与删除墓碑，并在推送后自动校验本地与远端提交一致。</p>
      <div class="form-col">
        <div class="export-actions">
          <button class="btn btn-primary btn-md" data-action="toggle-snapshot-picker">一键生成换机同步快照</button>
          ${
            lastSnapshotSavedDir
              ? `<button class="btn btn-tonal btn-md" data-action="reveal-snapshot-dir">打开备份文件夹</button>`
              : ""
          }
        </div>

        ${
          showSnapshotPicker
            ? `<div class="snapshot-picker-box">
                <div class="strong-label">选择同步快照的保存位置</div>
                <div class="check-group">
                  <label class="check-row">
                    <input type="radio" name="snap-mode" data-action="set-snap-mode" value="current" ${snapshotSaveMode === "current" ? "checked" : ""} />
                    <span>保存在当前仓库文件夹（<code>${escapeHtml(state.vaultDir)}</code>）</span>
                  </label>
                  <label class="check-row">
                    <input type="radio" name="snap-mode" data-action="set-snap-mode" value="custom" ${snapshotSaveMode === "custom" ? "checked" : ""} />
                    <span>更换保存位置（另存一份完整 Skill + 快照备份到其他文件夹）</span>
                  </label>
                </div>
                ${
                  snapshotSaveMode === "custom"
                    ? `<div class="ws-select-row">
                        <input id="snapshot-custom-dir" class="input" placeholder="输入或选择目标备份文件夹，例如 E:\\U盘备份\\skill" value="${escapeHtml(snapshotCustomDir)}" />
                        <button class="btn btn-tonal btn-md" data-action="browse-snapshot-dir">浏览文件夹</button>
                      </div>`
                    : ""
                }
                <div class="export-actions">
                  <button class="btn btn-primary btn-sm" data-action="confirm-create-snapshot">开始生成快照</button>
                  <button class="btn btn-tonal btn-sm" data-action="toggle-snapshot-picker">取消</button>
                </div>
              </div>`
            : ""
        }

        <div class="git-config-box">
          <button class="fold-section-head" data-action="toggle-fold-git-config">
            <div class="fold-head-left">
              <span class="section-accent-bar"></span>
              <span class="strong-label">全局 Git 身份</span>
              ${
                !gitInstalled
                  ? `<span class="badge warn">未检测到 Git</span>`
                  : gitIdentityReady
                    ? `<span class="badge ok">已配置：${escapeHtml(info?.gitUserName || "")}</span>`
                    : `<span class="badge warn">未配置 · 需先填写</span>`
              }
            </div>
            <span class="fold-pill"><span>${isGitConfigFolded ? "展开" : "收起"}</span><span class="btn-chevron ${isGitConfigFolded ? "" : "up"}">${ICONS.chevron}</span></span>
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

        <label class="field-label" style="margin-top:6px;">推送到你自己的 GitHub 私有仓库（如 <code class="nowrap-inline">用户名/my-skills-backup</code>，需本机已登录 Git 凭据 / PAT）</label>
        <div class="ws-select-row">
          <input id="sync-remote-input" class="input" placeholder="例如：dengouxiong-source/my-skills-backup 或完整 https://github.com/..." value="${escapeHtml(syncRemoteUrl)}" />
          <button class="btn btn-primary btn-md" data-action="sync-git-push">全量快照并推送（含自检）</button>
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
      <h3>新电脑全量拉取与恢复</h3>
      <p class="muted desc-p">拉取时先执行全量 <code>git fetch --prune</code> 刷新远端全部提交，再全量还原 Skill、散装自定义技能、官方与第三方插件、全局规则及启停状态，同步清理已删墓碑（先备份再删），最后自动完成 8 项全量自检。</p>

      <div class="form-col">
        <div class="sync-method-block">
          <label class="field-label strong-label">方式 A：从已拷贝 / 网盘同步过来的本地文件夹一键恢复</label>
          <div class="ws-select-row">
            <input id="sync-local-folder" class="input" placeholder="输入或选择新电脑上的 Skill 仓库路径，例如 D:\\skill" value="${escapeHtml(syncLocalFolderInput)}" />
            <button class="btn btn-tonal btn-md" data-action="browse-sync-local">浏览</button>
            <button class="btn btn-primary btn-md" data-action="sync-restore-local">一键同步恢复到本机</button>
          </div>
        </div>

        <div class="sync-method-block">
          <label class="field-label strong-label">方式 B：从私有 Git 备份库拉取并一键恢复（自动同步到当前仓库 <code>${escapeHtml(state.vaultDir)}</code>）</label>
          <div class="ws-select-row">
            <input id="sync-pull-remote" class="input" placeholder="你的私有 Git 备份库地址，例如：dengouxiong-source/my-skills-backup" value="${escapeHtml(syncRemoteUrl)}" />
            <button class="btn btn-primary btn-md" data-action="sync-git-pull">全量拉取、恢复并自检</button>
          </div>
        </div>

        <div class="check-group">
          <label class="check-row">
            <input id="sync-update-existing" type="checkbox" ${syncUpdateExisting ? "checked" : ""} />
            <span>覆盖更新已安装的本地备份插件（跳过本机版本更高的插件，不删除本地运行数据）</span>
          </label>
          <label class="check-row">
            <input id="sync-auto-stash" type="checkbox" ${syncAutoStash ? "checked" : ""} />
            <span>拉取前自动暂存本地未提交改动（<code>git stash -u</code>；远端无新提交时自动恢复，有新提交则保留防冲突）</span>
          </label>
        </div>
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
              ${lastSyncReport.looseSkillsRestored && lastSyncReport.looseSkillsRestored.length > 0 ? `<div class="export-result-path">已还原散装自定义技能：<code>${escapeHtml(lastSyncReport.looseSkillsRestored.join("、"))}</code></div>` : ""}
              ${lastSyncReport.looseSkillsUpdated && lastSyncReport.looseSkillsUpdated.length > 0 ? `<div class="export-result-path">已覆盖更新散装自定义技能：<code>${escapeHtml(lastSyncReport.looseSkillsUpdated.join("、"))}</code></div>` : ""}
              ${lastSyncReport.deletedSkillsCleaned && lastSyncReport.deletedSkillsCleaned.length > 0 ? `<div class="export-result-path">已按墓碑清理本机旧散装技能（已先备份）：<code>${escapeHtml(lastSyncReport.deletedSkillsCleaned.join("、"))}</code></div>` : ""}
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

  const verText = escapeHtml(selfUpdateInfo?.currentVersion || "2.15.0");
  const updateBtnHtml = selfUpdateInfo?.hasUpdate
    ? `<button class="update-pill has-update" data-action="run-self-update" title="发现远端新提交（${escapeHtml(selfUpdateInfo.localCommit || "本地")} → ${escapeHtml(selfUpdateInfo.remoteCommit)}），点击一键更新本地插件">
        <span class="update-dot"></span>
        <span>一键更新</span>
      </button>`
    : `<button class="update-pill" data-action="check-self-update" ${checkingSelfUpdate ? "disabled" : ""} title="自动检测 GitHub 最新版本（当前 v${verText}）">
        <span>v${verText}</span>
        <span class="meta-dot">·</span>
        <span>${checkingSelfUpdate ? "检测中" : "检查更新"}</span>
      </button>`;

  root.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar" aria-label="主导航">
        <div class="sidebar-brand">
          <div class="brand-left">
            <div class="brand-icon">${ICONS.brand}</div>
            <div class="brand-meta">
              <div class="brand-title">Skill 仓库</div>
              <div class="brand-sub">${state.packs.length} 套装 · ${state.skills.length} 技能</div>
            </div>
          </div>

          <div class="mobile-head-actions">
            ${updateBtnHtml}
            <button class="icon-btn" data-action="pick-vault-folder" title="切换本地仓库目录（当前：${escapeHtml(state.vaultDir)}）">${ICONS.folder}</button>
            <button class="icon-btn" data-action="refresh" title="刷新同步状态">${ICONS.refresh}</button>
          </div>
        </div>

        <nav class="sidebar-nav">
          <button class="nav-item ${currentTab === "global" ? "active" : ""}" data-action="switch-tab" data-tab="global">
            <span class="nav-ico tone-blue">${ICONS.global}</span>
            <span class="nav-label"><span class="nav-full">全局常驻</span><span class="nav-short">全局</span></span>
            <span class="nav-count">${state.globalSkills.length}</span>
          </button>
          <button class="nav-item ${currentTab === "workspace" ? "active" : ""}" data-action="switch-tab" data-tab="workspace">
            <span class="nav-ico tone-green">${ICONS.workspace}</span>
            <span class="nav-label"><span class="nav-full">工作区套装</span><span class="nav-short">工作区</span></span>
            <span class="nav-count">${state.enabledSkills.length}</span>
          </button>
          <button class="nav-item ${currentTab === "export" ? "active" : ""}" data-action="switch-tab" data-tab="export">
            <span class="nav-ico tone-orange">${ICONS.export}</span>
            <span class="nav-label"><span class="nav-full">Skill 导出</span><span class="nav-short">导出</span></span>
            <span class="nav-count">${exportablePackCount}</span>
          </button>
          <button class="nav-item ${currentTab === "install" ? "active" : ""}" data-action="switch-tab" data-tab="install">
            <span class="nav-ico tone-indigo">${ICONS.install}</span>
            <span class="nav-label"><span class="nav-full">安装新 Skill</span><span class="nav-short">安装</span></span>
          </button>
          <button class="nav-item ${currentTab === "sync" ? "active" : ""}" data-action="switch-tab" data-tab="sync">
            <span class="nav-ico tone-purple">${ICONS.sync}</span>
            <span class="nav-label"><span class="nav-full">换机同步</span><span class="nav-short">同步</span></span>
          </button>
        </nav>

        <div class="sidebar-footer">
          <button class="vault-path-btn" data-action="pick-vault-folder" title="点击切换本地 Skill 仓库目录：${escapeHtml(state.vaultDir)}">
            <span class="vault-path-ico tone-teal">${ICONS.folder}</span>
            <span class="vault-path-text">
              <span class="vault-path-top">本地仓库</span>
              <span class="vault-path-val">${escapeHtml(state.vaultDir)}</span>
            </span>
          </button>

          <div class="sidebar-util-row">
            ${updateBtnHtml}
            <button class="icon-btn" data-action="refresh" title="刷新同步状态">${ICONS.refresh}</button>
          </div>
        </div>
      </aside>

      <div class="content-pane">
        <div class="content-inner">
          ${
            showEditVaultDir
              ? `<div class="vault-edit-bar">
                  <input id="vault-dir-input" class="input" placeholder="统一仓库目录，例如 H:\\skill" value="${escapeHtml(editVaultInput)}" />
                  <button class="btn btn-primary btn-sm" data-action="save-vault-dir">保存路径</button>
                  <button class="btn btn-ghost btn-sm" data-action="toggle-edit-vault">取消</button>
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
    el.onclick = async (ev) => {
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
          showWsDropdown = false;
          currentTab = (el.dataset.tab as TabKey) || "global";
          render();
          window.scrollTo(0, 0);
          break;
        case "toggle-ws-dropdown":
          ev.stopPropagation();
          showWsDropdown = !showWsDropdown;
          render();
          break;
        case "select-workspace": {
          ev.stopPropagation();
          const targetWs = el.dataset.wsPath || "";
          showWsDropdown = false;
          if (targetWs && targetWs.toLowerCase() !== state!.activeWorkspace.toLowerCase()) {
            await refreshState(targetWs);
          } else {
            render();
          }
          break;
        }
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
          setBusy("正在自动收录散装技能、生成全量快照并推送到 GitHub（推后将自动自检）...");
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
            const collected = pushInfo?.snapshot?.autoCollectedLooseSkills || [];
            const updatedLoose = pushInfo?.snapshot?.autoUpdatedLooseSkills || [];
            const looseNote = [
              collected.length > 0 ? `自动收录 ${collected.length} 项散装技能（${collected.join("、")}）` : "",
              updatedLoose.length > 0 ? `更新 ${updatedLoose.length} 项散装技能` : "",
            ]
              .filter(Boolean)
              .join(" · ");
            const checkSummary = pushInfo?.selfCheck
              ? `自检 ${pushInfo.selfCheck.passCount}/${pushInfo.selfCheck.totalCount} 通过`
              : "";
            syncPushFeedback = {
              ok: true,
              title: pushInfo?.hadChanges ? "已全量快照提交、推送并完成自检" : "本地与远端已是最新状态，自检完成",
              detail: [
                `目标仓库：${pushInfo?.remoteUrl || remoteTrimmed || state!.syncInfo?.gitRemote || "origin"}`,
                pushInfo?.localHead ? `提交：${pushInfo.localHead}` : "",
                looseNote,
                checkSummary,
              ]
                .filter(Boolean)
                .join(" · "),
              time: nowStr,
            };
            applyState(res.data);
            showToast(
              pushInfo?.selfCheck?.ok === false
                ? "已推送至 GitHub，但自检存在异常项，请查看上方自检报告"
                : "已全量推送到 GitHub 并通过同步自检！",
              pushInfo?.selfCheck?.ok === false ? "info" : "ok"
            );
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
        case "sync-self-check": {
          setBusy("正在运行 8 项全量同步自检（含远端提交对齐与文件指纹校验）...");
          const res = await callServerResult<VaultState>("app_sync_self_check", {
            checkRemote: true,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (res.data) {
            applyState(res.data);
            const sc = res.data.syncSelfCheck;
            showToast(
              sc?.status === "pass"
                ? `全量同步自检全部通过（${sc.passCount}/${sc.totalCount}）`
                : sc?.status === "warn"
                  ? `自检完成：${sc.passCount} 通过，${sc.warnCount} 项提醒`
                  : `自检发现 ${sc?.failCount || 1} 项异常，请查看详情`,
              sc?.status === "fail" ? "err" : sc?.status === "warn" ? "info" : "ok"
            );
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
          setBusy(`正在全量拉取至 ${state!.vaultDir}、一键恢复并运行同步自检...`);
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
            const sc = res.data.syncSelfCheck || res.data.syncReport?.selfCheck;
            showToast(
              sc?.status === "fail"
                ? `全量拉取已完成，但自检发现 ${sc.failCount} 项异常，请查看自检报告`
                : "已全量拉取恢复并通过同步自检！",
              sc?.status === "fail" ? "info" : "ok"
            );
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

if (typeof window !== "undefined") {
  document.addEventListener("click", (ev) => {
    if (!showWsDropdown) return;
    const target = ev.target as Node | null;
    if (!target || !target.isConnected) return;
    const dd = document.getElementById("ws-dropdown");
    if (dd && !dd.contains(target)) {
      showWsDropdown = false;
      render();
    }
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && showWsDropdown) {
      showWsDropdown = false;
      render();
    }
  });
}

void init();
