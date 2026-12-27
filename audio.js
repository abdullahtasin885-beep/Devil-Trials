/* ছোট সাউন্ড ইফেক্ট, কোনো ফাইল ছাড়াই। ব্রাউজার অনুমতি দিলে তবেই বাজে। */
(() => {
  let ctx = null;

  const ensure = () => {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  function tone(freq, dur, type, vol, slide) {
    if (!DT.Store || !DT.Store.data.settings.sound) return;
    const c = ensure();
    if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur + 0.02);
  }

  const SFX = {
    jump: () => tone(420, 0.12, 'sine', 0.04, 1.8),
    land: () => tone(160, 0.08, 'triangle', 0.03),
    catch: () => tone(660, 0.12, 'triangle', 0.05),
    death: () => tone(150, 0.45, 'sawtooth', 0.06, 0.3),
    click: () => tone(880, 0.06, 'square', 0.02),
    win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.06), i * 110))
  };

  DT.Audio = {
    unlock: ensure,
    play(name) { if (SFX[name]) SFX[name](); }
  };
})();
