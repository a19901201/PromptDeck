import * as vscode from 'vscode';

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

const FOLDERS_KEY = 'promptdeck.folders';
const PROMPTS_KEY = 'promptdeck.prompts';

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
 * 提示詞與資料夾的唯一真實來源。資料寫在 `globalState`（全域儲存），
 * 因此切換專案、開啟遠端資料夾都看到同一份清單。
 *
 * 內部維持記憶體快取，避免 `Memento.update` 為非同步造成讀回競態。
 */
export class StorageManager {
  private folders: PromptFolder[];
  private prompts: Prompt[];

  constructor(private readonly state: vscode.Memento) {
    const rawFolders = state.get<unknown>(FOLDERS_KEY, []);
    const rawPrompts = state.get<unknown>(PROMPTS_KEY, []);
    this.folders = Array.isArray(rawFolders) ? rawFolders.filter(isPromptFolder) : [];
    this.prompts = Array.isArray(rawPrompts) ? rawPrompts.filter(isPrompt) : [];
    this.migrate();
  }

  /** 保證預設資料夾存在，並把指向不存在資料夾的提示詞搬回預設資料夾。 */
  private migrate(): void {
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

    if (dirty) {
      this.persist();
    }
  }

  private persist(): void {
    void this.state.update(FOLDERS_KEY, this.folders);
    void this.state.update(PROMPTS_KEY, this.prompts);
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

  updatePrompt(id: string, text: string): boolean {
    const trimmed = text.replace(/\r\n/g, '\n').trim();
    const prompt = this.prompts.find((item) => item.id === id);
    if (!prompt || !trimmed) {
      return false;
    }
    prompt.text = trimmed;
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