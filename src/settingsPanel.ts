import * as fs from 'node:fs';
import * as path from 'node:path';
import * as vscode from 'vscode';
import { currentStrings } from './i18n';
import { StorageManager } from './storageManager';

const MEDIA_FOLDER = 'media';
const PANEL_VIEW_TYPE = 'promptdeck.settings';
const LANGUAGE_VALUES = ['auto', 'en', 'zh-TW', 'zh-CN', 'ja'];

/**
 * 只有桌面版且檔案在本機時，才有系統檔案總管可以顯示儲存檔。
 * 瀏覽器版編輯器（code-server 等）與遠端（SSH／WSL／Container）都只能把檔案開在編輯器分頁。
 */
function canRevealInOs(): boolean {
  return vscode.env.uiKind === vscode.UIKind.Desktop && !vscode.env.remoteName;
}

/**
 * 在編輯器分頁開啟儲存檔。
 * 瀏覽器版編輯器（code-server 等）與遠端環境沒有本機檔案總管可用，
 * 改由編輯器顯示檔案內容；檔案位於目前工作區時順便讓 Explorer 選取它。
 */
async function openFileInEditor(uri: vscode.Uri): Promise<boolean> {
  if (vscode.workspace.getWorkspaceFolder(uri)) {
    try {
      await vscode.commands.executeCommand('revealInExplorer', uri);
    } catch {
      // 無法在 Explorer 選取時不影響後續開檔。
    }
  }
  try {
    await vscode.commands.executeCommand('vscode.open', uri);
    return true;
  } catch {
    return false;
  }
}

function normalizeFontSize(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(parsed)) {
    return 13;
  }
  return Math.min(24, Math.max(11, Math.round(parsed)));
}

function createNonce(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let nonce = '';
  for (let index = 0; index < 32; index += 1) {
    nonce += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
  }
  return nonce;
}

/**
 * 設定頁：介面語言、卡片文字大小、儲存位置。
 * 語言與路徑都寫回使用者設定（`promptdeck.*`），因此重開視窗仍會保留。
 */
export class SettingsPanel {
  private static current: SettingsPanel | undefined;

  private readonly disposables: vscode.Disposable[] = [];
  private status = '';

  public static show(
    extensionUri: vscode.Uri,
    storage: StorageManager,
    onPreviewFontSize?: (fontSize: number) => void
  ): void {
    if (SettingsPanel.current) {
      SettingsPanel.current.panel.reveal(vscode.ViewColumn.Active);
      SettingsPanel.current.render();
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      PANEL_VIEW_TYPE,
      currentStrings().native.settingsTitle,
      vscode.ViewColumn.Active,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [vscode.Uri.joinPath(extensionUri, MEDIA_FOLDER)]
      }
    );
    SettingsPanel.current = new SettingsPanel(panel, extensionUri, storage, onPreviewFontSize);
  }

  private constructor(
    private readonly panel: vscode.WebviewPanel,
    private readonly extensionUri: vscode.Uri,
    private readonly storage: StorageManager,
    private readonly onPreviewFontSize?: (fontSize: number) => void
  ) {
    this.render();
    this.panel.webview.onDidReceiveMessage(
      (message: unknown) => {
        void this.handle(message);
      },
      null,
      this.disposables
    );
    this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
  }

  private dispose(): void {
    SettingsPanel.current = undefined;
    while (this.disposables.length > 0) {
      this.disposables.pop()?.dispose();
    }
  }

  private render(): void {
    this.panel.title = currentStrings().native.settingsTitle;
    this.panel.webview.html = this.getHtml();
  }

  private async postValues(): Promise<void> {
    const config = vscode.workspace.getConfiguration('promptdeck');
    const strings = currentStrings().native;
    const info = this.storage.getInfo();
    await this.panel.webview.postMessage({
      type: 'values',
      values: {
        language: config.get<string>('language', 'auto'),
        fontSize: normalizeFontSize(config.get<number>('fontSize', 13)),
        storagePath: config.get<string>('storagePath', ''),
        filePath: info.filePath,
        isCustom: info.isCustom,
        sourceLabel: info.isCustom ? strings.sourceCustom : strings.sourceDefault,
        status: this.status
      }
    });
    this.status = '';
  }

  private async handle(raw: unknown): Promise<void> {
    if (typeof raw !== 'object' || raw === null || typeof (raw as { type?: unknown }).type !== 'string') {
      return;
    }
    const message = raw as { type: string; value?: unknown };
    const config = vscode.workspace.getConfiguration('promptdeck');
    const strings = currentStrings().native;

    switch (message.type) {
      case 'ready':
        await this.postValues();
        return;
      case 'updateLanguage': {
        const value = typeof message.value === 'string' ? message.value : '';
        if (!LANGUAGE_VALUES.includes(value)) {
          return;
        }
        await config.update('language', value, vscode.ConfigurationTarget.Global);
        this.render();
        return;
      }
      case 'previewFontSize': {
        // 即時預覽只送到前端暫存，不寫入設定檔，也不回寫輸入框。
        if (this.onPreviewFontSize) {
          this.onPreviewFontSize(normalizeFontSize(message.value));
        }
        return;
      }
      case 'updateFontSize': {
        const value = normalizeFontSize(message.value);
        if (config.get<number>('fontSize', 13) !== value) {
          await config.update('fontSize', value, vscode.ConfigurationTarget.Global);
        }
        this.status = strings.saved;
        await this.postValues();
        return;
      }
      case 'applyStoragePath': {
        const value = typeof message.value === 'string' ? message.value.trim() : '';
        await config.update('storagePath', value, vscode.ConfigurationTarget.Global);
        this.storage.reload();
        this.status = strings.saved;
        this.render();
        return;
      }
      case 'resetStoragePath': {
        await config.update('storagePath', '', vscode.ConfigurationTarget.Global);
        this.storage.reload();
        this.status = strings.saved;
        this.render();
        return;
      }
      case 'browse': {
        // 預設從目前儲存檔所在資料夾開始瀏覽，避免每次都要從頭找路徑。
        const currentFolder = path.dirname(this.storage.getInfo().filePath);
        const picked = await vscode.window.showOpenDialog({
          canSelectFolders: true,
          canSelectFiles: false,
          canSelectMany: false,
          openLabel: strings.chooseFolder,
          title: strings.browseTitle,
          defaultUri: fs.existsSync(currentFolder) ? vscode.Uri.file(currentFolder) : undefined
        });
        if (!picked || picked.length === 0) {
          return;
        }
        await config.update('storagePath', picked[0].fsPath, vscode.ConfigurationTarget.Global);
        this.storage.reload();
        this.status = strings.saved;
        this.render();
        return;
      }
      case 'reveal': {
        const fileUri = vscode.Uri.file(this.storage.ensureFile());
        // 沒有本機檔案總管的環境直接在編輯器分頁開啟儲存檔，用看程式碼的方式檢視實際檔案。
        if (!canRevealInOs()) {
          if (!(await openFileInEditor(fileUri))) {
            void vscode.window.showErrorMessage(strings.revealFileFailed);
          }
          return;
        }
        try {
          await vscode.commands.executeCommand('revealFileInOS', fileUri);
        } catch {
          // 遠端或非 Electron 編輯器沒有原生顯示指令時，退回編輯器開檔。
          if (!(await openFileInEditor(fileUri))) {
            void vscode.window.showErrorMessage(strings.revealLocationFailed);
          }
        }
        return;
      }
      default:
        return;
    }
  }

  private getHtml(): string {
    const strings = currentStrings().native;
    // 按鈕文字依環境切換：能顯示檔案位置時講「位置」，否則只能講「檔案」。
    const revealInOs = canRevealInOs();
    const revealLabel = revealInOs ? strings.revealLocation : strings.revealFile;
    const revealHint = revealInOs ? strings.revealLocationHint : strings.revealFileHint;
    const nonce = createNonce();
    const webview = this.panel.webview;
    const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, MEDIA_FOLDER, 'settings.css'));
    const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, MEDIA_FOLDER, 'settings.js'));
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
  <title>${strings.settingsTitle}</title>
</head>
<body>
  <header class="page-head">
    <span class="brand-mark">${svgIcon(SLIDERS_ICON, 20)}</span>
    <div>
      <h1>${strings.settingsTitle}</h1>
      <p class="intro">${strings.settingsIntro}</p>
    </div>
  </header>

  <section class="card">
    <div class="card-head">
      <span class="card-icon">${svgIcon(GLOBE_ICON, 15)}</span>
      <h2>${strings.languageSection}</h2>
    </div>
    <div class="row">
      <label for="language">${strings.languageLabel}</label>
      <div class="control">
        <select id="language">
          <option value="auto">${strings.languageAuto}</option>
          <option value="en">English</option>
          <option value="zh-TW">繁體中文</option>
          <option value="zh-CN">简体中文</option>
          <option value="ja">日本語</option>
        </select>
      </div>
    </div>
  </section>

  <section class="card">
    <div class="card-head">
      <span class="card-icon">${svgIcon(SUN_ICON, 15)}</span>
      <h2>${strings.appearanceSection}</h2>
    </div>
    <div class="row">
      <label for="fontSize">${strings.fontSizeLabel}</label>
      <div class="control">
        <input id="fontSize" type="number" min="11" max="24" step="1" />
      </div>
    </div>
    <p class="hint">${strings.fontSizeHint}</p>
  </section>

  <section class="card">
    <div class="card-head">
      <span class="card-icon">${svgIcon(FOLDER_ICON, 15)}</span>
      <h2>${strings.storageSection}</h2>
    </div>
    <p class="hint">${strings.storageHint}</p>
    <div class="current">
      <span class="current-label">${strings.currentPathLabel}</span>
      <span id="pathSource" class="badge"></span>
      <code id="currentPath"></code>
    </div>
    <div class="field">
      <label for="storagePath">${strings.customPathLabel}</label>
      <div class="path-input">
        <input id="storagePath" type="text" spellcheck="false" autocomplete="off" placeholder="${strings.customPathPlaceholder}" />
        <button id="browse" class="ghost" type="button">${svgIcon(FOLDER_ICON, 14)}<span>${strings.browse}</span></button>
      </div>
    </div>
    <div class="buttons">
      <button id="apply" class="primary" type="button">${svgIcon(CHECK_ICON, 14)}<span>${strings.apply}</span></button>
      <button id="reset" type="button">${strings.reset}</button>
      <button id="reveal" type="button" title="${revealHint}">${svgIcon(revealInOs ? EXTERNAL_ICON : FILE_ICON, 14)}<span>${revealLabel}</span></button>
      <span id="status" class="status" role="status" aria-live="polite"></span>
    </div>
  </section>

  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }
}

/** 與側邊欄一致的內嵌 SVG 圖示，不依賴外部字型或 CDN。 */
function svgIcon(paths: readonly string[], size: number): string {
  const body = paths.map((d) => `<path d="${d}" />`).join('');
  return `<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

const SLIDERS_ICON = [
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

const GLOBE_ICON = [
  'M8 2a6 6 0 1 0 0 12A6 6 0 1 0 8 2',
  'M2 8h12',
  'M8 2c1.8 1.6 2.8 3.6 2.8 6s-1 4.4-2.8 6',
  'M8 2C6.2 3.6 5.2 5.6 5.2 8s1 4.4 2.8 6'
];

const SUN_ICON = [
  'M8 5a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
  'M8 1.5v1.6',
  'M8 12.9v1.6',
  'M1.5 8h1.6',
  'M12.9 8h1.6',
  'M3.4 3.4l1.1 1.1',
  'M11.5 11.5l1.1 1.1',
  'M12.6 3.4l-1.1 1.1',
  'M4.5 11.5l-1.1 1.1'
];

const FOLDER_ICON = [
  'M1.5 5.5a1.5 1.5 0 0 1 1.5-1.5h2.7l1.6 2h5.7a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H3a1.5 1.5 0 0 1-1.5-1.5z'
];

const CHECK_ICON = ['M3 8.4 6.3 11.7 13 5'];

const EXTERNAL_ICON = [
  'M6.5 3.5h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3',
  'M9 2.5h4.5V7',
  'M13.2 2.8 8 8'
];

const FILE_ICON = [
  'M4 1.5h4.6l3.9 3.9v9.1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2.5a1 1 0 0 1 1-1',
  'M8.4 1.7v4h3.9'
];

