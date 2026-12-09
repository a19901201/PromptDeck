# PromptDeck
A minimal prompt staging sidebar for VS Code and code-server: keep reusable AI prompts in one place, shared across every project. VS Code 與 code-server 的極簡 AI 提示詞暫存側邊欄，跨專案共用同一份提示詞，支援資料夾分類、拖曳排序與一鍵複製。

## 為什麼需要它

臨時想到的提示詞、除錯用的問法、固定要貼給 AI 的專案背景說明，通常散落在各處的筆記與聊天視窗裡。PromptDeck 把這件事收進側邊欄：一個視圖、一份清單、一鍵複製，不多一個分頁、不多一個外部服務。

- 資料存在 VS Code 的 `globalState`，不隨工作區切換而消失，開哪個專案都看得到
- 完全離線，不連網、不上傳、無遙測
- 沒有前端框架，介面以原生 DOM 與 VS Code 主題變數構成，安裝檔極小

## 功能

- 跨專案共用：所有提示詞存於擴充功能的全域儲存，切換工作區、開啟遠端資料夾都維持同一份清單
- 資料夾分類：預設提供不可刪除的 `General`，可自行新增、改名、刪除資料夾
- 快速新增：輸入框按 `Ctrl+Enter`（macOS 為 `Cmd+Enter`）即可加入卡片，內容原樣保留換行
- 拖曳排序：同一資料夾內以拖曳調整卡片順序，順序即時寫回儲存
- 一鍵複製：點複製圖示即寫入系統剪貼簿，預設同時把該卡標記為「已使用」
- 已使用標記：已使用的卡片會半透明、加刪除線並沉到資料夾底部，需要時可再點一次取消
- 雙擊原地編輯：雙擊卡片文字即進入編輯，`Ctrl+Enter`／`Cmd+Enter` 或點擊外部存檔，`Esc` 取消
- 深色與淺色自適應：所有顏色取自 VS Code 主題變數，跟隨使用者目前主題

## 安裝

- VS Code Marketplace：搜尋 `PromptDeck`，或從擴充功能頁面安裝
- Open VSX（VSCodium、code-server 等）：於 Open VSX 搜尋 `PromptDeck`
- 手動安裝：下載發佈頁提供的 `.vsix`，執行 `code --install-extension promptdeck-0.1.0.vsix`

安裝後活動列會出現 PromptDeck 圖示，點擊即開啟側邊欄。若圖示被收合，可從「檢視 → 外觀 → 活動列」確認。

## 使用方式

- 新增提示詞：在底部輸入框輸入內容，按 `Ctrl+Enter`／`Cmd+Enter`，或點擊新增按鈕
- 複製提示詞：點擊卡片右側複製圖示，內容即進入剪貼簿；已使用標記依設定自動套用
- 切換已使用狀態：點擊卡片上的已使用圖示可切換，已使用卡片會沉底
- 編輯提示詞：雙擊卡片文字，修改後以 `Ctrl+Enter`／`Cmd+Enter` 或點擊外部儲存
- 刪除提示詞：點擊卡片右側刪除圖示
- 排序提示詞：按住卡片拖曳到目標位置
- 資料夾操作：點擊資料夾列的 `+` 新增資料夾；雙擊資料夾名稱可改名；資料夾右側圖示可刪除（`General` 不可刪除，刪除資料夾時其內容一併移除）

## 設定

- `promptdeck.fontSize`：卡片文字大小，單位 px，預設 `13`，可設定範圍 `11`–`24`
- `promptdeck.autoMarkUsedOnCopy`：複製後是否自動標記為已使用，預設 `true`

兩項設定即時生效，不需重載視窗。

## 資料儲存與隱私

- 提示詞與資料夾結構以單一 JSON 物件存放於擴充功能的 `globalState`（VS Code 的全域儲存），因此跨工作區共用
- 不讀取工作區檔案、不修改使用者程式碼、不發送任何網路請求、不收集遙測
- 解除安裝擴充功能後，該筆全域資料可能由 VS Code 保留或清除，取決於 VS Code 的清理行為；重要內容請自行備份
- Webview 套用嚴格 CSP，使用者輸入一律以純文字節點渲染，不解析 HTML，避免在 Webview 內執行任意程式碼

## 開發

需求環境：

- Node.js 22 以上（打包工具 `@vscode/vsce` 的最低需求）
- VS Code 1.85 以上
- npm

流程：

```bash
npm install
npm run compile
```

開發時按 `F5` 啟動 Extension Development Host 進行除錯；`npm run watch` 可在修改後自動重新編譯。

專案結構：

- `src/extension.ts`：啟用入口，註冊 Webview View 與設定變更監聽
- `src/storageManager.ts`：`globalState` 讀寫與資料模型（資料夾、提示詞、排序、已使用狀態）
- `src/promptViewProvider.ts`：Webview View 的 HTML、訊息協定與剪貼簿操作
- `media/main.js`：Webview 前端邏輯，原生 DOM，無框架
- `media/main.css`：介面樣式，全部使用 VS Code 主題變數
- `resources/icon.svg`：活動列圖示
- `resources/logo.png`：Marketplace 清單圖示（128×128）
- `scripts/make-logo.ps1`：以 .NET 繪製並重新產生 `resources/logo.png`，不納入發佈打包
- `assets/`：截圖與示範素材，不納入發佈打包

## 打包與發佈

本機打包：

```bash
npm run package
```

產出的 `.vsix` 可直接安裝或上傳。正式發佈由 GitHub Actions 於 `release` 分支收到來自 `main` 的同步 PR 合併後執行（`main` 本身不發布，避免一般合併就上架）：

1. `npm ci` 安裝依賴，`npm run compile` 編譯
2. 版本守門：比對 Marketplace 上的最新版本，版本未 bump 時整段跳過
3. `npx @vscode/vsce package` 產生 `promptdeck.vsix`
4. 以 `npx @vscode/vsce publish --oidc` 發佈至 VS Code Marketplace，採 Trusted Publishing（GitHub Actions OIDC），流程不需保存 Personal Access Token
5. 以 `npx ovsx publish` 發佈至 Open VSX，權杖來自 GitHub Actions Secret `OVSX_PAT`；未設定時僅跳過這一步
6. 建立 `v<version>` 標籤與 GitHub Release，並附掛 `.vsix`

發佈前請確認 `package.json` 的 `version`、`publisher`、`repository` 與實際狀況一致。Marketplace 不接受重複版本，要發新版必須在 PR 中 bump `version`。

## 授權

MIT License，詳見 [LICENSE](https://github.com/a19901201/PromptDeck/blob/main/LICENSE)。

