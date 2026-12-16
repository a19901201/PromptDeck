import * as vscode from 'vscode';
import { PromptViewProvider } from './promptViewProvider';
import { SettingsPanel } from './settingsPanel';
import { StorageManager } from './storageManager';

export function activate(context: vscode.ExtensionContext): void {
  const storage = new StorageManager(context);
  const provider = new PromptViewProvider(context.extensionUri, storage);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(PromptViewProvider.viewType, provider, {
      webviewOptions: { retainContextWhenHidden: true }
    })
  );
  context.subscriptions.push(
    vscode.commands.registerCommand('promptdeck.openSettings', () => {
      SettingsPanel.show(context.extensionUri, storage, (fontSize) => {
        provider.previewFontSize(fontSize);
      });
    })
  );

  // 設定變更即時反映到 Webview，不需重載視窗。
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration('promptdeck')) {
        if (event.affectsConfiguration('promptdeck.storagePath')) {
          storage.reload();
        }
        if (event.affectsConfiguration('promptdeck.language')) {
          // 靜態文字寫在 HTML 內，換語系需要重建頁面。
          provider.reloadHtml();
          return;
        }
        // 只有字體大小變更時走輕量路徑，僅更新 CSS 變數，不重建清單。
        if (
          event.affectsConfiguration('promptdeck.fontSize') &&
          !event.affectsConfiguration('promptdeck.storagePath')
        ) {
          provider.refreshFontSize();
          return;
        }
        provider.refresh();
      }
    })
  );
}

export function deactivate(): void {
  // 資料以同步方式寫入 JSON 檔，無需額外清理。
}