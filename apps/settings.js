/* ==========================================================================
   WinWeb 11 — Settings App
   Light/Dark Mode, Wallpapers (built-in + custom upload), Accent Colors,
   System preferences, and portable .json Backup Export / Import / Reset.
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

  function openSettings(initialPage) {
    const startPage = initialPage || 'personalization';
    const existing = document.querySelector('[data-win-id="settings_main"]');
    if (existing) {
      window.WinWM.focusWindow('settings_main');
      if (typeof window.WinApps._setSettingsPage === 'function') {
        window.WinApps._setSettingsPage(startPage);
      }
      return;
    }

    let currentPage = startPage;
    let feedback = null; // { text, isError }
    let hostBody = null;
    let unsubSettings = null;
    let unsubFs = null;

    window.WinApps._setSettingsPage = function (page) {
      currentPage = page;
      feedback = null;
      render();
    };

    function renderSystemPage(s) {
      return (
        '<h1 class="settings-page-title">System</h1>' +
        '<div class="settings-card settings-card-col">' +
          '<div class="settings-card-info">' +
            '<span class="settings-card-icon">' + window.WinIcons.sun() + '</span>' +
            '<div>' +
              '<div class="settings-card-title">Display brightness</div>' +
              '<div class="settings-card-desc">Adjust the screen dimming overlay directly from here or Quick Settings.</div>' +
            '</div>' +
          '</div>' +
          '<div class="qs-slider-row">' +
            '<input type="range" class="win-range" id="st-brightness" min="30" max="100" value="' + s.brightness + '" />' +
            '<span class="qs-slider-val">' + s.brightness + '%</span>' +
          '</div>' +
        '</div>' +
        '<div class="settings-card">' +
          '<div class="settings-card-info">' +
            '<span class="settings-card-icon">' + window.WinIcons.nightLight() + '</span>' +
            '<div>' +
              '<div class="settings-card-title">Night light</div>' +
              '<div class="settings-card-desc">Apply a gentle warm tint to reduce eye strain.</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="win-btn' + (s.nightLight ? ' win-btn-primary' : '') + '" id="st-nightlight">' +
            (s.nightLight ? 'On' : 'Off') +
          '</button>' +
        '</div>' +
        '<div class="settings-card settings-card-col">' +
          '<div class="settings-card-info">' +
            '<span class="settings-card-icon">' + window.WinIcons.monitor() + '</span>' +
            '<div>' +
              '<div class="settings-card-title">Profile display name</div>' +
              '<div class="settings-card-desc">Shown on the Start menu and Settings sidebar.</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;">' +
            '<input type="text" class="win-input" id="st-username" value="' + escapeHtml(s.userName || 'Portable User') + '" maxlength="32" />' +
            '<button type="button" class="win-btn win-btn-primary" id="st-save-name">Save</button>' +
          '</div>' +
        '</div>' +
        '<div class="settings-section-label">About this desktop</div>' +
        '<div class="settings-card">' +
          '<div class="settings-card-info">' +
            '<span class="settings-card-icon">' + window.WinIcons.gearOutline() + '</span>' +
            '<div>' +
              '<div class="settings-card-title">G-Nexus Portable Desktop</div>' +
              '<div class="settings-card-desc">Pure HTML, CSS, and vanilla JavaScript · Runs offline directly from index.html</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    function renderPersonalizationPage(s) {
      const wallpapers = window.WinStorage.getAllWallpapers();
      const accents = window.WinStorage.ACCENT_PALETTE;

      return (
        '<h1 class="settings-page-title">Personalization</h1>' +
        '<div class="settings-section-label" style="margin-top:0;">Choose your mode</div>' +
        '<div class="theme-options">' +
          '<button type="button" class="theme-choice' + (s.theme === 'light' ? ' active' : '') + '" data-theme-opt="light">' +
            '<div class="theme-preview theme-preview-light"><div class="theme-preview-win"></div><div class="theme-preview-bar"></div></div>' +
            '<span class="theme-choice-label">Light</span>' +
          '</button>' +
          '<button type="button" class="theme-choice' + (s.theme === 'dark' ? ' active' : '') + '" data-theme-opt="dark">' +
            '<div class="theme-preview theme-preview-dark"><div class="theme-preview-win"></div><div class="theme-preview-bar"></div></div>' +
            '<span class="theme-choice-label">Dark</span>' +
          '</button>' +
        '</div>' +
        '<div class="settings-section-label">Accent color</div>' +
        '<div class="settings-card">' +
          '<div class="accent-swatches">' +
            accents.map(function (a) {
              const color = s.theme === 'dark' ? a.dark : a.light;
              return (
                '<button type="button" class="accent-swatch' + (s.accent === a.id ? ' active' : '') + '" data-accent="' + a.id + '" title="' + a.name + '" aria-label="' + a.name + '" style="background:' + color + ';"></button>'
              );
            }).join('') +
          '</div>' +
          '<span style="font-size:12px;color:var(--text-secondary);">Applied to active highlights</span>' +
        '</div>' +
        '<div class="settings-section-label">Desktop wallpaper</div>' +
        '<div class="wallpaper-grid">' +
          wallpapers.map(function (wp) {
            return (
              '<button type="button" class="wallpaper-card' + (s.wallpaper === wp.id ? ' active' : '') + '" data-wp="' + wp.id + '">' +
                '<div class="wallpaper-thumb" style="background-image:url(\'' + wp.url + '\'), var(--wallpaper-fallback);"></div>' +
                '<span class="wallpaper-name">' + escapeHtml(wp.name) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>' +
        '<div class="settings-card" style="margin-top:12px;">' +
          '<div class="settings-card-info">' +
            '<span class="settings-card-icon">' + window.WinIcons.image() + '</span>' +
            '<div>' +
              '<div class="settings-card-title">Use your own image</div>' +
              '<div class="settings-card-desc">Add a local picture from your computer or USB drive (recommended under 1.5 MB).</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="win-btn" id="st-upload-wp">Browse photo</button>' +
          '<input type="file" id="st-wp-file" accept="image/*" class="hidden" />' +
        '</div>' +
        (feedback ? '<div class="settings-feedback' + (feedback.isError ? ' error' : '') + '" style="margin-top:10px;">' + escapeHtml(feedback.text) + '</div>' : '')
      );
    }

    function renderBackupPage() {
      const stats = window.WinStorage.getStorageStats();
      return (
        '<h1 class="settings-page-title">Storage &amp; Backup</h1>' +
        '<div class="settings-card settings-card-col">' +
          '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;">' +
            '<div class="settings-card-title">Browser localStorage usage</div>' +
            '<div class="tabular-nums" style="font-size:12.5px;color:var(--text-secondary);">' +
              window.WinStorage.formatBytes(stats.usedBytes) + ' of ~5.00 MB' +
            '</div>' +
          '</div>' +
          '<div class="storage-bar-track"><div class="storage-bar-fill" style="width:' + stats.percent.toFixed(1) + '%;"></div></div>' +
          '<div style="font-size:12px;color:var(--text-secondary);">' +
            stats.folderCount + ' folders · ' + stats.fileCount + ' text notes · ' + stats.trashCount + ' in Recycle Bin' +
          '</div>' +
        '</div>' +
        '<div class="settings-section-label">Move safely between computers</div>' +
        '<div class="settings-card">' +
          '<div class="settings-card-info">' +
            '<span class="settings-card-icon">' + window.WinIcons.download() + '</span>' +
            '<div>' +
              '<div class="settings-card-title">Export .json backup</div>' +
              '<div class="settings-card-desc">Download all virtual folders, .txt notes, theme, and wallpaper settings onto your USB drive.</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="win-btn win-btn-primary" id="st-export-btn">' + window.WinIcons.download() + '<span>Export backup</span></button>' +
        '</div>' +
        '<div class="settings-card">' +
          '<div class="settings-card-info">' +
            '<span class="settings-card-icon">' + window.WinIcons.upload() + '</span>' +
            '<div>' +
              '<div class="settings-card-title">Import .json backup</div>' +
              '<div class="settings-card-desc">Restore your saved desktop, files, and preferences from a previously exported .json file.</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="win-btn" id="st-import-btn">' + window.WinIcons.upload() + '<span>Import backup</span></button>' +
          '<input type="file" id="st-import-file" accept=".json,application/json" class="hidden" />' +
        '</div>' +
        (feedback ? '<div class="settings-feedback' + (feedback.isError ? ' error' : '') + '" style="margin:10px 0;">' + escapeHtml(feedback.text) + '</div>' : '') +
        '<div class="settings-section-label">Reset</div>' +
        '<div class="settings-card">' +
          '<div class="settings-card-info">' +
            '<span class="settings-card-icon">' + window.WinIcons.trash() + '</span>' +
            '<div>' +
              '<div class="settings-card-title">Reset desktop to defaults</div>' +
              '<div class="settings-card-desc">Clears saved files, custom wallpapers, and settings in this browser.</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="win-btn win-btn-danger" id="st-reset-btn">Reset</button>' +
        '</div>'
      );
    }

    function render() {
      if (!hostBody) return;
      const s = window.WinStorage.getSettings();
      const initials = (s.userName || 'PU')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(function (p) { return p[0].toUpperCase(); })
        .join('');

      let mainHtml = '';
      if (currentPage === 'system') mainHtml = renderSystemPage(s);
      else if (currentPage === 'backup') mainHtml = renderBackupPage();
      else mainHtml = renderPersonalizationPage(s);

      hostBody.innerHTML =
        '<div class="settings-app">' +
          '<aside class="settings-sidebar">' +
            '<div class="settings-profile">' +
              '<div class="settings-avatar">' + escapeHtml(initials) + '</div>' +
              '<div style="min-width:0;">' +
                '<div class="settings-profile-name" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(s.userName || 'Portable User') + '</div>' +
                '<div class="settings-profile-sub">Local account</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="settings-nav-btn' + (currentPage === 'system' ? ' active' : '') + '" data-page="system">' +
              window.WinIcons.monitor() + '<span>System</span>' +
            '</button>' +
            '<button type="button" class="settings-nav-btn' + (currentPage === 'personalization' ? ' active' : '') + '" data-page="personalization">' +
              window.WinIcons.palette() + '<span>Personalization</span>' +
            '</button>' +
            '<button type="button" class="settings-nav-btn' + (currentPage === 'backup' ? ' active' : '') + '" data-page="backup">' +
              window.WinIcons.database() + '<span>Storage &amp; Backup</span>' +
            '</button>' +
          '</aside>' +
          '<div class="settings-content">' + mainHtml + '</div>' +
        '</div>';

      hostBody.querySelectorAll('[data-page]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          currentPage = btn.getAttribute('data-page');
          feedback = null;
          render();
        });
      });

      if (currentPage === 'system') {
        const bEl = hostBody.querySelector('#st-brightness');
        bEl.addEventListener('input', function () {
          window.WinStorage.updateSettings({ brightness: Number(bEl.value) });
        });
        hostBody.querySelector('#st-nightlight').addEventListener('click', function () {
          window.WinStorage.updateSettings({ nightLight: !window.WinStorage.getSettings().nightLight });
        });
        hostBody.querySelector('#st-save-name').addEventListener('click', function () {
          const val = hostBody.querySelector('#st-username').value.trim();
          if (val) {
            window.WinStorage.updateSettings({ userName: val });
            window.WinUI.showToast('Profile name updated.');
          }
        });
      }

      if (currentPage === 'personalization') {
        hostBody.querySelectorAll('[data-theme-opt]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const nextTheme = btn.getAttribute('data-theme-opt');
            const cur = window.WinStorage.getSettings();
            const patch = { theme: nextTheme };
            if (cur.autoThemeWallpaper && (cur.wallpaper === 'electric-nexus' || cur.wallpaper === 'bloom-light' || cur.wallpaper === 'bloom-dark')) {
              patch.wallpaper = nextTheme === 'dark' ? 'electric-nexus' : 'bloom-light';
            }
            feedback = null;
            window.WinStorage.updateSettings(patch);
          });
        });

        hostBody.querySelectorAll('[data-accent]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            feedback = null;
            window.WinStorage.updateSettings({ accent: btn.getAttribute('data-accent') });
          });
        });

        hostBody.querySelectorAll('[data-wp]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            feedback = null;
            window.WinStorage.updateSettings({ wallpaper: btn.getAttribute('data-wp') });
          });
        });

        const fileInput = hostBody.querySelector('#st-wp-file');
        hostBody.querySelector('#st-upload-wp').addEventListener('click', function () {
          fileInput.click();
        });
        fileInput.addEventListener('change', function () {
          const file = fileInput.files && fileInput.files[0];
          if (!file) return;
          if (file.size > 2.2 * 1024 * 1024) {
            feedback = { text: 'Please choose an image smaller than 2.2 MB so it fits in localStorage.', isError: true };
            render();
            return;
          }
          const reader = new FileReader();
          reader.onload = function () {
            const cur = window.WinStorage.getSettings();
            const customId = 'custom_' + Date.now().toString(36);
            const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 22) || 'Custom Photo';
            const nextList = (cur.customWallpapers || []).slice(-3).concat([{ id: customId, name: cleanName, url: String(reader.result) }]);
            const res = window.WinStorage.updateSettings({ customWallpapers: nextList, wallpaper: customId });
            if (res.ok) {
              feedback = { text: 'Custom wallpaper saved and applied.', isError: false };
            } else {
              feedback = { text: res.error, isError: true };
            }
            render();
          };
          reader.readAsDataURL(file);
        });
      }

      if (currentPage === 'backup') {
        hostBody.querySelector('#st-export-btn').addEventListener('click', function () {
          const fileName = window.WinStorage.exportBackup();
          feedback = { text: 'Exported ' + fileName + ' successfully.', isError: false };
          render();
        });

        const importInput = hostBody.querySelector('#st-import-file');
        hostBody.querySelector('#st-import-btn').addEventListener('click', function () {
          importInput.click();
        });
        importInput.addEventListener('change', function () {
          const file = importInput.files && importInput.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = function () {
            const res = window.WinStorage.importBackup(String(reader.result || ''));
            if (res.ok) {
              feedback = { text: 'Backup restored. All files, settings, and wallpapers are up to date.', isError: false };
              window.WinUI.showToast('Backup imported successfully.');
            } else {
              feedback = { text: res.error || 'Could not import backup file.', isError: true };
            }
            render();
          };
          reader.readAsText(file);
        });

        hostBody.querySelector('#st-reset-btn').addEventListener('click', async function () {
          const ok = await window.WinUI.showConfirmDialog({
            title: 'Reset to Defaults',
            message: 'This will remove all virtual folders, notes, and custom wallpapers saved in this browser. Export a .json backup first if you want to keep them.',
            confirmLabel: 'Reset everything',
            danger: true
          });
          if (ok) {
            window.WinStorage.resetAll();
            feedback = { text: 'Desktop reset to default state.', isError: false };
            window.WinUI.showToast('Desktop reset to defaults.');
            render();
          }
        });
      }
    }

    window.WinWM.openWindow({
      id: 'settings_main',
      appId: 'settings',
      title: 'Settings',
      icon: window.WinIcons.settings(),
      width: 820,
      height: 560,
      minWidth: 500,
      minHeight: 360,
      onBeforeClose: function () {
        if (unsubSettings) unsubSettings();
        if (unsubFs) unsubFs();
        window.WinApps._setSettingsPage = null;
        return true;
      },
      render: function (bodyEl) {
        hostBody = bodyEl;
        unsubSettings = window.WinStorage.on('settings:change', render);
        unsubFs = window.WinStorage.on('fs:change', function () {
          if (currentPage === 'backup') render();
        });
        render();
      }
    });
  }

  window.WinApps.openSettings = openSettings;
})();
