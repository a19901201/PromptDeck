(function () {
  'use strict';

  const DEFAULT_FOLDER_ID = 'general';

  const vscode = acquireVsCodeApi();

  const folderBar = document.getElementById('folderBar');
  const list = document.getElementById('list');
  const composer = document.getElementById('composer');
  const addButton = document.getElementById('addButton');
  const addFolderButton = document.getElementById('addFolderButton');

  // 後備文字：狀態訊息尚未抵達時仍可正常顯示（以英文為準）。
  const DEFAULT_STRINGS = {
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
    newFolderLabel: 'New folder name'
  };

  const state = { folders: [], prompts: [], fontSize: 13, language: 'en', strings: DEFAULT_STRINGS };

  function t(key) {
    if (state.strings && typeof state.strings[key] === 'string') {
      return state.strings[key];
    }
    return DEFAULT_STRINGS[key] || key;
  }

  function tf(key, values) {
    return t(key).replace(/\{(\w+)\}/g, function (match, name) {
      return Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match;
    });
  }

  const saved = vscode.getState() || {};
  let activeFolderId = typeof saved.activeFolderId === 'string' ? saved.activeFolderId : null;
  let editingId = null;
  let pendingDeleteId = null;
  let pendingDeleteTimer = 0;
  let draggingId = null;
  let dropTarget = null;
  let folderMenu = null;

  function post(message) {
    vscode.postMessage(message);
  }

  /* ---------- icons ---------- */

  const SVG_NS = 'http://www.w3.org/2000/svg';

  // 圖示一律以內嵌 SVG 繪製：CSP 只允許本機 media 資源，不得引入外部字型或 CDN。
  const ICONS = {
    copy: [
      'M5.5 5.5h7a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z',
      'M3.5 10.5h-1a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v1'
    ],
    check: ['M3 8.4 6.3 11.7 13 5'],
    'check-circle': ['M8 2a6 6 0 1 0 0 12A6 6 0 1 0 8 2', 'M5.4 8.3 7.2 10.1 10.7 6.5'],
    trash: [
      'M2.5 4.5h11',
      'M5.7 4.5V3.3a1 1 0 0 1 1-1h2.6a1 1 0 0 1 1 1v1.2',
      'M4.2 4.5l.6 8.2a1.1 1.1 0 0 0 1.1 1h4.2a1.1 1.1 0 0 0 1.1-1l.6-8.2',
      'M6.6 7.2v4',
      'M9.4 7.2v4'
    ],
    pencil: ['M11.4 2.4 13.6 4.6 5.5 12.7 2.6 13.4 3.3 10.5z', 'M9.8 4l2.2 2.2'],
    more: ['M3.2 8h.8', 'M7.6 8h.8', 'M12 8h.8'],
    empty: {
      viewBox: '0 0 48 48',
      strokeWidth: 2.4,
      paths: ['M24 8 8 16l16 8 16-8z', 'M8 24l16 8 16-8', 'M8 32l16 8 16-8']
    }
  };

  function createIcon(name, size) {
    const definition = ICONS[name] || ICONS.copy;
    const paths = Array.isArray(definition) ? definition : definition.paths;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', Array.isArray(definition) ? '0 0 16 16' : definition.viewBox);
    svg.setAttribute('width', String(size || 14));
    svg.setAttribute('height', String(size || 14));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', String(Array.isArray(definition) ? 1.5 : definition.strokeWidth));
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    paths.forEach(function (d) {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
    });
    return svg;
  }

  function iconButton(icon, label, title, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'action';
    button.appendChild(createIcon(icon, 14));
    button.title = title;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', function (event) {
      event.stopPropagation();
      onClick();
    });
    return button;
  }

  /** 複製後在按鈕上短暫顯示勾選；純前端回饋，不新增訊息型別。 */
  function flashCopied(button) {
    if (button.classList.contains('copied')) {
      return;
    }
    button.classList.add('copied');
    button.replaceChild(createIcon('check', 14), button.firstChild);
    window.setTimeout(function () {
      if (!button.isConnected) {
        return;
      }
      button.classList.remove('copied');
      button.replaceChild(createIcon('copy', 14), button.firstChild);
    }, 1200);
  }

  function activeFolder() {
    return state.folders.find(function (folder) {
      return folder.id === activeFolderId;
    });
  }

  function saveActiveFolder() {
    vscode.setState({ activeFolderId: activeFolderId });
  }

  function setActiveFolder(id) {
    activeFolderId = id;
    editingId = null;
    clearPendingDelete();
    saveActiveFolder();
    render();
  }

  function clearPendingDelete() {
    if (pendingDeleteTimer) {
      window.clearTimeout(pendingDeleteTimer);
      pendingDeleteTimer = 0;
    }
    pendingDeleteId = null;
  }

  function render() {
    document.documentElement.style.setProperty('--promptdeck-font-size', state.fontSize + 'px');
    document.documentElement.lang = state.language;
    renderFolders();
    renderList();
  }

  function applyState(next) {
    state.folders = Array.isArray(next.folders) ? next.folders : [];
    state.prompts = Array.isArray(next.prompts) ? next.prompts : [];
    state.fontSize = typeof next.fontSize === 'number' ? next.fontSize : 13;
    state.language = typeof next.language === 'string' ? next.language : 'en';
    state.strings = next.strings && typeof next.strings === 'object' ? next.strings : DEFAULT_STRINGS;

    const exists = state.folders.some(function (folder) {
      return folder.id === activeFolderId;
    });
    if (!exists) {
      activeFolderId = state.folders.length > 0 ? state.folders[0].id : DEFAULT_FOLDER_ID;
      saveActiveFolder();
    }

    if (editingId && !state.prompts.some(function (prompt) { return prompt.id === editingId; })) {
      editingId = null;
    }

    render();
  }

  /* ---------- folders ---------- */

  function renderFolders() {
    closeFolderMenu();
    folderBar.textContent = '';
    state.folders.forEach(function (folder) {
      folderBar.appendChild(createFolderTab(folder));
    });
  }

  function createFolderTab(folder) {
    const isActive = folder.id === activeFolderId;
    const tab = document.createElement('div');
    tab.className = 'folder-tab' + (isActive ? ' active' : '');
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(isActive));
    tab.tabIndex = 0;
    tab.dataset.folderId = folder.id;

    const label = document.createElement('span');
    label.className = 'folder-label';
    label.textContent = folder.name;
    label.title = folder.name;
    tab.appendChild(label);

    tab.addEventListener('click', function () {
      setActiveFolder(folder.id);
    });
    tab.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setActiveFolder(folder.id);
      }
    });
    tab.addEventListener('dblclick', function (event) {
      event.preventDefault();
      startFolderRename(tab, folder);
    });

    const menuButton = iconButton(
      'more',
      tf('folderMenuAria', { name: folder.name }),
      t('folderMenuTitle'),
      function () {
        toggleFolderMenu(menuButton, tab, folder);
      }
    );
    menuButton.setAttribute('aria-haspopup', 'menu');
    menuButton.setAttribute('aria-expanded', 'false');
    tab.appendChild(menuButton);

    tab.addEventListener('dragover', function (event) {
      if (!draggingId) {
        return;
      }
      event.preventDefault();
      tab.classList.add('drop-target');
    });
    tab.addEventListener('dragleave', function () {
      tab.classList.remove('drop-target');
    });
    tab.addEventListener('drop', function (event) {
      if (!draggingId) {
        return;
      }
      event.preventDefault();
      tab.classList.remove('drop-target');
      const movedId = draggingId;
      finishDrag();
      const dragged = state.prompts.find(function (prompt) {
        return prompt.id === movedId;
      });
      if (!dragged || dragged.folderId === folder.id) {
        return;
      }
      const index = state.prompts.filter(function (prompt) {
        return prompt.folderId === folder.id && prompt.used === dragged.used;
      }).length;
      post({ type: 'movePrompt', id: dragged.id, folderId: folder.id, index: index });
    });

    return tab;
  }

  /* ---------- folder menu ---------- */

  function closeFolderMenu() {
    if (!folderMenu) {
      return;
    }
    const element = folderMenu.element;
    const anchor = folderMenu.anchor;
    folderMenu = null;
    if (anchor && anchor.isConnected) {
      anchor.classList.remove('menu-open');
      anchor.setAttribute('aria-expanded', 'false');
    }
    if (element.parentNode) {
      element.parentNode.removeChild(element);
    }
  }

  function createMenuItem(icon, label, danger, onClick, ariaLabel) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'folder-menu-item' + (danger ? ' danger' : '');
    item.setAttribute('role', 'menuitem');
    item.setAttribute('aria-label', ariaLabel || label);
    item.appendChild(createIcon(icon, 14));
    const text = document.createElement('span');
    text.textContent = label;
    item.appendChild(text);
    item.addEventListener('click', function (event) {
      event.stopPropagation();
      onClick();
    });
    return item;
  }

  /** 選單掛在 body 並以 fixed 定位，避免被 folder-bar 的橫向捲動裁切。 */
  function openFolderMenu(anchor, tab, folder) {
    closeFolderMenu();

    const menu = document.createElement('div');
    menu.className = 'folder-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', t('folderMenuTitle'));

    menu.appendChild(
      createMenuItem('pencil', t('renameFolderTitle'), false, function () {
        closeFolderMenu();
        startFolderRename(tab, folder);
      })
    );

    if (folder.id !== DEFAULT_FOLDER_ID) {
      menu.appendChild(
        createMenuItem(
          'trash',
          t('deleteFolderTitle'),
          true,
          function () {
            closeFolderMenu();
            post({ type: 'deleteFolder', id: folder.id });
          },
          tf('deleteFolderAria', { name: folder.name })
        )
      );
    }

    document.body.appendChild(menu);

    const rect = anchor.getBoundingClientRect();
    const width = menu.offsetWidth;
    const height = menu.offsetHeight;
    const left = Math.max(6, Math.min(rect.left, window.innerWidth - width - 6));
    const top =
      rect.bottom + height + 8 <= window.innerHeight
        ? rect.bottom + 4
        : Math.max(6, rect.top - height - 4);
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';

    anchor.classList.add('menu-open');
    anchor.setAttribute('aria-expanded', 'true');
    folderMenu = { element: menu, anchor: anchor };

    const first = menu.querySelector('.folder-menu-item');
    if (first) {
      first.focus();
    }
  }

  function toggleFolderMenu(anchor, tab, folder) {
    if (folderMenu && folderMenu.anchor === anchor) {
      closeFolderMenu();
      return;
    }
    openFolderMenu(anchor, tab, folder);
  }

  function startFolderRename(tab, folder) {
    const label = tab.querySelector('.folder-label');
    if (!label) {
      return;
    }

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'folder-rename';
    input.value = folder.name;
    tab.replaceChild(input, label);
    input.focus();
    input.select();

    let settled = false;
    function finish(commit) {
      if (settled) {
        return;
      }
      settled = true;
      const value = input.value.trim();
      if (commit && value && value !== folder.name) {
        post({ type: 'renameFolder', id: folder.id, name: value });
      }
      renderFolders();
    }

    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        finish(true);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        finish(false);
      }
    });
    input.addEventListener('blur', function () {
      finish(true);
    });
    input.addEventListener('click', function (event) {
      event.stopPropagation();
    });
    input.addEventListener('dblclick', function (event) {
      event.stopPropagation();
    });
  }

  /* ---------- prompts ---------- */

  function renderList() {
    list.textContent = '';

    const prompts = state.prompts.filter(function (prompt) {
      return prompt.folderId === activeFolderId;
    });

    if (prompts.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.appendChild(createIcon('empty', 40));
      const hint = document.createElement('span');
      hint.className = 'empty-text';
      hint.textContent = t('empty');
      empty.appendChild(hint);
      list.appendChild(empty);
      return;
    }

    prompts.forEach(function (prompt) {
      list.appendChild(createCard(prompt));
    });
  }

  function beginEdit(id) {
    clearPendingDelete();
    editingId = id;
    renderList();
  }

  function createCard(prompt) {
    const card = document.createElement('div');
    card.className = 'card' + (prompt.used ? ' used' : '');
    card.dataset.id = prompt.id;
    // 編輯中停用整卡拖曳，避免選取編輯框文字時觸發拖拉。
    card.draggable = editingId !== prompt.id;

    card.addEventListener('dragstart', function (event) {
      if (!card.draggable) {
        event.preventDefault();
        return;
      }
      draggingId = prompt.id;
      card.classList.add('dragging');
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', prompt.id);
      }
    });
    card.addEventListener('dragend', finishDrag);
    card.addEventListener('dragover', function (event) {
      handleDragOver(event, prompt, card);
    });
    card.addEventListener('drop', handleDrop);

    if (editingId === prompt.id) {
      card.appendChild(createEditor(prompt));
      return card;
    }

    if (prompt.used) {
      const badge = document.createElement('span');
      badge.className = 'card-badge';
      badge.textContent = t('used');
      card.appendChild(badge);
    }

    const text = document.createElement('p');
    text.className = 'card-text';
    text.textContent = prompt.text;
    text.title = t('editHint');
    text.addEventListener('dblclick', function () {
      beginEdit(prompt.id);
    });

    // 在文字區按住時暫時停用卡片拖曳，讓使用者能正常反白選取文字；
    // 放開滑鼠後恢復，拖曳卡片其他區域仍可排序與跨資料夾移動。
    function endTextPress() {
      card.draggable = true;
      window.removeEventListener('mouseup', endTextPress);
    }
    text.addEventListener('mousedown', function () {
      card.draggable = false;
      window.addEventListener('mouseup', endTextPress);
    });
    card.appendChild(text);

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const editButton = iconButton('pencil', t('editTitle'), t('editTitle'), function () {
      beginEdit(prompt.id);
    });
    actions.appendChild(editButton);

    const copyButton = iconButton('copy', t('copyTitle'), t('copyTitle'), function () {
      post({ type: 'copyPrompt', id: prompt.id });
      flashCopied(copyButton);
    });
    actions.appendChild(copyButton);

    const usedTitle = prompt.used ? t('markUnusedTitle') : t('markUsedTitle');
    const usedButton = iconButton('check-circle', usedTitle, usedTitle, function () {
      post({ type: 'toggleUsed', id: prompt.id });
    });
    if (prompt.used) {
      usedButton.classList.add('active');
      usedButton.setAttribute('aria-pressed', 'true');
    } else {
      usedButton.setAttribute('aria-pressed', 'false');
    }
    actions.appendChild(usedButton);

    const confirming = pendingDeleteId === prompt.id;
    const deleteTitle = confirming ? t('confirmDeleteTitle') : t('deletePromptTitle');
    const deleteButton = iconButton(confirming ? 'check' : 'trash', deleteTitle, deleteTitle, function () {
      if (pendingDeleteId === prompt.id) {
        clearPendingDelete();
        post({ type: 'deletePrompt', id: prompt.id });
        return;
      }
      pendingDeleteId = prompt.id;
      renderList();
      pendingDeleteTimer = window.setTimeout(function () {
        clearPendingDelete();
        renderList();
      }, 3000);
    });
    deleteButton.classList.add('danger');
    if (confirming) {
      deleteButton.classList.add('confirming');
    }
    actions.appendChild(deleteButton);

    card.appendChild(actions);
    return card;
  }

  function createEditor(prompt) {
    const editor = document.createElement('textarea');
    editor.className = 'editor';
    editor.value = prompt.text;
    editor.rows = Math.min(12, Math.max(3, prompt.text.split('\n').length));

    let settled = false;
    function commit() {
      if (settled) {
        return;
      }
      settled = true;
      editingId = null;
      const next = editor.value.replace(/\r\n/g, '\n').trim();
      if (next !== prompt.text) {
        post({ type: 'updatePrompt', id: prompt.id, text: next });
      } else {
        renderList();
      }
    }
    function cancel() {
      if (settled) {
        return;
      }
      settled = true;
      editingId = null;
      renderList();
    }

    editor.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        commit();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        cancel();
      }
    });
    editor.addEventListener('blur', commit);

    window.setTimeout(function () {
      editor.focus();
      editor.setSelectionRange(editor.value.length, editor.value.length);
    }, 0);

    return editor;
  }

  /* ---------- drag helpers ---------- */

  function clearDropMarks() {
    dropTarget = null;
    Array.prototype.forEach.call(
      list.querySelectorAll('.drop-before, .drop-after'),
      function (node) {
        node.classList.remove('drop-before', 'drop-after');
      }
    );
  }

  function finishDrag() {
    draggingId = null;
    clearDropMarks();
    Array.prototype.forEach.call(list.querySelectorAll('.dragging'), function (node) {
      node.classList.remove('dragging');
    });
  }

  function handleDragOver(event, prompt, card) {
    const dragged = state.prompts.find(function (item) {
      return item.id === draggingId;
    });
    if (!dragged || dragged.id === prompt.id || dragged.used !== prompt.used) {
      return;
    }

    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }

    const rect = card.getBoundingClientRect();
    const after = event.clientY > rect.top + rect.height / 2;
    clearDropMarks();
    card.classList.add(after ? 'drop-after' : 'drop-before');
    dropTarget = { id: prompt.id, after: after };
  }

  function handleDrop(event) {
    event.preventDefault();
    const movedId = draggingId;
    const target = dropTarget;
    finishDrag();

    if (!movedId || !target) {
      return;
    }

    const dragged = state.prompts.find(function (item) {
      return item.id === movedId;
    });
    if (!dragged) {
      return;
    }

    const siblings = state.prompts.filter(function (item) {
      return (
        item.folderId === activeFolderId &&
        item.used === dragged.used &&
        item.id !== dragged.id
      );
    });
    const position = siblings.findIndex(function (item) {
      return item.id === target.id;
    });
    const index = position < 0 ? siblings.length : target.after ? position + 1 : position;

    post({ type: 'movePrompt', id: dragged.id, folderId: activeFolderId, index: index });
  }

  /* ---------- composer ---------- */

  function submitComposer() {
    const text = composer.value.trim();
    if (!text) {
      composer.focus();
      return;
    }
    post({ type: 'addPrompt', folderId: activeFolderId, text: text });
    composer.value = '';
    composer.focus();
  }

  composer.addEventListener('keydown', function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      submitComposer();
    }
  });
  addButton.addEventListener('click', submitComposer);

  /* ---------- folder creation ---------- */

  function startFolderCreate() {
    if (folderBar.querySelector('.folder-rename')) {
      return;
    }

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'folder-rename';
    input.placeholder = t('folderNamePlaceholder');
    input.setAttribute('aria-label', t('newFolderLabel'));
    folderBar.appendChild(input);
    input.focus();

    let settled = false;
    function finish(commit) {
      if (settled) {
        return;
      }
      settled = true;
      const value = input.value.trim();
      if (input.parentNode) {
        input.parentNode.removeChild(input);
      }
      if (commit && value) {
        post({ type: 'addFolder', name: value });
      } else {
        renderFolders();
      }
    }

    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        finish(true);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        finish(false);
      }
    });
    input.addEventListener('blur', function () {
      finish(true);
    });
  }

  addFolderButton.addEventListener('click', startFolderCreate);

  /* ---------- 選單關閉時機 ---------- */

  document.addEventListener('click', closeFolderMenu);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeFolderMenu();
    }
  });
  window.addEventListener('scroll', closeFolderMenu, true);
  window.addEventListener('resize', closeFolderMenu);

  /* ---------- extension messages ---------- */

  /** 只改 CSS 變數，不重建卡片清單；字體縮放與設定頁即時預覽用。 */
  function applyFontSize(fontSize) {
    if (typeof fontSize !== 'number' || !isFinite(fontSize)) {
      return;
    }
    state.fontSize = Math.min(24, Math.max(11, Math.round(fontSize)));
    document.documentElement.style.setProperty('--promptdeck-font-size', state.fontSize + 'px');
  }

  window.addEventListener('message', function (event) {
    const message = event.data;
    if (!message) {
      return;
    }
    if (message.type === 'fontSize') {
      applyFontSize(message.fontSize);
      return;
    }
    if (message.type !== 'state') {
      return;
    }
    applyState(message.state || {});
  });

  post({ type: 'ready' });
})();
