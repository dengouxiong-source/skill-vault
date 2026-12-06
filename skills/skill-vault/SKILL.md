---
name: skill-vault
description: 打开 Skill 仓库面板，按工作区勾选启用或安装 Skill。
---

# Skill 仓库

1. 当用户想要管理全局常驻/工作区 Skill、导出打包好的 Skill（`.zip`），或安装新 Skill 时，直接调用 `skill-vault_vault` 的 `open_skill_vault` 工具（可传入当前工作区绝对路径 `workspacePath`）以打开配置面板。
2. 当用户通过对话要求从 GitHub 安装包含**多个 Skill** 的仓库时，遵循内置 `/plugin`（`plugin` skill）规范，将其完整打包为一个独立 Antigravity 插件存入 `~/.gemini/config/plugins/<name>/`（含合法 `plugin.json`、`skills/`、图标等），并同步收纳进统一 Skill 仓库目录。
