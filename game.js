/* গেমের অবস্থা (state) ও মূল লুপ। সব অংশকে এখানে যুক্ত করা হয়। */
(() => {
  const C = DT.CFG, W = DT.World, Input = DT.Input, UI = DT.UI, FX = DT.FX, R = DT.Render;
  const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;

  // state: menu | play | dead | paused | win | done
  const G = { state: 'menu', li: 0, deaths: 0, total: 0, time: 0, deadT: 0, shake: 0, last: 0 };
  const themeOf = i => DT.THEMES[DT.LEVELS[i].theme] || DT.THEMES.night;

  function loadLevel(i, keepDeaths) {
    G.li = i;
    W.load(i);
    if (!keepDeaths) G.deaths = 0;
    G.state = 'play';
    G.deadT = 0;
    Input.reset();
    UI.show('game');
    UI.setHudLevel(i, DT.LEVELS[i].name, DT.LEVELS.length);
    UI.setHudStats(G.deaths, G.time);
    if (!keepDeaths) UI.toast(DT.LEVELS[i].hint, 3200);
  }

  function startRun(i) {
    G.total = 0;
    G.time = 0;
    loadLevel(i, false);
  }

  function die(reason) {
    if (G.state !== 'play') return;
    G.state = 'dead';
    G.deadT = C.DEATH_DELAY;
    G.deaths++;
    G.total++;
    G.shake = 0.5;
    const p = W.P, T = themeOf(G.li);
    FX.burst(p.x + p.w / 2, p.y + p.h / 2, T.accent, 34);
    DT.Audio.play('death');
    UI.flash();
    UI.toast(`${DT.TEXT.deaths[reason] || 'মরে গেছ!'} ${DT.TEXT.pick()}`, 1900);
    UI.setHudStats(G.deaths, G.time);
  }

  function win() {
    DT.Audio.play('win');
    const i = G.li, isLast = i === DT.LEVELS.length - 1;
    const prevBest = DT.Store.best(i);
    DT.Store.recordWin(i, G.deaths);
    if (isLast) {
      G.state = 'done';
      FX.confetti(160);
      UI.fillDone({ time: UI.fmt(G.time), deaths: G.total, verdict: DT.TEXT.verdict(G.total) });
      UI.show('done');
    } else {
      G.state = 'win';
      const best = prevBest === undefined ? G.deaths : Math.min(prevBest, G.deaths);
      UI.fillWin({ deaths: G.deaths, best, next: DT.LEVELS[i + 1].name });
      UI.show('win');
    }
  }

  function pause() {
    if (G.state !== 'play') return;
    G.state = 'paused';
    UI.show('pause');
  }

  function resume() {
    if (G.state !== 'paused') return;
    G.state = 'play';
    Input.reset();
    UI.show('game');
  }

  function toMenu() {
    G.state = 'menu';
    Input.reset();
    UI.show('menu');
  }

  function onAction(action, data) {
    switch (action) {
      case 'play': startRun(0); break;
      case 'levels': UI.buildLevels(DT.LEVELS, DT.Store); UI.show('levels'); break;
      case 'settings': UI.syncSettings(DT.Store.data.settings); UI.show('settings'); break;
      case 'menu': case 'quit': toMenu(); break;
      case 'pick': if (DT.Store.isUnlocked(+data.index)) startRun(+data.index); break;
      case 'pause': pause(); break;
      case 'resume': resume(); break;
      case 'restart': loadLevel(G.li, true); break;
      case 'next': loadLevel(G.li + 1, false); break;
      case 'again': startRun(0); break;
      case 'setting': DT.Store.setSetting(data.key, data.value); break;
      case 'reset':
        DT.Store.reset();
        UI.buildLevels(DT.LEVELS, DT.Store);
        UI.toast('অগ্রগতি মুছে ফেলা হয়েছে');
        break;
    }
  }

  function handleEvent(ev) {
    if (ev.type === 'death') die(ev.reason);
    else if (ev.type === 'win') win();
  }

  function frame(ms) {
    const t = ms / 1000;
    const dt = Math.min((ms - G.last) / 1000 || 0, 0.033);
    G.last = ms;

    if (G.state === 'play') {
      G.time += dt;
      const ev = W.update(dt, Input);
      if (ev) handleEvent(ev);
      UI.setHudStats(G.deaths, G.time);
    } else if (G.state === 'dead') {
      G.deadT -= dt;
      if (G.deadT <= 0) loadLevel(G.li, true);
    }

    FX.update(dt);
    G.shake = Math.max(0, G.shake - dt * 2);
    const shakeOn = DT.Store.data.settings.shake && !reduced && G.shake > 0;
    const showWorld = ['play', 'dead', 'paused', 'win', 'done'].includes(G.state);
    R.draw({
      world: W,
      theme: G.li !== undefined && W.def ? themeOf(G.li) : DT.THEMES.night,
      now: t,
      shakeX: shakeOn ? (Math.random() - 0.5) * G.shake * 30 : 0,
      shakeY: shakeOn ? (Math.random() - 0.5) * G.shake * 30 : 0,
      showWorld,
      showPlayer: G.state !== 'dead'
    });
    requestAnimationFrame(frame);
  }

  function init() {
    R.init(document.getElementById('stage'));
    UI.onAction(onAction);
    Input.bind({
      isPlaying: () => G.state === 'play',
      isCard: () => UI.isCard(),
      onConfirm: () => UI.clickPrimary(),
      onPause: () => {
        if (G.state === 'play') pause();
        else if (G.state === 'paused') resume();
      },
      onRestart: () => {
        if (G.state === 'play') die('self');
        else if (G.state === 'paused') loadLevel(G.li, true);
      },
      onBlur: () => pause()
    });
    window.addEventListener('pointerdown', () => DT.Audio.unlock(), { once: true });
    window.addEventListener('keydown', () => DT.Audio.unlock(), { once: true });
    G.last = performance.now();
    UI.show('menu');
    requestAnimationFrame(frame);
  }

  DT.Game = { init };
})();
