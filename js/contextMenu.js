/* ==========================================================================
   WinWeb 11 — Context Menus, Fluent Dialog Modals & Toast Notifications
   No window.alert / window.confirm / window.prompt anywhere.
   ========================================================================== */

(function () {
  'use strict';

  let activeMenu = null;

  function closeContextMenu() {
    if (activeMenu && activeMenu.parentNode) {
      activeMenu.parentNode.removeChild(activeMenu);
    }
    activeMenu = null;
  }

  function showContextMenu(x, y, items) {
    closeContextMenu();
    if (!items || !items.length) return;

    const menu = document.createElement('div');
    menu.className = 'context-menu';
    menu.setAttribute('role', 'menu');

    items.forEach(function (entry) {
      if (entry.separator) {
        const sep = document.createElement('div');
        sep.className = 'ctx-separator';
        menu.appendChild(sep);
        return;
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ctx-item' + (entry.danger ? ' danger' : '');
      btn.setAttribute('role', 'menuitem');
      if (entry.disabled) btn.disabled = true;

      const iconWrap = document.createElement('span');
      iconWrap.className = 'ctx-item-icon';
      iconWrap.innerHTML = entry.icon || '';
      btn.appendChild(iconWrap);

      const label = document.createElement('span');
      label.textContent = entry.label;
      btn.appendChild(label);

      if (entry.shortcut) {
        const sc = document.createElement('span');
        sc.className = 'ctx-item-shortcut';
        sc.textContent = entry.shortcut;
        btn.appendChild(sc);
      }

      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        closeContextMenu();
        if (typeof entry.action === 'function') entry.action();
      });

      menu.appendChild(btn);
    });

    document.body.appendChild(menu);
    activeMenu = menu;

    // Keep menu inside viewport
    const rect = menu.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - 8;
    const maxY = window.innerHeight - rect.height - 54;
    menu.style.left = Math.max(8, Math.min(x, maxX)) + 'px';
    menu.style.top = Math.max(8, Math.min(y, maxY)) + 'px';
  }

  document.addEventListener('pointerdown', function (ev) {
    if (activeMenu && !activeMenu.contains(ev.target)) {
      closeContextMenu();
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      closeContextMenu();
    }
  });

  window.addEventListener('resize', closeContextMenu);

  /* ---- In-App Fluent Prompt Dialog ---- */
  function showPromptDialog(options) {
    return new Promise(function (resolve) {
      const backdrop = document.createElement('div');
      backdrop.className = 'os-dialog-backdrop';

      const dialog = document.createElement('div');
      dialog.className = 'os-dialog';
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');

      dialog.innerHTML =
        '<div class="os-dialog-body">' +
          '<h3 class="os-dialog-title"></h3>' +
          (options.message ? '<p class="os-dialog-message"></p>' : '') +
          '<input type="text" class="win-input" />' +
        '</div>' +
        '<div class="os-dialog-footer">' +
          '<button type="button" class="win-btn" data-action="cancel">Cancel</button>' +
          '<button type="button" class="win-btn win-btn-primary" data-action="ok"></button>' +
        '</div>';

      dialog.querySelector('.os-dialog-title').textContent = options.title || 'Enter name';
      if (options.message) {
        dialog.querySelector('.os-dialog-message').textContent = options.message;
      }
      const input = dialog.querySelector('input');
      input.value = options.initialValue || '';
      input.placeholder = options.placeholder || '';
      dialog.querySelector('[data-action="ok"]').textContent = options.confirmLabel || 'Save';

      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);

      function cleanup(val) {
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        resolve(val);
      }

      dialog.querySelector('[data-action="cancel"]').addEventListener('click', function () { cleanup(null); });
      dialog.querySelector('[data-action="ok"]').addEventListener('click', function () {
        const trimmed = input.value.trim();
        cleanup(trimmed ? trimmed : null);
      });

      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) cleanup(null);
      });

      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          const trimmed = input.value.trim();
          cleanup(trimmed ? trimmed : null);
        } else if (ev.key === 'Escape') {
          ev.preventDefault();
          cleanup(null);
        }
      });

      setTimeout(function () {
        input.focus();
        const dotIdx = input.value.lastIndexOf('.');
        if (dotIdx > 0 && options.selectBeforeExt) {
          input.setSelectionRange(0, dotIdx);
        } else {
          input.select();
        }
      }, 20);
    });
  }

  /* ---- In-App Fluent Confirm Dialog ---- */
  function showConfirmDialog(options) {
    return new Promise(function (resolve) {
      const backdrop = document.createElement('div');
      backdrop.className = 'os-dialog-backdrop';

      const dialog = document.createElement('div');
      dialog.className = 'os-dialog';
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');

      const okClass = options.danger ? 'win-btn win-btn-danger' : 'win-btn win-btn-primary';
      dialog.innerHTML =
        '<div class="os-dialog-body">' +
          '<h3 class="os-dialog-title"></h3>' +
          '<p class="os-dialog-message"></p>' +
        '</div>' +
        '<div class="os-dialog-footer">' +
          '<button type="button" class="win-btn" data-action="cancel">Cancel</button>' +
          '<button type="button" class="' + okClass + '" data-action="ok"></button>' +
        '</div>';

      dialog.querySelector('.os-dialog-title').textContent = options.title || 'Confirm';
      dialog.querySelector('.os-dialog-message').textContent = options.message || '';
      dialog.querySelector('[data-action="ok"]').textContent = options.confirmLabel || 'Confirm';

      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);

      function cleanup(val) {
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        resolve(val);
      }

      dialog.querySelector('[data-action="cancel"]').addEventListener('click', function () { cleanup(false); });
      dialog.querySelector('[data-action="ok"]').addEventListener('click', function () { cleanup(true); });
      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) cleanup(false);
      });
      dialog.querySelector('[data-action="ok"]').focus();
    });
  }

  /* ---- Subtle Toast Notification ---- */
  function showToast(message) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = message;
    container.appendChild(item);

    setTimeout(function () {
      item.style.opacity = '0';
      item.style.transform = 'translateY(8px)';
      item.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 200);
    }, 2800);
  }

  window.WinUI = {
    showContextMenu: showContextMenu,
    closeContextMenu: closeContextMenu,
    showPromptDialog: showPromptDialog,
    showConfirmDialog: showConfirmDialog,
    showToast: showToast
  };
})();
