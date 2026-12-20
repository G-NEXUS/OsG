/* ==========================================================================
   WinWeb 11 — Application Bootstrap & System Power Actions (Lock / Restart)
   ========================================================================== */

(function () {
  'use strict';

  function showLockScreen() {
    const existing = document.getElementById('system-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'system-overlay';
    overlay.className = 'system-overlay';

    const wp = window.WinStorage.getActiveWallpaperObj();
    if (wp && wp.url) {
      overlay.style.backgroundImage = 'linear-gradient(rgba(8,14,24,0.45), rgba(8,14,24,0.68)), url("' + wp.url + '")';
      overlay.style.backgroundSize = 'cover';
      overlay.style.backgroundPosition = 'center';
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

    overlay.innerHTML =
      '<div class="lock-clock-time">' + timeStr + '</div>' +
      '<div class="lock-clock-date">' + dateStr + '</div>' +
      '<div class="lock-hint">Click anywhere or press any key to unlock</div>';

    function unlock() {
      document.removeEventListener('keydown', unlock);
      overlay.style.opacity = '0';
      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 240);
    }

    overlay.addEventListener('click', unlock);
    document.addEventListener('keydown', unlock);
    document.body.appendChild(overlay);
  }

  function restartSystem() {
    const existing = document.getElementById('system-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'system-overlay';
    overlay.className = 'system-overlay';
    overlay.innerHTML =
      '<div class="restart-spinner"></div>' +
      '<div style="font-size:18px;font-weight:500;">Restarting</div>';

    document.body.appendChild(overlay);

    setTimeout(function () {
      window.WinWM.closeAll();
      window.WinStorage.applyThemeToDom();
      window.WinDesktop.refresh();
      overlay.style.opacity = '0';
      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        window.WinUI.showToast('Session restarted cleanly.');
      }, 260);
    }, 1050);
  }

  window.WinSystem = {
    lock: showLockScreen,
    restart: restartSystem
  };

  function boot() {
    // Apply saved theme, accent color, wallpaper, brightness, night light
    window.WinStorage.applyThemeToDom();

    // Initialize shell surfaces
    window.WinDesktop.init();
    window.WinStartMenu.init();
    window.WinTaskbar.init();
    if (window.WinAshley) window.WinAshley.init();

    // Global keyboard shortcut: Alt+S toggles Start Menu
    document.addEventListener('keydown', function (ev) {
      if (ev.altKey && (ev.key === 's' || ev.key === 'S')) {
        ev.preventDefault();
        if (window.WinStartMenu.isOpen()) {
          window.WinStartMenu.close();
        } else {
          window.WinTaskbar.closeAllFlyouts('start-menu');
          window.WinStartMenu.open(true);
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
