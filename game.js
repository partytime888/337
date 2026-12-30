(function () {
  const G = (window.Game337 = window.Game337 || {});
  const Art = G.Art;
  const Sound = G.Sound;

  const LOGICAL_W = 1280;
  const LOGICAL_H = 720;
  const HIT_X = 525;
  const LANE_Y = 588;
  const START_X = 1340;
  const TRAVEL_TIME_BASE = 2.65; // seconds from START_X to HIT_X in Round 1

  const ML = { beer: 500, dongli: 275, vsop: 700 };
  const TARGETS = { beer: 26, dongli: 27, vsop: 19, total: 72, totalMl: 33725 };

  const QUIPS_CHUG = [
    '干杯！！',
    '爽翻啦！',
    '再来十瓶！',
    '就这？不够喝！',
    '337 绝不认输！',
    '一口闷！',
  ];
  const QUIPS_VSOP = [
    '哇哦！轩尼诗 VSOP！',
    '这口真上头！',
    '开瓶！闷掉！',
    '轩尼诗算啥，干！',
  ];
  const QUIPS_DONGLI = [
    '动力飙车！！',
    '汽儿好足！',
    '连发冲啊！',
  ];
  const QUIPS_FEVER = [
    '千杯不倒！！',
    '我没醉！继续！',
    '今晚全场我买单！',
    '337 战神附体！',
  ];
  const QUIPS_DIZZY = [
    '我没醉……真没醉！',
    '墙在歪？没事！',
    '扶我一下再喝两瓶！',
  ];
  const QUIPS_VICTORY = [
    '337 封神！再来一箱轩尼诗 VSOP！',
    '33.7 升？刚好够漱口！',
    '这一局墙角瓶子全算我的！',
    '传说达成！今晚谁也不服！',
  ];
  const QUIPS_GAMEOVER = [
    '“桌子怎么自己在转圈圈……”',
    '“再给我五秒，我真能干完这箱……”',
    '“轩尼诗 VSOP 后劲比我想的大亿点点……”',
    '“刚才那串动力飙太快，手滑了！”',
  ];

  // Round scripts — deterministic guaranteed counts summing to 72 bottles / 33.725L!
  function buildRoundQueue(roundIdx, hellMode) {
    const speedScale = hellMode ? 1.28 : 1.0;
    const items = [];
    let t = 1.15;

    function push(type, gap, opts = {}) {
      items.push({
        id: `${roundIdx}-${items.length}-${type}`,
        type,
        variant: type === 'dongli' ? (items.length % 2 === 0 ? 'cyan' : 'pink') : 'gold',
        tHit: t,
        hitsLeft: type === 'vsop' ? 2 : 1,
        maxHits: type === 'vsop' ? 2 : 1,
        corkPopped: false,
        done: false,
        missed: false,
        wrongFlash: 0,
        snapHold: 0,
        ...opts,
      });
      t += gap / speedScale;
    }

    if (roundIdx === 0) {
      // Round 1: 9 beer + 5 dongli + 2 vsop = 16 bottles (+2 lemons) + Boss beer (4) = 20
      push('beer', 1.38);
      push('beer', 1.32);
      push('dongli', 1.22);
      push('beer', 1.3);
      push('dongli', 0.95);
      push('dongli', 1.28);
      push('beer', 1.32);
      push('lemon', 1.15);
      push('vsop', 1.72);
      push('beer', 1.26);
      push('beer', 1.24);
      push('dongli', 0.92);
      push('beer', 1.26);
      push('lemon', 1.15);
      push('beer', 1.2);
      push('dongli', 1.24);
      push('beer', 1.24);
      push('vsop', 1.72);
      return {
        label: '第 1 局 · 热身开场',
        bpm: hellMode ? 136 : 114,
        travelTime: TRAVEL_TIME_BASE / speedScale,
        items,
        boss: {
          type: 'beer',
          title: '超级扎啤桶！',
          subtitle: '狂按 Space 或点击大酒杯',
          maxHp: hellMode ? 14 : 12,
          hp: hellMode ? 14 : 12,
          rewardType: 'beer',
          rewardCount: 4,
          timeLeft: hellMode ? 5.6 : 6.8,
          maxTime: hellMode ? 5.6 : 6.8,
          hitFlash: 0,
        },
      };
    }

    if (roundIdx === 1) {
      // Round 2: 7 beer + 9 dongli + 4 vsop = 20 bottles (+3 lemons) + Boss dongli (5) = 25
      push('beer', 1.05);
      push('dongli', 0.72);
      push('dongli', 1.02);
      push('vsop', 1.48);
      push('beer', 1.0);
      push('dongli', 0.68);
      push('dongli', 0.68);
      push('dongli', 1.05);
      push('lemon', 0.95);
      push('beer', 1.02);
      push('vsop', 1.46);
      push('beer', 0.98);
      push('dongli', 0.72);
      push('dongli', 1.02);
      push('vsop', 1.45);
      push('lemon', 0.92);
      push('beer', 0.96);
      push('beer', 0.94);
      push('dongli', 0.68);
      push('dongli', 1.02);
      push('lemon', 0.95);
      push('beer', 0.96);
      push('vsop', 1.5);
      return {
        label: '第 2 局 · 动力飙车',
        bpm: hellMode ? 148 : 128,
        travelTime: (TRAVEL_TIME_BASE * 0.84) / speedScale,
        items,
        boss: {
          type: 'dongli',
          title: '动力五连车！',
          subtitle: '拼命连喝，冲破音障！',
          maxHp: hellMode ? 18 : 15,
          hp: hellMode ? 18 : 15,
          rewardType: 'dongli',
          rewardCount: 5,
          timeLeft: hellMode ? 5.8 : 7.0,
          maxTime: hellMode ? 5.8 : 7.0,
          hitFlash: 0,
        },
      };
    }

    // Round 3: 6 beer + 8 dongli + 8 vsop = 22 bottles (+3 lemons) + Boss vsop (5) = 27
    push('vsop', 1.38);
    push('dongli', 0.65);
    push('dongli', 0.92);
    push('beer', 0.88);
    push('vsop', 1.36);
    push('beer', 0.86);
    push('lemon', 0.88);
    push('dongli', 0.64);
    push('dongli', 0.92);
    push('vsop', 1.34);
    push('vsop', 1.34);
    push('beer', 0.84);
    push('dongli', 0.62);
    push('dongli', 0.92);
    push('lemon', 0.88);
    push('vsop', 1.34);
    push('beer', 0.84);
    push('vsop', 1.34);
    push('dongli', 0.62);
    push('dongli', 0.88);
    push('beer', 0.82);
    push('lemon', 0.86);
    push('vsop', 1.36);
    push('beer', 0.84);
    push('vsop', 1.48);

    return {
      label: '第 3 局 · 轩尼诗 VSOP 狂宴',
      bpm: hellMode ? 160 : 140,
      travelTime: (TRAVEL_TIME_BASE * 0.74) / speedScale,
      items,
      boss: {
        type: 'vsop',
        title: '至尊轩尼诗 VSOP！',
        subtitle: '终极吹瓶，喝完直接封神！',
        maxHp: hellMode ? 26 : 22,
        hp: hellMode ? 26 : 22,
        rewardType: 'vsop',
        rewardCount: 5,
        timeLeft: hellMode ? 6.5 : 8.0,
        maxTime: hellMode ? 6.5 : 8.0,
        hitFlash: 0,
      },
    };
  }

  /* ------------------------------------------------
   *  DOM REFERENCES
   * ------------------------------------------------ */
  const el = {
    canvas: document.getElementById('game-canvas'),
    hud: document.getElementById('hud'),
    hudRound: document.getElementById('hud-round-label'),
    hudComboWrap: document.getElementById('hud-combo-wrap'),
    hudCombo: document.getElementById('hud-combo'),
    hudBottles: document.getElementById('hud-bottles'),
    hudVolume: document.getElementById('hud-volume'),
    hudProgressFill: document.getElementById('hud-progress-fill'),
    hudBeer: document.getElementById('hud-beer'),
    hudDongli: document.getElementById('hud-dongli'),
    hudVsop: document.getElementById('hud-vsop'),
    hudScore: document.getElementById('hud-score'),
    controls: document.getElementById('controls'),
    padBeer: document.getElementById('pad-beer'),
    padDongli: document.getElementById('pad-dongli'),
    padVsop: document.getElementById('pad-vsop'),
    padSpace: document.getElementById('pad-space'),
    padSpaceIcon: document.getElementById('pad-space-icon'),
    padSpaceTitle: document.getElementById('pad-space-title'),
    padSpaceSub: document.getElementById('pad-space-sub'),
    padSpaceFill: document.getElementById('pad-space-fill'),

    ovTitle: document.getElementById('overlay-title'),
    ovPause: document.getElementById('overlay-pause'),
    ovGameOver: document.getElementById('overlay-gameover'),
    ovVictory: document.getElementById('overlay-victory'),
    ovPoster: document.getElementById('overlay-poster'),

    btnStart: document.getElementById('btn-start'),
    btnStartHell: document.getElementById('btn-start-hell'),
    titleBest: document.getElementById('title-best'),
    btnMute: document.getElementById('btn-mute'),
    titleTopActions: document.getElementById('title-top-actions'),
    btnTitleMute: document.getElementById('btn-title-mute'),
    btnPause: document.getElementById('btn-pause'),
    btnResume: document.getElementById('btn-resume'),
    btnPauseRestart: document.getElementById('btn-pause-restart'),
    btnPauseTitle: document.getElementById('btn-pause-title'),
    btnRetry: document.getElementById('btn-retry'),
    btnGoTitle: document.getElementById('btn-go-title'),

    goQuip: document.getElementById('go-quip'),
    goBottles: document.getElementById('go-bottles'),
    goVolume: document.getElementById('go-volume'),
    goCombo: document.getElementById('go-combo'),
    goScore: document.getElementById('go-score'),
    goBeer: document.getElementById('go-beer'),
    goDongli: document.getElementById('go-dongli'),
    goVsop: document.getElementById('go-vsop'),

    vicBannerTitle: document.getElementById('vic-banner-title'),
    vicRank: document.getElementById('vic-rank'),
    vicModeTag: document.getElementById('vic-mode-tag'),
    vicEpithet: document.getElementById('vic-epithet'),
    vicBeer: document.getElementById('vic-beer'),
    vicDongli: document.getElementById('vic-dongli'),
    vicVsop: document.getElementById('vic-vsop'),
    vicTotal: document.getElementById('vic-total'),
    vicScore: document.getElementById('vic-score'),
    vicCombo: document.getElementById('vic-combo'),
    vicPerfect: document.getElementById('vic-perfect'),
    vicTime: document.getElementById('vic-time'),
    btnVicCheer: document.getElementById('btn-vic-cheer'),
    btnVicPoster: document.getElementById('btn-vic-poster'),
    btnVicHell: document.getElementById('btn-vic-hell'),
    btnVicRetry: document.getElementById('btn-vic-retry'),

    posterImg: document.getElementById('poster-img'),
    btnPosterDownload: document.getElementById('btn-poster-download'),
    btnPosterClose: document.getElementById('btn-poster-close'),
    btnPosterDone: document.getElementById('btn-poster-done'),
  };

  const ctx = el.canvas.getContext('2d');

  // High-DPI canvas setup
  function setupCanvasDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.canvas.width = LOGICAL_W * dpr;
    el.canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  setupCanvasDPI();
  window.addEventListener('resize', setupCanvasDPI);

  /* ------------------------------------------------
   *  PERSISTENCE (High Score & Hell Mode Unlock)
   * ------------------------------------------------ */
  const STORAGE_KEY = 'game337_save_v1';
  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { bestScore: 0, cleared: false, hellCleared: false };
  }
  function saveProgress(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }
  let save = loadSave();

  function refreshTitleMeta() {
    if (save.cleared) {
      el.btnStartHell.classList.remove('hidden');
    } else {
      el.btnStartHell.classList.add('hidden');
    }
    if (save.bestScore > 0) {
      el.titleBest.classList.remove('hidden');
      el.titleBest.textContent = `🏆 最高纪录：${save.bestScore.toLocaleString()} 分${save.hellCleared ? ' · 已征服地狱巅峰!' : save.cleared ? ' · 已封神!' : ''}`;
    } else {
      el.titleBest.classList.add('hidden');
    }
  }
  refreshTitleMeta();

  /* ------------------------------------------------
   *  GAME STATE
   * ------------------------------------------------ */
  const state = {
    mode: 'title', // title | playing | boss | roundClear | paused | victory | gameover
    prevActiveMode: 'playing',
    hellMode: false,
    time: 0,
    roundIdx: 0,
    roundTime: 0,
    round: null,
    roundClearTimer: 0,
    elapsedSec: 0,

    counts: { beer: 0, dongli: 0, vsop: 0, totalBottles: 0, totalMl: 0 },
    score: 0,
    combo: 0,
    maxCombo: 0,
    tipsy: 8,
    burpCharge: 0, // 0..8
    fever: false,
    feverTimer: 0,

    judgedCount: 0,
    perfectCount: 0,
    wrongCount: 0,
    missCount: 0,

    beatPulse: 0,
    shakeAmt: 0,
    hurtFlash: 0,
    coasterFlash: 0,
    coasterFlashType: '',

    chugAnim: 0,
    chugType: 'beer',
    charState: 'idle',
    charStateTimer: 0,
    quipText: '',
    quipTimer: 0,

    particles: [],
    popups: [],
    flyingBottles: [],
    thrownEmpties: [],
    stack: [],
    fireworks: [],
    confetti: [],
    vicTime: 0,
    victoryQuip: QUIPS_VICTORY[0],
    lastPosterData: null,
  };

  Sound.onBeatCb = () => {
    state.beatPulse = 1;
  };

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function say(text, dur = 1.65) {
    state.quipText = text;
    state.quipTimer = dur;
  }

  function addStackBottle(type, variant) {
    const idx = state.stack.length;
    // Pile organically right behind 337 (x: 115..445, y: 458..330)
    const row = Math.floor(idx / 11);
    const col = idx % 11;
    const tx = 138 + col * 29 + (row % 2) * 12 + (Math.random() * 8 - 4);
    const ty = 466 - row * 34 + (Math.random() * 5 - 2);
    const rot = (Math.random() - 0.5) * 0.22;
    state.thrownEmpties.push({
      type,
      variant,
      sx: 310,
      sy: 390,
      tx,
      ty,
      rot,
      p: 0,
    });
  }

  function spawnParticles(x, y, colors, count = 14, speed = 260, gravity = 520) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.4 + Math.random() * 0.85);
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 90,
        size: 5 + Math.random() * 6,
        color: pick(colors),
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        gravity,
      });
    }
  }

  function spawnPopup(x, y, text, color = '#fff5cc', size = 28) {
    state.popups.push({
      x,
      y,
      text,
      color,
      size,
      vy: -95,
      life: 0.78,
      maxLife: 0.78,
    });
  }

  function spawnFirework(x, y) {
    const palette = ['#ffcf4a', '#ff5c9d', '#22d3ee', '#34d399', '#fb7185', '#ffffff'];
    const c1 = pick(palette);
    const c2 = pick(palette);
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + Math.random() * 0.1;
      const sp = 140 + Math.random() * 210;
      state.fireworks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        color: i % 2 === 0 ? c1 : c2,
        size: 4 + Math.random() * 4.5,
        life: 0.9 + Math.random() * 0.5,
        maxLife: 1.4,
      });
    }
    Sound.playFirework();
  }

  function spawnConfettiBurst(count = 45) {
    const colors = ['#ffcf4a', '#ff5c9d', '#22d3ee', '#34d399', '#ef4444', '#fff8e7'];
    for (let i = 0; i < count; i++) {
      state.confetti.push({
        x: Math.random() * LOGICAL_W * 0.82 + 20,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 90,
        vy: 110 + Math.random() * 140,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        w: 9 + Math.random() * 8,
        h: 5 + Math.random() * 5,
        color: pick(colors),
      });
    }
  }

  /* ------------------------------------------------
   *  START / PAUSE / END FLOW
   * ------------------------------------------------ */
  function hideAllOverlays() {
    el.ovTitle.classList.add('hidden');
    el.ovPause.classList.add('hidden');
    el.ovGameOver.classList.add('hidden');
    el.ovVictory.classList.add('hidden');
    el.ovPoster.classList.add('hidden');
  }

  function startGame(hellMode = false) {
    Sound.ensure();
    hideAllOverlays();
    el.titleTopActions.classList.add('hidden');
    el.hud.classList.remove('hidden');
    el.controls.classList.remove('hidden');

    state.hellMode = !!hellMode;
    state.mode = 'playing';
    state.roundIdx = 0;
    state.roundTime = 0;
    state.elapsedSec = 0;
    state.counts = { beer: 0, dongli: 0, vsop: 0, totalBottles: 0, totalMl: 0 };
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.tipsy = 8;
    state.burpCharge = 0;
    state.fever = false;
    state.feverTimer = 0;
    state.judgedCount = 0;
    state.perfectCount = 0;
    state.wrongCount = 0;
    state.missCount = 0;
    state.particles = [];
    state.popups = [];
    state.flyingBottles = [];
    state.thrownEmpties = [];
    state.stack = [];
    state.fireworks = [];
    state.confetti = [];
    state.chugAnim = 0;
    state.charState = 'idle';
    state.hurtFlash = 0;
    state.shakeAmt = 0;
    state.round = buildRoundQueue(0, state.hellMode);

    Sound.startMusic(state.round.bpm, false);
    say(state.hellMode ? '地狱巅峰 1.3×！干！！' : '今晚目标 72 瓶，冲鸭！', 2.2);
    syncHUD();
  }

  function togglePause() {
    if (state.mode === 'playing' || state.mode === 'boss' || state.mode === 'roundClear') {
      state.prevActiveMode = state.mode;
      state.mode = 'paused';
      Sound.stopMusic();
      el.ovPause.classList.remove('hidden');
    } else if (state.mode === 'paused') {
      state.mode = state.prevActiveMode;
      el.ovPause.classList.add('hidden');
      Sound.startMusic(state.round ? state.round.bpm : 118, state.fever);
    }
  }

  function returnToTitle() {
    state.mode = 'title';
    Sound.stopMusic();
    hideAllOverlays();
    el.hud.classList.add('hidden');
    el.controls.classList.add('hidden');
    el.ovTitle.classList.remove('hidden');
    el.titleTopActions.classList.remove('hidden');
    state.tipsy = 18;
    state.fever = false;
    state.charState = 'idle';
    refreshTitleMeta();
  }

  function triggerGameOver() {
    if (state.mode === 'gameover' || state.mode === 'victory') return;
    state.mode = 'gameover';
    Sound.playGameOver();
    el.hud.classList.add('hidden');
    el.controls.classList.add('hidden');
    el.titleTopActions.classList.remove('hidden');

    if (state.score > save.bestScore) {
      save.bestScore = state.score;
      saveProgress(save);
    }

    el.goQuip.textContent = pick(QUIPS_GAMEOVER);
    el.goBottles.textContent = `${state.counts.totalBottles} / ${TARGETS.total}`;
    el.goVolume.textContent = `${(state.counts.totalMl / 1000).toFixed(1)} L`;
    el.goCombo.textContent = `${state.maxCombo}`;
    el.goScore.textContent = state.score.toLocaleString();
    el.goBeer.textContent = state.counts.beer;
    el.goDongli.textContent = state.counts.dongli;
    el.goVsop.textContent = state.counts.vsop;
    el.ovGameOver.classList.remove('hidden');
  }

  function computeRank(perfectPct) {
    if (perfectPct >= 78 && state.missCount === 0 && state.wrongCount <= 2) {
      return { rank: 'SSS', epithet: state.hellMode ? '地狱酒神 · 轩尼诗传说' : '轩尼诗战神 · 千杯不倒' };
    }
    if (perfectPct >= 58 || state.maxCombo >= 30) {
      return { rank: 'SS', epithet: '夜场传奇 · 霓虹动力霸主' };
    }
    if (perfectPct >= 38 || state.score >= 16000) {
      return { rank: 'S', epithet: '豪饮高手 · 337 本尊' };
    }
    return { rank: 'A', epithet: '微醺先锋 · 酒量惊人' };
  }

  function triggerVictory() {
    if (state.mode === 'victory') return;
    hideAllOverlays();
    state.mode = 'victory';
    state.vicTime = 0;
    state.victoryQuip = pick(QUIPS_VICTORY);
    Sound.playVictoryFanfare();
    el.hud.classList.add('hidden');
    el.controls.classList.add('hidden');
    el.titleTopActions.classList.remove('hidden');

    const perfectPct = state.judgedCount > 0 ? Math.round((state.perfectCount / state.judgedCount) * 100) : 100;
    const { rank, epithet } = computeRank(perfectPct);
    const elapsedSec = Math.round(state.elapsedSec);

    if (state.score > save.bestScore) save.bestScore = state.score;
    save.cleared = true;
    if (state.hellMode) save.hellCleared = true;
    saveProgress(save);

    const summary = {
      counts: { ...state.counts },
      score: state.score,
      maxCombo: state.maxCombo,
      perfectPct,
      elapsedSec,
      rank,
      epithet,
      hell: state.hellMode,
      victoryQuip: state.victoryQuip,
    };
    state.lastPosterData = summary;

    el.vicBannerTitle.textContent = state.hellMode
      ? '🔥 地狱巅峰 1.3× 通关 · 爱喝酒的 337 封神！'
      : '爱喝酒的 337 · 千杯不倒封神！';
    el.vicRank.textContent = rank;
    el.vicModeTag.textContent = state.hellMode ? '地狱巅峰 1.3× 征服' : '经典酒局通关';
    el.vicEpithet.textContent = epithet;
    el.vicBeer.textContent = state.counts.beer;
    el.vicDongli.textContent = state.counts.dongli;
    el.vicVsop.textContent = state.counts.vsop;
    el.vicTotal.textContent = `${state.counts.totalBottles} 瓶 · ${(state.counts.totalMl / 1000).toFixed(1)} L`;
    el.vicScore.textContent = state.score.toLocaleString();
    el.vicCombo.textContent = state.maxCombo;
    el.vicPerfect.textContent = `${perfectPct}%`;
    el.vicTime.textContent = `${elapsedSec}s`;

    el.ovVictory.classList.remove('hidden');

    // Launch celebratory fireworks & confetti!
    spawnConfettiBurst(85);
    setTimeout(() => state.mode === 'victory' && spawnFirework(260, 210), 220);
    setTimeout(() => state.mode === 'victory' && spawnFirework(620, 190), 580);
    setTimeout(() => state.mode === 'victory' && spawnFirework(430, 140), 960);
  }

  /* ------------------------------------------------
   *  DRINKING & SCORING ACTIONS
   * ------------------------------------------------ */
  function registerDrink(type, variant, judgeQuality, bonusMult = 1) {
    state.counts[type] += 1;
    state.counts.totalBottles += 1;
    state.counts.totalMl += ML[type];
    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.burpCharge = Math.min(8, state.burpCharge + 1);

    state.judgedCount += 1;
    if (judgeQuality === 'perfect') state.perfectCount += 1;

    const basePts = type === 'vsop' ? 420 : type === 'dongli' ? 240 : 200;
    const judgeMult = judgeQuality === 'perfect' ? 1.5 : judgeQuality === 'great' ? 1.15 : 0.85;
    const feverMult = state.fever ? 2 : 1;
    const comboMult = 1 + Math.min(1.0, state.combo * 0.04);
    const pts = Math.round(basePts * judgeMult * feverMult * comboMult * bonusMult);
    state.score += pts;

    // Tipsiness rules: 337 很能喝!
    if (type === 'beer') {
      state.tipsy += judgeQuality === 'perfect' ? -3.2 : 0.6;
    } else if (type === 'dongli') {
      state.tipsy += judgeQuality === 'perfect' ? -1.4 : 1.8;
    } else if (type === 'vsop') {
      state.tipsy += state.fever ? -3.5 : judgeQuality === 'perfect' ? 2.2 : 4.2;
    }
    state.tipsy = Math.max(0, Math.min(100, state.tipsy));

    // Trigger Fever at 10 combo!
    if (!state.fever && state.combo > 0 && state.combo % 10 === 0) {
      state.fever = true;
      state.feverTimer = 6.5;
      Sound.playFeverStart();
      Sound.setMusicMood(state.round.bpm + 12, true);
      say(pick(QUIPS_FEVER), 2.0);
      spawnPopup(LOGICAL_W * 0.45, 220, '★ 千杯无双 FEVER! ×2 ★', '#fde047', 42);
      spawnParticles(310, 320, ['#fde047', '#22d3ee', '#ff5c9d'], 28, 360, 260);
    }

    // Character chug animation & stack empty bottle!
    state.chugAnim = 1;
    state.chugType = type;
    state.charState = state.fever ? 'fever' : 'chug';
    state.charStateTimer = 0.28;
    addStackBottle(type, variant);

    // Funny random quip
    if (state.quipTimer <= 0 && Math.random() < 0.32) {
      if (state.tipsy > 75) say(pick(QUIPS_DIZZY), 1.5);
      else if (type === 'vsop') say(pick(QUIPS_VSOP), 1.5);
      else if (type === 'dongli') say(pick(QUIPS_DONGLI), 1.2);
      else say(pick(QUIPS_CHUG), 1.2);
    }

    // Juice!
    const colMap = {
      beer: ['#fde047', '#fffdf5', '#f59e0b'],
      dongli: ['#22d3ee', '#ff5c9d', '#ffffff'],
      vsop: ['#f59e0b', '#dc2626', '#fff5a5'],
    };
    spawnParticles(HIT_X, LANE_Y - 50, colMap[type], judgeQuality === 'perfect' ? 20 : 12, 280, 420);
    state.coasterFlash = 0.22;
    state.coasterFlashType = judgeQuality;

    const label = judgeQuality === 'perfect' ? `完美 +${pts}` : judgeQuality === 'great' ? `爽快 +${pts}` : `接住 +${pts}`;
    const pColor = judgeQuality === 'perfect' ? '#fde047' : judgeQuality === 'great' ? '#67e8f9' : '#fff5dc';
    spawnPopup(HIT_X, LANE_Y - 145, label, pColor, judgeQuality === 'perfect' ? 32 : 25);

    syncHUD();
  }

  function findActiveBottle() {
    if (!state.round) return null;
    const tt = state.round.travelTime;
    const speed = (START_X - HIT_X) / tt;
    let best = null;
    let bestScore = 9999;
    for (const b of state.round.items) {
      if (b.done || b.missed) continue;
      const bx = HIT_X + (b.tHit - state.roundTime) * speed;
      // Active hit zone around coaster
      if (bx >= HIT_X - 118 && bx <= HIT_X + 165) {
        const dist = Math.abs(bx - HIT_X);
        if (dist < bestScore) {
          bestScore = dist;
          best = { item: b, x: bx, dist };
        }
      }
    }
    return best;
  }

  function flashPad(action) {
    const map = { beer: el.padBeer, dongli: el.padDongli, vsop: el.padVsop, space: el.padSpace };
    const p = map[action];
    if (!p) return;
    p.classList.add('pressed');
    setTimeout(() => p.classList.remove('pressed'), 110);
  }

  function handleAction(action) {
    Sound.ensure();
    if (state.mode === 'victory' && action === 'space') {
      spawnFirework(180 + Math.random() * 540, 120 + Math.random() * 190);
      spawnConfettiBurst(35);
      state.victoryQuip = pick(QUIPS_VICTORY);
      if (state.lastPosterData) state.lastPosterData.victoryQuip = state.victoryQuip;
      return;
    }
    if (state.mode === 'title' && action === 'space') {
      startGame(false);
      return;
    }

    flashPad(action);

    // Boss Chug Mash Mode!
    if (state.mode === 'boss') {
      hitBoss();
      return;
    }

    if (state.mode !== 'playing') return;

    const active = findActiveBottle();

    // Spacebar: Either grab a Lemon Snack OR trigger "醒酒嗝" if charged!
    if (action === 'space') {
      if (active && active.item.type === 'lemon') {
        active.item.done = true;
        Sound.playLemon();
        state.tipsy = Math.max(0, state.tipsy - 22);
        state.score += 350;
        spawnParticles(active.x, LANE_Y - 40, ['#facc15', '#34d399', '#ffffff'], 20, 290, 320);
        spawnPopup(active.x, LANE_Y - 135, '🍋 醒酒 -22%!', '#6ee7b7', 30);
        say('柠檬片真解酒！', 1.4);
        syncHUD();
        return;
      }
      if (state.burpCharge >= 8) {
        state.burpCharge = 0;
        state.tipsy = Math.max(0, state.tipsy - 24);
        Sound.playBurpSober();
        spawnParticles(315, 310, ['#67e8f9', '#34d399', '#fde047', '#fff'], 26, 320, 180);
        spawnPopup(330, 235, '嗝~~ 清醒 -24%!', '#6ee7b7', 34);
        say('嗝~ 满血复活！', 1.6);
        syncHUD();
        return;
      }
      spawnPopup(320, 280, `充能 ${state.burpCharge}/8`, '#bbf7d0', 22);
      return;
    }

    // Drink buttons: beer / dongli / vsop
    if (!active) {
      // Pressing early in empty space -> gentle wobble feedback only, don't harshly kill
      spawnPopup(HIT_X, LANE_Y - 110, '等酒滑进干杯圈~', '#fde68a', 20);
      return;
    }

    const { item, x, dist } = active;
    if (item.type !== action) {
      // Wrong button!
      Sound.playWrong();
      state.combo = 0;
      state.wrongCount += 1;
      state.fever = false;
      state.feverTimer = 0;
      Sound.setMusicMood(state.round.bpm, false);
      state.tipsy = Math.min(100, state.tipsy + 10);
      state.hurtFlash = 0.35;
      state.shakeAmt = 10;
      item.wrongFlash = 0.32;
      spawnPopup(x, LANE_Y - 140, `拿错啦! +10%`, '#fb7185', 28);
      if (item.type === 'lemon') say('柠檬按 Space 吃哦！', 1.2);
      else say(item.type === 'vsop' ? '那是轩尼诗 VSOP!' : item.type === 'dongli' ? '那是动力!' : '那是啤酒!', 1.2);
      if (state.tipsy >= 100) triggerGameOver();
      syncHUD();
      return;
    }

    // Correct drink!
    const quality = dist <= 58 ? 'perfect' : dist <= 104 ? 'great' : 'good';

    if (item.type === 'vsop') {
      item.hitsLeft -= 1;
      if (item.hitsLeft === 1) {
        // Tap 1: POP THE CORK!! ("啵!")
        item.corkPopped = true;
        item.snapHold = 0.55; // Hold slightly in coaster for crunchy double-tap rhythm!
        Sound.playVsopCork();
        spawnParticles(x, LANE_Y - 125, ['#fde047', '#fff5cc', '#f59e0b'], 14, 240, 260);
        spawnPopup(x, LANE_Y - 165, '啵! 开瓶再拍×1!', '#ffcf4a', 26);
        // Tiny spinning cork particle
        state.flyingBottles.push({ x, y: LANE_Y - 120, vx: -90, vy: -340, rot: 0, vrot: 16, life: 0.75 });
        return;
      } else {
        // Tap 2: Chug the whole Hennessy VSOP!
        item.done = true;
        Sound.playVsopFinish();
        registerDrink('vsop', 'gold', quality);
        return;
      }
    }

    item.done = true;
    if (item.type === 'beer') {
      Sound.playBeer(state.combo);
      registerDrink('beer', 'gold', quality);
    } else if (item.type === 'dongli') {
      Sound.playDongli(state.combo);
      registerDrink('dongli', item.variant, quality);
    }
  }

  function hitBoss() {
    const boss = state.round && state.round.boss;
    if (!boss || boss.hp <= 0) return;
    boss.hp -= 1;
    boss.hitFlash = 1;
    state.chugAnim = 1;
    state.chugType = boss.type;
    state.charState = 'boss';
    state.charStateTimer = 0.16;
    state.shakeAmt = Math.max(state.shakeAmt, 7);
    state.score += state.fever ? 160 : 90;
    Sound.playBossMash(boss.maxHp - boss.hp);
    const col = boss.type === 'vsop' ? ['#f59e0b', '#fde047', '#dc2626'] : boss.type === 'dongli' ? ['#22d3ee', '#ff5c9d', '#fff'] : ['#fde047', '#fff'];
    spawnParticles(680, 320, col, 9, 240, 380);
    spawnPopup(680 + (Math.random() * 60 - 30), 210, '咕噜!', '#fff5cc', 24);

    if (boss.hp <= 0) {
      // Boss finished!! Award full equivalent bottle count & stack them!
      for (let i = 0; i < boss.rewardCount; i++) {
        state.counts[boss.rewardType] += 1;
        state.counts.totalBottles += 1;
        state.counts.totalMl += ML[boss.rewardType];
        addStackBottle(boss.rewardType, i % 2 === 0 ? 'cyan' : 'pink');
      }
      state.score += 1800;
      state.tipsy = Math.max(0, state.tipsy - 16);
      Sound.playRoundClear();
      spawnParticles(680, 320, ['#fde047', '#ff5c9d', '#22d3ee', '#fff'], 42, 420, 260);
      spawnPopup(640, 175, `🎉 干光 ${boss.rewardCount} 瓶! +1800`, '#fde047', 38);

      syncHUD();

      if (state.roundIdx >= 2) {
        setTimeout(() => triggerVictory(), 650);
        state.mode = 'roundClear';
        state.roundClearTimer = 99;
      } else {
        state.mode = 'roundClear';
        state.roundClearTimer = 1.6;
        say(`第 ${state.roundIdx + 1} 局拿下！下一局更猛！`, 1.5);
      }
    }
  }

  /* ------------------------------------------------
   *  HUD SYNC
   * ------------------------------------------------ */
  function syncHUD() {
    if (!state.round) return;
    el.hudRound.textContent = state.round.label;
    el.hudBottles.textContent = state.counts.totalBottles;
    el.hudVolume.textContent = `${(state.counts.totalMl / 1000).toFixed(1)} / 33.7 L`;
    el.hudProgressFill.style.width = `${Math.min(100, (state.counts.totalBottles / TARGETS.total) * 100)}%`;
    el.hudBeer.textContent = state.counts.beer;
    el.hudDongli.textContent = state.counts.dongli;
    el.hudVsop.textContent = state.counts.vsop;
    el.hudScore.textContent = state.score.toLocaleString();

    if (state.combo >= 2) {
      el.hudComboWrap.classList.remove('combo-inactive');
      el.hudCombo.textContent = state.combo;
      el.hudComboWrap.classList.toggle('fever', state.fever);
    } else {
      el.hudComboWrap.classList.add('combo-inactive');
      el.hudComboWrap.classList.remove('fever');
    }

    // Spacebar pad updates
    el.padSpaceFill.style.width = `${(state.burpCharge / 8) * 100}%`;
    if (state.mode === 'boss') {
      el.padSpace.classList.add('boss-mode');
      el.padSpace.classList.remove('ready');
      el.padSpaceIcon.textContent = '🔥';
      el.padSpaceTitle.textContent = '狂按吹瓶!!';
      el.padSpaceSub.textContent = `还剩 ${state.round.boss.hp} 口`;
    } else {
      el.padSpace.classList.remove('boss-mode');
      const ready = state.burpCharge >= 8;
      el.padSpace.classList.toggle('ready', ready);
      el.padSpaceIcon.textContent = ready ? '💨' : '🍋';
      el.padSpaceTitle.textContent = ready ? '放醒酒嗝!' : '醒酒嗝';
      el.padSpaceSub.textContent = ready ? '已满! 醒酒-24%' : `充能 ${state.burpCharge}/8`;
    }
  }

  /* ------------------------------------------------
   *  UPDATE LOOP
   * ------------------------------------------------ */
  function update(dt) {
    state.time += dt;
    state.beatPulse = Math.max(0, state.beatPulse - dt * 4.5);
    state.shakeAmt = Math.max(0, state.shakeAmt - dt * 36);
    state.hurtFlash = Math.max(0, state.hurtFlash - dt * 1.6);
    state.coasterFlash = Math.max(0, state.coasterFlash - dt);
    state.chugAnim = Math.max(0, state.chugAnim - dt * 3.8);
    if (state.quipTimer > 0) state.quipTimer -= dt;
    if (state.charStateTimer > 0) {
      state.charStateTimer -= dt;
      if (state.charStateTimer <= 0 && (state.mode === 'playing' || state.mode === 'boss')) {
        state.charState = state.fever ? 'fever' : state.mode === 'boss' ? 'boss' : state.tipsy >= 78 ? 'dizzy' : 'idle';
      }
    }

    // Update thrown empty bottle arcs landing behind 337
    for (let i = state.thrownEmpties.length - 1; i >= 0; i--) {
      const b = state.thrownEmpties[i];
      b.p += dt * 3.2;
      if (b.p >= 1) {
        state.stack.push({ type: b.type, variant: b.variant, x: b.tx, y: b.ty, rot: b.rot });
        state.thrownEmpties.splice(i, 1);
      }
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Popups
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const p = state.popups[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.popups.splice(i, 1);
        continue;
      }
      p.y += p.vy * dt;
      p.vy *= 0.92;
    }

    // Flying corks
    for (let i = state.flyingBottles.length - 1; i >= 0; i--) {
      const f = state.flyingBottles[i];
      f.life -= dt;
      if (f.life <= 0) {
        state.flyingBottles.splice(i, 1);
        continue;
      }
      f.vy += 880 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.rot += f.vrot * dt;
    }

    // Victory showcase loop
    if (state.mode === 'victory') {
      state.vicTime += dt;
      if (Math.random() < dt * 1.15) {
        spawnFirework(140 + Math.random() * 620, 90 + Math.random() * 210);
      }
      if (state.confetti.length < 95 && Math.random() < dt * 12) {
        spawnConfettiBurst(8);
      }
      for (let i = state.fireworks.length - 1; i >= 0; i--) {
        const fw = state.fireworks[i];
        fw.life -= dt;
        if (fw.life <= 0) { state.fireworks.splice(i, 1); continue; }
        fw.vy += 200 * dt;
        fw.vx *= 0.97;
        fw.x += fw.vx * dt;
        fw.y += fw.vy * dt;
      }
      for (let i = state.confetti.length - 1; i >= 0; i--) {
        const c = state.confetti[i];
        c.y += c.vy * dt;
        c.x += c.vx * dt + Math.sin(state.time * 3 + i) * 28 * dt;
        c.rot += c.vrot * dt;
        if (c.y > LOGICAL_H + 30) state.confetti.splice(i, 1);
      }
      return;
    }

    if (state.mode === 'playing') {
      state.elapsedSec += dt;
      state.roundTime += dt;

      // Fever countdown
      if (state.fever) {
        state.feverTimer -= dt;
        state.tipsy = Math.max(0, state.tipsy - dt * 2.2);
        if (state.feverTimer <= 0) {
          state.fever = false;
          Sound.setMusicMood(state.round.bpm, false);
        }
      }

      // Check conveyor bottles & misses
      const tt = state.round.travelTime;
      const speed = (START_X - HIT_X) / tt;
      let anyLeft = false;
      for (const b of state.round.items) {
        if (b.done || b.missed) continue;
        anyLeft = true;
        if (b.wrongFlash > 0) b.wrongFlash -= dt;
        if (b.snapHold > 0) {
          // Gentle cushion on VSOP after cork pop so double-tap feels snappy and fair!
          b.tHit += dt * 0.45;
          b.snapHold -= dt;
        }
        const bx = HIT_X + (b.tHit - state.roundTime) * speed;
        if (bx < HIT_X - 118) {
          b.missed = true;
          if (b.type === 'lemon') {
            spawnPopup(HIT_X - 60, LANE_Y - 120, '错过柠檬', '#cbd5e1', 20);
          } else {
            Sound.playMiss();
            state.missCount += 1;
            state.combo = 0;
            state.fever = false;
            state.feverTimer = 0;
            Sound.setMusicMood(state.round.bpm, false);
            state.tipsy = Math.min(100, state.tipsy + 18);
            state.hurtFlash = 0.4;
            state.shakeAmt = 12;
            spawnPopup(HIT_X - 40, LANE_Y - 135, '漏酒啦! +18%', '#fb7185', 28);
            say('哎呀漏了！可惜！', 1.3);
            if (state.tipsy >= 100) {
              triggerGameOver();
              return;
            }
          }
          syncHUD();
        }
      }

      // Highlight active pad hint
      const active = findActiveBottle();
      el.padBeer.classList.toggle('hint-glow', !!(active && active.item.type === 'beer'));
      el.padDongli.classList.toggle('hint-glow', !!(active && active.item.type === 'dongli'));
      el.padVsop.classList.toggle('hint-glow', !!(active && active.item.type === 'vsop'));

      if (!anyLeft) {
        // Trigger Round Boss Chug!
        state.mode = 'boss';
        state.charState = 'boss';
        el.padBeer.classList.remove('hint-glow');
        el.padDongli.classList.remove('hint-glow');
        el.padVsop.classList.remove('hint-glow');
        say(`${state.round.boss.title} 拼命吹瓶！`, 2.0);
        spawnPopup(680, 175, `🔥 ${state.round.boss.title} 🔥`, '#fde047', 40);
        syncHUD();
      }
    } else if (state.mode === 'boss') {
      state.elapsedSec += dt;
      const boss = state.round.boss;
      boss.hitFlash = Math.max(0, boss.hitFlash - dt * 6);
      boss.timeLeft -= dt;
      if (boss.timeLeft <= 0 && boss.hp > 0) {
        // Ran out of time on giant bottle! Big tipsy penalty + push into next round (or KO!)
        state.tipsy = Math.min(100, state.tipsy + 38);
        state.hurtFlash = 0.5;
        Sound.playWrong();
        if (state.tipsy >= 100) {
          triggerGameOver();
          return;
        }
        // Still award remaining bottles as "slower chug" so total hits 72 if they survive!
        for (let i = 0; i < boss.rewardCount; i++) {
          state.counts[boss.rewardType] += 1;
          state.counts.totalBottles += 1;
          state.counts.totalMl += ML[boss.rewardType];
          addStackBottle(boss.rewardType, i % 2 === 0 ? 'cyan' : 'pink');
        }
        spawnPopup(680, 190, '差一点! 上头 +38%', '#fb7185', 32);
        syncHUD();
        if (state.roundIdx >= 2) {
          setTimeout(() => triggerVictory(), 750);
          state.mode = 'roundClear';
          state.roundClearTimer = 99;
        } else {
          state.mode = 'roundClear';
          state.roundClearTimer = 1.6;
        }
      }
    } else if (state.mode === 'roundClear') {
      state.roundClearTimer -= dt;
      if (state.roundClearTimer <= 0 && state.roundIdx < 2) {
        state.roundIdx += 1;
        state.roundTime = 0;
        state.round = buildRoundQueue(state.roundIdx, state.hellMode);
        state.mode = 'playing';
        Sound.setMusicMood(state.round.bpm, state.fever);
        spawnPopup(LOGICAL_W / 2, 220, state.round.label, '#fde047', 42);
        syncHUD();
      }
    }
  }

  /* ------------------------------------------------
   *  RENDER LOOP
   * ------------------------------------------------ */
  function drawBottleKeyBadge(bx, by, item) {
    const labelMap = { beer: 'A', dongli: 'S', vsop: item.hitsLeft === 2 ? 'D×2' : 'D 干!', lemon: 'Space' };
    const bgMap = { beer: '#fde047', dongli: '#22d3ee', vsop: '#b91c1c', lemon: '#34d399' };
    const fgMap = { beer: Art.INK, dongli: Art.INK, vsop: '#fff5cc', lemon: Art.INK };
    const text = labelMap[item.type];
    const w = item.type === 'lemon' ? 68 : item.type === 'vsop' ? 54 : 34;

    ctx.save();
    ctx.translate(bx, by);
    Art.roundRect(ctx, -w / 2, -16, w, 30, 10);
    Art.strokeFill(ctx, bgMap[item.type], item.type === 'vsop' ? '#ffcf4a' : Art.INK, 3);
    ctx.fillStyle = fgMap[item.type];
    ctx.font = `900 14px ${Art.FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, -0.5);
    ctx.restore();
  }

  function render() {
    ctx.save();

    // Victory grand stage!
    if (state.mode === 'victory' && state.lastPosterData) {
      Art.drawVictoryStage(ctx, LOGICAL_W, LOGICAL_H, state.lastPosterData, state.time, state.vicTime);

      // Render fireworks & confetti on top
      state.fireworks.forEach((fw) => {
        ctx.globalAlpha = Math.max(0, fw.life / fw.maxLife);
        ctx.fillStyle = fw.color;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, fw.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      state.confetti.forEach((c) => {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      });

      ctx.restore();
      return;
    }

    // Screen shake & tipsy gentle sway during gameplay
    const sx = (Math.random() - 0.5) * state.shakeAmt;
    const sy = (Math.random() - 0.5) * state.shakeAmt;
    if (state.mode === 'playing' && state.tipsy >= 72) {
      ctx.translate(LOGICAL_W / 2 + sx, LOGICAL_H / 2 + sy);
      ctx.rotate(Math.sin(state.time * 2.2) * ((state.tipsy - 72) / 28) * 0.018);
      ctx.translate(-LOGICAL_W / 2, -LOGICAL_H / 2);
    } else {
      ctx.translate(sx, sy);
    }

    // Background cozy neon bar!
    Art.drawBarScene(ctx, LOGICAL_W, LOGICAL_H, {
      time: state.time,
      fever: state.fever,
      beatPulse: state.beatPulse,
      tipsy: state.tipsy,
      stack: state.stack,
    });

    // Flying empty bottles arcing into the mountain behind 337
    state.thrownEmpties.forEach((b) => {
      const u = b.p;
      const x = b.sx + (b.tx - b.sx) * u;
      const y = b.sy + (b.ty - b.sy) * u - Math.sin(u * Math.PI) * 140;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(u * Math.PI * 2.2 + b.rot);
      Art.drawDrinkByType(ctx, b.type, { scale: 0.52, empty: true, variant: b.variant, foam: false, outline: 2.5 });
      ctx.restore();
    });

    // Protagonist 337!
    let cState = state.charState;
    if (state.mode === 'gameover') cState = 'gameover';
    else if (state.mode === 'title') cState = 'idle';
    const charX = state.mode === 'gameover' ? 350 : state.mode === 'title' ? 300 : 288;
    const charY = state.mode === 'gameover' ? 452 : state.mode === 'title' ? 430 : 422;
    const charScale = state.mode === 'gameover' ? 1.15 : state.mode === 'title' ? 1.18 : 1.0;
    Art.draw337(ctx, charX, charY, {
      scale: charScale,
      time: state.time,
      tipsy: state.tipsy,
      state: cState,
      chugAmt: state.chugAnim,
      drinkType: state.chugType,
      beatPulse: state.beatPulse,
      hurtFlash: state.hurtFlash,
    });

    // Cute speech bubble for 337 (positioned cleanly left-above so it never overlaps the wall Polaroid!)
    if (state.quipTimer > 0 && state.mode !== 'title' && state.mode !== 'gameover') {
      ctx.save();
      ctx.translate(278, 152);
      ctx.font = `900 18px ${Art.FONT}`;
      const tw = Math.max(120, ctx.measureText(state.quipText).width + 36);
      Art.roundRect(ctx, -tw / 2, -24, tw, 46, 20);
      Art.strokeFill(ctx, '#fff9ee', Art.INK, 3.5);
      ctx.beginPath();
      ctx.moveTo(-26, 20);
      ctx.lineTo(-42, 38);
      ctx.lineTo(-6, 20);
      ctx.closePath();
      Art.strokeFill(ctx, '#fff9ee', Art.INK, 3);
      ctx.fillStyle = '#991b1b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.quipText, 0, -1);
      ctx.restore();
    }

    // Gameplay props: Coaster, Tipsy Gauge, Conveyor Bottles, Boss Drink!
    if (state.mode === 'playing' || state.mode === 'roundClear' || state.mode === 'paused') {
      Art.drawCoaster(ctx, HIT_X, LANE_Y - 10, state.time, state.beatPulse, state.fever, state.coasterFlash > 0 ? state.coasterFlashType : '');
      Art.drawTipsyGauge(ctx, 76, 178, state.tipsy, state.time);

      if (state.round) {
        const tt = state.round.travelTime;
        const speed = (START_X - HIT_X) / tt;
        // Draw back-to-front so frontmost bottle overlaps cleanly
        for (let i = state.round.items.length - 1; i >= 0; i--) {
          const b = state.round.items[i];
          if (b.done || b.missed) continue;
          const bx = HIT_X + (b.tHit - state.roundTime) * speed;
          if (bx > LOGICAL_W + 100 || bx < HIT_X - 150) continue;

          const inZone = Math.abs(bx - HIT_X) <= 130;
          const wobble = b.wrongFlash > 0 ? Math.sin(state.time * 80) * 8 : 0;

          // Contact shadow under bottle
          ctx.fillStyle = 'rgba(0,0,0,0.34)';
          ctx.beginPath();
          ctx.ellipse(bx, LANE_Y - 2, b.type === 'vsop' ? 32 : 24, 9, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.translate(bx + wobble, LANE_Y);
          Art.drawDrinkByType(ctx, b.type, {
            scale: inZone ? 1.1 : 0.96,
            variant: b.variant,
            corkPopped: b.corkPopped,
            glow: inZone || b.type === 'vsop',
            time: state.time,
          });
          ctx.restore();

          // Keycap badge floating directly above bottle
          const badgeY = b.type === 'vsop' ? LANE_Y - 165 : b.type === 'lemon' ? LANE_Y - 96 : LANE_Y - 155;
          drawBottleKeyBadge(bx, badgeY, b);
        }
      }
    } else if (state.mode === 'boss' && state.round && state.round.boss) {
      Art.drawTipsyGauge(ctx, 76, 178, state.tipsy, state.time);
      Art.drawBossDrink(ctx, state.round.boss, state.time);

      // Boss countdown timer bar
      const boss = state.round.boss;
      const pct = Math.max(0, boss.timeLeft / boss.maxTime);
      Art.roundRect(ctx, 480, 628, 400, 26, 13);
      Art.strokeFill(ctx, '#1b0d21', '#fde047', 3.5);
      Art.roundRect(ctx, 484, 632, Math.max(8, 392 * pct), 18, 9);
      ctx.fillStyle = pct < 0.3 ? '#ef4444' : '#34d399';
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = `900 13px ${Art.FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(`剩余 ${boss.timeLeft.toFixed(1)}s`, 680, 646);
    } else if (state.mode === 'title') {
      // Showcase trio sitting gleaming right beside 337 on the warm bar counter!
      const trio = [
        { x: 105, y: 615, type: 'beer', scale: 1.04 },
        { x: 192, y: 625, type: 'dongli', variant: 'cyan', scale: 0.96 },
        { x: 432, y: 625, type: 'dongli', variant: 'pink', scale: 0.96 },
        { x: 525, y: 615, type: 'vsop', scale: 1.12 },
      ];
      trio.forEach((it, idx) => {
        const bob = Math.sin(state.time * 2.5 + idx) * 4;
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(it.x, it.y, 28, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(it.x, it.y + bob);
        Art.drawDrinkByType(ctx, it.type, {
          scale: it.scale,
          variant: it.variant,
          glow: true,
          time: state.time + idx,
        });
        ctx.restore();
      });
    }

    // Flying corks
    state.flyingBottles.forEach((f) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      Art.roundRect(ctx, -9, -12, 18, 24, 5);
      Art.strokeFill(ctx, '#b45309', Art.INK, 2.5);
      ctx.restore();
    });

    // Particles
    state.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Floating Comic Popups
    state.popups.forEach((p) => {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.4);
      ctx.font = `900 ${p.size}px ${Art.FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.strokeStyle = Art.INK;
      ctx.lineJoin = 'round';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });

    ctx.restore();
  }

  let lastTs = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ------------------------------------------------
   *  INPUT HANDLERS (Keyboard + Pointer + Touch!)
   * ------------------------------------------------ */
  const KEY_MAP = {
    KeyA: 'beer',
    ArrowLeft: 'beer',
    Digit1: 'beer',
    KeyJ: 'beer',

    KeyS: 'dongli',
    ArrowDown: 'dongli',
    Digit2: 'dongli',
    KeyK: 'dongli',

    KeyD: 'vsop',
    ArrowRight: 'vsop',
    Digit3: 'vsop',
    KeyL: 'vsop',

    Space: 'space',
    Enter: 'space',
  };

  window.addEventListener('keydown', (e) => {
    if (e.repeat && state.mode !== 'boss') return;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      togglePause();
      return;
    }
    const action = KEY_MAP[e.code];
    if (!action) return;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (state.mode === 'title' && action !== 'space') return;
    handleAction(action);
  });

  // Pointer click directly on boss drink!
  el.canvas.addEventListener('pointerdown', (e) => {
    if (state.mode === 'boss') {
      e.preventDefault();
      handleAction('space');
    } else if (state.mode === 'victory') {
      const rect = el.canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
      const cy = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;
      spawnFirework(cx, cy);
      spawnConfettiBurst(24);
    }
  });

  [el.padBeer, el.padDongli, el.padVsop, el.padSpace].forEach((pad) => {
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleAction(pad.dataset.action);
    });
  });

  function toggleMuteUI() {
    const m = Sound.toggleMute();
    el.btnMute.textContent = m ? '🔇' : '🔊';
    el.btnTitleMute.textContent = m ? '🔇' : '🔊';
  }
  el.btnMute.addEventListener('click', toggleMuteUI);
  el.btnTitleMute.addEventListener('click', toggleMuteUI);
  el.btnPause.addEventListener('click', togglePause);
  el.btnResume.addEventListener('click', togglePause);
  el.btnPauseRestart.addEventListener('click', () => startGame(state.hellMode));
  el.btnPauseTitle.addEventListener('click', returnToTitle);
  el.btnStart.addEventListener('click', () => startGame(false));
  el.btnStartHell.addEventListener('click', () => startGame(true));
  el.btnRetry.addEventListener('click', () => startGame(state.hellMode));
  el.btnGoTitle.addEventListener('click', returnToTitle);

  el.btnVicCheer.addEventListener('click', () => {
    spawnFirework(220 + Math.random() * 480, 120 + Math.random() * 180);
    spawnFirework(260 + Math.random() * 440, 150 + Math.random() * 160);
    spawnConfettiBurst(60);
    state.victoryQuip = pick(QUIPS_VICTORY);
    if (state.lastPosterData) state.lastPosterData.victoryQuip = state.victoryQuip;
  });

  el.btnVicHell.addEventListener('click', () => startGame(true));
  el.btnVicRetry.addEventListener('click', () => startGame(false));

  el.btnVicPoster.addEventListener('click', () => {
    if (!state.lastPosterData) return;
    const url = Art.renderVictoryPoster(state.lastPosterData);
    el.posterImg.src = url;
    el.btnPosterDownload.href = url;
    el.ovPoster.classList.remove('hidden');
  });
  el.btnPosterClose.addEventListener('click', () => el.ovPoster.classList.add('hidden'));
  el.btnPosterDone.addEventListener('click', () => el.ovPoster.classList.add('hidden'));

  // Lightweight debug/test handle for automated verification only
  G._debug = {
    getState: () => state,
    startGame,
    handleAction,
    triggerVictory,
    triggerGameOver,
    forceBoss: () => {
      if (!state.round) startGame(false);
      state.mode = 'boss';
      state.charState = 'boss';
      syncHUD();
    },
    forceFever: () => {
      state.fever = true;
      state.feverTimer = 10;
      state.combo = 12;
      state.charState = 'fever';
      syncHUD();
    },
    fillToVictory: () => {
      state.counts = { beer: 26, dongli: 27, vsop: 19, totalBottles: 72, totalMl: 33725 };
      state.score = 29850;
      state.maxCombo = 42;
      state.judgedCount = 58;
      state.perfectCount = 49;
      state.missCount = 0;
      state.wrongCount = 1;
      state.elapsedSec = 84;
      triggerVictory();
    },
    renderPoster: () => state.lastPosterData && Art.renderVictoryPoster(state.lastPosterData),
  };
})();
