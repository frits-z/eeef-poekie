/* ============================================================================
 *  POEKIE — eeef.nl — Interactive 2D Birthday Card Engine
 *  100% static vanilla JavaScript — no frameworks, no build step.
 * ============================================================================ */

(() => {
  'use strict';

  const CFG = window.POEKIE_CONFIG;
  const STORAGE_KEY = 'eeef_poekie_v2_state';
  const PREVIEW_UNLOCK_KEY = 'eeef_poekie_preview_unlocked';

  // --- URL test helpers (?reset=1, ?debug=1, ?evening=1, ?date=YYYY-MM-DD) ---
  const params = new URLSearchParams(window.location.search);
  if (params.get('reset') === '1') {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(PREVIEW_UNLOCK_KEY);
    } catch (_) {}
    params.delete('reset');
    const cleanUrl = window.location.pathname + (params.toString() ? `?${params.toString()}` : '');
    window.history.replaceState({}, '', cleanUrl);
  }
  const DEBUG_MODE = params.get('debug') === '1';
  const FORCE_EVENING = params.get('evening') === '1';
  const CHEAT_MODE = params.get('cheat') === '1';
  const DATE_OVERRIDE = params.get('date'); // bijv. 2026-12-24, 2026-12-25, 2026-12-26

  // --- DOM references ---
  const $ = (id) => document.getElementById(id);
  const appEl = $('app');
  const playfieldEl = $('playfield');
  const roomBgEl = $('room-bg');
  const gardenStarsEl = $('garden-stars');
  const stoveGlowEl = $('stove-glow');
  const treeSparklesEl = $('tree-sparkles');
  const treeBaubleEl = $('tree-bauble');
  const fridgeFlashEl = $('fridge-flash');
  const bowlKibbleEl = $('bowl-kibble');
  const railTrackEl = $('rail-track');
  const hotspotsLayer = $('hotspots-layer');
  const itemsLayer = $('items-layer');
  const particlesLayer = $('particles-layer');

  const poekieActor = $('poekie-actor');
  const poekieSprite = $('poekie-sprite');
  const poekieSpeech = $('poekie-speech');
  const zoneHead = $('zone-head');
  const zoneBelly = $('zone-belly');

  const meterCardEl = $('meter-card');
  const meterKeyRowEl = $('meter-key-row');
  const meterHeartsRowEl = $('meter-hearts-row');
  const meterTitleEl = $('meter-title');
  const meterPercentEl = $('meter-percent');
  const meterHeartsEl = $('meter-hearts');
  const meterKeyGoalEl = $('meter-key-goal');
  const meterKeyActionEl = $('meter-key-action');
  const btnTreasure = $('btn-treasure');
  const treasureCountEl = $('treasure-count');
  const btnTheme = $('btn-theme');
  const themeIconEl = $('theme-icon');
  const btnSound = $('btn-sound');
  const soundIconEl = $('sound-icon');

  const actPet = $('act-pet');
  const actTreat = $('act-treat');
  const actPlay = $('act-play');
  const treatCooldownEl = $('treat-cooldown');
  const playIconEl = $('play-icon');
  const playLabelEl = $('play-label');

  const welcomeOverlay = $('welcome-overlay');
  const btnEnter = $('btn-enter');
  const maintenanceGate = $('maintenance-gate');
  const maintTitleEl = $('maint-title');
  const maintSubtitleEl = $('maint-subtitle');
  const maintForm = $('maint-form');
  const maintPasswordInput = $('maint-password');
  const maintErrorEl = $('maint-error');
  const giftModal = $('gift-modal');
  const giftHeroEl = giftModal.querySelector('.gift-hero');
  const giftHeroImgEl = giftModal.querySelector('.gift-hero-img');
  const giftMusicBtn = $('gift-music-btn');
  const giftMusicActionEl = $('gift-music-action');
  const treasureModal = $('treasure-modal');
  const treasureGridEl = $('treasure-grid');
  const treasureDetailEl = $('treasure-detail');
  const treasureProgressFillEl = $('treasure-progress-fill');
  const treasureModalCountEl = $('treasure-modal-count');
  const btnResetGame = $('btn-reset-game');
  const resetConfirmBox = $('reset-confirm-box');
  const btnResetNo = $('btn-reset-no');
  const btnResetYes = $('btn-reset-yes');
  const treasureToast = $('treasure-toast');
  const toastIconEl = $('toast-icon');
  const toastTitleEl = $('toast-title');
  const toastSubEl = $('toast-sub');

  const mgHud = $('minigame-hud');
  const mgTimerEl = $('mg-timer');
  const mgModeIconEl = $('mg-mode-icon');
  const mgScoreEl = $('mg-score');
  const mgRecordLabelEl = $('mg-record-label');
  const mgStopBtn = $('mg-stop');
  const mgResultOverlay = $('minigame-result');
  const mgResultBadge = $('mg-result-badge');
  const mgResultTitle = $('mg-result-title');
  const mgResultScore = $('mg-result-score');
  const mgResultSub = $('mg-result-sub');
  const mgRetryBtn = $('mg-retry');
  const mgCloseBtn = $('mg-close');

  // Efteling crossover & Keuken-kast sleutel DOM elements
  const treeStarBtn = $('tree-star-btn');
  const gardenMushroomBtn = $('garden-mushroom');
  const kitchenCabinetEl = $('kitchen-cabinet');
  const cabinetTapBtn = $('cabinet-tap-btn');
  const cabinetLetterBtn = $('cabinet-letter-btn');
  const foundKeyBtn = $('found-key-btn');
  const twinkelLayer = $('twinkel-layer');
  const twinkelOrbs = Array.from(document.querySelectorAll('.twinkel-orb'));
  const twinkelHud = $('twinkel-hud');
  const twRoundEl = $('tw-round');
  const twStatusEl = $('tw-status');
  const twBestEl = $('tw-best');
  const twStopBtn = $('tw-stop');

  const confettiCanvas = $('confetti-canvas');
  const roomTabs = Array.from(document.querySelectorAll('.room-tab'));

  if (DEBUG_MODE) appEl.classList.add('is-debug');

  // --- Sprite paths ---
  const SPRITES = {
    sit: 'assets/img/poekie-zit.png',
    purr: 'assets/img/poekie-spin.png',
    walk: 'assets/img/poekie-loop.png',
    eat: 'assets/img/poekie-eet.png',
    envelope: 'assets/img/poekie-envelop.png',
    sleep: 'assets/img/poekie-slaap.png',
    bellyup: 'assets/img/poekie-rug.png',
    paw: 'assets/img/poekie-poot.png',
  };

  // --- Persistent state ---
  function defaultState() {
    return {
      meter: 0,
      giftUnlocked: false,
      keyFound: false,
      cabinetOpened: false,
      giftOpened: false,
      personalBest: 0,
      droomvluchtBest: 0,
      twinkelBest: 0,
      treasures: [],
      muted: false,
      themeOverride: 'auto', // 'auto' | 'day' | 'evening'
      stats: {
        treatsGiven: 0,
        roomsVisited: ['woonkamer'],
        easterEggsClicked: [],
        bellyTraps: 0,
        stoveNaps: 0,
        petOnlyProgress: 0,
      },
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return {
        ...base,
        ...parsed,
        stats: { ...base.stats, ...(parsed.stats || {}) },
        treasures: Array.isArray(parsed.treasures) ? parsed.treasures : [],
      };
    } catch (_) {
      return base;
    }
  }

  let state = loadState();
  function saveState() {
    if (CHEAT_MODE) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  // --- Runtime state ---
  let started = false;
  let currentRoom = 'woonkamer';
  let activeTool = 'pet';
  let treatCooldownUntil = 0;
  let bowlCooldownUntil = 0;
  let bowlIsFilled = false;
  let yarnCooldownUntil = 0;
  let speechTimer = null;
  let lastSpeechAt = 0;
  let speechVisibleUntil = 0;
  let lastPetSpeechAt = 0;
  let toastTimer = null;
  let sleepParticleTimer = null;
  let envelopeDelivered = false;
  let pendingEnvelopeReveal = false;
  let pendingTwinkelTreat = false;
  let gardenFlowerClicks = 0;
  let treeClicks = 0;

  // Poekie actor state
  const poekie = {
    x: CFG.rooms.woonkamer.startPos.x,
    y: CFG.rooms.woonkamer.startPos.y,
    targetX: CFG.rooms.woonkamer.startPos.x,
    targetY: CFG.rooms.woonkamer.startPos.y,
    facingLeft: false,
    speed: 24, // % of screen width per second
    pose: 'sit',
    moving: false,
    onArrive: null,
    nextAiAt: performance.now() + 4200,
    busyUntil: 0,
  };

  // Petting & belly scratch / trap tracking
  const petInput = {
    active: false,
    pointerId: null,
    zone: null,
    downX: 0,
    downY: 0,
    downTime: 0,
    totalDist: 0,
    lastX: 0,
    lastY: 0,
    lastMoveTime: 0,
    headTravel: 0,
    bellyTravel: 0,
    bellyRubMs: 0,
    stopPurrTimer: null,
    bellyCooldownUntil: 0,
    hintShown: false,
    lastPetMeowAt: 0,
  };

  // Minigame runtime state
  const minigame = {
    active: false,
    droomvlucht: false,
    score: 0,
    timeLeft: CFG.minigame.durationSeconds,
    intervalId: null,
    spawnTimerId: null,
    activeTargets: new Set(),
    lastResultKind: 'tuin', // 'tuin' | 'twinkel'
  };

  // Kerstboom-Toverij (Simon Says) runtime state
  const twinkel = {
    active: false,
    watching: false,
    round: 1,
    sequence: [],
    stepIndex: 0,
    timers: [],
  };

  // Interactieve wolbal (binnen-speelmodus: gooien, swipen & overtikken met Poekie!)
  const yarn = {
    active: false,
    el: null,
    x: 50,
    y: 76,
    vx: 0,
    vy: 0,
    rot: 0,
    dragging: false,
    pointerId: null,
    history: [],
    catches: 0,
    lastInteractAt: 0,
    chaseCooldownUntil: 0,
    meterCooldownUntil: 0,
  };

  // ============================================================================
  // AUDIO ENGINE (MP3 files + Web Audio cozy chimes & smooth purr fade)
  // ============================================================================
  const AudioEngine = (() => {
    let ctx = null;
    let unlocked = false;
    const files = {};
    let purrFadeRaf = null;
    let purrTargetVol = 0;
    let lastMeowAt = 0;

    const AUDIO_MAP = {
      purr: { src: 'assets/audio/purr.mp3', loop: true, baseVol: 0.72 },
      meow: { src: 'assets/audio/meow.mp3?v=2', loop: false, baseVol: 0.78 },
      meowChirp: { src: 'assets/audio/meow-chirp.mp3?v=2', loop: false, baseVol: 0.76 },
      meowShort: { src: 'assets/audio/meow-short.mp3?v=2', loop: false, baseVol: 0.75 },
      meowLong: { src: 'assets/audio/meow-long.mp3?v=2', loop: false, baseVol: 0.78 },
      meowHappy: { src: 'assets/audio/meow-happy.mp3?v=2', loop: false, baseVol: 0.78 },
      meowDouble: { src: 'assets/audio/meow-double.mp3?v=2', loop: false, baseVol: 0.78 },
      meowDouble2: { src: 'assets/audio/meow-double2.mp3?v=2', loop: false, baseVol: 0.78 },
      hiss: { src: 'assets/audio/mrr-hiss.mp3', loop: false, baseVol: 0.78 },
      crunch: { src: 'assets/audio/crunch.mp3', loop: false, baseVol: 0.75 },
      tada: { src: 'assets/audio/tada.mp3', loop: false, baseVol: 0.8 },
    };

    function initCtx() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    }

    function unlock() {
      initCtx();
      if (unlocked) return;
      unlocked = true;

      for (const [key, info] of Object.entries(AUDIO_MAP)) {
        const el = new Audio(info.src);
        el.preload = 'auto';
        el.loop = info.loop;
        el.volume = info.loop ? 0 : info.baseVol;
        el.playsInline = true;
        files[key] = el;
      }

      // Prime audio on iOS Safari within user gesture
      try {
        const silent = ctx && ctx.createBuffer(1, 1, 22050);
        if (silent) {
          const src = ctx.createBufferSource();
          src.buffer = silent;
          src.connect(ctx.destination);
          src.start(0);
        }
      } catch (_) {}
    }

    function playClip(key, opts = {}) {
      if (state.muted || !unlocked) return;
      const info = AUDIO_MAP[key];
      const el = files[key];
      if (!info || !el) return;
      try {
        el.pause();
        el.currentTime = 0;
        el.volume = info.baseVol * (opts.volScale || 1);
        el.playbackRate = opts.rate || 1;
        const p = el.play();
        if (p && p.catch) p.catch(() => {});
      } catch (_) {}
    }

    function playMeow(mood = 'any', opts = {}) {
      const now = performance.now();
      const cooldown = (CFG.audio && CFG.audio.meowCooldownMs) || 4200;
      const minGap = opts.force ? 1600 : cooldown;
      if (now - lastMeowAt < minGap) return;
      lastMeowAt = now;

      const pools = {
        any: ['meow', 'meowChirp', 'meowShort', 'meowLong', 'meowHappy', 'meowDouble', 'meowDouble2'],
        chirp: ['meowChirp', 'meowShort', 'meowHappy'],
        short: ['meowShort', 'meowChirp', 'meow'],
        long: ['meowLong', 'meowDouble', 'meowDouble2'],
        happy: ['meowHappy', 'meowDouble', 'meowDouble2', 'meow'],
        greet: ['meowDouble', 'meowLong', 'meowDouble2', 'meowHappy'],
      };
      const list = pools[mood] || pools.any;
      const key = list[Math.floor(Math.random() * list.length)];
      // Subtiele toonhoogte-variatie zodat elke miauw natuurlijk en uniek klinkt
      const rate = 0.95 + Math.random() * 0.1;
      playClip(key, { rate, volScale: opts.volScale || 1 });
    }

    function setPurr(active, volScale = 1) {
      const el = files.purr;
      if (!el || !unlocked) return;
      purrTargetVol = active && !state.muted ? AUDIO_MAP.purr.baseVol * volScale : 0;

      if (purrTargetVol > 0 && el.paused) {
        el.volume = 0.02;
        const p = el.play();
        if (p && p.catch) p.catch(() => {});
      }

      if (purrFadeRaf) cancelAnimationFrame(purrFadeRaf);
      const step = () => {
        const diff = purrTargetVol - el.volume;
        if (Math.abs(diff) < 0.025) {
          el.volume = purrTargetVol;
          if (purrTargetVol === 0 && !el.paused) el.pause();
          purrFadeRaf = null;
          return;
        }
        el.volume = Math.max(0, Math.min(1, el.volume + diff * 0.16));
        purrFadeRaf = requestAnimationFrame(step);
      };
      purrFadeRaf = requestAnimationFrame(step);
    }

    function stopAll() {
      setPurr(false);
      Object.values(files).forEach((el) => {
        try { el.pause(); el.currentTime = 0; } catch (_) {}
      });
    }

    // Subtle procedural Web Audio sound effects for UI & Easter Eggs
    function playTone(freq, dur, type = 'sine', vol = 0.12, delay = 0, slideTo = null) {
      if (state.muted) return;
      initCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    function playNoiseBurst(dur, filterFreq, vol = 0.1, delay = 0) {
      if (state.muted) return;
      initCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const len = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    }

    function playSfx(name) {
      if (state.muted) return;
      switch (name) {
        case 'tap':
          playTone(520, 0.07, 'sine', 0.07, 0, 620);
          break;
        case 'heart':
          playTone(680, 0.14, 'triangle', 0.08, 0, 880);
          break;
        case 'twinkle':
          [880, 1174, 1397, 1760, 1397].forEach((f, i) => playTone(f, 0.28, 'sine', 0.08, i * 0.07));
          break;
        case 'fire':
          playNoiseBurst(0.28, 320, 0.14, 0);
          playNoiseBurst(0.18, 900, 0.08, 0.09);
          break;
        case 'rail':
          [0, 0.14, 0.28, 0.42].forEach((d, i) => playTone(320 + i * 45, 0.08, 'triangle', 0.08, d, 260));
          break;
        case 'fridge':
          playTone(210, 0.12, 'triangle', 0.12, 0, 135);
          playNoiseBurst(0.11, 1400, 0.09, 0.06);
          break;
        case 'rustle':
          playNoiseBurst(0.22, 2400, 0.11, 0);
          playNoiseBurst(0.18, 3200, 0.08, 0.11);
          break;
        case 'catch':
          playTone(587, 0.11, 'sine', 0.12, 0, 880);
          playTone(880, 0.16, 'triangle', 0.1, 0.06, 1174);
          break;
        case 'treasure':
          [523, 659, 784, 1046].forEach((f, i) => playTone(f, 0.34, 'triangle', 0.11, i * 0.08));
          break;
        case 'locked':
          playTone(240, 0.1, 'sine', 0.09, 0, 185);
          break;
        case 'mushroom': {
          // Vrolijk Sprookjesbos-paddenstoelen muziekdoosje
          const melody = [
            [659.25, 0.00], [783.99, 0.20], [880.00, 0.40], [783.99, 0.62],
            [659.25, 0.84], [587.33, 1.06], [659.25, 1.28], [523.25, 1.54],
            [659.25, 1.84], [783.99, 2.04], [1046.50, 2.26],
          ];
          melody.forEach(([f, d]) => {
            playTone(f, 0.24, 'triangle', 0.11, d);
            playTone(f * 2, 0.14, 'sine', 0.04, d);
          });
          break;
        }
        case 'firefly': {
          // Droomvlucht pentatonische harptoon
          const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66];
          const f = scale[minigame.score % scale.length];
          playTone(f, 0.28, 'sine', 0.11, 0);
          playTone(f * 2, 0.18, 'triangle', 0.045, 0.02);
          break;
        }
        case 'shootingStar':
          [659.25, 783.99, 987.77, 1318.51, 1567.98].forEach((f, i) => {
            playTone(f, 0.34, 'sine', 0.1, i * 0.055);
          });
          break;
        case 'twinkelFail':
          playTone(440, 0.18, 'sine', 0.1, 0, 349);
          playTone(349, 0.26, 'sine', 0.09, 0.14, 261);
          break;
        case 'rugScratch':
          [0, 0.24, 0.48, 0.72, 0.96, 1.2].forEach((d) => {
            playNoiseBurst(0.11, 1850, 0.08, d);
          });
          break;
        case 'yarnBounce':
          playTone(280, 0.08, 'sine', 0.08, 0, 190);
          break;
        case 'yarnThrow':
          playTone(340, 0.11, 'triangle', 0.09, 0, 580);
          break;
        case 'bauble':
          // Subtiel glazen kerstbal-rinkeltje
          playTone(1760, 0.18, 'sine', 0.09, 0, 1680);
          playTone(2349, 0.22, 'sine', 0.06, 0.06, 2240);
          playTone(1975, 0.16, 'sine', 0.06, 0.26, 1890);
          break;
        case 'kibblePour':
          // Knapperige brokjes die in het keramieken bakje vallen
          [0, 0.06, 0.12, 0.19, 0.25, 0.32, 0.40].forEach((d, i) => {
            playNoiseBurst(0.05, 2200 + (i % 3) * 450, 0.09, d);
            playTone(620 + (i % 4) * 110, 0.04, 'triangle', 0.05, d);
          });
          break;
        case 'jarRattle':
          // Rammelend glazen brokjespotje
          [0, 0.09, 0.18, 0.29].forEach((d, i) => {
            playTone(1180 + (i % 2) * 260, 0.06, 'sine', 0.08, d, 920);
            playNoiseBurst(0.06, 2800, 0.07, d);
          });
          break;
        case 'cabinetLocked':
          playTone(175, 0.09, 'triangle', 0.14, 0, 110);
          playTone(155, 0.09, 'triangle', 0.12, 0.12, 100);
          break;
        case 'cabinetUnlock':
          // Sleutel omdraaien + knarsende houten kastdeur + magisch akkoord
          playTone(820, 0.07, 'triangle', 0.12, 0, 1180);
          playTone(230, 0.28, 'sawtooth', 0.04, 0.14, 145);
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.34, 'sine', 0.09, 0.32 + i * 0.07));
          break;
        default:
          break;
      }
    }

    function playOrbNote(orbIdx) {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const f = notes[orbIdx % notes.length];
      playTone(f, 0.36, 'triangle', 0.14, 0);
      playTone(f * 2, 0.22, 'sine', 0.05, 0.01);
    }

    return { unlock, playClip, playMeow, setPurr, stopAll, playSfx, playOrbNote };
  })();

  // ============================================================================
  // CONFETTI ENGINE
  // ============================================================================
  const Confetti = (() => {
    let pieces = [];
    let rafId = null;

    function burst(count = 75) {
      const rect = playfieldEl.getBoundingClientRect();
      confettiCanvas.width = rect.width * (window.devicePixelRatio || 1);
      confettiCanvas.height = rect.height * (window.devicePixelRatio || 1);
      const colors = ['#f4c44e', '#e86862', '#7cc99c', '#7eb6e6', '#f7a5c0', '#fff4d2'];
      for (let i = 0; i < count; i++) {
        pieces.push({
          x: rect.width * (0.2 + Math.random() * 0.6),
          y: rect.height * (0.2 + Math.random() * 0.25),
          vx: (Math.random() - 0.5) * 6.5,
          vy: -4 - Math.random() * 5.5,
          size: 6 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          color: colors[i % colors.length],
          alpha: 1,
        });
      }
      if (!rafId) loop();
    }

    function loop() {
      const ctx = confettiCanvas.getContext('2d');
      const dpr = window.devicePixelRatio || 1;
      const w = confettiCanvas.width / dpr;
      const h = confettiCanvas.height / dpr;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      pieces = pieces.filter((p) => p.alpha > 0.02 && p.y < h + 30);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.vx *= 0.99;
        p.rot += p.vrot;
        if (p.y > h * 0.72) p.alpha -= 0.02;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      }
      ctx.restore();

      if (pieces.length > 0) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    }

    return { burst };
  })();

  // ============================================================================
  // HELPERS
  // ============================================================================
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function vibrate(ms = 15) {
    if (navigator.vibrate) {
      try { navigator.vibrate(ms); } catch (_) {}
    }
  }

  function isEveningClock() {
    if (FORCE_EVENING) return true;
    const h = new Date().getHours();
    return h >= CFG.eveningHours.start || h < CFG.eveningHours.end;
  }

  function isEveningActive() {
    if (state.themeOverride === 'evening') return true;
    if (state.themeOverride === 'day') return false;
    return isEveningClock();
  }

  function updatePlayButtonLabel() {
    if (currentRoom === 'tuin') {
      if (isEveningActive()) {
        playIconEl.textContent = '🧚';
        playLabelEl.textContent = 'Droom!';
      } else {
        playIconEl.textContent = '🦋';
        playLabelEl.textContent = 'Jacht!';
      }
    } else {
      playIconEl.textContent = '🧶';
      playLabelEl.textContent = 'Spelen';
    }
  }

  function applyTheme() {
    const evening = isEveningActive();
    appEl.classList.toggle('theme-evening', evening);
    themeIconEl.textContent = evening ? '☀️' : '🌙';
    // Show sun/moon toggle once gift opened, or when visiting the Garden (for Droomvlucht!)
    const canToggleTheme = state.giftOpened || state.stats.roomsVisited.includes('tuin') || DEBUG_MODE || FORCE_EVENING;
    btnTheme.classList.toggle('is-hidden', !canToggleTheme);
    updatePlayButtonLabel();
  }

  function preloadAssets() {
    const urls = [
      ...Object.values(CFG.rooms).map((r) => r.bg),
      ...Object.values(SPRITES),
      'assets/img/item-snoepje.png',
      'assets/img/item-vlinder.png',
      'assets/img/item-wol.png',
    ];
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }

  function buildAmbientDecor() {
    // Twinkling garden stars for evening mode
    const starCoords = [
      [14, 14, 3], [26, 22, 2.5], [38, 12, 3.5], [51, 19, 2.5], [64, 11, 3],
      [77, 18, 3.5], [88, 13, 2.5], [44, 27, 2.5], [59, 25, 3], [71, 28, 2.5],
      [21, 29, 2.5], [83, 27, 3],
    ];
    gardenStarsEl.innerHTML = '';
    starCoords.forEach(([x, y, s], i) => {
      const el = document.createElement('span');
      el.className = 'star-dot';
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      el.style.width = `${s}px`;
      el.style.height = `${s}px`;
      el.style.setProperty('--dur', `${1.8 + (i % 4) * 0.55}s`);
      el.style.setProperty('--delay', `${(i % 5) * 0.35}s`);
      gardenStarsEl.appendChild(el);
    });

    // Extra Christmas tree light sparkles
    const treeLights = [
      [48, 16], [36, 30], [56, 33], [28, 46], [48, 48],
      [66, 49], [20, 63], [41, 64], [62, 66], [76, 67],
      [30, 77], [53, 79], [72, 78],
    ];
    treeSparklesEl.innerHTML = '';
    treeLights.forEach(([x, y], i) => {
      const el = document.createElement('span');
      el.className = 'tree-light';
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      el.style.setProperty('--delay', `${(i % 6) * 0.14}s`);
      treeSparklesEl.appendChild(el);
    });
  }

  // ============================================================================
  // SPEECH BUBBLE & PARTICLES
  // ============================================================================
  function showSpeech(text, durationMs = 3000, opts = {}) {
    if (!text) return false;
    const { priority = 'normal', isPet = false } = opts;
    const now = performance.now();
    const globalCd = (CFG.speechCooldown && CFG.speechCooldown.globalMs) || 4800;
    const petCd = (CFG.speechCooldown && CFG.speechCooldown.petMs) || 8000;

    if (priority !== 'high') {
      // Never interrupt an active bubble or spam during cooldown
      if (now < speechVisibleUntil) return false;
      if (now - lastSpeechAt < globalCd) return false;
      if (isPet && now - lastPetSpeechAt < petCd) return false;
    }

    lastSpeechAt = now;
    speechVisibleUntil = now + durationMs;
    if (isPet) lastPetSpeechAt = now;

    poekieSpeech.textContent = text;
    poekieSpeech.classList.remove('is-hidden');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => {
      poekieSpeech.classList.add('is-hidden');
    }, durationMs);
    return true;
  }

  function spawnParticle(text, xPct, yPct, opts = {}) {
    const el = document.createElement('span');
    el.className = 'particle';
    el.textContent = text;
    el.style.left = `${xPct}%`;
    el.style.top = `${yPct}%`;
    el.style.fontSize = `${opts.size || 20}px`;
    el.style.color = opts.color || '#e2555a';
    el.style.setProperty('--dx', `${(opts.dx ?? (Math.random() - 0.5) * 44).toFixed(1)}px`);
    el.style.setProperty('--dur', `${opts.dur || 1.25}s`);
    el.style.setProperty('--rot0', `${Math.round((Math.random() - 0.5) * 24)}deg`);
    el.style.setProperty('--rot1', `${Math.round((Math.random() - 0.5) * 24)}deg`);
    particlesLayer.appendChild(el);
    setTimeout(() => el.remove(), (opts.dur || 1.25) * 1000 + 80);
  }

  function startSleepZzz() {
    stopSleepZzz();
    const emit = () => {
      if (poekie.pose !== 'sleep') {
        stopSleepZzz();
        return;
      }
      spawnParticle('Zzz', poekie.x + 8, poekie.y - 10, {
        size: 16,
        color: '#fff6df',
        dx: 16,
        dur: 2.1,
      });
    };
    emit();
    sleepParticleTimer = setInterval(emit, 1500);
  }

  function stopSleepZzz() {
    if (sleepParticleTimer) {
      clearInterval(sleepParticleTimer);
      sleepParticleTimer = null;
    }
  }

  // ============================================================================
  // POEKIE POSE, DEPTH SCALING & MOVEMENT LOOP
  // ============================================================================
  function setPose(pose) {
    poekie.pose = pose;
    poekieSprite.src = SPRITES[pose] || SPRITES.sit;
    poekieActor.classList.toggle('is-walking', pose === 'walk');
    poekieActor.classList.toggle('is-purring', pose === 'purr');
    poekieActor.classList.toggle('is-sleeping', pose === 'sleep');
    poekieActor.classList.toggle('is-bellyup', pose === 'bellyup');
    poekieActor.classList.toggle('is-eating', pose === 'eat');
    poekieActor.classList.toggle('has-envelope', pose === 'envelope');
    if (pose !== 'stretch') poekieActor.classList.remove('is-stretching');
    if (pose !== 'rugScratch') poekieActor.classList.remove('is-scratching-rug');

    if (pose === 'sleep') {
      startSleepZzz();
      AudioEngine.setPurr(true, 0.52);
    } else {
      stopSleepZzz();
      if (pose !== 'purr' && !petInput.active) {
        AudioEngine.setPurr(false);
      }
    }
  }

  // Exacte 9:16-achtergrond naar scherm-mapping (zodat de blauwe rail op elk telefoonscherm klopt!)
  function syncRailTrack() {
    const rect = playfieldEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const imgRatio = 9 / 16;
    const boxRatio = rect.width / rect.height;
    let renderedW = rect.width;
    let renderedH = rect.height;
    let offsetX = 0;
    let offsetY = 0;

    if (boxRatio < imgRatio) {
      // Langere telefoon (bijv. 9:19.5): hoogte vult, links/rechts iets bijgesneden
      renderedH = rect.height;
      renderedW = rect.height * imgRatio;
      offsetX = (rect.width - renderedW) / 2;
    } else if (boxRatio > imgRatio) {
      // Breder scherm: breedte vult, boven/onder iets bijgesneden
      renderedW = rect.width;
      renderedH = rect.width / imgRatio;
      offsetY = (rect.height - renderedH) / 2;
    }

    // 5 exact opgemeten punten in het kanaal van de blauwe speelrail (op 1080x1920 bg-woonkamer.webp)
    const waypoints = [
      [2.8, 62.3],
      [7.6, 63.1],
      [12.6, 63.4],
      [17.5, 62.6],
      [20.2, 61.6],
    ];
    waypoints.forEach(([ix, iy], idx) => {
      const sx = ((offsetX + (ix / 100) * renderedW) / rect.width) * 100;
      const sy = ((offsetY + (iy / 100) * renderedH) / rect.height) * 100;
      railTrackEl.style.setProperty(`--rail-x${idx}`, `${sx.toFixed(2)}%`);
      railTrackEl.style.setProperty(`--rail-y${idx}`, `${sy.toFixed(2)}%`);
    });

    // Exacte 9:16-uitlijning voor de rechter houten kastdeur in bg-keuken.webp
    const mapX = (ix) => ((offsetX + (ix / 100) * renderedW) / rect.width) * 100;
    const mapY = (iy) => ((offsetY + (iy / 100) * renderedH) / rect.height) * 100;
    const cabL = mapX(11.8);
    const cabR = mapX(29.3);
    const cabT = mapY(25.2);
    const cabB = mapY(52.8);
    kitchenCabinetEl.style.setProperty('--cab-left', `${cabL.toFixed(2)}%`);
    kitchenCabinetEl.style.setProperty('--cab-top', `${cabT.toFixed(2)}%`);
    kitchenCabinetEl.style.setProperty('--cab-width', `${(cabR - cabL).toFixed(2)}%`);
    kitchenCabinetEl.style.setProperty('--cab-height', `${(cabB - cabT).toFixed(2)}%`);

    // Exacte 9:16-positie voor de wiebelende kerstbal aan de rechter-onderkant van de kerstboom
    treeBaubleEl.style.left = `${mapX(33.2).toFixed(2)}%`;
    treeBaubleEl.style.top = `${mapY(51.4).toFixed(2)}%`;

    // Exacte 9:16-positie voor het brokjes-hoopje in het witte keramieken voerbakje (Keuken)
    const bowlL = mapX(79.3);
    const bowlR = mapX(89.1);
    bowlKibbleEl.style.setProperty('--bowl-x', `${mapX(84.2).toFixed(2)}%`);
    bowlKibbleEl.style.setProperty('--bowl-y', `${mapY(58.2).toFixed(2)}%`);
    bowlKibbleEl.style.setProperty('--bowl-w', `${(bowlR - bowlL).toFixed(2)}%`);
  }

  function doBigStretch(onDone = null) {
    if (poekie.pose === 'envelope' || minigame.active || twinkel.active) return;
    poekie.moving = false;
    poekie.onArrive = null;
    clearBellyClasses();
    poekie.pose = 'stretch';
    poekieSprite.src = SPRITES.eat; // Lage voorpoten + hoge rug/staart = perfecte katten-stretch!
    stopSleepZzz();
    AudioEngine.setPurr(false);
    poekieActor.classList.remove('is-walking', 'is-purring', 'is-sleeping', 'is-bellyup', 'is-eating', 'is-scratching-rug');
    poekieActor.classList.remove('is-stretching');
    void poekieActor.offsetWidth;
    poekieActor.classList.add('is-stretching');
    poekie.busyUntil = performance.now() + 2050;

    AudioEngine.playMeow('chirp', { volScale: 0.85 });
    spawnParticle('✨', poekie.x + 6, poekie.y - 12, { size: 17, color: '#ffe184', dur: 1.2 });
    if (CFG.speech.bigStretch && CFG.speech.bigStretch.length) {
      showSpeech(pick(CFG.speech.bigStretch), 2700);
    }

    setTimeout(() => {
      poekieActor.classList.remove('is-stretching');
      if (poekie.pose === 'stretch') {
        if (onDone) onDone();
        else setPose('sit');
      }
      scheduleNextAi(3800);
    }, 1880);
  }

  function doRugScratch() {
    if (currentRoom !== 'woonkamer' || poekie.pose === 'envelope' || minigame.active || twinkel.active) return;
    poekie.moving = false;
    poekie.onArrive = null;
    clearBellyClasses();
    poekie.pose = 'rugScratch';
    poekieSprite.src = SPRITES.eat;
    stopSleepZzz();
    poekieActor.classList.remove('is-walking', 'is-purring', 'is-sleeping', 'is-bellyup', 'is-eating', 'is-stretching');
    poekieActor.classList.add('is-scratching-rug');
    poekie.busyUntil = performance.now() + 2300;

    AudioEngine.playSfx('rugScratch');
    if (CFG.speech.rugScratch && CFG.speech.rugScratch.length) {
      showSpeech(pick(CFG.speech.rugScratch), 2800);
    }

    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        if (poekie.pose !== 'rugScratch') return;
        spawnParticle(i % 2 === 0 ? '🐾' : '✨', poekie.x + (poekie.facingLeft ? -6 : 6), poekie.y - 4, {
          size: 16,
          color: '#d99a5b',
          dur: 0.9,
        });
      }, 280 + i * 520);
    }

    setTimeout(() => {
      poekieActor.classList.remove('is-scratching-rug');
      if (poekie.pose === 'rugScratch') {
        setPose('sit');
        AudioEngine.playMeow('short', { volScale: 0.78 });
      }
      scheduleNextAi(4200);
    }, 2050);
  }

  function rollOntoBack(silent = false) {
    if (poekie.pose === 'envelope' || minigame.active || twinkel.active) return;
    poekie.moving = false;
    poekie.onArrive = null;
    clearBellyClasses();
    setPose('bellyup');
    updatePoekieTransform();
    if (!silent) {
      AudioEngine.playMeow('chirp');
      spawnParticle('🐾', poekie.x, poekie.y - 12, { size: 18, color: '#e59262', dur: 1.0 });
      if (CFG.speech.bellyRoll && CFG.speech.bellyRoll.length) {
        showSpeech(pick(CFG.speech.bellyRoll), 2800, { isPet: true });
      }
    }
    scheduleNextAi(6800 + Math.random() * 3500);
  }

  function triggerButterflySwatAnim() {
    setPose('paw');
    poekieActor.classList.remove('is-butterfly-swat');
    void poekieActor.offsetWidth;
    poekieActor.classList.add('is-butterfly-swat');
    setTimeout(() => {
      poekieActor.classList.remove('is-butterfly-swat');
      if (poekie.pose === 'paw' && !poekie.moving) setPose('sit');
    }, 950);
  }

  function flashPawPose(durationMs = 380) {
    if (poekie.pose === 'envelope') return;
    setPose('paw');
    setTimeout(() => {
      if (poekie.pose === 'paw' && !poekie.moving) setPose('sit');
    }, durationMs);
  }

  function doTreeBaubleBat(isRandomEvent = false) {
    if (currentRoom !== 'woonkamer' || poekie.pose === 'envelope' || minigame.active || twinkel.active) return;
    poekie.busyUntil = performance.now() + 3600;
    walkTo(39, 64, {
      speed: isRandomEvent ? 20 : 28,
      onArrive: () => {
        if (currentRoom !== 'woonkamer' || twinkel.active) return;
        poekie.facingLeft = true;
        setPose('paw');
        updatePoekieTransform();

        poekieActor.classList.remove('is-bauble-bat');
        void poekieActor.offsetWidth;
        poekieActor.classList.add('is-bauble-bat');

        treeBaubleEl.classList.remove('is-swinging');
        void treeBaubleEl.offsetWidth;
        treeBaubleEl.classList.add('is-swinging');
        treeSparklesEl.classList.add('is-active');

        AudioEngine.playSfx('bauble');
        AudioEngine.playMeow('chirp');
        vibrate(12);
        unlockTreasure('kerstbal');
        spawnParticle('✨', 33, 50, { size: 17, color: '#ffe57f', dur: 1.1 });
        spawnParticle('🐾', 34, 53, { size: 17, color: '#f29f4b', dur: 0.95 });

        if (CFG.speech.treeBauble && CFG.speech.treeBauble.length) {
          setTimeout(() => {
            if (currentRoom === 'woonkamer' && !twinkel.active) {
              showSpeech(pick(CFG.speech.treeBauble), 3200, { priority: isRandomEvent ? 'normal' : 'high' });
            }
          }, 520);
        }

        setTimeout(() => {
          poekieActor.classList.remove('is-bauble-bat');
          treeBaubleEl.classList.remove('is-swinging');
          treeSparklesEl.classList.remove('is-active');
          if (poekie.pose === 'paw' && !poekie.moving) setPose('sit');
          scheduleNextAi(4600);
        }, 2200);
      },
    });
  }

  function updatePoekieTransform() {
    const bounds = CFG.rooms[currentRoom].walkBounds;
    const t = clamp((poekie.y - bounds.yMin) / (bounds.yMax - bounds.yMin), 0, 1);
    const scale = 0.74 + t * (1.05 - 0.74);
    poekieActor.style.left = `${poekie.x}%`;
    poekieActor.style.top = `${poekie.y}%`;
    poekieActor.style.setProperty('--depth-scale', scale.toFixed(3));
    poekieActor.classList.toggle('is-facing-left', poekie.facingLeft);
  }

  function walkTo(tx, ty, opts = {}) {
    const { speed = 24, onArrive = null, clampToBounds = true } = opts;
    const bounds = CFG.rooms[currentRoom].walkBounds;
    const x = clampToBounds ? clamp(tx, bounds.xMin, bounds.xMax) : tx;
    const y = clampToBounds ? clamp(ty, bounds.yMin, bounds.yMax) : ty;

    const dist = Math.hypot(x - poekie.x, y - poekie.y);
    if (dist < 1.2) {
      poekie.moving = false;
      poekie.onArrive = null;
      if (onArrive) onArrive();
      return;
    }

    poekie.targetX = x;
    poekie.targetY = y;
    poekie.speed = speed;
    poekie.onArrive = onArrive;
    poekie.facingLeft = x < poekie.x;
    poekie.moving = true;
    AudioEngine.setPurr(false);
    setPose('walk');
  }

  function triggerPounce() {
    poekieActor.classList.remove('is-pouncing');
    void poekieActor.offsetWidth;
    poekieActor.classList.add('is-pouncing');
    setTimeout(() => poekieActor.classList.remove('is-pouncing'), 400);
  }

  function scheduleNextAi(delayMs) {
    poekie.nextAiAt = performance.now() + (delayMs || (3400 + Math.random() * 2800));
  }

  // Main animation frame loop
  let lastFrameTime = performance.now();
  function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (yarn.active) {
      updateYarnPhysics(dt, now);
    }

    if (poekie.moving) {
      const dx = poekie.targetX - poekie.x;
      const dy = poekie.targetY - poekie.y;
      const dist = Math.hypot(dx, dy);
      const step = poekie.speed * dt;
      if (dist <= step) {
        poekie.x = poekie.targetX;
        poekie.y = poekie.targetY;
        poekie.moving = false;
        const cb = poekie.onArrive;
        poekie.onArrive = null;
        if (cb) {
          cb();
        } else {
          setPose('sit');
        }
      } else {
        poekie.x += (dx / dist) * step;
        poekie.y += (dy / dist) * step;
      }
      updatePoekieTransform();
    } else if (
      started &&
      !minigame.active &&
      !twinkel.active &&
      !yarn.active &&
      !petInput.active &&
      !pendingEnvelopeReveal &&
      poekie.pose !== 'envelope' &&
      now >= poekie.nextAiAt &&
      now >= poekie.busyUntil
    ) {
      // Autonomous cozy cat behavior every 3.4 - 6.2s
      const roll = Math.random();
      const eveningNapChance = isEveningActive() ? 0.32 : 0.14;
      if (poekie.pose === 'sleep') {
        // Wakker worden na een tukkie -> grote kans (75%) op een grote stretch!
        if (roll < 0.34) {
          if (Math.random() < 0.75) {
            doBigStretch();
          } else {
            setPose('sit');
            AudioEngine.playMeow('chirp', { volScale: 0.78 });
          }
        }
        scheduleNextAi(5200 + Math.random() * 3800);
      } else if (poekie.pose === 'bellyup') {
        if (roll < 0.28) {
          setPose('sit');
          if (Math.random() < 0.45) AudioEngine.playMeow('chirp', { volScale: 0.78 });
        }
        scheduleNextAi(5200 + Math.random() * 3600);
      } else if (roll < eveningNapChance) {
        setPose('sleep');
        if (isEveningActive() && Math.random() < 0.45) {
          showSpeech(pick(CFG.speech.eveningAutoNap), 2600);
        }
        scheduleNextAi(6200 + Math.random() * 3800);
      } else if (currentRoom === 'woonkamer' && roll < eveningNapChance + 0.14) {
        // Random event in de woonkamer: lekker aan het bloemenkleed krabben!
        doRugScratch();
      } else if (currentRoom === 'woonkamer' && roll < eveningNapChance + 0.25) {
        // Random event in de woonkamer: ondeugend tegen een kerstbal aantikken!
        doTreeBaubleBat(true);
      } else if (roll < eveningNapChance + 0.4) {
        // Spontaan op haar rug rollen om geaaid te worden!
        rollOntoBack(false);
      } else if (roll < 0.86) {
        const b = CFG.rooms[currentRoom].walkBounds;
        const rx = b.xMin + Math.random() * (b.xMax - b.xMin);
        const ry = b.yMin + Math.random() * (b.yMax - b.yMin);
        if (Math.random() < 0.16) AudioEngine.playMeow('any', { volScale: 0.76 });
        walkTo(rx, ry, { speed: 17 });
        scheduleNextAi(4200 + Math.random() * 3200);
      } else {
        if (Math.random() < 0.18) AudioEngine.playMeow('short', { volScale: 0.78 });
        scheduleNextAi(3200 + Math.random() * 2400);
      }
    }

    // Update cooldown badge on treat button
    updateCooldownUi();

    requestAnimationFrame(gameLoop);
  }

  // ============================================================================
  // KNUFFELMETER & PHASE A -> PHASE B UNLOCK
  // ============================================================================
  function getRequiredQuestsCount() {
    return (CFG.meter && CFG.meter.requiredTreasuresForKey) || CFG.treasures.length;
  }

  function renderMeter(popHeart = false) {
    const pct = Math.round(state.meter);
    const reqQuests = getRequiredQuestsCount();
    const questsDone = state.treasures.length >= reqQuests;
    const heartsDone = pct >= 100;

    meterPercentEl.textContent = heartsDone ? '100% ✓' : `${pct}%`;
    meterPercentEl.classList.toggle('is-done', heartsDone);

    treasureCountEl.textContent = questsDone
      ? `${state.treasures.length}/${CFG.treasures.length} ✓`
      : `${state.treasures.length}/${CFG.treasures.length}`;
    treasureCountEl.classList.toggle('is-done', questsDone);

    const pips = meterHeartsEl.querySelectorAll('.heart-pip');
    pips.forEach((pip, idx) => {
      const fullAt = (idx + 1) * 20;
      const halfAt = idx * 20 + 10;
      const wasFilled = pip.classList.contains('is-filled');
      const isFilled = pct >= fullAt;
      pip.classList.toggle('is-filled', isFilled);
      pip.classList.toggle('is-half', !isFilled && pct >= halfAt);
      if (popHeart && isFilled && !wasFilled) {
        pip.classList.add('is-pop');
        setTimeout(() => pip.classList.remove('is-pop'), 350);
      }
    });

    // Gecombineerde status van Gouden Sleutel (hartjes + quests)
    meterCardEl.classList.remove('has-key', 'is-complete');
    meterKeyGoalEl.classList.remove('is-warm', 'is-earned');
    meterKeyActionEl.classList.add('is-hidden');

    if (state.cabinetOpened) {
      meterCardEl.classList.add('is-complete');
      meterKeyGoalEl.textContent = '💌';
      meterKeyGoalEl.classList.add('is-earned');
      meterTitleEl.textContent = 'Brief in de kast';
      meterKeyActionEl.classList.remove('is-hidden');
    } else if (state.keyFound) {
      meterCardEl.classList.add('has-key');
      meterKeyGoalEl.textContent = '🗝️';
      meterKeyGoalEl.classList.add('is-earned');
      meterTitleEl.textContent = 'Naar keukenkast';
      meterKeyActionEl.classList.remove('is-hidden');
    } else if (state.giftUnlocked) {
      meterCardEl.classList.add('has-key');
      meterKeyGoalEl.textContent = '🗝️';
      meterKeyGoalEl.classList.add('is-earned');
      meterTitleEl.textContent = 'Pak de sleutel!';
      meterKeyActionEl.classList.remove('is-hidden');
    } else {
      meterKeyGoalEl.textContent = '🗝️';
      meterTitleEl.textContent = 'Gouden Sleutel';
      if (heartsDone || questsDone || pct >= 50 || state.treasures.length >= 2) {
        meterKeyGoalEl.classList.add('is-warm');
      }
    }

    renderCabinetUi();
  }

  function checkKeyUnlock(triggerSource = '') {
    const reqQuests = getRequiredQuestsCount();
    const heartsDone = state.meter >= 100;
    const questsDone = state.treasures.length >= reqQuests;

    if (heartsDone && questsDone && !state.giftUnlocked) {
      state.giftUnlocked = true;
      saveState();
      renderMeter(true);
      if (minigame.active || twinkel.active) {
        pendingEnvelopeReveal = true;
      } else {
        startEnvelopeReveal();
      }
      return;
    }

    // Duidelijke vrolijke hint als één van de twee voorwaarden al binnen is!
    if (triggerSource === 'hearts' && heartsDone && !questsDone) {
      const rem = reqQuests - state.treasures.length;
      showSpeech(`Jaaa, al mijn hartjes zijn vol! ♥ Voltooi nog ${rem} ${rem === 1 ? 'quest' : 'quests'} voor de gouden sleutel! 🗝️`, 4200, { priority: 'high' });
    } else if (triggerSource === 'quest' && questsDone && !heartsDone) {
      const left = Math.max(1, 100 - Math.round(state.meter));
      showSpeech(`Wauw, alle quests gehaald! 💎 Nog ${left}% hartjes erbij voor de gouden sleutel! ♥`, 4200, { priority: 'high' });
    }
  }

  function renderCabinetUi() {
    kitchenCabinetEl.classList.toggle('is-open', !!state.cabinetOpened);
    kitchenCabinetEl.classList.toggle('needs-key-glow', !!(state.keyFound && !state.cabinetOpened));
  }

  function pickUpKey() {
    if (state.keyFound) return;
    state.keyFound = true;
    envelopeDelivered = false;
    saveState();

    foundKeyBtn.classList.add('is-hidden');
    AudioEngine.playSfx('treasure');
    AudioEngine.playMeow('happy', { force: true });
    vibrate(20);

    for (let i = 0; i < 7; i++) {
      setTimeout(() => {
        spawnParticle(i % 2 === 0 ? '✨' : '🗝️', 44 + Math.random() * 14, 70 + Math.random() * 10, {
          size: 19,
          color: '#f5b833',
          dur: 1.25,
        });
      }, i * 85);
    }

    setPose('sit');
    renderMeter();
    showSpeech(pick(CFG.speech.keyPickedUp), 4600, { priority: 'high' });
    scheduleNextAi(4200);
  }

  function handleCabinetTap() {
    if (!started || minigame.active || twinkel.active) return;

    if (state.cabinetOpened) {
      openGiftModal();
      return;
    }

    if (!state.keyFound) {
      AudioEngine.playSfx('cabinetLocked');
      kitchenCabinetEl.classList.remove('is-rattling');
      void kitchenCabinetEl.offsetWidth;
      kitchenCabinetEl.classList.add('is-rattling');
      setTimeout(() => kitchenCabinetEl.classList.remove('is-rattling'), 380);
      AudioEngine.playMeow('chirp');
      showSpeech(pick(CFG.speech.cabinetLocked), 3600, { priority: 'high' });
      return;
    }

    // Evi heeft de sleutel -> houten kast gaat open en onthult de verjaardagsbrief!
    state.cabinetOpened = true;
    saveState();
    renderCabinetUi();
    AudioEngine.playSfx('cabinetUnlock');
    vibrate(25);

    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        spawnParticle(i % 2 === 0 ? '✨' : '💌', 15 + Math.random() * 14, 34 + Math.random() * 14, {
          size: 18,
          color: '#ffd666',
          dur: 1.35,
        });
      }, i * 95);
    }

    const cabPos = CFG.rooms.keuken.cabinetPos || { x: 36, y: 71 };
    walkTo(cabPos.x, cabPos.y, {
      speed: 32,
      onArrive: () => {
        poekie.facingLeft = true;
        setPose('sit');
        updatePoekieTransform();
        AudioEngine.playMeow('happy', { force: true });
        showSpeech(pick(CFG.speech.cabinetOpened), 5200, { priority: 'high' });
        scheduleNextAi(5500);
      },
    });
  }

  function addMeter(amount, opts = {}) {
    if (state.meter >= 100) return;
    const prev = state.meter;
    state.meter = Math.min(100, +(state.meter + amount).toFixed(2));
    if (opts.fromPetting) {
      state.stats.petOnlyProgress = (state.stats.petOnlyProgress || 0) + amount;
    }
    saveState();
    renderMeter(Math.floor(state.meter / 20) > Math.floor(prev / 20));

    if (state.meter >= 100 && prev < 100) {
      checkKeyUnlock('hearts');
    }
  }

  function startEnvelopeReveal() {
    pendingEnvelopeReveal = false;
    envelopeDelivered = false;
    AudioEngine.setPurr(false);
    poekie.busyUntil = performance.now() + 8000;

    // Step 1: Poekie loopt heel even uit beeld om de geheime gouden sleutel te halen
    walkTo(116, poekie.y, {
      speed: 36,
      clampToBounds: false,
      onArrive: () => {
        // Step 2: Trots terug naar voren met de geheime gouden sleutel!
        poekie.y = 81;
        poekie.facingLeft = true;
        setPose('envelope');
        updatePoekieTransform();

        setTimeout(() => {
          walkTo(50, 81, {
            speed: 26,
            clampToBounds: false,
            onArrive: () => {
              poekie.facingLeft = false;
              setPose('envelope');
              updatePoekieTransform();
              envelopeDelivered = true;
              foundKeyBtn.classList.remove('is-hidden');
              AudioEngine.playMeow('greet', { force: true });
              AudioEngine.playSfx('twinkle');
              for (let i = 0; i < 6; i++) {
                setTimeout(() => {
                  spawnParticle('✨', 42 + Math.random() * 16, 62 + Math.random() * 14, {
                    size: 18,
                    color: '#f5b833',
                    dur: 1.4,
                  });
                }, i * 110);
              }
              showSpeech(pick(CFG.speech.envelopeReady), 6500, { priority: 'high' });
            },
          });
        }, 280);
      },
    });
  }

  // Verjaardagsliedje speler (streamt pas bij openen van de kaart!)
  const BirthdayMusic = (() => {
    let audio = null;
    let pendingAutoplay = false;

    function ensureAudio() {
      if (!audio && CFG.gift && CFG.gift.songSrc) {
        audio = new Audio(CFG.gift.songSrc);
        audio.preload = 'none';
        audio.loop = false;
        audio.volume = 0.85;
        audio.playsInline = true;
        audio.addEventListener('play', syncUi);
        audio.addEventListener('pause', syncUi);
        audio.addEventListener('ended', syncUi);
      }
      return audio;
    }

    function syncUi() {
      const playing = !!(audio && !audio.paused && !audio.ended);
      giftMusicBtn.classList.toggle('is-playing', playing);
      giftMusicBtn.classList.toggle('needs-tap', !playing && pendingAutoplay);
      giftMusicActionEl.textContent = '▶';
      giftMusicBtn.setAttribute('aria-label', playing ? 'Muziek pauzeren' : 'Verjaardagsliedje afspelen');
    }

    function playFromStart() {
      const el = ensureAudio();
      if (!el) return;
      if (state.muted) {
        pendingAutoplay = false;
        syncUi();
        return;
      }
      try {
        el.currentTime = 0;
        const p = el.play();
        if (p && p.then) {
          p.then(() => {
            pendingAutoplay = false;
            syncUi();
          }).catch(() => {
            // Browser blokkeert autoplay (bijv. directe ?cheat=1 load zonder klik) -> start bij eerste tik
            pendingAutoplay = true;
            syncUi();
          });
        } else {
          pendingAutoplay = false;
          syncUi();
        }
      } catch (_) {
        pendingAutoplay = true;
        syncUi();
      }
    }

    function toggle() {
      const el = ensureAudio();
      if (!el) return;
      if (!el.paused && !el.ended) {
        el.pause();
        pendingAutoplay = false;
        syncUi();
      } else {
        if (state.muted) {
          state.muted = false;
          saveState();
          soundIconEl.textContent = '🔊';
        }
        pendingAutoplay = false;
        const p = el.play();
        if (p && p.catch) p.catch(() => {});
        syncUi();
      }
    }

    function stop() {
      pendingAutoplay = false;
      if (audio) {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch (_) {}
      }
      syncUi();
    }

    return { playFromStart, toggle, stop, syncUi, isWaitingTap: () => pendingAutoplay };
  })();

  function openGiftModal() {
    AudioEngine.setPurr(false);
    giftModal.classList.remove('is-hidden');
    BirthdayMusic.playFromStart();

    // Spectaculaire 3-wave confetti regen over de verjaardagskaart!
    Confetti.burst(95);
    setTimeout(() => {
      if (!giftModal.classList.contains('is-hidden')) Confetti.burst(70);
    }, 550);
    setTimeout(() => {
      if (!giftModal.classList.contains('is-hidden')) Confetti.burst(60);
    }, 1150);

    if (!state.giftOpened) {
      state.giftOpened = true;
      saveState();
      renderMeter();
      applyTheme();
    }

    if (poekie.pose === 'envelope') {
      envelopeDelivered = false;
      setPose('sit');
      scheduleNextAi(3500);
    }
  }

  function closeGiftModal() {
    giftModal.classList.add('is-hidden');
    BirthdayMusic.stop();
    AudioEngine.setPurr(false);
    if (giftHeroEl) giftHeroEl.classList.remove('is-hero-purring');
    if (giftHeroImgEl) giftHeroImgEl.src = SPRITES.envelope;
  }

  // ============================================================================
  // POEKIE'S SCHATKIST (5 Verzamelitems)
  // ============================================================================
  let selectedTreasureId = CFG.treasures[0] ? CFG.treasures[0].id : null;

  function renderTreasureDetail(itemId) {
    const item = CFG.treasures.find((t) => t.id === itemId) || CFG.treasures[0];
    if (!item) return;
    selectedTreasureId = item.id;
    const unlocked = state.treasures.includes(item.id);

    treasureDetailEl.className = `treasure-detail ${unlocked ? 'is-unlocked' : 'is-locked'}`;
    treasureDetailEl.innerHTML = `
      <div class="detail-head">
        <div class="detail-icon">${unlocked ? item.icon : '🔒'}</div>
        <div>
          <div class="detail-title">${unlocked ? item.title : 'Geheime schat'}</div>
          <div class="detail-tag">${unlocked ? 'Vrijgespeeld ✨' : 'Hint om te vinden'}</div>
        </div>
      </div>
      <p class="treasure-story">${unlocked ? item.story : item.hint}</p>
      ${unlocked && item.image ? `<img class="treasure-photo" src="${item.image}" alt="${item.title}" loading="lazy" />` : ''}
    `;

    treasureGridEl.querySelectorAll('.trophy-slot').forEach((slot) => {
      slot.classList.toggle('is-selected', slot.dataset.treasureId === item.id);
    });
  }

  function renderTreasureUi(focusId = null) {
    const count = state.treasures.length;
    const total = CFG.treasures.length;
    const reqQuests = getRequiredQuestsCount();
    treasureCountEl.textContent = count >= reqQuests ? `${count}/${total} ✓` : `${count}/${total}`;
    treasureCountEl.classList.toggle('is-done', count >= reqQuests);
    treasureModalCountEl.textContent = `${count}/${total}`;
    if (treasureProgressFillEl) {
      treasureProgressFillEl.style.width = `${Math.round((count / Math.max(1, total)) * 100)}%`;
    }

    if (focusId) {
      selectedTreasureId = focusId;
    } else if (!selectedTreasureId) {
      selectedTreasureId = state.treasures[state.treasures.length - 1] || (CFG.treasures[0] && CFG.treasures[0].id);
    }

    treasureGridEl.innerHTML = '';
    CFG.treasures.forEach((item) => {
      const unlocked = state.treasures.includes(item.id);
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = `trophy-slot ${unlocked ? 'is-unlocked' : 'is-locked'} ${item.id === selectedTreasureId ? 'is-selected' : ''}`;
      slot.dataset.treasureId = item.id;
      slot.setAttribute('aria-label', unlocked ? item.title : 'Geheime schat');
      slot.innerHTML = `
        ${unlocked ? '<span class="trophy-star-pip" aria-hidden="true">✨</span>' : ''}
        <div class="trophy-medallion">${unlocked ? item.icon : '🔒'}</div>
        <span class="trophy-slot-label">${unlocked ? item.title : '???'}</span>
      `;
      slot.addEventListener('click', () => {
        AudioEngine.playSfx('tap');
        renderTreasureDetail(item.id);
      });
      treasureGridEl.appendChild(slot);
    });

    renderTreasureDetail(selectedTreasureId);
  }

  function unlockTreasure(id) {
    if (state.treasures.includes(id)) return;
    const item = CFG.treasures.find((t) => t.id === id);
    if (!item) return;

    state.treasures.push(id);
    selectedTreasureId = id;
    saveState();
    renderTreasureUi(id);
    renderMeter();
    AudioEngine.playSfx('treasure');

    toastIconEl.textContent = item.icon;
    toastTitleEl.textContent = `Gevonden: ${item.title}!`;
    toastSubEl.textContent = `Poekie's Schatkist (${state.treasures.length}/${CFG.treasures.length}) — tik om te lezen`;
    treasureToast.classList.remove('is-hidden');
    btnTreasure.classList.add('has-pulse');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      treasureToast.classList.add('is-hidden');
    }, 4800);

    checkKeyUnlock('quest');
  }

  function checkExplorerTreasure() {
    const visitedCount = state.stats.roomsVisited.length;
    const eggsCount = state.stats.easterEggsClicked.length;
    if (visitedCount >= 3 && eggsCount >= 3) {
      unlockTreasure('veertje');
    }
  }

  // ============================================================================
  // ROOMS & EASTER EGGS
  // ============================================================================
  function switchRoom(roomId, opts = {}) {
    if (!CFG.rooms[roomId]) return;
    if (minigame.active && roomId !== 'tuin') {
      stopMinigame(false);
    }
    if (twinkel.active && roomId !== 'woonkamer') {
      stopTwinkelGame(false);
    }

    currentRoom = roomId;
    const room = CFG.rooms[roomId];

    // Track visited rooms
    if (!state.stats.roomsVisited.includes(roomId)) {
      state.stats.roomsVisited.push(roomId);
      saveState();
      checkExplorerTreasure();
      applyTheme();
    }

    // Update room tabs
    roomTabs.forEach((tab) => {
      tab.classList.toggle('is-active', tab.dataset.room === roomId);
    });

    // Update Play button hint for Tuin (day vs Droomvlucht evening) vs indoors
    updatePlayButtonLabel();

    // Smooth background crossfade
    playfieldEl.className = `playfield room-${roomId}`;
    roomBgEl.classList.add('is-switching');
    setTimeout(() => {
      roomBgEl.style.backgroundImage = `url('${room.bg}')`;
      roomBgEl.classList.remove('is-switching');
    }, 90);

    // Clear temporary floor items & active yarn ball
    clearYarnBall();
    bowlIsFilled = false;
    bowlKibbleEl.classList.remove('is-full');
    itemsLayer.innerHTML = '';

    // Place Poekie in room start position (unless delivering envelope)
    AudioEngine.setPurr(false);
    poekie.moving = false;
    poekie.onArrive = null;
    poekie.x = room.startPos.x;
    poekie.y = room.startPos.y;
    poekie.facingLeft = false;
    setPose(envelopeDelivered ? 'envelope' : 'sit');
    updatePoekieTransform();
    scheduleNextAi(3600);

    // Render room hotspots
    renderHotspots(room);

    if (!opts.silent) {
      AudioEngine.playSfx('tap');
      if (Math.random() < 0.35) {
        setTimeout(() => {
          if (started && !minigame.active && !twinkel.active) {
            AudioEngine.playMeow('short', { volScale: 0.82 });
          }
        }, 240);
      }
    }
  }

  function renderHotspots(room) {
    hotspotsLayer.innerHTML = '';
    room.hotspots.forEach((hs) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hotspot-btn';
      btn.dataset.hotspot = hs.id;
      btn.dataset.label = hs.label;
      btn.setAttribute('aria-label', hs.label);
      btn.style.left = `${hs.left}%`;
      btn.style.top = `${hs.top}%`;
      btn.style.width = `${hs.width}%`;
      btn.style.height = `${hs.height}%`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (minigame.active || twinkel.active) return;
        handleEasterEgg(hs.id, btn);
      });
      hotspotsLayer.appendChild(btn);
    });
  }

  function recordEasterEgg(id) {
    if (!state.stats.easterEggsClicked.includes(id)) {
      state.stats.easterEggsClicked.push(id);
      saveState();
      addMeter(CFG.meter.easterEggFirstPercent);
      checkExplorerTreasure();
    }
  }

  function handleEasterEgg(id, btnEl) {
    if (poekie.pose === 'envelope') {
      pickUpKey();
      return;
    }

    switch (id) {
      case 'houtkachel': {
        recordEasterEgg('houtkachel');
        AudioEngine.playSfx('fire');
        stoveGlowEl.classList.add('is-stoked');
        spawnParticle('🔥', 68, 43, { size: 22, color: '#ff9436', dur: 1.1 });
        spawnParticle('✨', 73, 41, { size: 17, color: '#ffd966', dur: 1.2 });
        setTimeout(() => stoveGlowEl.classList.remove('is-stoked'), 4200);

        const pos = CFG.rooms.woonkamer.stoveNapPos;
        poekie.busyUntil = performance.now() + 9000;
        walkTo(pos.x, pos.y, {
          speed: 22,
          onArrive: () => {
            poekie.facingLeft = false;
            setPose('sleep');
            updatePoekieTransform();
            showSpeech(pick(CFG.speech.stove), 3600, { priority: 'high' });
            state.stats.stoveNaps = (state.stats.stoveNaps || 0) + 1;
            saveState();
            unlockTreasure('kachel');
            scheduleNextAi(9000);
          },
        });
        break;
      }

      case 'kerstboom': {
        recordEasterEgg('kerstboom');
        treeClicks += 1;
        if (treeClicks >= 2 && treeClicks % 2 === 0) {
          // Elke 2e klik op de kerstboom: Poekie probeert een kerstbal uit de boom te tikken!
          doTreeBaubleBat(false);
          break;
        }
        AudioEngine.playSfx('twinkle');
        treeSparklesEl.classList.add('is-active');
        for (let i = 0; i < 4; i++) {
          spawnParticle('✨', 14 + Math.random() * 24, 24 + Math.random() * 22, {
            size: 16,
            color: '#ffe57f',
            dur: 1.3,
          });
        }
        setTimeout(() => treeSparklesEl.classList.remove('is-active'), 3600);

        const lookPos = CFG.rooms.woonkamer.treeLookPos;
        walkTo(lookPos.x, lookPos.y, {
          speed: 23,
          onArrive: () => {
            poekie.facingLeft = true;
            setPose('sit');
            updatePoekieTransform();
            AudioEngine.playMeow('happy');
            showSpeech(pick(CFG.speech.tree), 3000);
            scheduleNextAi(4200);
          },
        });
        break;
      }

      case 'speelrail': {
        recordEasterEgg('speelrail');
        syncRailTrack();
        AudioEngine.playSfx('rail');
        railTrackEl.classList.remove('is-rolling');
        void railTrackEl.offsetWidth;
        railTrackEl.classList.add('is-rolling');
        setTimeout(() => railTrackEl.classList.remove('is-rolling'), 3600);

        const railPos = CFG.rooms.woonkamer.railPlayPos;
        walkTo(railPos.x, railPos.y, {
          speed: 32,
          onArrive: () => {
            poekie.facingLeft = true;
            setPose('sit');
            updatePoekieTransform();
            triggerPounce();
            showSpeech(pick(CFG.speech.rail), 3000);
            scheduleNextAi(4200);
          },
        });
        break;
      }

      case 'koelkast': {
        recordEasterEgg('koelkast');
        AudioEngine.playSfx('fridge');
        fridgeFlashEl.classList.add('is-open');
        setTimeout(() => fridgeFlashEl.classList.remove('is-open'), 1500);

        const bowlPos = CFG.rooms.keuken.bowlPos;
        walkTo(bowlPos.x, bowlPos.y, {
          speed: 38,
          onArrive: () => {
            poekie.facingLeft = false;
            setPose('sit');
            updatePoekieTransform();
            AudioEngine.playMeow('long', { force: true });
            spawnParticle('🐟', bowlPos.x + 6, bowlPos.y - 12, { size: 19, dur: 1.3 });
            showSpeech(pick(CFG.speech.fridge), 3400, { priority: 'high' });
            scheduleNextAi(4800);
          },
        });
        break;
      }

      case 'brokjespot': {
        recordEasterEgg('brokjespot');
        AudioEngine.playSfx('jarRattle');
        spawnParticle('✨', 38, 37, { size: 17, color: '#ffe184', dur: 1.0 });
        spawnParticle('🐟', 39, 39, { size: 16, dur: 1.1 });
        showSpeech(pick(CFG.speech.jarRattle), 2200, { priority: 'high' });
        setTimeout(() => {
          if (currentRoom === 'keuken') fillFoodBowl(true);
        }, 380);
        break;
      }

      case 'etensbakje': {
        recordEasterEgg('etensbakje');
        fillFoodBowl(false);
        break;
      }

      case 'struik-rechts':
      case 'bloempot-links': {
        recordEasterEgg(id);
        AudioEngine.playSfx('rustle');
        if (btnEl) {
          btnEl.classList.remove('is-rustling');
          void btnEl.offsetWidth;
          btnEl.classList.add('is-rustling');
        }
        const originX = id === 'struik-rechts' ? 74 : 15;
        const originY = id === 'struik-rechts' ? 50 : 52;
        spawnParticle('🍃', originX - 4, originY + 2, { size: 18, color: '#69a851', dur: 1.2 });
        spawnParticle('🍃', originX + 5, originY, { size: 15, color: '#8ac96b', dur: 1.3 });

        gardenFlowerClicks += 1;
        if (gardenFlowerClicks >= 2 && gardenFlowerClicks % 2 === 0) {
          // Na een paar keer klikken op de bloemen: vlinder vliegt laag en Poekie springt om hem uit de lucht te slaan!
          const swatX = id === 'struik-rechts' ? 62 : 34;
          const swatY = 66;
          spawnSwatButterfly(originX, originY, id === 'struik-rechts' ? -44 : 52);
          poekie.busyUntil = performance.now() + 2600;
          walkTo(swatX, swatY, {
            speed: 48,
            onArrive: () => {
              poekie.facingLeft = originX < swatX;
              setPose('sit');
              updatePoekieTransform();
              triggerButterflySwatAnim();
              AudioEngine.playMeow('chirp', { force: true });
              vibrate(12);
              spawnParticle('🐾', swatX, swatY - 22, { size: 22, color: '#f4a261', dur: 0.95 });
              spawnParticle('✨', swatX + 6, swatY - 25, { size: 17, color: '#ffe169', dur: 1.0 });
              if (CFG.speech.butterflySwat && CFG.speech.butterflySwat.length) {
                showSpeech(pick(CFG.speech.butterflySwat), 2900, { priority: 'high' });
              }
              scheduleNextAi(4200);
            },
          });
        } else {
          spawnDecoButterfly(originX, originY);
          poekie.facingLeft = originX < poekie.x;
          setPose('sit');
          updatePoekieTransform();
          AudioEngine.playMeow('short');
          showSpeech(pick(CFG.speech.bush), 3000);
          scheduleNextAi(4000);
        }
        break;
      }

      default:
        break;
    }
  }

  function fillFoodBowl(fromJar = false) {
    if (currentRoom !== 'keuken' || poekie.pose === 'envelope') return;
    const now = performance.now();
    if (bowlIsFilled || now < bowlCooldownUntil) {
      AudioEngine.playMeow('short');
      showSpeech(pick(CFG.speech.bowlFull), 2200);
      return;
    }

    bowlIsFilled = true;
    bowlCooldownUntil = now + ((CFG.meter && CFG.meter.bowlCooldownSec) || 8) * 1000;
    syncRailTrack();
    bowlKibbleEl.classList.add('is-full');
    AudioEngine.playSfx('kibblePour');

    // Vallende brokjes-particles in het witte bakje
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        if (currentRoom !== 'keuken') return;
        spawnParticle('•', 82 + Math.random() * 5, 55 + Math.random() * 2, {
          size: 16,
          color: '#8f5527',
          dur: 0.65,
        });
      }, i * 90);
    }

    if (!fromJar) {
      AudioEngine.playMeow('long');
    }

    const bowlPos = CFG.rooms.keuken.bowlPos;
    poekie.busyUntil = now + 4200;
    walkTo(bowlPos.x, bowlPos.y, {
      speed: 38,
      onArrive: () => {
        if (currentRoom !== 'keuken') {
          bowlIsFilled = false;
          bowlKibbleEl.classList.remove('is-full');
          return;
        }
        poekie.facingLeft = false;
        setPose('eat');
        updatePoekieTransform();
        AudioEngine.playClip('crunch');

        for (let i = 0; i < 4; i++) {
          setTimeout(() => {
            if (currentRoom !== 'keuken') return;
            spawnParticle(i % 2 === 0 ? '♥' : '✨', 82 + (Math.random() - 0.5) * 8, 56, {
              size: 16,
              color: i % 2 === 0 ? '#e2555a' : '#e6a844',
              dur: 1.0,
            });
          }, i * 320);
        }

        setTimeout(() => {
          bowlIsFilled = false;
          bowlKibbleEl.classList.remove('is-full');
          if (poekie.pose === 'eat') setPose('sit');
          AudioEngine.playMeow('happy');
          showSpeech(pick(CFG.speech.bowl), 2800, { priority: 'high' });
          addMeter((CFG.meter && CFG.meter.bowlFillPercent) || 12);
          unlockTreasure('bakje');
          scheduleNextAi(3800);
        }, 1650);
      },
    });
  }

  function spawnDecoButterfly(xPct, yPct) {
    const el = document.createElement('div');
    el.className = 'floor-item item-butterfly-deco';
    el.style.left = `${xPct}%`;
    el.style.top = `${yPct}%`;
    el.innerHTML = '<img src="assets/img/item-vlinder.png" alt="" draggable="false" />';
    itemsLayer.appendChild(el);
    setTimeout(() => el.remove(), 2900);
  }

  function spawnSwatButterfly(xPct, yPct, dxPx) {
    const el = document.createElement('div');
    el.className = 'floor-item item-butterfly-swat';
    el.style.left = `${xPct}%`;
    el.style.top = `${yPct}%`;
    el.style.setProperty('--swat-dx', `${dxPx}px`);
    el.innerHTML = '<img src="assets/img/item-vlinder.png" alt="" draggable="false" />';
    itemsLayer.appendChild(el);
    setTimeout(() => el.remove(), 2300);
  }

  // ============================================================================
  // PETTING, BELLY SCRATCHES & BELLY TRAP
  //   - Kop & rug (bovenste 65%): eindeloos spinnen & aaien
  //   - Buik (onderste 35%): korte buikkriebels zijn heerlijk (+meter & vonkjes),
  //     maar >1,25s achter elkaar triggert de speelse buikval!
  // ============================================================================
  function clearBellyClasses() {
    poekieActor.classList.remove('is-belly-scratch', 'is-belly-warning');
  }

  function handlePetStart(e, zone) {
    if (!started || minigame.active || twinkel.active) return;
    e.stopPropagation();

    // If Poekie holds the key/envelope surprise, tapping picks up the golden key!
    if (poekie.pose === 'envelope') {
      pickUpKey();
      return;
    }

    petInput.active = true;
    petInput.pointerId = e.pointerId;
    petInput.zone = zone;
    petInput.downX = e.clientX;
    petInput.downY = e.clientY;
    petInput.downTime = performance.now();
    petInput.totalDist = 0;
    petInput.lastX = e.clientX;
    petInput.lastY = e.clientY;
    petInput.lastMoveTime = petInput.downTime;
    petInput.headTravel = 0;
    petInput.bellyTravel = 0;
    petInput.bellyRubMs = 0;

    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
  }

  function handlePetMove(e) {
    if (!petInput.active || e.pointerId !== petInput.pointerId) return;
    if (minigame.active || poekie.pose === 'envelope') return;
    e.stopPropagation();

    const now = performance.now();
    const dx = e.clientX - petInput.lastX;
    const dy = e.clientY - petInput.lastY;
    const dist = Math.hypot(dx, dy);
    const dtMs = Math.min(120, now - petInput.lastMoveTime);

    petInput.lastX = e.clientX;
    petInput.lastY = e.clientY;
    petInput.lastMoveTime = now;
    petInput.totalDist += dist;

    if (dist < 1.5) return; // Requires actual back-and-forth motion, not holding still!

    if (petInput.zone === 'head') {
      clearBellyClasses();
      if (yarn.active) {
      updateYarnPhysics(dt, now);
    }

    if (poekie.moving) {
        poekie.moving = false;
        poekie.onArrive = null;
      }

      if (poekie.pose !== 'purr' && poekie.pose !== 'bellyup') {
        setPose('purr');
        AudioEngine.setPurr(true);
        if (now - petInput.lastPetMeowAt > 10000) {
          petInput.lastPetMeowAt = now;
          AudioEngine.playMeow('happy', { volScale: 0.85 });
        }
      } else if (poekie.pose === 'bellyup') {
        AudioEngine.setPurr(true);
      }

      petInput.headTravel += dist;
      if (petInput.headTravel >= 52) {
        petInput.headTravel = 0;
        const symbol = Math.random() < 0.75 ? '♥' : '♪';
        spawnParticle(symbol, poekie.x + (Math.random() - 0.5) * 14, poekie.y - 16, {
          size: symbol === '♥' ? 20 : 18,
          color: symbol === '♥' ? '#e55b66' : '#d68a27',
          dur: 1.2,
        });
        AudioEngine.playSfx('heart');

        // Soft brake around 40% if Evi has only petted so far (encourages visiting Kitchen/Garden)
        const onlyPetted = state.stats.treatsGiven === 0 && state.stats.roomsVisited.length <= 1;
        if (onlyPetted && state.meter >= CFG.meter.petSoftCap && state.meter < 99) {
          addMeter(0.6, { fromPetting: true });
          if (!petInput.hintShown) {
            petInput.hintShown = true;
            showSpeech(pick(CFG.speech.petExploreHint), 3800, { priority: 'high' });
          }
        } else {
          addMeter(CFG.meter.petStepPercent, { fromPetting: true });
          showSpeech(pick(CFG.speech.pet), 2600, { isPet: true });
        }
      }

      clearTimeout(petInput.stopPurrTimer);
      petInput.stopPurrTimer = setTimeout(() => {
        AudioEngine.setPurr(false);
        clearBellyClasses();
        if (poekie.pose === 'purr') setPose('sit');
        scheduleNextAi(3600);
      }, 450);
    } else if (petInput.zone === 'belly') {
      if (now < petInput.bellyCooldownUntil) return;

      if (yarn.active) {
      updateYarnPhysics(dt, now);
    }

    if (poekie.moving) {
        poekie.moving = false;
        poekie.onArrive = null;
      }

      const isBellyUp = poekie.pose === 'bellyup';

      // Blij spinnen — als ze op haar rug ligt, blijft ze op haar rug liggen!
      if (!isBellyUp && poekie.pose !== 'purr') {
        setPose('purr');
      }
      AudioEngine.setPurr(true);
      if (now - petInput.lastPetMeowAt > 5500) {
        petInput.lastPetMeowAt = now;
        AudioEngine.playMeow('happy', { volScale: 0.85 });
      }

      const trapMs = isBellyUp
        ? (CFG.meter.bellyUpTrapMs || 2200)
        : (CFG.meter.bellyTrapMs || 1250);
      petInput.bellyRubMs += dtMs;

      if (petInput.bellyRubMs >= trapMs * 0.76) {
        // Subtiele waarschuwing net voordat de buikval dichtklapt
        poekieActor.classList.remove('is-belly-scratch');
        poekieActor.classList.add('is-belly-warning');
      } else {
        poekieActor.classList.remove('is-belly-warning');
        poekieActor.classList.add('is-belly-scratch');
      }

      petInput.bellyTravel += dist;
      if (petInput.bellyTravel >= 44) {
        petInput.bellyTravel = 0;
        const symbol = isBellyUp ? (Math.random() < 0.5 ? '💛' : '♥') : (Math.random() < 0.5 ? '✨' : '💛');
        spawnParticle(symbol, poekie.x + (Math.random() - 0.5) * 14, poekie.y - 7, {
          size: 19,
          color: symbol === '♥' ? '#e55b66' : '#f2a93b',
          dur: 1.05,
        });
        AudioEngine.playSfx('heart');

        const onlyPetted = state.stats.treatsGiven === 0 && state.stats.roomsVisited.length <= 1;
        const baseStep = isBellyUp ? (CFG.meter.bellyUpScratchPercent || 2) : (CFG.meter.bellyScratchPercent || 1.5);
        const step = (onlyPetted && state.meter >= CFG.meter.petSoftCap && state.meter < 99) ? 0.5 : baseStep;
        addMeter(step, { fromPetting: true });

        if (CFG.speech.bellyScratch && CFG.speech.bellyScratch.length) {
          showSpeech(pick(CFG.speech.bellyScratch), 2400, { isPet: true });
        }
      }

      clearTimeout(petInput.stopPurrTimer);
      petInput.stopPurrTimer = setTimeout(() => {
        AudioEngine.setPurr(false);
        clearBellyClasses();
        petInput.bellyRubMs = 0;
        if (poekie.pose === 'purr') setPose('sit');
        scheduleNextAi(3800);
      }, 450);

      // Na het maximale geduld achter elkaar op haar buik kriebelen: DE BUIKVAL!
      if (petInput.bellyRubMs >= trapMs) {
        triggerBellyTrap();
      }
    }
  }

  function handlePetEnd(e) {
    if (!petInput.active || e.pointerId !== petInput.pointerId) return;
    const elapsed = performance.now() - petInput.downTime;
    const wasQuickTap = petInput.totalDist < 14 && elapsed < 320;

    petInput.active = false;
    petInput.pointerId = null;
    petInput.zone = null;
    petInput.bellyRubMs = 0;
    clearTimeout(petInput.stopPurrTimer);
    clearBellyClasses();
    AudioEngine.setPurr(false);

    if (wasQuickTap && poekie.pose !== 'envelope') {
      // Korte tik op Poekie: ze rolt speels op haar rug voor buikkriebels (of springt weer overeind)!
      if (poekie.pose === 'bellyup') {
        setPose('sit');
        AudioEngine.playMeow('short');
        scheduleNextAi(3800);
      } else {
        rollOntoBack(false);
      }
      return;
    }

    if (poekie.pose === 'purr') {
      setPose('sit');
      scheduleNextAi(3400);
    }
  }

  function triggerBellyTrap() {
    petInput.active = false;
    petInput.bellyRubMs = 0;
    petInput.bellyCooldownUntil = performance.now() + 2600;
    clearTimeout(petInput.stopPurrTimer);
    clearBellyClasses();
    AudioEngine.setPurr(false);

    // Shake + sound + haptic + speech + sprint across room!
    poekieActor.classList.remove('is-belly-swipe');
    void poekieActor.offsetWidth;
    poekieActor.classList.add('is-belly-swipe');
    AudioEngine.playClip('hiss');
    vibrate(15);
    showSpeech(pick(CFG.speech.bellyTrap), 3000, { priority: 'high' });
    spawnParticle('🐾', poekie.x, poekie.y - 12, { size: 22, color: '#d9534f', dur: 0.9 });

    state.stats.bellyTraps = (state.stats.bellyTraps || 0) + 1;
    saveState();
    unlockTreasure('pleister');

    const b = CFG.rooms[currentRoom].walkBounds;
    const fleeX = poekie.x < 50 ? b.xMax - 4 : b.xMin + 4;
    const fleeY = clamp(poekie.y + (Math.random() - 0.5) * 8, b.yMin, b.yMax);

    setTimeout(() => {
      poekieActor.classList.remove('is-belly-swipe');
      walkTo(fleeX, fleeY, {
        speed: 52,
        onArrive: () => {
          poekie.facingLeft = fleeX > 50;
          setPose('sit');
          updatePoekieTransform();
          scheduleNextAi(3800);
        },
      });
    }, 340);
  }

  // ============================================================================
  // BOTTOM BAR ACTIONS (Snoepje, Spelen/Wol/Tuin-minigame, Cadeau)
  // ============================================================================
  function setActiveTool(tool) {
    activeTool = tool;
    [actPet, actTreat, actPlay].forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.action === tool);
    });
  }

  function updateCooldownUi() {
    const now = performance.now();
    const rem = Math.ceil((treatCooldownUntil - now) / 1000);
    if (rem > 0) {
      treatCooldownEl.textContent = `${rem}s`;
      treatCooldownEl.classList.remove('is-hidden');
      actTreat.classList.add('is-on-cooldown');
    } else {
      treatCooldownEl.classList.add('is-hidden');
      actTreat.classList.remove('is-on-cooldown');
    }
  }

  function tossTreat(targetX = null, targetY = null, opts = {}) {
    const { freeBonus = false } = opts;
    if (poekie.pose === 'envelope') {
      pickUpKey();
      return;
    }

    const now = performance.now();
    if (!freeBonus && now < treatCooldownUntil) {
      AudioEngine.playSfx('locked');
      showSpeech(pick(CFG.speech.treatCooldown), 2000, { priority: 'high' });
      return;
    }

    if (!freeBonus) {
      treatCooldownUntil = now + CFG.meter.treatCooldownSec * 1000;
      updateCooldownUi();
    }

    // Snoepjes kunnen nu in élke kamer gegeven worden!
    const b = CFG.rooms[currentRoom].walkBounds;
    const tx = targetX !== null ? clamp(targetX, b.xMin + 4, b.xMax - 4) : (b.xMin + 8 + Math.random() * (b.xMax - b.xMin - 16));
    const ty = targetY !== null ? clamp(targetY, b.yMin + 2, b.yMax - 2) : (b.yMin + 4 + Math.random() * (b.yMax - b.yMin - 8));

    const itemEl = document.createElement('div');
    itemEl.className = 'floor-item item-treat';
    itemEl.style.left = `${tx}%`;
    itemEl.style.top = `${ty}%`;
    itemEl.innerHTML = '<img src="assets/img/item-snoepje.png" alt="" draggable="false" />';
    itemsLayer.appendChild(itemEl);

    AudioEngine.playSfx('tap');
    AudioEngine.playMeow('short');
    showSpeech(pick(CFG.speech.treatToss), 1800);
    poekie.busyUntil = now + 4500;

    walkTo(tx > poekie.x ? tx - 7 : tx + 7, ty, {
      speed: 38,
      onArrive: () => {
        poekie.facingLeft = tx < poekie.x;
        setPose('eat');
        updatePoekieTransform();
        AudioEngine.playClip('crunch');

        // Crumb & heart particles
        for (let i = 0; i < 4; i++) {
          setTimeout(() => {
            spawnParticle(i % 2 === 0 ? '✨' : '♥', tx + (Math.random() - 0.5) * 10, ty - 6, {
              size: 16,
              color: i % 2 === 0 ? '#e3a64b' : '#e2555a',
              dur: 1.0,
            });
          }, i * 240);
        }

        setTimeout(() => {
          itemEl.remove();
          if (poekie.pose === 'eat') setPose('sit');
          AudioEngine.playMeow('happy');
          showSpeech(pick(CFG.speech.treatEat), 2600);
          state.stats.treatsGiven = (state.stats.treatsGiven || 0) + 1;
          saveState();
          addMeter(CFG.meter.treatPercent);
          if (state.stats.treatsGiven >= 3) {
            unlockTreasure('visje');
          }
          scheduleNextAi(3600);
        }, 1250);
      },
    });
  }

  function clearYarnBall() {
    yarn.active = false;
    yarn.dragging = false;
    yarn.pointerId = null;
    yarn.vx = 0;
    yarn.vy = 0;
    yarn.catches = 0;
    if (yarn.el) {
      yarn.el.remove();
      yarn.el = null;
    }
  }

  function renderYarnBall() {
    if (!yarn.el) return;
    yarn.el.style.left = `${yarn.x}%`;
    yarn.el.style.top = `${yarn.y}%`;
    yarn.el.style.setProperty('--yarn-rot', `${yarn.rot.toFixed(1)}deg`);
  }

  function spawnYarnBall(startX, startY) {
    clearYarnBall();
    const b = CFG.rooms[currentRoom].walkBounds;
    yarn.x = clamp(startX, b.xMin + 4, b.xMax - 4);
    yarn.y = clamp(startY, b.yMin + 3, b.yMax - 3);
    yarn.vx = 0;
    yarn.vy = 0;
    yarn.rot = 0;
    yarn.active = true;
    yarn.catches = 0;
    yarn.lastInteractAt = performance.now();
    yarn.chaseCooldownUntil = performance.now() + 260;

    const el = document.createElement('div');
    el.className = 'floor-item item-yarn';
    el.setAttribute('aria-label', 'Bolletje wol — sleep of gooi om met Poekie te spelen');
    el.innerHTML = '<img src="assets/img/item-wol.png" alt="" draggable="false" />';

    // Vastpakken & wegslingeren (flick-physics!)
    el.addEventListener('pointerdown', (e) => {
      if (!yarn.active || minigame.active || twinkel.active) return;
      e.preventDefault();
      e.stopPropagation();
      yarn.dragging = true;
      yarn.pointerId = e.pointerId;
      yarn.vx = 0;
      yarn.vy = 0;
      yarn.history = [];
      yarn.lastInteractAt = performance.now();
      el.classList.add('is-dragging');
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      AudioEngine.playSfx('tap');
    });

    el.addEventListener('pointermove', (e) => {
      if (!yarn.dragging || e.pointerId !== yarn.pointerId) return;
      e.preventDefault();
      e.stopPropagation();
      const rect = playfieldEl.getBoundingClientRect();
      const bounds = CFG.rooms[currentRoom].walkBounds;
      const nx = clamp(((e.clientX - rect.left) / rect.width) * 100, bounds.xMin - 4, bounds.xMax + 4);
      const ny = clamp(((e.clientY - rect.top) / rect.height) * 100, bounds.yMin - 8, bounds.yMax + 2);
      const dx = nx - yarn.x;
      yarn.x = nx;
      yarn.y = ny;
      yarn.rot += dx * 6;
      const t = performance.now();
      yarn.lastInteractAt = t;
      yarn.history.push({ x: nx, y: ny, t });
      if (yarn.history.length > 6) yarn.history.shift();
      renderYarnBall();
    });

    const releaseDrag = (e) => {
      if (!yarn.dragging || e.pointerId !== yarn.pointerId) return;
      yarn.dragging = false;
      yarn.pointerId = null;
      el.classList.remove('is-dragging');

      const now = performance.now();
      yarn.lastInteractAt = now;
      yarn.chaseCooldownUntil = now + 180;

      // Bereken gooi-snelheid uit laatste pointer-bewegingen
      if (yarn.history.length >= 2) {
        const first = yarn.history[0];
        const last = yarn.history[yarn.history.length - 1];
        const dtSec = Math.max(0.016, (last.t - first.t) / 1000);
        yarn.vx = clamp((last.x - first.x) / dtSec, -155, 155);
        yarn.vy = clamp((last.y - first.y) / dtSec, -110, 110);
      }
      // Zachte duw als iemand heel kort tikte op de bal zelf
      if (Math.hypot(yarn.vx, yarn.vy) < 14) {
        const dir = yarn.x < 50 ? 1 : -1;
        yarn.vx = dir * (55 + Math.random() * 35);
        yarn.vy = (Math.random() - 0.5) * 32;
      }
      AudioEngine.playSfx('yarnThrow');
    };

    el.addEventListener('pointerup', releaseDrag);
    el.addEventListener('pointercancel', releaseDrag);

    itemsLayer.appendChild(el);
    yarn.el = el;
    renderYarnBall();
  }

  function launchYarnTo(tx, ty) {
    const b = CFG.rooms[currentRoom].walkBounds;
    const clampedX = clamp(tx, b.xMin + 3, b.xMax - 3);
    const clampedY = clamp(ty, b.yMin + 2, b.yMax - 2);

    if (!yarn.active || !yarn.el) {
      spawnYarnBall(poekie.x, poekie.y - 3);
    }

    const dx = clampedX - yarn.x;
    const dy = clampedY - yarn.y;
    const dist = Math.hypot(dx, dy);
    const now = performance.now();
    yarn.lastInteractAt = now;
    yarn.chaseCooldownUntil = now + 180;

    if (dist < 4) {
      // Tik bijna op de bal -> geef een speelse stuit naar een andere kant!
      const dir = yarn.x < 50 ? 1 : -1;
      yarn.vx = dir * 72;
      yarn.vy = (Math.random() - 0.5) * 36;
    } else {
      // Snelheid zo gekozen dat de bal mooi uitrolt richting de getikte plek
      const speedScale = 1.95;
      yarn.vx = clamp(dx * speedScale, -145, 145);
      yarn.vy = clamp(dy * speedScale, -100, 100);
    }

    yarn.el.classList.remove('is-tossed');
    void yarn.el.offsetWidth;
    yarn.el.classList.add('is-tossed');
    AudioEngine.playSfx('yarnThrow');
  }

  function updateYarnPhysics(dt, now) {
    if (!yarn.active || !yarn.el) return;
    if (minigame.active || twinkel.active || poekie.pose === 'envelope') {
      clearYarnBall();
      return;
    }

    const b = CFG.rooms[currentRoom].walkBounds;

    if (!yarn.dragging) {
      yarn.x += yarn.vx * dt;
      yarn.y += yarn.vy * dt;

      // Vloerwrijving
      const damping = Math.pow(0.16, dt);
      yarn.vx *= damping;
      yarn.vy *= damping;

      // Stuiteren tegen de randen van de kamer
      let bounced = false;
      if (yarn.x < b.xMin + 2) {
        yarn.x = b.xMin + 2;
        yarn.vx = Math.abs(yarn.vx) * 0.72;
        bounced = true;
      } else if (yarn.x > b.xMax - 2) {
        yarn.x = b.xMax - 2;
        yarn.vx = -Math.abs(yarn.vx) * 0.72;
        bounced = true;
      }
      if (yarn.y < b.yMin + 1) {
        yarn.y = b.yMin + 1;
        yarn.vy = Math.abs(yarn.vy) * 0.72;
        bounced = true;
      } else if (yarn.y > b.yMax - 1) {
        yarn.y = b.yMax - 1;
        yarn.vy = -Math.abs(yarn.vy) * 0.72;
        bounced = true;
      }
      if (bounced && Math.hypot(yarn.vx, yarn.vy) > 16) {
        AudioEngine.playSfx('yarnBounce');
      }

      const speed = Math.hypot(yarn.vx, yarn.vy);
      if (speed < 1.2) {
        yarn.vx = 0;
        yarn.vy = 0;
      } else {
        yarn.rot += yarn.vx * dt * 8.5;
      }

      renderYarnBall();

      // Poekie jaagt actief op het bolletje wol!
      const distToPoekie = Math.hypot(yarn.x - poekie.x, yarn.y - poekie.y);
      if (now >= yarn.chaseCooldownUntil && !petInput.active) {
        if (distToPoekie <= 9.5) {
          // Poekie heeft het bolletje te pakken en tikt het speels terug door de kamer!
          poekie.moving = false;
          poekie.onArrive = null;
          flashPawPose(380);
          triggerPounce();
          vibrate(12);
          AudioEngine.playSfx('catch');

          yarn.catches += 1;
          yarn.lastInteractAt = now;
          yarn.chaseCooldownUntil = now + 950;

          // Sla de bal richting de andere kant van de kamer
          const awayX = poekie.x < 50 ? (58 + Math.random() * 34) : -(58 + Math.random() * 34);
          const awayY = (Math.random() - 0.5) * 44;
          yarn.vx = awayX;
          yarn.vy = awayY;

          yarn.el.classList.remove('is-tossed');
          void yarn.el.offsetWidth;
          yarn.el.classList.add('is-tossed');

          spawnParticle(yarn.catches % 2 === 0 ? '♥' : '🐾', yarn.x, yarn.y - 8, {
            size: 19,
            color: yarn.catches % 2 === 0 ? '#e2555a' : '#f29f4b',
            dur: 1.0,
          });

          if (yarn.catches === 1 || yarn.catches % 2 === 0) {
            AudioEngine.playMeow(yarn.catches % 3 === 0 ? 'happy' : 'short');
          }
          if (yarn.catches >= 3) {
            unlockTreasure('wol');
          }
          if (yarn.catches % 3 === 0) {
            showSpeech(pick(CFG.speech.yarn), 2500);
          }

          if (now >= yarn.meterCooldownUntil) {
            yarn.meterCooldownUntil = now + 2600;
            addMeter(4);
          }
        } else if (distToPoekie > 9.5) {
          // Blijf Poekie's doel soepel bijsturen naar de rollende wolbal
          poekie.targetX = clamp(yarn.x, b.xMin, b.xMax);
          poekie.targetY = clamp(yarn.y, b.yMin, b.yMax);
          poekie.speed = speed > 22 ? 48 : 36;
          poekie.facingLeft = poekie.targetX < poekie.x;
          if (!poekie.moving) {
            poekie.moving = true;
            poekie.onArrive = null;
            AudioEngine.setPurr(false);
            setPose('walk');
          }
        }
      }
    }

    // Ruim het bolletje rustig op na 15s zonder interactie
    if (now - yarn.lastInteractAt > 15000 && !yarn.dragging && Math.hypot(yarn.vx, yarn.vy) < 2) {
      clearYarnBall();
      if (poekie.pose === 'walk') setPose('sit');
      scheduleNextAi(3200);
    }
  }

  function tossYarn() {
    if (poekie.pose === 'envelope') {
      pickUpKey();
      return;
    }

    const b = CFG.rooms[currentRoom].walkBounds;
    const rx = poekie.x < 50
      ? (b.xMin + (b.xMax - b.xMin) * (0.58 + Math.random() * 0.34))
      : (b.xMin + (b.xMax - b.xMin) * (0.08 + Math.random() * 0.34));
    const ry = b.yMin + 4 + Math.random() * (b.yMax - b.yMin - 8);

    if (!yarn.active) {
      spawnYarnBall(poekie.x, poekie.y - 3);
      showSpeech('Gooi of tik waar het bolletje wol heen mag! 🧶', 3200, { priority: 'high' });
    }
    launchYarnTo(rx, ry);
  }

  // ============================================================================
  // TUIN-MINIGAME (30 seconden Vlinder / Laser jacht)
  // ============================================================================
  function getBestRecord(isDroomvlucht = false) {
    if (isDroomvlucht) {
      const creator = CFG.minigame.creatorDroomvluchtRecord || { name: CFG.minigame.creatorRecord.name, score: 12 };
      const best = state.droomvluchtBest || 0;
      if (best > creator.score) {
        return { name: CFG.recipientName, score: best, isPersonal: true, creator };
      }
      return { name: creator.name, score: creator.score, isPersonal: false, creator };
    }
    const creator = CFG.minigame.creatorRecord;
    if (state.personalBest > creator.score) {
      return { name: CFG.recipientName, score: state.personalBest, isPersonal: true, creator };
    }
    return { name: creator.name, score: creator.score, isPersonal: false, creator };
  }

  function startMinigame() {
    if (currentRoom !== 'tuin') {
      switchRoom('tuin');
    }
    if (minigame.active) return;

    minigame.active = true;
    minigame.droomvlucht = isEveningActive();
    minigame.lastResultKind = 'tuin';
    minigame.score = 0;
    minigame.timeLeft = minigame.droomvlucht
      ? (CFG.minigame.droomvluchtDurationSeconds || 15)
      : CFG.minigame.durationSeconds;
    itemsLayer.innerHTML = '';
    mgResultOverlay.classList.add('is-hidden');
    mgHud.classList.remove('is-hidden');

    const best = getBestRecord(minigame.droomvlucht);
    mgTimerEl.textContent = minigame.timeLeft;
    mgModeIconEl.textContent = minigame.droomvlucht ? '🧚' : '🦋';
    mgScoreEl.textContent = '0';
    mgRecordLabelEl.textContent = `Record ${best.name}: ${best.score}`;

    AudioEngine.playSfx(minigame.droomvlucht ? 'shootingStar' : 'twinkle');
    showSpeech(
      pick(minigame.droomvlucht ? CFG.speech.droomvluchtStart : CFG.speech.minigameStart),
      2600,
      { priority: 'high' }
    );

    spawnMinigameTarget();

    minigame.intervalId = setInterval(() => {
      minigame.timeLeft -= 1;
      mgTimerEl.textContent = Math.max(0, minigame.timeLeft);
      if (minigame.timeLeft <= 0) {
        stopMinigame(true);
      }
    }, 1000);
  }

  function spawnMinigameTarget() {
    if (!minigame.active) return;
    clearTimeout(minigame.spawnTimerId);

    // Clear previous expired targets
    minigame.activeTargets.forEach((t) => t.remove());
    minigame.activeTargets.clear();

    const b = CFG.rooms.tuin.walkBounds;
    const x = b.xMin + 4 + Math.random() * (b.xMax - b.xMin - 8);

    let kind = 'butterfly';
    if (minigame.droomvlucht) {
      kind = Math.random() < 0.22 ? 'star' : 'firefly';
    } else {
      kind = Math.random() < 0.6 ? 'butterfly' : 'laser';
    }

    // In Droomvlucht mogen vuurvliegjes en vallende sterren ook lekker hoog zweven!
    const isHighTarget = minigame.droomvlucht && (kind === 'star' ? Math.random() < 0.75 : Math.random() < 0.5);
    const y = isHighTarget
      ? (42 + Math.random() * 16)
      : (b.yMin + 1 + Math.random() * (b.yMax - b.yMin - 5));

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.style.left = `${x}%`;
    btn.style.top = `${y}%`;

    if (kind === 'star') {
      btn.className = 'mg-target mg-target-star';
      btn.setAttribute('aria-label', 'Vang vallende ster (+3 bonus)');
      btn.innerHTML = '<span class="shooting-star-core">🌠</span>';
    } else if (kind === 'firefly') {
      btn.className = 'mg-target mg-target-firefly';
      btn.setAttribute('aria-label', 'Vang Droomvlucht vuurvliegje');
      btn.innerHTML = '<span class="firefly-core"></span>';
    } else if (kind === 'butterfly') {
      btn.className = 'mg-target mg-target-butterfly';
      btn.setAttribute('aria-label', 'Vang vlinder');
      btn.innerHTML = '<img src="assets/img/item-vlinder.png" alt="" draggable="false" />';
    } else {
      btn.className = 'mg-target mg-target-laser';
      btn.setAttribute('aria-label', 'Vang laserstip');
      btn.innerHTML = '<span class="laser-dot-core"></span>';
    }

    const onCatch = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!minigame.active || !btn.isConnected) return;

      btn.remove();
      minigame.activeTargets.delete(btn);
      clearTimeout(minigame.spawnTimerId);

      const pts = kind === 'star' ? (CFG.minigame.shootingStarPoints || 3) : 1;
      minigame.score += pts;
      mgScoreEl.textContent = minigame.score;
      vibrate(kind === 'star' ? 25 : 15);

      if (kind === 'star') {
        AudioEngine.playSfx('shootingStar');
        spawnParticle(`+${pts} ✨`, x, y - 5, { size: 24, color: '#ffcf48', dur: 1.1 });
        spawnParticle('🌟', x + 6, y - 3, { size: 20, color: '#fff0a6', dur: 1.0 });
      } else if (kind === 'firefly') {
        AudioEngine.playSfx('firefly');
        spawnParticle('+1', x, y - 5, { size: 22, color: '#ffe47a', dur: 0.85 });
        spawnParticle('✨', x + 4, y - 3, { size: 17, color: '#a8e6ff', dur: 0.9 });
      } else {
        AudioEngine.playSfx('catch');
        spawnParticle('+1', x, y - 5, { size: 22, color: '#e65b3c', dur: 0.85 });
        spawnParticle('✨', x + 4, y - 3, { size: 17, color: '#f7c548', dur: 0.9 });
      }

      // Poekie sprint eronder en springt met uitgestrekt pootje omhoog bij hoge vuurvliegjes/sterren!
      const destY = isHighTarget ? b.yMin : y;
      walkTo(x, destY, {
        speed: 72,
        onArrive: () => {
          if (isHighTarget) {
            triggerButterflySwatAnim();
            spawnParticle('🐾', x, destY - 18, { size: 19, color: '#ffe57f', dur: 0.85 });
          } else {
            flashPawPose(420);
            triggerPounce();
          }
        },
      });

      // Phase A integration: each catch adds +5% to Knuffelmeter!
      if (state.meter < 100) {
        addMeter(CFG.minigame.meterPerCatch);
      }

      // Spawn next target quickly (scales up pace slightly as score increases)
      const nextDelay = Math.max(130, 320 - minigame.score * 6);
      minigame.spawnTimerId = setTimeout(spawnMinigameTarget, nextDelay);
    };

    btn.addEventListener('pointerdown', onCatch);
    itemsLayer.appendChild(btn);
    minigame.activeTargets.add(btn);

    // Auto-relocate if player doesn't tap in time (gets faster with higher score)
    const baseLife = kind === 'star' ? 1850 : 2350;
    const lifetimeMs = Math.max(1050, baseLife - minigame.score * 44);
    minigame.spawnTimerId = setTimeout(() => {
      if (!minigame.active) return;
      spawnMinigameTarget();
    }, lifetimeMs);
  }

  function stopMinigame(showSummary) {
    minigame.active = false;
    clearInterval(minigame.intervalId);
    clearTimeout(minigame.spawnTimerId);
    minigame.activeTargets.forEach((t) => t.remove());
    minigame.activeTargets.clear();
    mgHud.classList.add('is-hidden');

    if (!showSummary) {
      if (pendingEnvelopeReveal) startEnvelopeReveal();
      return;
    }

    const score = minigame.score;
    const isDv = minigame.droomvlucht;
    const creator = isDv
      ? (CFG.minigame.creatorDroomvluchtRecord || { name: CFG.minigame.creatorRecord.name, score: 12 })
      : CFG.minigame.creatorRecord;
    const beatCreator = score > creator.score;

    let bestScore;
    if (isDv) {
      if (score > (state.droomvluchtBest || 0)) {
        state.droomvluchtBest = score;
        saveState();
      }
      bestScore = state.droomvluchtBest || 0;
    } else {
      if (score > state.personalBest) {
        state.personalBest = score;
        saveState();
      }
      bestScore = state.personalBest;
    }

    const trophyMin = (CFG.minigame && CFG.minigame.trophyMinScore) || 10;
    const earnedTrophy = score >= trophyMin;
    if (earnedTrophy) {
      unlockTreasure('trofee');
    }

    mgCloseBtn.textContent = 'Terug naar tuin';
    mgResultScore.textContent = String(score);
    if (beatCreator) {
      mgResultBadge.textContent = isDv ? 'DROOMVLUCHT RECORD!! 🏆' : 'NIEUW RECORD!! 🏆';
      mgResultTitle.textContent = `Je hebt ${creator.name} verslagen!`;
      mgResultSub.textContent = `Wat een kattenreflexen! Het oude record van ${creator.name} (${creator.score}) is verbroken. Jouw beste score is nu ${bestScore}!`;
      AudioEngine.playClip('tada');
      Confetti.burst(85);
    } else if (earnedTrophy) {
      mgResultBadge.textContent = isDv ? 'Droomvlucht gehaald! ✨' : 'Jacht-trofee verdiend! 🏆';
      mgResultTitle.textContent = 'Super gejaagd!';
      mgResultSub.textContent = `Je hebt de ${trophyMin}+ punten gehaald! Jouw beste score: ${bestScore} (record van ${creator.name}: ${creator.score}).`;
      AudioEngine.playClip('tada');
      Confetti.burst(55);
    } else {
      mgResultBadge.textContent = isDv ? 'Droomvlucht voorbij ✨' : 'Tijd is om!';
      mgResultTitle.textContent = score >= 6 ? 'Bijna daar!' : 'Goed geprobeerd!';
      mgResultSub.textContent = `Jouw beste score: ${bestScore}. Scoor minstens ${trophyMin} punten om de Jacht-trofee te verdienen!`;
      AudioEngine.playMeow('happy');
    }

    mgResultOverlay.classList.remove('is-hidden');
  }

  // ============================================================================
  // EFTELING: ZINGENDE SPROOKJESBOS-PADDENSTOEL (Tuin)
  // ============================================================================
  function handleMushroomClick() {
    if (!started || minigame.active) return;
    if (poekie.pose === 'envelope') {
      pickUpKey();
      return;
    }

    recordEasterEgg('paddenstoel');
    unlockTreasure('paddenstoel');
    AudioEngine.playSfx('mushroom');

    gardenMushroomBtn.classList.remove('is-singing');
    void gardenMushroomBtn.offsetWidth;
    gardenMushroomBtn.classList.add('is-singing');
    setTimeout(() => gardenMushroomBtn.classList.remove('is-singing'), 3000);

    // Floating musical notes out of the mushroom cap
    const notes = ['🎵', '🎶', '✨', '🎵', '🎶', '🍄'];
    notes.forEach((sym, i) => {
      setTimeout(() => {
        if (currentRoom !== 'tuin') return;
        spawnParticle(sym, 33 + (Math.random() - 0.5) * 10, 52, {
          size: 17,
          color: i % 2 === 0 ? '#ffe680' : '#ff8a80',
          dur: 1.35,
        });
      }, i * 380);
    });

    const lookPos = CFG.rooms.tuin.mushroomLookPos || { x: 38, y: 65 };
    walkTo(lookPos.x, lookPos.y, {
      speed: 22,
      onArrive: () => {
        poekie.facingLeft = true;
        setPose('sit');
        updatePoekieTransform();
        showSpeech(pick(CFG.speech.mushroom), 3400, { priority: 'high' });
        scheduleNextAi(5000);
      },
    });
  }

  // ============================================================================
  // EFTELING: KERSTBOOM-TOVERIJ (Woonkamer — Pardoes' Twinkelspel)
  // ============================================================================
  function clearTwinkelTimers() {
    twinkel.timers.forEach((id) => clearTimeout(id));
    twinkel.timers = [];
  }

  function flashOrb(orbIdx, durationMs = 460) {
    const el = twinkelOrbs[orbIdx];
    if (!el) return;
    el.classList.add('is-lit');
    AudioEngine.playOrbNote(orbIdx);

    const rect = el.getBoundingClientRect();
    const pfRect = playfieldEl.getBoundingClientRect();
    const xPct = ((rect.left + rect.width / 2 - pfRect.left) / pfRect.width) * 100;
    const yPct = ((rect.top + rect.height / 2 - pfRect.top) / pfRect.height) * 100;
    spawnParticle('✨', xPct, yPct - 2, { size: 17, color: '#fff3ad', dur: 0.85 });

    const t = setTimeout(() => el.classList.remove('is-lit'), durationMs);
    twinkel.timers.push(t);
  }

  function startTwinkelGame() {
    if (!started || currentRoom !== 'woonkamer') return;
    if (poekie.pose === 'envelope') {
      pickUpKey();
      return;
    }
    if (twinkel.active) return;

    clearTwinkelTimers();
    twinkel.active = true;
    twinkel.watching = true;
    twinkel.round = 1;
    twinkel.sequence = [];
    twinkel.stepIndex = 0;
    minigame.lastResultKind = 'twinkel';

    mgResultOverlay.classList.add('is-hidden');
    treeStarBtn.classList.add('is-hidden-game');
    twinkelLayer.classList.remove('is-hidden');
    twinkelHud.classList.remove('is-hidden');
    twBestEl.textContent = String(state.twinkelBest || 0);

    // Move Poekie comfortably to watch the Christmas tree
    const watchPos = CFG.rooms.woonkamer.treeLookPos || { x: 42, y: 74 };
    walkTo(Math.max(48, watchPos.x + 16), 76, {
      speed: 28,
      onArrive: () => {
        poekie.facingLeft = true;
        setPose('sit');
        updatePoekieTransform();
      },
    });

    AudioEngine.playSfx('twinkle');
    showSpeech(pick(CFG.speech.twinkelStart), 2400, { priority: 'high' });

    // Seed initial sequence (startLength - 1, then beginTwinkelRound adds 1)
    const startLen = (CFG.twinkelGame && CFG.twinkelGame.startLength) || 2;
    for (let i = 0; i < startLen - 1; i++) {
      twinkel.sequence.push(Math.floor(Math.random() * 4));
    }

    const t = setTimeout(() => beginTwinkelRound(), 650);
    twinkel.timers.push(t);
  }

  function beginTwinkelRound() {
    if (!twinkel.active) return;
    twinkel.watching = true;
    twinkel.stepIndex = 0;
    twinkel.sequence.push(Math.floor(Math.random() * 4));

    const maxRounds = (CFG.twinkelGame && CFG.twinkelGame.maxRounds) || 6;
    twRoundEl.textContent = `${twinkel.round}/${maxRounds}`;
    twStatusEl.textContent = 'Kijk goed...';
    twinkelLayer.classList.add('is-watching');

    const stepGap = Math.max(430, 660 - twinkel.round * 28);
    twinkel.sequence.forEach((orbIdx, i) => {
      const t = setTimeout(() => {
        if (!twinkel.active) return;
        flashOrb(orbIdx, Math.min(440, stepGap - 130));
      }, 360 + i * stepGap);
      twinkel.timers.push(t);
    });

    const readyT = setTimeout(() => {
      if (!twinkel.active) return;
      twinkel.watching = false;
      twinkelLayer.classList.remove('is-watching');
      twStatusEl.textContent = 'Jouw beurt! ✨';
    }, 360 + twinkel.sequence.length * stepGap + 120);
    twinkel.timers.push(readyT);
  }

  function handleOrbTap(orbIdx) {
    if (!twinkel.active || twinkel.watching) return;

    const expected = twinkel.sequence[twinkel.stepIndex];
    if (orbIdx === expected) {
      flashOrb(orbIdx, 280);
      vibrate(12);
      twinkel.stepIndex += 1;

      if (twinkel.stepIndex >= twinkel.sequence.length) {
        // Round cleared!
        twinkel.watching = true;
        twinkelLayer.classList.add('is-watching');
        const clearedRound = twinkel.round;
        twStatusEl.textContent = 'Magisch!! ✨';

        if (clearedRound > (state.twinkelBest || 0)) {
          state.twinkelBest = clearedRound;
          saveState();
          twBestEl.textContent = String(state.twinkelBest);
        }

        triggerPounce();
        treeSparklesEl.classList.add('is-active');
        setTimeout(() => treeSparklesEl.classList.remove('is-active'), 1100);

        if (state.meter < 100) {
          addMeter((CFG.twinkelGame && CFG.twinkelGame.meterPerRound) || 10);
        }

        const unlockAt = (CFG.twinkelGame && CFG.twinkelGame.unlockTreasureRound) || 4;
        const maxRounds = (CFG.twinkelGame && CFG.twinkelGame.maxRounds) || 6;
        if (clearedRound >= unlockAt) {
          unlockTreasure('toverster');
          if (clearedRound === unlockAt) Confetti.burst(55);
        }

        // Compleet na 8 rondes -> groot feest + beloningssnoepje voor Poekie!
        if (clearedRound >= maxRounds) {
          AudioEngine.playClip('tada');
          Confetti.burst(110);
          pendingTwinkelTreat = true;
          const winT = setTimeout(() => stopTwinkelGame(true, clearedRound, true), 700);
          twinkel.timers.push(winT);
          return;
        }

        if (clearedRound % 2 === 1) {
          showSpeech(pick(CFG.speech.twinkelWinRound), 2000);
        }

        twinkel.round += 1;
        const nextT = setTimeout(() => beginTwinkelRound(), 950);
        twinkel.timers.push(nextT);
      }
    } else {
      // Gentle mistake -> show friendly summary!
      const el = twinkelOrbs[orbIdx];
      if (el) {
        el.classList.add('is-wrong');
        setTimeout(() => el.classList.remove('is-wrong'), 340);
      }
      AudioEngine.playSfx('twinkelFail');
      vibrate(20);
      const reached = twinkel.round - 1;
      const t = setTimeout(() => stopTwinkelGame(true, reached, false), 380);
      twinkel.timers.push(t);
    }
  }

  function stopTwinkelGame(showSummary, clearedRounds = 0, completedAll = false) {
    twinkel.active = false;
    twinkel.watching = false;
    clearTwinkelTimers();
    twinkelOrbs.forEach((o) => o.classList.remove('is-lit', 'is-wrong'));
    twinkelLayer.classList.add('is-hidden');
    twinkelLayer.classList.remove('is-watching');
    twinkelHud.classList.add('is-hidden');
    treeStarBtn.classList.remove('is-hidden-game');

    if (!showSummary) {
      if (pendingEnvelopeReveal) startEnvelopeReveal();
      return;
    }

    const unlockAt = (CFG.twinkelGame && CFG.twinkelGame.unlockTreasureRound) || 4;
    const maxRounds = (CFG.twinkelGame && CFG.twinkelGame.maxRounds) || 6;
    mgCloseBtn.textContent = completedAll ? 'Geef Poekie haar beloning 🐟' : 'Terug naar woonkamer';

    if (completedAll) {
      mgResultBadge.textContent = `GEHAALD!! ${maxRounds}/${maxRounds} ✨`;
      mgResultTitle.textContent = 'Meester-Tovenaar!';
      mgResultScore.textContent = `${maxRounds}/${maxRounds} ✨`;
      mgResultSub.textContent = `Alle ${maxRounds} betoveringen voltooid! Je hebt De Toverster verdiend en Poekie krijgt een extra lekker snoepje!`;
    } else {
      mgResultBadge.textContent = 'Kerstboom-Toverij ✨';
      mgResultTitle.textContent = clearedRounds >= 4 ? 'Super getoverd!' : 'Goed getoverd!';
      mgResultScore.textContent = `${clearedRounds}/${maxRounds}`;
      mgResultSub.textContent = `Jouw beste reeks: ${state.twinkelBest || 0}/${maxRounds} rondes. Speel alle ${maxRounds} rondes uit om De Toverster en een bonus-snoepje te verdienen!`;
    }
    mgResultOverlay.classList.remove('is-hidden');
  }

  // ============================================================================
  // UI BINDINGS & INITIALIZATION
  // ============================================================================
  function hydrateFromConfig() {
    $('welcome-title').textContent = CFG.welcome.title;
    $('welcome-subtitle').textContent = CFG.welcome.subtitle;
    btnEnter.textContent = `${CFG.welcome.buttonText} 🐾`;

    $('gift-title').textContent = CFG.gift.title;
    const giftBody = $('gift-body');
    giftBody.innerHTML = '';
    CFG.gift.paragraphs.forEach((p) => {
      const el = document.createElement('p');
      el.textContent = p;
      giftBody.appendChild(el);
    });

    if (CFG.gift.image) {
      $('gift-image').src = CFG.gift.image;
      $('gift-caption').textContent = CFG.gift.imageCaption || '';
      $('gift-figure').classList.remove('is-hidden');
    }
    $('gift-signature').textContent = CFG.gift.signature;
    BirthdayMusic.syncUi();

    soundIconEl.textContent = state.muted ? '🔇' : '🔊';
    renderMeter();
    renderTreasureUi();
    applyTheme();
  }

  function bindEvents() {
    // Enter button (unlocks audio + starts preloading)
    btnEnter.addEventListener('click', () => {
      AudioEngine.unlock();
      preloadAssets();
      started = true;
      welcomeOverlay.classList.add('is-hidden');
      AudioEngine.playMeow('greet', { force: true });
      showSpeech(pick(CFG.speech.greet), 3400, { priority: 'high' });
      scheduleNextAi(4200);

      // If returning with 100% unlocked but key not yet picked up, deliver the golden key!
      if (state.giftUnlocked && !state.keyFound) {
        setTimeout(() => startEnvelopeReveal(), 900);
      }
    });

    // Room tabs
    roomTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        if (!started) return;
        switchRoom(tab.dataset.room);
      });
    });

    // Top bar icon buttons
    btnSound.addEventListener('click', () => {
      state.muted = !state.muted;
      saveState();
      soundIconEl.textContent = state.muted ? '🔇' : '🔊';
      if (state.muted) {
        AudioEngine.stopAll();
        BirthdayMusic.stop();
      } else {
        AudioEngine.playSfx('tap');
        if (poekie.pose === 'sleep') AudioEngine.setPurr(true, 0.52);
      }
    });

    btnTheme.addEventListener('click', () => {
      const eveningNow = isEveningActive();
      state.themeOverride = eveningNow ? 'day' : 'evening';
      saveState();
      applyTheme();
      AudioEngine.playSfx('tap');
    });

    btnTreasure.addEventListener('click', () => {
      AudioEngine.playSfx('tap');
      btnTreasure.classList.remove('has-pulse');
      treasureToast.classList.add('is-hidden');
      resetConfirmBox.classList.add('is-hidden');
      renderTreasureUi();
      treasureModal.classList.remove('is-hidden');
    });

    treasureToast.addEventListener('click', () => {
      treasureToast.classList.add('is-hidden');
      btnTreasure.classList.remove('has-pulse');
      resetConfirmBox.classList.add('is-hidden');
      renderTreasureUi();
      treasureModal.classList.remove('is-hidden');
    });

    btnResetGame.addEventListener('click', () => {
      AudioEngine.playSfx('tap');
      resetConfirmBox.classList.toggle('is-hidden');
    });

    btnResetNo.addEventListener('click', () => {
      AudioEngine.playSfx('tap');
      resetConfirmBox.classList.add('is-hidden');
    });

    btnResetYes.addEventListener('click', () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      window.location.reload();
    });

    // Modal close buttons & backdrop clicks
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioEngine.playSfx('tap');
        const id = btn.dataset.close;
        if (id === 'gift-modal') closeGiftModal();
        else $(id).classList.add('is-hidden');
      });
    });

    giftModal.addEventListener('click', (e) => {
      if (e.target === giftModal) {
        closeGiftModal();
      } else if (BirthdayMusic.isWaitingTap() && !e.target.closest('#gift-music-btn, [data-close]')) {
        BirthdayMusic.toggle();
      }
    });

    treasureModal.addEventListener('click', (e) => {
      if (e.target === treasureModal) treasureModal.classList.add('is-hidden');
    });

    giftMusicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      BirthdayMusic.toggle();
    });

    // Simpel & lief aaien van Poekie op de verjaardagskaart (hartjes + spinnen, geen buikval)
    if (giftHeroEl && giftHeroImgEl) {
      let heroPetActive = false;
      let heroPointerId = null;
      let heroLastX = 0;
      let heroLastY = 0;
      let heroTravel = 0;
      let heroTotal = 0;
      let heroStopTimer = null;

      const spawnHeroHeart = () => {
        const el = document.createElement('span');
        el.className = 'gift-hero-heart';
        el.textContent = Math.random() < 0.78 ? '♥' : '💕';
        el.style.left = `${34 + Math.random() * 32}%`;
        el.style.top = `${16 + Math.random() * 24}%`;
        el.style.setProperty('--dx', `${((Math.random() - 0.5) * 44).toFixed(1)}px`);
        el.style.setProperty('--rot0', `${Math.round((Math.random() - 0.5) * 20)}deg`);
        el.style.setProperty('--rot1', `${Math.round((Math.random() - 0.5) * 20)}deg`);
        giftHeroEl.appendChild(el);
        setTimeout(() => el.remove(), 1200);
      };

      const stopHeroPet = () => {
        clearTimeout(heroStopTimer);
        giftHeroEl.classList.remove('is-hero-purring');
        giftHeroImgEl.src = SPRITES.envelope;
        AudioEngine.setPurr(false);
      };

      giftHeroEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        AudioEngine.unlock();
        heroPetActive = true;
        heroPointerId = e.pointerId;
        heroLastX = e.clientX;
        heroLastY = e.clientY;
        heroTravel = 0;
        heroTotal = 0;
        try { giftHeroEl.setPointerCapture(e.pointerId); } catch (_) {}
      });

      giftHeroEl.addEventListener('pointermove', (e) => {
        if (!heroPetActive || e.pointerId !== heroPointerId) return;
        e.stopPropagation();
        const dist = Math.hypot(e.clientX - heroLastX, e.clientY - heroLastY);
        heroLastX = e.clientX;
        heroLastY = e.clientY;
        if (dist < 1.5) return;

        heroTotal += dist;
        heroTravel += dist;
        if (!giftHeroEl.classList.contains('is-hero-purring')) {
          giftHeroEl.classList.add('is-hero-purring');
          giftHeroImgEl.src = SPRITES.purr;
          AudioEngine.setPurr(true, 0.55);
        }
        if (heroTravel >= 46) {
          heroTravel = 0;
          spawnHeroHeart();
          AudioEngine.playSfx('heart');
        }
        clearTimeout(heroStopTimer);
        heroStopTimer = setTimeout(stopHeroPet, 520);
      });

      const endHeroPet = (e) => {
        if (!heroPetActive || e.pointerId !== heroPointerId) return;
        heroPetActive = false;
        heroPointerId = null;
        if (heroTotal < 12) {
          // Korte tik op Poekie op de kaart -> blij hartje & zachte miauw!
          giftHeroImgEl.src = SPRITES.purr;
          spawnHeroHeart();
          AudioEngine.playSfx('heart');
          AudioEngine.playMeow('happy', { volScale: 0.72 });
          clearTimeout(heroStopTimer);
          heroStopTimer = setTimeout(stopHeroPet, 800);
        } else {
          stopHeroPet();
        }
      };

      giftHeroEl.addEventListener('pointerup', endHeroPet);
      giftHeroEl.addEventListener('pointercancel', endHeroPet);
    }

    // Bottom bar actions
    actPet.addEventListener('click', () => {
      clearYarnBall();
      setActiveTool('pet');
      AudioEngine.playSfx('tap');
      if (poekie.pose !== 'bellyup' && poekie.pose !== 'envelope') {
        rollOntoBack(false);
      } else {
        showSpeech('Wrijf maar zachtjes over mijn buikje of koppie! 🐾', 2400);
      }
    });

    actTreat.addEventListener('click', () => {
      clearYarnBall();
      setActiveTool('treat');
      tossTreat();
    });

    actPlay.addEventListener('click', () => {
      setActiveTool('play');
      if (currentRoom === 'tuin') {
        startMinigame();
      } else {
        tossYarn();
      }
    });

    // Tikken op de Gouden Sleutel / Hartjes rijen in het gecombineerde kaartje linksboven
    const handleKeyCardTap = () => {
      if (!started) return;
      if (!state.giftUnlocked) {
        AudioEngine.playSfx('tap');
        const reqQuests = getRequiredQuestsCount();
        const pct = Math.round(state.meter);
        const qCount = state.treasures.length;
        if (pct >= 100 && qCount < reqQuests) {
          showSpeech(`Hartjes zijn vol! ♥ Voltooi nu alle quests (${qCount}/${reqQuests}) — tik op 💎 Quests voor hints!`, 3800, { priority: 'high' });
        } else if (qCount >= reqQuests && pct < 100) {
          showSpeech(`Alle quests gehaald! 💎 Nog ${100 - pct}% hartjes erbij voor de gouden sleutel! ♥`, 3600, { priority: 'high' });
        } else {
          showSpeech(`Verdien de gouden sleutel met 100% hartjes (${pct}%) én alle quests (${qCount}/${reqQuests})! 🗝️`, 3800, { priority: 'high' });
        }
        return;
      }
      if (!state.keyFound) {
        if (envelopeDelivered) {
          pickUpKey();
        } else {
          startEnvelopeReveal();
        }
        return;
      }
      // Evi heeft de sleutel -> breng haar naar de houten kast in de keuken!
      AudioEngine.playSfx('tap');
      if (currentRoom !== 'keuken') {
        switchRoom('keuken');
      }
      if (!state.cabinetOpened) {
        renderCabinetUi();
        showSpeech(pick(CFG.speech.useKeyHint), 3600, { priority: 'high' });
      } else {
        showSpeech('De houten kast staat open — tik op de brief op de plank! 💌', 3200, { priority: 'high' });
      }
    };
    meterKeyRowEl.addEventListener('click', handleKeyCardTap);
    meterHeartsRowEl.addEventListener('click', handleKeyCardTap);

    // Sleutel oppakken + Keukenkast openen + Brief in de kast lezen
    foundKeyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      pickUpKey();
    });
    cabinetTapBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleCabinetTap();
    });
    cabinetLetterBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openGiftModal();
    });

    // Minigame controls
    mgStopBtn.addEventListener('click', () => stopMinigame(false));
    mgRetryBtn.addEventListener('click', () => {
      mgResultOverlay.classList.add('is-hidden');
      if (minigame.lastResultKind === 'twinkel') {
        startTwinkelGame();
      } else {
        startMinigame();
      }
    });
    mgCloseBtn.addEventListener('click', () => {
      mgResultOverlay.classList.add('is-hidden');
      if (pendingEnvelopeReveal) {
        pendingTwinkelTreat = false;
        startEnvelopeReveal();
      } else if (pendingTwinkelTreat) {
        pendingTwinkelTreat = false;
        if (CFG.speech.twinkelComplete && CFG.speech.twinkelComplete.length) {
          showSpeech(pick(CFG.speech.twinkelComplete), 2800, { priority: 'high' });
        }
        setTimeout(() => tossTreat(52, 77, { freeBonus: true }), 220);
      }
    });

    // Efteling controls: Kerstboom-Toverij & Zingende Paddenstoel
    treeStarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      startTwinkelGame();
    });
    twStopBtn.addEventListener('click', () => stopTwinkelGame(false));
    twinkelOrbs.forEach((orb) => {
      orb.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        handleOrbTap(Number(orb.dataset.orb));
      });
    });
    gardenMushroomBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleMushroomClick();
    });

    // Poekie petting zones (head/back vs belly trap)
    zoneHead.addEventListener('pointerdown', (e) => handlePetStart(e, 'head'));
    zoneHead.addEventListener('pointermove', handlePetMove);
    zoneHead.addEventListener('pointerup', handlePetEnd);
    zoneHead.addEventListener('pointercancel', handlePetEnd);

    zoneBelly.addEventListener('pointerdown', (e) => handlePetStart(e, 'belly'));
    zoneBelly.addEventListener('pointermove', handlePetMove);
    zoneBelly.addEventListener('pointerup', handlePetEnd);
    zoneBelly.addEventListener('pointercancel', handlePetEnd);

    // Direct floor tap: walk Poekie directly to tapped floor spot (or toss treat if treat tool in kitchen)
    playfieldEl.addEventListener('pointerdown', (e) => {
      if (!started || minigame.active || twinkel.active) return;
      if (e.target.closest('.pet-zone, .hotspot-btn, .mg-target, .twinkel-orb, .tree-star-btn, .garden-mushroom, .kitchen-cabinet, .found-key-btn, .item-yarn, .treasure-toast, .minigame-hud, .overlay-card')) {
        return;
      }
      if (poekie.pose === 'envelope') {
        pickUpKey();
        return;
      }

      const rect = playfieldEl.getBoundingClientRect();
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;
      const b = CFG.rooms[currentRoom].walkBounds;

      // Only react when tapping near/inside the walkable floor zone
      if (yPct >= b.yMin - 6 && yPct <= b.yMax + 6) {
        if (activeTool === 'treat' && performance.now() >= treatCooldownUntil) {
          tossTreat(xPct, yPct);
        } else if (activeTool === 'play' && currentRoom !== 'tuin') {
          // In Speel-modus: tik waar je wilt om het bolletje wol daarheen te gooien!
          launchYarnTo(xPct, yPct);
        } else {
          AudioEngine.playSfx('tap');
          if (poekie.pose === 'sleep' && Math.random() < 0.75) {
            doBigStretch(() => walkTo(xPct, yPct, { speed: 28 }));
          } else {
            walkTo(xPct, yPct, { speed: 28 });
          }
          scheduleNextAi(4600);
        }
      }
    });

    // Houd rail-uitlijning kloppend bij schermrotatie / resize
    window.addEventListener('resize', syncRailTrack);

    // Refresh automatic time-of-day every 5 minutes
    setInterval(applyTheme, 5 * 60 * 1000);
  }

  // ============================================================================
  // DATUM-SLOT: Vóór 25 dec = Werk in uitvoering (+ wachtwoord),
  //             Op 25 dec   = Gefeliciteerd-welkomstpop-up,
  //             Na 25 dec   = Direct spelen zonder welkomstpop-up
  // ============================================================================
  function getLocalDateIso() {
    if (DATE_OVERRIDE && /^\d{4}-\d{2}-\d{2}$/.test(DATE_OVERRIDE)) {
      return DATE_OVERRIDE;
    }
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function startDirectlyWithoutWelcome() {
    started = true;
    welcomeOverlay.classList.add('is-hidden');
    preloadAssets();
    scheduleNextAi(3600);

    // Ontgrendel browser-audio stil bij de allereerste aanraking ergens op het scherm
    const unlockOnFirstTap = () => {
      AudioEngine.unlock();
      if (poekie.pose === 'sleep') AudioEngine.setPurr(true, 0.52);
    };
    document.addEventListener('pointerdown', unlockOnFirstTap, { once: true });

    if (state.giftUnlocked && !state.keyFound) {
      setTimeout(() => startEnvelopeReveal(), 900);
    }
  }

  function initLaunchGate() {
    if (CHEAT_MODE) {
      // ?cheat=1 -> direct naar de verjaardagskaart (zonder opgeslagen voortgang te overschrijven)
      maintenanceGate.classList.add('is-hidden');
      document.title = `eeef.nl 🐾 — Gefeliciteerd ${CFG.recipientName}!`;
      state.meter = 100;
      state.treasures = CFG.treasures.map((t) => t.id);
      state.giftUnlocked = true;
      state.keyFound = true;
      state.cabinetOpened = true;
      switchRoom('keuken', { silent: true });
      renderMeter();
      renderTreasureUi();
      applyTheme();
      startDirectlyWithoutWelcome();
      setTimeout(() => openGiftModal(), 120);
      return;
    }

    const gateCfg = CFG.launchGate;
    if (!gateCfg || !gateCfg.enabled) {
      maintenanceGate.classList.add('is-hidden');
      document.title = `eeef.nl 🐾 — Gefeliciteerd ${CFG.recipientName}!`;
      return;
    }

    if (gateCfg.maintenanceTitle) maintTitleEl.textContent = gateCfg.maintenanceTitle;
    if (gateCfg.maintenanceSubtitle) maintSubtitleEl.textContent = gateCfg.maintenanceSubtitle;

    const today = getLocalDateIso();
    const bday = gateCfg.birthdayDate || '2026-12-25';

    if (today < bday) {
      // Vóór 25 december 2026
      let alreadyUnlocked = false;
      if (!DATE_OVERRIDE) {
        try { alreadyUnlocked = localStorage.getItem(PREVIEW_UNLOCK_KEY) === '1'; } catch (_) {}
      }

      if (alreadyUnlocked) {
        maintenanceGate.classList.add('is-hidden');
        document.title = `eeef.nl 🐾 — Gefeliciteerd ${CFG.recipientName}!`;
      } else {
        maintenanceGate.classList.remove('is-hidden');
        document.title = 'eeef.nl — Werk in uitvoering';
      }

      maintForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const entered = (maintPasswordInput.value || '').trim().toLowerCase();
        const expected = (gateCfg.password || '').trim().toLowerCase();
        if (entered === expected) {
          try { localStorage.setItem(PREVIEW_UNLOCK_KEY, '1'); } catch (_) {}
          maintErrorEl.classList.add('is-hidden');
          maintenanceGate.classList.add('is-hidden');
          document.title = `eeef.nl 🐾 — Gefeliciteerd ${CFG.recipientName}!`;
          AudioEngine.unlock();
        } else {
          maintErrorEl.classList.remove('is-hidden');
          maintPasswordInput.select();
        }
      });
    } else if (today === bday) {
      // Op 25 december 2026: direct open met "Gefeliciteerd, Evi!" welkomstpop-up
      maintenanceGate.classList.add('is-hidden');
      document.title = `eeef.nl 🐾 — Gefeliciteerd ${CFG.recipientName}!`;
    } else {
      // Na 25 december 2026: direct naar het spel zonder "Gefeliciteerd, Evi!" pop-up
      maintenanceGate.classList.add('is-hidden');
      document.title = `eeef.nl 🐾 — ${CFG.catName}`;
      startDirectlyWithoutWelcome();
    }
  }

  // Boot!
  buildAmbientDecor();
  syncRailTrack();
  hydrateFromConfig();
  switchRoom('woonkamer', { silent: true });
  bindEvents();
  initLaunchGate();
  requestAnimationFrame(gameLoop);
})();
