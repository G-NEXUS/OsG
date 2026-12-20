/* ==========================================================================
   WinWeb 11 — Offline Inline SVG Icon Library
   100% self-contained (zero external icon fonts or network requests)
   ========================================================================== */

(function () {
  'use strict';

  const Icons = {
    /* ---- G-Nexus & System Icons ---- */
    windowsLogo: function () {
      return `
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="gnxLogoGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#07152E"/>
              <stop offset="100%" stop-color="#02060F"/>
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#gnxLogoGrad)" stroke="#0099FF" stroke-width="1.35"/>
          <path d="M15.8 8.8A5.2 5.2 0 1 0 17.2 12h-4.6v2.1h2.4a3.1 3.1 0 1 1-.9-3.9l1.7-1.4z" fill="#00A6FF"/>
          <circle cx="17.3" cy="6.7" r="1.45" fill="#70E0FF"/>
        </svg>`;
    },

    explorer: function () {
      return `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M5 12C5 9.8 6.8 8 9 8h10.2c1.2 0 2.3.5 3.1 1.4L25 12.5H39c2.2 0 4 1.8 4 4V35c0 2.8-2.2 5-5 5H10c-2.8 0-5-2.2-5-5V12z" fill="#E3B334"/>
          <path d="M5 17h38v18c0 2.8-2.2 5-5 5H10c-2.8 0-5-2.2-5-5V17z" fill="#FCD667"/>
          <path d="M5 17h38v3H5v-3z" fill="#FCE59B" opacity="0.7"/>
          <rect x="15" y="27" width="18" height="13" rx="2" fill="#0078D4"/>
          <rect x="18" y="29" width="12" height="3" rx="1.5" fill="#70C5FF"/>
        </svg>`;
    },

    settings: function () {
      return `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="wwGearGrad" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#8A9AA9"/>
              <stop offset="50%" stop-color="#5A6C7E"/>
              <stop offset="100%" stop-color="#3C4C5C"/>
            </linearGradient>
          </defs>
          <path d="M21 5h6l1.3 5.1c1.3.4 2.5.9 3.6 1.6l4.6-2.7 4.2 4.2-2.7 4.6c.7 1.1 1.2 2.3 1.6 3.6L44.7 23v6l-5.1 1.3c-.4 1.3-.9 2.5-1.6 3.6l2.7 4.6-4.2 4.2-4.6-2.7c-1.1.7-2.3 1.2-3.6 1.6L27 46.7h-6l-1.3-5.1c-1.3-.4-2.5-.9-3.6-1.6l-4.6 2.7-4.2-4.2 2.7-4.6c-.7-1.1-1.2-2.3-1.6-3.6L3.3 29v-6l5.1-1.3c.4-1.3.9-2.5 1.6-3.6l-2.7-4.6 4.2-4.2 4.6 2.7c1.1-.7 2.3-1.2 3.6-1.6L21 5z" fill="url(#wwGearGrad)" transform="scale(0.92) translate(2 0)"/>
          <circle cx="24" cy="24" r="9.5" fill="#DCE5EE"/>
          <circle cx="24" cy="24" r="5.5" fill="#0078D4"/>
        </svg>`;
    },

    notepad: function () {
      return `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="32" height="35" rx="4" fill="#2A7AC8"/>
          <rect x="8" y="6" width="32" height="34" rx="4" fill="#7CC4FA"/>
          <rect x="13" y="15" width="22" height="2.4" rx="1.2" fill="#1F5F9F" opacity="0.7"/>
          <rect x="13" y="21" width="22" height="2.4" rx="1.2" fill="#1F5F9F" opacity="0.7"/>
          <rect x="13" y="27" width="16" height="2.4" rx="1.2" fill="#1F5F9F" opacity="0.7"/>
          <rect x="14" y="4" width="3.5" height="6" rx="1.75" fill="#1F5F9F"/>
          <rect x="22.25" y="4" width="3.5" height="6" rx="1.75" fill="#1F5F9F"/>
          <rect x="30.5" y="4" width="3.5" height="6" rx="1.75" fill="#1F5F9F"/>
        </svg>`;
    },

    folder: function () {
      return `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M4 13c0-2.2 1.8-4 4-4h10.5c1.1 0 2.2.5 2.9 1.3L24 13h16c2.2 0 4 1.8 4 4v19c0 2.8-2.2 5-5 5H9c-2.8 0-5-2.2-5-5V13z" fill="#DBA62B"/>
          <path d="M4 18h40v18c0 2.8-2.2 5-5 5H9c-2.8 0-5-2.2-5-5V18z" fill="#FCD667"/>
          <rect x="4" y="18" width="40" height="2.6" fill="#FEE89C" opacity="0.72"/>
        </svg>`;
    },

    textFile: function () {
      return `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M11 6h18l9 9v26c0 1.7-1.3 3-3 3H11c-1.7 0-3-1.3-3-3V9c0-1.7 1.3-3 3-3z" fill="#F6F9FC" stroke="#B6C4D4" stroke-width="1.5"/>
          <path d="M29 6l9 9h-6c-1.7 0-3-1.3-3-3V6z" fill="#D5E1EE"/>
          <rect x="14" y="21" width="20" height="2.5" rx="1.2" fill="#5A8AC2"/>
          <rect x="14" y="27" width="20" height="2.5" rx="1.2" fill="#8AA4C0"/>
          <rect x="14" y="33" width="13" height="2.5" rx="1.2" fill="#8AA4C0"/>
        </svg>`;
    },

    thisPc: function () {
      return `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="6" y="8" width="36" height="24" rx="3" fill="#2A3A4D"/>
          <rect x="8.5" y="10.5" width="31" height="19" rx="1.5" fill="url(#wwScreenGrad)"/>
          <defs>
            <linearGradient id="wwScreenGrad" x1="8" y1="10" x2="40" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#35A0F4"/>
              <stop offset="100%" stop-color="#0D57B0"/>
            </linearGradient>
          </defs>
          <rect x="20" y="32" width="8" height="5" fill="#7C8D9E"/>
          <rect x="14" y="37" width="20" height="3" rx="1.5" fill="#5D6F82"/>
        </svg>`;
    },

    recycleBin: function () {
      return `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M13 13h22l-2.2 26.2c-.2 2.1-2 3.8-4.1 3.8h-9.4c-2.1 0-3.9-1.7-4.1-3.8L13 13z" fill="#CFDCE8" stroke="#8597A9" stroke-width="1.4"/>
          <path d="M10 10.5c0-1.1.9-2 2-2h24c1.1 0 2 .9 2 2V13H10v-2.5z" fill="#9BB0C4"/>
          <rect x="19" y="5.5" width="10" height="3" rx="1.5" fill="#7A90A6"/>
          <line x1="20" y1="19" x2="21" y2="37" stroke="#8AA0B5" stroke-width="2" stroke-linecap="round"/>
          <line x1="28" y1="19" x2="27" y2="37" stroke="#8AA0B5" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
    },

    picturesFolder: function () {
      return `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M4 13c0-2.2 1.8-4 4-4h10.5c1.1 0 2.2.5 2.9 1.3L24 13h16c2.2 0 4 1.8 4 4v19c0 2.8-2.2 5-5 5H9c-2.8 0-5-2.2-5-5V13z" fill="#2A7FB8"/>
          <path d="M4 18h40v18c0 2.8-2.2 5-5 5H9c-2.8 0-5-2.2-5-5V18z" fill="#54B2E8"/>
          <circle cx="16" cy="26" r="2.8" fill="#FFE680"/>
          <path d="M12 37l8.5-9 6 6.5 4.5-4.5 7 7H12z" fill="#1B6698" opacity="0.85"/>
        </svg>`;
    },

    backupDrive: function () {
      return `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="10" y="10" width="28" height="32" rx="5" fill="#465A6E"/>
          <rect x="13" y="13" width="22" height="16" rx="2" fill="#DCE6F2"/>
          <path d="M24 16v9m0 0l-3.5-3.5M24 25l3.5-3.5" stroke="#0078D4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="17" y="34" width="14" height="3" rx="1.5" fill="#70C5FF"/>
        </svg>`;
    },

    /* ---- Monochrome Fluent UI Icons ---- */
    search: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="9" cy="9" r="5.5"/><path d="M13.2 13.2L17 17"/></svg>`;
    },
    wifi: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 7.5a11.5 11.5 0 0 1 15 0"/><path d="M5.5 10.7a7.3 7.3 0 0 1 9 0"/><path d="M8.2 13.8a3.2 3.2 0 0 1 3.6 0"/><circle cx="10" cy="16.2" r="1" fill="currentColor" stroke="none"/></svg>`;
    },
    volume: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h3.2L10 4.5v11L6.2 12H3V8z"/><path d="M13.2 7.5a4 4 0 0 1 0 5"/><path d="M15.6 5.2a7.2 7.2 0 0 1 0 9.6"/></svg>`;
    },
    volumeMute: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h3.2L10 4.5v11L6.2 12H3V8z"/><path d="M13 8l4 4m0-4l-4 4"/></svg>`;
    },
    battery: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="6" width="14" height="8" rx="1.6"/><rect x="4" y="8" width="9" height="4" rx="0.6" fill="currentColor" stroke="none"/><path d="M17.5 8.5v3" stroke-linecap="round"/></svg>`;
    },
    bluetooth: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6.5l8 7-4 3.5v-14l4 3.5-8 7"/></svg>`;
    },
    airplane: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M17 10l-14-5 2.5 5L3 15l14-5z"/><path d="M5.5 10H10"/></svg>`;
    },
    nightLight: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.8 12.6A6 6 0 0 1 7.4 5.2a6.2 6.2 0 1 0 7.4 7.4z"/></svg>`;
    },
    sun: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10" cy="10" r="3.5"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/></svg>`;
    },
    power: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M10 3v6.2"/><path d="M5.8 5.6a6.5 6.5 0 1 0 8.4 0"/></svg>`;
    },
    restart: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a6 6 0 1 1 1.8 4.3"/><path d="M4 15v-4h4"/></svg>`;
    },
    lock: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="4.5" y="9" width="11" height="8" rx="2"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/></svg>`;
    },
    refresh: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 10a6 6 0 1 1-1.6-4.1"/><path d="M16 4v4h-4"/></svg>`;
    },
    plus: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M10 4v12M4 10h12"/></svg>`;
    },
    folderPlus: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 5.5a1.5 1.5 0 0 1 1.5-1.5h4l1.8 2H16a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 16 16H4a1.5 1.5 0 0 1-1.5-1.5v-9z"/><path d="M10 9v4M8 11h4"/></svg>`;
    },
    filePlus: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h7l3.5 3.5V16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M10 9.5v4M8 11.5h4"/></svg>`;
    },
    image: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="3" y="4" width="14" height="12" rx="2"/><circle cx="7.2" cy="8.2" r="1.3"/><path d="M3 13.5l4-4 3.5 3.5 2.5-2.5 4 4"/></svg>`;
    },
    rename: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 4.5l3 3-8.5 8.5H4v-3l8.5-8.5z"/></svg>`;
    },
    trash: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6h11M8 6V4h4v2M6 6l.8 10a1 1 0 0 0 1 .9h4.4a1 1 0 0 0 1-.9L14 6"/></svg>`;
    },
    restore: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9a6 6 0 1 1 1.5 5"/><path d="M4 5v4h4"/></svg>`;
    },
    back: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 5l-5 5 5 5"/></svg>`;
    },
    forward: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 5l5 5-5 5"/></svg>`;
    },
    up: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l5-5 5 5"/></svg>`;
    },
    grid: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"/></svg>`;
    },
    list: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 5.5h12M4 10h12M4 14.5h12"/></svg>`;
    },
    save: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3h8L17 6.5V15a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 4 15V4.5z"/><path d="M7 3v4h6V3M7 16.5v-5h6v5"/></svg>`;
    },
    download: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v9.5m0 0l-3.5-3.5M10 12.5l3.5-3.5M4 15.5v.5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-.5"/></svg>`;
    },
    upload: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13.5V4m0 0L6.5 7.5M10 4l3.5 3.5M4 15.5v.5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-.5"/></svg>`;
    },
    gearOutline: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="2.7"/><path d="M10 3v1.8M10 15.2V17M3 10h1.8M15.2 10H17M5 5l1.3 1.3M13.7 13.7L15 15M15 5l-1.3 1.3M6.3 13.7L5 15"/></svg>`;
    },
    palette: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M10 3a7 7 0 1 0 0 14c1.2 0 1.8-.8 1.8-1.6 0-.5-.2-.9-.4-1.3-.3-.4-.1-.9.4-.9H13a4 4 0 0 0 4-4A6.2 6.2 0 0 0 10 3z"/><circle cx="7" cy="9" r="0.9" fill="currentColor"/><circle cx="10" cy="6.8" r="0.9" fill="currentColor"/><circle cx="13.2" cy="8.5" r="0.9" fill="currentColor"/></svg>`;
    },
    database: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><ellipse cx="10" cy="5.5" rx="6" ry="2.5"/><path d="M4 5.5v4.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V5.5"/><path d="M4 10v4.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V10"/></svg>`;
    },
    monitor: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2.5" y="3.5" width="15" height="10" rx="1.5"/><path d="M7 16.5h6M10 13.5v3" stroke-linecap="round"/></svg>`;
    },
    openExternal: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-3"/><path d="M11 4h5v5M16 4l-7 7"/></svg>`;
    },
    home: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3.5 9.5L10 4l6.5 5.5v6a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1v-6z"/></svg>`;
    },
    themeContrast: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="6.5"/><path d="M10 3.5a6.5 6.5 0 0 1 0 13V3.5z" fill="currentColor"/></svg>`;
    },
    winMin: function () {
      return `<svg viewBox="0 0 12 12"><line x1="1.5" y1="6" x2="10.5" y2="6" stroke="currentColor" stroke-width="1.2"/></svg>`;
    },
    winMax: function () {
      return `<svg viewBox="0 0 12 12"><rect x="1.8" y="1.8" width="8.4" height="8.4" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`;
    },
    winRestore: function () {
      return `<svg viewBox="0 0 12 12"><rect x="1.6" y="3.4" width="6.8" height="6.8" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M3.8 3.4V2.1a.6.6 0 0 1 .6-.6h5.5a.6.6 0 0 1 .6.6v5.5a.6.6 0 0 1-.6.6H8.4" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`;
    },
    winClose: function () {
      return `<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`;
    },
    folderSmall: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M2.5 5.5A1.5 1.5 0 0 1 4 4h4l1.7 2H16a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 16 16H4a1.5 1.5 0 0 1-1.5-1.5v-9z"/></svg>`;
    },
    fileTextSmall: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h7l3.5 3.5V16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M7.5 10h5M7.5 13h3.5"/></svg>`;
    },
    check: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>`;
    },
    mic: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="7.5" y="2.8" width="5" height="8.8" rx="2.5"/><path d="M4.5 9.8a5.5 5.5 0 0 0 11 0M10 15.3v2.2"/></svg>`;
    },
    send: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 15.5V4.5m0 0L5.5 9M10 4.5L14.5 9"/></svg>`;
    },
    chat: function () {
      return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3.5 5.5A2 2 0 0 1 5.5 3.5h9a2 2 0 0 1 2 2v6.5a2 2 0 0 1-2 2H8.2l-3.7 3v-3h-.1a.9.9 0 0 1-.9-.9V5.5z"/></svg>`;
    },
    ashleyOrb: function () {
      return `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="ashOrbOuter" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#00E0FF"/>
              <stop offset="50%" stop-color="#007BFF"/>
              <stop offset="100%" stop-color="#002D9C"/>
            </linearGradient>
            <radialGradient id="ashOrbCore" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
              <stop offset="50%" stop-color="#00D4FF" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#020814" stop-opacity="0.22"/>
            </radialGradient>
          </defs>
          <circle cx="24" cy="24" r="19" fill="url(#ashOrbOuter)"/>
          <circle cx="24" cy="24" r="19" fill="url(#ashOrbCore)"/>
          <path d="M12 24c4-6 8-6 12 0s8 6 12 0" stroke="#FFFFFF" stroke-opacity="0.82" stroke-width="2.2" stroke-linecap="round"/>
        </svg>`;
    }
  };

  window.WinIcons = Icons;
})();
