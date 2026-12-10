import * as vscode from 'vscode';

/** 介面實際支援的語系。 */
export type Language = 'en' | 'zh-TW' | 'zh-CN' | 'ja';

/** 使用者偏好：可跟隨編輯器語系，或指定其中一種語系。 */
export type LanguagePreference = 'auto' | Language;

/** 送到 Webview 前端、由 `media/main.js` 使用的文字。 */
export interface WebviewStrings {
  empty: string;
  editHint: string;
  copy: string;
  copyTitle: string;
  used: string;
  markUsedTitle: string;
  markUnusedTitle: string;
  delete: string;
  confirm: string;
  deletePromptTitle: string;
  confirmDeleteTitle: string;
  deleteFolderTitle: string;
  deleteFolderAria: string;
  folderMenuTitle: string;
  folderMenuAria: string;
  renameFolderTitle: string;
  editTitle: string;
  folderNamePlaceholder: string;
  newFolderLabel: string;
  foldersLabel: string;
  newFolderTitle: string;
  addPromptTitle: string;
  composerPlaceholder: string;
  composerHint: string;
  add: string;
}

/** 擴充功能本體（原生訊息、設定頁）使用的文字。 */
export interface NativeStrings {
  promptEmpty: string;
  promptTextEmpty: string;
  folderNameInvalid: string;
  generalCannotDelete: string;
  deleteFolderConfirm: string;
  copied: string;
  storageWriteError: string;
  storageLoadError: string;
  storageBackupNotice: string;
  settingsTitle: string;
  settingsIntro: string;
  languageSection: string;
  languageLabel: string;
  languageAuto: string;
  appearanceSection: string;
  fontSizeLabel: string;
  fontSizeHint: string;
  storageSection: string;
  storageHint: string;
  currentPathLabel: string;
  sourceDefault: string;
  sourceCustom: string;
  customPathLabel: string;
  customPathPlaceholder: string;
  apply: string;
  reset: string;
  browse: string;
  revealLocation: string;
  revealLocationHint: string;
  revealFile: string;
  revealFileHint: string;
  saved: string;
  revealLocationFailed: string;
  revealFileFailed: string;
  browseTitle: string;
  chooseFolder: string;
}

export interface PromptStrings {
  webview: WebviewStrings;
  native: NativeStrings;
}

const EN: PromptStrings = {
  webview: {
    empty: 'No prompts yet. Type one below, then press Ctrl+Enter.',
    editHint: 'Double-click to edit',
    copy: 'Copy',
    copyTitle: 'Copy to clipboard',
    used: 'Used',
    markUsedTitle: 'Mark as used',
    markUnusedTitle: 'Mark as not used',
    delete: 'Delete',
    confirm: 'Confirm',
    deletePromptTitle: 'Delete prompt',
    confirmDeleteTitle: 'Click again to delete',
    deleteFolderTitle: 'Delete folder',
    deleteFolderAria: 'Delete folder {name}',
    folderMenuTitle: 'Folder actions',
    folderMenuAria: 'Folder actions for {name}',
    renameFolderTitle: 'Rename folder',
    editTitle: 'Edit prompt',
    folderNamePlaceholder: 'Folder name',
    newFolderLabel: 'New folder name',
    foldersLabel: 'Folders',
    newFolderTitle: 'New folder',
    addPromptTitle: 'Add prompt',
    composerPlaceholder: 'New prompt, Ctrl+Enter to add',
    composerHint: 'Ctrl+Enter to add · double-click a card to edit',
    add: 'Add'
  },
  native: {
    promptEmpty: 'Prompt is empty, nothing was added.',
    promptTextEmpty: 'Prompt text cannot be empty.',
    folderNameInvalid: 'Folder name is empty or already in use.',
    generalCannotDelete: 'The General folder cannot be deleted.',
    deleteFolderConfirm: 'Delete folder "{name}" and its {count} prompt(s)?',
    copied: 'Prompt copied to clipboard',
    storageWriteError: 'PromptDeck could not write the storage file: {path}',
    storageLoadError: 'PromptDeck could not read the storage file: {path}',
    storageBackupNotice: 'The damaged storage file was backed up to {path}',
    settingsTitle: 'PromptDeck Settings',
    settingsIntro: 'Language, text size, and where PromptDeck keeps your prompts.',
    languageSection: 'Language',
    languageLabel: 'Interface language',
    languageAuto: 'Follow editor language',
    appearanceSection: 'Appearance',
    fontSizeLabel: 'Card text size (px)',
    fontSizeHint: 'Range 11–24. Applies immediately.',
    storageSection: 'Storage',
    storageHint: 'Prompts are stored in a single JSON file. Leave the custom path empty to use the default location for your platform.',
    currentPathLabel: 'Current file',
    sourceDefault: 'Default location',
    sourceCustom: 'Custom location',
    customPathLabel: 'Custom folder or file path',
    customPathPlaceholder: 'Empty means the default location',
    apply: 'Apply',
    reset: 'Use default',
    browse: 'Browse…',
    revealLocation: 'Show in folder',
    revealLocationHint: 'Show the storage file in the system file manager.',
    revealFile: 'Open file',
    revealFileHint: 'Open the storage file in an editor tab.',
    saved: 'Saved.',
    revealLocationFailed: 'Could not show where the storage file is.',
    revealFileFailed: 'Could not open the storage file in the editor.',
    browseTitle: 'Choose a folder for PromptDeck data',
    chooseFolder: 'Use this folder'
  }
};

const ZH_TW: PromptStrings = {
  webview: {
    empty: '還沒有提示詞。在下方輸入後按 Ctrl+Enter 即可新增。',
    editHint: '雙擊編輯',
    copy: '複製',
    copyTitle: '複製到剪貼簿',
    used: '已使用',
    markUsedTitle: '標記為已使用',
    markUnusedTitle: '標記為未使用',
    delete: '刪除',
    confirm: '確認',
    deletePromptTitle: '刪除提示詞',
    confirmDeleteTitle: '再點一次即刪除',
    deleteFolderTitle: '刪除資料夾',
    deleteFolderAria: '刪除資料夾 {name}',
    folderMenuTitle: '資料夾操作',
    folderMenuAria: '資料夾操作：{name}',
    renameFolderTitle: '重新命名資料夾',
    editTitle: '編輯提示詞',
    folderNamePlaceholder: '資料夾名稱',
    newFolderLabel: '新資料夾名稱',
    foldersLabel: '資料夾',
    newFolderTitle: '新增資料夾',
    addPromptTitle: '新增提示詞',
    composerPlaceholder: '輸入新提示詞，Ctrl+Enter 新增',
    composerHint: 'Ctrl+Enter 新增 · 雙擊卡片編輯',
    add: '新增'
  },
  native: {
    promptEmpty: '提示詞是空的，未新增任何內容。',
    promptTextEmpty: '提示詞內容不可為空。',
    folderNameInvalid: '資料夾名稱為空或已存在。',
    generalCannotDelete: 'General 資料夾不可刪除。',
    deleteFolderConfirm: '確定刪除資料夾「{name}」及其 {count} 則提示詞？',
    copied: '提示詞已複製到剪貼簿',
    storageWriteError: 'PromptDeck 無法寫入儲存檔案：{path}',
    storageLoadError: 'PromptDeck 無法讀取儲存檔案：{path}',
    storageBackupNotice: '毀損的儲存檔案已備份為 {path}',
    settingsTitle: 'PromptDeck 設定',
    settingsIntro: '介面語言、文字大小，以及提示詞的存放位置。',
    languageSection: '語言',
    languageLabel: '介面語言',
    languageAuto: '自動跟隨編輯器語言',
    appearanceSection: '外觀',
    fontSizeLabel: '卡片文字大小（px）',
    fontSizeHint: '範圍 11–24，設定後立即生效。',
    storageSection: '儲存',
    storageHint: '提示詞存成單一 JSON 檔案。自訂路徑留空時，使用各平台的預設位置。',
    currentPathLabel: '目前檔案',
    sourceDefault: '預設位置',
    sourceCustom: '自訂位置',
    customPathLabel: '自訂資料夾或檔案路徑',
    customPathPlaceholder: '留空表示使用預設位置',
    apply: '套用',
    reset: '改用預設',
    browse: '瀏覽…',
    revealLocation: '開啟位置',
    revealLocationHint: '在系統檔案總管中顯示儲存檔案。',
    revealFile: '開啟檔案',
    revealFileHint: '在編輯器分頁開啟儲存檔案。',
    saved: '已儲存。',
    revealLocationFailed: '無法顯示儲存檔案的位置。',
    revealFileFailed: '無法在編輯器開啟儲存檔案。',
    browseTitle: '選擇 PromptDeck 資料存放的資料夾',
    chooseFolder: '使用這個資料夾'
  }
};

const ZH_CN: PromptStrings = {
  webview: {
    empty: '还没有提示词。在下方输入后按 Ctrl+Enter 即可新增。',
    editHint: '双击编辑',
    copy: '复制',
    copyTitle: '复制到剪贴板',
    used: '已使用',
    markUsedTitle: '标记为已使用',
    markUnusedTitle: '标记为未使用',
    delete: '删除',
    confirm: '确认',
    deletePromptTitle: '删除提示词',
    confirmDeleteTitle: '再次点击即删除',
    deleteFolderTitle: '删除文件夹',
    deleteFolderAria: '删除文件夹 {name}',
    folderMenuTitle: '文件夹操作',
    folderMenuAria: '文件夹操作：{name}',
    renameFolderTitle: '重命名文件夹',
    editTitle: '编辑提示词',
    folderNamePlaceholder: '文件夹名称',
    newFolderLabel: '新文件夹名称',
    foldersLabel: '文件夹',
    newFolderTitle: '新建文件夹',
    addPromptTitle: '新增提示词',
    composerPlaceholder: '输入新提示词，Ctrl+Enter 新增',
    composerHint: 'Ctrl+Enter 新增 · 双击卡片编辑',
    add: '新增'
  },
  native: {
    promptEmpty: '提示词为空，未新增任何内容。',
    promptTextEmpty: '提示词内容不能为空。',
    folderNameInvalid: '文件夹名称为空或已存在。',
    generalCannotDelete: 'General 文件夹不可删除。',
    deleteFolderConfirm: '确定删除文件夹“{name}”及其 {count} 条提示词？',
    copied: '提示词已复制到剪贴板',
    storageWriteError: 'PromptDeck 无法写入存储文件：{path}',
    storageLoadError: 'PromptDeck 无法读取存储文件：{path}',
    storageBackupNotice: '损坏的存储文件已备份为 {path}',
    settingsTitle: 'PromptDeck 设置',
    settingsIntro: '界面语言、文字大小，以及提示词的存放位置。',
    languageSection: '语言',
    languageLabel: '界面语言',
    languageAuto: '自动跟随编辑器语言',
    appearanceSection: '外观',
    fontSizeLabel: '卡片文字大小（px）',
    fontSizeHint: '范围 11–24，设置后立即生效。',
    storageSection: '存储',
    storageHint: '提示词保存为单个 JSON 文件。自定义路径留空时，使用各平台的默认位置。',
    currentPathLabel: '当前文件',
    sourceDefault: '默认位置',
    sourceCustom: '自定义位置',
    customPathLabel: '自定义文件夹或文件路径',
    customPathPlaceholder: '留空表示使用默认位置',
    apply: '应用',
    reset: '改用默认',
    browse: '浏览…',
    revealLocation: '打开位置',
    revealLocationHint: '在系统文件管理器中显示存储文件。',
    revealFile: '打开文件',
    revealFileHint: '在编辑器标签页中打开存储文件。',
    saved: '已保存。',
    revealLocationFailed: '无法显示存储文件的位置。',
    revealFileFailed: '无法在编辑器中打开存储文件。',
    browseTitle: '选择保存 PromptDeck 数据的文件夹',
    chooseFolder: '使用此文件夹'
  }
};

const JA: PromptStrings = {
  webview: {
    empty: 'プロンプトはまだありません。下の入力欄で Ctrl+Enter を押すと追加できます。',
    editHint: 'ダブルクリックで編集',
    copy: 'コピー',
    copyTitle: 'クリップボードにコピー',
    used: '使用済み',
    markUsedTitle: '使用済みにする',
    markUnusedTitle: '未使用に戻す',
    delete: '削除',
    confirm: '確認',
    deletePromptTitle: 'プロンプトを削除',
    confirmDeleteTitle: 'もう一度クリックで削除',
    deleteFolderTitle: 'フォルダーを削除',
    deleteFolderAria: 'フォルダー {name} を削除',
    folderMenuTitle: 'フォルダーの操作',
    folderMenuAria: 'フォルダー {name} の操作',
    renameFolderTitle: 'フォルダー名を変更',
    editTitle: 'プロンプトを編集',
    folderNamePlaceholder: 'フォルダー名',
    newFolderLabel: '新しいフォルダー名',
    foldersLabel: 'フォルダー',
    newFolderTitle: '新しいフォルダー',
    addPromptTitle: 'プロンプトを追加',
    composerPlaceholder: '新しいプロンプト（Ctrl+Enter で追加）',
    composerHint: 'Ctrl+Enter で追加 · ダブルクリックで編集',
    add: '追加'
  },
  native: {
    promptEmpty: 'プロンプトが空のため、追加されませんでした。',
    promptTextEmpty: 'プロンプトの内容は空にできません。',
    folderNameInvalid: 'フォルダー名が空か、すでに使われています。',
    generalCannotDelete: 'General フォルダーは削除できません。',
    deleteFolderConfirm: 'フォルダー「{name}」と {count} 件のプロンプトを削除しますか？',
    copied: 'プロンプトをクリップボードにコピーしました',
    storageWriteError: 'PromptDeck が保存ファイルに書き込めません：{path}',
    storageLoadError: 'PromptDeck が保存ファイルを読み込めません：{path}',
    storageBackupNotice: '破損した保存ファイルを {path} に退避しました',
    settingsTitle: 'PromptDeck 設定',
    settingsIntro: '表示言語、文字サイズ、プロンプトの保存場所を設定します。',
    languageSection: '言語',
    languageLabel: '表示言語',
    languageAuto: 'エディターの言語に合わせる',
    appearanceSection: '外観',
    fontSizeLabel: 'カードの文字サイズ（px）',
    fontSizeHint: '範囲は 11–24。すぐに反映されます。',
    storageSection: '保存',
    storageHint: 'プロンプトは 1 つの JSON ファイルに保存されます。カスタムパスが空の場合は各プラットフォームの既定の場所を使います。',
    currentPathLabel: '現在のファイル',
    sourceDefault: '既定の場所',
    sourceCustom: 'カスタムの場所',
    customPathLabel: 'カスタムのフォルダーまたはファイルパス',
    customPathPlaceholder: '空欄の場合は既定の場所を使用',
    apply: '適用',
    reset: '既定に戻す',
    browse: '参照…',
    revealLocation: '場所を開く',
    revealLocationHint: 'システムのファイルマネージャーで保存ファイルを表示します。',
    revealFile: 'ファイルを開く',
    revealFileHint: 'エディターのタブで保存ファイルを開きます。',
    saved: '保存しました。',
    revealLocationFailed: '保存ファイルの場所を表示できませんでした。',
    revealFileFailed: 'エディターで保存ファイルを開けませんでした。',
    browseTitle: 'PromptDeck のデータを保存するフォルダーを選択',
    chooseFolder: 'このフォルダーを使用'
  }
};

const CATALOG: Record<Language, PromptStrings> = {
  en: EN,
  'zh-TW': ZH_TW,
  'zh-CN': ZH_CN,
  ja: JA
};

/** 從編輯器語系字串（如 `zh-tw`）推得支援的語系。 */
export function matchLanguage(editorLanguage: string): Language {
  const normalized = editorLanguage.toLowerCase().replace('_', '-');
  if (normalized.startsWith('zh')) {
    if (normalized.includes('tw') || normalized.includes('hk') || normalized.includes('hant')) {
      return 'zh-TW';
    }
    return 'zh-CN';
  }
  if (normalized.startsWith('ja')) {
    return 'ja';
  }
  return 'en';
}

/** 讀取使用者偏好，並解析成實際語系。 */
export function currentLanguage(): Language {
  const preference = vscode.workspace.getConfiguration('promptdeck').get<string>('language', 'auto');
  if (preference && preference !== 'auto' && Object.prototype.hasOwnProperty.call(CATALOG, preference)) {
    return preference as Language;
  }
  return matchLanguage(vscode.env.language || 'en');
}

/** 取得目前語系的完整字串集。 */
export function currentStrings(): PromptStrings {
  return CATALOG[currentLanguage()];
}

/** 以 `{name}` 形式代入變數。 */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match: string, key: string) => {
    return Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match;
  });
}
