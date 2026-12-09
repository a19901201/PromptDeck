import * as vscode from 'vscode';
import { DEFAULT_FOLDER_ID, Prompt, PromptFolder, StorageManager } from './storageManager';

const MEDIA_FOLDER = 'media';

/** 送到 Webview 的完整狀態。 */
interface WebviewState {
  folders: PromptFolder[];
  prompts: Prompt[];
  fontSize: number;
  autoMarkUsed: boolean;
}

/** Webview 送進擴充功能的訊息。 */
type IncomingMessage =
  | { type: 'ready' }
  | { type: 'addPrompt'; text?: string; folderId?: string }
  | { type: 'updatePrompt'; id?: string; text?: string }
  | { type: 'deletePrompt'; id?: string }
  | { type: 'toggleUsed'; id?: string }
  | { type: 'copyPrompt'; id?: string }
  | { type: 'movePrompt'; id?: string; folderId?: string; index?: number }
  | { type: 'addFolder'; name?: string }
  | { type: 'renameFolder'; id?: string; name?: string }
  | { type: 'deleteFolder'; id?: string };

function readConfig(): { fontSize: number; autoMarkUsed: boolean } {
  const config = vscode.workspace.getConfiguration('promptdeck');
  return {
    fontSize: config.get<number>('fontSize', 13),
    autoMarkUsed: config.get<boolean>('autoMarkUsedOnCopy', true)
  };
}

/**
 * 側邊欄 Webview 的 HTML、訊息協定與剪貼簿操作。
 * 所有使用者輸入都以純文字送到前端，前端只用 textContent 渲染。
 */
export class PromptViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'promptdeck.sidebar';

  private view?: vscode.WebviewView;

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly storage: StorageManager
  ) {}

  resolveWebviewView(view: vscode.WebviewView): void {
    this.view = view;

    view.webview.options = {
      enableScripts: true,
      localResourceRoots: [vscode.Uri.joinPath(this.extensionUri, MEDIA_FOLDER)]
    };
    view.webview.html = this.getHtml(view.webview);

    view.webview.onDidReceiveMessage((message: unknown) => {
      void this.handleMessage(message);
    });

    view.onDidDispose(() => {
      if (this.view === view) {
        this.view = undefined;
      }
    });
  }

  /** 狀態或設定變更後推送最新資料給前端。 */
  refresh(): void {
    void this.postState();
  }

  private async postState(): Promise<void> {
    if (!this.view) {
      return;
    }
    const { fontSize, autoMarkUsed } = readConfig();
    const state: WebviewState = {
      folders: this.storage.getFolders(),
      prompts: this.storage.getPrompts(),
      fontSize,
      autoMarkUsed
    };
    await this.view.webview.postMessage({ type: 'state', state });
  }

  private async handleMessage(raw: unknown): Promise<void> {
    if (typeof raw !== 'object' || raw === null || typeof (raw as { type?: unknown }).type !== 'string') {
      return;
    }
    const message = raw as IncomingMessage;

    switch (message.type) {
      case 'ready':
        await this.postState();
        return;
      case 'addPrompt': {
        if (typeof message.text !== 'string') {
          return;
        }
        if (!this.storage.addPrompt(message.text, message.folderId)) {
          void vscode.window.showWarningMessage('Prompt is empty, nothing was added.');
          return;
        }
        break;
      }
      case 'updatePrompt': {
        if (typeof message.id !== 'string' || typeof message.text !== 'string') {
          return;
        }
        if (!this.storage.updatePrompt(message.id, message.text)) {
          void vscode.window.showWarningMessage('Prompt text cannot be empty.');
          return;
        }
        break;
      }
      case 'deletePrompt': {
        if (typeof message.id !== 'string') {
          return;
        }
        this.storage.deletePrompt(message.id);
        break;
      }
      case 'toggleUsed': {
        if (typeof message.id !== 'string') {
          return;
        }
        this.storage.toggleUsed(message.id);
        break;
      }
      case 'copyPrompt': {
        if (typeof message.id !== 'string') {
          return;
        }
        await this.copyPrompt(message.id);
        return;
      }
      case 'movePrompt': {
        if (typeof message.id !== 'string' || typeof message.folderId !== 'string' || typeof message.index !== 'number') {
          return;
        }
        this.storage.movePrompt(message.id, message.folderId, message.index);
        break;
      }
      case 'addFolder': {
        if (typeof message.name !== 'string') {
          return;
        }
        if (!this.storage.addFolder(message.name)) {
          void vscode.window.showWarningMessage('Folder name is empty or already in use.');
          return;
        }
        break;
      }
      case 'renameFolder': {
        if (typeof message.id !== 'string' || typeof message.name !== 'string') {
          return;
        }
        if (!this.storage.renameFolder(message.id, message.name)) {
          void vscode.window.showWarningMessage('Folder name is empty or already in use.');
          return;
        }
        break;
      }
      case 'deleteFolder': {
        if (typeof message.id !== 'string') {
          return;
        }
        if (message.id === DEFAULT_FOLDER_ID) {
          void vscode.window.showWarningMessage('The General folder cannot be deleted.');
          return;
        }
        const target = this.storage.getFolders().find((folder) => folder.id === message.id);
        if (!target) {
          return;
        }
        const count = this.storage.getPrompts().filter((prompt) => prompt.folderId === message.id).length;
        const answer = await vscode.window.showWarningMessage(
          `Delete folder "${target.name}" and its ${count} prompt(s)?`,
          { modal: true },
          'Delete'
        );
        if (answer !== 'Delete') {
          return;
        }
        this.storage.deleteFolder(message.id);
        break;
      }
      default:
        return;
    }

    await this.postState();
  }

  private async copyPrompt(id: string): Promise<void> {
    const prompt = this.storage.getPrompt(id);
    if (!prompt) {
      return;
    }

    await vscode.env.clipboard.writeText(prompt.text);

    const { autoMarkUsed } = readConfig();
    if (autoMarkUsed && !prompt.used) {
      this.storage.setUsed(id, true);
    }

    await this.postState();
    vscode.window.setStatusBarMessage('$(clippy) Prompt copied to clipboard', 2000);
  }

  private getHtml(webview: vscode.Webview): string {
    const nonce = createNonce();
    const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, MEDIA_FOLDER, 'main.css'));
    const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, MEDIA_FOLDER, 'main.js'));
    const csp = [
      "default-src 'none'",
      `style-src ${webview.cspSource}`,
      `script-src 'nonce-${nonce}'`,
      `font-src ${webview.cspSource}`
    ].join('; ');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="${csp}" />
  <link rel="stylesheet" href="${styleUri}" />
  <title>PromptDeck</title>
</head>
<body>
  <header class="toolbar">
    <div class="folder-bar" id="folderBar" role="tablist" aria-label="Folders"></div>
    <button class="toolbar-button" id="addFolderButton" type="button" title="New folder" aria-label="New folder">+</button>
  </header>
  <main class="list" id="list" aria-live="polite"></main>
  <footer class="composer">
    <textarea id="composer" rows="3" placeholder="New prompt, Ctrl+Enter to add" aria-label="New prompt"></textarea>
    <button class="toolbar-button primary" id="addButton" type="button" title="Add prompt">Add</button>
  </footer>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }
}

function createNonce(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let nonce = '';
  for (let index = 0; index < 32; index += 1) {
    nonce += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
  }
  return nonce;
}
