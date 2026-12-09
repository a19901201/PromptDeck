import * as vscode from 'vscode';
import { PromptViewProvider } from './promptViewProvider';
import { StorageManager } from './storageManager';

export function activate(context: vscode.ExtensionContext): void {
  const storage = new StorageManager(context.globalState);
  const provider = new PromptViewProvider(context.extensionUri, storage);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(PromptViewProvider.viewType, provider, {
      webviewOptions: { retainContextWhenHidden: true }
    })
  );

  // 設定變更即時反映到 Webview，不需重載視窗。
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration('promptdeck')) {
        provider.refresh();
      }
    })
  );
}

export function deactivate(): void {
  // 狀態全部寫在 globalState，無需額外清理。
}