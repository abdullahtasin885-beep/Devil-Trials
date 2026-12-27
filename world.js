/* স্তরের বস্তু, খেলোয়াড়ের পদার্থবিদ্যা ও ফাঁদের যুক্তি। আঁকার কাজ এখানে নেই। */
(() => {
  const C = DT.CFG;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const hitsRect = (p, x, y, w, h) => p.x < x + w && p.x + p.w > x && p.y < y + h && p.y + p.h > y;
  const circleRect = (cx, cy, r, p) => {
    const nx = clamp(cx, p.x, p.x + p.w), ny = clamp(cy, p.y, p.y + p.h);
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  };

  const W = { E: [], P: null, def: null, index: 0, buffer: 0, coyote: 0 };

  function build(d) {
    const list = [];
    for (const it of d.items) {
      const [type, ...a] = it;
      if (type === 'solid' || type === 'fake' || type === 'fakegoal') {
        list.push({ type, x: a[0], y: a[1], w: a[2], h: a[3], timer: 0, fall: false, gone: false });
      } else if (type === 'ghost') {
        list.push({ type, x: a[0], y: a[1], w: a[2], h: a[3], vis: 0 });
      } else if (type === 'spike') {
        list.push({ type, x: a[0], y: a[1], w: a[2], h: 18 });
      } else if (type === 'tspike') {
        list.push({ type, x: a[0], y: a[1], w: a[2], tx: a[3], tw: a[4], up: 0, phase: 'idle', timer: 0 });
      } else if (type === 'crusher') {
        list.push({ type, x: a[0], y: 0, w: a[1], h: a[2], tx: a[3], tw: a[4], phase: 'up', timer: 0, target: 434 });
      } else if (type === 'mover') {
        list.push({ type, x: a[0], y: a[1], w: a[2], h: a[3], ax: a[4], bx: a[5], sp: a[6], dir: 1, dx: 0 });
      } else if (type === 'saw') {
        list.push({ type, x: a[0], y: a[1], y0: a[1], y1: a[2], sp: a[3], dir: 1, r: 18, ang: 0 });
      }
    }
    list.push({ type: 'goal', x: d.goal[0], y: d.goal[1], w: 44, h: 50 });
    return list;
  }

  W.load = i => {
    W.index = i;
    W.def = DT.LEVELS[i];
    W.E = build(W.def);
    W.P = {
      x: W.def.start[0], y: W.def.start[1], w: 20, h: 28,
      vx: 0, vy: 0, onGround: false, ref: null, reversed: !!W.def.reverse
    };
    W.buffer = 0;
    W.coyote = 0;
  };

  function solids() {
    const out = [];
    for (const e of W.E) {
      if (e.type === 'solid' || e.type === 'mover') out.push(e);
      else if (e.type === 'fake' && !e.gone && !e.fall) out.push(e);
      else if (e.type === 'ghost' && e.vis > 0.5) out.push(e);
    }
    return out;
  }

  function hazard(P) {
    for (const e of W.E) {
      if (e.type === 'spike' && hitsRect(P, e.x, e.y, e.w, e.h)) return 'spike';
      if (e.type === 'tspike' && e.up > 0.15 && hitsRect(P, e.x, e.y - 24 * e.up, e.w, 24 * e.up)) return 'spike';
      if (e.type === 'crusher' && hitsRect(P, e.x, e.y, e.w, e.h)) return 'crush';
      if (e.type === 'saw' && circleRect(e.x, e.y, e.r, P)) return 'saw';
      if (e.type === 'fakegoal' && hitsRect(P, e.x, e.y, e.w, e.h)) return 'fake';
    }
    return null;
  }

  function updateEntities(dt) {
    const P = W.P;
    for (const e of W.E) {
      switch (e.type) {
        case 'ghost': {
          const near = Math.abs(P.x + P.w / 2 - (e.x + e.w / 2)) < 130 &&
                       Math.abs(P.y + P.h / 2 - (e.y + e.h / 2)) < 170;
          e.vis = clamp(e.vis + (near ? dt * 5 : -dt * 2), 0, 1);
          break;
        }
        case 'fake':
          if (e.fall) { e.y += 700 * dt; if (e.y > C.H + 60) e.gone = true; }
          break;
        case 'mover': {
          const old = e.x;
          e.x += e.dir * e.sp * dt;
          if (e.x < e.ax) { e.x = e.ax; e.dir = 1; }
          if (e.x > e.bx) { e.x = e.bx; e.dir = -1; }
          e.dx = e.x - old;
          break;
        }
        case 'tspike':
          if (e.phase === 'idle' && P.onGround && P.x + P.w > e.tx && P.x < e.tx + e.tw) e.phase = 'rise';
          if (e.phase === 'rise') {
            e.up = Math.min(1, e.up + dt * 12);
            if (e.up >= 1) { e.phase = 'hold'; e.timer = 1.1; }
          } else if (e.phase === 'hold') {
            e.timer -= dt;
            if (e.timer <= 0) e.phase = 'drop';
          } else if (e.phase === 'drop') {
            e.up = Math.max(0, e.up - dt * 6);
            if (e.up <= 0) e.phase = 'idle';
          }
          break;
        case 'crusher':
          if (e.phase === 'up' && P.x + P.w > e.tx && P.x < e.tx + e.tw && P.y > e.y + e.h) e.phase = 'down';
          if (e.phase === 'down') {
            e.y = Math.min(e.target, e.y + 1400 * dt);
            if (e.y >= e.target) { e.phase = 'hold'; e.timer = 0.8; }
          } else if (e.phase === 'hold') {
            e.timer -= dt;
            if (e.timer <= 0) e.phase = 'up';
          } else if (e.phase === 'up') {
            e.y = Math.max(0, e.y - 260 * dt);
          }
          break;
        case 'saw':
          e.y += e.dir * e.sp * dt;
          if (e.y < e.y0) { e.y = e.y0; e.dir = 1; }
          if (e.y > e.y1) { e.y = e.y1; e.dir = -1; }
          e.ang += dt * 14;
          break;
      }
    }
  }

  // ফলাফল: null | {type:'death', reason} | {type:'win'}
  function step(dt, input) {
    const P = W.P;
    if (input.jumpQueued) { W.buffer = C.BUFFER; input.jumpQueued = false; }
    let dir = (input.right() ? 1 : 0) - (input.left() ? 1 : 0);
    if (P.reversed) dir = -dir;

    W.buffer -= dt;
    W.coyote = P.onGround ? C.COYOTE : W.coyote - dt;
    if (W.buffer > 0 && W.coyote > 0) {
      P.vy = -C.JUMP; W.buffer = 0; W.coyote = 0; P.onGround = false;
      DT.Audio.play('jump');
    }

    const h = dt / C.SUBSTEPS;
    for (let i = 0; i < C.SUBSTEPS; i++) {
      if (!input.jumpHeld() && P.vy < 0) P.vy *= 0.97;      // বোতাম ছাড়লে লাফ ছোট হয়
      P.vy = Math.min(C.MAXFALL, P.vy + C.GRAV * h);
      P.vx = dir * C.RUN;
      const S = solids();

      if (P.onGround && P.ref && P.ref.type === 'mover') P.x += P.ref.dx / C.SUBSTEPS;
      P.x = clamp(P.x + P.vx * h, 0, C.W - P.w);
      for (const s of S) {
        if (overlap(P, s)) {
          if (P.vx > 0) P.x = s.x - P.w;
          else if (P.vx < 0) P.x = s.x + s.w;
        }
      }

      const wasAir = !P.onGround;
      P.y += P.vy * h;
      P.onGround = false;
      P.ref = null;
      for (const s of S) {
        if (overlap(P, s)) {
          if (P.vy >= 0) { P.y = s.y - P.h; P.vy = 0; P.onGround = true; P.ref = s; }
          else { P.y = s.y + s.h; P.vy = 0; }
        }
      }
      if (wasAir && P.onGround) DT.Audio.play('land');

      if (P.onGround && P.ref.type === 'fake') {
        P.ref.timer += h;
        if (P.ref.timer > 0.35) P.ref.fall = true;          // মাটি ভেঙে পড়ল
      }

      const hz = hazard(P);
      if (hz) return { type: 'death', reason: hz };
      if (P.y > C.H + 40) return { type: 'death', reason: 'pit' };
      const g = W.E.find(e => e.type === 'goal');
      if (g && hitsRect(P, g.x, g.y, g.w, g.h)) return { type: 'win' };
    }
    return null;
  }

  W.update = (dt, input) => {
    updateEntities(dt);
    return step(dt, input);
  };

  DT.World = W;
})();
