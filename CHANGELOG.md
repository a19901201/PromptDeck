# Changelog

## 0.1.4
- 移除側邊欄工具列中重複的設定按鈕，設定入口統一為檢視標題列的齒輪與命令 `PromptDeck: Open Settings`，同一個設定頁不再出現兩個入口
- 工具列改為只保留新增資料夾按鈕，資料夾分頁可用的橫向空間變大

## 0.1.3
- 設定頁的自訂儲存路徑改為標籤在上、輸入框在下並吃滿整列寬度，輸入框改用等寬字體並提高高度，長路徑更容易檢視與編輯
- 設定頁在窄面板或分割視窗（寬度 560px 以下）自動改為上下堆疊版面，避免標籤擠壓輸入框
- 語言選項的「自動」改用中性用詞（`Follow editor language`、自動跟隨編輯器語言、自动跟随编辑器语言、エディターの言語に合わせる），`promptdeck.language` 設定說明同步調整
- 自訂路徑輸入框關閉自動完成提示，避免瀏覽器與輸入法跳出歷史建議
- README 三語的 Marketplace 徽章改用 `vsmarketplacebadges.dev`，修正 shields.io 端點下架後僅顯示 retired 佔位圖的問題

## 0.1.2
- 搜尋曝光強化：Marketplace 分類新增 `AI`，關鍵字補齊 `prompt-engineering`、`prompt-workflow`、`ai-assistant`、`code-assistant`、`agent`、`workflow` 等高頻檢索詞，描述同步帶到 prompt workflow 概念
- 側邊欄介面現代化：內嵌 SVG 圖示（設定、新增資料夾、送出、複製、勾選、刪除）、膠囊造型資料夾分頁、圓角卡片與加粗圓角拖曳指示線
- 卡片操作改圖示按鈕，複製成功短暫顯示勾選回饋；「已使用」改以左側主題色條與徽章呈現，不再使用刪除線
- 空狀態加入堆疊圖示與引導文字；撰寫區改圓角輸入框與送出圖示按鈕，`Ctrl+Enter` 提示改為次要小字（四語系）
- 設定頁改為卡片式分組：區塊圖示、chip 樣式路徑與來源標籤、主次按鈕階層、輸入控制項統一圓角與聚焦樣式，「已儲存」狀態加入淡入淡出

## 0.1.1
- 新增設定頁：點擊側邊欄標題列齒輪或執行命令 `PromptDeck: Open Settings`，可切換介面語言、調整卡片文字大小與儲存位置
- 新增四語介面：英文、繁體中文、簡體中文、日文，預設跟隨 VS Code 顯示語言（`promptdeck.language`）
- 複製提示詞不再自動標記為已使用，改為卡片上的獨立操作；移除 `promptdeck.autoMarkUsedOnCopy` 設定
- 提示詞改存成單一 JSON 檔，預設位置依作業系統決定；可用 `promptdeck.storagePath` 指定資料夾或 `.json` 檔案，舊 `globalState` 資料會自動搬遷
- 輸入框改為固定高度且不可拖曳拉伸，避免拉動時擠壓側邊欄版面
- README 改為英文主文件，另附繁體中文與簡體中文版本


- 擴充 Marketplace 分類，新增 `Machine Learning`，讓 AI 提示詞相關搜尋更容易命中
- 擴充關鍵字涵蓋 prompt library、LLM 與各 VS Code 相容編輯器名稱（VSCodium、code-server、Gitpod、Theia、Cursor、Windsurf 等）
- README 新增「支援的編輯器」與「常見問題」，補齊各編輯器的命令列安裝方式與 Open VSX 連結
- 說明最低需求為 VS Code 1.85 以上，並澄清與程式碼片段的差異

## 0.1.0

- 首發版本
- 跨專案共用的提示詞側邊欄，資料存於全域儲存
- 資料夾分類、拖曳排序、一鍵複製、已使用標記沉底
- 雙擊原地編輯，`Ctrl+Enter`／`Cmd+Enter` 快速新增與存檔
- 深色與淺色主題自適應，完全離線、無遙測
