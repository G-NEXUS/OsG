/* ==========================================================================
   WinWeb 11 — File Explorer App
   Create, rename, search, delete, and open virtual folders & .txt notes.
   ========================================================================== */

(function () {
  'use strict';

  window.WinApps = window.WinApps || {};

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function openExplorer(initialFolderId) {
    const startFolder = initialFolderId || 'desktop';
    const existing = document.querySelector('[data-win-id="explorer_main"]');
    if (existing) {
      window.WinWM.focusWindow('explorer_main');
      if (typeof window.WinApps._navigateExplorer === 'function') {
        window.WinApps._navigateExplorer(startFolder);
      }
      return;
    }

    let currentFolderId = startFolder;
    let history = [startFolder];
    let historyIndex = 0;
    let selectedId = null;
    let searchQuery = '';
    let viewMode = window.WinStorage.getSettings().explorerView || 'grid';
    let unsubFs = null;
    let hostBody = null;
    let winRecord = null;

    function getDisplayItems() {
      if (searchQuery.trim()) {
        return window.WinStorage.searchNodes(searchQuery.trim(), currentFolderId);
      }
      return window.WinStorage.getChildren(currentFolderId);
    }

    function navigate(folderId, skipHistory) {
      if (folderId !== 'trash' && !window.WinStorage.getNode(folderId)) {
        folderId = 'desktop';
      }
      currentFolderId = folderId;
      selectedId = null;
      searchQuery = '';
      if (!skipHistory) {
        history = history.slice(0, historyIndex + 1);
        if (history[history.length - 1] !== folderId) {
          history.push(folderId);
          historyIndex = history.length - 1;
        }
      }
      render();
    }

    window.WinApps._navigateExplorer = function (folderId) {
      navigate(folderId, false);
    };

    function openItem(node) {
      if (!node) return;
      if (node.trashed) {
        restoreSelected(node);
        return;
      }
      window.WinStorage.touchRecent(node.id);
      if (node.type === 'folder') {
        navigate(node.id, false);
      } else {
        window.WinApps.openNotepad(node.id);
      }
    }

    async function createFolderHere() {
      if (currentFolderId === 'trash') return;
      const target = currentFolderId === 'root' ? 'documents' : currentFolderId;
      const name = await window.WinUI.showPromptDialog({
        title: 'New Folder',
        initialValue: 'New folder',
        confirmLabel: 'Create'
      });
      if (name) {
        const created = window.WinStorage.createFolder(target, name);
        if (currentFolderId !== target) navigate(target, false);
        selectedId = created.id;
        render();
      }
    }

    async function createNoteHere() {
      if (currentFolderId === 'trash') return;
      const target = currentFolderId === 'root' ? 'notes' : currentFolderId;
      const name = await window.WinUI.showPromptDialog({
        title: 'New Text Note',
        initialValue: 'Untitled.txt',
        selectBeforeExt: true,
        confirmLabel: 'Create'
      });
      if (name) {
        const created = window.WinStorage.createTextFile(target, name, '');
        if (currentFolderId !== target) navigate(target, false);
        selectedId = created.id;
        render();
        window.WinApps.openNotepad(created.id);
      }
    }

    async function renameSelected(node) {
      if (!node || node.system || node.trashed) return;
      const newName = await window.WinUI.showPromptDialog({
        title: 'Rename',
        initialValue: node.name,
        selectBeforeExt: node.type === 'file',
        confirmLabel: 'Rename'
      });
      if (newName) {
        window.WinStorage.renameNode(node.id, newName);
      }
    }

    async function deleteSelected(node) {
      if (!node || node.system) return;
      if (node.trashed) {
        const ok = await window.WinUI.showConfirmDialog({
          title: 'Delete Permanently',
          message: 'Permanently delete "' + node.name + '"? This cannot be undone.',
          confirmLabel: 'Delete',
          danger: true
        });
        if (ok) {
          window.WinStorage.deletePermanently(node.id);
          selectedId = null;
        }
      } else {
        window.WinStorage.moveToTrash(node.id);
        window.WinUI.showToast('Moved "' + node.name + '" to Recycle Bin.');
        selectedId = null;
      }
    }

    function restoreSelected(node) {
      if (!node || !node.trashed) return;
      window.WinStorage.restoreNode(node.id);
      window.WinUI.showToast('Restored "' + node.name + '".');
      selectedId = null;
    }

    function render() {
      if (!hostBody) return;
      const items = getDisplayItems();
      const selectedNode = selectedId ? window.WinStorage.getNode(selectedId) : null;
      const isTrash = currentFolderId === 'trash';
      const crumbs = window.WinStorage.getBreadcrumb(currentFolderId);
      const currentName = crumbs[crumbs.length - 1].name;

      if (winRecord) {
        window.WinWM.updateTitle(winRecord.id, currentName + ' — File Explorer');
      }

      const sideLinks = [
        { id: 'root', label: 'This PC', icon: window.WinIcons.monitor() },
        { id: 'desktop', label: 'Desktop', icon: window.WinIcons.home() },
        { id: 'documents', label: 'Documents', icon: window.WinIcons.folderSmall() },
        { id: 'pictures', label: 'Pictures', icon: window.WinIcons.image() },
        { id: 'notes', label: 'Notes', icon: window.WinIcons.fileTextSmall() },
        { id: 'trash', label: 'Recycle Bin', icon: window.WinIcons.trash() }
      ];

      const sidebarHtml =
        '<aside class="explorer-sidebar">' +
          '<div class="explorer-side-heading">Quick access</div>' +
          sideLinks.map(function (link) {
            return (
              '<button type="button" class="explorer-side-item' + (currentFolderId === link.id ? ' active' : '') + '" data-nav="' + link.id + '">' +
                link.icon +
                '<span>' + link.label + '</span>' +
              '</button>'
            );
          }).join('') +
        '</aside>';

      const breadcrumbHtml = crumbs.map(function (c, i) {
        const sep = i > 0 ? '<span class="explorer-crumb-sep">›</span>' : '';
        return sep + '<button type="button" class="explorer-crumb" data-nav="' + c.id + '">' + escapeHtml(c.name) + '</button>';
      }).join('');

      let contentHtml = '';
      if (!items.length) {
        contentHtml =
          '<div class="explorer-empty">' +
            window.WinIcons.folderSmall() +
            '<div style="font-size:13.5px;font-weight:500;">' +
              (searchQuery.trim() ? 'No items match your search.' : (isTrash ? 'Recycle Bin is empty.' : 'This folder is empty.')) +
            '</div>' +
            (!searchQuery.trim() && !isTrash
              ? '<div style="font-size:12px;">Use New folder or New note above to add items.</div>'
              : '') +
          '</div>';
      } else if (viewMode === 'grid') {
        contentHtml =
          '<div class="explorer-grid">' +
            items.map(function (node) {
              const icon = node.type === 'folder'
                ? (node.id === 'pictures' ? window.WinIcons.picturesFolder() : window.WinIcons.folder())
                : window.WinIcons.textFile();
              return (
                '<button type="button" class="explorer-item-card' + (selectedId === node.id ? ' selected' : '') + '" data-item="' + node.id + '">' +
                  '<span class="explorer-item-icon">' + icon + '</span>' +
                  '<span class="explorer-item-name">' + escapeHtml(node.name) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>';
      } else {
        contentHtml =
          '<table class="explorer-list">' +
            '<thead><tr><th>Name</th><th>Date modified</th><th>Type</th><th>Size</th></tr></thead>' +
            '<tbody>' +
              items.map(function (node) {
                const icon = node.type === 'folder' ? window.WinIcons.folder() : window.WinIcons.textFile();
                const typeLabel = node.type === 'folder' ? 'Folder' : 'Text document';
                const sizeLabel = node.type === 'folder'
                  ? '—'
                  : window.WinStorage.formatBytes(new Blob([node.content || '']).size);
                return (
                  '<tr class="explorer-list-row' + (selectedId === node.id ? ' selected' : '') + '" data-item="' + node.id + '">' +
                    '<td><div class="explorer-list-name-cell">' + icon + '<span>' + escapeHtml(node.name) + '</span></div></td>' +
                    '<td class="explorer-list-muted">' + escapeHtml(window.WinStorage.formatRelativeTime(node.updatedAt)) + '</td>' +
                    '<td class="explorer-list-muted">' + typeLabel + '</td>' +
                    '<td class="explorer-list-muted">' + sizeLabel + '</td>' +
                  '</tr>'
                );
              }).join('') +
            '</tbody>' +
          '</table>';
      }

      const prevSearchFocused = document.activeElement && document.activeElement.id === 'exp-search-input';
      const currentNode = window.WinStorage.getNode(currentFolderId);
      const canGoUp = Boolean(currentNode && currentNode.parentId);

      hostBody.innerHTML =
        '<div class="explorer-app">' +
          '<div class="explorer-nav-bar">' +
            '<div class="explorer-nav-btns">' +
              '<button type="button" class="explorer-icon-btn" id="exp-back" title="Back" ' + (historyIndex <= 0 ? 'disabled' : '') + '>' + window.WinIcons.back() + '</button>' +
              '<button type="button" class="explorer-icon-btn" id="exp-fwd" title="Forward" ' + (historyIndex >= history.length - 1 ? 'disabled' : '') + '>' + window.WinIcons.forward() + '</button>' +
              '<button type="button" class="explorer-icon-btn" id="exp-up" title="Up one level" ' + (!canGoUp ? 'disabled' : '') + '>' + window.WinIcons.up() + '</button>' +
              '<button type="button" class="explorer-icon-btn" id="exp-refresh" title="Refresh">' + window.WinIcons.refresh() + '</button>' +
            '</div>' +
            '<div class="explorer-breadcrumbs">' + breadcrumbHtml + '</div>' +
            '<div class="explorer-search">' +
              window.WinIcons.search() +
              '<input type="text" id="exp-search-input" placeholder="Search ' + escapeHtml(currentName) + '" value="' + escapeHtml(searchQuery) + '" autocomplete="off" />' +
            '</div>' +
          '</div>' +
          '<div class="explorer-toolbar">' +
            (!isTrash
              ? '<button type="button" class="explorer-tool-btn" id="exp-new-folder">' + window.WinIcons.folderPlus() + '<span>New folder</span></button>' +
                '<button type="button" class="explorer-tool-btn" id="exp-new-note">' + window.WinIcons.filePlus() + '<span>New note</span></button>' +
                '<div class="explorer-tool-sep"></div>' +
                '<button type="button" class="explorer-tool-btn" id="exp-rename" ' + (!selectedNode || selectedNode.system ? 'disabled' : '') + '>' + window.WinIcons.rename() + '<span>Rename</span></button>' +
                '<button type="button" class="explorer-tool-btn" id="exp-delete" ' + (!selectedNode || selectedNode.system ? 'disabled' : '') + '>' + window.WinIcons.trash() + '<span>Delete</span></button>'
              : '<button type="button" class="explorer-tool-btn" id="exp-restore" ' + (!selectedNode ? 'disabled' : '') + '>' + window.WinIcons.restore() + '<span>Restore</span></button>' +
                '<button type="button" class="explorer-tool-btn" id="exp-delete" ' + (!selectedNode ? 'disabled' : '') + '>' + window.WinIcons.trash() + '<span>Delete</span></button>' +
                '<div class="explorer-tool-sep"></div>' +
                '<button type="button" class="explorer-tool-btn" id="exp-empty-bin" ' + (!items.length ? 'disabled' : '') + '><span>Empty Recycle Bin</span></button>') +
            '<div class="explorer-toolbar-spacer"></div>' +
            '<button type="button" class="explorer-icon-btn" id="exp-view-grid" title="Grid view" style="' + (viewMode === 'grid' ? 'background:var(--active-subtle);' : '') + '">' + window.WinIcons.grid() + '</button>' +
            '<button type="button" class="explorer-icon-btn" id="exp-view-list" title="List view" style="' + (viewMode === 'list' ? 'background:var(--active-subtle);' : '') + '">' + window.WinIcons.list() + '</button>' +
          '</div>' +
          '<div class="explorer-main">' +
            sidebarHtml +
            '<div class="explorer-content" id="exp-content">' + contentHtml + '</div>' +
          '</div>' +
          '<div class="explorer-statusbar">' +
            '<span>' + items.length + ' item' + (items.length === 1 ? '' : 's') + (selectedNode ? ' · 1 selected' : '') + '</span>' +
            '<span>' + (selectedNode ? escapeHtml(selectedNode.name) : escapeHtml(window.WinStorage.getPathLabel(currentFolderId))) + '</span>' +
          '</div>' +
        '</div>';

      // Bind sidebar & breadcrumbs
      hostBody.querySelectorAll('[data-nav]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          navigate(btn.getAttribute('data-nav'), false);
        });
      });

      hostBody.querySelector('#exp-back').addEventListener('click', function () {
        if (historyIndex > 0) {
          historyIndex -= 1;
          navigate(history[historyIndex], true);
        }
      });
      hostBody.querySelector('#exp-fwd').addEventListener('click', function () {
        if (historyIndex < history.length - 1) {
          historyIndex += 1;
          navigate(history[historyIndex], true);
        }
      });
      hostBody.querySelector('#exp-up').addEventListener('click', function () {
        if (currentNode && currentNode.parentId) navigate(currentNode.parentId, false);
      });
      hostBody.querySelector('#exp-refresh').addEventListener('click', render);

      const searchInput = hostBody.querySelector('#exp-search-input');
      searchInput.addEventListener('input', function () {
        searchQuery = searchInput.value;
        render();
      });
      if (prevSearchFocused) {
        searchInput.focus();
        searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
      }

      if (!isTrash) {
        hostBody.querySelector('#exp-new-folder').addEventListener('click', createFolderHere);
        hostBody.querySelector('#exp-new-note').addEventListener('click', createNoteHere);
        hostBody.querySelector('#exp-rename').addEventListener('click', function () { renameSelected(selectedNode); });
        hostBody.querySelector('#exp-delete').addEventListener('click', function () { deleteSelected(selectedNode); });
      } else {
        hostBody.querySelector('#exp-restore').addEventListener('click', function () { restoreSelected(selectedNode); });
        hostBody.querySelector('#exp-delete').addEventListener('click', function () { deleteSelected(selectedNode); });
        hostBody.querySelector('#exp-empty-bin').addEventListener('click', async function () {
          const ok = await window.WinUI.showConfirmDialog({
            title: 'Empty Recycle Bin',
            message: 'Permanently delete all ' + items.length + ' item(s)? This cannot be undone.',
            confirmLabel: 'Empty Bin',
            danger: true
          });
          if (ok) {
            window.WinStorage.emptyTrash();
            selectedId = null;
          }
        });
      }

      hostBody.querySelector('#exp-view-grid').addEventListener('click', function () {
        viewMode = 'grid';
        window.WinStorage.updateSettings({ explorerView: 'grid' });
        render();
      });
      hostBody.querySelector('#exp-view-list').addEventListener('click', function () {
        viewMode = 'list';
        window.WinStorage.updateSettings({ explorerView: 'list' });
        render();
      });

      // Content background click clears selection & context menu
      const contentEl = hostBody.querySelector('#exp-content');
      contentEl.addEventListener('click', function (ev) {
        if (!ev.target.closest('[data-item]')) {
          selectedId = null;
          render();
        }
      });

      contentEl.addEventListener('contextmenu', function (ev) {
        if (ev.target.closest('[data-item]') || isTrash) return;
        ev.preventDefault();
        window.WinUI.showContextMenu(ev.clientX, ev.clientY, [
          { label: 'New folder', icon: window.WinIcons.folderPlus(), action: createFolderHere },
          { label: 'New text note', icon: window.WinIcons.filePlus(), action: createNoteHere },
          { separator: true },
          { label: 'Refresh', icon: window.WinIcons.refresh(), action: render }
        ]);
      });

      // Bind item rows/cards
      hostBody.querySelectorAll('[data-item]').forEach(function (el) {
        const nodeId = el.getAttribute('data-item');
        el.addEventListener('click', function (ev) {
          ev.stopPropagation();
          selectedId = nodeId;
          render();
        });
        el.addEventListener('dblclick', function (ev) {
          ev.stopPropagation();
          openItem(window.WinStorage.getNode(nodeId));
        });
        el.addEventListener('contextmenu', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          selectedId = nodeId;
          const node = window.WinStorage.getNode(nodeId);
          if (!node) return;
          if (node.trashed) {
            window.WinUI.showContextMenu(ev.clientX, ev.clientY, [
              { label: 'Restore', icon: window.WinIcons.restore(), action: function () { restoreSelected(node); } },
              { label: 'Delete permanently', icon: window.WinIcons.trash(), danger: true, action: function () { deleteSelected(node); } }
            ]);
          } else {
            window.WinUI.showContextMenu(ev.clientX, ev.clientY, [
              { label: 'Open', icon: window.WinIcons.openExternal(), action: function () { openItem(node); } },
              { separator: true },
              { label: 'Rename', icon: window.WinIcons.rename(), disabled: Boolean(node.system), action: function () { renameSelected(node); } },
              { label: 'Delete', icon: window.WinIcons.trash(), danger: true, disabled: Boolean(node.system), action: function () { deleteSelected(node); } }
            ]);
          }
        });
      });
    }

    window.WinWM.openWindow({
      id: 'explorer_main',
      appId: 'explorer',
      title: 'File Explorer',
      icon: window.WinIcons.explorer(),
      width: 880,
      height: 540,
      minWidth: 520,
      minHeight: 340,
      onBeforeClose: function () {
        if (unsubFs) unsubFs();
        window.WinApps._navigateExplorer = null;
        return true;
      },
      render: function (bodyEl, rec) {
        hostBody = bodyEl;
        winRecord = rec;
        unsubFs = window.WinStorage.on('fs:change', render);
        render();
      }
    });
  }

  window.WinApps.openExplorer = openExplorer;
})();
