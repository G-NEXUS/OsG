/* ==========================================================================
   WinWeb 11 — Floating Centered Start Menu with Search, Pinned Apps,
   Recommended Files, User Profile & Power / Restart Controls
   ========================================================================== */

(function () {
  'use strict';

  let openState = false;
  let powerMenuOpen = false;
  let searchQuery = '';

  function getPinnedApps() {
    return [
      { id: 'ashley', name: 'Ashley AI', icon: window.WinIcons.ashleyOrb(), launch: function () { window.WinApps.openAshley(); } },
      { id: 'explorer', name: 'File Explorer', icon: window.WinIcons.explorer(), launch: function () { window.WinApps.openExplorer('desktop'); } },
      { id: 'notepad', name: 'Notepad', icon: window.WinIcons.notepad(), launch: function () { window.WinApps.openNotepad(); } },
      { id: 'settings', name: 'Settings', icon: window.WinIcons.settings(), launch: function () { window.WinApps.openSettings('personalization'); } },
      { id: 'documents', name: 'Documents', icon: window.WinIcons.folder(), launch: function () { window.WinApps.openExplorer('documents'); } },
      { id: 'backup', name: 'Backup', icon: window.WinIcons.backupDrive(), launch: function () { window.WinApps.openSettings('backup'); } }
    ];
  }

  function render() {
    const el = document.getElementById('start-menu');
    if (!el) return;

    const settings = window.WinStorage.getSettings();
    const initials = (settings.userName || 'PU')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (p) { return p[0].toUpperCase(); })
      .join('');

    const q = searchQuery.trim().toLowerCase();
    const pinned = getPinnedApps().filter(function (app) {
      return !q || app.name.toLowerCase().includes(q);
    });
    const recommended = q
      ? window.WinStorage.searchNodes(q).slice(0, 6)
      : window.WinStorage.getRecentItems(6);

    const pinnedHtml = pinned.length
      ? pinned.map(function (app) {
          return (
            '<button type="button" class="start-app-tile" data-pin="' + app.id + '">' +
              '<span class="start-app-tile-icon">' + app.icon + '</span>' +
              '<span class="start-app-tile-label">' + escapeHtml(app.name) + '</span>' +
            '</button>'
          );
        }).join('')
      : '<div class="start-empty">No matching apps found.</div>';

    const recHtml = recommended.length
      ? recommended.map(function (node) {
          const icon = node.type === 'folder' ? window.WinIcons.folder() : window.WinIcons.textFile();
          const meta = window.WinStorage.formatRelativeTime(node.updatedAt) + ' · ' + (node.type === 'folder' ? 'Folder' : 'Text note');
          return (
            '<button type="button" class="start-rec-item" data-rec="' + node.id + '">' +
              '<span class="start-rec-icon">' + icon + '</span>' +
              '<span class="start-rec-text">' +
                '<span class="start-rec-title">' + escapeHtml(node.name) + '</span>' +
                '<span class="start-rec-meta">' + escapeHtml(meta) + '</span>' +
              '</span>' +
            '</button>'
          );
        }).join('')
      : '<div class="start-empty">' + (q ? 'No matching files or folders.' : 'Recent files and folders will appear here.') + '</div>';

    // Preserve focus on search input when re-rendering live results
    const existingInput = el.querySelector('#start-search-input');
    const wasFocused = document.activeElement === existingInput;

    el.innerHTML =
      '<div class="start-menu-body">' +
        '<div class="start-search-wrap">' +
          window.WinIcons.search() +
          '<input type="text" class="start-search-input" id="start-search-input" placeholder="Search for apps, settings, and notes" value="' + escapeAttr(searchQuery) + '" autocomplete="off" />' +
        '</div>' +
        '<section>' +
          '<div class="start-section-header">' +
            '<span class="start-section-title">Pinned</span>' +
            '<button type="button" class="start-section-action" id="start-open-all">All files</button>' +
          '</div>' +
          '<div class="start-pinned-grid">' + pinnedHtml + '</div>' +
        '</section>' +
        '<section>' +
          '<div class="start-section-header">' +
            '<span class="start-section-title">' + (q ? 'Matching files' : 'Recommended') + '</span>' +
            '<button type="button" class="start-section-action" id="start-open-docs">More</button>' +
          '</div>' +
          '<div class="start-recommended-grid">' + recHtml + '</div>' +
        '</section>' +
      '</div>' +
      '<div class="start-menu-footer">' +
        '<button type="button" class="start-user-btn" id="start-user-btn">' +
          '<span class="start-user-avatar">' + escapeHtml(initials) + '</span>' +
          '<span class="start-user-name">' + escapeHtml(settings.userName || 'Portable User') + '</span>' +
        '</button>' +
        '<button type="button" class="start-power-btn" id="start-power-btn" title="Power options" aria-label="Power options">' +
          window.WinIcons.power() +
        '</button>' +
        '<div class="power-menu' + (powerMenuOpen ? '' : ' hidden') + '" id="power-menu">' +
          '<button type="button" class="ctx-item" id="pm-lock">' +
            '<span class="ctx-item-icon">' + window.WinIcons.lock() + '</span>' +
            '<span>Lock</span>' +
          '</button>' +
          '<button type="button" class="ctx-item" id="pm-restart">' +
            '<span class="ctx-item-icon">' + window.WinIcons.restart() + '</span>' +
            '<span>Restart</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    const input = el.querySelector('#start-search-input');
    input.addEventListener('input', function () {
      searchQuery = input.value;
      render();
    });
    if (wasFocused) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }

    el.querySelectorAll('[data-pin]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-pin');
        const found = getPinnedApps().find(function (a) { return a.id === id; });
        close();
        if (found) found.launch();
      });
    });

    el.querySelectorAll('[data-rec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const node = window.WinStorage.getNode(btn.getAttribute('data-rec'));
        close();
        if (!node) return;
        window.WinStorage.touchRecent(node.id);
        if (node.type === 'folder') {
          window.WinApps.openExplorer(node.id);
        } else {
          window.WinApps.openNotepad(node.id);
        }
      });
    });

    el.querySelector('#start-open-all').addEventListener('click', function () {
      close();
      window.WinApps.openExplorer('root');
    });
    el.querySelector('#start-open-docs').addEventListener('click', function () {
      close();
      window.WinApps.openExplorer('documents');
    });
    el.querySelector('#start-user-btn').addEventListener('click', function () {
      close();
      window.WinApps.openSettings('system');
    });

    el.querySelector('#start-power-btn').addEventListener('click', function (ev) {
      ev.stopPropagation();
      powerMenuOpen = !powerMenuOpen;
      const pm = el.querySelector('#power-menu');
      if (pm) pm.classList.toggle('hidden', !powerMenuOpen);
    });

    el.querySelector('#pm-lock').addEventListener('click', function () {
      close();
      window.WinSystem.lock();
    });
    el.querySelector('#pm-restart').addEventListener('click', function () {
      close();
      window.WinSystem.restart();
    });
  }

  function open(focusSearch) {
    const el = document.getElementById('start-menu');
    const tbBtn = document.getElementById('tb-start-btn');
    if (!el) return;
    openState = true;
    powerMenuOpen = false;
    searchQuery = '';
    render();
    el.classList.add('open');
    if (tbBtn) tbBtn.classList.add('active');
    if (focusSearch) {
      setTimeout(function () {
        const input = el.querySelector('#start-search-input');
        if (input) input.focus();
      }, 60);
    }
  }

  function close() {
    const el = document.getElementById('start-menu');
    const tbBtn = document.getElementById('tb-start-btn');
    openState = false;
    powerMenuOpen = false;
    if (el) el.classList.remove('open');
    if (tbBtn) tbBtn.classList.remove('active');
  }

  function isOpen() {
    return openState;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  function init() {
    render();
    window.WinStorage.on('fs:change', function () { if (openState) render(); });
    window.WinStorage.on('settings:change', function () { if (openState) render(); });
  }

  window.WinStartMenu = {
    init: init,
    open: open,
    close: close,
    isOpen: isOpen
  };
})();
