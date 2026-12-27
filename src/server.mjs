import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { resolveDataDir } from "./vault-core.mjs";
import { buildFullState, dispatchAppAction } from "./actions.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_URI = "ui://skill-vault/app.html";

function parseCliDataDir() {
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--data-dir=")) return arg.slice("--data-dir=".length);
  }
  return "";
}

const DATA_DIR = resolveDataDir(parseCliDataDir());
const server = new McpServer({ name: "skill-vault", version: "2.16.0" });

registerAppResource(
  server,
  "Skill 仓库配置面板",
  APP_URI,
  {
    description: "统一 Skill 仓库管理、整包开关、全局常驻与跨 AI 导出面板",
    mimeType: RESOURCE_MIME_TYPE,
    _meta: { ui: { prefersBorder: false } },
  },
  async () => {
    const htmlPath = path.resolve(__dirname, "app.html");
    const html = fs.readFileSync(htmlPath, "utf8");
    return {
      contents: [
        {
          uri: APP_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: html,
          _meta: { ui: { prefersBorder: false } },
        },
      ],
    };
  }
);

// 唯一对模型可见的工具
registerAppTool(
  server,
  "open_skill_vault",
  {
    title: "Skill 仓库",
    description: "打开 Skill 仓库管理面板：按套装一键开关工作区/全局 Skill、安装新 Skill、导出给 DeepSeek/豆包使用。",
    inputSchema: z.object({
      workspacePath: z.string().optional().describe("可选：指定要配置的工作区目录路径"),
    }),
    _meta: {
      ui: { resourceUri: APP_URI },
      "com.google.antigravity/ui": {
        entrypoints: [
          { type: "aux_pane", title: "Skill 仓库" },
          { type: "global", title: "Skill 仓库" },
        ],
      },
    },
  },
  async (args) => {
    const state = buildFullState(DATA_DIR, args?.workspacePath);
    const summary = state.activeWorkspace
      ? `已打开 Skill 仓库（${state.vaultDir}，共 ${state.packs.length} 个套装 / ${state.skills.length} 个 Skill；当前工作区已启用 ${state.enabledSkills.length} 个，全局常驻 ${state.globalSkills.length} 个）。`
      : `已打开 Skill 仓库（${state.vaultDir}，共 ${state.packs.length} 个套装 / ${state.skills.length} 个 Skill）。`;
    return {
      content: [{ type: "text", text: summary }],
      structuredContent: state,
    };
  }
);

const APP_ONLY_META = { ui: { visibility: ["app"] } };

function regAppOnly(name, title, schema) {
  registerAppTool(server, name, { title, inputSchema: schema, _meta: APP_ONLY_META }, async (args) => {
    try {
      const data = await dispatchAppAction(DATA_DIR, name, args);
      return { content: [{ type: "text", text: "ok" }], structuredContent: data };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: err?.message || "执行失败" }],
      };
    }
  });
}

regAppOnly("app_get_state", "获取仓库状态", z.object({ workspacePath: z.string().optional() }));
regAppOnly(
  "app_set_workspace_skills",
  "保存工作区 Skill 配置",
  z.object({ workspacePath: z.string(), enabledSkills: z.array(z.string()) })
);
regAppOnly(
  "app_set_global_skills",
  "保存全局常驻 Skill 配置",
  z.object({ globalSkills: z.array(z.string()), workspacePath: z.string().optional() })
);
regAppOnly(
  "app_toggle_extension",
  "通过官方 agy CLI 启用或禁用系统扩展/主题插件",
  z.object({
    pluginName: z.string(),
    enabled: z.boolean(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_install_skill",
  "安装新 Skill 到统一仓库（多 Skill 仓库自动打包为 Antigravity 插件）",
  z.object({
    sourceType: z.enum(["github", "local"]),
    input: z.string(),
    skillFilter: z.string().optional(),
    sourceLabel: z.string().optional(),
    packName: z.string().optional(),
    packageAsPlugin: z.boolean().optional(),
    enableInWorkspace: z.boolean().optional(),
    enableGlobal: z.boolean().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_rename_pack",
  "修改套装中文名称与备注",
  z.object({
    packId: z.string(),
    title: z.string(),
    description: z.string().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_remove_skill",
  "从统一仓库删除 Skill",
  z.object({ skillName: z.string(), workspacePath: z.string().optional() })
);
regAppOnly(
  "app_remove_pack",
  "整包删除套装并可选卸载原扩展",
  z.object({
    packId: z.string(),
    uninstallPlugin: z.boolean().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_uninstall_extension",
  "卸载已安装的 Antigravity 系统扩展/主题并同步删除仓库 Skill 与备份",
  z.object({
    pluginName: z.string(),
    alsoRemoveVaultPack: z.boolean().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_sync_snapshot",
  "生成换机同步快照与插件镜像（支持保存当前仓库或另存到指定目录）",
  z.object({ outputDir: z.string().optional(), workspacePath: z.string().optional() })
);
regAppOnly(
  "app_sync_restore",
  "从统一仓库快照一键同步恢复插件、开关与删除记录到本机 Antigravity",
  z.object({
    vaultDir: z.string().optional(),
    updateExisting: z.boolean().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_sync_git_config",
  "配置本机全局 Git 身份（user.name 与 user.email）",
  z.object({
    userName: z.string(),
    userEmail: z.string(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_sync_git_push",
  "生成同步快照并推送整个 Skill 仓库到私有 Git 备份库",
  z.object({
    remoteUrl: z.string().optional(),
    userName: z.string().optional(),
    userEmail: z.string().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_sync_git_pull",
  "从私有 Git 备份库全量拉取完整 Skill 仓库、自动恢复并执行全量自检",
  z.object({
    remoteUrl: z.string().optional(),
    targetDir: z.string().optional(),
    autoRestore: z.boolean().optional(),
    updateExisting: z.boolean().optional(),
    autoStash: z.boolean().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_sync_self_check",
  "运行同步全量自检（校验软链、Git 远端提交、Skill 文件指纹、全局常驻、全局规则、插件状态与散装技能冲突）",
  z.object({
    vaultDir: z.string().optional(),
    checkRemote: z.boolean().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_export_skill_zip",
  "打包导出标准 Skill 压缩包 (.zip)",
  z.object({
    packIds: z.array(z.string()).optional(),
    skillNames: z.array(z.string()).optional(),
    targetPlatform: z.enum(["deepseek", "claude", "chatgpt", "other"]).optional(),
    outputDir: z.string().optional(),
  })
);
regAppOnly(
  "app_pick_folder",
  "弹出系统原生文件夹选择对话框",
  z.object({
    title: z.string().optional(),
    initialDir: z.string().optional(),
  })
);
regAppOnly(
  "app_reveal_path",
  "在系统文件资源管理器中打开并定位导出文件",
  z.object({ targetPath: z.string() })
);
regAppOnly(
  "app_import_existing",
  "从本机已有插件导入 Skill",
  z.object({
    items: z.array(z.object({ path: z.string(), source: z.string() })),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_manage_workspace",
  "管理工作区列表",
  z.object({ action: z.enum(["add", "remove"]), workspacePath: z.string() })
);
regAppOnly(
  "app_manage_preset",
  "管理 Skill 预设方案",
  z.object({
    action: z.enum(["save", "delete"]),
    id: z.string().optional(),
    name: z.string().optional(),
    skills: z.array(z.string()).optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_update_settings",
  "修改统一仓库目录路径",
  z.object({ vaultDir: z.string(), workspacePath: z.string().optional() })
);
regAppOnly(
  "app_export_cross_ai",
  "导出跨平台 AI 提示词或 IDE 配置",
  z.object({
    mode: z.enum(["prompt", "file", "ide"]),
    skillNames: z.array(z.string()),
    targetPlatform: z.enum(["deepseek", "doubao", "universal"]).optional(),
    targetIde: z.enum(["cursor", "claude"]).optional(),
    outputDir: z.string().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_check_self_update",
  "检查 Skill 仓库插件是否有新版本",
  z.object({ force: z.boolean().optional() })
);
regAppOnly(
  "app_run_self_update",
  "从 GitHub 自动拉取并更新本地 Skill 仓库插件",
  z.object({ workspacePath: z.string().optional() })
);
regAppOnly(
  "app_check_upstream_updates",
  "检测统一仓库中来自原 GitHub 作者仓库的 Skill 套装与非官方扩展是否有上游新提交",
  z.object({
    packId: z.string().optional(),
    extDirName: z.string().optional(),
    force: z.boolean().optional(),
    includeOfficial: z.boolean().optional(),
  })
);
regAppOnly(
  "app_update_pack_upstream",
  "从原 GitHub 作者仓库安全原子更新指定 Skill 套装",
  z.object({
    packId: z.string(),
    sourceKey: z.string().optional(),
    includeNewSkills: z.boolean().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_update_extension_upstream",
  "从原 GitHub 作者仓库安全更新指定非官方扩展（自动保留本地配置与运行数据）",
  z.object({
    extDirName: z.string(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_update_all_upstream",
  "批量从 GitHub 上游更新有新版本的 Skill 套装",
  z.object({
    includeUntracked: z.boolean().optional(),
    workspacePath: z.string().optional(),
  })
);
regAppOnly(
  "app_split_mixed_pack",
  "将混合了多个不同 GitHub 仓库的历史同名套装安全拆分为独立套装",
  z.object({
    packId: z.string(),
    workspacePath: z.string().optional(),
  })
);

const transport = new StdioServerTransport();
await server.connect(transport);
