/* ==========================================================================
   G-Nexus — Ashley AI (iOS Siri-Style Voice Assistant)
   Calls /api/ashley (Gemini Interactions API + Function Calling) when hosted,
   with Web Speech voice input/output, "Hey Ashley" wake mode, and live timers.
   ========================================================================== */

(function () {
  'use strict';

  window.WinApps = window.WinApps || {};

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const hasSpeechRec = Boolean(SpeechRec);
  const hasSpeechSynth = typeof window.speechSynthesis !== 'undefined';

  let isOpen = false;
  let state = 'idle'; // 'idle' | 'listening' | 'thinking' | 'speaking'
  let voiceReplyEnabled = true;
  let wakeWordEnabled = false;
  let showHistory = false;
  let transcript = '';
  let lastReply = 'Hi, I’m Ashley. Ask me anything or tell me what to do on G-Nexus.';
  let lastError = '';
  let lastActions = [];
  let history = []; // { role: 'user' | 'assistant', text: string }

  let activeRec = null;
  let wakeRec = null;
  let activeTimer = null; // { endsAt, label, intervalId }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getDesktopContext() {
    const s = window.WinStorage.getSettings();
    const stats = window.WinStorage.getStorageStats();
    const recent = window.WinStorage.getRecentItems(6).map(function (n) { return n.name; });
    const now = new Date();
    return {
      userName: s.userName || 'Portable User',
      localTime: now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
      localDate: now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      theme: s.theme,
      wallpaper: s.wallpaper,
      brightness: s.brightness,
      volume: s.volume,
      muted: s.muted,
      wifi: s.wifi,
      bluetooth: s.bluetooth,
      nightLight: s.nightLight,
      airplane: s.airplane,
      folderCount: stats.folderCount,
      fileCount: stats.fileCount,
      recentFiles: recent
    };
  }

  function setState(nextState) {
    state = nextState;
    const overlay = document.getElementById('ashley-overlay');
    if (overlay) overlay.setAttribute('data-state', state);
    const statusEl = document.getElementById('ashley-status-text');
    if (statusEl) {
      const labels = {
        idle: wakeWordEnabled ? 'Listening for "Hey Ashley"' : 'Ready to help',
        listening: 'Listening...',
        thinking: 'Thinking...',
        speaking: 'Speaking...'
      };
      statusEl.textContent = labels[state] || 'Ready';
    }
    const micBtn = document.getElementById('ashley-mic-btn');
    if (micBtn) micBtn.classList.toggle('listening', state === 'listening');
  }

  /* ---- Web Speech Synthesis (Natural Female Voice) ---- */
  function pickVoice() {
    if (!hasSpeechSynth) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const preferred = [
      'Samantha', 'Karen', 'Moira', 'Tessa', 'Microsoft Aria',
      'Microsoft Jenny', 'Microsoft Zira', 'Google UK English Female',
      'Google US English', 'Ava', 'Allison', 'Susan'
    ];
    for (let i = 0; i < preferred.length; i++) {
      const match = voices.find(function (v) { return v.name.toLowerCase().includes(preferred[i].toLowerCase()); });
      if (match) return match;
    }
    return voices.find(function (v) { return v.lang && v.lang.toLowerCase().startsWith('en'); }) || voices[0] || null;
  }

  function stopSpeaking() {
    if (hasSpeechSynth) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    if (state === 'speaking') setState('idle');
  }

  function speakText(text) {
    if (!voiceReplyEnabled || !hasSpeechSynth || !text) {
      if (state !== 'listening') setState('idle');
      return;
    }
    const s = window.WinStorage.getSettings();
    if (s.muted || s.volume === 0) {
      setState('idle');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voice = pickVoice();
      if (voice) utter.voice = voice;
      utter.rate = 1.03;
      utter.pitch = 1.06;
      utter.volume = Math.max(0.1, Math.min(1, (s.volume || 65) / 100));
      utter.onstart = function () { setState('speaking'); };
      utter.onend = function () { if (state === 'speaking') setState('idle'); };
      utter.onerror = function () { if (state === 'speaking') setState('idle'); };
      window.speechSynthesis.speak(utter);
    } catch (e) {
      setState('idle');
    }
  }

  /* ---- Gentle Web Audio Chime (no external mp3 required) ---- */
  function playChime(isAlarm) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const freqs = isAlarm ? [587.3, 880, 1174.6] : [523.2, 659.2];
      freqs.forEach(function (freq, idx) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + idx * (isAlarm ? 0.16 : 0.08);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.08, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, t + (isAlarm ? 0.45 : 0.22));
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + (isAlarm ? 0.48 : 0.24));
      });
    } catch (e) {}
  }

  /* ---- Live Countdown Timer ---- */
  function startTimer(seconds, label) {
    clearTimer();
    const totalSec = Math.max(1, Math.min(86400, Math.round(Number(seconds) || 60)));
    const cleanLabel = (label || 'Timer').trim();
    const endsAt = Date.now() + totalSec * 1000;

    let card = document.getElementById('ashley-timer-card');
    if (!card) {
      card = document.createElement('div');
      card.id = 'ashley-timer-card';
      card.className = 'ashley-timer-card';
      document.body.appendChild(card);
    }

    function formatClock(sec) {
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      if (h > 0) {
        return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      }
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function tick() {
      const rem = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      card.innerHTML =
        '<div>' +
          '<div class="ashley-timer-time">' + formatClock(rem) + '</div>' +
          '<div class="ashley-timer-label">' + escapeHtml(cleanLabel) + '</div>' +
        '</div>' +
        '<button type="button" class="win-btn" id="ashley-timer-cancel" style="padding:4px 10px;font-size:11.5px;">Cancel</button>';
      card.querySelector('#ashley-timer-cancel').addEventListener('click', clearTimer);

      if (rem <= 0) {
        clearTimer();
        playChime(true);
        window.WinUI.showToast(cleanLabel + ' is done!');
        speakText('Your ' + cleanLabel + ' is done.');
      }
    }

    tick();
    const intervalId = setInterval(tick, 500);
    activeTimer = { endsAt: endsAt, label: cleanLabel, intervalId: intervalId };
    return 'Timer set for ' + formatClock(totalSec) + ' (' + cleanLabel + ')';
  }

  function clearTimer() {
    if (activeTimer && activeTimer.intervalId) {
      clearInterval(activeTimer.intervalId);
    }
    activeTimer = null;
    const card = document.getElementById('ashley-timer-card');
    if (card && card.parentNode) card.parentNode.removeChild(card);
  }

  /* ---- Execute G-Nexus Desktop Actions Returned by Ashley ---- */
  function executeDesktopAction(action) {
    if (!action || !action.name) return null;
    const args = action.args || {};

    switch (action.name) {
      case 'open_app': {
        const target = String(args.target || 'explorer').toLowerCase();
        if (target === 'notepad') {
          window.WinApps.openNotepad();
          return 'Opened Notepad';
        }
        if (target === 'settings') {
          window.WinApps.openSettings(args.settingsPage || 'personalization');
          return 'Opened Settings';
        }
        const folderId = target === 'explorer' ? 'desktop' : target;
        window.WinApps.openExplorer(folderId);
        return 'Opened ' + (target === 'trash' ? 'Recycle Bin' : target.charAt(0).toUpperCase() + target.slice(1));
      }

      case 'set_theme': {
        const theme = args.theme === 'dark' ? 'dark' : 'light';
        const cur = window.WinStorage.getSettings();
        const patch = { theme: theme };
        if (cur.autoThemeWallpaper && (cur.wallpaper === 'electric-nexus' || cur.wallpaper === 'bloom-light' || cur.wallpaper === 'bloom-dark')) {
          patch.wallpaper = theme === 'dark' ? 'electric-nexus' : 'bloom-light';
        }
        window.WinStorage.updateSettings(patch);
        return 'Switched to ' + (theme === 'dark' ? 'Dark' : 'Light') + ' mode';
      }

      case 'set_wallpaper': {
        const wpId = String(args.wallpaper || 'bloom-light');
        const found = window.WinStorage.getAllWallpapers().find(function (w) { return w.id === wpId; });
        if (found) {
          window.WinStorage.updateSettings({ wallpaper: found.id });
          return 'Changed wallpaper to ' + found.name;
        }
        return null;
      }

      case 'set_brightness': {
        const level = Math.max(30, Math.min(100, Math.round(Number(args.level) || 100)));
        window.WinStorage.updateSettings({ brightness: level });
        return 'Set brightness to ' + level + '%';
      }

      case 'set_volume': {
        const patch = {};
        if (typeof args.muted === 'boolean') patch.muted = args.muted;
        if (typeof args.level === 'number') {
          patch.volume = Math.max(0, Math.min(100, Math.round(args.level)));
          if (patch.volume > 0 && typeof args.muted !== 'boolean') patch.muted = false;
          if (patch.volume === 0) patch.muted = true;
        }
        window.WinStorage.updateSettings(patch);
        return patch.muted ? 'Muted volume' : 'Set volume to ' + (patch.volume ?? window.WinStorage.getSettings().volume) + '%';
      }

      case 'toggle_quick_setting': {
        const key = String(args.setting || '');
        const allowed = ['wifi', 'bluetooth', 'nightLight', 'airplane'];
        if (!allowed.includes(key)) return null;
        const enabled = Boolean(args.enabled);
        const patch = {};
        patch[key] = enabled;
        window.WinStorage.updateSettings(patch);
        const names = { wifi: 'Wi-Fi', bluetooth: 'Bluetooth', nightLight: 'Night light', airplane: 'Airplane mode' };
        return 'Turned ' + (enabled ? 'on ' : 'off ') + names[key];
      }

      case 'create_folder': {
        const name = String(args.name || 'New folder').trim();
        const loc = ['desktop', 'documents', 'notes', 'pictures'].includes(args.location) ? args.location : 'desktop';
        const node = window.WinStorage.createFolder(loc, name);
        return 'Created folder "' + node.name + '" on ' + loc;
      }

      case 'create_note': {
        const title = String(args.title || 'Ashley Note.txt').trim();
        const content = String(args.content || '');
        const loc = ['desktop', 'documents', 'notes'].includes(args.location) ? args.location : 'notes';
        const node = window.WinStorage.createTextFile(loc, title, content);
        if (args.open !== false) {
          window.WinApps.openNotepad(node.id);
        }
        return 'Saved note "' + node.name + '"';
      }

      case 'set_timer': {
        return startTimer(args.seconds, args.label || 'Timer');
      }

      case 'lock_screen': {
        close();
        setTimeout(function () { window.WinSystem.lock(); }, 420);
        return 'Locking G-Nexus';
      }

      case 'restart_system': {
        close();
        setTimeout(function () { window.WinSystem.restart(); }, 420);
        return 'Restarting G-Nexus';
      }

      default:
        return null;
    }
  }

  /* ---- Direct Local USB (file://) Basic Commands When No Server Exists ---- */
  function handleOfflineFileProtocol(text) {
    const q = text.toLowerCase();
    const actions = [];
    let reply = '';

    if (q.includes('dark mode') || q.includes('dark theme')) {
      actions.push({ name: 'set_theme', args: { theme: 'dark' } });
      reply = "Done, I've switched to Dark mode.";
    } else if (q.includes('light mode') || q.includes('light theme')) {
      actions.push({ name: 'set_theme', args: { theme: 'light' } });
      reply = "Done, I've switched to Light mode.";
    } else if (q.includes('explorer') || q.includes('files')) {
      actions.push({ name: 'open_app', args: { target: 'explorer' } });
      reply = 'Opening File Explorer.';
    } else if (q.includes('settings')) {
      actions.push({ name: 'open_app', args: { target: 'settings' } });
      reply = 'Opening Settings.';
    } else if (q.includes('notepad')) {
      actions.push({ name: 'open_app', args: { target: 'notepad' } });
      reply = 'Opening Notepad.';
    } else if (q.includes('time')) {
      reply = 'It is ' + new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) + '.';
    } else if (q.includes('date') || q.includes('day')) {
      reply = 'Today is ' + new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + '.';
    } else if (q.match(/timer.*?(\d+)\s*(sec|second|min|minute)/)) {
      const m = q.match(/timer.*?(\d+)\s*(sec|second|min|minute)/);
      const secs = Number(m[1]) * (m[2].startsWith('min') ? 60 : 1);
      actions.push({ name: 'set_timer', args: { seconds: secs, label: 'Timer' } });
      reply = 'Got it, timer set for ' + m[1] + ' ' + m[2] + (Number(m[1]) > 1 ? 's' : '') + '.';
    } else if (q.includes('lock')) {
      actions.push({ name: 'lock_screen', args: {} });
      reply = 'Locking your screen.';
    } else {
      return {
        reply: '',
        actions: [],
        error: 'You opened index.html directly from disk, so only local desktop shortcuts are available. Run G-Nexus through its server for full AI conversations.'
      };
    }
    return { reply: reply, actions: actions, error: '' };
  }

  /* ---- Send Prompt to Ashley ---- */
  async function askAshley(rawText) {
    const text = (rawText || '').trim();
    if (!text) return;

    stopSpeaking();
    stopListening();

    transcript = text;
    lastError = '';
    lastActions = [];
    history.push({ role: 'user', text: text });
    if (history.length > 20) history = history.slice(-20);

    setState('thinking');
    render();

    // Direct USB file:// fallback (no HTTP server running)
    if (window.location.protocol === 'file:') {
      const localRes = handleOfflineFileProtocol(text);
      if (localRes.error) {
        lastError = localRes.error;
        setState('idle');
        render();
        return;
      }
      lastActions = localRes.actions.map(executeDesktopAction).filter(Boolean);
      lastReply = localRes.reply;
      history.push({ role: 'assistant', text: lastReply });
      render();
      speakText(lastReply);
      return;
    }

    try {
      const response = await fetch('/api/ashley', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          context: getDesktopContext(),
          history: history.slice(0, -1).slice(-8)
        })
      });

      const data = await response.json().catch(function () { return {}; });
      if (!response.ok) {
        lastError = data.error || 'Ashley could not respond right now. Please try again.';
        setState('idle');
        render();
        return;
      }

      const actions = Array.isArray(data.actions) ? data.actions : [];
      lastActions = actions.map(executeDesktopAction).filter(Boolean);
      lastReply = (data.reply || 'Done.').trim();
      history.push({ role: 'assistant', text: lastReply });
      if (history.length > 20) history = history.slice(-20);
      render();
      speakText(lastReply);
    } catch (err) {
      lastError = 'Could not reach the Ashley server. Check your connection and try again.';
      setState('idle');
      render();
    }
  }

  /* ---- Voice Recognition (Single Command) ---- */
  function stopListening() {
    if (activeRec) {
      try { activeRec.abort(); } catch (e) {}
      activeRec = null;
    }
    if (state === 'listening') setState('idle');
  }

  function startListening() {
    if (!hasSpeechRec) {
      lastError = 'Voice input is not supported in this browser. Type your request below.';
      render();
      return;
    }
    stopSpeaking();
    stopWakeListener();

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      activeRec = rec;

      let finalCaptured = '';
      lastError = '';
      transcript = '';
      setState('listening');
      playChime(false);
      render();

      rec.onresult = function (ev) {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const piece = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) {
            finalCaptured += piece;
          } else {
            interim += piece;
          }
        }
        transcript = (finalCaptured + interim).trim();
        const tEl = document.getElementById('ashley-transcript');
        if (tEl) tEl.textContent = transcript;
      };

      rec.onerror = function (ev) {
        activeRec = null;
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          lastError = 'Microphone permission was blocked. Allow microphone access or type below.';
        }
        setState('idle');
        render();
        if (wakeWordEnabled) startWakeListener();
      };

      rec.onend = function () {
        activeRec = null;
        const spoken = finalCaptured.trim() || transcript.trim();
        if (spoken) {
          askAshley(spoken);
        } else if (state === 'listening') {
          setState('idle');
          render();
        }
        if (wakeWordEnabled) {
          setTimeout(startWakeListener, 400);
        }
      };

      rec.start();
    } catch (e) {
      activeRec = null;
      lastError = 'Could not start the microphone.';
      setState('idle');
      render();
    }
  }

  /* ---- Optional "Hey Ashley" Wake Word Mode ---- */
  function stopWakeListener() {
    if (wakeRec) {
      try { wakeRec.abort(); } catch (e) {}
      wakeRec = null;
    }
  }

  function startWakeListener() {
    if (!wakeWordEnabled || !hasSpeechRec || activeRec) return;
    stopWakeListener();
    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      wakeRec = rec;

      rec.onresult = function (ev) {
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const phrase = ev.results[i][0].transcript.trim();
          const match = phrase.match(/(?:hey\s+)?ashley[\s,]*(.*)/i);
          if (match) {
            const remainder = (match[1] || '').trim();
            stopWakeListener();
            open(false);
            if (remainder.length > 2 && ev.results[i].isFinal) {
              askAshley(remainder);
            } else {
              startListening();
            }
            return;
          }
        }
      };

      rec.onend = function () {
        wakeRec = null;
        if (wakeWordEnabled && !activeRec) {
          setTimeout(startWakeListener, 350);
        }
      };

      rec.onerror = function () {
        wakeRec = null;
      };

      rec.start();
    } catch (e) {
      wakeRec = null;
    }
  }

  /* ---- Render Floating Siri-Style Overlay ---- */
  function render() {
    const overlay = document.getElementById('ashley-overlay');
    if (!overlay) return;
    overlay.setAttribute('data-state', state);

    const statusLabels = {
      idle: wakeWordEnabled ? 'Listening for "Hey Ashley"' : 'Ready to help',
      listening: 'Listening...',
      thinking: 'Thinking...',
      speaking: 'Speaking...'
    };

    let stageHtml = '';
    if (showHistory && history.length) {
      stageHtml = history.map(function (msg) {
        return (
          '<div class="ashley-msg ' + msg.role + '">' +
            '<div class="ashley-msg-bubble">' + escapeHtml(msg.text) + '</div>' +
          '</div>'
        );
      }).join('');
      if (lastActions.length) {
        stageHtml += '<div class="ashley-action-log">' + lastActions.map(function (a) {
          return '<div class="ashley-action-line">' + window.WinIcons.check() + '<span>' + escapeHtml(a) + '</span></div>';
        }).join('') + '</div>';
      }
    } else {
      if (transcript) {
        stageHtml += '<div class="ashley-transcript" id="ashley-transcript">' + escapeHtml(transcript) + '</div>';
      } else {
        stageHtml += '<div class="ashley-transcript" id="ashley-transcript" style="display:none;"></div>';
      }
      if (state === 'thinking') {
        stageHtml += '<div class="ashley-hero-reply" style="color:var(--text-secondary);">Just a moment…</div>';
      } else if (state !== 'listening') {
        stageHtml += '<div class="ashley-hero-reply">' + escapeHtml(lastReply) + '</div>';
      }
      if (lastActions.length) {
        stageHtml += '<div class="ashley-action-log">' + lastActions.map(function (a) {
          return '<div class="ashley-action-line">' + window.WinIcons.check() + '<span>' + escapeHtml(a) + '</span></div>';
        }).join('') + '</div>';
      }
      if (!history.length && state === 'idle') {
        stageHtml +=
          '<div class="ashley-suggestions">' +
            '<button type="button" class="ashley-suggestion-btn" data-prompt="Switch to dark mode">Dark mode</button>' +
            '<button type="button" class="ashley-suggestion-btn" data-prompt="Open File Explorer">Open Explorer</button>' +
            '<button type="button" class="ashley-suggestion-btn" data-prompt="Set a 1 minute timer">1 min timer</button>' +
            '<button type="button" class="ashley-suggestion-btn" data-prompt="What time is it?">Time &amp; date</button>' +
          '</div>';
      }
    }

    if (lastError) {
      stageHtml += '<div class="ashley-error-text">' + escapeHtml(lastError) + '</div>';
    }

    const inputEl = overlay.querySelector('#ashley-input');
    const draft = inputEl ? inputEl.value : '';
    const wasFocused = document.activeElement === inputEl;

    overlay.innerHTML =
      '<div class="ashley-header">' +
        '<div class="ashley-orb-stage" id="ashley-orb-btn" title="Tap to speak to Ashley">' +
          '<div class="ashley-orb-halo"></div>' +
          '<div class="ashley-orb"></div>' +
        '</div>' +
        '<div class="ashley-heading-meta">' +
          '<div class="ashley-name">Ashley</div>' +
          '<div class="ashley-status-text" id="ashley-status-text">' + (statusLabels[state] || 'Ready') + '</div>' +
        '</div>' +
        '<div class="ashley-header-actions">' +
          '<button type="button" class="ashley-icon-btn' + (showHistory ? ' active' : '') + '" id="ashley-hist-btn" title="Conversation history" aria-label="Conversation history">' +
            window.WinIcons.chat() +
          '</button>' +
          '<button type="button" class="ashley-icon-btn' + (voiceReplyEnabled ? ' active' : '') + '" id="ashley-voice-btn" title="' + (voiceReplyEnabled ? 'Mute voice replies' : 'Enable voice replies') + '" aria-label="Toggle voice replies">' +
            (voiceReplyEnabled ? window.WinIcons.volume() : window.WinIcons.volumeMute()) +
          '</button>' +
          '<button type="button" class="ashley-icon-btn" id="ashley-close-btn" title="Close Ashley" aria-label="Close Ashley">' +
            window.WinIcons.winClose() +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="ashley-stage" id="ashley-stage">' + stageHtml + '</div>' +
      '<form class="ashley-input-bar" id="ashley-form" autocomplete="off">' +
        '<input type="text" class="ashley-input" id="ashley-input" placeholder="Ask Ashley anything..." />' +
        '<button type="button" class="ashley-mic-btn' + (state === 'listening' ? ' listening' : '') + '" id="ashley-mic-btn" title="Speak to Ashley" aria-label="Speak to Ashley">' +
          window.WinIcons.mic() +
        '</button>' +
        '<button type="submit" class="ashley-send-btn" title="Send" aria-label="Send">' +
          window.WinIcons.send() +
        '</button>' +
      '</form>' +
      '<div class="ashley-footer-meta">' +
        '<button type="button" class="ashley-wake-toggle' + (wakeWordEnabled ? ' active' : '') + '" id="ashley-wake-btn">' +
          '<span>' + (wakeWordEnabled ? '"Hey Ashley" is on' : 'Turn on "Hey Ashley"') + '</span>' +
        '</button>' +
        '<span>Alt + A</span>' +
      '</div>';

    const newInput = overlay.querySelector('#ashley-input');
    if (draft) newInput.value = draft;
    if (wasFocused) newInput.focus();

    const stage = overlay.querySelector('#ashley-stage');
    if (stage && showHistory) stage.scrollTop = stage.scrollHeight;

    overlay.querySelector('#ashley-orb-btn').addEventListener('click', function () {
      if (state === 'listening') stopListening();
      else startListening();
    });
    overlay.querySelector('#ashley-mic-btn').addEventListener('click', function () {
      if (state === 'listening') stopListening();
      else startListening();
    });
    overlay.querySelector('#ashley-close-btn').addEventListener('click', close);
    overlay.querySelector('#ashley-hist-btn').addEventListener('click', function () {
      showHistory = !showHistory;
      render();
    });
    overlay.querySelector('#ashley-voice-btn').addEventListener('click', function () {
      voiceReplyEnabled = !voiceReplyEnabled;
      if (!voiceReplyEnabled) stopSpeaking();
      render();
    });
    overlay.querySelector('#ashley-wake-btn').addEventListener('click', function () {
      if (!hasSpeechRec) {
        lastError = 'Wake word listening requires a browser with Speech Recognition support.';
        render();
        return;
      }
      wakeWordEnabled = !wakeWordEnabled;
      if (wakeWordEnabled) startWakeListener();
      else stopWakeListener();
      render();
    });

    overlay.querySelector('#ashley-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      const val = newInput.value.trim();
      if (!val) return;
      newInput.value = '';
      askAshley(val);
    });

    overlay.querySelectorAll('[data-prompt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        askAshley(btn.getAttribute('data-prompt'));
      });
    });
  }

  function open(autoListen) {
    const overlay = document.getElementById('ashley-overlay');
    if (!overlay) return;
    if (window.WinTaskbar && typeof window.WinTaskbar.closeAllFlyouts === 'function') {
      window.WinTaskbar.closeAllFlyouts('ashley-overlay');
    }
    isOpen = true;
    render();
    overlay.classList.add('open');
    const tbBtn = document.getElementById('tb-app-ashley');
    if (tbBtn) tbBtn.classList.add('active');

    if (autoListen && hasSpeechRec) {
      startListening();
    } else {
      setTimeout(function () {
        const input = overlay.querySelector('#ashley-input');
        if (input) input.focus();
      }, 80);
    }
  }

  function close() {
    isOpen = false;
    stopListening();
    stopSpeaking();
    const overlay = document.getElementById('ashley-overlay');
    if (overlay) overlay.classList.remove('open');
    const tbBtn = document.getElementById('tb-app-ashley');
    if (tbBtn) tbBtn.classList.remove('active');
  }

  function toggle() {
    if (isOpen) close();
    else open(false);
  }

  function init() {
    // Load speech voices early so voice selection works smoothly
    if (hasSpeechSynth) {
      try { window.speechSynthesis.getVoices(); } catch (e) {}
    }
    render();

    document.addEventListener('keydown', function (ev) {
      if (ev.altKey && (ev.key === 'a' || ev.key === 'A')) {
        ev.preventDefault();
        toggle();
      } else if (ev.key === 'Escape' && isOpen) {
        close();
      }
    });
  }

  window.WinAshley = {
    init: init,
    open: open,
    close: close,
    toggle: toggle,
    isOpen: function () { return isOpen; },
    ask: askAshley
  };
  window.WinApps.openAshley = function () { open(false); };
})();
