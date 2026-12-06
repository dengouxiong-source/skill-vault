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
}

interface PackItem {
  id: string;
  title: string;
  description: string;
  category: string;
  skillCount: number;
  isBundle: boolean;
  totalEstTokens: number;
  wsEnabledCount: number;
  globalEnabledCount: number;
  wsState: "none" | "partial" | "all";
  globalState: "none" | "partial" | "all";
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
  installed?: string[];
}

type TabKey = "workspace" | "global" | "export" | "install";
type FilterMode = "all" | "enabled" | "disabled";
type ViewMode = "packs" | "flat";
type ExportPlatform = "deepseek" | "doubao" | "universal";

// 检测是运行在独立浏览器 Web 模式还是 Antigravity MCP App 内嵌 iframe
const isStandaloneWeb =
  typeof window !== "undefined" &&
  window.location.protocol.startsWith("http") &&
  window.self === window.top;

const mcpApp = isStandaloneWeb ? null : new App({ name: "Skill 仓库", version: "2.0.0" }, {});

let state: VaultState | null = null;
let currentTab: TabKey = "workspace";
let filterMode: FilterMode = "all";
let viewMode: ViewMode = "packs";
let searchQuery = "";
let expandedPacks = new Set<string>();
let expandedGlobalPacks = new Set<string>();
let editingPackId = "";
let editPackTitle = "";
let editPackDesc = "";
let confirmDeleteSkill = "";
let showAddWorkspace = false;
let showEditVaultDir = false;
let showSavePreset = false;
let showArchivedExtensions = false;
let busyMessage = "";
let toastText = "";
let toastKind: "ok" | "err" | "info" = "info";
let toastTimer: number | null = null;

// 表单状态
let newWsPath = "";
let editVaultInput = "";
let newPresetName = "";
let ghInput = "";
let ghPackName = "";
let ghFilter = "";
let ghAutoEnableWs = true;
let ghAutoEnableGlobal = false;
let localInput = "";
let localPackName = "";
let localAutoEnableWs = true;

// 跨 AI 导出状态
let exportPlatform: ExportPlatform = "deepseek";
let exportSelectedSkills = new Set<string>();
let exportPreviewText = "";
let exportPreviewMeta = "";
let exportInitialized = false;

function escapeHtml(s: string): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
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
  }, 4000);
}

function setBusy(msg: string) {
  busyMessage = msg;
  const bar = document.getElementById("busy-bar");
  if (bar) {
    bar.className = msg ? "busy-bar" : "busy-bar hidden";
    bar.textContent = msg;
  }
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
  if (!exportInitialized) {
    exportInitialized = true;
    const initSet = new Set([...(next.enabledSkills || []), ...(next.globalSkills || [])]);
    exportSelectedSkills = initSet;
  }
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
    showToast(feedback || `已保存：当前工作区已开启 ${next.enabledSkills.length} 个 Skill`, "ok");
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
    showToast(feedback || `已保存全局常驻：共 ${next.globalSkills.length} 个 Skill（所有工作区自动生效）`, "ok");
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
      ? `已将套装「${pack.title}」设为全局常驻（所有工作区自动加载）`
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

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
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
      p.id.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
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

  const subSkillsHtml = isExpanded
    ? `<div class="sub-list">
        ${pack.skills
          .map((s) => {
            const on = enabledSet.has(s.dirName);
            const isGl = globalSet.has(s.dirName);
            const confirming = confirmDeleteSkill === s.dirName;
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
                  <span class="badge tok">~${s.estTokens} tok</span>
                  ${isWs && isGl ? `<span class="badge info">全局常驻</span>` : ""}
                </div>
                <div class="sub-desc">${escapeHtml(s.description || "（无简介）")}</div>
              </div>
              <div class="sub-ops">
                ${
                  confirming
                    ? `<button class="btn btn-danger btn-xs" data-action="confirm-delete-skill" data-skill="${escapeHtml(s.dirName)}">确认删</button>
                       <button class="btn btn-xs" data-action="cancel-delete-skill">取消</button>`
                    : `<button class="btn btn-ghost-danger btn-xs" data-action="ask-delete-skill" data-skill="${escapeHtml(s.dirName)}" title="从统一仓库删除">删除</button>`
                }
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
            <span class="badge cat">${escapeHtml(pack.category)}</span>
            ${pack.isBundle ? `<span class="badge bundle">📦 套装 · ${pack.skillCount} 技能</span>` : ""}
            ${stateBadge}
            <span class="badge tok" title="整包开启时每轮对话大约占用的简介 Token">~${pack.totalEstTokens} tok</span>
          </div>
          <div class="pack-desc">${escapeHtml(pack.description)}</div>
        </div>

        <div class="pack-right">
          ${
            isWs
              ? `<button class="btn btn-xs ${pack.globalState === "all" ? "btn-active" : ""}"
                  data-action="toggle-pack-global"
                  data-pack="${escapeHtml(pack.id)}"
                  title="设为全局常驻（每个工作区自动带上）">
                  ${pack.globalState === "all" ? "🌐 已全局" : "设为全局"}
                </button>`
              : ""
          }
          <button class="btn btn-xs" data-action="start-rename-pack" data-pack="${escapeHtml(pack.id)}" title="自定义中文名称与备注">✎</button>
          <button class="btn btn-xs" data-action="${isWs ? "expand-pack" : "expand-global-pack"}" data-pack="${escapeHtml(pack.id)}">
            ${isExpanded ? "收起 ▴" : `展开 (${pack.skillCount}) ▾`}
          </button>
        </div>
      </div>

      ${
        isEditing
          ? `<div class="inline-form pack-rename-form">
              <input id="edit-pack-title" class="input" placeholder="输入中文套装名称" value="${escapeHtml(editPackTitle)}" />
              <input id="edit-pack-desc" class="input" placeholder="简短中文说明（可选）" value="${escapeHtml(editPackDesc)}" />
              <button class="btn btn-primary btn-xs" data-action="save-rename-pack" data-pack="${escapeHtml(pack.id)}">保存</button>
              <button class="btn btn-xs" data-action="cancel-rename-pack">取消</button>
            </div>`
          : ""
      }

      ${subSkillsHtml}
    </div>
  `;
}

function renderWorkspaceTab(): string {
  if (!state) return "";
  const wsSet = new Set(state.enabledSkills);
  const glSet = new Set(state.globalSkills);
  const combinedActive = new Set([...wsSet, ...glSet]);
  const estTok = state.skills
    .filter((s) => combinedActive.has(s.dirName))
    .reduce((acc, s) => acc + s.estTokens, 0);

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
      ? filteredPacks.length === 0
        ? `<div class="empty-box">没有匹配的套装或技能</div>`
        : filteredPacks.map((p) => renderPackCard(p, "workspace")).join("")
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
                    <span class="badge tok">~${s.estTokens} tok</span>
                  </div>
                  <div class="sub-desc">${escapeHtml(s.description || "（无简介）")}</div>
                </div>
              </div>`;
            })
            .join("")}</div>`;
        })();

  return `
    <section class="ws-panel">
      <div class="ws-select-wrap">
        <label class="field-label">当前配置的工作区</label>
        <div class="ws-select-row">
          <select id="ws-select" class="select">
            ${
              state.workspaces.length === 0
                ? `<option value="">（请先点击右侧「+ 目录」添加工作区）</option>`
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
          <button class="btn btn-sm" data-action="toggle-add-ws">+ 目录</button>
        </div>
      </div>

      ${
        showAddWorkspace
          ? `<div class="inline-form">
              <input id="new-ws-input" class="input" placeholder="输入项目绝对路径，例如 F:\\AIGC\\other" value="${escapeHtml(newWsPath)}" />
              <button class="btn btn-primary btn-sm" data-action="submit-add-ws">添加并切换</button>
              <button class="btn btn-sm" data-action="toggle-add-ws">取消</button>
            </div>`
          : ""
      }

      <div class="stats-bar">
        <div class="stats-left">
          <span class="stat-pill strong">工作区 <b>${state.enabledSkills.length}</b> 项</span>
          <span class="stat-pill">全局常驻 <b>${state.globalSkills.length}</b> 项</span>
          <span class="stat-pill" title="工作区 + 全局常驻合并后每轮对话预估新增 Token">约 <b>+${estTok}</b> tok/轮</span>
        </div>
        <div class="stats-right">
          <button class="btn btn-xs" data-action="toggle-save-preset" ${state.enabledSkills.length === 0 ? "disabled" : ""}>+ 存为预设</button>
          <button class="btn btn-xs" data-action="clear-ws-skills" ${state.enabledSkills.length === 0 ? "disabled" : ""}>清空工作区</button>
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
          ? `<div class="presets-row"><span class="muted label-inline">快捷预设：</span>${presetChips}</div>`
          : ""
      }

      <div class="ws-hint ${state.activeWorkspace ? "" : "warn"}">
        ${
          state.activeWorkspace
            ? `已自动绑定：<code>${escapeHtml(state.workspaceConfigPath)}</code> · 多技能插件已按套装聚合，拨动开关即刻整包生效`
            : "请先选择或添加一个工作区路径，再勾选要为该工作区启用的技能套装。"
        }
      </div>
    </section>

    <section class="toolbar">
      <input id="search-input" class="input" placeholder="搜索套装中文名、技能名或用途..." value="${escapeHtml(searchQuery)}" />
      <div class="filter-row">
        <div class="seg-group">
          <button class="seg ${filterMode === "all" ? "active" : ""}" data-action="set-filter" data-val="all">全部 (${state.packs.length} 套装)</button>
          <button class="seg ${filterMode === "enabled" ? "active" : ""}" data-action="set-filter" data-val="enabled">已开启</button>
          <button class="seg ${filterMode === "disabled" ? "active" : ""}" data-action="set-filter" data-val="disabled">未开启</button>
        </div>
        <div class="seg-group">
          <button class="seg ${viewMode === "packs" ? "active" : ""}" data-action="set-view" data-val="packs">📦 按套装</button>
          <button class="seg ${viewMode === "flat" ? "active" : ""}" data-action="set-view" data-val="flat">📋 全部展开</button>
        </div>
      </div>
    </section>

    <section class="pack-list">${listHtml}</section>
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
          <div class="ext-head">
            <span class="ext-title">${escapeHtml(ext.title)}</span>
            <span class="badge cat">${escapeHtml(ext.kind)}</span>
            <span class="badge ${ext.enabled ? "ok" : ""}">${ext.enabled ? "已开启" : "已关闭"}</span>
            ${ext.hasMcp ? `<span class="badge info">含 MCP 工具</span>` : ""}
            ${ext.allSkillsInVault ? `<span class="badge">技能已入库</span>` : ""}
          </div>
          <div class="ext-desc">${escapeHtml(ext.description || ext.dirName)}</div>
          ${
            canSync
              ? `<div class="ext-actions">
                  <button class="btn btn-xs" data-action="sync-ext-pack" data-dir="${escapeHtml(ext.dirName)}">重新同步整包进仓库（${ext.skillCount} 技能）</button>
                </div>`
              : ""
          }
        </div>
      </div>
    </div>`;
}

function renderGlobalTab(): string {
  if (!state) return "";
  const glSet = new Set(state.globalSkills);
  const glTok = state.skills
    .filter((s) => glSet.has(s.dirName))
    .reduce((acc, s) => acc + s.estTokens, 0);

  const allExts = (state.installedExtensions || []).filter((e) => e.dirName !== "skill-vault");
  // 主区仅放：主题 / 面板 / 效率工具 / 含 MCP 的扩展 / 尚未入库的扩展（绝不与下方纯 Skill 仓库重复！）
  const systemExts = allExts.filter((e) => !e.isPureSkillRedundant);
  // 已完全收编进仓库的纯技能原插件折叠收纳，避免重复刷屏
  const archivedExts = allExts.filter((e) => e.isPureSkillRedundant);

  return `
    <section class="card-block">
      <div class="section-head">
        <div>
          <h3>🧩 系统扩展与主题（一键全局开关）</h3>
          <p class="muted desc-p">管理界面主题、Token 分析面板、AGY-Fast 加速及带 MCP 工具的扩展；拨动开关直接调用 Antigravity 官方 CLI 实时生效。</p>
        </div>
      </div>
      <div class="ext-list">
        ${systemExts.map(renderExtensionCard).join("") || `<div class="empty-box">未检测到系统级扩展或主题插件</div>`}
      </div>
      ${
        archivedExts.length > 0
          ? `<div class="archived-wrap">
              <button class="btn btn-xs" data-action="toggle-archived-exts">
                ${
                  showArchivedExtensions
                    ? `收起已入库的原技能插件 (${archivedExts.length}) ▴`
                    : `已收编进仓库的原技能插件 (${archivedExts.length}，已自动去重折叠) ▾`
                }
              </button>
              ${
                showArchivedExtensions
                  ? `<div class="ext-list archived-list">
                      <div class="muted small-note">以下原插件的 Skill 已全部复制到统一仓库（见下方或「工作区套装」），平时保持关闭即可避免重复占用 Token：</div>
                      ${archivedExts.map(renderExtensionCard).join("")}
                    </div>`
                  : ""
              }
            </div>`
          : ""
      }
    </section>

    <section class="card-block">
      <div class="section-head">
        <div>
          <h3>🌐 全局常驻 Skill 套装（所有工作区自动带上）</h3>
          <p class="muted desc-p">开启后自动写入 <code>${escapeHtml(state.globalConfigPath || "~/.gemini/config/skills.json")}</code>，无论打开哪个新工作区都会自动加载。当前已设 <b>${state.globalSkills.length}</b> 项（约 +${glTok} tok/轮）。</p>
        </div>
        <button class="btn btn-xs" data-action="clear-global-skills" ${state.globalSkills.length === 0 ? "disabled" : ""}>清空全局常驻</button>
      </div>
      <div class="pack-list">
        ${state.packs.map((p) => renderPackCard(p, "global")).join("")}
      </div>
    </section>
  `;
}

function renderExportTab(): string {
  if (!state) return "";
  const selectedArr = Array.from(exportSelectedSkills);

  const packToggleChips = state.packs
    .map((p) => {
      const hit = p.skills.filter((s) => exportSelectedSkills.has(s.dirName)).length;
      const cls = hit === p.skillCount ? "active" : hit > 0 ? "partial" : "";
      return `
      <button class="export-pack-btn ${cls}" data-action="toggle-export-pack" data-pack="${escapeHtml(p.id)}">
        ${escapeHtml(p.title)} (${hit}/${p.skillCount})
      </button>`;
    })
    .join("");

  return `
    <section class="card-block">
      <h3>🤖 跨 AI 平台使用（DeepSeek / 豆包 / ChatGPT / Cursor / Claude）</h3>
      <p class="muted desc-p">把统一仓库里的 Skill 套装一键打包成结构化中文提示词或知识库文件，让 <b>DeepSeek、豆包、Kimi、ChatGPT</b> 也能直接调用同一套专业技能！也可以把本项目作为独立 Web 面板双击运行，完全脱离 Antigravity 使用。</p>

      <div class="export-bar">
        <span class="muted">快速选技能：</span>
        <button class="btn btn-xs" data-action="export-pick-ws">选当前工作区 (${state.enabledSkills.length})</button>
        <button class="btn btn-xs" data-action="export-pick-global">选全局常驻 (${state.globalSkills.length})</button>
        <button class="btn btn-xs" data-action="export-pick-clear">清空选择</button>
      </div>

      <div class="export-packs-grid">${packToggleChips}</div>

      <div class="platform-row">
        <span class="muted">目标 AI 平台：</span>
        <div class="seg-group">
          <button class="seg ${exportPlatform === "deepseek" ? "active" : ""}" data-action="set-export-platform" data-val="deepseek">DeepSeek</button>
          <button class="seg ${exportPlatform === "doubao" ? "active" : ""}" data-action="set-export-platform" data-val="doubao">豆包</button>
          <button class="seg ${exportPlatform === "universal" ? "active" : ""}" data-action="set-export-platform" data-val="universal">通用大模型</button>
        </div>
      </div>

      <div class="export-actions">
        <button class="btn btn-primary" data-action="export-copy-prompt" ${selectedArr.length === 0 ? "disabled" : ""}>
          📋 一键生成并复制提示词（已选 ${selectedArr.length} 项）
        </button>
        <button class="btn" data-action="export-save-file" ${selectedArr.length === 0 ? "disabled" : ""}>
          💾 导出为 .md 文件（上传给 DeepSeek / 豆包）
        </button>
      </div>

      ${
        exportPreviewText
          ? `<div class="preview-wrap">
              <div class="preview-head">
                <span class="muted">${escapeHtml(exportPreviewMeta)}</span>
                <button class="btn btn-xs" data-action="copy-preview">再次复制</button>
              </div>
              <textarea class="preview-box" readonly>${escapeHtml(exportPreviewText)}</textarea>
            </div>`
          : ""
      }
    </section>

    <section class="card-block">
      <h3>💻 同步到其他本地 AI 编程工具</h3>
      <p class="muted desc-p">把上方选中的 ${selectedArr.length} 个 Skill 一键同步到当前工作区（<code>${escapeHtml(state.activeWorkspace || "未选择工作区")}</code>）的其他 IDE 配置目录：</p>
      <div class="export-actions">
        <button class="btn btn-sm" data-action="sync-ide" data-ide="cursor" ${selectedArr.length === 0 || !state.activeWorkspace ? "disabled" : ""}>
          同步到 Cursor（.cursor/rules/*.mdc）
        </button>
        <button class="btn btn-sm" data-action="sync-ide" data-ide="claude" ${selectedArr.length === 0 || !state.activeWorkspace ? "disabled" : ""}>
          同步到 Claude Code（.claude/skills/）
        </button>
      </div>
    </section>
  `;
}

function renderInstallTab(): string {
  if (!state) return "";
  return `
    <div class="card-block">
      <h3>📦 从 GitHub 安装整包或单个 Skill</h3>
      <p class="muted desc-p">安装到统一仓库 <code>${escapeHtml(state.vaultDir)}</code>。多 Skill 仓库会自动打包归为一个套装，绝不散开！</p>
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
          <input id="gh-auto-ws" type="checkbox" ${ghAutoEnableWs ? "checked" : ""} />
          <span>安装后立即为当前工作区整包开启</span>
        </label>
        <label class="check-row">
          <input id="gh-auto-global" type="checkbox" ${ghAutoEnableGlobal ? "checked" : ""} />
          <span>安装后立即设为全局常驻</span>
        </label>

        <div>
          <button class="btn btn-primary" data-action="install-github">拉取并整包安装到仓库</button>
        </div>
      </div>
    </div>

    <div class="card-block">
      <h3>📁 从本地文件夹导入套装</h3>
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
          <button class="btn btn-primary" data-action="install-local">导入到统一仓库</button>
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

  root.innerHTML = `
    <header class="app-header">
      <div class="brand">
        <div class="brand-icon">仓</div>
        <div>
          <div class="brand-title">
            Skill 仓库
            <span class="mode-badge">${isStandaloneWeb ? "🌐 独立 Web 模式" : "⚡ Antigravity 面板"}</span>
          </div>
          <div class="brand-sub">
            <button class="path-btn" data-action="toggle-edit-vault" title="点击修改统一仓库目录">
              📁 ${escapeHtml(state.vaultDir)}（${state.packs.length} 套装 / ${state.skills.length} 技能）✎
            </button>
          </div>
        </div>
      </div>
      <div class="header-actions">
        <button class="btn btn-sm" data-action="refresh">↻ 刷新</button>
      </div>
    </header>

    ${
      showEditVaultDir
        ? `<div class="vault-edit-bar">
            <input id="vault-dir-input" class="input" placeholder="统一仓库目录，例如 H:\\skill" value="${escapeHtml(editVaultInput)}" />
            <button class="btn btn-primary btn-sm" data-action="save-vault-dir">保存路径</button>
            <button class="btn btn-sm" data-action="toggle-edit-vault">取消</button>
          </div>`
        : ""
    }

    <nav class="tabs">
      <button class="tab ${currentTab === "workspace" ? "active" : ""}" data-action="switch-tab" data-tab="workspace">工作区套装</button>
      <button class="tab ${currentTab === "global" ? "active" : ""}" data-action="switch-tab" data-tab="global">全局常驻 & 扩展</button>
      <button class="tab ${currentTab === "export" ? "active" : ""}" data-action="switch-tab" data-tab="export">DeepSeek / 豆包导出</button>
      <button class="tab ${currentTab === "install" ? "active" : ""}" data-action="switch-tab" data-tab="install">+ 安装新技能</button>
    </nav>

    <div id="busy-bar" class="busy-bar ${busyMessage ? "" : "hidden"}">${escapeHtml(busyMessage)}</div>

    <main class="main-body">
      ${
        currentTab === "workspace"
          ? renderWorkspaceTab()
          : currentTab === "global"
          ? renderGlobalTab()
          : currentTab === "export"
          ? renderExportTab()
          : renderInstallTab()
      }
    </main>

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

  const bindCheck = (id: string, setter: (v: boolean) => void) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) el.onchange = () => setter(el.checked);
  };
  bindCheck("gh-auto-ws", (v) => (ghAutoEnableWs = v));
  bindCheck("gh-auto-global", (v) => (ghAutoEnableGlobal = v));
  bindCheck("local-auto-ws", (v) => (localAutoEnableWs = v));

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
            showToast(`已${targetEnabled ? "开启" : "关闭"}扩展「${title}」（已同步到 Antigravity）`, "ok");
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
          currentTab = (el.dataset.tab as TabKey) || "workspace";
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
        case "toggle-pack-global": {
          const pack = state!.packs.find((p) => p.id === el.dataset.pack);
          if (pack) togglePackGlobal(pack);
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
            showToast("套装中文名称已保存", "ok");
          }
          break;
        }
        case "ask-delete-skill":
          confirmDeleteSkill = el.dataset.skill || "";
          render();
          break;
        case "cancel-delete-skill":
          confirmDeleteSkill = "";
          render();
          break;
        case "confirm-delete-skill": {
          const s = el.dataset.skill || "";
          setBusy(`正在移除 ${s}...`);
          const next = await callServer<VaultState>("app_remove_skill", {
            skillName: s,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          confirmDeleteSkill = "";
          if (next) {
            applyState(next);
            showToast(`已从统一仓库移除 ${s}`, "ok");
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
        case "toggle-archived-exts":
          showArchivedExtensions = !showArchivedExtensions;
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
        case "ask-open-ext-page": {
          const dir = el.dataset.dir || "";
          const title = el.dataset.title || dir;
          if (!mcpApp) return;
          const caps = mcpApp.getHostCapabilities();
          if (caps?.message) {
            await mcpApp.sendMessage({
              role: "user",
              content: [{ type: "text", text: `请给我扩展「${title}」（目录：${dir}）的直达管理开关链接。` }],
            });
            showToast(`已在对话中为你发送「${title}」管理链接请求`, "ok");
          } else {
            showToast(`请在左侧「技能与自定义 → 已安装」中找到「${title}」一键开关`, "info");
          }
          break;
        }
        case "export-pick-ws":
          exportSelectedSkills = new Set(state!.enabledSkills);
          render();
          break;
        case "export-pick-global":
          exportSelectedSkills = new Set(state!.globalSkills);
          render();
          break;
        case "export-pick-clear":
          exportSelectedSkills = new Set();
          render();
          break;
        case "toggle-export-pack": {
          const pack = state!.packs.find((p) => p.id === el.dataset.pack);
          if (!pack) return;
          const allOn = pack.skills.every((s) => exportSelectedSkills.has(s.dirName));
          for (const s of pack.skills) {
            if (allOn) exportSelectedSkills.delete(s.dirName);
            else exportSelectedSkills.add(s.dirName);
          }
          render();
          break;
        }
        case "set-export-platform":
          exportPlatform = (el.dataset.val as ExportPlatform) || "deepseek";
          render();
          break;
        case "export-copy-prompt": {
          setBusy("正在合并生成跨平台提示词包...");
          const res = await callServer<{
            markdown: string;
            skillCount: number;
            charCount: number;
            estTokens: number;
          }>("app_export_cross_ai", {
            mode: "prompt",
            skillNames: Array.from(exportSelectedSkills),
            targetPlatform: exportPlatform,
          });
          setBusy("");
          if (res) {
            exportPreviewText = res.markdown;
            exportPreviewMeta = `已合并 ${res.skillCount} 个技能 · 共 ${res.charCount} 字 · 约 ${res.estTokens} Tokens`;
            const copied = await copyText(res.markdown);
            render();
            showToast(
              copied
                ? "已复制到剪贴板！直接粘贴到 DeepSeek / 豆包即可使用"
                : "已生成提示词，请在下方预览框全选复制",
              "ok"
            );
          }
          break;
        }
        case "copy-preview": {
          const ok = await copyText(exportPreviewText);
          showToast(ok ? "已再次复制到剪贴板" : "复制失败，请手动全选复制", ok ? "ok" : "err");
          break;
        }
        case "export-save-file": {
          setBusy("正在导出 .md 知识库文件...");
          const res = await callServer<{ filePath: string; skillCount: number }>(
            "app_export_cross_ai",
            {
              mode: "file",
              skillNames: Array.from(exportSelectedSkills),
              targetPlatform: exportPlatform,
            }
          );
          setBusy("");
          if (res?.filePath) {
            showToast(`已导出：${res.filePath}（可直接拖进 DeepSeek / 豆包附件）`, "ok");
          }
          break;
        }
        case "sync-ide": {
          const ide = el.dataset.ide as "cursor" | "claude";
          setBusy(`正在同步到 ${ide === "cursor" ? "Cursor" : "Claude Code"}...`);
          const res = await callServer<{ targetDir: string; count: number }>(
            "app_export_cross_ai",
            {
              mode: "ide",
              targetIde: ide,
              workspacePath: state!.activeWorkspace,
              skillNames: Array.from(exportSelectedSkills),
            }
          );
          setBusy("");
          if (res) {
            showToast(`已同步 ${res.count} 个技能到 ${res.targetDir}`, "ok");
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
          setBusy("正在克隆 GitHub 仓库并自动打包入库...");
          const next = await callServer<VaultState>("app_install_skill", {
            sourceType: "github",
            input: ghInput.trim(),
            packName: ghPackName.trim() || undefined,
            skillFilter: ghFilter.trim() || undefined,
            enableInWorkspace: ghAutoEnableWs,
            enableGlobal: ghAutoEnableGlobal,
            workspacePath: state!.activeWorkspace || undefined,
          });
          setBusy("");
          if (next) {
            const count = next.installed?.length || 0;
            ghInput = "";
            ghPackName = "";
            ghFilter = "";
            currentTab = "workspace";
            applyState(next);
            showToast(`整包安装成功（共 ${count} 个技能）`, "ok");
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
