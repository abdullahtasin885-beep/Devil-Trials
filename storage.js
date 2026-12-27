/* অগ্রগতি ও সেটিংস সংরক্ষণ (ব্রাউজারের localStorage)। ব্যর্থ হলেও গেম চলবে। */
(() => {
  const KEY = DT.CFG.STORAGE_KEY;
  const data = { unlocked: 1, best: {}, settings: { sound: true, shake: true } };

  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (typeof s.unlocked === 'number') data.unlocked = s.unlocked;
      if (s.best && typeof s.best === 'object') data.best = s.best;
      if (s.settings) Object.assign(data.settings, s.settings);
    }
  } catch (e) { /* নষ্ট ডেটা হলে নতুন করে শুরু */ }

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
  };

  DT.Store = {
    data,
    isUnlocked: i => i < data.unlocked,
    best: i => data.best[i],
    recordWin(i, deaths) {
      const prev = data.best[i];
      if (prev === undefined || deaths < prev) data.best[i] = deaths;
      data.unlocked = Math.max(data.unlocked, Math.min(i + 2, DT.LEVELS.length));
      save();
    },
    setSetting(key, value) { data.settings[key] = value; save(); },
    reset() { data.unlocked = 1; data.best = {}; save(); }
  };
})();
