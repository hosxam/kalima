/* Kalima — dhikr journey: a canyon of lava, one stone per remembrance, a garden island at the end.
   Textures are generated once; the 3D view is drawn at reduced resolution and scaled up. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
  const R0 = rng(11), H = []; for (let i = 0; i < 4096; i++) H.push(R0());
  const hash = (i) => H[((i % 4096) + 4096) % 4096];
  function vnoise(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); }

  /* ---------- textures (made once, shared) ---------- */
  let TEX = null;
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function buildTextures() {
    if (TEX) return TEX;
    TEX = {};
    // lava: basalt plates split by glowing cracks of varying width, with a few molten pools (seamless)
    {
      const N = 256, [c, g] = mk(N, N), img = g.createImageData(N, N), d = img.data, R = rng(7);
      const pts = []; for (let i = 0; i < 34; i++) pts.push([R() * N, R() * N, R() < 0.12 ? 1 : 0]);
      const wob = (x, y) => Math.sin(x * 0.11 + Math.sin(y * 0.07) * 2) * 0.5 + Math.sin(y * 0.13 + x * 0.05) * 0.5;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        let d1 = 1e9, d2 = 1e9, own = null;
        for (const p of pts) for (let ox = -N; ox <= N; ox += N) for (let oy = -N; oy <= N; oy += N) {
          const dx = x - p[0] - ox, dy = y - p[1] - oy, dd = dx * dx + dy * dy;
          if (dd < d1) { d2 = d1; d1 = dd; own = p; } else if (dd < d2) d2 = dd;
        }
        const edge = Math.sqrt(d2) - Math.sqrt(d1), width = 0.9 + 1.4 * (0.5 + 0.5 * wob(x, y));
        const core = Math.exp(-edge / width), glow = Math.exp(-edge / 9);
        const pool = own[2] ? 0.55 + 0.25 * wob(x * 2, y * 2) : 0;
        const n = hash(x * 7 + y * 131) * 12 + wob(x * 0.6, y * 0.6) * 6;
        const heat = Math.min(1, core + pool);
        const k = (y * N + x) * 4;
        d[k] = clamp(30 + n + glow * 110 + heat * 225, 0, 255);
        d[k + 1] = clamp(21 + n * 0.7 + glow * 22 + heat * heat * 170, 0, 255);
        d[k + 2] = clamp(19 + n * 0.6 + heat * heat * heat * 70, 0, 255);
        d[k + 3] = 255;
      }
      g.putImageData(img, 0, 0); TEX.lava = c;
    }
    // grass: soft variation and a few flowers, low contrast so it stays calm in motion
    {
      const N = 256, [c, g] = mk(N, N), R = rng(3);
      g.fillStyle = '#548f43'; g.fillRect(0, 0, N, N);
      for (let i = 0; i < 26; i++) { const x = R() * N, y = R() * N, r = 20 + R() * 50, gr = g.createRadialGradient(x, y, 0, x, y, r); const l = R() < 0.5; gr.addColorStop(0, l ? 'rgba(140,190,90,.35)' : 'rgba(40,90,40,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { g.save(); g.translate(ox, oy); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } }
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '120,175,80' : '45,95,40'},.35)`; g.fillRect(R() * N, R() * N, 1, 2 + R() * 3); }
      for (let i = 0; i < 26; i++) { g.fillStyle = ['rgba(255,247,232,.9)', 'rgba(255,215,106,.9)', 'rgba(233,184,255,.85)'][i % 3]; g.beginPath(); g.arc(R() * N, R() * N, 1.3, 0, TAU); g.fill(); }
      TEX.grass = c;
    }
    // rock slabs: irregular top face, thick side lit from below by the lava
    TEX.stones = [];
    for (let v = 0; v < 4; v++) {
      const Wd = 256, Ht = 160, [c, g] = mk(Wd, Ht), R = rng(100 + v);
      const cx = 128, cy = 52, rx = 120, ry = 44, T = 50, pts = [];
      for (let k = 0; k < 28; k++) { const a = k / 28 * TAU, r = 0.86 + R() * 0.14; pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); }
      const path = (dy) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)); g.closePath(); };
      for (let dy = T; dy > 0; dy -= 1.5) { const k = dy / T; path(dy); g.fillStyle = `rgb(${Math.round(lerp(58, 150, k * k))},${Math.round(lerp(50, 62, k))},${Math.round(lerp(48, 40, k))})`; g.fill(); }
      path(0); g.save(); g.clip();
      const lg = g.createLinearGradient(0, 0, Wd, Ht * 0.7); lg.addColorStop(0, '#9b958f'); lg.addColorStop(1, '#5c5753'); g.fillStyle = lg; g.fillRect(0, 0, Wd, Ht);
      for (let i = 0; i < 900; i++) { const s = R() * 3 + 0.5, l = 30 + R() * 45; g.fillStyle = `rgba(${l * 2.4 | 0},${l * 2.3 | 0},${l * 2.2 | 0},${0.25 + R() * 0.3})`; g.fillRect(R() * Wd, R() * Ht, s, s * 0.6); }
      for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(40,36,34,.35)'; g.lineWidth = 1; g.beginPath(); let x = R() * Wd, y = R() * 100; g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (R() - 0.5) * 40; y += (R() - 0.5) * 18; g.lineTo(x, y); } g.stroke(); }
      g.restore();
      path(0); g.strokeStyle = 'rgba(210,200,190,.35)'; g.lineWidth = 2; g.stroke();
      TEX.stones.push(c);
    }
    // soft additive glow
    { const [c, g] = mk(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,150,50,.85)'); gr.addColorStop(0.35, 'rgba(255,90,20,.35)'); gr.addColorStop(1, 'rgba(255,60,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); TEX.glow = c; }
    // smoke puff
    { const [c, g] = mk(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(70,60,60,.5)'); gr.addColorStop(1, 'rgba(70,60,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); TEX.smoke = c; }
    // trees
    TEX.trees = [];
    for (let v = 0; v < 3; v++) {
      const [c, g] = mk(160, 220), R = rng(40 + v);
      g.fillStyle = '#4a3423'; g.beginPath(); g.moveTo(74, 220); g.lineTo(86, 220); g.lineTo(84, 110); g.lineTo(76, 110); g.closePath(); g.fill();
      const blobs = []; for (let i = 0; i < 16; i++) blobs.push([80 + (R() - 0.5) * 100, 70 + (R() - 0.5) * 80, 22 + R() * 22]);
      blobs.sort((a, b) => a[1] - b[1]);
      for (const [x, y, r] of blobs) { g.fillStyle = `hsl(${105 + R() * 15},${26 + R() * 10}%,${17 + R() * 6}%)`; g.beginPath(); g.arc(x, y + 6, r, 0, TAU); g.fill(); }
      for (const [x, y, r] of blobs) { g.fillStyle = `hsla(${88 + R() * 16},${34 + R() * 10}%,${30 + R() * 8}%,.92)`; g.beginPath(); g.arc(x - r * 0.2, y - r * 0.25, r * 0.72, 0, TAU); g.fill(); }
      for (const [x, y, r] of blobs) { if (R() < 0.5) continue; g.fillStyle = 'rgba(190,220,130,.22)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.4, r * 0.35, 0, TAU); g.fill(); }
      TEX.trees.push(c);
    }
    return TEX;
  }

  /* ---------- the journey ---------- */
  function Journey(canvas, opts) {
    const T = buildTextures();
    const ctx = canvas.getContext('2d', { alpha: false });
    const Q = 0.62; // render scale: the 3D view is soft by nature, text stays crisp in the DOM
    let W = 0, Hh = 0, F = 0;
    const lavaP = ctx.createPattern(T.lava, 'repeat'), grassP = ctx.createPattern(T.grass, 'repeat');
    const SP = 1.55, STONE_Y = 0.22, TEXS = 70; // world units between stones, stone height, texels per unit
    let target = Math.max(1, opts.target || 100);
    const islandZ = () => target * SP + 0.6;
    const pathX = (i) => Math.sin(i * 0.9) * 0.45 + Math.sin(i * 0.31 + 1) * 0.35;

    function size() {
      const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2) * Q;
      W = Math.max(2, Math.round(r.width * d)); Hh = Math.max(2, Math.round(r.height * d));
      canvas.width = W; canvas.height = Hh; F = Hh * 0.95;
    }
    size(); addEventListener('resize', size);

    // canyon walls: jagged spires both sides
    const walls = [-1, 1].map((side) => { const R = rng(side > 0 ? 5 : 9), a = []; for (let k = -4; k < 400; k++) a.push({ z: k * 1.1, x: side * (2.05 + R() * 0.7 + vnoise(k * 0.27 + (side > 0 ? 40 : 0)) * 0.9), h: 1.4 + R() * 1.8 + Math.pow(R(), 3) * 4.5 }); return a; });

    // state
    let arrivedAt = 0, count = 0, pos = 0, jump = null, offY = 0, velY = 0, shake = 0, phase = 'lava', fade = 0, meadowZ = 0, lastTap = 0;
    const embers = [];
    function camAt(p) {
      const i = Math.floor(p), f = p - i;
      return { z: p * SP - 1.2, x: lerp(pathX(i), pathX(i + 1), f) * 0.8 };
    }
    function project(x, y, z, cam) {
      const dz = z - cam.z; if (dz < 0.12) return null;
      return { x: W / 2 + (x - cam.x) * F / dz, y: cam.hor + (cam.y - y) * F / dz, s: F / dz };
    }
    function burst(z, x) { for (let i = 0; i < 14; i++) embers.push({ x: x + (Math.random() - 0.5) * 0.8, y: STONE_Y, z: z + (Math.random() - 0.5) * 0.5, vx: (Math.random() - 0.5) * 0.6, vy: 0.8 + Math.random() * 1.4, vz: (Math.random() - 0.5) * 0.4, life: 1 }); }

    /* ---- drawing ---- */
    function ground(pattern, cam, maxDz, wobble, t) {
      ctx.fillStyle = pattern;
      const m = new DOMMatrix();
      for (let y = Math.ceil(cam.hor) + 1; y < Hh; y += 1) {
        const dz = (cam.y) * F / (y - cam.hor); if (dz > maxDz) continue;
        const a = F / (dz * TEXS);
        m.a = a; m.d = 1; m.b = m.c = 0;
        m.e = W / 2 - cam.x * F / dz + (wobble ? Math.sin(y * 0.09 + t * 2.2) * wobble * (y - cam.hor) / Hh : 0);
        m.f = y - (cam.z + dz) * TEXS;
        pattern.setTransform(m); ctx.fillRect(0, y, W, 1);
      }
    }
    function drawLava(t, cam) {
      // sky: smoky dark with a low ember glow
      let g = ctx.createLinearGradient(0, 0, 0, cam.hor);
      g.addColorStop(0, '#08070a'); g.addColorStop(0.65, '#160f10'); g.addColorStop(1, '#3d1b12');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, cam.hor + 2);
      // destination glow on the horizon, stronger as the island nears
      const toGo = Math.max(0, islandZ() - cam.z), near = clamp(1 - toGo / 60, 0, 1);
      if (near > 0) { g = ctx.createRadialGradient(W / 2, cam.hor, 0, W / 2, cam.hor, W * 0.6); g.addColorStop(0, `rgba(190,230,170,${0.35 * near})`); g.addColorStop(1, 'rgba(190,230,170,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, cam.hor + 2); }
      ground(lavaP, cam, 46, 3, t);
      // heat pulse over the lava
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.10 + 0.06 * Math.sin(t * 1.7);
      g = ctx.createLinearGradient(0, cam.hor, 0, Hh); g.addColorStop(0, 'rgba(255,90,20,0)'); g.addColorStop(1, 'rgba(255,110,30,1)');
      ctx.fillStyle = g; ctx.fillRect(0, cam.hor, W, Hh - cam.hor);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      // haze on the horizon hides distant aliasing
      g = ctx.createLinearGradient(0, cam.hor - 8, 0, cam.hor + Hh * 0.12); g.addColorStop(0, 'rgba(60,28,20,1)'); g.addColorStop(1, 'rgba(60,28,20,0)');
      ctx.fillStyle = g; ctx.fillRect(0, cam.hor - 8, W, Hh * 0.12 + 8);
      drawWalls(cam, t);
      drawIsland(cam, t);
      drawStones(cam, t);
      drawEmbers(cam, t);
    }
    function drawWalls(cam, t) {
      const lit = ctx.createLinearGradient(0, cam.hor - Hh * 0.35, 0, cam.hor + Hh * 0.25);
      lit.addColorStop(0, '#2c201e'); lit.addColorStop(0.5, '#573226'); lit.addColorStop(1, '#b25f36');
      for (const side of walls) {
        for (let k = side.length - 2; k >= 0; k--) {
          const a = side[k], b = side[k + 1];
          if (b.z < cam.z + 0.15 || a.z > cam.z + 48) continue;
          const za = Math.max(a.z, cam.z + 0.15);
          const pa0 = project(a.x, 0, za, cam), pb0 = project(b.x, 0, b.z, cam), pa1 = project(a.x, a.h, za, cam), pb1 = project(b.x, b.h, b.z, cam);
          if (!pa0 || !pb0) continue;
          const out = a.x > 0 ? W + 40 : -40, fog = clamp((a.z - cam.z) / 46, 0, 1);
          ctx.beginPath(); ctx.moveTo(out, pa0.y + 4); ctx.lineTo(pa0.x, pa0.y); ctx.lineTo(pb0.x, pb0.y); ctx.lineTo(pb1.x, pb1.y); ctx.lineTo(pa1.x, pa1.y); ctx.lineTo(out, pa1.y - 30); ctx.closePath();
          ctx.fillStyle = lit; ctx.fill();
          if (fog > 0.02) { ctx.fillStyle = `rgba(48,24,20,${fog * 0.85})`; ctx.fill(); }
          // rim light along the spire edge and where rock meets lava
          if (fog < 0.75) {
            ctx.strokeStyle = `rgba(150,90,70,${0.35 * (1 - fog)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pa1.x, pa1.y); ctx.lineTo(pb1.x, pb1.y); ctx.stroke();
            ctx.strokeStyle = `rgba(255,130,50,${0.55 * (1 - fog)})`; ctx.lineWidth = Math.max(1, 3 * (1 - fog)); ctx.beginPath(); ctx.moveTo(pa0.x, pa0.y); ctx.lineTo(pb0.x, pb0.y); ctx.stroke();
          }
        }
      }
      // slow smoke over the canyon
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 7; i++) {
        const x = ((hash(i) * 1.6 - 0.3) * W + t * 6 * (0.5 + hash(i + 2))) % (W * 1.4) - W * 0.2, y = cam.hor - Hh * (0.05 + hash(i + 5) * 0.22), r = W * (0.25 + hash(i + 7) * 0.3);
        ctx.drawImage(T.smoke, x - r, y - r * 0.5, r * 2, r);
      }
      ctx.globalAlpha = 1;
    }
    function drawStones(cam, t) {
      const first = Math.max(0, Math.floor(pos) - 1), last = Math.min(target - 1, Math.floor(pos) + 22);
      for (let i = last; i >= first; i--) {
        const z = i * SP, x = pathX(i);
        const top = project(x, STONE_Y, z, cam); if (!top) continue;
        const w = 1.25 * top.s, fore = clamp((cam.y - STONE_Y) / (z - cam.z) * 1.25, 0.3, 1.05);
        const h = w * (160 / 256) * fore;
        if (top.y - h > Hh) continue;
        const fog = clamp((z - cam.z) / 40, 0, 1);
        // lava glow under the slab
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * (1 - fog * 0.7);
        ctx.drawImage(T.glow, top.x - w * 0.8, top.y + h * 0.05 - w * 0.25, w * 1.6, w * 0.6);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        ctx.drawImage(T.stones[i % 4], top.x - w / 2, top.y - (52 / 160) * h, w, h);
        if (fog > 0.05) { ctx.globalAlpha = fog * 0.75; ctx.fillStyle = '#3c1d16'; ctx.beginPath(); ctx.ellipse(top.x, top.y + h * 0.15, w * 0.5, h * 0.5, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
      }
    }
    const islandEdge = []; for (let k = 0; k <= 16; k++) { const x = -3.3 + k * 6.6 / 16; islandEdge.push([x, 0.5 + hash(k + 50) * 0.12, 0.08 - (0.08 + hash(k + 70) * 0.22) * (1 - Math.pow(Math.abs(x) / 3.3, 2) * 0.6)]); }
    function drawIsland(cam, t) {
      const z0 = islandZ(); if (z0 - cam.z > 60) return;
      const zf = Math.max(z0, cam.z + 0.25);
      const topPts = islandEdge.map(([x, y]) => project(x, y, zf, cam)), botPts = islandEdge.map(([x, , yb]) => project(x * 0.82, yb, zf + 0.3, cam));
      if (topPts.some((p) => !p) || botPts.some((p) => !p)) return;
      const far = (x) => project(x, 0.55, z0 + 45, cam);
      // grass top running into the distance
      const fl = far(-6), fr = far(6);
      const gg = ctx.createLinearGradient(0, fl ? fl.y : 0, 0, topPts[8].y); gg.addColorStop(0, '#86a96c'); gg.addColorStop(1, '#4f8a3e');
      ctx.fillStyle = gg; ctx.beginPath(); topPts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); if (fl && fr) { ctx.lineTo(fr.x, fr.y); ctx.lineTo(fl.x, fl.y); } ctx.closePath(); ctx.fill();
      // earth and rock underside, tapering into the lava
      const cg = ctx.createLinearGradient(0, topPts[8].y, 0, botPts[8].y); cg.addColorStop(0, '#5b4532'); cg.addColorStop(0.6, '#3b2a20'); cg.addColorStop(1, '#7a3a1e');
      ctx.fillStyle = cg; ctx.beginPath(); topPts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i].x, botPts[i].y); ctx.closePath(); ctx.fill();
      // grass lip
      ctx.strokeStyle = '#3d7a30'; ctx.lineWidth = Math.max(2, topPts[8].s * 0.06); ctx.lineJoin = 'round'; ctx.beginPath(); topPts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
      // waterfall into the lava, with steam
      const wf = project(1.5, 0.55, zf, cam), wb = project(1.5, 0, zf, cam);
      if (wf && wb) {
        const ww = Math.max(2, 0.3 * wf.s), g2 = ctx.createLinearGradient(0, wf.y, 0, wb.y); g2.addColorStop(0, 'rgba(160,215,255,.95)'); g2.addColorStop(1, 'rgba(235,245,255,.5)');
        ctx.fillStyle = g2; ctx.fillRect(wf.x - ww / 2, wf.y, ww, wb.y - wf.y + 2);
        ctx.globalAlpha = 0.5; ctx.drawImage(T.smoke, wb.x - ww * 3, wb.y - ww * 2, ww * 6, ww * 3); ctx.globalAlpha = 1;
      }
      // trees, far to near
      for (let k = 16; k >= 0; k--) {
        const tz = z0 + 1.4 + k * 2.1, tx = (k % 2 ? 1 : -1) * (0.9 + hash(k * 3) * 2.4);
        const p = project(tx, 0.55, tz, cam); if (!p) continue;
        const th = (2.2 + hash(k + 30) * 1.2) * p.s, tw = th * (160 / 220);
        ctx.drawImage(T.trees[k % 3], p.x - tw / 2, p.y - th, tw, th);
      }
    }
    function drawEmbers(cam, t) {
      if (embers.length < 50 && Math.random() < 0.7) embers.push({ x: cam.x + (Math.random() - 0.5) * 6, y: 0, z: cam.z + 1.5 + Math.random() * 14, vx: (Math.random() - 0.5) * 0.15, vy: 0.4 + Math.random() * 0.8, vz: 0, life: 1 });
      ctx.globalCompositeOperation = 'lighter';
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i]; e.x += e.vx / 60; e.y += e.vy / 60; e.z += e.vz / 60; e.life -= 1 / 150;
        if (e.life <= 0 || e.z < cam.z + 0.2) { embers.splice(i, 1); continue; }
        const p = project(e.x, e.y, e.z, cam); if (!p) continue;
        const r = clamp(p.s * 0.012, 0.7, 2.4);
        ctx.fillStyle = `rgba(255,${150 + 80 * e.life | 0},70,${e.life * 0.9})`; ctx.fillRect(p.x - r / 2, p.y - r, r, r * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    function drawPath(cam) {
      const px = (z) => Math.sin(z * 0.15) * 0.4 + Math.sin(z * 0.05) * 0.8;
      const z0 = Math.max(cam.z + 0.3, 0), seg = 0.8;
      for (let z = z0 + 40; z > z0; z -= seg) {
        const a = project(px(z) - 0.55, 0, z, cam), b = project(px(z) + 0.55, 0, z, cam), c = project(px(z - seg) + 0.55, 0, Math.max(z - seg, cam.z + 0.2), cam), d = project(px(z - seg) - 0.55, 0, Math.max(z - seg, cam.z + 0.2), cam);
        if (!a || !b || !c || !d) continue;
        const fog = clamp((z - cam.z) / 40, 0, 1);
        ctx.fillStyle = `rgb(${lerp(176, 196, fog) | 0},${lerp(150, 186, fog) | 0},${lerp(110, 160, fog) | 0})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
      }
    }
    function drawMeadow(t, cam) {
      let g = ctx.createLinearGradient(0, 0, 0, cam.hor);
      g.addColorStop(0, '#36508a'); g.addColorStop(0.6, '#8c9fc2'); g.addColorStop(1, '#f2d6b0');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, cam.hor + 2);
      // distant hills
      ctx.fillStyle = '#6f8f6a'; ctx.beginPath(); ctx.moveTo(0, cam.hor + 2);
      for (let x = 0; x <= W; x += 6) ctx.lineTo(x, cam.hor - (vnoise(x / W * 5 + cam.x * 0.2) * 0.6 + 0.2) * Hh * 0.05);
      ctx.lineTo(W, cam.hor + 2); ctx.fill();
      ground(grassP, cam, 50, 0, t);
      drawPath(cam);
      g = ctx.createLinearGradient(0, cam.hor - 4, 0, cam.hor + Hh * 0.1); g.addColorStop(0, 'rgba(200,210,190,1)'); g.addColorStop(1, 'rgba(200,210,190,0)');
      ctx.fillStyle = g; ctx.fillRect(0, cam.hor - 4, W, Hh * 0.1 + 4);
      // trees along both sides
      const k0 = Math.floor((cam.z) / 2.4) - 1;
      for (let k = k0 + 22; k >= k0; k--) {
        for (const side of [-1, 1]) {
          const tz = k * 2.4 + hash(k * 7 + side) * 1.2, tx = side * (2.2 + hash(k * 13 + side * 3) * 4.5);
          const p = project(tx, 0, tz, cam); if (!p) continue;
          const th = (2.4 + hash(k * 5 + side) * 1.6) * p.s, tw = th * (160 / 220);
          ctx.drawImage(T.trees[(k + (side > 0 ? 1 : 0)) % 3], p.x - tw / 2, p.y - th, tw, th);
        }
      }
      // drifting motes of light
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) { const x = (hash(i) * W + t * 8 * (0.5 + hash(i + 9))) % W, y = cam.hor * 0.6 + ((hash(i + 3) * Hh * 0.5 + Math.sin(t + i) * 10)); ctx.fillStyle = `rgba(255,250,210,${0.35 + 0.35 * Math.sin(t * 2 + i)})`; ctx.fillRect(x, y, 1.6, 1.6); }
      ctx.globalCompositeOperation = 'source-over';
    }

    /* ---- loop ---- */
    let raf = 0, live = true, last = 0, prevT = 0;
    function frame(now) {
      if (!live) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      const busy = jump || fade > 0 || phase === 'meadow' || Math.abs(offY) > 0.002 || now - lastTap < 1500;
      if (!busy && now - last < 33) return; // ~30fps when idle saves battery
      last = now;
      const t = now / 1000, dt = Math.min(0.05, prevT ? t - prevT : 0.016); prevT = t;

      // jump arc
      let lift = 0;
      if (jump) {
        const k = clamp((now - jump.t0) / jump.dur, 0, 1);
        pos = lerp(jump.from, jump.to, ease(k));
        lift = Math.sin(k * Math.PI) * 0.5;
        if (k >= 1) { jump = null; velY = -0.9; shake = 1; if (phase === 'lava') burst(Math.round(pos) * SP, pathX(Math.round(pos))); }
      }
      // landing spring
      velY += (-60 * offY - 9 * velY) * dt; offY += velY * dt;
      shake = Math.max(0, shake - dt * 4);

      const base = camAt(pos);
      const cam = { x: base.x + (Math.random() - 0.5) * 0.02 * shake, z: base.z, y: 1.25 + STONE_Y + lift + offY, hor: Hh * 0.39 + lift * Hh * 0.05 + offY * Hh * 0.1 };
      if (phase === 'meadow') { cam.z = meadowZ + (pos - target) * 1.2 + (performance.now() - (arrivedAt || performance.now())) / 1000 * 0.25; cam.x = Math.sin((cam.z + 1.2) * 0.15) * 0.4 + Math.sin((cam.z + 1.2) * 0.05) * 0.8; cam.y = 1.4 + lift * 0.6 + offY; }

      if (phase === 'lava') drawLava(t, cam); else drawMeadow(t, cam);

      // arrival: light floods in, then the garden
      if (fade > 0) {
        fade = Math.max(0, fade - dt / 1.6);
        const a = fade > 0.5 ? (1 - fade) * 2 : fade * 2;
        if (fade <= 0.5 && phase !== 'meadow') { phase = 'meadow'; meadowZ = 0; arrivedAt = performance.now(); }
        ctx.fillStyle = `rgba(255,248,228,${a})`; ctx.fillRect(0, 0, W, Hh);
      }
      // gentle vignette for legible text
      let g = ctx.createLinearGradient(0, 0, 0, Hh * 0.45); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh * 0.45);
    }
    raf = requestAnimationFrame(frame);

    return {
      set(n) {
        lastTap = performance.now();
        if (n > count) {
          jump = { from: pos, to: n, t0: performance.now(), dur: n - pos > 1.5 ? 260 : 420 };
          if (n >= target && count < target) setTimeout(() => { fade = 1; }, 300);
        } else if (n < count) { jump = null; pos = n; if (n < target && phase === 'meadow') { phase = 'lava'; fade = 0; } }
        count = n;
      },
      jumpTo(n) { count = n; pos = n; jump = null; phase = n >= target ? 'meadow' : 'lava'; fade = 0; arrivedAt = performance.now(); },
      setTarget(n) { target = Math.max(1, n); },
      stop() { live = false; cancelAnimationFrame(raf); removeEventListener('resize', size); }
    };
  }

  window.Journey = Journey;
})();
