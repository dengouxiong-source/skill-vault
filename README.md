# Skill 仓库（Skill Vault）

> 一个**全中文、极低 Token 占用、跨 AI 平台通用**的统一 Skill 管理器。
> 既可作为 **Google Antigravity** 原生可视化插件（MCP App）直接内嵌在侧边栏使用，也可以**脱离 IDE 独立运行本地 Web 面板**，一键导出技能包给 **DeepSeek、豆包、ChatGPT、Cursor、Claude Code** 使用。

![Skill 仓库界面预览](assets/preview.jpg)

---

## 核心特性

1. **统一目录收纳（0 全局底噪）**
   - 将所有第三方 / 自建 Skill 统一存放在你指定的任意目录（支持跨盘符，例如 `H:\skill` 或 `~/.gemini/skill-vault`）。
   - 自动维护 `~/.gemini/skill-vault-link` 联接，换盘搬家无需逐个修改旧项目配置。
2. **多 Skill 套件整包折叠 + 一键开关**
   - 自动将多 Skill 插件/仓库（如 `Cine Studio`、`Cloudflare`、`Chrome DevTools`、`google-gemini/demolab` 等）聚合为**中文套装卡片**，卡片头一键整包全开/全关，不再散落满屏。
   - 点击展开后依然可以微调单个子 Skill，并支持随时自定义中文套装名称与备注。
3. **按工作区隔离 + 全局常驻双模式**
   - **工作区模式**：勾选即刻写入 `<工作区>/.agents/skills.json`，只在当前项目生效，打开新工作区自动隔离，大幅节省每轮对话的输入 Token。
   - **全局常驻模式**：支持把常用套装设为全局常驻（原生写入 `~/.gemini/config/skills.json`），所有工作区默认携带；同时汇总本机已装扩展与主题状态。
   - 配套 **0 Token `SessionStart` Hook**：每次打开工作区仅在 UI 顶部显示状态条，模型完全不读取。
4. **跨 AI 平台使用（DeepSeek / 豆包 / ChatGPT / Cursor / Claude Code）**
   - **独立本地 Web 面板**：双击 `启动Skill仓库面板.bat`（或运行 `npm run web`）即可在浏览器打开同款中文面板，无需打开 Antigravity。
   - **DeepSeek / 豆包一键导出**：把勾选的套装/Skill 合并生成结构化中文系统提示词，支持一键复制粘贴，或导出为 `.md` 知识库文件直接上传附件。
   - **编码工具同步**：支持一键同步到当前项目的 Cursor（`.cursor/rules/skill-*.mdc`）和 Claude Code（`.claude/skills/`）。
5. **一键从 GitHub / 本地安装整包**
   - 直接输入 `google-gemini/demolab` 或任意 GitHub 目录链接，自动扫描包含 `SKILL.md` 的技能并整包收纳进统一仓库。
6. **换机同步与全局 Git 身份配置**
   - 一键打包同步快照（含官方插件 ID、第三方插件镜像、开关状态与删除墓碑记录），内置可折叠的**全局 Git 身份配置**（支持实时命令预览与一键写入）及清晰的 GitHub 推送失败提示。
7. **插件自动检测更新与本地一键自更新**
   - 打开面板自动静默检测 GitHub 远端最新提交，发现更新时顶栏直接提示并支持一键本地拉取更新（兼容 Git 克隆安装与普通插件目录安装）。
8. **GitHub 上游 Skill 自动更新检测与安全原子拉取**
   - 自动追踪每个从 GitHub 安装或关联 GitHub 仓库的 Skill 套装，打开面板静默检测远端 `HEAD` 新提交（缓存存入独立数据目录，不污染 Skill 仓库 Git 状态）。
   - 支持单套装 / 批量一键从 GitHub 拉取最新技能文件，全程采用暂存校验 + 同盘原子替换 + 失败自动回滚保护，绝不破坏本地仓库；同时支持自动防止不同组织同名仓库（如 `anthropics/skills` 与 `remotion-dev/skills`）打包撞车，并可一键安全拆分历史混包。

---

## 安装与使用

### 方式一：作为 Antigravity 插件一键安装（推荐）

```bash
agy plugin install https://github.com/dengouxiong-source/skill-vault
```

安装完成后（已内置打包好的 `dist/`，无需额外 `npm install`）：
- 点击右侧边栏 **`+`** → 选择 **「Skill 仓库」**；
- 或从左侧导航栏点击 **「Skill 仓库」** 全页打开；
- 或在对话中直接输入：“打开 Skill 仓库”。

### 方式二：脱离 Antigravity，独立运行给 DeepSeek / 豆包使用

需要 Node.js 18+：

```bash
git clone https://github.com/dengouxiong-source/skill-vault.git
cd skill-vault
node dist/web-server.mjs
```

- **Windows 用户**：直接双击根目录下的 `启动Skill仓库面板.bat`，会自动在浏览器打开 `http://127.0.0.1:4173`。
- **macOS / Linux 用户**：运行 `./start-web.sh`。

在面板切换到 **「DeepSeek / 豆包导出」** 标签页：
1. 点击想要使用的中文技能套装；
2. 选择目标平台（**DeepSeek** / **豆包** / **通用大模型**）；
3. 点击 **「一键生成并复制提示词」** 或 **「导出为 .md 文件」**，直接粘贴或上传到 DeepSeek / 豆包即可生效。

---

## 本地二次开发

```bash
npm install
npm run build   # 重新打包 dist/app.html、dist/server.mjs、dist/web-server.mjs、dist/session-hook.mjs
npm run web     # 启动本地独立 Web 面板
```

## 目录结构

```text
skill-vault/
├── plugin.json               # Antigravity 插件清单
├── mcp_config.json           # MCP App 服务配置
├── hooks.json                # 0-Token 工作区启动状态条 Hook
├── assets/logo.svg           # 插件图标
├── skills/skill-vault/       # 极简引导 Skill
├── src/                      # 源码（核心层 / MCP / Web 服务 / 前端面板）
├── dist/                     # 预构建单文件产物（开箱即用）
├── 启动Skill仓库面板.bat       # Windows 一键启动独立面板
└── start-web.sh              # macOS / Linux 一键启动独立面板
```

## License

MIT
