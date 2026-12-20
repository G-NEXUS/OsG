/* ==========================================================================
   WinWeb 11 — Desktop Surface, Icons, Marquee Selection & Context Menu
   ========================================================================== */

(function () {
  'use strict';

  let selectedKey = null;

  function getStaticIcons() {
    return [
      {
        key: 'app:thispc',
        label: 'This PC',
        icon: window.WinIcons.thisPc(),
        onOpen: function () { window.WinApps.openExplorer('root'); }
      },
      {
        key: 'app:explorer',
        label: 'File Explorer',
        icon: window.WinIcons.explorer(),
        onOpen: function () { window.WinApps.openExplorer('desktop'); }
      },
      {
        key: 'app:notepad',
        label: 'Notepad',
        icon: window.WinIcons.notepad(),
        onOpen: function () { window.WinApps.openNotepad(); }
      },
      {
        key: 'app:settings',
        label: 'Settings',
        icon: window.WinIcons.settings(),
        onOpen: function () { window.WinApps.openSettings('personalization'); }
      },
      {
        key: 'app:ashley',
        label: 'Ashley',
        icon: window.WinIcons.ashleyOrb(),
        onOpen: function () { window.WinApps.openAshley(); }
      },
      {
        key: 'app:recycle',
        label: 'Recycle Bin',
        icon: window.WinIcons.recycleBin(),
        onOpen: function () { window.WinApps.openExplorer('trash'); }
      }
    ];
  }

  function renderDesktop(animateRefresh) {
    const grid = document.getElementById('desktop-icons-grid');
    if (!grid) return;

    if (animateRefresh) {
      grid.classList.remove('refreshing');
      void grid.offsetWidth;
      grid.classList.add('refreshing');
    }

    grid.innerHTML = '';

    const staticIcons = getStaticIcons();
    const userNodes = window.WinStorage.getChildren('desktop');

    const allItems = staticIcons.concat(
      userNodes.map(function (node) {
        return {
          key: 'node:' + node.id,
          node: node,
          label: node.name,
          icon: node.type === 'folder' ? window.WinIcons.folder() : window.WinIcons.textFile(),
          onOpen: function () {
            if (node.type === 'folder') {
              window.WinApps.openExplorer(node.id);
            } else {
              window.WinApps.openNotepad(node.id);
            }
          }
        };
      })
    );

    allItems.forEach(function (item) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'desktop-icon' + (selectedKey === item.key ? ' selected' : '');
      btn.dataset.key = item.key;

      btn.innerHTML =
        '<span class="desktop-icon-glyph">' + item.icon + '</span>' +
        '<span class="desktop-icon-label"></span>';
      btn.querySelector('.desktop-icon-label').textContent = item.label;

      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        selectedKey = item.key;
        updateSelectionClasses();
      });

      btn.addEventListener('dblclick', function (ev) {
        ev.stopPropagation();
        item.onOpen();
      });

      btn.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          item.onOpen();
        } else if (ev.key === 'F2' && item.node) {
          ev.preventDefault();
          promptRename(item.node);
        } else if (ev.key === 'Delete' && item.node) {
          ev.preventDefault();
          moveDesktopNodeToTrash(item.node);
        }
      });

      btn.addEventListener('contextmenu', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        selectedKey = item.key;
        updateSelectionClasses();

        if (item.node) {
          window.WinUI.showContextMenu(ev.clientX, ev.clientY, [
            { label: 'Open', icon: window.WinIcons.openExternal(), action: item.onOpen },
            { separator: true },
            { label: 'Rename', icon: window.WinIcons.rename(), shortcut: 'F2', action: function () { promptRename(item.node); } },
            { label: 'Delete', icon: window.WinIcons.trash(), shortcut: 'Del', danger: true, action: function () { moveDesktopNodeToTrash(item.node); } }
          ]);
        } else if (item.key === 'app:recycle') {
          const trashCount = window.WinStorage.getTrashCount();
          window.WinUI.showContextMenu(ev.clientX, ev.clientY, [
            { label: 'Open', icon: window.WinIcons.openExternal(), action: item.onOpen },
            { separator: true },
            {
              label: 'Empty Recycle Bin',
              icon: window.WinIcons.trash(),
              danger: true,
              disabled: trashCount === 0,
              action: async function () {
                const ok = await window.WinUI.showConfirmDialog({
                  title: 'Empty Recycle Bin',
                  message: 'Permanently delete ' + trashCount + ' item(s)? This cannot be undone.',
                  confirmLabel: 'Empty Bin',
                  danger: true
                });
                if (ok) {
                  window.WinStorage.emptyTrash();
                  window.WinUI.showToast('Recycle Bin emptied.');
                }
              }
            }
          ]);
        } else {
          window.WinUI.showContextMenu(ev.clientX, ev.clientY, [
            { label: 'Open', icon: window.WinIcons.openExternal(), action: item.onOpen }
          ]);
        }
      });

      grid.appendChild(btn);
    });
  }

  function updateSelectionClasses() {
    document.querySelectorAll('.desktop-icon').forEach(function (el) {
      el.classList.toggle('selected', el.dataset.key === selectedKey);
    });
  }

  async function promptRename(node) {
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

  function moveDesktopNodeToTrash(node) {
    window.WinStorage.moveToTrash(node.id);
    window.WinUI.showToast('Moved "' + node.name + '" to Recycle Bin.');
  }

  function cycleWallpaper() {
    const all = window.WinStorage.getAllWallpapers();
    if (!all.length) return;
    const currentId = window.WinStorage.getSettings().wallpaper;
    const idx = all.findIndex(function (w) { return w.id === currentId; });
    const next = all[(idx + 1) % all.length];
    window.WinStorage.updateSettings({ wallpaper: next.id });
    window.WinUI.showToast('Wallpaper changed to ' + next.name);
  }

  function bindDesktopEvents() {
    const area = document.getElementById('desktop-area');
    if (!area) return;

    area.addEventListener('click', function () {
      selectedKey = null;
      updateSelectionClasses();
    });

    // Right-click desktop context menu (Refresh, New Folder, New Note, Change Wallpaper, Settings)
    area.addEventListener('contextmenu', function (ev) {
      ev.preventDefault();
      selectedKey = null;
      updateSelectionClasses();

      window.WinUI.showContextMenu(ev.clientX, ev.clientY, [
        {
          label: 'Refresh',
          icon: window.WinIcons.refresh(),
          action: function () { renderDesktop(true); }
        },
        { separator: true },
        {
          label: 'New Folder',
          icon: window.WinIcons.folderPlus(),
          action: async function () {
            const name = await window.WinUI.showPromptDialog({
              title: 'New Folder',
              initialValue: 'New folder',
              confirmLabel: 'Create'
            });
            if (name) {
              const created = window.WinStorage.createFolder('desktop', name);
              selectedKey = 'node:' + created.id;
              renderDesktop(false);
            }
          }
        },
        {
          label: 'New Text Note',
          icon: window.WinIcons.filePlus(),
          action: async function () {
            const name = await window.WinUI.showPromptDialog({
              title: 'New Text Note',
              initialValue: 'New Note.txt',
              selectBeforeExt: true,
              confirmLabel: 'Create'
            });
            if (name) {
              const created = window.WinStorage.createTextFile('desktop', name, '');
              selectedKey = 'node:' + created.id;
              renderDesktop(false);
              window.WinApps.openNotepad(created.id);
            }
          }
        },
        { separator: true },
        {
          label: 'Change Wallpaper',
          icon: window.WinIcons.image(),
          action: cycleWallpaper
        },
        {
          label: 'Personalize',
          icon: window.WinIcons.palette(),
          action: function () { window.WinApps.openSettings('personalization'); }
        }
      ]);
    });

    // Subtle marquee selection box on desktop drag
    area.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0 || ev.target !== area) return;
      const startX = ev.clientX;
      const startY = ev.clientY;
      let box = null;

      function onMove(moveEv) {
        const dx = moveEv.clientX - startX;
        const dy = moveEv.clientY - startY;
        if (!box && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
          box = document.createElement('div');
          box.className = 'selection-box';
          document.body.appendChild(box);
        }
        if (!box) return;
        const left = Math.min(startX, moveEv.clientX);
        const top = Math.min(startY, moveEv.clientY);
        box.style.left = left + 'px';
        box.style.top = top + 'px';
        box.style.width = Math.abs(dx) + 'px';
        box.style.height = Math.abs(dy) + 'px';
      }

      function onUp() {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        if (box && box.parentNode) box.parentNode.removeChild(box);
      }

      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
    });
  }

  function init() {
    renderDesktop(false);
    bindDesktopEvents();
    window.WinStorage.on('fs:change', function () { renderDesktop(false); });
  }

  window.WinDesktop = {
    init: init,
    refresh: function () { renderDesktop(true); },
    cycleWallpaper: cycleWallpaper
  };
})();
