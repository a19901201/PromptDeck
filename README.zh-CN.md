# PromptDeck

[![Open VSX downloads](https://img.shields.io/open-vsx/dt/a19901201/promptdeck?label=Open%20VSX%20downloads&color=67ac09)](https://open-vsx.org/extension/a19901201/promptdeck)
[![VS Marketplace installs](https://vsmarketplacebadges.dev/installs/a19901201.promptdeck.svg?label=VS%20Marketplace%20installs&color=67ac09)](https://marketplace.visualstudio.com/items?itemName=a19901201.promptdeck)
[![Open VSX version](https://img.shields.io/open-vsx/v/a19901201/promptdeck?label=Open%20VSX%20version&color=67ac09)](https://open-vsx.org/extension/a19901201/promptdeck)
[![Open VSX rating](https://img.shields.io/open-vsx/rating/a19901201/promptdeck?label=Open%20VSX%20rating&color=67ac09)](https://open-vsx.org/extension/a19901201/promptdeck/reviews)
[![License](https://img.shields.io/github/license/a19901201/PromptDeck?color=67ac09)](https://github.com/a19901201/PromptDeck/blob/main/LICENSE)

[English](README.md) · [繁體中文](README.zh-TW.md) · **简体中文**

可复用的 AI 提示词暂存侧边栏：一份清单、跨项目共用，支持文件夹分类、拖拽排序与一键复制。适用于 VS Code，以及在 Open VSX 生态下运行的 VS Code 兼容编辑器（VSCodium、code-server、openvscode-server、Gitpod、Eclipse Theia、Cursor、Windsurf、Coder）。

## 界面预览

<p>
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/sidebar-dark.png" width="300" alt="深色主题下的 PromptDeck 侧边栏，包含文件夹标签与提示词卡片" />
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/sidebar-light.png" width="300" alt="浅色主题下的 PromptDeck 侧边栏，包含文件夹标签与提示词卡片" />
</p>
<p>
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/settings-dark.png" width="580" alt="深色主题下的 PromptDeck 设置页" />
</p>
<p>
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/settings-light.png" width="580" alt="浅色主题下的 PromptDeck 设置页" />
</p>

## 为什么需要它

临时想到的提示词、调试用的问法、固定要贴给 AI 的项目背景说明，通常散落在各处的笔记与聊天窗口里。PromptDeck 把这件事收进侧边栏：一个视图、一份清单、一键复制，不多一个标签页、不多一个外部服务。

- 数据存成单纯的 JSON 文件，不随工作区切换而消失，打开哪个项目都看得到
- 完全离线，不联网、不上传、无遥测
- 没有前端框架，界面以原生 DOM 与 VS Code 主题变量构成，安装包极小

## 功能

- 跨项目共用：所有提示词只存一份，切换工作区、打开远程文件夹都维持同一份清单
- 文件夹分类：默认提供不可删除的 `General`，可自行新增、改名、删除文件夹
- 快速新增：输入框按 `Ctrl+Enter`（macOS 为 `Cmd+Enter`）即可加入卡片，内容原样保留换行
- 拖拽排序：同一文件夹内以拖拽调整卡片顺序，也可把卡片拖到文件夹标签完成移动
- 复制不改变状态：复制只写入剪贴板，「标记为已使用」改为独立操作，复制多少次都不会把卡片灰掉
- 已使用标记：已使用的卡片会沉到文件夹底部，并以左侧主题色条与「已使用」徽章标示、文字转为淡色，需要时可再点一次取消
- 双击原地编辑：双击卡片文字即进入编辑，`Ctrl+Enter`／`Cmd+Enter` 或点击外部保存，`Esc` 取消
- 四种界面语言：英文、繁体中文、简体中文、日文。可自动跟随编辑器显示语言，或直接在设置页指定
- 可自定义存储位置：使用各平台默认位置，或指定任意文件夹与 `.json` 文件
- 深色与浅色自适应：所有颜色取自 VS Code 主题变量，跟随用户当前主题

## 安装

上方下载数取自 Open VSX，它是 VSCodium、code-server、Cursor、Windsurf 等大多数 VS Code 兼容编辑器的默认来源；Marketplace 安装数只涵盖从 Microsoft 商店取得扩展的编辑器。两者是同一份扩展在不同商店的计数，发布版本一致。

- VS Code Marketplace：搜索 `PromptDeck`，或[直接打开扩展页面](https://marketplace.visualstudio.com/items?itemName=a19901201.promptdeck)
- Open VSX：搜索 `PromptDeck`，或[直接打开扩展页面](https://open-vsx.org/extension/a19901201/promptdeck)
- 命令行安装：

## 支持的编辑器

PromptDeck 只使用标准 VS Code Extension API（Webview View、设置、剪贴板与扩展上下文），没有原生模块、没有平台相关代码，因此凡支持 VS Code 扩展接口的编辑器都能运行，功能一致。

- 连接 Microsoft Marketplace 的环境：VS Code、VS Code Web、GitHub Codespaces
- 默认从 Open VSX 获取扩展的环境：VSCodium、code-server、openvscode-server、Gitpod、Eclipse Theia、Cursor、Windsurf、Coder
- 最低要求：`engines.vscode` 为 `^1.85.0`，即 2023 年 11 月之后的 VS Code 系编辑器版本

若你的编辑器没有内置商店，或商店未收录此扩展，可下载 `.vsix` 手动安装，行为完全相同。

## 使用方式

- 新增提示词：在底部输入框输入内容，按 `Ctrl+Enter`／`Cmd+Enter`，或点击发送图标
- 复制提示词：点击卡片右侧复制图标，内容即进入剪贴板，卡片状态不变
- 切换已使用状态：点击卡片上的已使用图标可切换，已使用卡片会沉底
- 编辑提示词：双击卡片文字，修改后以 `Ctrl+Enter`／`Cmd+Enter` 或点击外部保存
- 删除提示词：点击删除图标一次进入确认，再点一次即删除
- 排序提示词：按住卡片拖到目标位置
- 文件夹操作：点击文件夹栏的新建文件夹图标；双击文件夹名称可改名；标签右侧垃圾桶图标可删除（`General` 不可删除，删除文件夹时其内容一并移除）
- 打开设置：点击侧边栏标题栏的齿轮图标，或执行命令 `PromptDeck: Open Settings`

## 设置

- `promptdeck.fontSize`：卡片文字大小，单位 px，默认 `13`，范围 `11`–`24`
- `promptdeck.language`：界面语言，可选 `auto`、`en`、`zh-TW`、`zh-CN`、`ja`；默认 `auto` 跟随编辑器显示语言
- `promptdeck.storagePath`：存储用的文件夹或 `.json` 文件路径，留空表示使用平台默认位置，开头的 `~` 会展开为家目录

更改此设置会立即改用该文件，既有提示词不会自动迁移过去。

三项设置都立即生效，无需重载窗口；前两项也可在设置页直接调整。

## 数据存储与隐私

- 提示词与文件夹结构存成单个 JSON 文件（`prompts.json`），跨工作区共用：
  - Windows：`%APPDATA%\Code\User\globalStorage\a19901201.promptdeck\prompts.json`
  - macOS：`~/Library/Application Support/Code/User/globalStorage/a19901201.promptdeck/prompts.json`
  - Linux：`~/.config/Code/User/globalStorage/a19901201.promptdeck/prompts.json`
- 上述路径由 VS Code 的 `globalStorageUri` 决定，因此与 VS Code 本身采用相同的各平台规则。在 Remote-SSH、Dev Container、WSL 或 Codespaces 会话中，文件位于远程而非本机
- 若想放到自己掌控的位置（例如同步文件夹），设置 `promptdeck.storagePath` 即可
- 文件损坏时会先备份为同目录的 `prompts.json.<时间戳>.bak`，再重建空文件

## 开发

环境要求：

- Node.js 22 以上（打包工具 `@vscode/vsce` 的最低要求）
- VS Code 1.85 以上
- npm

```bash
npm install
npm run compile
```

开发时按 `F5` 启动 Extension Development Host 调试；`npm run watch` 可在修改后自动重新编译。

项目结构：

- `src/extension.ts`：激活入口，注册 Webview View、设置命令与设置变更监听
- `src/storageManager.ts`：JSON 文件读写、数据模型、路径解析与旧 `globalState` 数据迁移
- `src/promptViewProvider.ts`：侧边栏 HTML、消息协议与剪贴板操作
- `src/settingsPanel.ts`：设置页 Webview（语言、文字大小、存储路径）
- `src/i18n.ts`：英文、繁体中文、简体中文、日文字符串表
- `media/main.js`：侧边栏前端逻辑，原生 DOM，无框架
- `media/main.css`：侧边栏样式，全部使用 VS Code 主题变量
- `media/settings.js`、`media/settings.css`：设置页前端
- `resources/icon.svg`：活动栏图标
- `resources/logo.png`：Marketplace 列表图标（128×128）
- `scripts/make-logo.ps1`：以 .NET 绘制并重新生成 `resources/logo.png`，不纳入打包
- `assets/`：截图与演示素材，不纳入打包

## 打包与发布

本地打包：

```bash
npm run package
```

正式发布由 GitHub Actions 在 `release` 分支收到来自 `main` 的同步 PR 合并后执行（`main` 本身不发布，避免普通合并就上架）：

1. `npm ci` 安装依赖，`npm run compile` 编译
2. 版本校验：比对 Marketplace 上的最新版本，版本未 bump 时整段跳过
3. `npx @vscode/vsce package` 生成 `promptdeck.vsix`
4. 以 `npx @vscode/vsce publish --oidc` 发布到 VS Code Marketplace，采用 Trusted Publishing（GitHub Actions OIDC），流程无需保存 Personal Access Token
5. 以 `npx ovsx publish` 发布到 Open VSX，令牌来自 GitHub Actions Secret `OVSX_PAT`；未设置时仅跳过这一步
6. 创建 `v<version>` 标签与 GitHub Release，并附上 `.vsix`

发布前请确认 `package.json` 的 `version`、`publisher`、`repository` 与实际状况一致。Marketplace 不接受重复版本，发新版必须在 PR 中 bump `version`。

发布检查清单（只推 `dev` 不会发布）：

1. 在 `dev` 调整 `package.json` 的 `version`、`package-lock.json` 两处版本，并在 `CHANGELOG.md` 新增 `## <version>` 段落
2. 开 PR 前先在 `dev` 执行 `git merge origin/main`：`main` 采用 squash 合并，历史会与 `dev` 分歧，不先合并几乎必然冲突；解决冲突（保留新版本与新 CHANGELOG 段落）后再 push
3. 开 PR `dev → main`（需通过 `Guard version bump`）并以 squash 合并
4. 开 PR `main → release` 并合并，这一步才会触发 `Publish Extension`
5. 确认工作流所有步骤成功且已创建 `v<version>` GitHub Release，最后将 `origin/main` 合并回 `dev` 并 push

## 常见问题

- 提示词会跟着项目走吗？不会。全部存在全局 JSON 文件里，切换工作区或打开远程文件夹都共用同一份清单。
- 需要网络、账号或 API key 吗？不需要。完全离线，不发送任何请求、不上传内容、没有遥测。
- 可以当成 prompt library 或 prompt manager 用吗？可以。每张卡片就是一个可复用的提示词模板，常用问法、项目背景说明、调试指令、review 检查清单都适合放进来。
- 与代码片段（snippets）有何不同？片段是插入到编辑器光标位置的代码；PromptDeck 是把整段提示词复制到系统剪贴板，再粘贴到 ChatGPT、Claude、Gemini、Copilot Chat 或任何 AI 工具。
- 换电脑怎么带走？把 `promptdeck.storagePath` 指向同步文件夹（OneDrive、Dropbox、git repo、网络磁盘），或手动复制 `prompts.json`。
- 0.1.0 的提示词去哪了？首次启动时已迁移进 `prompts.json`，旧数据仍留在 VS Code 的全局存储中作为被动备份。
- 支持哪些编辑器？见上方「支持的编辑器」。
- 界面语言有哪些？英文、繁体中文、简体中文、日文，默认跟随编辑器显示语言。

MIT License，详见 [LICENSE](https://github.com/a19901201/PromptDeck/blob/main/LICENSE)。问题反馈请到 [Issues](https://github.com/a19901201/PromptDeck/issues)，版本历程见 [CHANGELOG.md](https://github.com/a19901201/PromptDeck/blob/main/CHANGELOG.md)。

- 0.1.0 写在 `globalState` 的既有数据，会在 0.1.1 首次启动时自动迁移进 JSON 文件
- 不读取工作区文件、不修改用户代码、不发送任何网络请求、不收集遥测
- Webview 应用严格 CSP，用户输入一律以纯文本节点渲染，不解析 HTML，避免在 Webview 内执行任意代码

  - VS Code：`code --install-extension a19901201.promptdeck`
  - VSCodium：`codium --install-extension a19901201.promptdeck`
  - code-server：`code-server --install-extension a19901201.promptdeck`
- 离线安装：从 [Releases](https://github.com/a19901201/PromptDeck/releases) 下载 `.vsix`，执行 `code --install-extension promptdeck-<version>.vsix`

安装后活动栏会出现 PromptDeck 图标，点击即打开侧边栏。若图标被收起，可从「查看 → 外观 → 活动栏」确认。
