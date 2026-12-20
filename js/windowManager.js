/* ==========================================================================
   WinWeb 11 — Draggable, Resizable, Snappable Window Manager
   Handles z-index layering, Minimize/Maximize/Snap Layouts, and taskbar sync.
   ========================================================================== */

(function () {
  'use strict';

  const TASKBAR_H = 48;
  const windows = new Map();
  let topZ = 20;
  let focusedId = null;
  let snapPreviewEl = null;
  const listeners = [];

  function getLayer() {
    return document.getElementById('windows-layer');
  }

  function notify() {
    const summary = getWindowList();
    listeners.forEach(function (fn) {
      try { fn(summary, focusedId); } catch (e) {}
    });
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  function getWindowList() {
    const list = [];
    windows.forEach(function (rec) {
      list.push({
        id: rec.id,
        appId: rec.appId,
        title: rec.title,
        icon: rec.icon,
        minimized: rec.minimized,
        maximized: rec.maximized
      });
    });
    return list;
  }

  function getViewportSize() {
    return {
      w: window.innerWidth,
      h: Math.max(240, window.innerHeight - TASKBAR_H)
    };
  }

  function clampRect(rect) {
    const vp = getViewportSize();
    const w = Math.min(Math.max(320, rect.w), vp.w);
    const h = Math.min(Math.max(220, rect.h), vp.h);
    const x = Math.min(Math.max(-w + 120, rect.x), vp.w - 120);
    const y = Math.min(Math.max(0, rect.y), vp.h - 36);
    return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
  }

  function applyRect(rec, rect) {
    rec.el.style.left = rect.x + 'px';
    rec.el.style.top = rect.y + 'px';
    rec.el.style.width = rect.w + 'px';
    rec.el.style.height = rect.h + 'px';
  }

  function setMaximizeIcon(rec) {
    const btn = rec.el.querySelector('[data-win-act="maximize"]');
    if (!btn) return;
    btn.innerHTML = rec.maximized ? window.WinIcons.winRestore() : window.WinIcons.winMax();
    btn.title = rec.maximized ? 'Restore' : 'Maximize';
  }

  function focusWindow(id) {
    const rec = windows.get(id);
    if (!rec) return;
    topZ += 1;
    rec.el.style.zIndex = String(topZ);
    if (rec.minimized) {
      rec.minimized = false;
      rec.el.classList.remove('minimized');
    }
    windows.forEach(function (other) {
      other.el.classList.toggle('focused', other.id === id);
    });
    focusedId = id;
    notify();
  }

  function minimizeWindow(id) {
    const rec = windows.get(id);
    if (!rec) return;
    rec.minimized = true;
    rec.el.classList.add('minimized');
    rec.el.classList.remove('focused');
    if (focusedId === id) {
      focusedId = pickNextFocusable(id);
      if (focusedId) {
        const next = windows.get(focusedId);
        if (next) next.el.classList.add('focused');
      }
    }
    notify();
  }

  function pickNextFocusable(excludeId) {
    let best = null;
    let bestZ = -1;
    windows.forEach(function (rec) {
      if (rec.id !== excludeId && !rec.minimized) {
        const z = parseInt(rec.el.style.zIndex || '0', 10);
        if (z > bestZ) {
          bestZ = z;
          best = rec.id;
        }
      }
    });
    return best;
  }

  function maximizeOrRestore(id) {
    const rec = windows.get(id);
    if (!rec) return;
    const vp = getViewportSize();

    if (rec.maximized || rec.snapped) {
      rec.maximized = false;
      rec.snapped = false;
      rec.el.classList.remove('maximized', 'snapped');
      const restore = rec.savedRect || { x: 80, y: 48, w: Math.min(880, vp.w - 40), h: Math.min(580, vp.h - 40) };
      applyRect(rec, clampRect(restore));
    } else {
      rec.savedRect = {
        x: rec.el.offsetLeft,
        y: rec.el.offsetTop,
        w: rec.el.offsetWidth,
        h: rec.el.offsetHeight
      };
      rec.maximized = true;
      rec.snapped = false;
      rec.el.classList.add('maximized');
      rec.el.classList.remove('snapped');
      applyRect(rec, { x: 0, y: 0, w: vp.w, h: vp.h });
    }
    setMaximizeIcon(rec);
    focusWindow(id);
  }

  function snapWindow(id, zone) {
    const rec = windows.get(id);
    if (!rec) return;
    const vp = getViewportSize();
    const gap = 6;

    if (!rec.maximized && !rec.snapped) {
      rec.savedRect = {
        x: rec.el.offsetLeft,
        y: rec.el.offsetTop,
        w: rec.el.offsetWidth,
        h: rec.el.offsetHeight
      };
    }

    let target;
    if (zone === 'max') {
      rec.maximized = true;
      rec.snapped = false;
      rec.el.classList.add('maximized');
      rec.el.classList.remove('snapped');
      target = { x: 0, y: 0, w: vp.w, h: vp.h };
    } else {
      rec.maximized = false;
      rec.snapped = true;
      rec.el.classList.remove('maximized');
      rec.el.classList.add('snapped');
      const halfW = Math.floor((vp.w - gap * 3) / 2);
      const halfH = Math.floor((vp.h - gap * 3) / 2);
      const wideW = Math.floor((vp.w - gap * 3) * 0.65);
      const narrowW = vp.w - gap * 3 - wideW;

      switch (zone) {
        case 'left': target = { x: gap, y: gap, w: halfW, h: vp.h - gap * 2 }; break;
        case 'right': target = { x: gap * 2 + halfW, y: gap, w: halfW, h: vp.h - gap * 2 }; break;
        case 'wide-left': target = { x: gap, y: gap, w: wideW, h: vp.h - gap * 2 }; break;
        case 'narrow-right': target = { x: gap * 2 + wideW, y: gap, w: narrowW, h: vp.h - gap * 2 }; break;
        case 'tl': target = { x: gap, y: gap, w: halfW, h: halfH }; break;
        case 'tr': target = { x: gap * 2 + halfW, y: gap, w: halfW, h: halfH }; break;
        case 'bl': target = { x: gap, y: gap * 2 + halfH, w: halfW, h: halfH }; break;
        case 'br': target = { x: gap * 2 + halfW, y: gap * 2 + halfH, w: halfW, h: halfH }; break;
        default: target = { x: gap, y: gap, w: halfW, h: vp.h - gap * 2 };
      }
    }

    applyRect(rec, target);
    setMaximizeIcon(rec);
    focusWindow(id);
  }

  function closeWindow(id) {
    const rec = windows.get(id);
    if (!rec) return;
    if (typeof rec.onBeforeClose === 'function') {
      const proceed = rec.onBeforeClose();
      if (proceed === false) return;
    }
    rec.el.style.opacity = '0';
    rec.el.style.transform = 'scale(0.95)';
    windows.delete(id);
    setTimeout(function () {
      if (rec.el.parentNode) rec.el.parentNode.removeChild(rec.el);
    }, 150);
    if (focusedId === id) {
      focusedId = pickNextFocusable(id);
      if (focusedId) {
        const next = windows.get(focusedId);
        if (next) next.el.classList.add('focused');
      }
    }
    notify();
  }

  function updateTitle(id, newTitle) {
    const rec = windows.get(id);
    if (!rec) return;
    rec.title = newTitle;
    const titleEl = rec.el.querySelector('.win-titlebar-title');
    if (titleEl) titleEl.textContent = newTitle;
    notify();
  }

  function showSnapPreview(zone) {
    if (!zone) {
      hideSnapPreview();
      return;
    }
    if (!snapPreviewEl) {
      snapPreviewEl = document.createElement('div');
      snapPreviewEl.className = 'snap-preview-overlay';
      document.body.appendChild(snapPreviewEl);
    }
    const vp = getViewportSize();
    const gap = 8;
    let r;
    if (zone === 'max') {
      r = { x: gap, y: gap, w: vp.w - gap * 2, h: vp.h - gap * 2 };
    } else if (zone === 'left') {
      r = { x: gap, y: gap, w: Math.floor(vp.w / 2) - gap * 1.5, h: vp.h - gap * 2 };
    } else {
      r = { x: Math.floor(vp.w / 2) + gap * 0.5, y: gap, w: Math.floor(vp.w / 2) - gap * 1.5, h: vp.h - gap * 2 };
    }
    snapPreviewEl.style.left = r.x + 'px';
    snapPreviewEl.style.top = r.y + 'px';
    snapPreviewEl.style.width = r.w + 'px';
    snapPreviewEl.style.height = r.h + 'px';
  }

  function hideSnapPreview() {
    if (snapPreviewEl && snapPreviewEl.parentNode) {
      snapPreviewEl.parentNode.removeChild(snapPreviewEl);
    }
    snapPreviewEl = null;
  }

  function buildSnapPicker(winId) {
    const picker = document.createElement('div');
    picker.className = 'snap-picker hidden';
    picker.innerHTML =
      '<div class="snap-layout-card halves">' +
        '<button type="button" class="snap-zone" data-snap="left" title="Snap Left Half"></button>' +
        '<button type="button" class="snap-zone" data-snap="right" title="Snap Right Half"></button>' +
      '</div>' +
      '<div class="snap-layout-card weighted">' +
        '<button type="button" class="snap-zone" data-snap="wide-left" title="Snap Two-Thirds Left"></button>' +
        '<button type="button" class="snap-zone" data-snap="narrow-right" title="Snap One-Third Right"></button>' +
      '</div>' +
      '<div class="snap-layout-card quad">' +
        '<button type="button" class="snap-zone" data-snap="tl" title="Top Left"></button>' +
        '<button type="button" class="snap-zone" data-snap="tr" title="Top Right"></button>' +
        '<button type="button" class="snap-zone" data-snap="bl" title="Bottom Left"></button>' +
        '<button type="button" class="snap-zone" data-snap="br" title="Bottom Right"></button>' +
      '</div>';

    picker.querySelectorAll('[data-snap]').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        picker.classList.add('hidden');
        snapWindow(winId, btn.getAttribute('data-snap'));
      });
    });

    return picker;
  }

  function openWindow(options) {
    const layer = getLayer();
    if (!layer) return null;

    // If singleton window already exists, focus and optionally notify it
    if (options.id && windows.has(options.id)) {
      const existing = windows.get(options.id);
      focusWindow(options.id);
      return existing;
    }

    const id = options.id || (options.appId + '_' + Date.now().toString(36));
    const vp = getViewportSize();
    const defaultW = Math.min(options.width || 860, vp.w - 32);
    const defaultH = Math.min(options.height || 560, vp.h - 32);
    const offset = (windows.size % 6) * 26;
    const initialRect = clampRect({
      x: options.x != null ? options.x : Math.max(24, Math.floor((vp.w - defaultW) / 2) + offset - 40),
      y: options.y != null ? options.y : Math.max(20, Math.floor((vp.h - defaultH) / 2) + offset - 28),
      w: defaultW,
      h: defaultH
    });

    const winEl = document.createElement('section');
    winEl.className = 'os-window opening';
    winEl.dataset.winId = id;
    winEl.setAttribute('role', 'dialog');
    winEl.setAttribute('aria-label', options.title || 'Window');

    winEl.innerHTML =
      '<div class="win-titlebar">' +
        '<div class="win-titlebar-info">' +
          '<span class="win-titlebar-icon">' + (options.icon || '') + '</span>' +
          '<span class="win-titlebar-title"></span>' +
        '</div>' +
        '<div class="win-controls">' +
          '<button type="button" class="win-ctrl-btn" data-win-act="minimize" title="Minimize" aria-label="Minimize">' + window.WinIcons.winMin() + '</button>' +
          '<button type="button" class="win-ctrl-btn" data-win-act="maximize" title="Maximize" aria-label="Maximize">' + window.WinIcons.winMax() + '</button>' +
          '<button type="button" class="win-ctrl-btn close" data-win-act="close" title="Close" aria-label="Close">' + window.WinIcons.winClose() + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="win-body"></div>' +
      '<div class="win-resize-handle win-resize-n" data-dir="n"></div>' +
      '<div class="win-resize-handle win-resize-s" data-dir="s"></div>' +
      '<div class="win-resize-handle win-resize-e" data-dir="e"></div>' +
      '<div class="win-resize-handle win-resize-w" data-dir="w"></div>' +
      '<div class="win-resize-handle win-resize-ne" data-dir="ne"></div>' +
      '<div class="win-resize-handle win-resize-nw" data-dir="nw"></div>' +
      '<div class="win-resize-handle win-resize-se" data-dir="se"></div>' +
      '<div class="win-resize-handle win-resize-sw" data-dir="sw"></div>';

    winEl.querySelector('.win-titlebar-title').textContent = options.title || 'Application';
    const bodyEl = winEl.querySelector('.win-body');

    const rec = {
      id: id,
      appId: options.appId || 'app',
      title: options.title || 'Application',
      icon: options.icon || '',
      el: winEl,
      bodyEl: bodyEl,
      minimized: false,
      maximized: false,
      snapped: false,
      savedRect: initialRect,
      onBeforeClose: options.onBeforeClose || null
    };

    applyRect(rec, initialRect);
    layer.appendChild(winEl);
    windows.set(id, rec);

    setTimeout(function () {
      winEl.classList.remove('opening');
    }, 220);

    // Focus on click inside window
    winEl.addEventListener('pointerdown', function () {
      if (focusedId !== id) focusWindow(id);
    });

    // Caption buttons
    const controlsWrap = winEl.querySelector('.win-controls');
    const maxBtn = winEl.querySelector('[data-win-act="maximize"]');
    const snapPicker = buildSnapPicker(id);
    controlsWrap.appendChild(snapPicker);

    let hoverTimer = null;
    maxBtn.addEventListener('mouseenter', function () {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(function () {
        snapPicker.classList.remove('hidden');
      }, 360);
    });
    controlsWrap.addEventListener('mouseleave', function () {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(function () {
        snapPicker.classList.add('hidden');
      }, 180);
    });

    winEl.querySelector('[data-win-act="minimize"]').addEventListener('click', function (ev) {
      ev.stopPropagation();
      minimizeWindow(id);
    });
    maxBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      snapPicker.classList.add('hidden');
      maximizeOrRestore(id);
    });
    winEl.querySelector('[data-win-act="close"]').addEventListener('click', function (ev) {
      ev.stopPropagation();
      closeWindow(id);
    });

    // Titlebar drag & double-click maximize
    const dragBar = winEl.querySelector('.win-titlebar-info');
    dragBar.addEventListener('dblclick', function () {
      maximizeOrRestore(id);
    });

    dragBar.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0) return;
      focusWindow(id);

      const startX = ev.clientX;
      const startY = ev.clientY;
      let startLeft = winEl.offsetLeft;
      let startTop = winEl.offsetTop;
      let moved = false;
      let pendingSnap = null;

      function onMove(moveEv) {
        const dx = moveEv.clientX - startX;
        const dy = moveEv.clientY - startY;
        if (!moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;

        if (!moved) {
          moved = true;
          winEl.classList.add('dragging');
          // Un-maximize smoothly while keeping cursor on titlebar
          if (rec.maximized || rec.snapped) {
            const restoreW = rec.savedRect ? rec.savedRect.w : 820;
            const restoreH = rec.savedRect ? rec.savedRect.h : 540;
            const ratio = Math.min(0.85, Math.max(0.15, moveEv.clientX / window.innerWidth));
            rec.maximized = false;
            rec.snapped = false;
            winEl.classList.remove('maximized', 'snapped');
            startLeft = Math.round(moveEv.clientX - restoreW * ratio);
            startTop = Math.max(0, moveEv.clientY - 18);
            applyRect(rec, { x: startLeft, y: startTop, w: restoreW, h: restoreH });
            setMaximizeIcon(rec);
          }
        }

        const vpNow = getViewportSize();
        const nextX = Math.max(-winEl.offsetWidth + 100, Math.min(vpNow.w - 100, startLeft + (moveEv.clientX - startX)));
        const nextY = Math.max(0, Math.min(vpNow.h - 36, startTop + (moveEv.clientY - startY)));
        winEl.style.left = nextX + 'px';
        winEl.style.top = nextY + 'px';

        if (moveEv.clientY <= 6) {
          pendingSnap = 'max';
        } else if (moveEv.clientX <= 8) {
          pendingSnap = 'left';
        } else if (moveEv.clientX >= window.innerWidth - 8) {
          pendingSnap = 'right';
        } else {
          pendingSnap = null;
        }
        showSnapPreview(pendingSnap);
      }

      function onUp() {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        winEl.classList.remove('dragging');
        hideSnapPreview();
        if (pendingSnap) {
          snapWindow(id, pendingSnap);
        }
      }

      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
    });

    // 8-direction resize handles
    winEl.querySelectorAll('.win-resize-handle').forEach(function (handle) {
      handle.addEventListener('pointerdown', function (ev) {
        if (ev.button !== 0 || rec.maximized) return;
        ev.stopPropagation();
        focusWindow(id);

        const dir = handle.getAttribute('data-dir');
        const startX = ev.clientX;
        const startY = ev.clientY;
        const startLeft = winEl.offsetLeft;
        const startTop = winEl.offsetTop;
        const startW = winEl.offsetWidth;
        const startH = winEl.offsetHeight;
        const minW = options.minWidth || 340;
        const minH = options.minHeight || 240;
        winEl.classList.add('resizing');

        function onMove(moveEv) {
          const dx = moveEv.clientX - startX;
          const dy = moveEv.clientY - startY;
          let left = startLeft;
          let top = startTop;
          let w = startW;
          let h = startH;

          if (dir.includes('e')) w = Math.max(minW, startW + dx);
          if (dir.includes('s')) h = Math.max(minH, startH + dy);
          if (dir.includes('w')) {
            const candidateW = Math.max(minW, startW - dx);
            left = startLeft + (startW - candidateW);
            w = candidateW;
          }
          if (dir.includes('n')) {
            const candidateH = Math.max(minH, startH - dy);
            const nextTop = Math.max(0, startTop + (startH - candidateH));
            h = startH + (startTop - nextTop);
            top = nextTop;
          }

          applyRect(rec, { x: left, y: top, w: w, h: h });
        }

        function onUp() {
          document.removeEventListener('pointermove', onMove);
          document.removeEventListener('pointerup', onUp);
          winEl.classList.remove('resizing');
          rec.snapped = false;
          winEl.classList.remove('snapped');
        }

        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
      });
    });

    focusWindow(id);

    if (typeof options.render === 'function') {
      options.render(bodyEl, rec);
    }

    return rec;
  }

  function toggleAppFromTaskbar(appId, launchFn) {
    const matches = [];
    windows.forEach(function (rec) {
      if (rec.appId === appId) matches.push(rec);
    });
    if (!matches.length) {
      launchFn();
      return;
    }
    const target = matches[matches.length - 1];
    if (target.id === focusedId && !target.minimized) {
      minimizeWindow(target.id);
    } else {
      focusWindow(target.id);
    }
  }

  function minimizeAll() {
    const anyVisible = Array.from(windows.values()).some(function (r) { return !r.minimized; });
    windows.forEach(function (rec) {
      if (anyVisible) {
        rec.minimized = true;
        rec.el.classList.add('minimized');
        rec.el.classList.remove('focused');
      } else {
        rec.minimized = false;
        rec.el.classList.remove('minimized');
      }
    });
    focusedId = anyVisible ? null : pickNextFocusable(null);
    if (focusedId && windows.get(focusedId)) {
      windows.get(focusedId).el.classList.add('focused');
    }
    notify();
  }

  function closeAll() {
    Array.from(windows.keys()).forEach(function (id) {
      const rec = windows.get(id);
      if (rec && rec.el.parentNode) rec.el.parentNode.removeChild(rec.el);
    });
    windows.clear();
    focusedId = null;
    notify();
  }

  window.addEventListener('resize', function () {
    const vp = getViewportSize();
    windows.forEach(function (rec) {
      if (rec.maximized) {
        applyRect(rec, { x: 0, y: 0, w: vp.w, h: vp.h });
      } else {
        applyRect(rec, clampRect({
          x: rec.el.offsetLeft,
          y: rec.el.offsetTop,
          w: rec.el.offsetWidth,
          h: rec.el.offsetHeight
        }));
      }
    });
  });

  window.WinWM = {
    openWindow: openWindow,
    focusWindow: focusWindow,
    minimizeWindow: minimizeWindow,
    maximizeOrRestore: maximizeOrRestore,
    snapWindow: snapWindow,
    closeWindow: closeWindow,
    updateTitle: updateTitle,
    toggleAppFromTaskbar: toggleAppFromTaskbar,
    minimizeAll: minimizeAll,
    closeAll: closeAll,
    onChange: onChange,
    getWindowList: getWindowList
  };
})();
