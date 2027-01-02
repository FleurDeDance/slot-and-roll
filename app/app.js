/* ==========================================================================
   SLOT & ROLL — AAA Obsidian & Gold WCS Dice Atelier Engine (v2.0.0)
   Fleur de Dance • Unified 1-by-1 Spotlight & 4-Slot Board • Tactile Audio
   ========================================================================== */

(function () {
  'use strict';

  const DEFAULT_DATA = window.SLOT_AND_ROLL_DATA;
  const AUDIO = window.SR_AUDIO;

  const STORAGE_STATE_KEY = 'slotAndRoll_atelier_v2';
  const STORAGE_CUSTOM_KEY = 'slotAndRoll_customDeck_v1';
  const STORAGE_SAVED_KEY = 'slotAndRoll_savedCombos_v1';

  const FDD_MIX_URL = 'https://youtu.be/VbMob1-aJgs?si=w_Y5WHy__Lzo73es';
  const FDD_MIX_EMBED_URL = 'https://www.youtube.com/embed/VbMob1-aJgs?rel=0';

  const SLOT_COLORS = {
    setup: 'var(--slot-setup)',
    redirect: 'var(--slot-redirect)',
    accent: 'var(--slot-accent)',
    reset: 'var(--slot-reset)'
  };

  const SPOTLIGHT_LABELS = {
    setup: { short: '1. Setup', desc: 'Establish the slot and clean Open L-to-R connection.' },
    redirect: { short: '2. Redirect', desc: 'Guide a smooth turn, pass, or whip down the lane.' },
    accent: { short: '3. Accent', desc: 'Add musical texture, timing play, or a crisp pause.' },
    reset: { short: '4. Reset', desc: 'Breathe and resolve to neutral Open L-to-R Anchor.' }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (_) {}
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (_) {}
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeDeckData(parsed) {
    if (!parsed || typeof parsed !== 'object' || !parsed.mozart2d6 || !parsed.starter1d6 || !Array.isArray(parsed.slots)) {
      return null;
    }
    if (!parsed.bellCurve2d6) parsed.bellCurve2d6 = clone(DEFAULT_DATA.bellCurve2d6);
    if (!Array.isArray(parsed.tripleFamilies)) parsed.tripleFamilies = clone(DEFAULT_DATA.tripleFamilies);
    if (!parsed.phraseExtensions) parsed.phraseExtensions = clone(DEFAULT_DATA.phraseExtensions);
    if (!Array.isArray(parsed.twistCards)) parsed.twistCards = clone(DEFAULT_DATA.twistCards);
    return parsed;
  }

  function loadDeck() {
    const raw = safeGet(STORAGE_CUSTOM_KEY);
    if (raw) {
      try {
        const clean = normalizeDeckData(JSON.parse(raw));
        if (clean) return { data: clean, isCustom: true };
      } catch (_) {}
    }
    return { data: clone(DEFAULT_DATA), isCustom: false };
  }

  const loadedDeck = loadDeck();
  let deck = loadedDeck.data;
  let isCustomDeck = loadedDeck.isCustom;

  const DEFAULT_STATE = {
    theme: 'dark',
    welcomeSeen: false,
    soundEnabled: true,
    lens: 'spotlight', // 'spotlight' | 'board'
    spotlightStep: 0, // 0..3 = Slots 1..4, 4 = Dance All 4
    role: 'follow', // 'lead' | 'follow' | 'both'
    cueMode: 'follow', // 'compact' | 'lead' | 'follow' | 'both'
    mode: 'starter1d6', // 'starter1d6' | 'mozart2d6'
    phraseLock: false,
    rolls: {
      setup: { dice: [2], total: 2 },
      redirect: { dice: [1], total: 1 },
      accent: { dice: [2], total: 2 },
      reset: { dice: [1], total: 1 }
    },
    locked: { setup: false, redirect: false, accent: false, reset: false },
    activeTriple: null, // { familyId, roll }
    tripleFilter: 'all',
    activeTwist: null,
    twistFilter: 'all',
    roundsDone: 0
  };

  function loadState() {
    const raw = safeGet(STORAGE_STATE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const merged = Object.assign(clone(DEFAULT_STATE), parsed);
          merged.theme = merged.theme === 'light' ? 'light' : 'dark';
          merged.lens = merged.lens === 'board' ? 'board' : 'spotlight';
          merged.mode = merged.mode === 'mozart2d6' ? 'mozart2d6' : 'starter1d6';
          if (!['lead', 'follow', 'both'].includes(merged.role)) merged.role = 'follow';
          if (!['compact', 'lead', 'follow', 'both'].includes(merged.cueMode)) merged.cueMode = merged.role;
          return merged;
        }
      } catch (_) {}
    }
    return clone(DEFAULT_STATE);
  }

  let state = loadState();
  let savedCombos = loadSavedCombos();
  let welcomeRoleChoice = state.role;
  let welcomeModeChoice = state.mode;
  let activePopover = null; // 'mode' | 'music' | 'finish32' | null
  let activeDrawerTab = 'lookup';
  let activeLookupSlot = 'setup';
  let projectorMode = false;
  let ytLoaded = false;
  let undoStack = [];
  let toastTimer = null;

  // Wall-clock Game Night Round Timer
  let timerDefaultSec = 120;
  let timerRemaining = 120;
  let timerEndAt = null;
  let timerInterval = null;

  function saveState() {
    safeSet(STORAGE_STATE_KEY, JSON.stringify(state));
  }

  function loadSavedCombos() {
    const raw = safeGet(STORAGE_SAVED_KEY);
    if (!raw) return [];
    try {
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveCombos() {
    safeSet(STORAGE_SAVED_KEY, JSON.stringify(savedCombos));
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ------------------------------------------------------------------------
     UNDO HISTORY STACK (20 Snapshots)
     ------------------------------------------------------------------------ */
  function pushUndo() {
    undoStack.push(
      clone({
        mode: state.mode,
        rolls: state.rolls,
        locked: state.locked,
        activeTriple: state.activeTriple,
        activeTwist: state.activeTwist,
        spotlightStep: state.spotlightStep
      })
    );
    if (undoStack.length > 20) undoStack.shift();
    updateUndoBtn();
  }

  function undoLast() {
    if (!undoStack.length) return;
    const prev = undoStack.pop();
    Object.assign(state, prev);
    saveState();
    AUDIO.cardFlip();
    showToast('Restored previous roll.');
    renderAll();
  }

  function updateUndoBtn() {
    const btn = document.getElementById('undoBtn');
    if (btn) btn.disabled = undoStack.length === 0;
  }

  /* ------------------------------------------------------------------------
     DICE & MOVE HELPERS
     ------------------------------------------------------------------------ */
  function rollD6() {
    return Math.floor(Math.random() * 6) + 1;
  }

  function rollForMode(mode) {
    if (mode === 'starter1d6') {
      const d = rollD6();
      return { dice: [d], total: d };
    }
    const a = rollD6();
    const b = rollD6();
    return { dice: [a, b], total: a + b };
  }

  function dicePairForTotal(mode, total) {
    if (mode === 'starter1d6') return [total];
    const pairs = [];
    for (let a = 1; a <= 6; a++) {
      const b = total - a;
      if (b >= 1 && b <= 6) pairs.push([a, b]);
    }
    return pairs[Math.floor(Math.random() * pairs.length)] || [3, 4];
  }

  function getMove(slotId, rollTotal, mode = state.mode) {
    const list = deck[mode]?.[slotId] || [];
    return list.find((m) => m.roll === rollTotal) || list[0];
  }

  function getTotalBeats() {
    return deck.slots.reduce((sum, s) => sum + (getMove(s.id, state.rolls[s.id].total)?.beats || 6), 0);
  }

  function getTripleFamily(id) {
    return (deck.tripleFamilies || []).find((f) => f.id === id) || null;
  }

  function roleLabel(r) {
    if (r === 'lead') return 'Leading';
    if (r === 'both') return 'Both Roles';
    return 'Following';
  }

  function modeShortLabel(m) {
    return m === 'mozart2d6' ? 'Social Floor (2 Dice)' : 'Foundations (1 Die)';
  }

  function renderDieSVG(value, large = false) {
    const pipsMap = {
      1: [[18, 18]],
      2: [[10, 10], [26, 26]],
      3: [[10, 10], [18, 18], [26, 26]],
      4: [[10, 10], [26, 10], [10, 26], [26, 26]],
      5: [[10, 10], [26, 10], [18, 18], [10, 26], [26, 26]],
      6: [[10, 9], [26, 9], [10, 18], [26, 18], [10, 27], [26, 27]]
    };
    const pips = (pipsMap[value] || pipsMap[1])
      .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.9" fill="#181512"/>`)
      .join('');
    return `<svg class="die-svg ${large ? 'large' : ''}" viewBox="0 0 36 36" aria-label="Die showing ${value}">
      <rect x="1.5" y="1.5" width="33" height="33" rx="7" fill="#f7efe1" stroke="#d9b465" stroke-width="2"/>
      ${pips}
    </svg>`;
  }

  /* ------------------------------------------------------------------------
     ROLLING ENGINE (WITH 24/32 PHRASE LOCK)
     ------------------------------------------------------------------------ */
  function rollAllSlots(opts = {}) {
    const slotIds = deck.slots.map((s) => s.id);
    const unlockedIds = slotIds.filter((id) => !state.locked[id]);
    if (!unlockedIds.length) {
      showToast('All 4 slots are locked — unlock a slot to re-roll.');
      return;
    }

    if (!opts.skipUndo) pushUndo();

    if (!state.phraseLock) {
      unlockedIds.forEach((id) => {
        state.rolls[id] = rollForMode(state.mode);
      });
    } else {
      let found = null;
      for (let attempt = 0; attempt < 240; attempt++) {
        const trial = {};
        let sum = 0;
        slotIds.forEach((id) => {
          const r = state.locked[id] ? state.rolls[id] : rollForMode(state.mode);
          trial[id] = r;
          sum += getMove(id, r.total).beats;
        });
        if (sum === 24 || sum === 32) {
          found = trial;
          break;
        }
      }
      if (found) {
        slotIds.forEach((id) => {
          state.rolls[id] = found[id];
        });
      } else {
        unlockedIds.forEach((id) => {
          state.rolls[id] = rollForMode(state.mode);
        });
        showToast('Current locks cannot sum to 24 or 32 — check Finish 32 tips.');
      }
    }

    if (opts.resetStep) state.spotlightStep = 0;
    saveState();
    if (!opts.silent) {
      AUDIO.diceRoll(state.mode === 'mozart2d6' ? 5 : 4);
    }
    renderAll();
  }

  function rollSingleSlot(slotId) {
    pushUndo();
    state.locked[slotId] = false;
    const prev = state.rolls[slotId]?.total;
    let next = rollForMode(state.mode);
    for (let i = 0; i < 12 && next.total === prev; i++) {
      next = rollForMode(state.mode);
    }
    if (next.total === prev) {
      const alt = state.mode === 'starter1d6' ? (prev % 6) + 1 : prev === 12 ? 2 : prev + 1;
      next = { dice: dicePairForTotal(state.mode, alt), total: alt };
    }
    state.rolls[slotId] = next;
    saveState();
    AUDIO.diceRoll(2);
    renderAll();
  }

  function toggleSlotLock(slotId) {
    state.locked[slotId] = !state.locked[slotId];
    saveState();
    AUDIO.lockToggle(state.locked[slotId]);
    renderAll();
  }

  function selectManualMove(slotId, rollTotal) {
    pushUndo();
    state.rolls[slotId] = { dice: dicePairForTotal(state.mode, rollTotal), total: rollTotal };
    saveState();
    AUDIO.cardFlip();
    showToast(`Loaded ${getMove(slotId, rollTotal).name}`);
    renderAll();
  }

  function switchMode(newMode) {
    if (state.mode === newMode) return;
    pushUndo();
    state.mode = newMode;
    deck.slots.forEach((s) => (state.locked[s.id] = false));
    rollAllSlots({ skipUndo: true });
    showToast(`Switched to ${modeShortLabel(newMode)}`);
  }

  /* ------------------------------------------------------------------------
     TRIPLE FOCUS & TWIST CARDS
     ------------------------------------------------------------------------ */
  function rollTripleFocus(familyOverride = null) {
    const families = deck.tripleFamilies || [];
    if (!families.length) return;
    const filter = familyOverride || state.tripleFilter;
    const fam =
      filter && filter !== 'all'
        ? getTripleFamily(filter) || families[0]
        : families[Math.floor(Math.random() * families.length)];
    let roll = rollD6();
    if (state.activeTriple && state.activeTriple.familyId === fam.id && state.activeTriple.roll === roll) {
      roll = (roll % 6) + 1;
    }
    pushUndo();
    state.activeTriple = { familyId: fam.id, roll };
    saveState();
    AUDIO.cardFlip();
    renderAll();
  }

  function selectTripleVariation(familyId, roll) {
    pushUndo();
    state.activeTriple = { familyId, roll };
    saveState();
    AUDIO.cardFlip();
    closeDrawer();
    renderAll();
    showToast('Triple Focus pinned above board.');
  }

  function drawTwistCard() {
    const allCards = deck.twistCards || [];
    if (!allCards.length) return;
    const totalBeats = getTotalBeats();
    const isExact = totalBeats % 8 === 0 || state.phraseLock;
    let pool =
      state.twistFilter === 'all'
        ? allCards
        : allCards.filter((c) => c.category === state.twistFilter);
    pool = pool.filter((c) => !(isExact && c.id === 'tw-12'));
    const list = pool.length ? pool : allCards;

    let idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && state.activeTwist && list[idx].id === state.activeTwist.id) {
      idx = (idx + 1) % list.length;
    }
    pushUndo();
    state.activeTwist = list[idx];
    saveState();
    AUDIO.cardFlip();
    renderAll();
  }

  /* ------------------------------------------------------------------------
     WALL-CLOCK ROUND TIMER & YOUTUBE EMBED + MANDATORY EXIT CUTOFF
     ------------------------------------------------------------------------ */
  function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderTimerUI() {
    const disp = document.getElementById('timerDisplay');
    const startBtn = document.getElementById('timerStartBtn');
    const railLbl = document.getElementById('musicTimerBtnLabel');
    const railBtn = document.getElementById('musicTimerPopoverBtn');
    const roundsEl = document.getElementById('roundsDone');
    const clockStr = formatClock(timerRemaining);

    if (disp) disp.textContent = clockStr;
    if (startBtn) startBtn.textContent = timerInterval ? 'Pause' : 'Start Timer';
    if (roundsEl) roundsEl.textContent = String(state.roundsDone || 0);
    if (railLbl) railLbl.textContent = timerInterval ? `Timer ${clockStr}` : '92 BPM & Timer';
    if (railBtn) railBtn.classList.toggle('timer-running', Boolean(timerInterval));
  }

  function stopRoundTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (timerEndAt !== null) {
      timerRemaining = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
      timerEndAt = null;
    }
    renderTimerUI();
  }

  function tickRoundTimer() {
    if (timerEndAt === null) return;
    const nextSec = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
    if (nextSec !== timerRemaining) {
      timerRemaining = nextSec;
      renderTimerUI();
    }
    if (timerRemaining <= 0) {
      stopRoundTimer();
      AUDIO.timerComplete();
      state.roundsDone = (state.roundsDone || 0) + 1;
      saveState();
      renderTimerUI();
      showToast('Round complete — rotate partners or roll a new sequence.');
    }
  }

  function toggleRoundTimer() {
    if (timerInterval) {
      stopRoundTimer();
      return;
    }
    AUDIO.unlock();
    if (timerRemaining <= 0) timerRemaining = timerDefaultSec;
    timerEndAt = Date.now() + timerRemaining * 1000;
    timerInterval = setInterval(tickRoundTimer, 200);
    renderTimerUI();
  }

  function unloadYouTube() {
    ytLoaded = false;
    const iframe = document.getElementById('ytIframe');
    const wrap = document.getElementById('ytFrameWrap');
    const btn = document.getElementById('toggleYtPlayerBtn');
    if (iframe && iframe.getAttribute('src')) {
      iframe.removeAttribute('src');
    }
    if (wrap) wrap.hidden = true;
    if (btn) btn.textContent = 'Load Player';
  }

  function toggleYouTubePlayer(forceLoad = false) {
    const iframe = document.getElementById('ytIframe');
    const wrap = document.getElementById('ytFrameWrap');
    const btn = document.getElementById('toggleYtPlayerBtn');
    if (!iframe || !wrap || !btn) return;
    if (ytLoaded && !forceLoad) {
      unloadYouTube();
      return;
    }
    ytLoaded = true;
    if (iframe.getAttribute('src') !== FDD_MIX_EMBED_URL) {
      iframe.setAttribute('src', FDD_MIX_EMBED_URL);
    }
    wrap.hidden = false;
    btn.textContent = 'Stop Player';
  }

  function stopAllMediaAndTimers() {
    stopRoundTimer();
    unloadYouTube();
    clearTimeout(toastTimer);
    toastTimer = null;
    if (AUDIO && typeof AUDIO.stopAll === 'function') {
      AUDIO.stopAll();
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (_) {}
  }

  window.addEventListener('pagehide', stopAllMediaAndTimers);
  window.addEventListener('beforeunload', stopAllMediaAndTimers);
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'fddStopAudio') {
      stopAllMediaAndTimers();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && timerInterval) tickRoundTimer();
  });

  /* ------------------------------------------------------------------------
     POPOVERS, DRAWER & PROJECTOR MODE
     ------------------------------------------------------------------------ */
  function openPopover(which) {
    if (activePopover === which) {
      closePopovers();
      return;
    }
    closeDrawer();
    activePopover = which;
    const map = {
      mode: ['modePopover', 'modePopoverBtn'],
      music: ['musicTimerPopover', 'musicTimerPopoverBtn'],
      finish32: ['finish32Popover', 'finish32PopoverBtn']
    };
    Object.entries(map).forEach(([key, [popId, btnId]]) => {
      const pop = document.getElementById(popId);
      const btn = document.getElementById(btnId);
      if (pop) pop.hidden = key !== which;
      if (btn) btn.setAttribute('aria-expanded', key === which ? 'true' : 'false');
    });
    document.getElementById('popoverBackdrop').hidden = false;
    if (which === 'finish32') renderFinish32Popover();
    if (which === 'music') toggleYouTubePlayer(true);
  }

  function closePopovers() {
    activePopover = null;
    ['modePopover', 'musicTimerPopover', 'finish32Popover'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });
    ['modePopoverBtn', 'musicTimerPopoverBtn', 'finish32PopoverBtn'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.setAttribute('aria-expanded', 'false');
    });
    const bd = document.getElementById('popoverBackdrop');
    if (bd) bd.hidden = true;
  }

  function openDrawer(tab) {
    closePopovers();
    if (tab) activeDrawerTab = tab;
    document.getElementById('drawerBackdrop').hidden = false;
    document.getElementById('studioDrawer').hidden = false;
    renderDrawerTabs();
    renderLookupPane();
    renderTriplesPane();
    renderSavedPane();
  }

  function closeDrawer() {
    const bd = document.getElementById('drawerBackdrop');
    const dr = document.getElementById('studioDrawer');
    if (bd) bd.hidden = true;
    if (dr) dr.hidden = true;
  }

  function renderDrawerTabs() {
    document.querySelectorAll('.drawer-tab').forEach((btn) => {
      const act = btn.dataset.dtab === activeDrawerTab;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    document.getElementById('drawerPaneLookup').hidden = activeDrawerTab !== 'lookup';
    document.getElementById('drawerPaneTriples').hidden = activeDrawerTab !== 'triples';
    document.getElementById('drawerPaneSaved').hidden = activeDrawerTab !== 'saved';
    document.getElementById('drawerPaneGuide').hidden = activeDrawerTab !== 'guide';
  }

  function setProjectorMode(enabled) {
    projectorMode = !!enabled;
    if (projectorMode) {
      closePopovers();
      closeDrawer();
      state.lens = 'board';
    }
    document.body.classList.toggle('projector-mode', projectorMode);
    document.getElementById('projectorBar').hidden = !projectorMode;
    document.getElementById('projModeBadge').textContent = modeShortLabel(state.mode);
    renderAll();
  }

  /* ------------------------------------------------------------------------
     RENDERERS (ZERO OS EMOJIS, STRICTLY <= 3 FOCUS ZONES)
     ------------------------------------------------------------------------ */
  function applyTheme() {
    document.body.setAttribute('data-theme', state.theme === 'light' ? 'light' : 'dark');
    document.querySelectorAll('[data-theme-choice]').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeChoice === state.theme);
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.theme === 'light' ? '#f5f0e6' : '#0b0c10');
  }

  function renderWelcomeGate() {
    const gate = document.getElementById('welcomeGate');
    if (!gate) return;
    gate.hidden = !!state.welcomeSeen;
    document.querySelectorAll('#welcomeRoleGroup [data-wrole]').forEach((b) => {
      b.classList.toggle('active', b.dataset.wrole === welcomeRoleChoice);
    });
    document.querySelectorAll('#welcomeModeGroup [data-wmode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.wmode === welcomeModeChoice);
    });
  }

  function renderTopRail() {
    document.getElementById('modeTriggerLabel').textContent =
      `${modeShortLabel(state.mode)} · ${roleLabel(state.role)}`;

    document.querySelectorAll('#lensToggleGroup [data-lens]').forEach((b) => {
      b.classList.toggle('active', b.dataset.lens === state.lens);
    });

    document.querySelectorAll('#popModeGroup [data-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === state.mode);
    });
    document.getElementById('popModeHint').textContent =
      state.mode === 'mozart2d6'
        ? '2-Dice bell curve favors grounded groove (6–8) with musical tweaks and 100% upright wildcards.'
        : 'Core 6- and 8-count essentials — every slot locks cleanly to Open L-to-R Anchor.';

    document.querySelectorAll('#popRoleGroup [data-role]').forEach((b) => {
      b.classList.toggle('active', b.dataset.role === state.role);
    });

    const anyLocked = Object.values(state.locked).some(Boolean);
    document.getElementById('unlockAllBtn').disabled = !anyLocked;
    renderTimerUI();
  }

  function renderStageHeader() {
    const beats = deck.slots.map((s) => getMove(s.id, state.rolls[s.id].total).beats);
    const total = beats.reduce((a, b) => a + b, 0);
    const rem = (32 - (total % 32)) % 32;
    const isExact = total === 24 || total === 32;

    document.getElementById('beatEquationText').textContent = `${beats.join(' + ')} = ${total} beats`;
    const pill = document.getElementById('finish32PopoverBtn');
    const tag = document.getElementById('beatExtTag');
    pill.classList.toggle('is-exact', isExact);
    if (total === 32) {
      tag.textContent = 'Exact 32 (4×8)';
    } else if (total === 24) {
      tag.textContent = 'Exact 24 (+8 for 32)';
    } else {
      tag.textContent = `Finish 32 (+${rem})`;
    }

    document.getElementById('stageTitle').textContent =
      state.lens === 'spotlight'
        ? state.spotlightStep === 4
          ? 'Chain All 4 Connected Moves'
          : `Step ${state.spotlightStep + 1} of 4 · ${deck.slots[state.spotlightStep].name}`
        : `4-Slot Sequence · ${modeShortLabel(state.mode)}`;

    const cueWrap = document.getElementById('boardCueModeWrap');
    cueWrap.hidden = state.lens !== 'board';
    document.querySelectorAll('#cueModeGroup [data-cuemode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.cuemode === state.cueMode);
    });
  }

  function renderModifiersRibbon() {
    const bar = document.getElementById('activeModifiersBar');
    const tChip = document.getElementById('activeTripleChip');
    const twChip = document.getElementById('activeTwistChip');
    const hasTriple = Boolean(state.activeTriple);
    const hasTwist = Boolean(state.activeTwist);

    bar.hidden = !hasTriple && !hasTwist;

    if (hasTriple) {
      const fam = getTripleFamily(state.activeTriple.familyId);
      const vari = fam?.variations?.find((v) => v.roll === state.activeTriple.roll) || fam?.variations?.[0];
      if (fam && vari) {
        tChip.hidden = false;
        document.getElementById('modTripleFam').textContent = `${fam.name} Triple #${vari.roll}`;
        document.getElementById('modTripleName').textContent = `${vari.name}:`;
        document.getElementById('modTripleCue').textContent = vari.mechanicCue;
      } else {
        tChip.hidden = true;
      }
    } else {
      tChip.hidden = true;
    }

    if (hasTwist) {
      twChip.hidden = false;
      document.getElementById('modTwistCat').textContent = state.activeTwist.category;
      document.getElementById('modTwistTitle').textContent = state.activeTwist.title;
      document.getElementById('modTwistPrompt').textContent = state.activeTwist.prompt;
    } else {
      twChip.hidden = true;
    }
  }

  function renderSpotlightView() {
    const stepper = document.getElementById('spotlightStepper');
    const host = document.getElementById('spotlightCardHost');

    const pills = deck.slots
      .map((s, idx) => {
        const cls = state.spotlightStep === idx ? 'active' : state.spotlightStep > idx ? 'done' : '';
        return `<button type="button" class="step-pill ${cls}" style="--scol:${SLOT_COLORS[s.id]}" data-sstep="${idx}">${esc(SPOTLIGHT_LABELS[s.id].short)}</button>`;
      })
      .join('');
    const all4Cls = state.spotlightStep === 4 ? 'active' : '';
    stepper.innerHTML =
      pills +
      `<button type="button" class="step-pill ${all4Cls}" style="--scol:var(--gold-foil)" data-sstep="4">5. Dance All 4</button>`;

    if (state.spotlightStep === 4) {
      const items = deck.slots
        .map((s, idx) => {
          const r = state.rolls[s.id];
          const m = getMove(s.id, r.total);
          return `
            <button type="button" class="all4-item" style="--scol:${SLOT_COLORS[s.id]}" data-sstep="${idx}">
              <span>Slot ${s.number} &middot; ${esc(s.name)} &middot; ${m.beats} counts</span>
              <strong>${esc(m.name)}</strong>
              <small>Cue: ${esc(m.cueWord)} &middot; Roll ${r.total}</small>
            </button>
          `;
        })
        .join('');

      host.innerHTML = `
        <article class="spotlight-card" style="--scol:var(--gold-foil)">
          <div class="spot-top">
            <span class="sc-slot-pill" style="--scol:var(--gold-foil)">All 4 Connected Moves</span>
            <span class="spot-cue-word">Slot 4 loops seamlessly into Slot 1</span>
          </div>
          <div class="all4-list">${items}</div>
          <div class="spot-footer">
            <button type="button" class="micro-btn" data-snav="prev">Back to Step 4</button>
            <div class="spot-nav-row">
              <button type="button" class="micro-btn" id="spotOpenMusicBtn">Play 92 BPM Mix</button>
              <button type="button" class="cta-gold compact" id="spotRollFreshBtn">Roll Fresh 4-Move Combo</button>
            </div>
          </div>
        </article>
      `;
      return;
    }

    const slot = deck.slots[state.spotlightStep];
    const rollObj = state.rolls[slot.id];
    const move = getMove(slot.id, rollObj.total);
    const diceHtml = rollObj.dice.map((d) => renderDieSVG(d, true)).join('');
    const fam = getTripleFamily(move.tripleFamily);

    let cuesHtml = '';
    if (state.role === 'lead' || state.role === 'both') {
      cuesHtml += `<div class="spot-cue-box" style="--scol:${SLOT_COLORS[slot.id]}"><span>Leader Tip</span><p>${esc(move.leadCue)}</p></div>`;
    }
    if (state.role === 'follow' || state.role === 'both') {
      cuesHtml += `<div class="spot-cue-box" style="--scol:${SLOT_COLORS[slot.id]}"><span>Follower Tip</span><p>${esc(move.followCue)}</p></div>`;
    }

    const nextLabel = state.spotlightStep < 3 ? `Next: Step ${state.spotlightStep + 2}` : 'Chain All 4 Moves';
    host.innerHTML = `
      <article class="spotlight-card" style="--scol:${SLOT_COLORS[slot.id]}">
        <div class="spot-top">
          <span class="sc-slot-pill" style="--scol:${SLOT_COLORS[slot.id]}">Slot ${slot.number} &middot; ${esc(slot.name)} &middot; ${move.beats} counts</span>
          <div class="dice-pair">${diceHtml}</div>
        </div>
        <div>
          <h2 class="spot-title">${esc(move.name)}</h2>
          <div class="sc-meta-row" style="margin-top:6px;">
            <span class="spot-cue-word">Cue: ${esc(move.cueWord)}</span>
            ${fam ? `<button type="button" class="sc-tf-btn" data-pin-tf="${fam.id}">${esc(fam.name)} Triple</button>` : ''}
            ${move.tier ? `<span class="sc-tier tier-${move.tier}">${esc(move.tier)}</span>` : ''}
          </div>
        </div>
        <div class="spot-cues">${cuesHtml}</div>
        <div class="spot-footer">
          <button type="button" class="micro-btn" data-sreroll="${slot.id}">Re-Roll This Move</button>
          <div class="spot-nav-row">
            <button type="button" class="micro-btn" data-snav="prev" ${state.spotlightStep === 0 ? 'disabled' : ''}>Back</button>
            <button type="button" class="cta-gold compact" data-snav="next">${nextLabel}</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderBoardView() {
    const grid = document.getElementById('sequenceGrid');
    const lockSvg = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.6" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;

    grid.innerHTML = deck.slots
      .map((slot) => {
        const rollObj = state.rolls[slot.id];
        const move = getMove(slot.id, rollObj.total);
        const locked = Boolean(state.locked[slot.id]);
        const diceHtml = rollObj.dice.map((d) => renderDieSVG(d)).join('');
        const fam = getTripleFamily(move.tripleFamily);

        let cueHtml = '';
        if (state.cueMode === 'lead' || state.cueMode === 'both') {
          cueHtml += `<p class="sc-cue-line"><strong>Lead</strong>${esc(move.leadCue)}</p>`;
        }
        if (state.cueMode === 'follow' || state.cueMode === 'both') {
          cueHtml += `<p class="sc-cue-line"><strong>Follow</strong>${esc(move.followCue)}</p>`;
        }
        if (state.cueMode === 'compact') {
          cueHtml = `<p class="sc-cue-line">${esc(slot.shortJob)}</p>`;
        }

        return `
          <article class="slot-card ${locked ? 'is-locked' : ''}" style="--scol:${SLOT_COLORS[slot.id]}">
            <div class="sc-top">
              <span class="sc-slot-pill">${slot.number}. ${esc(slot.name)}</span>
              ${move.tier ? `<span class="sc-tier tier-${move.tier}">${esc(move.tier)}</span>` : `<span class="sc-tier">Core</span>`}
            </div>
            <div class="sc-dice-row">
              <div class="dice-pair">${diceHtml}</div>
              <span class="sc-beats">${move.beats} counts</span>
            </div>
            <h2 class="sc-title">${esc(move.name)}</h2>
            <div class="sc-meta-row">
              <span class="sc-cue-word">Cue: ${esc(move.cueWord)}</span>
              ${fam ? `<button type="button" class="sc-tf-btn" data-pin-tf="${fam.id}">${esc(fam.name)}</button>` : ''}
            </div>
            <div class="sc-cues">${cueHtml}</div>
            <div class="sc-actions">
              <button type="button" class="micro-btn" data-board-action="reroll" data-slot="${slot.id}">Re-Roll</button>
              <button type="button" class="mc-icon-btn ${locked ? 'locked' : ''}" data-board-action="lock" data-slot="${slot.id}" title="${locked ? 'Unlock slot' : 'Lock slot'}" aria-label="${locked ? 'Unlock slot' : 'Lock slot'}">${lockSvg}</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderDock() {
    document.getElementById('rollTripleBtn').classList.toggle('active', Boolean(state.activeTriple));
    document.getElementById('drawTwistBtn').classList.toggle('active', Boolean(state.activeTwist));
    document.getElementById('phraseLockBtn').classList.toggle('active', Boolean(state.phraseLock));
    const soundBtn = document.getElementById('soundToggleBtn');
    soundBtn.classList.toggle('active', state.soundEnabled);
    soundBtn.textContent = state.soundEnabled ? 'Sound' : 'Muted';
    updateUndoBtn();
  }

  function renderFinish32Popover() {
    const total = getTotalBeats();
    const rem = total === 24 ? 8 : (32 - (total % 32)) % 32;
    const kicker = document.getElementById('finish32Kicker');
    const sub = document.getElementById('finish32Sub');
    const list = document.getElementById('finish32List');

    if (total === 32) {
      kicker.textContent = 'EXACT 32-BEAT PHRASE (4×8)';
      sub.textContent = 'Your 4-slot sequence already lands cleanly on Beat 1 of the next major phrase!';
      list.innerHTML = `<div class="ext-card"><strong>Ready to Loop</strong><p>Slot 4 resolves to Neutral Open L-to-R right on Count 8 of the 4th eight—launch straight back into Slot 1 on Major 1.</p></div>`;
      return;
    }

    kicker.textContent = `FINISH THE 32-BEAT PHRASE (+${rem} BEATS NEEDED)`;
    sub.textContent =
      total === 24
        ? 'Your 24-beat combo already hits Beat 1 of the 4th eight. Add one 8-beat phrase below to close out 32:'
        : 'Pick any musical WCS extension below to land squarely on Beat 1 of the next major phrase:';

    const exts = deck.phraseExtensions?.[String(rem)] || deck.phraseExtensions?.['6'] || [];
    list.innerHTML = exts
      .map((x) => `<div class="ext-card"><strong>${esc(x.name)}</strong><p>${esc(x.detail)}</p></div>`)
      .join('');
  }

  /* ------------------------------------------------------------------------
     STUDIO DRAWER RENDERERS
     ------------------------------------------------------------------------ */
  function renderLookupPane() {
    const is2d6 = state.mode === 'mozart2d6';
    document.getElementById('bellCurveSection').hidden = !is2d6;
    if (is2d6) {
      const curve = deck.bellCurve2d6 || {};
      document.getElementById('bellBars').innerHTML = Object.entries(curve)
        .map(([num, info]) => {
          const h = Math.max(18, Math.round((info.ways / 6) * 100));
          return `
            <div class="bell-col" title="Roll ${num}: ${info.pct}% (${info.tier})">
              <div class="bell-bar tier-${info.tier}" style="height:${h}%"></div>
              <span class="bell-num">${num}</span>
            </div>`;
        })
        .join('');
    }

    document.querySelectorAll('#lookupSlotTabs [data-lslot]').forEach((b) => {
      b.classList.toggle('active', b.dataset.lslot === activeLookupSlot);
    });
    document.getElementById('lookupHeading').textContent = modeShortLabel(state.mode);

    const moves = deck[state.mode]?.[activeLookupSlot] || [];
    document.getElementById('lookupList').innerHTML = moves
      .map(
        (m) => `
        <button type="button" class="lookup-row" data-load-slot="${activeLookupSlot}" data-load-roll="${m.roll}">
          <span class="lookup-roll-badge">${m.roll}</span>
          <div style="flex:1;min-width:0;">
            <strong>${esc(m.name)}</strong>
            <small>${m.beats} counts &middot; Cue: ${esc(m.cueWord)}${m.tier ? ' &middot; ' + esc(m.tier) : ''}</small>
          </div>
        </button>`
      )
      .join('');
  }

  function renderTriplesPane() {
    document.getElementById('triplesList').innerHTML = (deck.tripleFamilies || [])
      .map((fam) => {
        const items = (fam.variations || [])
          .map(
            (v) => `
            <button type="button" class="triple-item-btn" data-pick-tf="${fam.id}" data-pick-roll="${v.roll}">
              <span class="lookup-roll-badge">${v.roll}</span>
              <div style="flex:1;min-width:0;">
                <strong>${esc(v.name)}${v.isBasic ? ' (Basic)' : ''}</strong>
                <small>${esc(v.mechanicCue)}</small>
              </div>
            </button>`
          )
          .join('');
        return `
          <div class="triple-fam-group">
            <div class="triple-fam-head">${esc(fam.name)} &mdash; ${esc(fam.tagline)}</div>
            ${items}
          </div>`;
      })
      .join('');

    document.querySelectorAll('#twistCategoryFilters [data-twcat]').forEach((b) => {
      b.classList.toggle('active', b.dataset.twcat === state.twistFilter);
    });
  }

  function renderSavedPane() {
    const listEl = document.getElementById('savedCombosList');
    if (!savedCombos.length) {
      listEl.innerHTML = `<div class="drawer-hint">No saved combos yet. Roll a sequence you love and click Save on the Action Dock.</div>`;
    } else {
      listEl.innerHTML = savedCombos
        .map(
          (item) => `
          <div class="saved-row">
            <button type="button" style="flex:1;text-align:left;min-width:0;" data-load-saved="${item.id}">
              <strong>${item.mode === 'mozart2d6' ? '2-Dice' : '1-Die'} &middot; ${item.totalBeats} beats</strong>
              <small>${item.moves.map(esc).join(' → ')}</small>
            </button>
            <button type="button" class="mc-icon-btn" data-del-saved="${item.id}" aria-label="Delete saved combo">
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            </button>
          </div>`
        )
        .join('');
    }
    document.getElementById('customDeckStatus').textContent = isCustomDeck ? 'Customized' : 'Studio Default';
  }

  /* ------------------------------------------------------------------------
     CUSTOM DECK EDITOR
     ------------------------------------------------------------------------ */
  function populateEditorRolls() {
    const m = document.getElementById('editModeSelect').value;
    const s = document.getElementById('editSlotSelect').value;
    const sel = document.getElementById('editRollSelect');
    const list = deck[m]?.[s] || [];
    sel.innerHTML = list.map((mv) => `<option value="${mv.roll}">Roll ${mv.roll}: ${esc(mv.name)}</option>`).join('');
    loadEditorFields();
  }

  function loadEditorFields() {
    const m = document.getElementById('editModeSelect').value;
    const s = document.getElementById('editSlotSelect').value;
    const r = Number(document.getElementById('editRollSelect').value);
    const mv = getMove(s, r, m);
    if (!mv) return;
    document.getElementById('editMoveName').value = mv.name || '';
    document.getElementById('editMoveBeats').value = String(mv.beats || 6);
    document.getElementById('editCueWord').value = mv.cueWord || '';
    document.getElementById('editTripleFamily').value = mv.tripleFamily || 'swinging';
    document.getElementById('editLeadCue').value = mv.leadCue || '';
    document.getElementById('editFollowCue').value = mv.followCue || '';
  }

  /* ------------------------------------------------------------------------
     BRANDED 1080x1350 PNG COMBO CARD EXPORT
     ------------------------------------------------------------------------ */
  function wrapCanvas(ctx, text, maxW, maxLines) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
        if (lines.length >= maxLines) break;
      } else {
        cur = test;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    return lines;
  }

  function exportComboCardPng() {
    const isLight = state.theme === 'light';
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = isLight ? '#f5f0e6' : '#0b0c10';
    ctx.fillRect(0, 0, 1080, 1350);

    const gold = isLight ? '#9a6f28' : '#e2c078';
    const ink = isLight ? '#19181d' : '#f6f2ea';
    const inkSub = isLight ? 'rgba(25,24,29,0.74)' : 'rgba(236,229,217,0.78)';
    const tileBg = isLight ? 'rgba(255,253,248,0.95)' : 'rgba(20,24,34,0.92)';
    const hairline = isLight ? 'rgba(25,24,29,0.14)' : 'rgba(255,244,224,0.16)';
    const slotHex = { setup: '#d48255', redirect: '#6c9ad4', accent: '#e06d80', reset: '#46a88c' };

    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, 992, 1262);
    ctx.globalAlpha = 0.42;
    ctx.strokeRect(56, 56, 968, 1238);
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.fillStyle = gold;
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('FLEUR DE DANCE  ·  SLOT & ROLL (WCS)', 540, 118);

    ctx.fillStyle = ink;
    ctx.font = '600 48px Cinzel, Georgia, serif';
    ctx.fillText('4-Slot Modular Sequence', 540, 184);

    const beats = deck.slots.map((s) => getMove(s.id, state.rolls[s.id].total).beats);
    const total = beats.reduce((a, b) => a + b, 0);
    ctx.fillStyle = inkSub;
    ctx.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${modeShortLabel(state.mode)}  ·  ${beats.join(' + ')} = ${total} beats`, 540, 232);

    let y = 278;
    const boxH = 200;
    const gap = 20;
    ctx.textAlign = 'left';

    deck.slots.forEach((slot) => {
      const r = state.rolls[slot.id];
      const m = getMove(slot.id, r.total);
      ctx.fillStyle = tileBg;
      ctx.fillRect(88, y, 904, boxH);
      ctx.strokeStyle = hairline;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(88, y, 904, boxH);
      ctx.fillStyle = slotHex[slot.id];
      ctx.fillRect(88, y, 7, boxH);

      ctx.fillStyle = slotHex[slot.id];
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`SLOT ${slot.number} · ${slot.name.toUpperCase()}`, 118, y + 36);

      ctx.textAlign = 'right';
      ctx.fillStyle = gold;
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Roll ${r.total}  ·  ${m.beats} counts  ·  Cue: ${m.cueWord}`, 964, y + 36);

      ctx.textAlign = 'left';
      ctx.fillStyle = ink;
      ctx.font = '600 30px Cinzel, Georgia, serif';
      ctx.fillText(m.name, 118, y + 80);

      const cueTxt = state.role === 'lead' ? m.leadCue : m.followCue;
      ctx.fillStyle = inkSub;
      ctx.font = '400 19px "Plus Jakarta Sans", sans-serif';
      wrapCanvas(ctx, cueTxt, 840, 2).forEach((ln, idx) => {
        ctx.fillText(ln, 118, y + 120 + idx * 28);
      });

      y += boxH + gap;
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = gold;
    ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Open L-to-R Anchor  ·  Slot 4 loops seamlessly to Slot 1  ·  fleurdedance.com', 540, 1258);

    const a = document.createElement('a');
    a.download = `slot-and-roll-wcs-${new Date().toISOString().slice(0, 10)}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    showToast('Branded WCS Combo Card PNG downloaded.');
  }

  /* ------------------------------------------------------------------------
     IFRAME AUTO-RESIZE BRIDGE (Measures Inner #appShell Only)
     ------------------------------------------------------------------------ */
  function postIframeHeight() {
    try {
      if (window.parent === window) return;
      const shell = document.getElementById('appShell');
      if (!shell) return;
      const h = Math.ceil(shell.getBoundingClientRect().height);
      if (h > 300) {
        window.parent.postMessage({ type: 'fddResize', height: h }, '*');
        window.parent.postMessage({ type: 'slotAndRollHeight', height: h }, '*');
      }
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     EVENT BINDINGS
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Welcome Gate
    document.getElementById('welcomeRoleGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-wrole]');
      if (!btn) return;
      welcomeRoleChoice = btn.dataset.wrole;
      renderWelcomeGate();
    });
    document.getElementById('welcomeModeGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-wmode]');
      if (!btn) return;
      welcomeModeChoice = btn.dataset.wmode;
      renderWelcomeGate();
    });
    document.getElementById('welcomeStartSpotlightBtn').addEventListener('click', () => {
      state.role = welcomeRoleChoice;
      state.cueMode = welcomeRoleChoice;
      state.mode = welcomeModeChoice;
      state.lens = 'spotlight';
      state.spotlightStep = 0;
      state.welcomeSeen = true;
      deck.slots.forEach((s) => (state.locked[s.id] = false));
      rollAllSlots({ skipUndo: true });
    });
    document.getElementById('welcomeStartBoardBtn').addEventListener('click', () => {
      state.role = welcomeRoleChoice;
      state.cueMode = welcomeRoleChoice;
      state.mode = welcomeModeChoice;
      state.lens = 'board';
      state.welcomeSeen = true;
      deck.slots.forEach((s) => (state.locked[s.id] = false));
      rollAllSlots({ skipUndo: true });
    });

    function returnToStart() {
      stopRoundTimer();
      unloadYouTube();
      closePopovers();
      closeDrawer();
      welcomeRoleChoice = state.role;
      welcomeModeChoice = state.mode;
      state.welcomeSeen = false;
      saveState();
      renderWelcomeGate();
    }

    document.getElementById('brandHomeBtn').addEventListener('click', returnToStart);
    document.getElementById('backStartBtn').addEventListener('click', returnToStart);

    // Top Rail Popovers & Lens Switcher
    document.getElementById('modePopoverBtn').addEventListener('click', () => openPopover('mode'));
    document.getElementById('musicTimerPopoverBtn').addEventListener('click', () => openPopover('music'));
    document.getElementById('finish32PopoverBtn').addEventListener('click', () => openPopover('finish32'));
    document.getElementById('popoverBackdrop').addEventListener('click', closePopovers);
    document.querySelectorAll('[data-close-popover]').forEach((btn) => {
      btn.addEventListener('click', closePopovers);
    });

    document.getElementById('lensToggleGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lens]');
      if (!btn || btn.dataset.lens === state.lens) return;
      state.lens = btn.dataset.lens;
      saveState();
      renderAll();
    });

    document.getElementById('drawerOpenBtn').addEventListener('click', () => openDrawer(activeDrawerTab));
    document.getElementById('drawerCloseBtn').addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);

    document.querySelectorAll('.drawer-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDrawerTab = btn.dataset.dtab;
        renderDrawerTabs();
        if (activeDrawerTab === 'lookup') renderLookupPane();
        if (activeDrawerTab === 'triples') renderTriplesPane();
        if (activeDrawerTab === 'saved') renderSavedPane();
      });
    });

    // Stage Cue Mode & Modifiers Ribbon
    document.getElementById('cueModeGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cuemode]');
      if (!btn) return;
      state.cueMode = btn.dataset.cuemode;
      if (btn.dataset.cuemode !== 'compact') state.role = btn.dataset.cuemode;
      saveState();
      renderAll();
    });

    document.getElementById('modRerollTripleBtn').addEventListener('click', () => rollTripleFocus());
    document.getElementById('modClearTripleBtn').addEventListener('click', () => {
      state.activeTriple = null;
      saveState();
      renderAll();
    });
    document.getElementById('modNextTwistBtn').addEventListener('click', drawTwistCard);
    document.getElementById('modClearTwistBtn').addEventListener('click', () => {
      state.activeTwist = null;
      saveState();
      renderAll();
    });

    // Spotlight Stepper & Card Actions
    document.getElementById('spotlightStepper').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sstep]');
      if (!btn) return;
      state.spotlightStep = Number(btn.dataset.sstep);
      saveState();
      renderAll();
    });
    document.getElementById('spotlightCardHost').addEventListener('click', (e) => {
      const stepBtn = e.target.closest('[data-sstep]');
      if (stepBtn) {
        state.spotlightStep = Number(stepBtn.dataset.sstep);
        saveState();
        renderAll();
        return;
      }
      const navBtn = e.target.closest('[data-snav]');
      if (navBtn) {
        if (navBtn.dataset.snav === 'next' && state.spotlightStep < 4) state.spotlightStep += 1;
        if (navBtn.dataset.snav === 'prev' && state.spotlightStep > 0) state.spotlightStep -= 1;
        saveState();
        renderAll();
        return;
      }
      const rerollBtn = e.target.closest('[data-sreroll]');
      if (rerollBtn) return rollSingleSlot(rerollBtn.dataset.sreroll);
      const tfBtn = e.target.closest('[data-pin-tf]');
      if (tfBtn) return rollTripleFocus(tfBtn.dataset.pinTf);
      if (e.target.closest('#spotOpenMusicBtn')) {
        openPopover('music');
        toggleYouTubePlayer(true);
        return;
      }
      if (e.target.closest('#spotRollFreshBtn')) {
        deck.slots.forEach((s) => (state.locked[s.id] = false));
        rollAllSlots({ resetStep: true });
      }
    });

    // 4-Slot Board Actions
    document.getElementById('sequenceGrid').addEventListener('click', (e) => {
      const tfBtn = e.target.closest('[data-pin-tf]');
      if (tfBtn) return rollTripleFocus(tfBtn.dataset.pinTf);
      const btn = e.target.closest('[data-board-action]');
      if (!btn) return;
      if (btn.dataset.boardAction === 'reroll') rollSingleSlot(btn.dataset.slot);
      if (btn.dataset.boardAction === 'lock') toggleSlotLock(btn.dataset.slot);
    });

    // Action Dock
    document.getElementById('rollAllBtn').addEventListener('click', () =>
      rollAllSlots({ resetStep: state.lens === 'spotlight' })
    );
    document.getElementById('rollTripleBtn').addEventListener('click', () => rollTripleFocus());
    document.getElementById('drawTwistBtn').addEventListener('click', drawTwistCard);
    document.getElementById('phraseLockBtn').addEventListener('click', () => {
      state.phraseLock = !state.phraseLock;
      saveState();
      renderDock();
      showToast(state.phraseLock ? '24/32 Phrase Lock enabled.' : '24/32 Phrase Lock off.');
    });
    document.getElementById('saveComboBtn').addEventListener('click', () => {
      const summary = deck.slots.map((s) => {
        const r = state.rolls[s.id].total;
        const m = getMove(s.id, r);
        return { roll: r, name: m.name, beats: m.beats };
      });
      savedCombos.unshift({
        id: Date.now(),
        mode: state.mode,
        rolls: summary.map((x) => x.roll),
        moves: summary.map((x) => x.name),
        totalBeats: summary.reduce((a, b) => a + b.beats, 0),
        triple: state.activeTriple ? { ...state.activeTriple } : null,
        twistId: state.activeTwist ? state.activeTwist.id : null
      });
      if (savedCombos.length > 30) savedCombos.pop();
      saveCombos();
      renderSavedPane();
      AUDIO.cardFlip();
      showToast('Sequence saved to Studio → Saved.');
    });
    document.getElementById('projectorBtn').addEventListener('click', () => setProjectorMode(true));
    document.getElementById('soundToggleBtn').addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      AUDIO.setEnabled(state.soundEnabled);
      saveState();
      renderDock();
      showToast(state.soundEnabled ? 'Studio sound enabled.' : 'Studio sound muted.');
    });
    document.getElementById('undoBtn').addEventListener('click', undoLast);
    document.getElementById('exportCardQuickBtn').addEventListener('click', exportComboCardPng);
    document.getElementById('exportCardDrawerBtn').addEventListener('click', exportComboCardPng);

    // Projector Bar
    document.getElementById('projRollBtn').addEventListener('click', () => rollAllSlots());
    document.getElementById('projTripleBtn').addEventListener('click', () => rollTripleFocus());
    document.getElementById('projTwistBtn').addEventListener('click', drawTwistCard);
    document.getElementById('projExitBtn').addEventListener('click', () => setProjectorMode(false));

    // Mode Popover
    document.getElementById('popModeGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mode]');
      if (btn) switchMode(btn.dataset.mode);
    });
    document.getElementById('popRoleGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-role]');
      if (!btn) return;
      state.role = btn.dataset.role;
      state.cueMode = btn.dataset.role;
      saveState();
      renderAll();
    });
    document.getElementById('unlockAllBtn').addEventListener('click', () => {
      deck.slots.forEach((s) => (state.locked[s.id] = false));
      saveState();
      renderAll();
      showToast('All 4 slots unlocked.');
    });
    document.getElementById('startOverBtn').addEventListener('click', () => {
      pushUndo();
      deck.slots.forEach((s) => (state.locked[s.id] = false));
      state.activeTriple = null;
      state.activeTwist = null;
      state.phraseLock = false;
      state.spotlightStep = 0;
      stopRoundTimer();
      unloadYouTube();
      closePopovers();
      rollAllSlots({ skipUndo: true });
      showToast('Board reset — fresh sequence rolled.');
    });

    // Music & Timer Popover
    document.getElementById('toggleYtPlayerBtn').addEventListener('click', () => toggleYouTubePlayer(false));
    document.getElementById('timerStartBtn').addEventListener('click', toggleRoundTimer);
    document.getElementById('timerResetBtn').addEventListener('click', () => {
      stopRoundTimer();
      timerRemaining = timerDefaultSec;
      renderTimerUI();
    });
    document.getElementById('addRoundBtn').addEventListener('click', () => {
      state.roundsDone = (state.roundsDone || 0) + 1;
      saveState();
      renderTimerUI();
    });
    document.getElementById('timerPresets').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sec]');
      if (!btn) return;
      stopRoundTimer();
      timerDefaultSec = Number(btn.dataset.sec);
      timerRemaining = timerDefaultSec;
      document.querySelectorAll('#timerPresets [data-sec]').forEach((b) => b.classList.toggle('active', b === btn));
      renderTimerUI();
    });

    // Studio Drawer: Lookup, Triples, Saved & Editor, Guide
    document.getElementById('lookupSlotTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lslot]');
      if (!btn) return;
      activeLookupSlot = btn.dataset.lslot;
      renderLookupPane();
    });
    document.getElementById('lookupList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-load-slot]');
      if (!btn) return;
      selectManualMove(btn.dataset.loadSlot, Number(btn.dataset.loadRoll));
      closeDrawer();
    });

    document.getElementById('drawerRollTripleBtn').addEventListener('click', () => {
      rollTripleFocus();
      closeDrawer();
    });
    document.getElementById('triplesList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-tf]');
      if (btn) selectTripleVariation(btn.dataset.pickTf, Number(btn.dataset.pickRoll));
    });
    document.getElementById('drawerDrawTwistBtn').addEventListener('click', () => {
      drawTwistCard();
      closeDrawer();
    });
    document.getElementById('twistCategoryFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-twcat]');
      if (!btn) return;
      state.twistFilter = btn.dataset.twcat;
      saveState();
      renderTriplesPane();
      drawTwistCard();
    });

    document.getElementById('savedCombosList').addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-saved]');
      if (del) {
        savedCombos = savedCombos.filter((x) => x.id !== Number(del.dataset.delSaved));
        saveCombos();
        renderSavedPane();
        return;
      }
      const load = e.target.closest('[data-load-saved]');
      if (load) {
        const item = savedCombos.find((x) => x.id === Number(load.dataset.loadSaved));
        if (!item) return;
        pushUndo();
        state.mode = item.mode;
        deck.slots.forEach((s, i) => {
          state.locked[s.id] = false;
          state.rolls[s.id] = { dice: dicePairForTotal(item.mode, item.rolls[i]), total: item.rolls[i] };
        });
        state.activeTriple = item.triple ? { ...item.triple } : null;
        state.activeTwist = item.twistId ? (deck.twistCards || []).find((t) => t.id === item.twistId) || null : null;
        saveState();
        closeDrawer();
        AUDIO.cardFlip();
        renderAll();
        showToast('Loaded saved sequence.');
      }
    });
    document.getElementById('clearSavedBtn').addEventListener('click', () => {
      savedCombos = [];
      saveCombos();
      renderSavedPane();
      showToast('Cleared saved combos.');
    });

    document.getElementById('editModeSelect').addEventListener('change', populateEditorRolls);
    document.getElementById('editSlotSelect').addEventListener('change', populateEditorRolls);
    document.getElementById('editRollSelect').addEventListener('change', loadEditorFields);
    document.getElementById('moveEditorForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const m = document.getElementById('editModeSelect').value;
      const s = document.getElementById('editSlotSelect').value;
      const r = Number(document.getElementById('editRollSelect').value);
      const mv = getMove(s, r, m);
      if (!mv) return;
      mv.name = document.getElementById('editMoveName').value.trim() || mv.name;
      mv.beats = Number(document.getElementById('editMoveBeats').value) || 6;
      mv.cueWord = document.getElementById('editCueWord').value.trim() || mv.cueWord;
      mv.tripleFamily = document.getElementById('editTripleFamily').value;
      mv.leadCue = document.getElementById('editLeadCue').value.trim();
      mv.followCue = document.getElementById('editFollowCue').value.trim();
      isCustomDeck = true;
      safeSet(STORAGE_CUSTOM_KEY, JSON.stringify(deck));
      populateEditorRolls();
      document.getElementById('editRollSelect').value = String(r);
      loadEditorFields();
      renderAll();
      showToast(`Saved edit: ${mv.name}`);
    });
    document.getElementById('exportDeckBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(deck, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'slot-and-roll-wcs-deck.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Exported deck JSON.');
    });
    document.getElementById('importDeckInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const clean = normalizeDeckData(JSON.parse(String(reader.result || '')));
          if (!clean) throw new Error('bad');
          deck = clean;
          isCustomDeck = true;
          safeSet(STORAGE_CUSTOM_KEY, JSON.stringify(deck));
          populateEditorRolls();
          renderAll();
          showToast('Imported custom deck.');
        } catch (_) {
          showToast('Could not read deck JSON file.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
    document.getElementById('resetDeckBtn').addEventListener('click', () => {
      deck = clone(DEFAULT_DATA);
      isCustomDeck = false;
      safeRemove(STORAGE_CUSTOM_KEY);
      populateEditorRolls();
      renderAll();
      showToast('Restored Fleur de Dance studio defaults.');
    });

    document.getElementById('themeToggleGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-choice]');
      if (!btn) return;
      state.theme = btn.dataset.themeChoice === 'light' ? 'light' : 'dark';
      saveState();
      applyTheme();
    });

    // Safe Keyboard Shortcuts (AGENTS.md compliant)
    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        if (projectorMode) return setProjectorMode(false);
        closePopovers();
        closeDrawer();
        return;
      }
      if (!state.welcomeSeen) return;

      if (e.code === 'Space') {
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        rollAllSlots({ resetStep: state.lens === 'spotlight' });
      } else if (e.key === 'f' || e.key === 'F') {
        rollTripleFocus();
      } else if (e.key === 't' || e.key === 'T') {
        drawTwistCard();
      } else if (e.key === 'p' || e.key === 'P') {
        setProjectorMode(!projectorMode);
      } else if (e.key === 'z' || e.key === 'Z') {
        undoLast();
      }
    });
  }

  function renderAll() {
    applyTheme();
    renderWelcomeGate();
    renderTopRail();
    renderStageHeader();
    renderModifiersRibbon();
    document.getElementById('spotlightView').hidden = state.lens !== 'spotlight';
    document.getElementById('boardView').hidden = state.lens !== 'board';
    if (state.lens === 'spotlight') {
      renderSpotlightView();
    } else {
      renderBoardView();
    }
    renderDock();
    renderSavedPane();
    postIframeHeight();
  }

  function init() {
    AUDIO.setEnabled(state.soundEnabled);
    populateEditorRolls();
    bindEvents();
    renderAll();

    if ('ResizeObserver' in window) {
      const shell = document.getElementById('appShell');
      if (shell) new ResizeObserver(postIframeHeight).observe(shell);
    }
    window.addEventListener('resize', postIframeHeight);

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js?v=2.0.0').catch(() => {});
    }
  }

  init();
})();
