# Changelog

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
