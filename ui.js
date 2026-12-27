/* স্ক্রিন বদল, HUD, বার্তা, লেভেল-গ্রিড ও সেটিংস। গেমের নিয়ম এখানে নেই। */
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const el = {
    hLevel: $('#hLevel'), hName: $('#hName'), hDeaths: $('#hDeaths'), hTime: $('#hTime'),
    toast: $('#toast'), flash: $('#flash'), grid: $('#levelGrid'),
    sound: $('#optSound'), shake: $('#optShake'),
    wTitle: $('#wTitle'), wDeaths: $('#wDeaths'), wBest: $('#wBest'), wNext: $('#wNext'),
    dTime: $('#dTime'), dDeaths: $('#dDeaths'), dVerdict: $('#dVerdict')
  };
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  let screen = 'menu', onAction = () => {}, toastTimer = 0;

  const UI = {
    fmt,
    onAction(fn) { onAction = fn; },
    current: () => screen,
    isCard: () => screen !== 'game',

    show(name) {
      screen = name;
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      $$('.screen').forEach(s => s.classList.toggle('active', s.dataset.screen === name));
      document.body.dataset.mode = name === 'game' ? 'game' : 'menu';
    },

    clickPrimary() {
      const b = document.querySelector('.screen.active .btn-primary');
      if (b) b.click();
    },

    setHudLevel(i, name, total) {
      el.hLevel.textContent = `${i + 1} / ${total}`;
      el.hName.textContent = name;
    },
    setHudStats(deaths, time) {
      el.hDeaths.textContent = deaths;
      el.hTime.textContent = fmt(time);
    },

    toast(msg, ms = 2200) {
      el.toast.textContent = msg;
      el.toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.toast.classList.remove('show'), ms);
    },

    flash() {
      el.flash.classList.remove('go');
      void el.flash.offsetWidth;
      el.flash.classList.add('go');
    },

    buildLevels(levels, store) {
      el.grid.innerHTML = levels.map((lv, i) => {
        const open = store.isUnlocked(i);
        const best = store.best(i);
        const label = !open ? 'বন্ধ' : best !== undefined ? `সেরা: ${best} মৃত্যু` : 'নতুন';
        return `<button class="lv${best !== undefined ? ' done' : ''}" data-action="pick" data-index="${i}" ${open ? '' : 'disabled'}>
          <span class="n">স্তর ${i + 1}</span>
          <span class="t">${lv.name}</span>
          <span class="b">${label}</span>
        </button>`;
      }).join('');
    },

    syncSettings(s) {
      el.sound.checked = !!s.sound;
      el.shake.checked = !!s.shake;
    },

    fillWin(d) {
      el.wDeaths.textContent = d.deaths;
      el.wBest.textContent = d.best;
      el.wNext.textContent = d.next;
    },

    fillDone(d) {
      el.dTime.textContent = d.time;
      el.dDeaths.textContent = d.deaths;
      el.dVerdict.textContent = d.verdict;
    }
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b || b.disabled) return;
    DT.Audio.play('click');
    onAction(b.dataset.action, b.dataset);
  });
  el.sound.addEventListener('change', () => onAction('setting', { key: 'sound', value: el.sound.checked }));
  el.shake.addEventListener('change', () => onAction('setting', { key: 'shake', value: el.shake.checked }));

  DT.UI = UI;
})();
