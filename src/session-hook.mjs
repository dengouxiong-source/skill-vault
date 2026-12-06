import fs from "node:fs";
import path from "node:path";
import {
  resolveDataDir,
  loadSettings,
  recordWorkspace,
  readWorkspaceSkillsConfig,
  readGlobalSkillsConfig,
  ensureVaultLink,
} from "./vault-core.mjs";

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8");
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
    // non-fatal
  }

  const wsPath =
    (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0]) ||
    payload.cwd ||
    "";

  if (!wsPath) {
    process.stdout.write(JSON.stringify({}));
    return;
  }

  recordWorkspace(dataDir, wsPath);
  const wsCfg = readWorkspaceSkillsConfig(wsPath, settings.vaultDir);
  const glCfg = readGlobalSkillsConfig(settings.vaultDir);
  const wsName = path.basename(wsPath) || wsPath;

  const parts = [];
  if (wsCfg.enabledSkills.length > 0) {
    const preview =
      wsCfg.enabledSkills.length <= 5
        ? wsCfg.enabledSkills.map((s) => `\`${s}\``).join("、")
        : `${wsCfg.enabledSkills.slice(0, 5).map((s) => `\`${s}\``).join("、")} 等 ${wsCfg.enabledSkills.length} 个`;
    parts.push(`工作区已启用 **${wsCfg.enabledSkills.length}** 个（${preview}）`);
  } else {
    parts.push("当前工作区未启用仓库技能");
  }

  if (glCfg.enabledSkills.length > 0) {
    parts.push(`全局常驻 **${glCfg.enabledSkills.length}** 个`);
  }

  const md = `**Skill 仓库**（\`${wsName}\`）：${parts.join(" · ")} · 可在右侧边栏 \`+\` 或左侧导航打开 **Skill 仓库** 一键按套装开关`;

  // systemMessage 为空 => 模型完全不可见，0 Token 消耗
  const out = {
    injectSteps: [
      {
        systemMessage: {
          systemMessage: "",
          metadata: {
            user_markdown: md,
          },
        },
      },
    ],
  };

  process.stdout.write(JSON.stringify(out));
}

try {
  main();
} catch {
  process.stdout.write(JSON.stringify({}));
}
