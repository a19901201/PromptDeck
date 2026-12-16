(function () {
  'use strict';

  const vscode = acquireVsCodeApi();

  const language = document.getElementById('language');
  const fontSize = document.getElementById('fontSize');
  const storagePath = document.getElementById('storagePath');
  const currentPath = document.getElementById('currentPath');
  const pathSource = document.getElementById('pathSource');
  const status = document.getElementById('status');
  const applyButton = document.getElementById('apply');
  const resetButton = document.getElementById('reset');
  const browseButton = document.getElementById('browse');
  const revealButton = document.getElementById('reveal');

  function post(message) {
    vscode.postMessage(message);
  }

  function readFontSize() {
    const value = Number.parseInt(fontSize.value, 10);
    if (!Number.isFinite(value)) {
      return 13;
    }
    return Math.min(24, Math.max(11, value));
  }

  language.addEventListener('change', function () {
    post({ type: 'updateLanguage', value: language.value });
  });

  // 按住上下鍵時：預覽以 requestAnimationFrame 節流即時送出，
  // 實際存檔則防抖 200ms，停止按鍵後才寫入一次設定檔，
  // 避免每個數字跳動都排隊寫磁碟造成一步一步慢慢跑。
  let previewFrame = 0;
  let pendingPreview = null;
  let saveTimer = 0;
  let lastSavedFontSize = null;
  let fontFocused = false;

  function schedulePreview(value) {
    pendingPreview = value;
    if (previewFrame) {
      return;
    }
    previewFrame = window.requestAnimationFrame(function () {
      previewFrame = 0;
      if (pendingPreview !== null) {
        post({ type: 'previewFontSize', value: pendingPreview });
        pendingPreview = null;
      }
    });
  }

  function scheduleSave(value) {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () {
      saveTimer = 0;
      if (lastSavedFontSize === value) {
        return;
      }
      lastSavedFontSize = value;
      post({ type: 'updateFontSize', value: value });
    }, 200);
  }

  function onFontSizeInput() {
    const raw = Number.parseInt(fontSize.value, 10);
    if (!Number.isFinite(raw)) {
      return;
    }
    const value = Math.min(24, Math.max(11, raw));
    schedulePreview(value);
    scheduleSave(value);
  }

  fontSize.addEventListener('input', onFontSizeInput);
  fontSize.addEventListener('focus', function () {
    fontFocused = true;
  });
  fontSize.addEventListener('blur', function () {
    fontFocused = false;
    const value = readFontSize();
    fontSize.value = String(value);
    schedulePreview(value);
    scheduleSave(value);
  });
  // change（例如點 spinner 或按鍵結束）只正規化顯示值，存檔仍交給防抖。
  fontSize.addEventListener('change', function () {
    onFontSizeInput();
  });

  applyButton.addEventListener('click', function () {
    post({ type: 'applyStoragePath', value: storagePath.value });
  });

  resetButton.addEventListener('click', function () {
    post({ type: 'resetStoragePath' });
  });

  browseButton.addEventListener('click', function () {
    post({ type: 'browse' });
  });

  revealButton.addEventListener('click', function () {
    post({ type: 'reveal' });
  });

  let statusTimer = 0;

  /** 「已儲存」狀態淡入淡出，動畫結束後清空文字避免殘留。 */
  function showStatus(text) {
    window.clearTimeout(statusTimer);
    status.classList.remove('show');
    status.textContent = text || '';
    if (!text) {
      return;
    }
    // 強制重排，讓同一個元素可重新播放動畫。
    void status.offsetWidth;
    status.classList.add('show');
    statusTimer = window.setTimeout(function () {
      status.classList.remove('show');
      status.textContent = '';
    }, 2600);
  }

  window.addEventListener('message', function (event) {
    const message = event.data;
    if (!message || message.type !== 'values' || !message.values) {
      return;
    }
    const values = message.values;

    language.value = values.language;
    // 輸入框聚焦編輯中時不回寫，避免按住鍵盤時被舊值覆蓋跳動。
    if (!fontFocused) {
      fontSize.value = String(values.fontSize);
    }
    lastSavedFontSize = values.fontSize;
    storagePath.value = values.storagePath || '';
    currentPath.textContent = values.filePath || '';
    pathSource.textContent = values.sourceLabel || '';
    pathSource.dataset.kind = values.isCustom ? 'custom' : 'default';
    showStatus(values.status);
  });

  post({ type: 'ready' });
})();
