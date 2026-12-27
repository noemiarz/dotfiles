(() => {
  'use strict';

  const STORAGE_KEY = 'rei_ntp_widgets_v2';
  const LEGACY_STORAGE_KEY = 'rei_ntp_widgets_v1';
  const PAD_X = 24;
  const PAD_TOP = 64;
  const PAD_BOTTOM = 68;
  const WIDGET_IDS = ['year', 'pets', 'calendar', 'day', 'memo'];
  const WEEKDAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
  const MONTHS_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  const DEFAULT_LAYOUT = {
    year: { enabled: false, xRatio: 0.0, yRatio: 0.12 },
    pets: { enabled: false, xRatio: 0.0, yRatio: 0.34 },
    calendar: { enabled: false, xRatio: 1.0, yRatio: 0.12 },
    day: { enabled: false, xRatio: 1.0, yRatio: 0.50 },
    memo: { enabled: false, xRatio: 0.0, yRatio: 0.66 },
  };

  function cloneDefaultLayout() {
    const out = {};
    for (const id of WIDGET_IDS) {
      out[id] = { ...DEFAULT_LAYOUT[id] };
    }
    return out;
  }

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function sanitizeState(raw) {
    const merged = {
      petCount: 0,
      memoText: '',
      widgets: cloneDefaultLayout(),
    };
    if (!raw || typeof raw !== 'object') return merged;

    if (Number.isFinite(Number(raw.petCount)) && Number(raw.petCount) >= 0) {
      merged.petCount = Math.floor(Number(raw.petCount));
    }
    if (typeof raw.memoText === 'string') {
      merged.memoText = raw.memoText.slice(0, 400);
    }
    if (raw.widgets && typeof raw.widgets === 'object') {
      for (const id of WIDGET_IDS) {
        const w = raw.widgets[id];
        if (!w || typeof w !== 'object') continue;
        if (typeof w.enabled === 'boolean') merged.widgets[id].enabled = w.enabled;
        if (Number.isFinite(Number(w.xRatio))) merged.widgets[id].xRatio = clamp(Number(w.xRatio), 0, 1);
        if (Number.isFinite(Number(w.yRatio))) merged.widgets[id].yRatio = clamp(Number(w.yRatio), 0, 1);
      }
    }
    return merged;
  }

  function loadStateSync() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return sanitizeState(JSON.parse(saved));

      // One-time migration from v1: preserve pet count, memo, and custom positions while defaulting widgets to optional (off)
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacy = sanitizeState(JSON.parse(legacyRaw));
        for (const id of WIDGET_IDS) {
          legacy.widgets[id].enabled = false;
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
        try {
          if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
            chrome.storage.local.set({ [STORAGE_KEY]: legacy });
          }
        } catch {
          // ignore outside extension context
        }
        return legacy;
      }
    } catch {
      // ignore storage errors
    }
    return sanitizeState(null);
  }

  let state = loadStateSync();
  let editMode = false;
  let calYear = new Date().getFullYear();
  let calMonth = new Date().getMonth();
  let memoSaveTimerId = null;
  let clockRefreshTimerId = null;

  const layer = document.getElementById('widgets-layer');
  const toolbar = document.getElementById('edit-toolbar');
  const editModeBtn = document.getElementById('edit-mode-btn');
  const editModeLabel = document.getElementById('edit-mode-label');
  const openEditWidgetsBtn = document.getElementById('open-edit-widgets-btn');
  const editDoneBtn = document.getElementById('edit-done-btn');
  const resetLayoutBtn = document.getElementById('reset-widgets-btn');
  const toggleBtns = Array.from(document.querySelectorAll('[data-widget-toggle]'));
  const sortBtns = Array.from(document.querySelectorAll('[data-edit-sort]'));

  if (!layer) {
    window.ReiWidgets = {
      toggleEditMode() {},
      setEditMode() {},
      isEditMode: () => false,
    };
    return;
  }

  const cardMap = new Map();
  let refs = {};

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [STORAGE_KEY]: state });
      }
    } catch {
      // ignore outside extension context
    }
  }

  function syncFromChromeStorage() {
    try {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return;
      chrome.storage.local.get([STORAGE_KEY], (result) => {
        if (!result || !result[STORAGE_KEY]) return;
        const remote = sanitizeState(result[STORAGE_KEY]);
        if (JSON.stringify(remote) !== JSON.stringify(state)) {
          state = remote;
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          } catch {
            // ignore
          }
          applyAllWidgets();
          refreshAllWidgetData();
          syncToolbarUI();
        }
      });
    } catch {
      // ignore
    }
  }

  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function makeWidgetShell(id, titleText, extraClass = '') {
    const card = createEl('section', `ntp-widget ${extraClass}`.trim());
    card.dataset.widgetId = id;

    const header = createEl('div', 'widget-header');
    const grip = createEl('span', 'widget-drag-grip', '⋮⋮');
    grip.setAttribute('aria-hidden', 'true');
    const title = createEl('span', 'widget-title', titleText);
    const removeBtn = createEl('button', 'widget-remove-btn', '×');
    removeBtn.type = 'button';
    removeBtn.title = `Hide ${titleText}`;
    removeBtn.setAttribute('aria-label', `Hide ${titleText}`);
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setWidgetEnabled(id, false);
    });

    header.appendChild(grip);
    header.appendChild(title);
    header.appendChild(removeBtn);
    card.appendChild(header);

    card.addEventListener('pointerdown', (e) => onWidgetPointerDown(e, id, card));
    cardMap.set(id, card);
    layer.appendChild(card);
    return { card, title };
  }

  function buildWidgets() {
    // 1. Year Left
    {
      const { card, title } = makeWidgetShell('year', 'YEAR // ----', 'ntp-widget-year');
      const metric = createEl('div', 'widget-metric-row');
      const num = createEl('span', 'widget-big-num', '--');
      const unit = createEl('span', 'widget-unit', 'days left');
      metric.appendChild(num);
      metric.appendChild(unit);

      const track = createEl('div', 'widget-progress-track');
      const fill = createEl('div', 'widget-progress-fill');
      track.appendChild(fill);

      const meta = createEl('div', 'widget-meta-row');
      const daySpan = createEl('span', 'widget-meta-left', 'Day -- / ---');
      const pctSpan = createEl('span', 'widget-meta-right', '--%');
      meta.appendChild(daySpan);
      meta.appendChild(pctSpan);

      card.appendChild(metric);
      card.appendChild(track);
      card.appendChild(meta);
      refs.year = { title, num, unit, fill, daySpan, pctSpan };
    }

    // 2. Pets Given
    {
      const { card } = makeWidgetShell('pets', 'REI // PETS GIVEN', 'ntp-widget-pets');
      const row = createEl('div', 'widget-pet-row');
      const countWrap = createEl('div', 'widget-pet-count-wrap');
      const heart = createEl('span', 'widget-pet-heart');
      heart.setAttribute('aria-hidden', 'true');
      const heartSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      heartSvg.setAttribute('viewBox', '0 0 24 24');
      heartSvg.setAttribute('width', '20');
      heartSvg.setAttribute('height', '20');
      heartSvg.setAttribute('fill', 'none');
      heartSvg.setAttribute('stroke', 'currentColor');
      heartSvg.setAttribute('stroke-width', '2.1');
      heartSvg.setAttribute('stroke-linecap', 'round');
      heartSvg.setAttribute('stroke-linejoin', 'round');
      const heartPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      heartPath.setAttribute(
        'd',
        'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z'
      );
      heartSvg.appendChild(heartPath);
      heart.appendChild(heartSvg);
      const num = createEl('span', 'widget-big-num', '0');
      countWrap.appendChild(heart);
      countWrap.appendChild(num);

      const petBtn = createEl('button', 'widget-pet-btn', '+ Pet');
      petBtn.type = 'button';
      petBtn.title = 'Pet Rei Ayanami';
      petBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (editMode) return;
        if (window.ReiPet && typeof window.ReiPet.triggerPet === 'function') {
          window.ReiPet.triggerPet();
        } else {
          window.dispatchEvent(new CustomEvent('rei:petted'));
        }
      });

      row.appendChild(countWrap);
      row.appendChild(petBtn);

      const track = createEl('div', 'widget-progress-track');
      const fill = createEl('div', 'widget-progress-fill widget-progress-fill-crimson');
      track.appendChild(fill);

      const syncLabel = createEl('div', 'widget-meta-row');
      const statusText = createEl('span', 'widget-meta-left', 'SYNC 00.0% // STANDBY');
      syncLabel.appendChild(statusText);

      card.appendChild(row);
      card.appendChild(track);
      card.appendChild(syncLabel);
      refs.pets = { heart, num, petBtn, fill, statusText };
    }

    // 3. Calendar
    {
      const { card } = makeWidgetShell('calendar', 'CALENDAR', 'ntp-widget-calendar');
      const navRow = createEl('div', 'cal-nav-row');
      const prevBtn = createEl('button', 'cal-nav-btn', '‹');
      prevBtn.type = 'button';
      prevBtn.title = 'Previous month';
      prevBtn.setAttribute('aria-label', 'Previous month');
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (editMode) return;
        calMonth -= 1;
        if (calMonth < 0) {
          calMonth = 11;
          calYear -= 1;
        }
        renderCalendar();
      });

      const monthBtn = createEl('button', 'cal-month-btn', 'DEC 2026');
      monthBtn.type = 'button';
      monthBtn.title = 'Jump to current month';
      monthBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (editMode) return;
        const now = new Date();
        calYear = now.getFullYear();
        calMonth = now.getMonth();
        renderCalendar();
      });

      const nextBtn = createEl('button', 'cal-nav-btn', '›');
      nextBtn.type = 'button';
      nextBtn.title = 'Next month';
      nextBtn.setAttribute('aria-label', 'Next month');
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (editMode) return;
        calMonth += 1;
        if (calMonth > 11) {
          calMonth = 0;
          calYear += 1;
        }
        renderCalendar();
      });

      navRow.appendChild(prevBtn);
      navRow.appendChild(monthBtn);
      navRow.appendChild(nextBtn);

      const weekdaysRow = createEl('div', 'cal-grid cal-weekdays');
      for (const wd of WEEKDAYS) {
        weekdaysRow.appendChild(createEl('span', 'cal-weekday', wd));
      }

      const daysGrid = createEl('div', 'cal-grid cal-days');
      card.appendChild(navRow);
      card.appendChild(weekdaysRow);
      card.appendChild(daysGrid);
      refs.calendar = { monthBtn, daysGrid };
    }

    // 4. Day Left
    {
      const { card } = makeWidgetShell('day', 'TODAY // REMAINING', 'ntp-widget-day');
      const metric = createEl('div', 'widget-metric-row');
      const num = createEl('span', 'widget-big-num widget-day-num', '--h --m');
      const unit = createEl('span', 'widget-unit', 'left today');
      metric.appendChild(num);
      metric.appendChild(unit);

      const track = createEl('div', 'widget-progress-track');
      const fill = createEl('div', 'widget-progress-fill');
      track.appendChild(fill);

      const meta = createEl('div', 'widget-meta-row');
      const leftSpan = createEl('span', 'widget-meta-left', '00:00 → 24:00');
      const pctSpan = createEl('span', 'widget-meta-right', '--%');
      meta.appendChild(leftSpan);
      meta.appendChild(pctSpan);

      card.appendChild(metric);
      card.appendChild(track);
      card.appendChild(meta);
      refs.day = { num, fill, pctSpan };
    }

    // 5. Quick Memo
    {
      const { card } = makeWidgetShell('memo', 'EVA-00 // MEMO', 'ntp-widget-memo');
      const textarea = createEl('textarea', 'widget-memo-input');
      textarea.rows = 3;
      textarea.maxLength = 400;
      textarea.placeholder = 'Quick note…';
      textarea.setAttribute('aria-label', 'Quick memo note');
      textarea.value = state.memoText;
      textarea.addEventListener('input', () => {
        state.memoText = textarea.value.slice(0, 400);
        if (memoSaveTimerId !== null) clearTimeout(memoSaveTimerId);
        memoSaveTimerId = setTimeout(() => {
          memoSaveTimerId = null;
          saveState();
        }, 200);
      });
      card.appendChild(textarea);
      refs.memo = { textarea };
    }
  }

  function positionWidget(id) {
    const card = cardMap.get(id);
    if (!card || card.hidden) return;
    const cfg = state.widgets[id];
    const rect = card.getBoundingClientRect();
    const maxX = Math.max(PAD_X, window.innerWidth - PAD_X - rect.width);
    const maxY = Math.max(PAD_TOP, window.innerHeight - PAD_BOTTOM - rect.height);
    const px = PAD_X + cfg.xRatio * Math.max(0, maxX - PAD_X);
    const py = PAD_TOP + cfg.yRatio * Math.max(0, maxY - PAD_TOP);
    card.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0)`;
  }

  function applyAllWidgets() {
    for (const id of WIDGET_IDS) {
      const card = cardMap.get(id);
      if (!card) continue;
      card.hidden = !state.widgets[id].enabled;
      if (id === 'memo' && refs.memo) {
        refs.memo.textarea.value = state.memoText;
        refs.memo.textarea.readOnly = editMode;
      }
    }
    requestAnimationFrame(() => {
      for (const id of WIDGET_IDS) positionWidget(id);
    });
  }

  function refreshYearWidget() {
    if (!refs.year) return;
    const now = new Date();
    const y = now.getFullYear();
    const todayUtc = Date.UTC(y, now.getMonth(), now.getDate());
    const startUtc = Date.UTC(y, 0, 1);
    const endUtc = Date.UTC(y, 11, 31);
    const totalDays = Math.round((endUtc - startUtc) / 86400000) + 1;
    const dayOfYear = Math.round((todayUtc - startUtc) / 86400000) + 1;
    const daysLeft = Math.max(0, Math.round((endUtc - todayUtc) / 86400000));
    const pct = clamp((dayOfYear / totalDays) * 100, 0, 100);

    refs.year.title.textContent = `YEAR // ${y}`;
    refs.year.num.textContent = String(daysLeft);
    refs.year.unit.textContent = daysLeft === 1 ? 'day left' : 'days left';
    refs.year.fill.style.width = `${pct.toFixed(1)}%`;
    refs.year.daySpan.textContent = `Day ${dayOfYear} / ${totalDays}`;
    refs.year.pctSpan.textContent = `${pct.toFixed(1)}%`;
  }

  function getPetSyncMeta(count) {
    if (count === 0) return { pct: 0, label: 'SYNC 00.0% // STANDBY' };
    if (count < 10) return { pct: Math.min(35, count * 3.5), label: `SYNC ${(count * 3.5).toFixed(1)}% // WARMING UP` };
    if (count < 25) return { pct: Math.min(68, 35 + ((count - 10) / 15) * 33), label: `SYNC ${(35 + ((count - 10) / 15) * 33).toFixed(1)}% // SYNCHRONIZED` };
    if (count < 100) return { pct: Math.min(99, 68 + ((count - 25) / 75) * 31), label: `SYNC ${(68 + ((count - 25) / 75) * 31).toFixed(1)}% // HARMONY` };
    return { pct: 100, label: 'SYNC 100.0% // BONDED' };
  }

  function refreshPetsWidget(pulse = false) {
    if (!refs.pets) return;
    const meta = getPetSyncMeta(state.petCount);
    refs.pets.num.textContent = String(state.petCount);
    refs.pets.fill.style.width = `${meta.pct.toFixed(1)}%`;
    refs.pets.statusText.textContent = meta.label;

    if (pulse) {
      refs.pets.heart.classList.remove('is-pulsing');
      refs.pets.num.classList.remove('is-pulsing');
      void refs.pets.heart.offsetWidth;
      refs.pets.heart.classList.add('is-pulsing');
      refs.pets.num.classList.add('is-pulsing');
    }
  }

  function renderCalendar() {
    if (!refs.calendar) return;
    const now = new Date();
    const todayY = now.getFullYear();
    const todayM = now.getMonth();
    const todayD = now.getDate();

    refs.calendar.monthBtn.textContent = `${MONTHS_SHORT[calMonth]} ${calYear}`;
    refs.calendar.daysGrid.textContent = '';

    const firstDay = new Date(calYear, calMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const daysInPrev = new Date(calYear, calMonth, 0).getDate();

    const totalCells = startOffset + daysInMonth > 35 ? 42 : 35;
    for (let i = 0; i < totalCells; i++) {
      let dayNum = 0;
      let isOutside = false;
      let isToday = false;

      if (i < startOffset) {
        dayNum = daysInPrev - startOffset + i + 1;
        isOutside = true;
      } else if (i >= startOffset + daysInMonth) {
        dayNum = i - startOffset - daysInMonth + 1;
        isOutside = true;
      } else {
        dayNum = i - startOffset + 1;
        isToday = calYear === todayY && calMonth === todayM && dayNum === todayD;
      }

      const cell = createEl('span', 'cal-day', String(dayNum));
      if (isOutside) cell.classList.add('is-outside');
      if (isToday) cell.classList.add('is-today');
      refs.calendar.daysGrid.appendChild(cell);
    }

    positionWidget('calendar');
  }

  function refreshDayWidget() {
    if (!refs.day) return;
    const now = new Date();
    const minsElapsed = now.getHours() * 60 + now.getMinutes();
    const minsLeft = Math.max(0, 1440 - minsElapsed);
    const hLeft = Math.floor(minsLeft / 60);
    const mLeft = minsLeft % 60;
    const pct = clamp((minsElapsed / 1440) * 100, 0, 100);

    refs.day.num.textContent = `${hLeft}h ${String(mLeft).padStart(2, '0')}m`;
    refs.day.fill.style.width = `${pct.toFixed(1)}%`;
    refs.day.pctSpan.textContent = `${pct.toFixed(0)}%`;
  }

  function refreshAllWidgetData() {
    refreshYearWidget();
    refreshPetsWidget(false);
    renderCalendar();
    refreshDayWidget();
  }

  function syncToolbarUI() {
    for (const btn of toggleBtns) {
      const id = btn.dataset.widgetToggle;
      if (state.widgets[id]) {
        btn.classList.toggle('is-active', state.widgets[id].enabled);
        btn.setAttribute('aria-pressed', String(state.widgets[id].enabled));
      }
    }
    if (editModeBtn) {
      editModeBtn.classList.toggle('is-active', editMode);
      editModeBtn.setAttribute('aria-pressed', String(editMode));
    }
    if (editModeLabel) {
      editModeLabel.textContent = editMode ? 'Done' : 'Edit';
    }
    if (toolbar) {
      toolbar.hidden = !editMode;
    }
  }

  function setWidgetEnabled(id, enabled) {
    if (!state.widgets[id]) return;
    state.widgets[id].enabled = Boolean(enabled);
    saveState();
    const card = cardMap.get(id);
    if (card) {
      card.hidden = !state.widgets[id].enabled;
      if (state.widgets[id].enabled) {
        requestAnimationFrame(() => positionWidget(id));
      }
    }
    syncToolbarUI();
  }

  function setEditMode(nextMode) {
    const flag = Boolean(nextMode);
    if (flag === editMode) return;
    editMode = flag;
    document.body.classList.toggle('is-edit-mode', editMode);
    if (refs.memo) refs.memo.textarea.readOnly = editMode;
    if (editMode) {
      const settings = document.getElementById('settings-popover');
      const settingsToggle = document.getElementById('settings-toggle');
      if (settings && !settings.hidden) {
        settings.hidden = true;
        if (settingsToggle) settingsToggle.setAttribute('aria-expanded', 'false');
      }
    }
    syncToolbarUI();
  }

  function toggleEditMode() {
    setEditMode(!editMode);
  }

  function resetLayout() {
    const defaults = cloneDefaultLayout();
    for (const id of WIDGET_IDS) {
      state.widgets[id].xRatio = defaults[id].xRatio;
      state.widgets[id].yRatio = defaults[id].yRatio;
    }
    saveState();
    applyAllWidgets();
  }

  function onWidgetPointerDown(e, id, card) {
    if (!editMode || e.button !== 0 || e.target.closest('.widget-remove-btn')) return;
    e.preventDefault();
    e.stopPropagation();

    const rect = card.getBoundingClientRect();
    const offsetX = rect.left - e.clientX;
    const offsetY = rect.top - e.clientY;
    const pointerId = e.pointerId;
    card.classList.add('is-dragging-widget');

    try {
      card.setPointerCapture(pointerId);
    } catch {
      // ignore
    }

    let finalX = rect.left;
    let finalY = rect.top;

    const onMove = (ev) => {
      if (ev.pointerId !== pointerId) return;
      const maxX = Math.max(PAD_X, window.innerWidth - PAD_X - rect.width);
      const maxY = Math.max(PAD_TOP, window.innerHeight - PAD_BOTTOM - rect.height);
      finalX = clamp(ev.clientX + offsetX, PAD_X, maxX);
      finalY = clamp(ev.clientY + offsetY, PAD_TOP, maxY);
      card.style.transform = `translate3d(${Math.round(finalX)}px, ${Math.round(finalY)}px, 0)`;
    };

    const onUp = (ev) => {
      if (ev.pointerId !== pointerId) return;
      card.classList.remove('is-dragging-widget');
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerup', onUp);
      card.removeEventListener('pointercancel', onUp);
      try {
        card.releasePointerCapture(pointerId);
      } catch {
        // ignore
      }

      const maxX = Math.max(PAD_X, window.innerWidth - PAD_X - rect.width);
      const maxY = Math.max(PAD_TOP, window.innerHeight - PAD_BOTTOM - rect.height);
      const spanX = maxX - PAD_X;
      const spanY = maxY - PAD_TOP;
      state.widgets[id].xRatio = spanX > 0 ? clamp((finalX - PAD_X) / spanX, 0, 1) : 0;
      state.widgets[id].yRatio = spanY > 0 ? clamp((finalY - PAD_TOP) / spanY, 0, 1) : 0;
      saveState();
    };

    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerup', onUp);
    card.addEventListener('pointercancel', onUp);
  }

  function bindEvents() {
    if (editModeBtn) {
      editModeBtn.addEventListener('click', toggleEditMode);
    }
    if (openEditWidgetsBtn) {
      openEditWidgetsBtn.addEventListener('click', () => setEditMode(true));
    }
    if (editDoneBtn) {
      editDoneBtn.addEventListener('click', () => setEditMode(false));
    }
    if (resetLayoutBtn) {
      resetLayoutBtn.addEventListener('click', resetLayout);
    }
    for (const btn of toggleBtns) {
      btn.addEventListener('click', () => {
        const id = btn.dataset.widgetToggle;
        if (!state.widgets[id]) return;
        setWidgetEnabled(id, !state.widgets[id].enabled);
      });
    }
    for (const btn of sortBtns) {
      btn.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('rei:sort-shortcuts', { detail: btn.dataset.editSort }));
      });
    }

    window.addEventListener('rei:petted', () => {
      state.petCount += 1;
      saveState();
      refreshPetsWidget(true);
    });

    window.addEventListener(
      'resize',
      () => {
        for (const id of WIDGET_IDS) positionWidget(id);
      },
      { passive: true }
    );
  }

  buildWidgets();
  applyAllWidgets();
  refreshAllWidgetData();
  syncToolbarUI();
  bindEvents();
  syncFromChromeStorage();

  clockRefreshTimerId = setInterval(() => {
    refreshYearWidget();
    refreshDayWidget();
  }, 30000);

  window.ReiWidgets = {
    toggleEditMode,
    setEditMode,
    isEditMode: () => editMode,
  };
})();
