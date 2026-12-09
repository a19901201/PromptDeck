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

  fontSize.addEventListener('change', function () {
    const value = readFontSize();
    fontSize.value = String(value);
    post({ type: 'updateFontSize', value: value });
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
    fontSize.value = String(values.fontSize);
    storagePath.value = values.storagePath || '';
    currentPath.textContent = values.filePath || '';
    pathSource.textContent = values.sourceLabel || '';
    pathSource.dataset.kind = values.isCustom ? 'custom' : 'default';
    showStatus(values.status);
  });

  post({ type: 'ready' });
})();
