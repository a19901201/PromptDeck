import * as vscode from 'vscode';
import { currentLanguage, currentStrings, format, WebviewStrings } from './i18n';
import { DEFAULT_FOLDER_ID, Prompt, PromptFolder, StorageManager } from './storageManager';

const MEDIA_FOLDER = 'media';

/** 送到 Webview 的完整狀態。 */
interface WebviewState {
  folders: PromptFolder[];
  prompts: Prompt[];
  fontSize: number;
  language: string;
  strings: WebviewStrings;
}

/** Webview 送進擴充功能的訊息。 */
type IncomingMessage =
  | { type: 'ready' }
  | { type: 'openSettings' }
  | { type: 'addPrompt'; text?: string; folderId?: string }
  | { type: 'updatePrompt'; id?: string; text?: string }
  | { type: 'deletePrompt'; id?: string }
  | { type: 'toggleUsed'; id?: string }
  | { type: 'copyPrompt'; id?: string }
  | { type: 'movePrompt'; id?: string; folderId?: string; index?: number }
  | { type: 'addFolder'; name?: string }
  | { type: 'renameFolder'; id?: string; name?: string }
  | { type: 'deleteFolder'; id?: string };

function readConfig(): { fontSize: number } {
  const config = vscode.workspace.getConfiguration('promptdeck');
  return {
    fontSize: config.get<number>('fontSize', 13)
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

  /** 語系變更後重建 HTML：靜態文字（placeholder、tooltip）寫在 HTML 內。 */
  reloadHtml(): void {
    if (!this.view) {
      return;
    }
    this.view.webview.html = this.getHtml(this.view.webview);
  }

  private async postState(): Promise<void> {
    if (!this.view) {
      return;
    }
    const { fontSize } = readConfig();
    const state: WebviewState = {
      folders: this.storage.getFolders(),
      prompts: this.storage.getPrompts(),
      fontSize,
      language: currentLanguage(),
      strings: currentStrings().webview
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
      case 'openSettings':
        await vscode.commands.executeCommand('promptdeck.openSettings');
        return;
      case 'addPrompt': {
        if (typeof message.text !== 'string') {
          return;
        }
        if (!this.storage.addPrompt(message.text, message.folderId)) {
          void vscode.window.showWarningMessage(currentStrings().native.promptEmpty);
          return;
        }
        break;
      }
      case 'updatePrompt': {
        if (typeof message.id !== 'string' || typeof message.text !== 'string') {
          return;
        }
        if (!this.storage.updatePrompt(message.id, message.text)) {
          void vscode.window.showWarningMessage(currentStrings().native.promptTextEmpty);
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
          void vscode.window.showWarningMessage(currentStrings().native.folderNameInvalid);
          return;
        }
        break;
      }
      case 'renameFolder': {
        if (typeof message.id !== 'string' || typeof message.name !== 'string') {
          return;
        }
        if (!this.storage.renameFolder(message.id, message.name)) {
          void vscode.window.showWarningMessage(currentStrings().native.folderNameInvalid);
          return;
        }
        break;
      }
      case 'deleteFolder': {
        if (typeof message.id !== 'string') {
          return;
        }
        const all = currentStrings();
        const strings = all.native;
        const deleteLabel = all.webview.delete;
        if (message.id === DEFAULT_FOLDER_ID) {
          void vscode.window.showWarningMessage(strings.generalCannotDelete);
          return;
        }
        const target = this.storage.getFolders().find((folder) => folder.id === message.id);
        if (!target) {
          return;
        }
        const count = this.storage.getPrompts().filter((prompt) => prompt.folderId === message.id).length;
        const answer = await vscode.window.showWarningMessage(
          format(strings.deleteFolderConfirm, { name: target.name, count }),
          { modal: true },
          deleteLabel
        );
        if (answer !== deleteLabel) {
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
    vscode.window.setStatusBarMessage(`$(clippy) ${currentStrings().native.copied}`, 2000);
  }

  private getHtml(webview: vscode.Webview): string {
    const nonce = createNonce();
    const strings = currentStrings().webview;
    const language = currentLanguage();
    const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, MEDIA_FOLDER, 'main.css'));
    const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, MEDIA_FOLDER, 'main.js'));
    const csp = [
      "default-src 'none'",
      `style-src ${webview.cspSource}`,
      `script-src 'nonce-${nonce}'`,
      `font-src ${webview.cspSource}`
    ].join('; ');

    return `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="${csp}" />
  <link rel="stylesheet" href="${styleUri}" />
  <title>PromptDeck</title>
</head>
<body>
  <header class="toolbar">
    <div class="folder-bar" id="folderBar" role="tablist" aria-label="${strings.foldersLabel}"></div>
    <button class="toolbar-button" id="settingsButton" type="button" title="${strings.settingsTitle}" aria-label="${strings.settingsTitle}">${svgIcon(SETTINGS_ICON, 16)}</button>
    <button class="toolbar-button" id="addFolderButton" type="button" title="${strings.newFolderTitle}" aria-label="${strings.newFolderTitle}">${svgIcon(FOLDER_PLUS_ICON, 16)}</button>
  </header>
  <main class="list" id="list" aria-live="polite"></main>
  <footer class="composer">
    <div class="composer-row">
      <textarea id="composer" rows="3" placeholder="${strings.composerPlaceholder}" aria-label="${strings.composerPlaceholder}"></textarea>
      <button class="composer-send" id="addButton" type="button" title="${strings.addPromptTitle}" aria-label="${strings.addPromptTitle}">${svgIcon(SEND_ICON, 16)}</button>
    </div>
    <p class="composer-hint">${strings.composerHint}</p>
  </footer>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }
}

/** 以主題色的內嵌 SVG 圖示，避免外部字型或 CDN 依賴。 */
function svgIcon(paths: readonly string[], size: number, viewBox = '0 0 16 16', strokeWidth = 1.5): string {
  const body = paths.map((d) => `<path d="${d}" />`).join('');
  return `<svg viewBox="${viewBox}" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

const SETTINGS_ICON = [
  'M1.5 3.5h4.9',
  'M9.1 3.5h5.4',
  'M7.5 1.9a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 1 0 0-3.2',
  'M1.5 8h1.4',
  'M5.6 8h8.9',
  'M4 6.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 1 0 0-3.2',
  'M1.5 12.5h7.4',
  'M11.6 12.5h2.9',
  'M10 10.9a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 1 0 0-3.2'
];

const FOLDER_PLUS_ICON = [
  'M1.5 5.5a1.5 1.5 0 0 1 1.5-1.5h2.7l1.6 2h5.7a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H3a1.5 1.5 0 0 1-1.5-1.5z',
  'M8 8.5v3',
  'M6.5 10h3'
];

const SEND_ICON = ['M8 13V3.5', 'M4.2 7.3 8 3.5l3.8 3.8'];

function createNonce(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let nonce = '';
  for (let index = 0; index < 32; index += 1) {
    nonce += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
  }
  return nonce;
}
