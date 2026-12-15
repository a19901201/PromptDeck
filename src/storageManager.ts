import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import * as vscode from 'vscode';
import { currentStrings, format } from './i18n';

/**
 * 資料夾。`order` 決定在側邊欄的排列順序，值越小越前面。
 */
export interface PromptFolder {
  id: string;
  name: string;
  order: number;
}

/**
 * 提示詞卡片。`order` 只在同資料夾、同「已使用」狀態的群組內比較；
 * 已使用的卡片一律沉到資料夾底部。
 */
export interface Prompt {
  id: string;
  folderId: string;
  text: string;
  used: boolean;
  order: number;
  createdAt: number;
}

/** 不可刪除的預設資料夾。 */
export const DEFAULT_FOLDER_ID = 'general';
export const DEFAULT_FOLDER_NAME = 'General';

/** 舊版存在 `globalState` 的鍵，只用於一次性搬遷。 */
const LEGACY_FOLDERS_KEY = 'promptdeck.folders';
const LEGACY_PROMPTS_KEY = 'promptdeck.prompts';
const MIGRATED_KEY = 'promptdeck.fileStorageMigrated';

const STORAGE_FILE_NAME = 'prompts.json';
const STORAGE_VERSION = 1;

interface StorageFile {
  version: number;
  folders: PromptFolder[];
  prompts: Prompt[];
}

/** 目前生效的儲存位置。 */
export interface StorageInfo {
  /** 實際讀寫的檔案路徑。 */
  filePath: string;
  /** 是否由使用者自訂。 */
  isCustom: boolean;
}

function expandHome(value: string): string {
  if (!value.startsWith('~')) {
    return value;
  }
  const rest = value.slice(1).replace(/^[\\/]+/, '');
  return rest ? path.join(os.homedir(), rest) : os.homedir();
}

function isMissingFile(error: unknown): boolean {
  return (error as NodeJS.ErrnoException | undefined)?.code === 'ENOENT';
}

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function isPromptFolder(value: unknown): value is PromptFolder {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<PromptFolder>;
  return typeof candidate.id === 'string' && typeof candidate.name === 'string' && typeof candidate.order === 'number';
}

/**
 * 提示詞與資料夾的唯一真實來源。資料寫在單一 JSON 檔案，
 * 預設位置由 VS Code 依平台決定（`globalStorageUri`），
 * 也可透過 `promptdeck.storagePath` 指定自訂資料夾或檔案。
 *
 * 內部維持記憶體快取，讀寫都以同步方式完成，避免非同步競態。
 */
export class StorageManager {
  private folders: PromptFolder[] = [];
  private prompts: Prompt[] = [];
  private info: StorageInfo;
  private writeErrorShown = false;

  constructor(private readonly context: vscode.ExtensionContext) {
    this.info = this.resolveInfo();
    this.load();
  }

  /** 依設定解析實際檔案路徑；空白表示使用平台預設位置。 */
  private resolveInfo(): StorageInfo {
    const configured = vscode.workspace.getConfiguration('promptdeck').get<string>('storagePath', '');
    const custom = expandHome((configured ?? '').trim());
    if (!custom) {
      return {
        filePath: path.join(this.context.globalStorageUri.fsPath, STORAGE_FILE_NAME),
        isCustom: false
      };
    }
    const target = /\.json$/i.test(custom) ? custom : path.join(custom, STORAGE_FILE_NAME);
    return { filePath: path.resolve(target), isCustom: true };
  }

  private load(): void {
    this.folders = [];
    this.prompts = [];
    let raw: string | undefined;

    try {
      raw = fs.readFileSync(this.info.filePath, 'utf8');
    } catch (error) {
      if (!isMissingFile(error)) {
        this.report(format(currentStrings().native.storageLoadError, { path: this.info.filePath }), 'error');
        return;
      }
    }

    if (raw !== undefined) {
      const parsed = this.parse(raw);
      if (!parsed) {
        this.backupBrokenFile();
        this.normalize();
        this.persist();
        return;
      }
      this.folders = parsed.folders;
      this.prompts = parsed.prompts;
    } else if (!this.info.isCustom && !this.context.globalState.get<boolean>(MIGRATED_KEY, false)) {
      this.migrateFromState();
      return;
    }

    if (this.normalize()) {
      this.persist();
    }
  }

  private parse(raw: string): StorageFile | undefined {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return undefined;
    }
    if (typeof parsed !== 'object' || parsed === null) {
      return undefined;
    }
    const candidate = parsed as Partial<StorageFile>;
    return {
      version: typeof candidate.version === 'number' ? candidate.version : STORAGE_VERSION,
      folders: Array.isArray(candidate.folders) ? candidate.folders.filter(isPromptFolder) : [],
      prompts: Array.isArray(candidate.prompts) ? candidate.prompts.filter(isPrompt) : []
    };
  }

  /** 檔案毀損時先備份再重建，避免直接覆蓋掉使用者資料。 */
  private backupBrokenFile(): void {
    const backupPath = `${this.info.filePath}.${Date.now()}.bak`;
    try {
      fs.copyFileSync(this.info.filePath, backupPath);
      this.report(format(currentStrings().native.storageBackupNotice, { path: backupPath }), 'warning');
    } catch {
      // 備份失敗時仍要讓擴充功能可繼續使用。
    }
    this.report(format(currentStrings().native.storageLoadError, { path: this.info.filePath }), 'error');
  }

  /** 把舊版 `globalState` 資料搬進檔案，只做一次。 */
  private migrateFromState(): void {
    const rawFolders = this.context.globalState.get<unknown>(LEGACY_FOLDERS_KEY, []);
    const rawPrompts = this.context.globalState.get<unknown>(LEGACY_PROMPTS_KEY, []);
    this.folders = Array.isArray(rawFolders) ? rawFolders.filter(isPromptFolder) : [];
    this.prompts = Array.isArray(rawPrompts) ? rawPrompts.filter(isPrompt) : [];
    this.normalize();
    this.persist();
    void this.context.globalState.update(MIGRATED_KEY, true);
  }

  /**
   * 保證預設資料夾存在，並把指向不存在資料夾的提示詞搬回預設資料夾。
   * 回傳是否有變更。
   */
  private normalize(): boolean {
    let dirty = false;

    if (!this.folders.some((folder) => folder.id === DEFAULT_FOLDER_ID)) {
      this.folders.push({ id: DEFAULT_FOLDER_ID, name: DEFAULT_FOLDER_NAME, order: -1 });
      dirty = true;
    }

    const folderIds = new Set(this.folders.map((folder) => folder.id));
    this.prompts = this.prompts.map((prompt) => {
      if (folderIds.has(prompt.folderId)) {
        return prompt;
      }
      dirty = true;
      return { ...prompt, folderId: DEFAULT_FOLDER_ID };
    });

    return dirty;
  }

  private persist(): void {
    const payload: StorageFile = {
      version: STORAGE_VERSION,
      folders: this.folders,
      prompts: this.prompts
    };
    const tempPath = `${this.info.filePath}.tmp`;
    try {
      fs.mkdirSync(path.dirname(this.info.filePath), { recursive: true });
      fs.writeFileSync(tempPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
      fs.renameSync(tempPath, this.info.filePath);
      this.writeErrorShown = false;
    } catch {
      if (!this.writeErrorShown) {
        this.writeErrorShown = true;
        this.report(format(currentStrings().native.storageWriteError, { path: this.info.filePath }), 'error');
      }
    }
  }

  private report(message: string, kind: 'warning' | 'error'): void {
    if (kind === 'error') {
      void vscode.window.showErrorMessage(message);
      return;
    }
    void vscode.window.showWarningMessage(message);
  }

  /** 目前實際使用的儲存位置。 */
  getInfo(): StorageInfo {
    return { ...this.info };
  }

  /**
   * 確保儲存資料夾與檔案存在，並回傳實際檔案路徑。
   * 「開啟儲存位置」前先呼叫，避免資料夾還沒建立時開啟動作直接失敗。
   */
  ensureFile(): string {
    try {
      fs.mkdirSync(path.dirname(this.info.filePath), { recursive: true });
    } catch {
      // 無法建立資料夾時仍回傳路徑，由呼叫端顯示失敗訊息。
      return this.info.filePath;
    }
    if (!fs.existsSync(this.info.filePath)) {
      this.persist();
    }
    return this.info.filePath;
  }

  /** 設定中的儲存路徑變更後重新載入。 */
  reload(): void {
    this.info = this.resolveInfo();
    this.writeErrorShown = false;
    this.load();
  }

  getFolders(): PromptFolder[] {
    return [...this.folders].sort((a, b) => a.order - b.order).map((folder) => ({ ...folder }));
  }

  getPrompts(): Prompt[] {
    return [...this.prompts]
      .sort((a, b) => {
        if (a.used !== b.used) {
          return a.used ? 1 : -1;
        }
        return a.order - b.order;
      })
      .map((prompt) => ({ ...prompt }));
  }

  getPrompt(id: string): Prompt | undefined {
    const prompt = this.prompts.find((item) => item.id === id);
    return prompt ? { ...prompt } : undefined;
  }

  addFolder(name: string): PromptFolder | undefined {
    const trimmed = name.trim();
    if (!trimmed) {
      return undefined;
    }
    if (this.folders.some((folder) => folder.name.toLowerCase() === trimmed.toLowerCase())) {
      return undefined;
    }
    const folder: PromptFolder = {
      id: createId(),
      name: trimmed,
      order: this.folders.length
    };
    this.folders.push(folder);
    this.persist();
    return { ...folder };
  }

  renameFolder(id: string, name: string): boolean {
    const trimmed = name.trim();
    if (!trimmed) {
      return false;
    }
    const folder = this.folders.find((item) => item.id === id);
    if (!folder) {
      return false;
    }
    if (this.folders.some((item) => item.id !== id && item.name.toLowerCase() === trimmed.toLowerCase())) {
      return false;
    }
    folder.name = trimmed;
    this.persist();
    return true;
  }

  /** 刪除資料夾，其內提示詞一併移除；預設資料夾不可刪除。 */
  deleteFolder(id: string): boolean {
    if (id === DEFAULT_FOLDER_ID) {
      return false;
    }
    const index = this.folders.findIndex((item) => item.id === id);
    if (index < 0) {
      return false;
    }
    this.folders.splice(index, 1);
    this.prompts = this.prompts.filter((prompt) => prompt.folderId !== id);
    this.persist();
    return true;
  }

  addPrompt(text: string, folderId?: string): Prompt | undefined {
    const trimmed = text.replace(/\r\n/g, '\n').trim();
    if (!trimmed) {
      return undefined;
    }
    const targetFolder =
      folderId && this.folders.some((folder) => folder.id === folderId) ? folderId : DEFAULT_FOLDER_ID;
    const order = this.prompts.filter((prompt) => prompt.folderId === targetFolder && !prompt.used).length;
    const prompt: Prompt = {
      id: createId(),
      folderId: targetFolder,
      text: trimmed,
      used: false,
      order,
      createdAt: Date.now()
    };
    this.prompts.push(prompt);
    this.persist();
    return { ...prompt };
  }

  /** 更新提示詞文字；允許清空為空字串，僅找不到對應 id 時失敗。 */
  updatePrompt(id: string, text: string): boolean {
    const normalized = text.replace(/\r\n/g, '\n').trim();
    const prompt = this.prompts.find((item) => item.id === id);
    if (!prompt) {
      return false;
    }
    prompt.text = normalized;
    this.persist();
    return true;
  }

  deletePrompt(id: string): boolean {
    const index = this.prompts.findIndex((item) => item.id === id);
    if (index < 0) {
      return false;
    }
    this.prompts.splice(index, 1);
    this.persist();
    return true;
  }

  setUsed(id: string, used: boolean): boolean {
    const prompt = this.prompts.find((item) => item.id === id);
    if (!prompt || prompt.used === used) {
      return false;
    }
    prompt.used = used;
    prompt.order = this.prompts.filter(
      (item) => item.folderId === prompt.folderId && item.used === used && item.id !== prompt.id
    ).length;
    this.persist();
    return true;
  }

  toggleUsed(id: string): boolean {
    const prompt = this.prompts.find((item) => item.id === id);
    if (!prompt) {
      return false;
    }
    return this.setUsed(id, !prompt.used);
  }

  /**
   * 拖曳排序：把提示詞移到指定資料夾的指定位置。
   * `index` 是在同一「已使用狀態」群組內的位置（不含被拖曳的卡片本身）。
   */
  movePrompt(id: string, folderId: string, index: number): boolean {
    const prompt = this.prompts.find((item) => item.id === id);
    if (!prompt || !this.folders.some((folder) => folder.id === folderId)) {
      return false;
    }

    const bucket = this.prompts
      .filter((item) => item.folderId === folderId && item.used === prompt.used && item.id !== id)
      .sort((a, b) => a.order - b.order);

    const target = Math.max(0, Math.min(Math.trunc(index), bucket.length));
    prompt.folderId = folderId;
    bucket.splice(target, 0, prompt);
    bucket.forEach((item, position) => {
      item.order = position;
    });
    this.persist();
    return true;
  }
}
function isPrompt(value: unknown): value is Prompt {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<Prompt>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.folderId === 'string' &&
    typeof candidate.text === 'string' &&
    typeof candidate.used === 'boolean' &&
    typeof candidate.order === 'number' &&
    typeof candidate.createdAt === 'number'
  );
}