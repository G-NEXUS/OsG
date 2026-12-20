/* ==========================================================================
   WinWeb 11 — Centered Taskbar, System Tray, Quick Settings & Live Clock
   ========================================================================== */

(function () {
  'use strict';

  let calYear;
  let calMonth;

  function closeAllFlyouts(exceptId) {
    if (exceptId !== 'start-menu') {
      window.WinStartMenu.close();
    }
    if (exceptId !== 'quick-settings') {
      const qs = document.getElementById('quick-settings');
      if (qs) qs.classList.remove('open');
      const btn = document.getElementById('tray-qs-btn');
      if (btn) btn.classList.remove('active');
    }
    if (exceptId !== 'calendar-flyout') {
      const cal = document.getElementById('calendar-flyout');
      if (cal) cal.classList.remove('open');
      const btn = document.getElementById('tray-clock-btn');
      if (btn) btn.classList.remove('active');
    }
    if (exceptId !== 'ashley-overlay' && window.WinAshley && window.WinAshley.isOpen()) {
      window.WinAshley.close();
    }
  }

  function renderTaskbar() {
    const bar = document.getElementById('taskbar');
    if (!bar) return;

    bar.innerHTML =
      '<div class="taskbar-left"></div>' +
      '<div class="taskbar-center">' +
        '<button type="button" class="taskbar-btn" id="tb-start-btn" title="G-Nexus" aria-label="G-Nexus Start">' +
          window.WinIcons.windowsLogo() +
        '</button>' +
        '<button type="button" class="taskbar-search" id="tb-search-btn" title="Search apps and files" aria-label="Search">' +
          window.WinIcons.search() +
          '<span>Search</span>' +
        '</button>' +
        '<button type="button" class="taskbar-btn" data-app="explorer" id="tb-app-explorer" title="File Explorer" aria-label="File Explorer">' +
          window.WinIcons.explorer() +
        '</button>' +
        '<button type="button" class="taskbar-btn" data-app="notepad" id="tb-app-notepad" title="Notepad" aria-label="Notepad">' +
          window.WinIcons.notepad() +
        '</button>' +
        '<button type="button" class="taskbar-btn" data-app="settings" id="tb-app-settings" title="Settings" aria-label="Settings">' +
          window.WinIcons.settings() +
        '</button>' +
        '<button type="button" class="taskbar-btn" id="tb-app-ashley" title="Ashley AI (Alt+A)" aria-label="Ashley AI Assistant">' +
          '<span class="ashley-orb-mini" aria-hidden="true"></span>' +
        '</button>' +
      '</div>' +
      '<div class="taskbar-right">' +
        '<button type="button" class="tray-btn tray-icons-group" id="tray-qs-btn" title="Quick Settings" aria-label="Quick Settings">' +
          '<span id="tray-wifi-icon">' + window.WinIcons.wifi() + '</span>' +
          '<span id="tray-vol-icon">' + window.WinIcons.volume() + '</span>' +
          '<span id="tray-bat-icon">' + window.WinIcons.battery() + '</span>' +
        '</button>' +
        '<button type="button" class="tray-btn tray-clock" id="tray-clock-btn" title="Date and time" aria-label="Date and time">' +
          '<span class="tray-clock-time" id="tray-time">--:--</span>' +
          '<span class="tray-clock-date" id="tray-date">--/--/----</span>' +
        '</button>' +
        '<button type="button" class="taskbar-show-desktop" id="tb-show-desktop" title="Show desktop" aria-label="Show desktop"></button>' +
      '</div>';

    document.getElementById('tb-start-btn').addEventListener('click', function (ev) {
      ev.stopPropagation();
      const willOpen = !window.WinStartMenu.isOpen();
      closeAllFlyouts(willOpen ? 'start-menu' : '');
      if (willOpen) window.WinStartMenu.open(false);
    });

    document.getElementById('tb-search-btn').addEventListener('click', function (ev) {
      ev.stopPropagation();
      closeAllFlyouts('start-menu');
      window.WinStartMenu.open(true);
    });

    document.getElementById('tb-app-explorer').addEventListener('click', function () {
      window.WinWM.toggleAppFromTaskbar('explorer', function () { window.WinApps.openExplorer('desktop'); });
    });
    document.getElementById('tb-app-notepad').addEventListener('click', function () {
      window.WinWM.toggleAppFromTaskbar('notepad', function () { window.WinApps.openNotepad(); });
    });
    document.getElementById('tb-app-settings').addEventListener('click', function () {
      window.WinWM.toggleAppFromTaskbar('settings', function () { window.WinApps.openSettings('personalization'); });
    });
    document.getElementById('tb-app-ashley').addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (window.WinAshley) {
        const willOpen = !window.WinAshley.isOpen();
        closeAllFlyouts(willOpen ? 'ashley-overlay' : '');
        if (willOpen) window.WinAshley.open(false);
      }
    });

    document.getElementById('tray-qs-btn').addEventListener('click', function (ev) {
      ev.stopPropagation();
      const qs = document.getElementById('quick-settings');
      const willOpen = !qs.classList.contains('open');
      closeAllFlyouts(willOpen ? 'quick-settings' : '');
      qs.classList.toggle('open', willOpen);
      this.classList.toggle('active', willOpen);
      if (willOpen) renderQuickSettings();
    });

    document.getElementById('tray-clock-btn').addEventListener('click', function (ev) {
      ev.stopPropagation();
      const cal = document.getElementById('calendar-flyout');
      const willOpen = !cal.classList.contains('open');
      closeAllFlyouts(willOpen ? 'calendar-flyout' : '');
      cal.classList.toggle('open', willOpen);
      this.classList.toggle('active', willOpen);
      if (willOpen) {
        const now = new Date();
        calYear = now.getFullYear();
        calMonth = now.getMonth();
        renderCalendar();
      }
    });

    document.getElementById('tb-show-desktop').addEventListener('click', function () {
      closeAllFlyouts('');
      window.WinWM.minimizeAll();
    });
  }

  function syncWindowIndicators(windowList, focusedId) {
    ['explorer', 'notepad', 'settings'].forEach(function (appId) {
      const btn = document.getElementById('tb-app-' + appId);
      if (!btn) return;
      const matches = windowList.filter(function (w) { return w.appId === appId; });
      const isFocused = matches.some(function (w) { return w.id === focusedId && !w.minimized; });
      btn.classList.toggle('is-open', matches.length > 0);
      btn.classList.toggle('is-focused', isFocused);
    });
  }

  function renderQuickSettings() {
    const qs = document.getElementById('quick-settings');
    if (!qs) return;
    const s = window.WinStorage.getSettings();

    qs.innerHTML =
      '<div class="qs-body">' +
        '<div class="qs-tiles">' +
          '<div class="qs-tile-wrap">' +
            '<button type="button" class="qs-tile' + (s.wifi && !s.airplane ? ' active' : '') + '" data-toggle="wifi" aria-label="Wi-Fi">' + window.WinIcons.wifi() + '</button>' +
            '<span class="qs-tile-label">Wi-Fi</span>' +
          '</div>' +
          '<div class="qs-tile-wrap">' +
            '<button type="button" class="qs-tile' + (s.bluetooth && !s.airplane ? ' active' : '') + '" data-toggle="bluetooth" aria-label="Bluetooth">' + window.WinIcons.bluetooth() + '</button>' +
            '<span class="qs-tile-label">Bluetooth</span>' +
          '</div>' +
          '<div class="qs-tile-wrap">' +
            '<button type="button" class="qs-tile' + (s.airplane ? ' active' : '') + '" data-toggle="airplane" aria-label="Airplane mode">' + window.WinIcons.airplane() + '</button>' +
            '<span class="qs-tile-label">Airplane</span>' +
          '</div>' +
          '<div class="qs-tile-wrap">' +
            '<button type="button" class="qs-tile' + (s.nightLight ? ' active' : '') + '" data-toggle="nightLight" aria-label="Night light">' + window.WinIcons.nightLight() + '</button>' +
            '<span class="qs-tile-label">Night light</span>' +
          '</div>' +
          '<div class="qs-tile-wrap">' +
            '<button type="button" class="qs-tile' + (s.theme === 'dark' ? ' active' : '') + '" data-act="theme" aria-label="Dark mode">' + window.WinIcons.themeContrast() + '</button>' +
            '<span class="qs-tile-label">' + (s.theme === 'dark' ? 'Dark' : 'Light') + '</span>' +
          '</div>' +
          '<div class="qs-tile-wrap">' +
            '<button type="button" class="qs-tile" data-act="settings" aria-label="All settings">' + window.WinIcons.gearOutline() + '</button>' +
            '<span class="qs-tile-label">Settings</span>' +
          '</div>' +
        '</div>' +
        '<div class="qs-sliders">' +
          '<div class="qs-slider-row">' +
            '<span class="qs-slider-icon">' + window.WinIcons.sun() + '</span>' +
            '<input type="range" class="win-range" id="qs-brightness" min="30" max="100" value="' + s.brightness + '" aria-label="Brightness" />' +
            '<span class="qs-slider-val" id="qs-brightness-val">' + s.brightness + '%</span>' +
          '</div>' +
          '<div class="qs-slider-row">' +
            '<button type="button" class="qs-slider-icon" id="qs-mute-btn" title="' + (s.muted ? 'Unmute' : 'Mute') + '">' +
              (s.muted || s.volume === 0 ? window.WinIcons.volumeMute() : window.WinIcons.volume()) +
            '</button>' +
            '<input type="range" class="win-range" id="qs-volume" min="0" max="100" value="' + (s.muted ? 0 : s.volume) + '" aria-label="Volume" />' +
            '<span class="qs-slider-val" id="qs-volume-val">' + (s.muted ? 0 : s.volume) + '%</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="qs-footer">' +
        '<span class="qs-footer-status">' + window.WinIcons.battery() + '<span class="tabular-nums">92%</span></span>' +
        '<button type="button" class="win-btn-ghost" id="qs-open-settings" style="padding:4px 8px;border-radius:6px;font-size:12px;">All settings</button>' +
      '</div>';

    qs.querySelectorAll('[data-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-toggle');
        const current = window.WinStorage.getSettings();
        const patch = {};
        if (key === 'airplane') {
          patch.airplane = !current.airplane;
        } else {
          patch[key] = !current[key];
          if ((key === 'wifi' || key === 'bluetooth') && patch[key]) {
            patch.airplane = false;
          }
        }
        window.WinStorage.updateSettings(patch);
        renderQuickSettings();
      });
    });

    qs.querySelector('[data-act="theme"]').addEventListener('click', function () {
      const current = window.WinStorage.getSettings();
      const nextTheme = current.theme === 'dark' ? 'light' : 'dark';
      const patch = { theme: nextTheme };
      if (current.autoThemeWallpaper && (current.wallpaper === 'electric-nexus' || current.wallpaper === 'bloom-light' || current.wallpaper === 'bloom-dark')) {
        patch.wallpaper = nextTheme === 'dark' ? 'electric-nexus' : 'bloom-light';
      }
      window.WinStorage.updateSettings(patch);
      renderQuickSettings();
    });

    function goSettings() {
      closeAllFlyouts('');
      window.WinApps.openSettings('system');
    }
    qs.querySelector('[data-act="settings"]').addEventListener('click', goSettings);
    qs.querySelector('#qs-open-settings').addEventListener('click', goSettings);

    const bRange = qs.querySelector('#qs-brightness');
    bRange.addEventListener('input', function () {
      const val = Number(bRange.value);
      qs.querySelector('#qs-brightness-val').textContent = val + '%';
      window.WinStorage.updateSettings({ brightness: val });
    });

    const vRange = qs.querySelector('#qs-volume');
    vRange.addEventListener('input', function () {
      const val = Number(vRange.value);
      qs.querySelector('#qs-volume-val').textContent = val + '%';
      window.WinStorage.updateSettings({ volume: val, muted: val === 0 });
      syncTrayIcons();
    });

    qs.querySelector('#qs-mute-btn').addEventListener('click', function () {
      const current = window.WinStorage.getSettings();
      window.WinStorage.updateSettings({ muted: !current.muted });
      renderQuickSettings();
      syncTrayIcons();
    });
  }

  function syncTrayIcons() {
    const s = window.WinStorage.getSettings();
    const wifiEl = document.getElementById('tray-wifi-icon');
    const volEl = document.getElementById('tray-vol-icon');
    if (wifiEl) {
      wifiEl.innerHTML = s.airplane ? window.WinIcons.airplane() : window.WinIcons.wifi();
      wifiEl.style.opacity = s.wifi || s.airplane ? '1' : '0.45';
    }
    if (volEl) {
      volEl.innerHTML = s.muted || s.volume === 0 ? window.WinIcons.volumeMute() : window.WinIcons.volume();
    }
  }

  function renderCalendar() {
    const cal = document.getElementById('calendar-flyout');
    if (!cal) return;
    const now = new Date();
    const first = new Date(calYear, calMonth, 1);
    const startWeekday = first.getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const prevMonthDays = new Date(calYear, calMonth, 0).getDate();
    const monthTitle = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

    let cells = '';
    for (let i = startWeekday - 1; i >= 0; i--) {
      cells += '<span class="cal-day other-month">' + (prevMonthDays - i) + '</span>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = d === now.getDate() && calMonth === now.getMonth() && calYear === now.getFullYear();
      cells += '<span class="cal-day' + (isToday ? ' today' : '') + '">' + d + '</span>';
    }
    const totalUsed = startWeekday + daysInMonth;
    const trailing = (7 - (totalUsed % 7)) % 7;
    for (let t = 1; t <= trailing; t++) {
      cells += '<span class="cal-day other-month">' + t + '</span>';
    }

    cal.innerHTML =
      '<div class="cal-header">' +
        '<span class="cal-month-label">' + monthTitle + '</span>' +
        '<div class="cal-nav">' +
          '<button type="button" id="cal-prev" aria-label="Previous month">' + window.WinIcons.up() + '</button>' +
          '<button type="button" id="cal-next" aria-label="Next month" style="transform:rotate(180deg);">' + window.WinIcons.up() + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="cal-weekdays"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div>' +
      '<div class="cal-days">' + cells + '</div>';

    cal.querySelector('#cal-prev').addEventListener('click', function (ev) {
      ev.stopPropagation();
      calMonth -= 1;
      if (calMonth < 0) { calMonth = 11; calYear -= 1; }
      renderCalendar();
    });
    cal.querySelector('#cal-next').addEventListener('click', function (ev) {
      ev.stopPropagation();
      calMonth += 1;
      if (calMonth > 11) { calMonth = 0; calYear += 1; }
      renderCalendar();
    });
  }

  function updateClock() {
    const now = new Date();
    const timeEl = document.getElementById('tray-time');
    const dateEl = document.getElementById('tray-date');
    if (timeEl) {
      timeEl.textContent = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    }
    if (dateEl) {
      dateEl.textContent = now.toLocaleDateString(undefined, { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
  }

  function init() {
    renderTaskbar();
    syncTrayIcons();
    updateClock();
    setInterval(updateClock, 1000);

    window.WinWM.onChange(syncWindowIndicators);
    window.WinStorage.on('settings:change', syncTrayIcons);

    document.addEventListener('pointerdown', function (ev) {
      const target = ev.target;
      if (
        !target.closest('#start-menu') &&
        !target.closest('#tb-start-btn') &&
        !target.closest('#tb-search-btn') &&
        !target.closest('#quick-settings') &&
        !target.closest('#tray-qs-btn') &&
        !target.closest('#calendar-flyout') &&
        !target.closest('#tray-clock-btn') &&
        !target.closest('#ashley-overlay') &&
        !target.closest('#tb-app-ashley')
      ) {
        closeAllFlyouts('');
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeAllFlyouts('');
    });
  }

  window.WinTaskbar = {
    init: init,
    closeAllFlyouts: closeAllFlyouts
  };
})();
