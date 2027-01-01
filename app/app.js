/*
 * Slot & Roll — Interactive App Engine
 * Works offline with safe localStorage persistence, 92 BPM YouTube mix integration,
 * 1d6 / 2d6 bell-curve rolling, 24 / 32 Phrase Lock, and Studio Projector Mode.
 */

(function () {
  "use strict";

  const STORAGE_CUSTOM_KEY = "slotAndRoll_customDeck_v1";
  const STORAGE_SAVED_KEY = "slotAndRoll_savedCombos_v1";
  const STORAGE_DARK_KEY = "slotAndRoll_darkMode_v1";
  const STORAGE_VIEW_KEY = "slotAndRoll_view_v1";
  const STORAGE_ROLE_KEY = "slotAndRoll_simpleRole_v1";
  const STORAGE_GUIDE_KEY = "slotAndRoll_studioGuide_v1";

  const STUDIO_GUIDE_COPY = {
    starter1d6: {
      badge: "STUDIO VIEW · FOUNDATIONS (1 DIE)",
      title: "Roll 4 Connected West Coast Swing Basics That Always Loop",
      desc: "Every pattern starts and ends in Open L-to-R Anchor—so Slot 1 (Setup) → Slot 2 (Redirect) → Slot 3 (Accent) → Slot 4 (Reset) flows seamlessly into a repeatable dance loop.",
      objective: "Roll a 4-move combo, dance it cleanly to the 92 BPM mix, then lock 3 favorite slots and re-roll just 1 slot to drill smooth transitions.",
      steps: [
        "Tap <strong>Roll 4-Slot Sequence</strong> and pick <strong>Lead</strong>, <strong>Follow</strong>, or <strong>Both</strong> cues below.",
        "Open <strong>92 BPM Music</strong> and chain all 4 moves back-to-back without stopping.",
        "Turn on <strong>24 / 32 Phrase Lock</strong> or add <strong>+ Triple</strong> / <strong>+ Twist</strong> for an extra studio layer."
      ]
    },
    mozart2d6: {
      badge: "STUDIO VIEW · SOCIAL FLOOR (2 DICE BELL CURVE)",
      title: "Modular WCS Sequences — Mostly Groove, Occasional Fireworks",
      desc: "Rolling 2 dice naturally favors grounded core patterns (6–8) with musical tweaks (4–5, 9–10) and upright, feet-on-floor wildcards (2–3, 11–12)—all locked to an Open L-to-R Anchor.",
      objective: "Chain all 4 slots into one musical social-floor phrase—land cleanly on 24 or 32 beats using Phrase Lock or the Finish 32 extension tips.",
      steps: [
        "Tap <strong>Roll 4-Slot Sequence</strong> and open <strong>92 BPM Music</strong> right on the board.",
        "Tap any slot’s lock icon to keep it steady while re-rolling transitions around it.",
        "For Game Night or classes, draw <strong>+ Twist</strong> and switch to <strong>Projector</strong> mode."
      ]
    }
  };

  const DEFAULT_DATA = window.SLOT_AND_ROLL_DATA;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeStorageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, val) {
    try {
      localStorage.setItem(key, val);
      return true;
    } catch (_) {
      return false;
    }
  }

  function safeStorageRemove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (_) {
      return false;
    }
  }

  function normalizeDeckData(parsed) {
    if (!parsed || typeof parsed !== "object" || !parsed.mozart2d6 || !parsed.starter1d6 || !Array.isArray(parsed.slots)) {
      return null;
    }
    if (!parsed.bellCurve2d6) {
      parsed.bellCurve2d6 = deepClone(DEFAULT_DATA.bellCurve2d6);
    }
    if (!Array.isArray(parsed.tripleFamilies)) {
      parsed.tripleFamilies = deepClone(DEFAULT_DATA.tripleFamilies);
    }
    if (!parsed.phraseExtensions) {
      parsed.phraseExtensions = deepClone(DEFAULT_DATA.phraseExtensions);
    }
    if (!Array.isArray(parsed.twistCards)) {
      parsed.twistCards = [];
    }
    const existingTwistIds = new Set(parsed.twistCards.map((t) => t.id));
    (DEFAULT_DATA.twistCards || []).forEach((dt) => {
      if (!existingTwistIds.has(dt.id)) {
        parsed.twistCards.push(deepClone(dt));
      }
    });
    return parsed;
  }

  function loadDeckData() {
    try {
      const raw = safeStorageGet(STORAGE_CUSTOM_KEY);
      if (raw) {
        const normalized = normalizeDeckData(JSON.parse(raw));
        if (normalized) {
          return { data: normalized, isCustom: true };
        }
      }
    } catch (_) {
      // Ignore storage/parse errors and fall back to studio default
    }
    return { data: deepClone(DEFAULT_DATA), isCustom: false };
  }

  const loaded = loadDeckData();
  let deck = loaded.data;
  let isCustomDeck = loaded.isCustom;

  const urlViewParam = new URLSearchParams(window.location.search).get("view");
  const savedView = safeStorageGet(STORAGE_VIEW_KEY);
  const initialView =
    urlViewParam === "studio" || urlViewParam === "simple"
      ? urlViewParam
      : savedView === "studio"
        ? "studio"
        : "simple";
  const initialMode = initialView === "simple" ? "starter1d6" : "mozart2d6";
  const savedRole = safeStorageGet(STORAGE_ROLE_KEY);
  const hasSavedRole = savedRole === "lead" || savedRole === "follow" || savedRole === "both";

  const state = {
    view: initialView, // "simple" | "studio"
    simpleStep: 0, // 0..3 = Slots 1..4, 4 = Dance All 4 Payoff
    simpleRole: hasSavedRole ? savedRole : "follow", // "lead" | "follow" | "both"
    simpleRoleChosen: hasSavedRole,
    simpleMoreOpen: false,
    simpleMusicOpen: false,
    simpleTripleOpen: false,
    mode: initialMode, // "mozart2d6" | "starter1d6"
    phraseLock: false,
    darkMode: safeStorageGet(STORAGE_DARK_KEY) === "1",
    projectorMode: false,
    studioCueMode: "compact", // "compact" | "lead" | "follow" | "both"
    studioGuideOpen: safeStorageGet(STORAGE_GUIDE_KEY) !== "0",
    studioMusicOpen: false,
    studioKeyOpen: false,
    studioActiveTab: null, // null = collapsed | "lookup" | "triples" | "studio-tools" | "saved-editor" | "guide"
    showPhraseExt: false,
    rolls:
      initialMode === "starter1d6"
        ? {
            setup: { dice: [2], total: 2 },
            redirect: { dice: [1], total: 1 },
            accent: { dice: [2], total: 2 },
            reset: { dice: [1], total: 1 }
          }
        : {
            setup: { dice: [3, 4], total: 7 },
            redirect: { dice: [4, 2], total: 6 },
            accent: { dice: [3, 4], total: 7 },
            reset: { dice: [2, 4], total: 6 }
          },
    locked: {
      setup: false,
      redirect: false,
      accent: false,
      reset: false
    },
    activeTwist: null,
    twistFilter: "all", // "all" | category name
    activeTriple: null, // { familyId, roll }
    tripleFilter: "all", // "all" | "swinging" | "springing" | "driving"
    savedCombos: loadSavedCombos(),
    roundsDone: 0
  };

  function loadSavedCombos() {
    try {
      const raw = safeStorageGet(STORAGE_SAVED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function persistSavedCombos() {
    safeStorageSet(STORAGE_SAVED_KEY, JSON.stringify(state.savedCombos));
  }

  // ---------- Dice Helpers ----------
  function rollD6() {
    return Math.floor(Math.random() * 6) + 1;
  }

  function rollForMode(mode) {
    if (mode === "starter1d6") {
      const d1 = rollD6();
      return { dice: [d1], total: d1 };
    }
    const d1 = rollD6();
    const d2 = rollD6();
    return { dice: [d1, d2], total: d1 + d2 };
  }

  function dicePairForTotal(mode, total) {
    if (mode === "starter1d6") {
      return [total];
    }
    const pairs = [];
    for (let a = 1; a <= 6; a++) {
      const b = total - a;
      if (b >= 1 && b <= 6) pairs.push([a, b]);
    }
    return pairs[Math.floor(Math.random() * pairs.length)] || [3, 4];
  }

  function getMove(slotId, rollTotal, mode = state.mode) {
    const list = deck[mode][slotId] || [];
    return list.find((m) => m.roll === rollTotal) || list[0];
  }

  function renderDieSVG(value) {
    const pipPositions = {
      1: [[18, 18]],
      2: [[10, 10], [26, 26]],
      3: [[10, 10], [18, 18], [26, 26]],
      4: [[10, 10], [26, 10], [10, 26], [26, 26]],
      5: [[10, 10], [26, 10], [18, 18], [10, 26], [26, 26]],
      6: [[10, 9], [26, 9], [10, 18], [26, 18], [10, 27], [26, 27]]
    };
    const pips = (pipPositions[value] || pipPositions[1])
      .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.1" fill="#2A2024"/>`)
      .join("");
    return `<svg class="die-svg" viewBox="0 0 36 36" aria-label="Die showing ${value}">
      <rect x="1.5" y="1.5" width="33" height="33" rx="6.5" fill="#FFFDF8" stroke="#B08A3E" stroke-width="2"/>
      ${pips}
    </svg>`;
  }

  function tierLabel(tier) {
    if (tier === "core") return "Core";
    if (tier === "tweak") return "Tweak";
    return "Wildcard";
  }

  // ---------- Rolling Engine (with Optional 24 / 32 Phrase Lock) ----------
  function getCurrentTotalBeats() {
    return deck.slots.reduce((sum, s) => sum + getMove(s.id, state.rolls[s.id].total).beats, 0);
  }

  function rollAllSlots() {
    const slotIds = deck.slots.map((s) => s.id);
    const unlockedIds = slotIds.filter((id) => !state.locked[id]);
    if (unlockedIds.length === 0) {
      showToast("All 4 slots are locked — unlock a slot to re-roll!");
      return;
    }

    if (!state.phraseLock) {
      unlockedIds.forEach((id) => {
        state.rolls[id] = rollForMode(state.mode);
      });
    } else {
      // 24 / 32 Phrase Lock: accept the first natural 24-beat (3x8) or 32-beat (4x8) roll
      // so the natural Mozart 2d6 bell curve is preserved instead of forcing Slot 1 Wildcards.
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
        // Fallback: roll normally and explain the extension hint
        unlockedIds.forEach((id) => {
          state.rolls[id] = rollForMode(state.mode);
        });
        showToast("Current locks can't sum to 24 or 32 — see phrasing hint!");
      }
    }

    renderAll(unlockedIds);
  }

  function rollSingleSlot(slotId) {
    if (state.locked[slotId]) {
      state.locked[slotId] = false;
    }
    const prevTotal = state.rolls[slotId] ? state.rolls[slotId].total : null;
    let next = rollForMode(state.mode);
    for (let tries = 0; tries < 12 && next.total === prevTotal; tries++) {
      next = rollForMode(state.mode);
    }
    if (next.total === prevTotal) {
      const nextTotal =
        state.mode === "starter1d6"
          ? (prevTotal % 6) + 1
          : prevTotal === 12
            ? 2
            : prevTotal + 1;
      next = { dice: dicePairForTotal(state.mode, nextTotal), total: nextTotal };
    }
    state.rolls[slotId] = next;
    renderAll([slotId]);
  }

  function toggleLock(slotId) {
    state.locked[slotId] = !state.locked[slotId];
    renderAll();
  }

  function selectManualMove(slotId, rollTotal) {
    state.rolls[slotId] = {
      dice: dicePairForTotal(state.mode, rollTotal),
      total: rollTotal
    };
    renderAll([slotId]);
    showToast(`Loaded ${getMove(slotId, rollTotal).name}`);
  }

  function switchMode(newMode) {
    if (state.mode === newMode) return;
    state.mode = newMode;
    deck.slots.forEach((s) => {
      state.locked[s.id] = false;
    });
    rollAllSlots();
    showToast(newMode === "mozart2d6" ? "Switched to Social Floor (2 Dice) Mode" : "Switched to Foundations (1 Die) Mode");
  }

  // ---------- Rendering ----------
  const sequenceGridEl = document.getElementById("sequenceGrid");
  const phrasingReadoutEl = document.getElementById("phrasingReadout");
  const beatEquationEl = document.getElementById("beatEquation");
  const phraseHintEl = document.getElementById("phraseHint");
  const phraseExtPanelEl = document.getElementById("phraseExtPanel");
  const phraseExtKickerEl = document.getElementById("phraseExtKicker");
  const phraseExtSubEl = document.getElementById("phraseExtSub");
  const phraseExtGridEl = document.getElementById("phraseExtGrid");
  const toggleExtBtnEl = document.getElementById("toggleExtBtn");
  const extBtnLabelEl = document.getElementById("extBtnLabel");
  const extArrowEl = document.getElementById("extArrow");
  const studioDrawerSectionEl = document.getElementById("studioDrawerSection");
  const collapseDrawerBtnEl = document.getElementById("collapseDrawerBtn");
  const studioGuideCardEl = document.getElementById("studioGuideCard");
  const studioGuideToggleBtnEl = document.getElementById("studioGuideToggleBtn");
  const studioGuideBadgeEl = document.getElementById("studioGuideBadge");
  const studioGuideTitleEl = document.getElementById("studioGuideTitle");
  const studioGuideDescEl = document.getElementById("studioGuideDesc");
  const studioGuideObjectiveEl = document.getElementById("studioGuideObjective");
  const studioGuideStepsEl = document.getElementById("studioGuideSteps");
  const studioMusicDrawerEl = document.getElementById("studioMusicDrawer");
  const studioMusicToggleBtnEl = document.getElementById("studioMusicToggleBtn");
  const wcsKeyDrawerEl = document.getElementById("wcsKeyDrawer");
  const toggleWcsKeyBtnEl = document.getElementById("toggleWcsKeyBtn");
  const lookupTableEl = document.getElementById("lookupTable");
  const lookupHeadingEl = document.getElementById("lookupHeading");
  const bellCurveBoxEl = document.getElementById("bellCurveBox");
  const bellBarsEl = document.getElementById("bellBars");
  const tierLegendEl = document.getElementById("tierLegend");
  const unlockAllBtn = document.getElementById("unlockAllBtn");
  const projModeBadge = document.getElementById("projModeBadge");

  function getTripleFamilyObj(familyId) {
    return (deck.tripleFamilies || []).find((f) => f.id === familyId) || null;
  }

  function renderAll(animatedSlotIds = []) {
    document.body.classList.toggle("simple-view", state.view === "simple");
    document.getElementById("viewSimpleBtn").classList.toggle("active", state.view === "simple");
    document.getElementById("viewStudioBtn").classList.toggle("active", state.view === "studio");

    document.getElementById("modeStarterBtn").classList.toggle("active", state.mode === "starter1d6");
    document.getElementById("modeMozartBtn").classList.toggle("active", state.mode === "mozart2d6");
    projModeBadge.textContent = state.mode === "mozart2d6" ? "Social Floor (2 Dice)" : "Foundations (1 Die)";

    const anyLocked = Object.values(state.locked).some(Boolean);
    unlockAllBtn.disabled = !anyLocked;

    renderSimpleView(animatedSlotIds);
    renderSequenceCards(animatedSlotIds);
    renderStudioControls();
    renderPhrasing();
    renderBellCurve();
    renderLookupTable();
    renderTriplesTab();
    renderTripleBanner();
    renderSavedCombos();
    updateCustomStatusBadge();
    syncYouTubeEmbeds();
  }

  function renderStudioGuide() {
    if (!studioGuideCardEl) return;
    const copy = STUDIO_GUIDE_COPY[state.mode] || STUDIO_GUIDE_COPY.mozart2d6;
    studioGuideCardEl.classList.toggle("hidden", !state.studioGuideOpen);
    if (studioGuideToggleBtnEl) {
      studioGuideToggleBtnEl.classList.toggle("active", state.studioGuideOpen);
      studioGuideToggleBtnEl.setAttribute("aria-expanded", String(state.studioGuideOpen));
    }
    if (studioGuideBadgeEl) studioGuideBadgeEl.textContent = copy.badge;
    if (studioGuideTitleEl) studioGuideTitleEl.textContent = copy.title;
    if (studioGuideDescEl) studioGuideDescEl.textContent = copy.desc;
    if (studioGuideObjectiveEl) studioGuideObjectiveEl.textContent = copy.objective;
    if (studioGuideStepsEl) {
      studioGuideStepsEl.innerHTML = copy.steps.map((s) => `<li>${s}</li>`).join("");
    }
  }

  function renderStudioControls() {
    renderStudioGuide();
    // Card detail mode pills
    document.querySelectorAll("[data-studio-cue-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.studioCueMode === state.studioCueMode);
    });

    // WCS Key drawer
    wcsKeyDrawerEl.classList.toggle("hidden", !state.studioKeyOpen);
    toggleWcsKeyBtnEl.classList.toggle("active", state.studioKeyOpen);
    toggleWcsKeyBtnEl.setAttribute("aria-expanded", String(state.studioKeyOpen));

    // Direct Studio Music drawer
    studioMusicDrawerEl.classList.toggle("hidden", !state.studioMusicOpen);
    studioMusicToggleBtnEl.classList.toggle("active-mod", state.studioMusicOpen);
    studioMusicToggleBtnEl.innerHTML = state.studioMusicOpen
      ? "&#x266B; Hide Music"
      : "&#x266B; 92 BPM Music";

    // Collapsible Studio Tools & Reference Drawer
    const isOpen = Boolean(state.studioActiveTab);
    studioDrawerSectionEl.classList.toggle("collapsed-drawer", !isOpen);
    collapseDrawerBtnEl.classList.toggle("hidden", !isOpen);
    document.querySelectorAll(".tab-btn").forEach((b) => {
      const active = b.dataset.tab === state.studioActiveTab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", isOpen && p.id === `tab-${state.studioActiveTab}`);
    });
    syncYouTubeEmbeds();
    notifyParentHeight();
  }

  // ---------- Simple Guided View Renderer ----------
  const simpleTopRowEl = document.getElementById("simpleTopRow");
  const simpleStepperEl = document.getElementById("simpleStepper");
  const simpleCurrentRoleLblEl = document.getElementById("simpleCurrentRoleLbl");
  const simpleStageEl = document.getElementById("simpleStage");
  const simpleMoreWrapEl = document.getElementById("simpleMoreWrap");
  const simpleMoreToggleEl = document.getElementById("simpleMoreToggle");
  const simpleMoreArrowEl = document.getElementById("simpleMoreArrow");
  const simpleMoreDrawerEl = document.getElementById("simpleMoreDrawer");
  const simpleTwistCardEl = document.getElementById("simpleTwistCard");
  const simpleTwCategoryEl = document.getElementById("simpleTwCategory");
  const simpleTwTitleEl = document.getElementById("simpleTwTitle");
  const simpleTwPromptEl = document.getElementById("simpleTwPrompt");
  const simpleTripleCardEl = document.getElementById("simpleTripleCard");
  const simpleTfResultEl = document.getElementById("simpleTfResult");
  const simpleTfDieEl = document.getElementById("simpleTfDie");
  const simpleTfPillEl = document.getElementById("simpleTfPill");
  const simpleTfBasicEl = document.getElementById("simpleTfBasic");
  const simpleTfNameEl = document.getElementById("simpleTfName");
  const simpleTfCueEl = document.getElementById("simpleTfCue");
  const simpleTfTipEl = document.getElementById("simpleTfTip");

  const SIMPLE_LABELS = {
    setup: { short: "Start", title: "Start the Dance", explain: "Connect left-to-right hands and feel the lane." },
    redirect: { short: "Turn & Travel", title: "Turn & Travel", explain: "Guide a smooth turn or pass down the lane." },
    accent: { short: "Play & Pause", title: "Musical Moment", explain: "Add a playful pause, rhythm, or change of feel." },
    reset: { short: "Finish", title: "Come Back Home", explain: "Breathe and return to an easy neutral connection." }
  };

  function roleLabel(role) {
    if (role === "lead") return "Leading";
    if (role === "follow") return "Following";
    return "Both Roles";
  }

  function setExperienceView(viewName, silent = false) {
    state.view = viewName;
    safeStorageSet(STORAGE_VIEW_KEY, viewName);
    if (viewName === "simple") {
      state.simpleStep = 0;
      deck.slots.forEach((s) => {
        state.locked[s.id] = false;
      });
      if (state.mode !== "starter1d6") {
        state.mode = "starter1d6";
        deck.slots.forEach((s) => {
          state.rolls[s.id] = rollForMode("starter1d6");
        });
      }
    }
    renderAll();
    if (!silent) {
      showToast(
        viewName === "simple"
          ? "Simple View — one calm step at a time"
          : "Studio View — full teaching, 1-die/2-dice & game-night toolkit"
      );
    }
  }

  function formatSimpleTwistText(text) {
    return String(text || "")
      .replace(/\bSlots 1–2\b/g, "Steps 1–2")
      .replace(/\bSlots 3–4\b/g, "Steps 3–4")
      .replace(/\bSlot 1\b/g, "Step 1")
      .replace(/\bSlot 2\b/g, "Step 2")
      .replace(/\bSlot 3\b/g, "Step 3")
      .replace(/\bSlot 4\b/g, "Step 4")
      .replace(/\b4-slot\b/gi, "4-move")
      .replace(/\bfour slots\b/gi, "four steps");
  }

  function renderSimpleView(animatedSlotIds = []) {
    // Sync role label & collapsible "More practice options" drawer
    simpleCurrentRoleLblEl.textContent = roleLabel(state.simpleRole);
    simpleMoreToggleEl.setAttribute("aria-expanded", String(state.simpleMoreOpen));
    simpleMoreArrowEl.innerHTML = state.simpleMoreOpen ? "&#x25B4;" : "&#x25BE;";
    simpleMoreDrawerEl.classList.toggle("hidden", !state.simpleMoreOpen);

    // Sync music card & button label
    const smCard = document.getElementById("simpleMusicCard");
    const smBtn = document.getElementById("simpleMusicBtn");
    if (smCard) smCard.classList.toggle("hidden", !state.simpleMusicOpen);
    if (smBtn) {
      smBtn.innerHTML = state.simpleMusicOpen
        ? "&#x266B; Hide 92 BPM Music Player"
        : "&#x266B; Open 92 BPM Music Player";
    }

    // STEP 0: Clean Role Start Gate (First-Time Visitor — One Calm Decision!)
    if (!state.simpleRoleChosen) {
      simpleTopRowEl.classList.add("hidden");
      simpleMoreWrapEl.classList.add("hidden");
      simpleTripleCardEl.classList.add("hidden");
      simpleTwistCardEl.classList.add("hidden");
      if (smCard) smCard.classList.add("hidden");

      simpleStageEl.innerHTML = `
        <article class="role-gate-card">
          <div class="role-gate-kicker">GET STARTED &middot; 1 QUICK CHOICE</div>
          <h2 class="role-gate-title">Which role are you dancing today?</h2>
          <p class="role-gate-desc">We&rsquo;ll roll 4 connected moves that flow hand-to-hand, show you only <strong>your</strong> tip one step at a time, and finish by dancing them together to 92 BPM music.</p>
          <div class="role-gate-choices">
            <button type="button" class="role-gate-btn pulse-next" data-simple-role="lead">
              <strong>I&rsquo;m Leading</strong>
              <span>Show only Leader tips</span>
            </button>
            <button type="button" class="role-gate-btn pulse-next" data-simple-role="follow">
              <strong>I&rsquo;m Following</strong>
              <span>Show only Follower tips</span>
            </button>
          </div>
          <button type="button" class="role-gate-both" data-simple-role="both">
            Practicing with a partner on one screen? Show both roles
          </button>
        </article>
      `;
      notifyParentHeight();
      return;
    }

    // Normal Guided Flow (Steps 1..4 + All 4 Music Payoff)
    simpleTopRowEl.classList.remove("hidden");
    simpleMoreWrapEl.classList.remove("hidden");

    // 1. Clean, Never-Cut-Off Stepper Pills (Step 1..Step 4..All 4)
    const stepPills = deck.slots
      .map((slot, idx) => {
        const isActive = state.simpleStep === idx;
        const doneMark = state.simpleStep > idx ? "&#x2713; " : "";
        const info = SIMPLE_LABELS[slot.id] || { short: slot.name };
        return `
          <button type="button" class="step-pill ${isActive ? "active" : ""}"
                  style="--step-color:${slot.color};" data-simple-step="${idx}">
            <span class="step-pill-num">${doneMark}Step ${slot.number}</span>
            <span class="step-pill-name">${escapeHTML(info.short)}</span>
          </button>
        `;
      })
      .join("");

    const all4Active = state.simpleStep === 4;
    simpleStepperEl.innerHTML =
      stepPills +
      `
        <button type="button" class="step-pill ${all4Active ? "active" : ""}"
                style="--step-color:#B08A3E;" data-simple-step="4">
          <span class="step-pill-num">&#x266B; All 4</span>
          <span class="step-pill-name">Dance!</span>
        </button>
      `;

    // 2. Spotlight Stage
    if (state.simpleStep < 4) {
      const idx = state.simpleStep;
      const slot = deck.slots[idx];
      const info = SIMPLE_LABELS[slot.id] || { title: slot.name, explain: slot.shortJob };
      const rollObj = state.rolls[slot.id];
      const mv = getMove(slot.id, rollObj.total);
      const diceHTML = rollObj.dice.map(renderDieSVG).join("");
      const nextLabel =
        idx < 3
          ? `Next: Step ${idx + 2} &rarr;`
          : "Put All 4 Together &rarr;";

      let cueHTML = "";
      if (state.simpleRole === "lead") {
        cueHTML = `<div class="spot-cue-text"><span class="spot-cue-role">Your Tip (Leader)</span>${escapeHTML(mv.leadCue)}</div>`;
      } else if (state.simpleRole === "follow") {
        cueHTML = `<div class="spot-cue-text"><span class="spot-cue-role">Your Tip (Follower)</span>${escapeHTML(mv.followCue)}</div>`;
      } else {
        cueHTML = `
          <div class="spot-cue-text"><span class="spot-cue-role">Leader</span>${escapeHTML(mv.leadCue)}</div>
          <div class="spot-cue-text"><span class="spot-cue-role">Follower</span>${escapeHTML(mv.followCue)}</div>
        `;
      }

      const isRolling = animatedSlotIds.includes(slot.id);
      simpleStageEl.innerHTML = `
        <article class="spotlight-card ${isRolling ? "rolling" : ""}" style="--slot-color:${slot.color}; --slot-bg:${slot.accentBg};">
          <div class="spot-header">
            <div>
              <div class="spot-step-badge">Step ${slot.number} of 4 &middot; ${escapeHTML(info.title)}</div>
              <div class="spot-step-explain">${escapeHTML(info.explain)}</div>
            </div>
            <div class="spot-die-wrap">
              ${diceHTML}
              <button type="button" class="spot-swap-btn" data-simple-reroll="${slot.id}">
                &#x21BB; Swap move
              </button>
            </div>
          </div>

          <div class="spot-title-block">
            <h2 class="spot-move-name">${escapeHTML(mv.name)}</h2>
            <div class="spot-meta-row">
              <span class="spot-feel-pill">Focus Word: ${escapeHTML(mv.cueWord)}</span>
              <span class="spot-beats-note">${mv.beats} counts &middot; Starts &amp; ends holding left-to-right hands</span>
            </div>
          </div>

          <div class="role-section">
            ${cueHTML}
          </div>

          <div class="spot-nav">
            <button type="button" class="btn btn-ghost" data-simple-nav="prev" ${idx === 0 ? "disabled" : ""}>
              &larr; Back
            </button>
            <button type="button" class="btn btn-primary btn-lg pulse-next" data-simple-nav="next">
              ${nextLabel}
            </button>
          </div>
        </article>
      `;
    } else {
      // Step 5: Payoff Screen — "All 4 Together — Play Music & Dance!"
      const tiles = deck.slots
        .map((slot, idx) => {
          const mv = getMove(slot.id, state.rolls[slot.id].total);
          return `
            <button type="button" class="recap-tile" style="--slot-color:${slot.color};" data-simple-step="${idx}" title="Click to review Step ${slot.number}">
              <div class="recap-step-lbl">Step ${slot.number} &middot; ${mv.beats} counts</div>
              <div class="recap-move-name">${escapeHTML(mv.name)}</div>
              <div class="recap-feel">Focus Word: <strong>${escapeHTML(mv.cueWord)}</strong></div>
            </button>
          `;
        })
        .join("");

      const musicActive = state.simpleMusicOpen;

      simpleStageEl.innerHTML = `
        <article class="spotlight-card" style="--slot-color:#B08A3E;">
          <div class="spot-header">
            <div>
              <div class="spot-step-badge">&#x266B; All 4 Together &middot; Time to Dance!</div>
              <div class="spot-step-explain">Start the 92 BPM music below and dance Steps 1 &rarr; 2 &rarr; 3 &rarr; 4 back-to-back. Tap any move to review your tip.</div>
            </div>
          </div>

          <div class="recap-grid">${tiles}</div>

          <div class="recap-payoff-bar">
            <button type="button" class="btn btn-ghost" data-simple-nav="prev">
              &larr; Back to Step 4
            </button>
            <div class="recap-payoff-actions">
              ${
                !musicActive
                  ? `
                    <button type="button" class="btn btn-primary btn-lg pulse-next" data-simple-action="start-music">
                      &#x266B; Play 92 BPM Music &amp; Dance All 4
                    </button>
                    <button type="button" class="btn btn-ghost" data-simple-action="roll-fresh">
                      &#x1F3B2; Roll a New Combo
                    </button>
                  `
                  : `
                    <button type="button" class="btn btn-primary btn-lg pulse-next" data-simple-action="roll-fresh">
                      &#x1F3B2; Done? Roll a New 4-Move Combo
                    </button>
                  `
              }
            </div>
          </div>
        </article>
      `;
    }

    // Sync simple triple family practice card
    simpleTripleCardEl.classList.toggle("hidden", !state.simpleTripleOpen);
    if (state.simpleTripleOpen) {
      const activeFamId = state.activeTriple ? state.activeTriple.familyId : null;
      document.querySelectorAll("[data-simple-tf]").forEach((btn) => {
        const isSel = btn.dataset.simpleTf === activeFamId;
        btn.classList.toggle("active", isSel);
        btn.classList.toggle("pulse-next", !activeFamId);
      });
      if (state.activeTriple) {
        const fam = getTripleFamilyObj(state.activeTriple.familyId);
        const v = fam && (fam.variations.find((x) => x.roll === state.activeTriple.roll) || fam.variations[0]);
        if (fam && v) {
          simpleTfResultEl.style.setProperty("--tf-color", fam.color);
          simpleTfDieEl.innerHTML = `${renderDieSVG(v.roll)}<span class="triple-die-label">Roll #${v.roll}</span>`;
          simpleTfPillEl.style.background = fam.color;
          simpleTfPillEl.textContent = `${fam.name} Triple`;
          simpleTfBasicEl.classList.toggle("hidden", !v.isBasic);
          simpleTfNameEl.textContent = v.name;
          simpleTfCueEl.textContent = v.mechanicCue;
          simpleTfTipEl.textContent = `Focus Word: ${v.cueWord} · ${v.applicationTip}`;
          simpleTfResultEl.classList.remove("hidden");
        }
      } else {
        simpleTfResultEl.classList.add("hidden");
      }
    }

    // Sync simple twist card visibility & content
    simpleTwistCardEl.classList.toggle("hidden", !state.activeTwist);
    if (state.activeTwist) {
      simpleTwCategoryEl.textContent = `Optional Twist · ${state.activeTwist.category}`;
      simpleTwTitleEl.textContent = formatSimpleTwistText(state.activeTwist.title);
      simpleTwPromptEl.textContent = formatSimpleTwistText(state.activeTwist.prompt);
    }

    syncYouTubeEmbeds();
    notifyParentHeight();
  }

  function renderSequenceCards(animatedSlotIds) {
    const mode = state.studioCueMode;
    sequenceGridEl.classList.toggle("compact-cards", mode === "compact");

    sequenceGridEl.innerHTML = deck.slots
      .map((slot) => {
        const rollObj = state.rolls[slot.id];
        const move = getMove(slot.id, rollObj.total);
        const isLocked = state.locked[slot.id];
        const isRolling = animatedSlotIds.includes(slot.id);
        const diceHTML = rollObj.dice.map(renderDieSVG).join("");
        const pctInfo =
          state.mode === "mozart2d6" && deck.bellCurve2d6[String(rollObj.total)]
            ? ` &middot; ${deck.bellCurve2d6[String(rollObj.total)].pct}%`
            : "";

        let cuesInner = "";
        if (mode === "lead") {
          cuesInner = `<div class="cue-line"><strong>Lead:</strong> ${escapeHTML(move.leadCue)}</div>`;
        } else if (mode === "follow") {
          cuesInner = `<div class="cue-line"><strong>Follow:</strong> ${escapeHTML(move.followCue)}</div>`;
        } else if (mode === "both") {
          cuesInner = `
            <div class="cue-line"><strong>Lead:</strong> ${escapeHTML(move.leadCue)}</div>
            <div class="cue-line"><strong>Follow:</strong> ${escapeHTML(move.followCue)}</div>
          `;
        }
        if (move.floorcraft) {
          cuesInner += `<div class="floorcraft-tip"><strong>Floorcraft:</strong> ${escapeHTML(move.floorcraft)}</div>`;
        }
        const cuesBlockHTML = cuesInner ? `<div class="cues-block">${cuesInner}</div>` : "";

        return `
          <article class="slot-card ${isLocked ? "locked" : ""} ${isRolling ? "rolling" : ""}"
                   style="--slot-color:${slot.color}; --slot-bg:${slot.accentBg};"
                   data-slot="${slot.id}">
            <div class="slot-card-top">
              <div>
                <div class="slot-tag">${slot.number}. ${slot.name}</div>
                <div class="slot-job">${slot.shortJob}</div>
              </div>
              <div class="slot-card-controls">
                <button type="button" class="icon-btn ${isLocked ? "active-lock" : ""}"
                        data-action="lock" data-slot="${slot.id}"
                        aria-pressed="${isLocked ? "true" : "false"}"
                        aria-label="${isLocked ? `Unlock ${slot.name}` : `Lock ${slot.name}`}"
                        title="${isLocked ? "Unlock this slot" : "Lock this slot"}">
                  ${isLocked ? "&#x1F512;" : "&#x1F513;"}
                </button>
                <button type="button" class="icon-btn"
                        data-action="reroll" data-slot="${slot.id}"
                        aria-label="Re-roll ${slot.name}"
                        title="Re-roll just ${slot.name}">
                  &#x1F3B2;
                </button>
              </div>
            </div>

            <div class="dice-row">
              <div class="dice-wrap">
                ${diceHTML}
                <span class="roll-total-num">${rollObj.total}</span>
              </div>
              <div class="card-badges">
                <span class="badge badge-tier-${move.tier}">${tierLabel(move.tier)}${pctInfo}</span>
                <span class="badge badge-beats">${move.beats}-ct</span>
              </div>
            </div>

            <h2 class="move-title">${escapeHTML(move.name)}</h2>

            <div class="cue-word-row">
              <span class="cue-word-pill">Cue: ${escapeHTML(move.cueWord)}</span>
              ${(() => {
                const tf = getTripleFamilyObj(move.tripleFamily);
                if (!tf) return "";
                return `<button type="button" class="triple-fam-tag fam-${tf.id}" data-action="triple-fam" data-tf-id="${tf.id}" title="Click to explore ${escapeHTML(tf.name)} Triples (${escapeHTML(tf.tagline)})">&#x25C8; ${escapeHTML(tf.name)}</button>`;
              })()}
            </div>

            ${cuesBlockHTML}
          </article>
        `;
      })
      .join("");
  }

  function renderPhrasing() {
    const beatsList = deck.slots.map((s) => getMove(s.id, state.rolls[s.id].total).beats);
    const total = beatsList.reduce((a, b) => a + b, 0);
    beatEquationEl.innerHTML = `${beatsList.join(" + ")} = <strong>${total} beats</strong>`;

    const mod8 = total % 8;
    const isExact = mod8 === 0;
    const targetPhrase = total <= 32 ? 32 : Math.ceil(total / 8) * 8;
    const gapToTarget = targetPhrase - total;
    phrasingReadoutEl.classList.toggle("exact-phrase", isExact);

    if (total === 32) {
      phraseHintEl.textContent = "Exact 32-beat musical phrase (4 × 8) — lands squarely on Beat 1!";
    } else if (total === 24) {
      phraseHintEl.textContent = "Exact 24-beat mini-phrase (3 × 8) — add +8 beats to fill a full 32-beat phrase";
    } else if (isExact) {
      phraseHintEl.textContent = `Exact ${total}-beat phrase (${total / 8} × 8) — lands squarely on Beat 1!`;
    } else {
      phraseHintEl.textContent = `Rolling counts · Add +${gapToTarget} beats to finish a ${targetPhrase}-beat musical phrase`;
    }

    renderPhraseExtensions(total, targetPhrase, gapToTarget);
  }

  function renderPhraseExtensions(total, targetPhrase, gapToTarget) {
    const extMap = deck.phraseExtensions || DEFAULT_DATA.phraseExtensions || {};
    const isCompletePhrase = gapToTarget === 0;

    toggleExtBtnEl.setAttribute("aria-expanded", String(state.showPhraseExt));
    extArrowEl.innerHTML = state.showPhraseExt ? "&#x25BE;" : "&#x25B8;";
    if (extBtnLabelEl) {
      extBtnLabelEl.textContent = isCompletePhrase
        ? `Exact ${total} ✓`
        : `Finish ${targetPhrase} (+${gapToTarget})`;
    }

    if (!state.showPhraseExt) {
      phraseExtPanelEl.classList.add("hidden");
      return;
    }

    phraseExtPanelEl.classList.remove("hidden");
    phraseExtPanelEl.classList.toggle("exact-32", isCompletePhrase);

    if (isCompletePhrase) {
      phraseExtKickerEl.textContent = `EXACT ${total}-BEAT PHRASE COMPLETE (${total / 8} × 8)`;
      phraseExtSubEl.textContent = "Zero extension needed — this sequence lands squarely on Beat 1 of the next major musical phrase!";
      phraseExtGridEl.innerHTML = `
        <div class="ext-idea-card">
          <div class="ext-idea-title">Hit the Chorus Break</div>
          <div class="ext-idea-detail">Use Slot 4's final anchor on counts ${total - 1}&amp;${total} to breathe and launch right into Beat 1 of the new phrase.</div>
        </div>
        <div class="ext-idea-card">
          <div class="ext-idea-title">Seamless Loop</div>
          <div class="ext-idea-detail">Because Slot 4 resolves to neutral Open L-R, you can immediately roll into a fresh phrase.</div>
        </div>
        <div class="ext-idea-card">
          <div class="ext-idea-title">Musicality Bonus</div>
          <div class="ext-idea-detail">Try pairing this exact ${total}-beat roll with an <strong>Artistic Expression</strong> Twist Card!</div>
        </div>
      `;
      return;
    }

    const ideas = extMap[String(gapToTarget)] || extMap["2"] || [];
    phraseExtKickerEl.textContent = `FINISH THE ${targetPhrase}-BEAT PHRASE (+${gapToTarget} BEATS NEEDED)`;
    phraseExtSubEl.textContent =
      total === 24
        ? "Already hits Beat 1 of the 4th 8-count — pick any +8 beat finisher below to complete the full 32-beat phrase:"
        : `Pick any +${gapToTarget} beat WCS extension below to land cleanly on Beat 1 of the next major phrase:`;

    phraseExtGridEl.innerHTML = ideas
      .map(
        (idea) => `
          <div class="ext-idea-card">
            <div class="ext-idea-title">${escapeHTML(idea.name)}</div>
            <div class="ext-idea-detail">${escapeHTML(idea.detail)}</div>
          </div>
        `
      )
      .join("");
  }

  function renderBellCurve() {
    const isMozart = state.mode === "mozart2d6";
    bellCurveBoxEl.classList.toggle("hidden", !isMozart);
    tierLegendEl.style.display = isMozart ? "flex" : "none";
    lookupHeadingEl.textContent = isMozart
      ? "Social Floor (2 Dice) — Bell-Curve Table"
      : "Foundations (1 Die) — Quick-Play Table";

    if (!isMozart) return;

    const activeTotals = new Set(Object.values(state.rolls).map((r) => r.total));
    const maxWays = 6;
    bellBarsEl.innerHTML = Object.entries(deck.bellCurve2d6)
      .map(([numStr, info]) => {
        const num = Number(numStr);
        const heightPct = Math.round((info.ways / maxWays) * 100);
        const isActive = activeTotals.has(num);
        return `
          <div class="bell-col ${isActive ? "active-roll" : ""}" title="Roll ${num}: ${info.ways}/36 ways (${info.pct}%)">
            <div class="bell-bar tier-${info.tier}" style="height:${Math.max(16, heightPct * 0.52)}px"></div>
            <div class="bell-num">${num}</div>
            <div class="bell-pct">${info.pct}%</div>
          </div>
        `;
      })
      .join("");
  }

  function renderLookupTable() {
    const rollNumbers =
      state.mode === "mozart2d6"
        ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        : [1, 2, 3, 4, 5, 6];

    const thead = `
      <thead>
        <tr>
          <th class="roll-col">Roll</th>
          ${deck.slots
            .map(
              (s) =>
                `<th style="border-top: 3px solid ${s.color}">${s.number}. ${s.name}</th>`
            )
            .join("")}
        </tr>
      </thead>
    `;

    const tbody = rollNumbers
      .map((num) => {
        const sampleMove = getMove("setup", num);
        const rowTier = sampleMove ? sampleMove.tier : "core";
        const cells = deck.slots
          .map((slot) => {
            const move = getMove(slot.id, num);
            const isSelected = state.rolls[slot.id].total === num;
            return `
              <td>
                <button type="button" class="lookup-move-btn ${isSelected ? "selected" : ""}"
                        data-pick-slot="${slot.id}" data-pick-roll="${num}">
                  <span class="lookup-name">${escapeHTML(move.name)}</span>
                  <span class="lookup-meta">${move.beats}-ct &middot; Cue: ${escapeHTML(move.cueWord)}</span>
                </button>
              </td>
            `;
          })
          .join("");
        return `<tr class="row-tier-${rowTier}"><td class="roll-cell">${num}</td>${cells}</tr>`;
      })
      .join("");

    lookupTableEl.innerHTML = thead + `<tbody>${tbody}</tbody>`;
  }

  // ---------- Triple Families Bonus Roller ----------
  const tripleBannerEl = document.getElementById("tripleBanner");
  const tripleBannerInnerEl = document.getElementById("tripleBannerInner");
  const tripleDieBoxEl = document.getElementById("tripleDieBox");
  const tripleFamNameEl = document.getElementById("tripleFamName");
  const tripleFamTaglineEl = document.getElementById("tripleFamTagline");
  const tripleBasicBadgeEl = document.getElementById("tripleBasicBadge");
  const tripleVarTitleEl = document.getElementById("tripleVarTitle");
  const tripleVarCueEl = document.getElementById("tripleVarCue");
  const tripleVarTipEl = document.getElementById("tripleVarTip");
  const triplesGridEl = document.getElementById("triplesGrid");

  function rollTripleFocus() {
    const fams = deck.tripleFamilies || [];
    if (!fams.length) return;
    const pool =
      state.tripleFilter === "all"
        ? fams
        : fams.filter((f) => f.id === state.tripleFilter);
    const chosenFam = pool[Math.floor(Math.random() * pool.length)] || fams[0];
    let roll = rollD6();
    if (
      state.activeTriple &&
      state.activeTriple.familyId === chosenFam.id &&
      state.activeTriple.roll === roll
    ) {
      roll = (roll % 6) + 1;
    }
    state.activeTriple = { familyId: chosenFam.id, roll };
    renderTripleBanner();
    renderTriplesTab();
  }

  function selectTripleVariation(familyId, roll) {
    state.activeTriple = { familyId, roll };
    renderTripleBanner();
    renderTriplesTab();
    const fam = getTripleFamilyObj(familyId);
    const v = fam && fam.variations.find((x) => x.roll === roll);
    if (v) showToast(`Triple Focus: ${fam.name} — ${v.name}`);
  }

  function clearTripleFocus() {
    state.activeTriple = null;
    renderTripleBanner();
    renderTriplesTab();
  }

  function renderTripleBanner() {
    if (!state.activeTriple) {
      tripleBannerEl.classList.add("hidden");
      return;
    }
    const fam = getTripleFamilyObj(state.activeTriple.familyId);
    if (!fam) {
      tripleBannerEl.classList.add("hidden");
      return;
    }
    const v = fam.variations.find((x) => x.roll === state.activeTriple.roll) || fam.variations[0];
    tripleBannerInnerEl.style.setProperty("--tf-color", fam.color);
    tripleDieBoxEl.innerHTML = `${renderDieSVG(v.roll)}<span class="triple-die-label">Roll #${v.roll}</span>`;
    tripleFamNameEl.textContent = `${fam.name} Triple`;
    tripleFamTaglineEl.textContent = fam.tagline;
    tripleBasicBadgeEl.classList.toggle("hidden", !v.isBasic);
    tripleVarTitleEl.textContent = v.name;
    tripleVarCueEl.textContent = v.mechanicCue;
    tripleVarTipEl.textContent = `Cue: ${v.cueWord} · ${v.applicationTip}`;

    document.querySelectorAll("[data-tf-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tfFilter === state.tripleFilter);
    });
    tripleBannerEl.classList.remove("hidden");
  }

  function renderTriplesTab() {
    const fams = deck.tripleFamilies || [];
    triplesGridEl.innerHTML = fams
      .map((fam) => {
        const items = fam.variations
          .map((v) => {
            const isSel =
              state.activeTriple &&
              state.activeTriple.familyId === fam.id &&
              state.activeTriple.roll === v.roll;
            return `
              <button type="button" class="tf-var-btn ${isSel ? "selected" : ""}"
                      data-pick-tf-fam="${fam.id}" data-pick-tf-roll="${v.roll}">
                <span class="tf-var-num">${v.roll}</span>
                <span>
                  <div class="tf-var-name">${escapeHTML(v.name)}${v.isBasic ? " <em>(Basic)</em>" : ""}</div>
                  <div class="tf-var-cue">${escapeHTML(v.mechanicCue)}</div>
                </span>
              </button>
            `;
          })
          .join("");
        return `
          <div class="tf-family-card" style="--tf-color:${fam.color};">
            <div class="tf-family-head">
              <h3>${escapeHTML(fam.name)} Triples</h3>
              <div class="tf-family-tagline">${escapeHTML(fam.tagline)}</div>
              <p class="tf-family-desc">${escapeHTML(fam.description)}</p>
            </div>
            <div class="tf-var-list">${items}</div>
          </div>
        `;
      })
      .join("");
  }

  // ---------- Twist Cards ----------
  const twistBannerEl = document.getElementById("twistBanner");
  const twistCategoryEl = document.getElementById("twistCategory");
  const twistCueWordEl = document.getElementById("twistCueWord");
  const twistTitleEl = document.getElementById("twistTitle");
  const twistPromptEl = document.getElementById("twistPrompt");

  function applyTwistCardToUI(card) {
    state.activeTwist = card;
    if (!card) {
      twistBannerEl.classList.add("hidden");
      simpleTwistCardEl.classList.add("hidden");
      return;
    }
    twistCategoryEl.textContent = card.category;
    twistCueWordEl.textContent = `Cue: ${card.cueWord}`;
    twistTitleEl.textContent = card.title;
    twistPromptEl.textContent = card.prompt;
    document.querySelectorAll("[data-tw-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.twFilter === state.twistFilter);
    });
    twistBannerEl.classList.remove("hidden");
  }

  function drawTwistCard() {
    const allCards = deck.twistCards || [];
    if (!allCards.length) return;
    const totalBeats = getCurrentTotalBeats();
    const isExactPhrase = totalBeats % 8 === 0 || state.phraseLock;
    const inSimple = state.view === "simple" && !state.projectorMode;

    let pool =
      state.twistFilter === "all" || inSimple
        ? allCards
        : allCards.filter((c) => c.category === state.twistFilter);

    pool = pool.filter((c) => {
      if (inSimple && c.studioOnly) return false;
      if (isExactPhrase && c.id === "tw-12") return false;
      return true;
    });

    const cards = pool.length ? pool : allCards;

    let idx = Math.floor(Math.random() * cards.length);
    if (cards.length > 1 && state.activeTwist && cards[idx].id === state.activeTwist.id) {
      idx = (idx + 1) % cards.length;
    }
    applyTwistCardToUI(cards[idx]);
  }

  function clearTwistCard() {
    applyTwistCardToUI(null);
  }

  // ---------- Saved Combos ----------
  const savedCombosListEl = document.getElementById("savedCombosList");

  function saveCurrentCombo() {
    const summary = deck.slots.map((s) => {
      const r = state.rolls[s.id].total;
      const m = getMove(s.id, r);
      return { slotId: s.id, roll: r, name: m.name, beats: m.beats };
    });
    const totalBeats = summary.reduce((a, b) => a + b.beats, 0);
    const entry = {
      id: Date.now(),
      mode: state.mode,
      rolls: summary.map((x) => x.roll),
      moves: summary.map((x) => x.name),
      totalBeats,
      twist: state.activeTwist ? state.activeTwist.title : null,
      twistId: state.activeTwist ? state.activeTwist.id : null,
      triple: state.activeTriple ? { ...state.activeTriple } : null
    };
    state.savedCombos.unshift(entry);
    if (state.savedCombos.length > 30) state.savedCombos.pop();
    persistSavedCombos();
    renderSavedCombos();
    showToast("Saved sequence to Practice Log!");
  }

  function renderSavedCombos() {
    if (!state.savedCombos.length) {
      savedCombosListEl.innerHTML =
        '<div class="empty-state">No saved combos yet. Roll a sequence you love and click <strong>Save Combo</strong>!</div>';
      return;
    }
    savedCombosListEl.innerHTML = state.savedCombos
      .map((item) => {
        const badge = item.mode === "mozart2d6" ? "2-Dice" : "1-Die";
        const tripleFam = item.triple ? getTripleFamilyObj(item.triple.familyId) : null;
        const tripleLabel = tripleFam ? ` &middot; Triple: ${escapeHTML(tripleFam.name)} #${item.triple.roll}` : "";
        return `
          <div class="saved-item">
            <button type="button" class="saved-item-main" data-load-saved="${item.id}">
              <div class="saved-item-title">[${badge}] Roll ${item.rolls.join("–")} &middot; ${item.totalBeats} beats${
                item.twist ? ` &middot; Twist: ${escapeHTML(item.twist)}` : ""
              }${tripleLabel}</div>
              <div class="saved-item-moves">${item.moves.map(escapeHTML).join(" &rarr; ")}</div>
            </button>
            <button type="button" class="icon-btn" data-delete-saved="${item.id}" aria-label="Delete saved combo" title="Delete saved combo">&times;</button>
          </div>
        `;
      })
      .join("");
  }

  function loadSavedComboById(id) {
    const item = state.savedCombos.find((x) => x.id === id);
    if (!item) return;
    state.mode = item.mode;
    deck.slots.forEach((slot, idx) => {
      const r = item.rolls[idx];
      state.locked[slot.id] = false;
      state.rolls[slot.id] = { dice: dicePairForTotal(item.mode, r), total: r };
    });

    const twistCard = item.twistId
      ? (deck.twistCards || []).find((t) => t.id === item.twistId) || null
      : item.twist
        ? (deck.twistCards || []).find((t) => t.title === item.twist) || null
        : null;
    applyTwistCardToUI(twistCard);

    state.activeTriple = item.triple ? { ...item.triple } : null;
    renderAll(deck.slots.map((s) => s.id));
    showToast("Loaded saved sequence onto board!");
  }

  // ---------- FDD Music (92 BPM YouTube DJ Mix Vol. 1) & Timer Chime ----------
  const FDD_MIX_URL = "https://youtu.be/VbMob1-aJgs?si=w_Y5WHy__Lzo73es";
  const FDD_MIX_EMBED_URL = "https://www.youtube.com/embed/VbMob1-aJgs?rel=0";

  function syncYouTubeEmbeds() {
    const canEmbed =
      (window.location.protocol === "http:" || window.location.protocol === "https:") &&
      navigator.onLine !== false;
    const simpleVisible =
      state.view === "simple" &&
      state.simpleRoleChosen &&
      state.simpleMusicOpen &&
      !state.projectorMode;
    const studioVisible =
      state.view === "studio" &&
      state.studioMusicOpen &&
      !state.projectorMode;

    const pairs = [
      ["simpleYtWrap", "simpleYtIframe", "simpleYtFallback", simpleVisible],
      ["ytEmbedWrap", "ytIframe", "studioYtFallback", studioVisible]
    ];

    pairs.forEach(([wrapId, iframeId, fallbackId, isVisible]) => {
      const wrap = document.getElementById(wrapId);
      const iframe = document.getElementById(iframeId);
      const fallback = document.getElementById(fallbackId);
      if (!wrap || !iframe || !fallback) return;

      if (!isVisible) {
        if (iframe.getAttribute("src")) {
          iframe.removeAttribute("src");
        }
        return;
      }

      if (canEmbed) {
        if (iframe.getAttribute("src") !== FDD_MIX_EMBED_URL) {
          iframe.setAttribute("src", FDD_MIX_EMBED_URL);
        }
        wrap.classList.remove("hidden");
        fallback.classList.add("hidden");
      } else {
        if (iframe.getAttribute("src")) {
          iframe.removeAttribute("src");
        }
        wrap.classList.add("hidden");
        fallback.classList.remove("hidden");
      }
    });
  }

  let audioCtx = null;

  function ensureAudio() {
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && (audioCtx.state === "suspended" || audioCtx.state === "interrupted")) {
        return audioCtx.resume().catch(() => {});
      }
    } catch (_) {
      // Ignore audio errors
    }
    return Promise.resolve();
  }

  function playChime() {
    Promise.resolve(ensureAudio()).then(() => {
      if (!audioCtx || audioCtx.state !== "running") return;
      try {
        const now = audioCtx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + i * 0.11);
          gain.gain.setValueAtTime(0.16, now + i * 0.11);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.45);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + i * 0.11);
          osc.stop(now + i * 0.11 + 0.46);
        });
      } catch (_) {
        // Ignore audio scheduling errors
      }
    });
  }

  // ---------- Game Night Round Timer (Wall-Clock Synced) ----------
  let timerDefaultSec = 120;
  let timerRemaining = 120;
  let timerEndAt = null;
  let timerInterval = null;

  const timerDisplayEl = document.getElementById("timerDisplay");
  const timerStartBtn = document.getElementById("timerStartBtn");
  const roundsDoneEl = document.getElementById("roundsDone");

  function renderTimer() {
    const mins = Math.floor(timerRemaining / 60);
    const secs = timerRemaining % 60;
    timerDisplayEl.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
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
    timerStartBtn.innerHTML = "&#x25B6; Start Timer";
  }

  function resetRoundTimerAndCount() {
    stopRoundTimer();
    timerRemaining = timerDefaultSec;
    renderTimer();
    state.roundsDone = 0;
    roundsDoneEl.textContent = "0";
  }

  function tickRoundTimer() {
    if (timerEndAt === null) return;
    const nextSec = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
    if (nextSec !== timerRemaining) {
      timerRemaining = nextSec;
      renderTimer();
    }
    if (timerRemaining <= 0) {
      stopRoundTimer();
      playChime();
      state.roundsDone++;
      roundsDoneEl.textContent = state.roundsDone;
      showToast("Round complete! Rotate partners or roll a new sequence!");
    }
  }

  function toggleRoundTimer() {
    if (timerInterval) {
      stopRoundTimer();
      renderTimer();
      return;
    }
    ensureAudio();
    if (timerRemaining <= 0) timerRemaining = timerDefaultSec;
    timerEndAt = Date.now() + timerRemaining * 1000;
    timerStartBtn.innerHTML = "&#x23F8; Pause";
    timerInterval = setInterval(tickRoundTimer, 250);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && timerInterval) {
      tickRoundTimer();
    }
  });

  // ---------- Custom Deck Editor ----------
  const editModeSelect = document.getElementById("editModeSelect");
  const editSlotSelect = document.getElementById("editSlotSelect");
  const editRollSelect = document.getElementById("editRollSelect");
  const editMoveName = document.getElementById("editMoveName");
  const editMoveBeats = document.getElementById("editMoveBeats");
  const editCueWord = document.getElementById("editCueWord");
  const editTripleFamily = document.getElementById("editTripleFamily");
  const editLeadCue = document.getElementById("editLeadCue");
  const editFollowCue = document.getElementById("editFollowCue");
  const customDeckStatus = document.getElementById("customDeckStatus");

  function updateCustomStatusBadge() {
    customDeckStatus.textContent = isCustomDeck ? "Customized" : "Studio Default";
  }

  function populateEditorRolls() {
    const m = editModeSelect.value;
    const s = editSlotSelect.value;
    const list = deck[m][s] || [];
    editRollSelect.innerHTML = list
      .map((mv) => `<option value="${mv.roll}">Roll ${mv.roll}: ${escapeHTML(mv.name)}</option>`)
      .join("");
    loadEditorMoveFields();
  }

  function loadEditorMoveFields() {
    const m = editModeSelect.value;
    const s = editSlotSelect.value;
    const r = Number(editRollSelect.value);
    const mv = getMove(s, r, m);
    if (!mv) return;
    editMoveName.value = mv.name;
    editMoveBeats.value = String(mv.beats);
    editCueWord.value = mv.cueWord;
    editTripleFamily.value = mv.tripleFamily || "swinging";
    editLeadCue.value = mv.leadCue;
    editFollowCue.value = mv.followCue;
  }

  // ---------- Dark Mode & Studio Projector Mode ----------
  const darkModeIconEl = document.getElementById("darkModeIcon");
  const darkModeLabelEl = document.getElementById("darkModeLabel");

  function setDarkMode(enabled, silent = false) {
    state.darkMode = enabled;
    document.body.classList.toggle("dark-mode", enabled);
    darkModeIconEl.innerHTML = enabled ? "&#x2600;" : "&#x263E;";
    darkModeLabelEl.textContent = enabled ? "Light Mode" : "Dark Mode";
    safeStorageSet(STORAGE_DARK_KEY, enabled ? "1" : "0");
    if (!silent) {
      showToast(enabled ? "Switched to Dark Mode" : "Switched to Warm Parchment Light Mode");
    }
  }

  function setProjectorMode(enabled, syncFullscreen = true) {
    state.projectorMode = enabled;
    document.body.classList.toggle("projector-mode", enabled);
    document.getElementById("projectorBar").setAttribute("aria-hidden", String(!enabled));
    syncYouTubeEmbeds();
    if (syncFullscreen && window.parent !== window) {
      if (enabled && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (!enabled && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
    notifyParentHeight();
  }

  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && state.projectorMode) {
      setProjectorMode(false, false);
    }
  });

  function notifyParentHeight() {
    if (window.parent === window) return;
    const shell = document.getElementById("appShell");
    const shellH = shell ? Math.ceil(shell.getBoundingClientRect().height) + 24 : 680;
    const h = Math.max(shellH, 680);
    window.parent.postMessage({ type: "slotAndRollHeight", height: h }, "*");
  }

  function initIframeAutoResize() {
    if (window.parent === window) return;
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => notifyParentHeight());
      const shell = document.getElementById("appShell");
      if (shell) ro.observe(shell);
    }
    window.addEventListener("load", notifyParentHeight);
    setTimeout(notifyParentHeight, 250);
  }

  // ---------- Toast ----------
  let toastTimeout = null;
  const toastEl = document.getElementById("toast");
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- Event Wiring ----------
  document.getElementById("viewSimpleBtn").addEventListener("click", () => setExperienceView("simple"));
  document.getElementById("viewStudioBtn").addEventListener("click", () => setExperienceView("studio"));
  document.getElementById("simpleToStudioBtn").addEventListener("click", () => setExperienceView("studio"));

  document.getElementById("simpleRollBtn").addEventListener("click", () => {
    state.simpleStep = 0;
    Object.keys(state.locked).forEach((k) => (state.locked[k] = false));
    rollAllSlots();
    showToast("Rolled a fresh 4-move combo — start at Step 1!");
  });

  document.getElementById("simpleSwitchRoleBtn").addEventListener("click", () => {
    state.simpleRoleChosen = false;
    renderSimpleView();
  });

  document.getElementById("simpleStartOverBtn").addEventListener("click", () => {
    state.simpleRoleChosen = false;
    state.simpleStep = 0;
    state.simpleMoreOpen = false;
    state.simpleMusicOpen = false;
    state.simpleTripleOpen = false;
    state.phraseLock = false;
    document.getElementById("phraseLockToggle").checked = false;
    state.twistFilter = "all";
    state.tripleFilter = "all";
    resetRoundTimerAndCount();
    clearTwistCard();
    clearTripleFocus();
    Object.keys(state.locked).forEach((k) => (state.locked[k] = false));
    safeStorageRemove(STORAGE_ROLE_KEY);
    rollAllSlots();
    showToast("Started fresh!");
  });

  simpleMoreToggleEl.addEventListener("click", () => {
    state.simpleMoreOpen = !state.simpleMoreOpen;
    renderSimpleView();
  });

  simpleStepperEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-simple-step]");
    if (!btn) return;
    state.simpleStep = Number(btn.dataset.simpleStep);
    renderSimpleView();
  });

  simpleStageEl.addEventListener("click", (e) => {
    const stepEl = e.target.closest("[data-simple-step]");
    if (stepEl) {
      state.simpleStep = Number(stepEl.dataset.simpleStep);
      renderSimpleView();
      return;
    }
    const roleBtn = e.target.closest("[data-simple-role]");
    if (roleBtn) {
      state.simpleRole = roleBtn.dataset.simpleRole;
      state.simpleRoleChosen = true;
      safeStorageSet(STORAGE_ROLE_KEY, state.simpleRole);
      renderSimpleView();
      return;
    }
    const rerollBtn = e.target.closest("[data-simple-reroll]");
    if (rerollBtn) {
      rollSingleSlot(rerollBtn.dataset.simpleReroll);
      return;
    }
    const navBtn = e.target.closest("[data-simple-nav]");
    if (navBtn) {
      if (navBtn.dataset.simpleNav === "next" && state.simpleStep < 4) {
        state.simpleStep++;
        renderSimpleView();
      } else if (navBtn.dataset.simpleNav === "prev" && state.simpleStep > 0) {
        state.simpleStep--;
        renderSimpleView();
      }
      return;
    }
    const actBtn = e.target.closest("[data-simple-action]");
    if (actBtn) {
      if (actBtn.dataset.simpleAction === "start-music") {
        state.simpleMusicOpen = true;
        renderSimpleView();
        const smCard = document.getElementById("simpleMusicCard");
        if (smCard) smCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else if (actBtn.dataset.simpleAction === "roll-fresh") {
        state.simpleStep = 0;
        Object.keys(state.locked).forEach((k) => (state.locked[k] = false));
        rollAllSlots();
        showToast("Fresh 4-move combo rolled — start at Step 1!");
      }
    }
  });

  const simpleMusicCardEl = document.getElementById("simpleMusicCard");
  const simpleMusicBtnEl = document.getElementById("simpleMusicBtn");

  simpleMusicBtnEl.addEventListener("click", () => {
    state.simpleMusicOpen = !state.simpleMusicOpen;
    renderSimpleView();
    if (state.simpleMusicOpen && simpleMusicCardEl) {
      simpleMusicCardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  document.getElementById("simpleCloseMusicBtn").addEventListener("click", () => {
    state.simpleMusicOpen = false;
    renderSimpleView();
  });

  document.getElementById("simpleTripleBtn").addEventListener("click", () => {
    state.simpleTripleOpen = !state.simpleTripleOpen;
    renderSimpleView();
    if (state.simpleTripleOpen) {
      simpleTripleCardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  document.getElementById("simpleClearTripleBtn").addEventListener("click", () => {
    state.simpleTripleOpen = false;
    state.tripleFilter = "all";
    clearTripleFocus();
    renderSimpleView();
  });

  document.querySelectorAll("[data-simple-tf]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const famId = btn.dataset.simpleTf;
      state.tripleFilter = famId;
      // Start beginners cleanly on Roll #1 (the Basic action) the first time they pick a family!
      const alreadyOnFam = state.activeTriple && state.activeTriple.familyId === famId;
      if (!alreadyOnFam) {
        state.activeTriple = { familyId: famId, roll: 1 };
        renderTripleBanner();
        renderTriplesTab();
        renderSimpleView();
      } else {
        rollTripleFocus();
        renderSimpleView();
      }
    });
  });

  document.getElementById("simpleNextTripleBtn").addEventListener("click", () => {
    rollTripleFocus();
    renderSimpleView();
  });

  document.getElementById("simpleTwistBtn").addEventListener("click", () => {
    drawTwistCard();
    simpleTwistCardEl.classList.remove("hidden");
    renderSimpleView();
  });

  document.getElementById("simpleNextTwistBtn").addEventListener("click", () => {
    drawTwistCard();
    renderSimpleView();
  });

  document.getElementById("simpleClearTwistBtn").addEventListener("click", () => {
    clearTwistCard();
    simpleTwistCardEl.classList.add("hidden");
  });

  document.getElementById("modeStarterBtn").addEventListener("click", () => switchMode("starter1d6"));
  document.getElementById("modeMozartBtn").addEventListener("click", () => switchMode("mozart2d6"));

  document.getElementById("phraseLockToggle").addEventListener("change", (e) => {
    state.phraseLock = e.target.checked;
    showToast(
      state.phraseLock
        ? "24 / 32 Phrase Lock ON — rolls will aim for exact 24-beat (3×8) or 32-beat (4×8) phrases"
        : "Phrase Lock OFF — free-rolling WCS counts"
    );
  });

  document.getElementById("rollAllBtn").addEventListener("click", rollAllSlots);
  document.getElementById("projRollBtn").addEventListener("click", rollAllSlots);

  document.getElementById("rollTripleBtn").addEventListener("click", rollTripleFocus);
  document.getElementById("projTripleBtn").addEventListener("click", rollTripleFocus);
  document.getElementById("rerollTripleBtn").addEventListener("click", rollTripleFocus);
  document.getElementById("triplesTabRollBtn").addEventListener("click", rollTripleFocus);
  document.getElementById("clearTripleBtn").addEventListener("click", clearTripleFocus);

  document.querySelectorAll("[data-tf-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tripleFilter = btn.dataset.tfFilter;
      rollTripleFocus();
    });
  });

  triplesGridEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick-tf-fam]");
    if (!btn) return;
    selectTripleVariation(btn.dataset.pickTfFam, Number(btn.dataset.pickTfRoll));
  });

  document.getElementById("drawTwistBtn").addEventListener("click", drawTwistCard);
  document.getElementById("nextTwistBtn").addEventListener("click", drawTwistCard);
  document.getElementById("projTwistBtn").addEventListener("click", drawTwistCard);
  document.getElementById("clearTwistBtn").addEventListener("click", clearTwistCard);

  document.querySelectorAll("[data-tw-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.twistFilter = btn.dataset.twFilter;
      drawTwistCard();
    });
  });

  toggleExtBtnEl.addEventListener("click", () => {
    state.showPhraseExt = !state.showPhraseExt;
    renderPhrasing();
  });

  document.getElementById("darkModeBtn").addEventListener("click", () => setDarkMode(!state.darkMode));

  document.getElementById("saveComboBtn").addEventListener("click", saveCurrentCombo);
  unlockAllBtn.addEventListener("click", () => {
    Object.keys(state.locked).forEach((k) => (state.locked[k] = false));
    renderAll();
    showToast("All slots unlocked");
  });

  document.getElementById("studioStartOverBtn").addEventListener("click", () => {
    Object.keys(state.locked).forEach((k) => (state.locked[k] = false));
    state.phraseLock = false;
    document.getElementById("phraseLockToggle").checked = false;
    state.twistFilter = "all";
    state.tripleFilter = "all";
    state.studioCueMode = "compact";
    state.studioMusicOpen = false;
    state.studioKeyOpen = false;
    state.studioActiveTab = null;
    state.showPhraseExt = false;
    resetRoundTimerAndCount();
    clearTwistCard();
    clearTripleFocus();
    rollAllSlots();
    showToast("Board reset — fresh sequence rolled!");
  });

  document.querySelectorAll("[data-studio-cue-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.studioCueMode = btn.dataset.studioCueMode;
      renderSequenceCards([]);
      renderStudioControls();
    });
  });

  toggleWcsKeyBtnEl.addEventListener("click", () => {
    state.studioKeyOpen = !state.studioKeyOpen;
    renderStudioControls();
  });

  studioMusicToggleBtnEl.addEventListener("click", () => {
    state.studioMusicOpen = !state.studioMusicOpen;
    renderStudioControls();
    if (state.studioMusicOpen) {
      studioMusicDrawerEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  document.getElementById("studioCloseMusicBtn").addEventListener("click", () => {
    state.studioMusicOpen = false;
    renderStudioControls();
  });

  const tabOpenMusicBtnEl = document.getElementById("tabOpenMusicBtn");
  if (tabOpenMusicBtnEl) {
    tabOpenMusicBtnEl.addEventListener("click", () => {
      state.studioMusicOpen = true;
      renderStudioControls();
      studioMusicDrawerEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  document.getElementById("projectorBtn").addEventListener("click", () => setProjectorMode(true));
  document.getElementById("projExitBtn").addEventListener("click", () => setProjectorMode(false));

  // Delegate clicks on sequence cards
  sequenceGridEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    const slotId = btn.dataset.slot;
    if (action === "lock") toggleLock(slotId);
    if (action === "reroll") rollSingleSlot(slotId);
    if (action === "triple-fam") {
      state.tripleFilter = btn.dataset.tfId;
      rollTripleFocus();
    }
  });

  // Delegate clicks on lookup table
  lookupTableEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick-slot]");
    if (!btn) return;
    selectManualMove(btn.dataset.pickSlot, Number(btn.dataset.pickRoll));
  });

  // Collapsible Studio Reference Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      state.studioActiveTab = state.studioActiveTab === target ? null : target;
      renderStudioControls();
    });
  });

  collapseDrawerBtnEl.addEventListener("click", () => {
    state.studioActiveTab = null;
    renderStudioControls();
  });

  // FDD Music Copy Link
  document.getElementById("copyMixLinkBtn").addEventListener("click", () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(FDD_MIX_URL).then(
        () => showToast("Copied FDD 92 BPM Mix link!"),
        () => showToast("YouTube link: " + FDD_MIX_URL)
      );
    } else {
      showToast("YouTube link: " + FDD_MIX_URL);
    }
  });

  // Timer events
  document.querySelectorAll(".timer-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopRoundTimer();
      timerDefaultSec = Number(btn.dataset.sec);
      timerRemaining = timerDefaultSec;
      document.querySelectorAll(".timer-preset").forEach((b) => b.classList.toggle("active", b === btn));
      renderTimer();
    });
  });
  timerStartBtn.addEventListener("click", toggleRoundTimer);
  document.getElementById("timerResetBtn").addEventListener("click", () => {
    stopRoundTimer();
    timerRemaining = timerDefaultSec;
    renderTimer();
  });
  document.getElementById("addRoundBtn").addEventListener("click", () => {
    state.roundsDone++;
    roundsDoneEl.textContent = state.roundsDone;
  });

  // Saved combos events
  savedCombosListEl.addEventListener("click", (e) => {
    const delBtn = e.target.closest("[data-delete-saved]");
    if (delBtn) {
      const id = Number(delBtn.dataset.deleteSaved);
      state.savedCombos = state.savedCombos.filter((x) => x.id !== id);
      persistSavedCombos();
      renderSavedCombos();
      return;
    }
    const loadEl = e.target.closest("[data-load-saved]");
    if (loadEl) {
      loadSavedComboById(Number(loadEl.dataset.loadSaved));
    }
  });

  document.getElementById("clearSavedBtn").addEventListener("click", () => {
    state.savedCombos = [];
    persistSavedCombos();
    renderSavedCombos();
    showToast("Cleared saved combos");
  });

  // Editor events
  editModeSelect.addEventListener("change", populateEditorRolls);
  editSlotSelect.addEventListener("change", populateEditorRolls);
  editRollSelect.addEventListener("change", loadEditorMoveFields);

  document.getElementById("moveEditorForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const m = editModeSelect.value;
    const s = editSlotSelect.value;
    const r = Number(editRollSelect.value);
    const mv = getMove(s, r, m);
    if (!mv) return;
    mv.name = editMoveName.value.trim() || mv.name;
    mv.beats = Number(editMoveBeats.value) || 6;
    mv.cueWord = editCueWord.value.trim() || mv.cueWord;
    mv.tripleFamily = editTripleFamily.value || mv.tripleFamily;
    mv.leadCue = editLeadCue.value.trim();
    mv.followCue = editFollowCue.value.trim();
    isCustomDeck = true;
    safeStorageSet(STORAGE_CUSTOM_KEY, JSON.stringify(deck));
    populateEditorRolls();
    editRollSelect.value = String(r);
    loadEditorMoveFields();
    renderAll();
    showToast(`Saved edit for Roll ${r}: ${mv.name}`);
  });

  document.getElementById("exportDeckBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(deck, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "slot-and-roll-wcs-deck.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported studio deck JSON");
  });

  document.getElementById("importDeckInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let normalized = null;
      try {
        normalized = normalizeDeckData(JSON.parse(reader.result));
      } catch (_) {
        normalized = null;
      }
      if (!normalized) {
        showToast("Could not read deck JSON file");
        return;
      }
      deck = normalized;
      isCustomDeck = true;
      safeStorageSet(STORAGE_CUSTOM_KEY, JSON.stringify(deck));
      populateEditorRolls();
      renderAll();
      showToast("Imported custom deck!");
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.getElementById("resetDeckBtn").addEventListener("click", () => {
    deck = deepClone(DEFAULT_DATA);
    isCustomDeck = false;
    safeStorageRemove(STORAGE_CUSTOM_KEY);
    populateEditorRolls();
    renderAll();
    showToast("Restored Fleur de Dance studio defaults");
  });

  // Studio Guide toggle & shortcuts
  if (studioGuideToggleBtnEl) {
    studioGuideToggleBtnEl.addEventListener("click", () => {
      state.studioGuideOpen = !state.studioGuideOpen;
      safeStorageSet(STORAGE_GUIDE_KEY, state.studioGuideOpen ? "1" : "0");
      renderStudioControls();
    });
  }
  const studioGuideHideBtnEl = document.getElementById("studioGuideHideBtn");
  if (studioGuideHideBtnEl) {
    studioGuideHideBtnEl.addEventListener("click", () => {
      state.studioGuideOpen = false;
      safeStorageSet(STORAGE_GUIDE_KEY, "0");
      renderStudioControls();
    });
  }
  const studioGuideToPlayTabBtnEl = document.getElementById("studioGuideToPlayTabBtn");
  if (studioGuideToPlayTabBtnEl) {
    studioGuideToPlayTabBtnEl.addEventListener("click", () => {
      state.studioActiveTab = "guide";
      renderStudioControls();
      if (studioDrawerSectionEl) {
        window.scrollTo({
          top: Math.max(0, studioDrawerSectionEl.getBoundingClientRect().top + window.scrollY - 12),
          behavior: "smooth"
        });
      }
    });
  }

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target;
    const tag = (target && target.tagName) || "";
    if (["INPUT", "TEXTAREA", "SELECT"].includes(tag) || (target && target.isContentEditable)) return;

    const inSimple = state.view === "simple" && !state.projectorMode;
    const onRoleGate = inSimple && !state.simpleRoleChosen;

    if (e.key === "Escape" && state.projectorMode) {
      setProjectorMode(false);
      return;
    }

    if (e.key === "d" || e.key === "D") {
      e.preventDefault();
      setDarkMode(!state.darkMode);
      return;
    }

    if (onRoleGate) return;

    if (inSimple) {
      if (e.key === "ArrowRight" && state.simpleStep < 4) {
        e.preventDefault();
        state.simpleStep++;
        renderSimpleView();
        return;
      }
      if (e.key === "ArrowLeft" && state.simpleStep > 0) {
        e.preventDefault();
        state.simpleStep--;
        renderSimpleView();
        return;
      }
    }

    if (e.code === "Space") {
      if (target && target.closest && target.closest("button, a, [role='button'], summary")) return;
      e.preventDefault();
      if (inSimple) {
        state.simpleStep = 0;
      }
      rollAllSlots();
    } else if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      rollTripleFocus();
      if (inSimple) {
        state.simpleTripleOpen = true;
        renderSimpleView();
      }
    } else if (e.key === "t" || e.key === "T") {
      e.preventDefault();
      drawTwistCard();
      if (inSimple) {
        renderSimpleView();
      }
    } else if (e.key === "p" || e.key === "P") {
      if (inSimple) return;
      e.preventDefault();
      setProjectorMode(!state.projectorMode);
    }
  });

  // ---------- Exit Cleanup (Stop All Music, Timers & Audio) ----------
  function stopAllMediaAndTimers() {
    stopRoundTimer();
    state.simpleMusicOpen = false;
    state.studioMusicOpen = false;
    ["simpleYtIframe", "ytIframe"].forEach((id) => {
      const iframe = document.getElementById(id);
      if (iframe && iframe.getAttribute("src")) {
        iframe.removeAttribute("src");
      }
    });
    if (audioCtx) {
      try {
        audioCtx.suspend().catch(() => {});
      } catch (_) {}
    }
  }

  window.addEventListener("pagehide", stopAllMediaAndTimers);
  window.addEventListener("beforeunload", stopAllMediaAndTimers);
  window.addEventListener("message", (e) => {
    if (e.data && e.data.type === "fddStopAudio") {
      stopAllMediaAndTimers();
      renderSimpleView();
      renderStudioControls();
    }
  });

  // ---------- Init ----------
  initIframeAutoResize();
  setDarkMode(state.darkMode, true);
  populateEditorRolls();
  renderTimer();
  renderAll();
})();
