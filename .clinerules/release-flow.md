# PromptDeck 發布流程規則（AI 必須遵守）

## 1. 「發布完成」的判準

- `git push` 到 `dev` **不等於發布**。`publish.yml` 只在 `release` 分支有推送時觸發，而 `release` 只接受來自 `main` 的 PR。
- 回報「已發布」前必須同時確認兩件事，缺一不可：
  - `Publish Extension` 工作流（`release` 分支）最新一次 run 結論為 `success`，且 `Publish to VS Code Marketplace`、`Publish to Open VSX`、`Create GitHub Release` 三步皆 success。
  - GitHub Release `v<version>` 已建立。
- 未完成上述確認前，只能回報「已推上 dev，尚未發布」，不得聲稱已發行。

## 2. 標準發布流程（main-first）

1. 在 `dev` 完成變更，並在同一 PR 內 bump 版本：`package.json` 的 `version`、`package-lock.json` 的 root 與 `packages[""]` 兩處、`CHANGELOG.md` 新增 `## <version>` 段落（缺一會被 `Guard version bump` 擋下）。
2. 開 PR 前先在本地 `dev` 執行 `git merge origin/main`：`main` 以 squash 合併，歷史與 `dev` 分歧，不先合併幾乎必定衝突（常見於 `package.json`、`package-lock.json`、`CHANGELOG.md`）。解衝突時保留新版版本號與新 CHANGELOG 段落，確認 JSON 可解析後再 push `origin dev`。
3. 開 PR `dev → main`，等 `Guard version bump`、`Guard no test files` 通過（`mergeable_state` 需為 `clean`）後 squash 合併。
4. 開 PR `main → release` 並合併，觸發 `Publish Extension`。
5. 以 GitHub REST API 查詢 run 狀態（`/actions/runs/{id}` 與 `/actions/runs/{id}/jobs`）與 Release 清單，確認發布成功。
6. 收尾：在本地 `dev` 執行 `git merge origin/main` 並 push，讓 `dev` 與 `main` 同步；檢查 `git status -sb` 無殘留變更。

## 3. 禁止事項

- 禁止只 push `dev` 就宣稱發布完成。
- 禁止從 `main` 以外的分支開 PR 進 `release`（`Guard release source branch` 會自動留言、關閉 PR 並令 check 失敗）。
- 禁止未 bump 版本就同步 `release`（`publish.yml` 版本守門會擋下或要求 bump）。
- 禁止用 `--force` 推送 `main`、`release`、`dev`，或修改 `release` 分支的保護設定繞過流程。

## 4. 純文件變更

- 只動 `README*.md`、`CHANGELOG.md`、`LICENSE`、`.github/**`、`.clinerules/**` 等文件類檔案時，`Guard version bump` 不要求升版，可直接走 `dev → main` PR，不必也不應觸發發布。
