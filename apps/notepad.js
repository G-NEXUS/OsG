/* ==========================================================================
   WinWeb 11 — Notepad App (.txt Note Viewer & Editor)
   Saves directly to localStorage virtual filesystem.
   ========================================================================== */

(function () {
  'use strict';

  window.WinApps = window.WinApps || {};

  function openNotepad(fileId) {
    const winId = fileId ? 'notepad_' + fileId : 'notepad_scratch_' + Date.now().toString(36);
    const existing = document.querySelector('[data-win-id="' + winId + '"]');
    if (existing) {
      window.WinWM.focusWindow(winId);
      return;
    }

    let currentFileId = fileId || null;
    let initialNode = currentFileId ? window.WinStorage.getNode(currentFileId) : null;
    if (initialNode && initialNode.type !== 'file') initialNode = null;
    let savedText = initialNode ? (initialNode.content || '') : '';
    let dirty = false;
    let monoMode = false;

    window.WinWM.openWindow({
      id: winId,
      appId: 'notepad',
      title: (initialNode ? initialNode.name : 'Untitled.txt') + ' — Notepad',
      icon: window.WinIcons.notepad(),
      width: 680,
      height: 480,
      minWidth: 380,
      minHeight: 260,
      render: function (bodyEl, rec) {
        bodyEl.innerHTML =
          '<div class="notepad-app">' +
            '<div class="notepad-toolbar">' +
              '<button type="button" class="explorer-tool-btn" id="np-save">' + window.WinIcons.save() + '<span>Save</span></button>' +
              '<button type="button" class="explorer-tool-btn" id="np-save-as"><span>Save as</span></button>' +
              '<div class="explorer-tool-sep"></div>' +
              '<button type="button" class="explorer-tool-btn" id="np-new">' + window.WinIcons.filePlus() + '<span>New</span></button>' +
              '<div class="explorer-toolbar-spacer"></div>' +
              '<button type="button" class="explorer-tool-btn" id="np-font-toggle" title="Toggle monospace font">Aa</button>' +
            '</div>' +
            '<textarea class="notepad-editor" id="np-textarea" spellcheck="true" placeholder="Write your note here..."></textarea>' +
            '<div class="notepad-statusbar">' +
              '<span id="np-status-left">Saved</span>' +
              '<span id="np-status-right">0 words · 0 chars</span>' +
            '</div>' +
          '</div>';

        const textarea = bodyEl.querySelector('#np-textarea');
        const statusLeft = bodyEl.querySelector('#np-status-left');
        const statusRight = bodyEl.querySelector('#np-status-right');

        textarea.value = savedText;

        function updateTitleAndStatus() {
          const node = currentFileId ? window.WinStorage.getNode(currentFileId) : null;
          const fileName = node ? node.name : 'Untitled.txt';
          window.WinWM.updateTitle(rec.id, (dirty ? '• ' : '') + fileName + ' — Notepad');
          statusLeft.textContent = dirty
            ? 'Unsaved changes'
            : (node ? 'Saved in ' + window.WinStorage.getPathLabel(node.parentId) : 'New note');

          const text = textarea.value;
          const chars = text.length;
          const words = text.trim() ? text.trim().split(/\s+/).length : 0;
          statusRight.textContent = words + ' word' + (words === 1 ? '' : 's') + ' · ' + chars + ' char' + (chars === 1 ? '' : 's');
        }

        async function saveFile() {
          if (!currentFileId) {
            return saveAsFile();
          }
          const res = window.WinStorage.updateFileContent(currentFileId, textarea.value);
          if (res && res.ok) {
            savedText = textarea.value;
            dirty = false;
            updateTitleAndStatus();
            window.WinUI.showToast('Note saved.');
          } else {
            window.WinUI.showToast((res && res.error) || 'Could not save note.');
          }
        }

        async function saveAsFile() {
          const existingNode = currentFileId ? window.WinStorage.getNode(currentFileId) : null;
          const suggested = existingNode ? existingNode.name : 'New Note.txt';
          const name = await window.WinUI.showPromptDialog({
            title: 'Save Note',
            message: 'Saved in your Notes folder (and accessible in File Explorer).',
            initialValue: suggested,
            selectBeforeExt: true,
            confirmLabel: 'Save'
          });
          if (!name) return;
          const targetParent = existingNode ? existingNode.parentId : 'notes';
          const created = window.WinStorage.createTextFile(targetParent, name, textarea.value);
          currentFileId = created.id;
          savedText = textarea.value;
          dirty = false;
          updateTitleAndStatus();
          window.WinUI.showToast('Saved "' + created.name + '".');
        }

        textarea.addEventListener('input', function () {
          dirty = textarea.value !== savedText;
          updateTitleAndStatus();
        });

        textarea.addEventListener('keydown', function (ev) {
          if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 's') {
            ev.preventDefault();
            saveFile();
          }
        });

        bodyEl.querySelector('#np-save').addEventListener('click', saveFile);
        bodyEl.querySelector('#np-save-as').addEventListener('click', saveAsFile);
        bodyEl.querySelector('#np-new').addEventListener('click', function () {
          openNotepad(null);
        });

        bodyEl.querySelector('#np-font-toggle').addEventListener('click', function () {
          monoMode = !monoMode;
          textarea.classList.toggle('mono', monoMode);
        });

        updateTitleAndStatus();
        setTimeout(function () { textarea.focus(); }, 60);
      }
    });
  }

  window.WinApps.openNotepad = openNotepad;
})();
