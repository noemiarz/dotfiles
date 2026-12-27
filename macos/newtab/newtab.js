(() => {
  'use strict';

  const STATE_KEY = 'rei_ntp_state_v1';
  const WEATHER_KEY = 'rei_ntp_weather_v1';
  const WEATHER_TTL_MS = 30 * 60 * 1000;

  const DEFAULT_SHORTCUTS = [
    { id: 'sc-github', title: 'GitHub', url: 'https://github.com' },
    { id: 'sc-youtube', title: 'YouTube', url: 'https://www.youtube.com' },
    { id: 'sc-google', title: 'Google', url: 'https://www.google.com' },
    { id: 'sc-spotify', title: 'Spotify', url: 'https://open.spotify.com' },
    { id: 'sc-reddit', title: 'Reddit', url: 'https://www.reddit.com' },
    { id: 'sc-mail', title: 'Mail', url: 'https://mail.google.com' },
  ];

  const DEFAULT_STATE = {
    name: 'noemie',
    wallpaper: 'rei.webp',
    customWallpaperUrl: '',
    dim: 28,
    blur: 0,
    use24h: true,
    showSeconds: false,
    font: 'mono',
    showWeather: true,
    showPet: true,
    showPetSpeech: true,
    city: 'Frankfurt am Main',
    lat: 50.1109,
    lon: 8.6821,
    unit: 'C',
    shortcuts: DEFAULT_SHORTCUTS.map((item) => ({ ...item })),
  };

  const WALLPAPERS = {
    'rei.webp': { src: 'backgrounds/rei.webp', label: 'EVA-00 // REI AYANAMI' },
    'rei.png': { src: 'backgrounds/rei.png', label: 'EVA-00 // STATIC FRAME' },
    'rei-dark.png': { src: 'backgrounds/rei-dark.png', label: 'EVA-00 // TWILIGHT' },
    'rei-portrait.png': { src: 'backgrounds/rei-portrait.png', label: 'EVA-00 // PORTRAIT' },
  };

  const QUOTES = [
    { text: 'If I die, I can be replaced.', author: 'Rei Ayanami' },
    { text: 'I am not a doll.', author: 'Rei Ayanami' },
    { text: 'Because I have a bond with everyone through the Eva.', author: 'Rei Ayanami' },
    { text: 'Man fears the darkness, and so he scrapes away at the edges of it with fire.', author: 'Rei Ayanami' },
    { text: 'Those who hate themselves cannot love or trust others.', author: 'Rei Ayanami' },
    { text: 'Who am I? What am I?', author: 'Rei Ayanami' },
    { text: 'Thank you. Words of gratitude. The very first words.', author: 'Rei Ayanami' },
    { text: 'I don’t know what to feel in moments like this.', author: 'Rei Ayanami' },
    { text: 'You’re wrong. You don’t have to die. I’ll protect you.', author: 'Rei Ayanami' },
    { text: 'People cannot live without forgetting, yet they cannot forget without living.', author: 'Rei Ayanami' },
    { text: 'What is a human? A shadow cast in the light of another.', author: 'Rei Ayanami' },
    { text: 'If you know yourself, then you don’t need to pilot this anymore.', author: 'Rei Ayanami' },
    { text: 'Anywhere can be paradise as long as you have the will to live.', author: 'Yui Ikari' },
    { text: 'After all, you are alive, so you will always have the chance to be happy.', author: 'Yui Ikari' },
    { text: 'The only person who can sympathize with you and understand you is you.', author: 'Shinji Ikari' },
    { text: 'Sometimes you need a little wishful thinking just to keep on living.', author: 'Misato Katsuragi' },
    { text: 'Part of growing up means finding a way to interact with others while distancing pain.', author: 'Misato Katsuragi' },
    { text: 'Realizing that life is full of pain is the first step toward understanding others.', author: 'Misato Katsuragi' },
    { text: 'Understanding 100 percent of everything is impossible. That’s why we spend all our lives trying to understand.', author: 'Ryoji Kaji' },
    { text: 'People can only live with one another by hurting one another.', author: 'Kaworu Nagisa' },
    { text: 'Hope is the belief that people can understand each other someday.', author: 'Kaworu Nagisa' },
    { text: 'Music is wonderful. It gives humanity comfort and brings hearts together.', author: 'Kaworu Nagisa' },
    { text: 'I think I was born just to meet you.', author: 'Kaworu Nagisa' },
    { text: 'The human heart is the most fragile thing in the world, yet it endures.', author: 'Kozo Fuyutsuki' },
    { text: 'Humans are creatures who always live with loneliness.', author: 'Ritsuko Akagi' },
    { text: 'Every time we get closer, the Hedgehog’s Dilemma makes us afraid.', author: 'Ritsuko Akagi' },
    { text: 'Science is the power to reshape reality, but the heart decides why.', author: 'Ritsuko Akagi' },
    { text: 'God’s in his heaven. All’s right with the world.', author: 'NERV Motto' },
    { text: 'Time stops for no one, even when you wish you could stay in the quiet.', author: 'Misato Katsuragi' },
    { text: 'No one can justify life by linking its happy moments into a rosary.', author: 'Gendo Ikari' },
    { text: 'Even in the coldest blue, a single quiet smile changes everything.', author: 'Shinji Ikari' },
    { text: 'You only have to smile.', author: 'Shinji Ikari' },
  ];

  // Cache DOM references
  const el = {
    body: document.body,
    bgLayer: document.getElementById('bg-layer'),
    dateText: document.getElementById('date-text'),
    weatherBtn: document.getElementById('weather-btn'),
    weatherIcon: document.getElementById('weather-icon'),
    weatherTemp: document.getElementById('weather-temp'),
    weatherCity: document.getElementById('weather-city'),
    clockToggle: document.getElementById('clock-toggle'),
    clockTime: document.getElementById('clock-time'),
    clockSec: document.getElementById('clock-sec'),
    clockAmPm: document.getElementById('clock-ampm'),
    greetingText: document.getElementById('greeting-text'),
    nameDisplay: document.getElementById('name-display'),
    nameInput: document.getElementById('name-input'),
    shortcutsGrid: document.getElementById('shortcuts-grid'),
    wallpaperLabel: document.getElementById('wallpaper-label'),
    quoteContainer: document.getElementById('quote-container'),
    quoteText: document.getElementById('quote-text'),
    quoteAuthor: document.getElementById('quote-author'),
    quoteNext: document.getElementById('quote-next'),
    settingsToggle: document.getElementById('settings-toggle'),
    settingsClose: document.getElementById('settings-close'),
    settingsPopover: document.getElementById('settings-popover'),
    presetBtns: Array.from(document.querySelectorAll('.preset-btn')),
    customBgRow: document.getElementById('custom-bg-row'),
    customBgInput: document.getElementById('custom-bg-input'),
    customBgApply: document.getElementById('custom-bg-apply'),
    dimSlider: document.getElementById('dim-slider'),
    dimValue: document.getElementById('dim-value'),
    blurSlider: document.getElementById('blur-slider'),
    blurValue: document.getElementById('blur-value'),
    toggle24h: document.getElementById('toggle-24h'),
    toggleSeconds: document.getElementById('toggle-seconds'),
    toggleMono: document.getElementById('toggle-mono'),
    toggleWeather: document.getElementById('toggle-weather'),
    togglePet: document.getElementById('toggle-pet'),
    togglePetSpeech: document.getElementById('toggle-pet-speech'),
    toggleUnit: document.getElementById('toggle-unit'),
    cityInput: document.getElementById('city-input'),
    cityApply: document.getElementById('city-apply'),
    cityStatus: document.getElementById('city-status'),
    sortAzBtn: document.getElementById('sort-az-btn'),
    sortZaBtn: document.getElementById('sort-za-btn'),
    sortDomainBtn: document.getElementById('sort-domain-btn'),
    resetShortcutsBtn: document.getElementById('reset-shortcuts-btn'),
    addShortcutBottom: document.getElementById('add-shortcut-bottom'),
    shortcutModal: document.getElementById('shortcut-modal'),
    shortcutModalTitle: document.getElementById('shortcut-modal-title'),
    shortcutModalClose: document.getElementById('shortcut-modal-close'),
    shortcutForm: document.getElementById('shortcut-form'),
    shortcutTitleInput: document.getElementById('shortcut-title-input'),
    shortcutUrlInput: document.getElementById('shortcut-url-input'),
    shortcutCancel: document.getElementById('shortcut-cancel'),
  };

  let state = loadStateSync();
  let lastQuoteIndex = -1;
  let editingShortcutId = null;
  let clockTimerId = null;
  let suppressShortcutClickUntil = 0;

  function sanitizeState(raw) {
    const merged = { ...DEFAULT_STATE };
    if (!raw || typeof raw !== 'object') return merged;

    if (typeof raw.name === 'string' && raw.name.trim()) {
      merged.name = raw.name.trim().slice(0, 32);
    }
    if (typeof raw.wallpaper === 'string' && (raw.wallpaper === 'custom' || WALLPAPERS[raw.wallpaper])) {
      merged.wallpaper = raw.wallpaper;
    }
    if (typeof raw.customWallpaperUrl === 'string') {
      merged.customWallpaperUrl = raw.customWallpaperUrl.trim();
    }
    if (Number.isFinite(Number(raw.dim))) {
      merged.dim = Math.min(75, Math.max(0, Math.round(Number(raw.dim))));
    }
    if (Number.isFinite(Number(raw.blur))) {
      merged.blur = Math.min(16, Math.max(0, Math.round(Number(raw.blur))));
    }
    if (typeof raw.use24h === 'boolean') merged.use24h = raw.use24h;
    if (typeof raw.showSeconds === 'boolean') merged.showSeconds = raw.showSeconds;
    if (raw.font === 'mono' || raw.font === 'sans') merged.font = raw.font;
    if (typeof raw.showWeather === 'boolean') merged.showWeather = raw.showWeather;
    if (typeof raw.showPet === 'boolean') merged.showPet = raw.showPet;
    if (typeof raw.showPetSpeech === 'boolean') merged.showPetSpeech = raw.showPetSpeech;
    if (typeof raw.city === 'string' && raw.city.trim()) merged.city = raw.city.trim().slice(0, 80);
    if (Number.isFinite(Number(raw.lat))) merged.lat = Number(raw.lat);
    if (Number.isFinite(Number(raw.lon))) merged.lon = Number(raw.lon);
    if (raw.unit === 'C' || raw.unit === 'F') merged.unit = raw.unit;

    if (Array.isArray(raw.shortcuts)) {
      merged.shortcuts = raw.shortcuts
        .filter((item) => item && typeof item.url === 'string' && typeof item.title === 'string')
        .map((item) => ({
          id: typeof item.id === 'string' && item.id ? item.id : makeId(),
          title: item.title.trim().slice(0, 24) || 'Link',
          url: normalizeUrl(item.url),
        }))
        .filter((item) => Boolean(item.url));
    }

    return merged;
  }

  function loadStateSync() {
    try {
      const saved = localStorage.getItem(STATE_KEY);
      if (saved) return sanitizeState(JSON.parse(saved));
    } catch {
      // Ignore storage errors and fall back to defaults
    }
    return sanitizeState(null);
  }

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [STATE_KEY]: state });
      }
    } catch {
      // Ignore when opened outside extension context
    }
  }

  function syncFromChromeStorage() {
    try {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return;
      chrome.storage.local.get([STATE_KEY], (result) => {
        if (!result || !result[STATE_KEY]) return;
        const remote = sanitizeState(result[STATE_KEY]);
        if (JSON.stringify(remote) !== JSON.stringify(state)) {
          state = remote;
          try {
            localStorage.setItem(STATE_KEY, JSON.stringify(state));
          } catch {
            // ignore
          }
          applyAppearance();
          syncSettingsUI();
          renderClockAndGreeting();
          renderShortcuts();
          renderWeatherFromCacheOrFetch();
        }
      });
    } catch {
      // Ignore when outside extension context
    }
  }

  function makeId() {
    return `sc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function normalizeUrl(input) {
    const trimmed = input.trim();
    if (!trimmed) return '';
    const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
      return parsed.href;
    } catch {
      return '';
    }
  }

  function getHostname(url) {
    try {
      return new URL(url).hostname;
    } catch {
      return '';
    }
  }

  function isValidImageUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'data:';
    } catch {
      return false;
    }
  }

  function applyAppearance() {
    let bgSrc = WALLPAPERS['rei.webp'].src;
    let label = WALLPAPERS['rei.webp'].label;

    if (state.wallpaper === 'custom' && state.customWallpaperUrl && isValidImageUrl(state.customWallpaperUrl)) {
      bgSrc = state.customWallpaperUrl;
      label = 'EVA-00 // CUSTOM';
    } else if (WALLPAPERS[state.wallpaper]) {
      bgSrc = WALLPAPERS[state.wallpaper].src;
      label = WALLPAPERS[state.wallpaper].label;
    }

    el.bgLayer.style.backgroundImage = `url("${bgSrc.replace(/"/g, '%22')}")`;
    el.wallpaperLabel.textContent = label;
    document.documentElement.style.setProperty('--bg-dim', (state.dim / 100).toFixed(2));
    document.documentElement.style.setProperty('--bg-blur', `${state.blur}px`);
    el.body.dataset.font = state.font;
    el.weatherBtn.hidden = !state.showWeather;
    if (window.ReiPet) {
      if (window.ReiPet.setSpeechEnabled) window.ReiPet.setSpeechEnabled(state.showPetSpeech);
      window.ReiPet.setEnabled(state.showPet);
    }
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getGreeting(hour) {
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 18) return 'Good afternoon';
    if (hour >= 18 && hour < 23) return 'Good evening';
    return 'Good night';
  }

  function formatDateBadge(now) {
    const weekday = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
    const day = now.getDate();
    const month = now.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    return `${weekday}, ${day} ${month}`;
  }

  function renderClockAndGreeting() {
    const now = new Date();
    const rawHour = now.getHours();
    const minutes = pad2(now.getMinutes());
    const seconds = pad2(now.getSeconds());

    if (state.use24h) {
      el.clockTime.textContent = `${pad2(rawHour)}:${minutes}`;
      el.clockAmPm.hidden = true;
    } else {
      const hour12 = rawHour % 12 || 12;
      el.clockTime.textContent = `${hour12}:${minutes}`;
      el.clockAmPm.textContent = rawHour >= 12 ? 'PM' : 'AM';
      el.clockAmPm.hidden = false;
    }

    if (state.showSeconds) {
      el.clockSec.textContent = seconds;
      el.clockSec.hidden = false;
    } else {
      el.clockSec.hidden = true;
    }

    el.greetingText.textContent = getGreeting(rawHour);
    el.nameDisplay.textContent = state.name;
    el.dateText.textContent = formatDateBadge(now);
  }

  function startClock() {
    if (clockTimerId !== null) clearTimeout(clockTimerId);
    const tick = () => {
      renderClockAndGreeting();
      const delay = 1000 - (Date.now() % 1000);
      clockTimerId = setTimeout(tick, delay);
    };
    tick();
  }

  // Inline Name Editing
  function beginNameEdit() {
    el.nameInput.value = state.name;
    el.nameDisplay.hidden = true;
    el.nameInput.hidden = false;
    el.nameInput.focus();
    el.nameInput.select();
  }

  function finishNameEdit(commit) {
    if (el.nameInput.hidden) return;
    if (commit) {
      const next = el.nameInput.value.trim().slice(0, 32);
      if (next) {
        state.name = next;
        saveState();
      }
    }
    el.nameDisplay.textContent = state.name;
    el.nameInput.hidden = true;
    el.nameDisplay.hidden = false;
  }

  // Shortcuts & Favicons
  function buildShortcutIcon(shortcut) {
    const wrap = document.createElement('span');
    wrap.className = 'shortcut-icon-wrap';

    const host = getHostname(shortcut.url);
    const fallbackLetter = (shortcut.title || host || '?').charAt(0).toUpperCase();

    const showMonogram = () => {
      wrap.textContent = '';
      const span = document.createElement('span');
      span.className = 'shortcut-monogram';
      span.textContent = fallbackLetter;
      wrap.appendChild(span);
    };

    if (!host) {
      showMonogram();
      return wrap;
    }

    const img = document.createElement('img');
    img.className = 'shortcut-icon';
    img.alt = '';
    img.draggable = false;
    img.loading = 'lazy';
    img.decoding = 'async';

    const candidates = [`https://icons.duckduckgo.com/ip3/${host}.ico`];
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
      candidates.push(
        `chrome-extension://${chrome.runtime.id}/_favicon/?pageUrl=${encodeURIComponent(shortcut.url)}&size=64`
      );
    }

    let attempt = 0;
    img.addEventListener('error', () => {
      attempt += 1;
      if (attempt < candidates.length) {
        img.src = candidates[attempt];
      } else {
        showMonogram();
      }
    });

    img.src = candidates[0];
    wrap.appendChild(img);
    return wrap;
  }

  function onShortcutPointerDown(e, link, shortcut) {
    if (
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.target.closest('.tile-action-btn') ||
      state.shortcuts.length <= 1
    ) {
      return;
    }

    const startX = e.clientX;
    const startY = e.clientY;
    const cardRect = link.getBoundingClientRect();
    const offsetX = cardRect.left - startX;
    const offsetY = cardRect.top - startY;
    const pointerId = e.pointerId;

    let dragStarted = false;
    let ghostEl = null;
    let lastSwapAt = 0;

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };

    const startDrag = () => {
      dragStarted = true;
      document.body.classList.add('is-dragging-shortcut');

      ghostEl = link.cloneNode(true);
      ghostEl.classList.add('shortcut-drag-ghost');
      ghostEl.removeAttribute('href');
      ghostEl.style.width = `${cardRect.width}px`;
      ghostEl.style.height = `${cardRect.height}px`;
      ghostEl.style.transform = `translate3d(${Math.round(cardRect.left)}px, ${Math.round(cardRect.top)}px, 0)`;
      document.body.appendChild(ghostEl);

      link.classList.add('is-drag-placeholder');
    };

    const trySwapAt = (clientX, clientY) => {
      const now = Date.now();
      if (now - lastSwapAt < 120) return;

      const cards = Array.from(el.shortcutsGrid.querySelectorAll('.shortcut-card:not(.shortcut-add)'));
      let targetCard = null;
      for (const candidate of cards) {
        if (candidate === link) continue;
        const r = candidate.getBoundingClientRect();
        const insetX = r.width * 0.15;
        const insetY = r.height * 0.15;
        if (
          clientX >= r.left + insetX &&
          clientX <= r.right - insetX &&
          clientY >= r.top + insetY &&
          clientY <= r.bottom - insetY
        ) {
          targetCard = candidate;
          break;
        }
      }
      if (!targetCard) return;

      const fromIdx = state.shortcuts.findIndex((s) => s.id === shortcut.id);
      const toIdx = state.shortcuts.findIndex((s) => s.id === targetCard.dataset.shortcutId);
      if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;

      // Record positions before DOM reorder (FLIP)
      const firstRects = new Map();
      for (const card of cards) {
        if (card !== link) firstRects.set(card, card.getBoundingClientRect());
      }

      // Reorder state array
      const [moved] = state.shortcuts.splice(fromIdx, 1);
      state.shortcuts.splice(toIdx, 0, moved);

      // Move placeholder node in DOM to match new order
      if (fromIdx < toIdx) {
        el.shortcutsGrid.insertBefore(link, targetCard.nextSibling);
      } else {
        el.shortcutsGrid.insertBefore(link, targetCard);
      }

      // Animate siblings smoothly into their new slots
      for (const card of cards) {
        if (card === link) continue;
        const first = firstRects.get(card);
        const last = card.getBoundingClientRect();
        const dx = first.left - last.left;
        const dy = first.top - last.top;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
        card.style.transition = 'none';
        card.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        card.getBoundingClientRect();
        card.style.transition = '';
        card.style.transform = '';
      }

      lastSwapAt = now;
    };

    const onMove = (moveEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      if (!dragStarted) {
        if (Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) <= 6) return;
        startDrag();
      }
      moveEvent.preventDefault();
      if (ghostEl) {
        ghostEl.style.transform = `translate3d(${Math.round(moveEvent.clientX + offsetX)}px, ${Math.round(moveEvent.clientY + offsetY)}px, 0)`;
      }
      trySwapAt(moveEvent.clientX, moveEvent.clientY);
    };

    const onEnd = (endEvent) => {
      if (endEvent.pointerId !== pointerId) return;
      cleanup();
      if (!dragStarted) return;
      suppressShortcutClickUntil = Date.now() + 250;
      if (ghostEl && ghostEl.parentNode) ghostEl.parentNode.removeChild(ghostEl);
      ghostEl = null;
      link.classList.remove('is-drag-placeholder');
      document.body.classList.remove('is-dragging-shortcut');
      saveState();
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  }

  function sortShortcuts(mode) {
    if (state.shortcuts.length < 2) return;
    if (mode === 'az') {
      state.shortcuts.sort((a, b) =>
        a.title.localeCompare(b.title, undefined, { sensitivity: 'base', numeric: true })
      );
    } else if (mode === 'za') {
      state.shortcuts.sort((a, b) =>
        b.title.localeCompare(a.title, undefined, { sensitivity: 'base', numeric: true })
      );
    } else if (mode === 'domain') {
      state.shortcuts.sort((a, b) => {
        const hostA = getHostname(a.url).replace(/^www\./, '');
        const hostB = getHostname(b.url).replace(/^www\./, '');
        return (
          hostA.localeCompare(hostB, undefined, { sensitivity: 'base', numeric: true }) ||
          a.title.localeCompare(b.title, undefined, { sensitivity: 'base', numeric: true })
        );
      });
    }
    saveState();
    renderShortcuts();
  }

  function renderShortcuts() {
    el.shortcutsGrid.textContent = '';

    for (const shortcut of state.shortcuts) {
      const link = document.createElement('a');
      link.className = 'shortcut-card';
      link.href = shortcut.url;
      link.title = shortcut.url;
      link.draggable = false;
      link.dataset.shortcutId = shortcut.id;

      if (state.shortcuts.length > 1) {
        const grip = document.createElement('span');
        grip.className = 'shortcut-grip';
        grip.setAttribute('aria-hidden', 'true');
        grip.textContent = '⋮⋮';
        link.appendChild(grip);
        link.addEventListener('pointerdown', (e) => onShortcutPointerDown(e, link, shortcut));
      }

      const actions = document.createElement('span');
      actions.className = 'shortcut-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'tile-action-btn edit';
      editBtn.title = `Edit ${shortcut.title}`;
      editBtn.setAttribute('aria-label', `Edit ${shortcut.title}`);
      editBtn.textContent = '✎';
      editBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openShortcutModal(shortcut);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'tile-action-btn delete';
      deleteBtn.title = `Remove ${shortcut.title}`;
      deleteBtn.setAttribute('aria-label', `Remove ${shortcut.title}`);
      deleteBtn.textContent = '×';
      deleteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        state.shortcuts = state.shortcuts.filter((s) => s.id !== shortcut.id);
        saveState();
        renderShortcuts();
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      const iconWrap = buildShortcutIcon(shortcut);

      const label = document.createElement('span');
      label.className = 'shortcut-label';
      label.textContent = shortcut.title;

      link.appendChild(actions);
      link.appendChild(iconWrap);
      link.appendChild(label);
      el.shortcutsGrid.appendChild(link);
    }

    // Empty-state add tile (the bottom-right "+ Shortcut" button is always available)
    if (state.shortcuts.length === 0) {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'shortcut-card shortcut-add';
      addBtn.title = 'Add shortcut';
      addBtn.setAttribute('aria-label', 'Add shortcut');

      const plus = document.createElement('span');
      plus.className = 'shortcut-add-plus';
      plus.setAttribute('aria-hidden', 'true');
      plus.textContent = '+';

      const addLabel = document.createElement('span');
      addLabel.className = 'shortcut-label';
      addLabel.textContent = 'Add';

      addBtn.appendChild(plus);
      addBtn.appendChild(addLabel);
      addBtn.addEventListener('click', () => openShortcutModal(null));
      el.shortcutsGrid.appendChild(addBtn);
    }
  }

  function openShortcutModal(shortcut) {
    closeSettings();
    editingShortcutId = shortcut ? shortcut.id : null;
    el.shortcutModalTitle.textContent = shortcut ? 'Edit Shortcut' : 'Add Shortcut';
    el.shortcutTitleInput.value = shortcut ? shortcut.title : '';
    el.shortcutUrlInput.value = shortcut ? shortcut.url : '';
    el.shortcutModal.hidden = false;
    el.shortcutTitleInput.focus();
  }

  function closeShortcutModal() {
    editingShortcutId = null;
    el.shortcutModal.hidden = true;
    el.shortcutForm.reset();
  }

  function handleShortcutSubmit(e) {
    e.preventDefault();
    const title = el.shortcutTitleInput.value.trim().slice(0, 24);
    const url = normalizeUrl(el.shortcutUrlInput.value);
    if (!url) {
      el.shortcutUrlInput.focus();
      el.shortcutUrlInput.setCustomValidity('Please enter a valid http(s) URL.');
      el.shortcutUrlInput.reportValidity();
      el.shortcutUrlInput.setCustomValidity('');
      return;
    }
    const finalTitle = title || getHostname(url).replace(/^www\./, '').split('.')[0] || 'Link';

    if (editingShortcutId) {
      state.shortcuts = state.shortcuts.map((item) =>
        item.id === editingShortcutId ? { ...item, title: finalTitle, url } : item
      );
    } else {
      state.shortcuts.push({ id: makeId(), title: finalTitle, url });
    }

    saveState();
    renderShortcuts();
    closeShortcutModal();
  }

  // Quotes
  function pickRandomQuoteIndex() {
    if (QUOTES.length <= 1) return 0;
    let next = Math.floor(Math.random() * QUOTES.length);
    if (next === lastQuoteIndex) next = (next + 1) % QUOTES.length;
    lastQuoteIndex = next;
    return next;
  }

  function renderQuote(animate = false) {
    const show = () => {
      const q = QUOTES[pickRandomQuoteIndex()];
      el.quoteText.textContent = `“${q.text}”`;
      el.quoteAuthor.textContent = `— ${q.author}`;
    };

    if (!animate) {
      show();
      return;
    }

    el.quoteContainer.classList.add('is-fading');
    setTimeout(() => {
      show();
      el.quoteContainer.classList.remove('is-fading');
    }, 200);
  }

  // Weather (Open-Meteo, free & keyless, 30-min cache)
  function createWeatherSvg(code, isDay) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '22');
    svg.setAttribute('height', '22');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');

    const add = (tag, attrs) => {
      const node = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      svg.appendChild(node);
    };

    if (code === 0) {
      if (isDay) {
        add('circle', { cx: '12', cy: '12', r: '4' });
        add('line', { x1: '12', y1: '2', x2: '12', y2: '5' });
        add('line', { x1: '12', y1: '19', x2: '12', y2: '22' });
        add('line', { x1: '4.22', y1: '4.22', x2: '6.34', y2: '6.34' });
        add('line', { x1: '17.66', y1: '17.66', x2: '19.78', y2: '19.78' });
        add('line', { x1: '2', y1: '12', x2: '5', y2: '12' });
        add('line', { x1: '19', y1: '12', x2: '22', y2: '12' });
        add('line', { x1: '4.22', y1: '19.78', x2: '6.34', y2: '17.66' });
        add('line', { x1: '17.66', y1: '6.34', x2: '19.78', y2: '4.22' });
      } else {
        add('path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' });
      }
    } else if (code >= 1 && code <= 2) {
      add('path', { d: 'M12 2v2' });
      add('path', { d: 'm4.93 4.93 1.41 1.41' });
      add('path', { d: 'M20 12h2' });
      add('path', { d: 'M17.5 19H9a4 4 0 0 1-.8-7.92A5.5 5.5 0 0 1 18.6 12a3.5 3.5 0 0 1-1.1 7z' });
    } else if (code === 3 || code === 45 || code === 48) {
      add('path', { d: 'M18 18H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.2 9a4.5 4.5 0 0 1 .8 9z' });
    } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
      add('path', { d: 'M18 14H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.2 5a4.5 4.5 0 0 1 .8 9z' });
      add('line', { x1: '8', y1: '17', x2: '7', y2: '20' });
      add('line', { x1: '12', y1: '17', x2: '11', y2: '20' });
      add('line', { x1: '16', y1: '17', x2: '15', y2: '20' });
    } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
      add('path', { d: 'M18 14H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.2 5a4.5 4.5 0 0 1 .8 9z' });
      add('circle', { cx: '8', cy: '18.5', r: '0.8', fill: 'currentColor' });
      add('circle', { cx: '12', cy: '19.5', r: '0.8', fill: 'currentColor' });
      add('circle', { cx: '16', cy: '18.5', r: '0.8', fill: 'currentColor' });
    } else if (code >= 95) {
      add('path', { d: 'M18 14H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.2 5a4.5 4.5 0 0 1 .8 9z' });
      add('polyline', { points: '13 14 10 18.5 13 18.5 11 22' });
    } else {
      add('path', { d: 'M18 18H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.2 9a4.5 4.5 0 0 1 .8 9z' });
    }

    return svg;
  }

  function displayWeather(data) {
    const tempVal = state.unit === 'F' ? Math.round((data.tempC * 9) / 5 + 32) : Math.round(data.tempC);
    el.weatherTemp.textContent = `${tempVal}°`;
    el.weatherCity.textContent = data.city || state.city;
    el.weatherIcon.textContent = '';
    el.weatherIcon.appendChild(createWeatherSvg(data.code, data.isDay !== 0));
  }

  function readWeatherCache() {
    try {
      const raw = localStorage.getItem(WEATHER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeWeatherCache(entry) {
    try {
      localStorage.setItem(WEATHER_KEY, JSON.stringify(entry));
    } catch {
      // ignore
    }
  }

  async function fetchWeatherForCoords(lat, lon, city) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,weather_code,is_day`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const cur = json && json.current;
    if (!cur || typeof cur.temperature_2m !== 'number') throw new Error('Invalid weather response');

    const entry = {
      tempC: cur.temperature_2m,
      code: Number(cur.weather_code) || 0,
      isDay: typeof cur.is_day === 'number' ? cur.is_day : 1,
      fetchedAt: Date.now(),
      lat,
      lon,
      city,
    };
    writeWeatherCache(entry);
    displayWeather(entry);
    return entry;
  }

  function renderWeatherFromCacheOrFetch() {
    if (!state.showWeather) return;
    el.weatherCity.textContent = state.city;

    const cached = readWeatherCache();
    const matchesLocation =
      cached &&
      Math.abs(cached.lat - state.lat) < 0.05 &&
      Math.abs(cached.lon - state.lon) < 0.05;

    if (matchesLocation) {
      displayWeather({ ...cached, city: state.city });
      if (Date.now() - cached.fetchedAt < WEATHER_TTL_MS) return;
    }

    fetchWeatherForCoords(state.lat, state.lon, state.city).catch(() => {
      if (!matchesLocation) {
        el.weatherTemp.textContent = '--°';
        el.weatherIcon.textContent = '';
        el.weatherIcon.appendChild(createWeatherSvg(3, true));
      }
    });
  }

  async function applyCityQuery() {
    const query = el.cityInput.value.trim();
    if (!query) return;
    el.cityStatus.classList.remove('is-error');
    el.cityStatus.textContent = 'Searching…';
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
      const res = await fetch(geoUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const first = json && Array.isArray(json.results) && json.results[0];
      if (!first) {
        el.cityStatus.classList.add('is-error');
        el.cityStatus.textContent = 'City not found.';
        return;
      }
      state.city = first.name;
      state.lat = first.latitude;
      state.lon = first.longitude;
      saveState();
      el.cityInput.value = first.name;
      await fetchWeatherForCoords(first.latitude, first.longitude, first.name);
      el.cityStatus.textContent = `Updated to ${first.name}${first.country_code ? `, ${first.country_code}` : ''}.`;
    } catch {
      el.cityStatus.classList.add('is-error');
      el.cityStatus.textContent = 'Could not reach weather service.';
    }
  }

  // Settings Popover
  function syncSettingsUI() {
    for (const btn of el.presetBtns) {
      btn.classList.toggle('is-active', btn.dataset.wallpaper === state.wallpaper);
    }
    el.customBgRow.hidden = state.wallpaper !== 'custom';
    el.customBgInput.value = state.customWallpaperUrl;

    el.dimSlider.value = String(state.dim);
    el.dimValue.textContent = `${state.dim}%`;
    el.blurSlider.value = String(state.blur);
    el.blurValue.textContent = `${state.blur}px`;

    el.toggle24h.checked = state.use24h;
    el.toggleSeconds.checked = state.showSeconds;
    el.toggleMono.checked = state.font === 'mono';
    el.toggleWeather.checked = state.showWeather;
    el.togglePet.checked = state.showPet;
    el.togglePetSpeech.checked = state.showPetSpeech;
    el.toggleUnit.textContent = `°${state.unit}`;
    el.cityInput.value = state.city;
  }

  function openSettings() {
    syncSettingsUI();
    el.cityStatus.textContent = '';
    el.settingsPopover.hidden = false;
    el.settingsToggle.setAttribute('aria-expanded', 'true');
  }

  function closeSettings() {
    el.settingsPopover.hidden = true;
    el.settingsToggle.setAttribute('aria-expanded', 'false');
  }

  function toggleSettings() {
    if (el.settingsPopover.hidden) openSettings();
    else closeSettings();
  }

  function bindEvents() {
    // Clock double-click toggles 12h/24h
    el.clockToggle.addEventListener('dblclick', () => {
      state.use24h = !state.use24h;
      saveState();
      syncSettingsUI();
      renderClockAndGreeting();
    });

    // Inline name editing
    el.nameDisplay.addEventListener('click', beginNameEdit);
    el.nameDisplay.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        beginNameEdit();
      }
    });
    el.nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        finishNameEdit(true);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        finishNameEdit(false);
      }
    });
    el.nameInput.addEventListener('blur', () => finishNameEdit(true));

    // Weather click opens Settings focused on city input
    el.weatherBtn.addEventListener('click', () => {
      openSettings();
      el.cityInput.focus();
      el.cityInput.select();
    });

    // Quotes
    el.quoteNext.addEventListener('click', () => renderQuote(true));
    el.quoteText.addEventListener('click', () => renderQuote(true));

    // Bottom shortcuts button & modal
    el.addShortcutBottom.addEventListener('click', () => openShortcutModal(null));
    el.shortcutModalClose.addEventListener('click', closeShortcutModal);
    el.shortcutCancel.addEventListener('click', closeShortcutModal);
    el.shortcutForm.addEventListener('submit', handleShortcutSubmit);
    el.shortcutModal.addEventListener('click', (e) => {
      if (e.target === el.shortcutModal) closeShortcutModal();
    });

    // Settings popover controls
    el.settingsToggle.addEventListener('click', toggleSettings);
    el.settingsClose.addEventListener('click', closeSettings);

    for (const btn of el.presetBtns) {
      btn.addEventListener('click', () => {
        state.wallpaper = btn.dataset.wallpaper;
        saveState();
        applyAppearance();
        syncSettingsUI();
        if (state.wallpaper === 'custom') el.customBgInput.focus();
      });
    }

    const applyCustomBg = () => {
      const val = el.customBgInput.value.trim();
      if (!val || !isValidImageUrl(val)) return;
      state.wallpaper = 'custom';
      state.customWallpaperUrl = val;
      saveState();
      applyAppearance();
      syncSettingsUI();
    };
    el.customBgApply.addEventListener('click', applyCustomBg);
    el.customBgInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyCustomBg();
      }
    });

    el.dimSlider.addEventListener('input', () => {
      state.dim = Number(el.dimSlider.value);
      el.dimValue.textContent = `${state.dim}%`;
      document.documentElement.style.setProperty('--bg-dim', (state.dim / 100).toFixed(2));
      saveState();
    });

    el.blurSlider.addEventListener('input', () => {
      state.blur = Number(el.blurSlider.value);
      el.blurValue.textContent = `${state.blur}px`;
      document.documentElement.style.setProperty('--bg-blur', `${state.blur}px`);
      saveState();
    });

    el.toggle24h.addEventListener('change', () => {
      state.use24h = el.toggle24h.checked;
      saveState();
      renderClockAndGreeting();
    });

    el.toggleSeconds.addEventListener('change', () => {
      state.showSeconds = el.toggleSeconds.checked;
      saveState();
      renderClockAndGreeting();
    });

    el.toggleMono.addEventListener('change', () => {
      state.font = el.toggleMono.checked ? 'mono' : 'sans';
      saveState();
      applyAppearance();
    });

    el.toggleWeather.addEventListener('change', () => {
      state.showWeather = el.toggleWeather.checked;
      saveState();
      applyAppearance();
      if (state.showWeather) renderWeatherFromCacheOrFetch();
    });

    el.togglePet.addEventListener('change', () => {
      state.showPet = el.togglePet.checked;
      saveState();
      applyAppearance();
    });

    el.togglePetSpeech.addEventListener('change', () => {
      state.showPetSpeech = el.togglePetSpeech.checked;
      saveState();
      applyAppearance();
    });

    el.toggleUnit.addEventListener('click', () => {
      state.unit = state.unit === 'C' ? 'F' : 'C';
      el.toggleUnit.textContent = `°${state.unit}`;
      saveState();
      renderWeatherFromCacheOrFetch();
    });

    el.cityApply.addEventListener('click', applyCityQuery);
    el.cityInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyCityQuery();
      }
    });

    el.sortAzBtn.addEventListener('click', () => sortShortcuts('az'));
    el.sortZaBtn.addEventListener('click', () => sortShortcuts('za'));
    el.sortDomainBtn.addEventListener('click', () => sortShortcuts('domain'));

    el.shortcutsGrid.addEventListener(
      'click',
      (e) => {
        if (Date.now() < suppressShortcutClickUntil) {
          e.preventDefault();
          e.stopPropagation();
          suppressShortcutClickUntil = 0;
        }
      },
      true
    );

    el.resetShortcutsBtn.addEventListener('click', () => {
      state.shortcuts = DEFAULT_SHORTCUTS.map((item) => ({ ...item }));
      saveState();
      renderShortcuts();
    });

    // Global click-outside & Escape
    document.addEventListener('click', (e) => {
      if (
        !el.settingsPopover.hidden &&
        !el.settingsPopover.contains(e.target) &&
        !el.settingsToggle.contains(e.target) &&
        !el.weatherBtn.contains(e.target)
      ) {
        closeSettings();
      }
    });

    window.addEventListener('rei:sort-shortcuts', (e) => {
      if (e && e.detail) sortShortcuts(e.detail);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!el.shortcutModal.hidden) closeShortcutModal();
        else if (!el.settingsPopover.hidden) closeSettings();
        else if (window.ReiWidgets && window.ReiWidgets.isEditMode()) {
          window.ReiWidgets.setEditMode(false);
        }
      }
    });
  }

  // Initial synchronous first-paint render
  applyAppearance();
  syncSettingsUI();
  startClock();
  renderShortcuts();
  renderQuote(false);
  renderWeatherFromCacheOrFetch();
  bindEvents();
  syncFromChromeStorage();
})();
