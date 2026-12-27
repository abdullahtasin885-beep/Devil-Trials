/* সব আঁকার কাজ (canvas)। অবস্থা বদলায় না, শুধু দেখায়। */
(() => {
  const C = DT.CFG;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let cv = null, ctx = null, DPR = 1, VW = 0, VH = 0, sc = 1, ox = 0, oy = 0;
  let stars = [];
  const trail = [];

  // কণা: বিস্ফোরণ ও রঙিন কনফেত্তি
  const FX = {
    list: [],
    burst(x, y, color, n) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU, s = 60 + Math.random() * 240;
        FX.list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80,
          life: 0.7 + Math.random() * 0.6, max: 1.3, c: color,
          r: 1.5 + Math.random() * 2.8, g: 420, rect: false, rot: 0, vr: 0 });
      }
    },
    confetti(n) {
      const cols = ['#ffd27a', '#ff4d6d', '#7fe9ff', '#7dffa8', '#c25cff', '#ffffff'];
      for (let i = 0; i < n; i++) {
        FX.list.push({ x: Math.random() * C.W, y: -10 - Math.random() * 200,
          vx: (Math.random() - 0.5) * 120, vy: 60 + Math.random() * 120,
          life: 6, max: 6, c: cols[i % cols.length], r: 5 + Math.random() * 4,
          g: 80, rect: true, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 8 });
      }
    },
    update(dt) {
      for (const p of FX.list) {
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.rot += p.vr * dt;
      }
      FX.list = FX.list.filter(p => p.life > 0);
    },
    draw() {
      for (const p of FX.list) {
        ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
        ctx.fillStyle = p.c;
        if (p.rect) {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * 0.6); ctx.restore();
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
  };
  DT.FX = FX;

  const hexA = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };

  function rr(x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    VW = window.innerWidth; VH = window.innerHeight;
    cv.width = Math.floor(VW * DPR); cv.height = Math.floor(VH * DPR);
    sc = Math.min(VW / C.W, VH / C.H);
    ox = (VW - C.W * sc) / 2; oy = (VH - C.H * sc) / 2;
  }

  function drawSky(T, now) {
    // দুটি নরম আলোর মেঘ, যেগুলো আস্তে নড়ে
    const dx = Math.sin(now * 0.05) * 60, dy = Math.cos(now * 0.04) * 30;
    for (const [x, y, r, a] of [[260 + dx, 120 + dy, 320, 0.13], [740 - dx, 380 - dy, 380, 0.09]]) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, hexA(T.accent, a));
      g.addColorStop(1, hexA(T.accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    // চাঁদ
    const mg = ctx.createRadialGradient(800, 90, 20, 800, 90, 120);
    mg.addColorStop(0, hexA(T.glow, 0.35)); mg.addColorStop(1, hexA(T.glow, 0));
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(800, 90, 120, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff4da'; ctx.beginPath(); ctx.arc(800, 90, 26, 0, TAU); ctx.fill();
    // তারা
    for (const s of stars) {
      const a = 0.25 + 0.35 * Math.sin(now * s.s + s.p);
      ctx.fillStyle = `rgba(255,240,255,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(255,255,255,.03)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 0; x <= C.W; x += 60) { ctx.moveTo(x, 0); ctx.lineTo(x, C.H); }
    for (let y = 0; y <= C.H; y += 60) { ctx.moveTo(0, y); ctx.lineTo(C.W, y); }
    ctx.stroke();
  }

  function drawBlock(x, y, w, h, alpha, T, line) {
    ctx.globalAlpha = alpha;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, T.block[0]); g.addColorStop(1, T.block[1]);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = line || T.line; ctx.fillRect(x, y, w, 2);
    ctx.globalAlpha = 1;
  }

  function drawSpikes(x, base, w, h, color) {
    if (h <= 0) return;
    const n = Math.max(1, Math.floor(w / 14)), cw = w / n;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sx = x + i * cw;
      ctx.moveTo(sx, base); ctx.lineTo(sx + cw / 2, base - h); ctx.lineTo(sx + cw, base);
    }
    ctx.fill();
  }

  function drawCrusher(e, T) {
    if (e.y > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(e.x + e.w / 2, 0); ctx.lineTo(e.x + e.w / 2, e.y); ctx.stroke();
    }
    const g = ctx.createLinearGradient(0, e.y, 0, e.y + e.h);
    g.addColorStop(0, '#7a2a40'); g.addColorStop(1, '#3b1222');
    ctx.fillStyle = g; ctx.fillRect(e.x, e.y, e.w, e.h);
    ctx.fillStyle = T.accent;
    for (let i = 0; i < e.w; i += 12) {
      ctx.beginPath();
      ctx.moveTo(e.x + i, e.y + e.h); ctx.lineTo(e.x + i + 6, e.y + e.h - 10); ctx.lineTo(e.x + i + 12, e.y + e.h);
      ctx.fill();
    }
  }

  function drawSaw(e, T) {
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.ang);
    ctx.fillStyle = T.cool; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10;
      ctx.lineTo(Math.cos(a) * e.r * 1.25, Math.sin(a) * e.r * 1.25);
      ctx.lineTo(Math.cos(a + 0.18) * e.r, Math.sin(a + 0.18) * e.r);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a0f2e'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawDoor(e, T, now) {
    const { x, y, w, h } = e, cx = x + w / 2, cy = y + h / 2;
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, h * 1.2);
    glow.addColorStop(0, hexA(T.glow, 0.3 + 0.14 * Math.sin(now * 3)));
    glow.addColorStop(1, hexA(T.glow, 0));
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, h * 1.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a1a3a'; rr(x, y, w, h, w / 2); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.fillStyle = T.glow;
    rr(x + 6, y + 8, w - 12, h - 8, (w - 12) / 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawEntity(e, T, now) {
    switch (e.type) {
      case 'solid': drawBlock(e.x, e.y, e.w, e.h, 1, T); return;
      case 'fake': if (!e.gone) drawBlock(e.x, e.y, e.w, e.h, 1, T); return;   // নকল মাটি হুবহু আসলের মতো
      case 'ghost': if (e.vis > 0.02) drawBlock(e.x, e.y, e.w, e.h, e.vis * 0.85, T); return;
      case 'mover': drawBlock(e.x, e.y, e.w, e.h, 1, T, T.cool); return;
      case 'spike': drawSpikes(e.x, e.y + e.h, e.w, e.h, T.accent); return;
      case 'tspike': if (e.up > 0.02) drawSpikes(e.x, e.y, e.w, 24 * e.up, T.accent); return;
      case 'crusher': drawCrusher(e, T); return;
      case 'saw': drawSaw(e, T); return;
      case 'goal': case 'fakegoal': drawDoor(e, T, now); return;
    }
  }

  function drawPlayer(P, now) {
    const cx = P.x + P.w / 2, cy = P.y + P.h / 2;
    trail.push({ x: cx, y: cy });
    if (trail.length > 8) trail.shift();
    trail.forEach((t, i) => {
      ctx.globalAlpha = (i / trail.length) * 0.22;
      ctx.fillStyle = '#ffd27a';
      rr(t.x - P.w / 2 + 2, t.y - P.h / 2 + 2, P.w - 4, P.h - 4, 6); ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.shadowColor = 'rgba(255,210,122,.6)'; ctx.shadowBlur = 16;
    const g = ctx.createLinearGradient(0, P.y, 0, P.y + P.h);
    g.addColorStop(0, '#fff3d0'); g.addColorStop(1, '#ff9a5a');
    ctx.fillStyle = g; rr(P.x, P.y, P.w, P.h, 7); ctx.fill();
    ctx.restore();

    const look = P.vx > 0 ? 1 : P.vx < 0 ? -1 : 0;
    ctx.fillStyle = '#1a0f1e';
    if ((now % 3.2) < 0.12) {
      ctx.fillRect(P.x + 4, P.y + 11, 4, 1.5);
      ctx.fillRect(P.x + P.w - 8, P.y + 11, 4, 1.5);
    } else {
      for (const ex of [P.x + 6, P.x + P.w - 8]) {
        ctx.beginPath(); ctx.arc(ex + look, P.y + 11, 2.6, 0, TAU); ctx.fill();
      }
    }
  }

  function drawDark(P) {
    const cx = P.x + P.w / 2, cy = P.y + P.h / 2;
    const d = ctx.createRadialGradient(cx, cy, 60, cx, cy, 210);
    d.addColorStop(0, 'rgba(3,3,12,0)');
    d.addColorStop(1, 'rgba(3,3,12,0.97)');
    ctx.fillStyle = d;
    ctx.fillRect(-200, -200, C.W + 400, C.H + 400);
  }

  // s: {world, theme, now, shakeX, shakeY, showWorld, showPlayer}
  function draw(s) {
    const W = s.world, T = s.theme, now = s.now;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, VH);
    bg.addColorStop(0, T.top); bg.addColorStop(1, T.bot);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, VW, VH);

    ctx.setTransform(DPR * sc, 0, 0, DPR * sc, DPR * (ox + s.shakeX), DPR * (oy + s.shakeY));
    drawSky(T, now);

    if (s.showWorld && W.def) {
      drawGrid();
      for (const e of W.E) drawEntity(e, T, now);
      if (s.showPlayer && W.P) drawPlayer(W.P, now);
      else trail.length = 0;
      FX.draw();
      if (W.def.dark && W.P) drawDark(W.P);
    } else {
      trail.length = 0;
      FX.draw();
    }

    // স্ক্রিনের কিনারায় অন্ধকার (vignette)
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const v = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.4, VW / 2, VH / 2, Math.max(VW, VH) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  }

  DT.Render = {
    init(canvas) {
      cv = canvas;
      ctx = cv.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
      stars = Array.from({ length: 150 }, () => ({
        x: Math.random() * C.W, y: Math.random() * C.H, r: Math.random() * 1.2 + 0.2,
        s: Math.random() * 1.5 + 0.5, p: Math.random() * TAU
      }));
    },
    draw
  };
})();
