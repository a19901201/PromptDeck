# PromptDeck

[![Open VSX downloads](https://img.shields.io/open-vsx/dt/a19901201/promptdeck?label=Open%20VSX%20downloads&color=67ac09)](https://open-vsx.org/extension/a19901201/promptdeck)
[![VS Marketplace installs](https://vsmarketplacebadges.dev/installs/a19901201.promptdeck.svg?label=VS%20Marketplace%20installs&color=67ac09)](https://marketplace.visualstudio.com/items?itemName=a19901201.promptdeck)
[![Open VSX version](https://img.shields.io/open-vsx/v/a19901201/promptdeck?label=Open%20VSX%20version&color=67ac09)](https://open-vsx.org/extension/a19901201/promptdeck)
[![Open VSX rating](https://img.shields.io/open-vsx/rating/a19901201/promptdeck?label=Open%20VSX%20rating&color=67ac09)](https://open-vsx.org/extension/a19901201/promptdeck/reviews)
[![License](https://img.shields.io/github/license/a19901201/PromptDeck?color=67ac09)](https://github.com/a19901201/PromptDeck/blob/main/LICENSE)

[English](README.md) · **繁體中文** · [简体中文](README.zh-CN.md)

可重複使用的 AI 提示詞暫存側邊欄：一份清單、跨專案共用，支援資料夾分類、拖曳排序與一鍵複製。適用於 VS Code，以及在 Open VSX 生態下運作的 VS Code 相容編輯器（VSCodium、code-server、openvscode-server、Gitpod、Eclipse Theia、Cursor、Windsurf、Coder）。

## 介面預覽

<p>
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/sidebar-dark.png" width="300" alt="深色主題下的 PromptDeck 側邊欄，含資料夾標籤與提示詞卡片" />
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/sidebar-light.png" width="300" alt="淺色主題下的 PromptDeck 側邊欄，含資料夾標籤與提示詞卡片" />
</p>
<p>
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/settings-dark.png" width="580" alt="深色主題下的 PromptDeck 設定頁" />
</p>
<p>
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/settings-light.png" width="580" alt="淺色主題下的 PromptDeck 設定頁" />
</p>

## 為什麼需要它

臨時想到的提示詞、除錯用的問法、固定要貼給 AI 的專案背景說明，通常散落在各處的筆記與聊天視窗裡。PromptDeck 把這件事收進側邊欄：一個視圖、一份清單、一鍵複製，不多一個分頁、不多一個外部服務。

- 資料存成單純的 JSON 檔，不隨工作區切換而消失，開哪個專案都看得到
- 完全離線，不連網、不上傳、無遙測
- 沒有前端框架，介面以原生 DOM 與 VS Code 主題變數構成，安裝檔極小

## 功能

- 跨專案共用：所有提示詞只存一份，切換工作區、開啟遠端資料夾都維持同一份清單
- 資料夾分類：預設提供不可刪除的 `General`，可自行新增、改名、刪除資料夾
- 快速新增：輸入框按 `Ctrl+Enter`（macOS 為 `Cmd+Enter`）即可加入卡片，內容原樣保留換行
- 拖曳排序：同一資料夾內以拖曳調整卡片順序，也可把卡片拖到資料夾標籤完成搬移
- 複製不改變狀態：複製只寫入剪貼簿，「標記為已使用」改成獨立操作，想複製幾次都不會把卡片灰掉
- 已使用標記：已使用的卡片會沉到資料夾底部，並以左側主題色條與「已使用」徽章標示、文字轉為淡色，需要時可再點一次取消
- 雙擊原地編輯：雙擊卡片文字即進入編輯，`Ctrl+Enter`／`Cmd+Enter` 或點擊外部存檔，`Esc` 取消
- 四種介面語言：英文、繁體中文、簡體中文、日文。可自動跟隨編輯器顯示語言，或直接在設定頁指定
- 可自訂儲存位置：使用各平台預設位置，或指定任何資料夾與 `.json` 檔案
- 深色與淺色自適應：所有顏色取自 VS Code 主題變數，跟隨使用者目前主題

## 安裝

上方下載數取自 Open VSX，那是 VSCodium、code-server、Cursor、Windsurf 等大多數 VS Code 相容編輯器的預設來源；Marketplace 安裝數只涵蓋從 Microsoft 商店取得擴充功能的編輯器。兩者是同一份擴充功能在不同商店的計數，發佈版本一致。

- VS Code Marketplace：搜尋 `PromptDeck`，或[直接開啟擴充功能頁面](https://marketplace.visualstudio.com/items?itemName=a19901201.promptdeck)
- Open VSX：搜尋 `PromptDeck`，或[直接開啟擴充功能頁面](https://open-vsx.org/extension/a19901201/promptdeck)
- 命令列安裝：

## 支援的編輯器

PromptDeck 只使用標準 VS Code Extension API（Webview View、設定、剪貼簿與擴充功能內容），沒有原生模組、沒有平台相依程式碼，因此凡支援 VS Code 擴充介面的編輯器都能執行，功能一致。

- 連 Microsoft Marketplace 的環境：VS Code、VS Code Web、GitHub Codespaces
- 預設從 Open VSX 取得擴充功能的環境：VSCodium、code-server、openvscode-server、Gitpod、Eclipse Theia、Cursor、Windsurf、Coder
- 最低需求：`engines.vscode` 為 `^1.85.0`，即 2023 年 11 月之後的 VS Code 系編輯器版本

若你的編輯器沒有內建商店，或商店未收錄此擴充功能，改以下載 `.vsix` 手動安裝，行為完全相同。

## 使用方式

- 新增提示詞：在底部輸入框輸入內容，按 `Ctrl+Enter`／`Cmd+Enter`，或點擊送出圖示
- 複製提示詞：點擊卡片右側複製圖示，內容即進入剪貼簿，卡片狀態不變
- 切換已使用狀態：點擊卡片上的已使用圖示可切換，已使用卡片會沉底
- 編輯提示詞：雙擊卡片文字，修改後以 `Ctrl+Enter`／`Cmd+Enter` 或點擊外部儲存
- 刪除提示詞：點擊刪除圖示一次進入確認，再點一次即刪除
- 排序提示詞：按住卡片拖曳到目標位置
- 資料夾操作：點擊資料夾列的新增資料夾圖示；雙擊資料夾名稱可改名；分頁右側垃圾桶圖示可刪除（`General` 不可刪除，刪除資料夾時其內容一併移除）
- 開啟設定：點擊側邊欄標題列的齒輪圖示，或執行命令 `PromptDeck: Open Settings`

## 設定

- `promptdeck.fontSize`：卡片文字大小，單位 px，預設 `13`，可設定範圍 `11`–`24`
- `promptdeck.language`：介面語言，可選 `auto`、`en`、`zh-TW`、`zh-CN`、`ja`；預設 `auto` 跟隨編輯器顯示語言
- `promptdeck.storagePath`：儲存用的資料夾或 `.json` 檔案路徑，留空表示使用平台預設位置，開頭的 `~` 會展開為家目錄

變更此設定會立即改用該檔案，既有提示詞不會自動搬過去。

三項設定都即時生效，不需重載視窗；前兩項也可在設定頁直接調整。

## 資料儲存與隱私

- 提示詞與資料夾結構存成單一 JSON 檔（`prompts.json`），跨工作區共用：
  - Windows：`%APPDATA%\Code\User\globalStorage\a19901201.promptdeck\prompts.json`
  - macOS：`~/Library/Application Support/Code/User/globalStorage/a19901201.promptdeck/prompts.json`
  - Linux：`~/.config/Code/User/globalStorage/a19901201.promptdeck/prompts.json`
- 上述路徑由 VS Code 的 `globalStorageUri` 決定，因此跟 VS Code 本身採相同的各平台規則。在 Remote-SSH、Dev Container、WSL 或 Codespaces 工作階段中，檔案位於遠端而非本機
- 若想放到自行掌控的位置（例如同步資料夾），設定 `promptdeck.storagePath` 即可
- 檔案毀損時會先備份成同目錄的 `prompts.json.<時間戳>.bak`，再重建空白檔案

## 開發

需求環境：

- Node.js 22 以上（打包工具 `@vscode/vsce` 的最低需求）
- VS Code 1.85 以上
- npm

```bash
npm install
npm run compile
```

開發時按 `F5` 啟動 Extension Development Host 進行除錯；`npm run watch` 可在修改後自動重新編譯。

專案結構：

- `src/extension.ts`：啟用入口，註冊 Webview View、設定命令與設定變更監聽
- `src/storageManager.ts`：JSON 檔讀寫、資料模型、路徑解析與舊 `globalState` 資料搬遷
- `src/promptViewProvider.ts`：側邊欄 HTML、訊息協定與剪貼簿操作
- `src/settingsPanel.ts`：設定頁 Webview（語言、文字大小、儲存路徑）
- `src/i18n.ts`：英文、繁體中文、簡體中文、日文字串表
- `media/main.js`：側邊欄前端邏輯，原生 DOM，無框架
- `media/main.css`：側邊欄樣式，全部使用 VS Code 主題變數
- `media/settings.js`、`media/settings.css`：設定頁前端
- `resources/icon.svg`：活動列圖示
- `resources/logo.png`：Marketplace 清單圖示（128×128）
- `scripts/make-logo.ps1`：以 .NET 繪製並重新產生 `resources/logo.png`，不納入發佈打包
- `assets/`：截圖與示範素材，不納入發佈打包

## 打包與發佈

本機打包：

```bash
npm run package
```

正式發佈由 GitHub Actions 於 `release` 分支收到來自 `main` 的同步 PR 合併後執行（`main` 本身不發布，避免一般合併就上架）：

1. `npm ci` 安裝依賴，`npm run compile` 編譯
2. 版本守門：比對 Marketplace 上的最新版本，版本未 bump 時整段跳過
3. `npx @vscode/vsce package` 產生 `promptdeck.vsix`
4. 以 `npx @vscode/vsce publish --oidc` 發佈至 VS Code Marketplace，採 Trusted Publishing（GitHub Actions OIDC），流程不需保存 Personal Access Token
5. 以 `npx ovsx publish` 發佈至 Open VSX，權杖來自 GitHub Actions Secret `OVSX_PAT`；未設定時僅跳過這一步
6. 建立 `v<version>` 標籤與 GitHub Release，並附掛 `.vsix`

發佈前請確認 `package.json` 的 `version`、`publisher`、`repository` 與實際狀況一致。Marketplace 不接受重複版本，要發新版必須在 PR 中 bump `version`。

發佈檢查清單（只推 `dev` 不會發佈）：

1. 在 `dev` 調整 `package.json` 的 `version`、`package-lock.json` 兩處版本，並於 `CHANGELOG.md` 新增 `## <version>` 段落
2. 開 PR 前先在 `dev` 執行 `git merge origin/main`：`main` 採 squash 合併，歷史會與 `dev` 分歧，不先合併幾乎必定衝突；解完衝突（保留新版本與新 CHANGELOG 段落）再 push
3. 開 PR `dev → main`（需通過 `Guard version bump`）並以 squash 合併
4. 開 PR `main → release` 並合併，這一步才會觸發 `Publish Extension`
5. 確認工作流全部步驟成功且已建立 `v<version>` GitHub Release，最後把 `origin/main` 合併回 `dev` 並 push

## 常見問題

- 提示詞會跟著專案走嗎？不會。全部存在全域的 JSON 檔，切換工作區或開啟遠端資料夾都共用同一份清單。
- 需要網路、帳號或 API key 嗎？不需要。完全離線，不發送任何請求、不上傳內容、沒有遙測。
- 可以當成 prompt library 或 prompt manager 用嗎？可以。每張卡片就是一個可重複使用的提示詞樣板，常用問法、專案背景說明、除錯指令、review 檢查清單都適合放進來。
- 跟程式碼片段（snippets）有何不同？片段是插入到編輯器游標位置的程式碼；PromptDeck 是把整段提示詞複製到系統剪貼簿，再貼到 ChatGPT、Claude、Gemini、Copilot Chat 或任何 AI 工具。
- 換電腦怎麼帶走？把 `promptdeck.storagePath` 指到同步資料夾（OneDrive、Dropbox、git repo、網路磁碟），或手動複製 `prompts.json`。
- 0.1.0 的提示詞跑去哪了？首次啟動時已搬進 `prompts.json`，舊資料仍留在 VS Code 的全域儲存中當被動備份。
- 支援哪些編輯器？見上方「支援的編輯器」。
- 介面語言有哪些？英文、繁體中文、簡體中文、日文，預設跟隨編輯器顯示語言。

MIT License，詳見 [LICENSE](https://github.com/a19901201/PromptDeck/blob/main/LICENSE)。問題回報請到 [Issues](https://github.com/a19901201/PromptDeck/issues)，版本歷程見 [CHANGELOG.md](https://github.com/a19901201/PromptDeck/blob/main/CHANGELOG.md)。

- 0.1.0 寫在 `globalState` 的既有資料，會在 0.1.1 首次啟動時自動搬進 JSON 檔
- 不讀取工作區檔案、不修改使用者程式碼、不發送任何網路請求、不收集遙測
- Webview 套用嚴格 CSP，使用者輸入一律以純文字節點渲染，不解析 HTML，避免在 Webview 內執行任意程式碼

  - VS Code：`code --install-extension a19901201.promptdeck`
  - VSCodium：`codium --install-extension a19901201.promptdeck`
  - code-server：`code-server --install-extension a19901201.promptdeck`
- 離線安裝：從 [Releases](https://github.com/a19901201/PromptDeck/releases) 下載 `.vsix`，執行 `code --install-extension promptdeck-<version>.vsix`

安裝後活動列會出現 PromptDeck 圖示，點擊即開啟側邊欄。若圖示被收合，可從「檢視 → 外觀 → 活動列」確認。
