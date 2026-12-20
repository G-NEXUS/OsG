/* ==========================================================================
   WinWeb 11 — localStorage State, Virtual File System & JSON Backup Engine
   Runs 100% offline with zero server dependencies (ideal for USB drives).
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'gnexus_state_v1';
  const LEGACY_STORAGE_KEY = 'winweb11_state_v1';
  const BACKUP_SCHEMA_VERSION = 1;

  const BUILTIN_WALLPAPERS = [
    {
      id: 'electric-nexus',
      name: 'Electric Nexus',
      url: 'assets/wallpapers/electric-nexus.jpg',
      recommendedTheme: 'dark'
    },
    {
      id: 'bloom-dark',
      name: 'Bloom Dark',
      url: 'assets/wallpapers/bloom-dark.jpg',
      recommendedTheme: 'dark'
    },
    {
      id: 'bloom-light',
      name: 'Bloom Light',
      url: 'assets/wallpapers/bloom-light.jpg',
      recommendedTheme: 'light'
    },
    {
      id: 'horizon-glow',
      name: 'Horizon',
      url: 'assets/wallpapers/horizon-glow.jpg',
      recommendedTheme: 'light'
    },
    {
      id: 'teal-flow',
      name: 'Ocean Flow',
      url: 'assets/wallpapers/teal-flow.jpg',
      recommendedTheme: 'dark'
    }
  ];

  const ACCENT_PALETTE = [
    { id: 'electric', name: 'Electronic Blue', light: '#0066ff', dark: '#0099ff' },
    { id: 'cobalt', name: 'Cobalt Blue', light: '#0055cc', dark: '#38bdf8' },
    { id: 'teal', name: 'Mineral Teal', light: '#037a7a', dark: '#00d4c8' },
    { id: 'indigo', name: 'Slate Indigo', light: '#4454c4', dark: '#6c8cff' },
    { id: 'plum', name: 'Soft Plum', light: '#7d3c8e', dark: '#c084fc' },
    { id: 'forest', name: 'Forest Green', light: '#1d6f42', dark: '#34d399' }
  ];

  function uid(prefix) {
    return (prefix || 'node') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function createDefaultState() {
    const now = Date.now();
    return {
      version: BACKUP_SCHEMA_VERSION,
      settings: {
        theme: 'dark',
        wallpaper: 'electric-nexus',
        accent: 'electric',
        themePaletteVersion: 2,
        customWallpapers: [],
        userName: 'Portable User',
        brightness: 100,
        volume: 65,
        muted: false,
        wifi: true,
        bluetooth: true,
        nightLight: false,
        airplane: false,
        explorerView: 'grid',
        autoThemeWallpaper: true
      },
      fs: {
        root: {
          id: 'root',
          parentId: null,
          name: 'This PC',
          type: 'folder',
          system: true,
          createdAt: now,
          updatedAt: now
        },
        desktop: {
          id: 'desktop',
          parentId: 'root',
          name: 'Desktop',
          type: 'folder',
          system: true,
          createdAt: now,
          updatedAt: now
        },
        documents: {
          id: 'documents',
          parentId: 'root',
          name: 'Documents',
          type: 'folder',
          system: true,
          createdAt: now,
          updatedAt: now
        },
        pictures: {
          id: 'pictures',
          parentId: 'root',
          name: 'Pictures',
          type: 'folder',
          system: true,
          createdAt: now,
          updatedAt: now
        },
        notes: {
          id: 'notes',
          parentId: 'root',
          name: 'Notes',
          type: 'folder',
          system: true,
          createdAt: now,
          updatedAt: now
        },
        note_welcome: {
          id: 'note_welcome',
          parentId: 'desktop',
          name: 'Welcome to G-Nexus.txt',
          type: 'file',
          content:
            'Welcome to G-Nexus!\n' +
            '===================\n\n' +
            'This portable desktop runs entirely from pure HTML, CSS, and vanilla JavaScript — no server, no build step, and no internet connection required.\n\n' +
            'Quick Tips:\n' +
            '• Right-click the desktop to create folders, create notes, refresh, or change your wallpaper.\n' +
            '• Drag any window to the top, left, or right screen edge to snap it, or hover over the Maximize button for Snap Layouts.\n' +
            '• Open File Explorer to organize virtual folders and edit .txt notes.\n' +
            '• Open Settings to toggle Light/Dark mode, switch wallpapers, and export a .json backup file before moving between computers.\n\n' +
            'All changes are automatically saved in your browser localStorage.',
          createdAt: now - 1000 * 60 * 60 * 3,
          updatedAt: now - 1000 * 60 * 12
        },
        note_usb_guide: {
          id: 'note_usb_guide',
          parentId: 'documents',
          name: 'Portable USB Guide.txt',
          type: 'file',
          content:
            'Running G-Nexus from a USB Flash Drive\n' +
            '--------------------------------------\n\n' +
            '1. Copy the entire folder (index.html, css/, js/, apps/, assets/) onto your USB flash drive.\n' +
            '2. On any computer, double-click index.html to launch the desktop in your default browser.\n' +
            '3. Because browser localStorage is tied to each computer and browser, use:\n' +
            '   Settings > Storage & Backup > Export .json backup\n' +
            '   to save your files and settings directly onto the USB drive.\n' +
            '4. On a new computer, open Settings > Import .json backup to restore everything instantly.',
          createdAt: now - 1000 * 60 * 60 * 24,
          updatedAt: now - 1000 * 60 * 90
        },
        note_ideas: {
          id: 'note_ideas',
          parentId: 'notes',
          name: 'Project Checklist.txt',
          type: 'file',
          content:
            'G-Nexus Core Checklist\n' +
            '----------------------\n' +
            '[x] Glassmorphism (Mica / Acrylic) Light & Dark themes\n' +
            '[x] Centered Taskbar with Start, Search, Tray & Quick Settings\n' +
            '[x] Draggable, resizable, snappable Window Manager\n' +
            '[x] File Explorer with folders and .txt notes\n' +
            '[x] Settings with wallpapers & .json Export / Import\n' +
            '[ ] Add your own custom apps and tools inside /apps!',
          createdAt: now - 1000 * 60 * 60 * 10,
          updatedAt: now - 1000 * 60 * 45
        },
        folder_projects: {
          id: 'folder_projects',
          parentId: 'documents',
          name: 'Projects',
          type: 'folder',
          createdAt: now - 1000 * 60 * 60 * 48,
          updatedAt: now - 1000 * 60 * 60 * 5
        }
      },
      recentIds: ['note_welcome', 'note_usb_guide', 'note_ideas', 'folder_projects']
    };
  }

  let state = loadState();
  const listeners = {};

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) {
        return createDefaultState();
      }
      const parsed = JSON.parse(raw);
      const clean = sanitizeImportedState(parsed);
      if (!clean) return createDefaultState();
      // Update untouched default starter note branding if migrating from old key
      if (!localStorage.getItem(STORAGE_KEY)) {
        if (clean.fs.note_welcome && clean.fs.note_welcome.name === 'Welcome to WinWeb 11.txt') {
          clean.fs.note_welcome.name = 'Welcome to G-Nexus.txt';
          clean.fs.note_welcome.content = clean.fs.note_welcome.content.replace(/WinWeb 11/g, 'G-Nexus');
        }
        if (clean.fs.note_usb_guide && clean.fs.note_usb_guide.content.includes('WinWeb 11')) {
          clean.fs.note_usb_guide.content = clean.fs.note_usb_guide.content.replace(/WinWeb 11/g, 'G-Nexus');
        }
        if (clean.fs.note_ideas && clean.fs.note_ideas.content.includes('WinWeb 11')) {
          clean.fs.note_ideas.content = clean.fs.note_ideas.content.replace(/WinWeb 11/g, 'G-Nexus');
        }
      }
      // One-time palette upgrade to G-Nexus Black & Electronic Blue (keeps all user files)
      if (!parsed.settings || parsed.settings.themePaletteVersion !== 2) {
        clean.settings.theme = 'dark';
        clean.settings.wallpaper = 'electric-nexus';
        clean.settings.accent = 'electric';
        clean.settings.themePaletteVersion = 2;
      }
      return clean;
    } catch (err) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: 'Storage limit reached. Try removing large custom wallpapers or exporting a backup.'
      };
    }
  }

  function emit(eventName, payload) {
    const list = listeners[eventName];
    if (!list) return;
    list.forEach(function (fn) {
      try {
        fn(payload);
      } catch (e) {
        // Keep other listeners running
      }
    });
  }

  function on(eventName, fn) {
    if (!listeners[eventName]) listeners[eventName] = [];
    listeners[eventName].push(fn);
    return function unsubscribe() {
      listeners[eventName] = listeners[eventName].filter(function (item) {
        return item !== fn;
      });
    };
  }

  function sanitizeImportedState(candidate) {
    if (!candidate || typeof candidate !== 'object') return null;
    if (!candidate.settings || typeof candidate.settings !== 'object') return null;
    if (!candidate.fs || typeof candidate.fs !== 'object') return null;

    const defaults = createDefaultState();
    const mergedSettings = Object.assign({}, defaults.settings, candidate.settings);
    if (mergedSettings.theme !== 'light' && mergedSettings.theme !== 'dark') {
      mergedSettings.theme = 'dark';
    }
    if (!Array.isArray(mergedSettings.customWallpapers)) {
      mergedSettings.customWallpapers = [];
    }

    const mergedFs = {};
    // Ensure required system folders always exist
    ['root', 'desktop', 'documents', 'pictures', 'notes'].forEach(function (sysId) {
      mergedFs[sysId] = defaults.fs[sysId];
    });

    Object.keys(candidate.fs).forEach(function (id) {
      const node = candidate.fs[id];
      if (!node || typeof node !== 'object' || !node.name || !node.type) return;
      mergedFs[id] = {
        id: String(node.id || id),
        parentId: id === 'root' ? null : (node.parentId || 'root'),
        name: String(node.name).trim() || 'Untitled',
        type: node.type === 'folder' ? 'folder' : 'file',
        content: node.type === 'file' ? String(node.content || '') : '',
        system: Boolean(node.system || ['root', 'desktop', 'documents', 'pictures', 'notes'].includes(id)),
        trashed: Boolean(node.trashed),
        originalParentId: node.originalParentId || null,
        createdAt: Number(node.createdAt) || Date.now(),
        updatedAt: Number(node.updatedAt) || Date.now()
      };
    });

    const recentIds = Array.isArray(candidate.recentIds)
      ? candidate.recentIds.filter(function (id) { return Boolean(mergedFs[id] && !mergedFs[id].trashed); }).slice(0, 12)
      : defaults.recentIds;

    return {
      version: BACKUP_SCHEMA_VERSION,
      settings: mergedSettings,
      fs: mergedFs,
      recentIds: recentIds
    };
  }

  /* ---- Settings API ---- */
  function getSettings() {
    return Object.assign({}, state.settings);
  }

  function updateSettings(patch) {
    state.settings = Object.assign({}, state.settings, patch);
    const result = saveState();
    applyThemeToDom();
    emit('settings:change', getSettings());
    return result;
  }

  function getAllWallpapers() {
    return BUILTIN_WALLPAPERS.concat(state.settings.customWallpapers || []);
  }

  function getActiveWallpaperObj() {
    const all = getAllWallpapers();
    return all.find(function (w) { return w.id === state.settings.wallpaper; }) || BUILTIN_WALLPAPERS[0];
  }

  function applyThemeToDom() {
    const theme = state.settings.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);

    const accentEntry = ACCENT_PALETTE.find(function (a) { return a.id === state.settings.accent; }) || ACCENT_PALETTE[0];
    const primaryHex = theme === 'dark' ? accentEntry.dark : accentEntry.light;
    document.documentElement.style.setProperty('--accent', primaryHex);
    document.documentElement.style.setProperty('--accent-hover', primaryHex);
    document.documentElement.style.setProperty('--accent-soft', hexToRgba(primaryHex, theme === 'dark' ? 0.22 : 0.14));
    document.documentElement.style.setProperty('--accent-text', theme === 'dark' ? '#020814' : '#ffffff');

    const wpLayer = document.getElementById('wallpaper-layer');
    if (wpLayer) {
      const wp = getActiveWallpaperObj();
      if (wp && wp.url) {
        wpLayer.style.backgroundImage = 'url("' + wp.url + '"), var(--wallpaper-fallback)';
      } else {
        wpLayer.style.backgroundImage = 'var(--wallpaper-fallback)';
      }
    }

    const brightnessEl = document.getElementById('brightness-overlay');
    if (brightnessEl) {
      const b = Math.max(25, Math.min(100, Number(state.settings.brightness) || 100));
      brightnessEl.style.opacity = String(((100 - b) / 100) * 0.72);
    }

    const nightEl = document.getElementById('nightlight-overlay');
    if (nightEl) {
      nightEl.classList.toggle('active', Boolean(state.settings.nightLight));
    }
  }

  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return 'rgba(0, 103, 192, ' + alpha + ')';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  /* ---- Virtual Filesystem API ---- */
  function getNode(id) {
    return state.fs[id] ? Object.assign({}, state.fs[id]) : null;
  }

  function getChildren(parentId) {
    if (parentId === 'trash') {
      return Object.keys(state.fs)
        .map(function (id) { return state.fs[id]; })
        .filter(function (node) { return Boolean(node.trashed); })
        .sort(sortNodes);
    }
    return Object.keys(state.fs)
      .map(function (id) { return state.fs[id]; })
      .filter(function (node) { return node.parentId === parentId && !node.trashed; })
      .sort(sortNodes);
  }

  function sortNodes(a, b) {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  }

  function ensureUniqueName(parentId, desiredName, excludeId) {
    const siblings = getChildren(parentId).filter(function (n) { return n.id !== excludeId; });
    const existing = new Set(siblings.map(function (n) { return n.name.toLowerCase(); }));
    if (!existing.has(desiredName.toLowerCase())) return desiredName;

    const dotIdx = desiredName.lastIndexOf('.');
    const hasExt = dotIdx > 0;
    const base = hasExt ? desiredName.slice(0, dotIdx) : desiredName;
    const ext = hasExt ? desiredName.slice(dotIdx) : '';

    let counter = 2;
    while (existing.has((base + ' (' + counter + ')' + ext).toLowerCase())) {
      counter += 1;
    }
    return base + ' (' + counter + ')' + ext;
  }

  function getBreadcrumb(folderId) {
    if (folderId === 'trash') {
      return [{ id: 'trash', name: 'Recycle Bin' }];
    }
    const trail = [];
    let current = state.fs[folderId];
    const guard = new Set();
    while (current && !guard.has(current.id)) {
      guard.add(current.id);
      trail.unshift({ id: current.id, name: current.name });
      current = current.parentId ? state.fs[current.parentId] : null;
    }
    return trail.length ? trail : [{ id: 'root', name: 'This PC' }];
  }

  function getPathLabel(id) {
    return getBreadcrumb(id).map(function (c) { return c.name; }).join(' › ');
  }

  function touchRecent(id) {
    const node = state.fs[id];
    if (!node || node.id === 'root' || node.trashed) return;
    state.recentIds = [id].concat(state.recentIds.filter(function (item) { return item !== id; })).slice(0, 12);
  }

  function createFolder(parentId, name) {
    const targetParent = state.fs[parentId] && state.fs[parentId].type === 'folder' ? parentId : 'desktop';
    const cleanName = ensureUniqueName(targetParent, (name || 'New folder').trim() || 'New folder');
    const now = Date.now();
    const id = uid('folder');
    state.fs[id] = {
      id: id,
      parentId: targetParent,
      name: cleanName,
      type: 'folder',
      createdAt: now,
      updatedAt: now
    };
    touchRecent(id);
    saveState();
    emit('fs:change', { action: 'create', id: id, parentId: targetParent });
    return getNode(id);
  }

  function createTextFile(parentId, name, content) {
    const targetParent = state.fs[parentId] && state.fs[parentId].type === 'folder' ? parentId : 'desktop';
    let rawName = (name || 'New Note.txt').trim() || 'New Note.txt';
    if (!rawName.toLowerCase().endsWith('.txt')) {
      rawName += '.txt';
    }
    const cleanName = ensureUniqueName(targetParent, rawName);
    const now = Date.now();
    const id = uid('note');
    state.fs[id] = {
      id: id,
      parentId: targetParent,
      name: cleanName,
      type: 'file',
      content: typeof content === 'string' ? content : '',
      createdAt: now,
      updatedAt: now
    };
    touchRecent(id);
    saveState();
    emit('fs:change', { action: 'create', id: id, parentId: targetParent });
    return getNode(id);
  }

  function renameNode(id, newName) {
    const node = state.fs[id];
    if (!node || node.system) return null;
    let trimmed = (newName || '').trim();
    if (!trimmed) return null;
    if (node.type === 'file' && !trimmed.toLowerCase().endsWith('.txt')) {
      trimmed += '.txt';
    }
    node.name = ensureUniqueName(node.parentId, trimmed, id);
    node.updatedAt = Date.now();
    saveState();
    emit('fs:change', { action: 'rename', id: id, parentId: node.parentId });
    return getNode(id);
  }

  function updateFileContent(id, content) {
    const node = state.fs[id];
    if (!node || node.type !== 'file') return null;
    node.content = String(content);
    node.updatedAt = Date.now();
    touchRecent(id);
    const res = saveState();
    emit('fs:change', { action: 'update', id: id, parentId: node.parentId });
    return { node: getNode(id), ok: res.ok, error: res.error };
  }

  function moveToTrash(id) {
    const node = state.fs[id];
    if (!node || node.system) return false;
    node.originalParentId = node.parentId;
    node.trashed = true;
    node.updatedAt = Date.now();
    state.recentIds = state.recentIds.filter(function (rid) { return rid !== id; });
    saveState();
    emit('fs:change', { action: 'trash', id: id });
    return true;
  }

  function restoreNode(id) {
    const node = state.fs[id];
    if (!node || !node.trashed) return false;
    const fallbackParent = node.originalParentId && state.fs[node.originalParentId] && !state.fs[node.originalParentId].trashed
      ? node.originalParentId
      : 'desktop';
    node.parentId = fallbackParent;
    node.trashed = false;
    node.originalParentId = null;
    node.name = ensureUniqueName(fallbackParent, node.name, id);
    node.updatedAt = Date.now();
    saveState();
    emit('fs:change', { action: 'restore', id: id });
    return true;
  }

  function deletePermanently(id) {
    const node = state.fs[id];
    if (!node || node.system) return false;
    const toDelete = new Set([id]);
    let added = true;
    while (added) {
      added = false;
      Object.keys(state.fs).forEach(function (key) {
        const item = state.fs[key];
        if (!toDelete.has(key) && toDelete.has(item.parentId)) {
          toDelete.add(key);
          added = true;
        }
      });
    }
    toDelete.forEach(function (delId) {
      delete state.fs[delId];
    });
    state.recentIds = state.recentIds.filter(function (rid) { return !toDelete.has(rid); });
    saveState();
    emit('fs:change', { action: 'delete', id: id });
    return true;
  }

  function emptyTrash() {
    const trashedIds = Object.keys(state.fs).filter(function (id) {
      return state.fs[id].trashed && !state.fs[id].system;
    });
    trashedIds.forEach(function (id) { deletePermanently(id); });
    return trashedIds.length;
  }

  function searchNodes(query, scopeFolderId) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return [];
    let pool = Object.keys(state.fs)
      .map(function (id) { return state.fs[id]; })
      .filter(function (node) { return node.id !== 'root' && !node.trashed; });

    if (scopeFolderId && scopeFolderId !== 'root' && scopeFolderId !== 'trash') {
      const descendants = new Set();
      let changed = true;
      while (changed) {
        changed = false;
        pool.forEach(function (n) {
          if (!descendants.has(n.id) && (n.parentId === scopeFolderId || descendants.has(n.parentId))) {
            descendants.add(n.id);
            changed = true;
          }
        });
      }
      pool = pool.filter(function (n) { return descendants.has(n.id); });
    }

    return pool
      .filter(function (n) {
        return n.name.toLowerCase().includes(q) || (n.content && n.content.toLowerCase().includes(q));
      })
      .sort(sortNodes);
  }

  function getRecentItems(limit) {
    const max = limit || 6;
    const items = [];
    state.recentIds.forEach(function (id) {
      const n = state.fs[id];
      if (n && !n.trashed && n.id !== 'root') items.push(Object.assign({}, n));
    });
    if (items.length < max) {
      const extras = Object.keys(state.fs)
        .map(function (id) { return state.fs[id]; })
        .filter(function (n) { return !n.trashed && !n.system && !state.recentIds.includes(n.id); })
        .sort(function (a, b) { return b.updatedAt - a.updatedAt; });
      extras.forEach(function (n) {
        if (items.length < max) items.push(Object.assign({}, n));
      });
    }
    return items.slice(0, max);
  }

  function getTrashCount() {
    return Object.keys(state.fs).filter(function (id) { return Boolean(state.fs[id].trashed); }).length;
  }

  function getStorageStats() {
    let bytes = 0;
    try {
      bytes = new Blob([localStorage.getItem(STORAGE_KEY) || '']).size;
    } catch (e) {
      bytes = (localStorage.getItem(STORAGE_KEY) || '').length * 2;
    }
    const nodes = Object.keys(state.fs).map(function (id) { return state.fs[id]; });
    const fileCount = nodes.filter(function (n) { return n.type === 'file' && !n.trashed; }).length;
    const folderCount = nodes.filter(function (n) { return n.type === 'folder' && !n.trashed && n.id !== 'root'; }).length;
    const quotaBytes = 5 * 1024 * 1024;
    return {
      usedBytes: bytes,
      quotaBytes: quotaBytes,
      percent: Math.min(100, Math.max(1, (bytes / quotaBytes) * 100)),
      fileCount: fileCount,
      folderCount: folderCount,
      trashCount: getTrashCount()
    };
  }

  /* ---- Backup Export / Import / Reset ---- */
  function exportBackup() {
    const payload = {
      app: 'G-Nexus Portable Desktop',
      exportedAt: new Date().toISOString(),
      version: BACKUP_SCHEMA_VERSION,
      settings: state.settings,
      fs: state.fs,
      recentIds: state.recentIds
    };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'g-nexus-backup-' + dateStamp + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    return a.download;
  }

  function importBackup(jsonText) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (e) {
      return { ok: false, error: 'The selected file is not valid JSON.' };
    }
    const clean = sanitizeImportedState(parsed);
    if (!clean) {
      return { ok: false, error: 'Backup file is missing required settings or files data.' };
    }
    state = clean;
    const saveRes = saveState();
    if (!saveRes.ok) {
      return saveRes;
    }
    applyThemeToDom();
    emit('settings:change', getSettings());
    emit('fs:change', { action: 'import' });
    return { ok: true };
  }

  function resetAll() {
    state = createDefaultState();
    saveState();
    applyThemeToDom();
    emit('settings:change', getSettings());
    emit('fs:change', { action: 'reset' });
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function formatRelativeTime(timestamp) {
    const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return Math.floor(diffSec / 60) + ' min ago';
    if (diffSec < 86400) return Math.floor(diffSec / 3600) + ' hr ago';
    const d = new Date(timestamp);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  window.WinStorage = {
    BUILTIN_WALLPAPERS: BUILTIN_WALLPAPERS,
    ACCENT_PALETTE: ACCENT_PALETTE,
    on: on,
    getSettings: getSettings,
    updateSettings: updateSettings,
    getAllWallpapers: getAllWallpapers,
    getActiveWallpaperObj: getActiveWallpaperObj,
    applyThemeToDom: applyThemeToDom,
    getNode: getNode,
    getChildren: getChildren,
    getBreadcrumb: getBreadcrumb,
    getPathLabel: getPathLabel,
    touchRecent: touchRecent,
    createFolder: createFolder,
    createTextFile: createTextFile,
    renameNode: renameNode,
    updateFileContent: updateFileContent,
    moveToTrash: moveToTrash,
    restoreNode: restoreNode,
    deletePermanently: deletePermanently,
    emptyTrash: emptyTrash,
    searchNodes: searchNodes,
    getRecentItems: getRecentItems,
    getTrashCount: getTrashCount,
    getStorageStats: getStorageStats,
    exportBackup: exportBackup,
    importBackup: importBackup,
    resetAll: resetAll,
    formatBytes: formatBytes,
    formatRelativeTime: formatRelativeTime
  };
})();
