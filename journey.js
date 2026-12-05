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
  // the lava pattern is costly to compute, so it ships as an image; it is computed only if that image is missing
  const LAVA = new Image(); LAVA.decoding = 'async'; LAVA.src = 'img/lava.webp';
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function buildTextures() {
    if (TEX) return TEX;
    TEX = {};
    // lava: basalt plates split by glowing cracks of varying width, with a few molten pools (seamless)
    if (LAVA.complete && LAVA.naturalWidth) TEX.lava = LAVA;
    else {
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
    // trees: tapered trunk, canopy built from shadowed, lit and highlighted clumps, leaf speckle
    TEX.trees = [];
    for (let v = 0; v < 4; v++) {
      const Wd = 200, Ht = 270, [c, g] = mk(Wd, Ht), R = rng(40 + v * 7);
      const hue = 96 + v * 6;
      const tg = g.createLinearGradient(88, 0, 112, 0); tg.addColorStop(0, '#5a4130'); tg.addColorStop(1, '#2f2118');
      g.fillStyle = tg; g.beginPath(); g.moveTo(88, 270); g.quadraticCurveTo(96, 200, 95, 130); g.lineTo(105, 130); g.quadraticCurveTo(104, 200, 112, 270); g.closePath(); g.fill();
      g.strokeStyle = '#3c2b1f'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(99, 170); g.quadraticCurveTo(80, 150, 66, 128); g.moveTo(101, 160); g.quadraticCurveTo(122, 140, 136, 120); g.stroke();
      const clumps = []; for (let i = 0; i < 26; i++) { const a = R() * TAU, r = Math.sqrt(R()); clumps.push([100 + Math.cos(a) * r * 72, 92 + Math.sin(a) * r * 62, 18 + R() * 20]); }
      clumps.sort((p, q) => p[1] - q[1]);
      for (const [x, y, r] of clumps) { g.fillStyle = `hsl(${hue},32%,${14 + R() * 4}%)`; g.beginPath(); g.arc(x, y + r * 0.25, r, 0, TAU); g.fill(); }
      for (const [x, y, r] of clumps) { g.fillStyle = `hsl(${hue - 4},${38 + R() * 8}%,${25 + R() * 6}%)`; g.beginPath(); g.arc(x - r * 0.15, y - r * 0.15, r * 0.82, 0, TAU); g.fill(); }
      for (const [x, y, r] of clumps) { if (y > 110) continue; g.fillStyle = `hsla(${hue - 14},48%,${40 + R() * 8}%,.75)`; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.4, r * 0.42, 0, TAU); g.fill(); }
      g.save(); g.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 700; i++) { const l = R() < 0.5; g.fillStyle = l ? 'rgba(200,230,140,.25)' : 'rgba(10,30,10,.3)'; g.fillRect(R() * Wd, R() * 180, 2, 2); }
      g.restore();
      TEX.trees.push(c);
    }
    // bushes
    TEX.bush = (() => { const [c, g] = mk(120, 70), R = rng(77); for (let i = 0; i < 9; i++) { const x = 20 + R() * 80, y = 30 + R() * 20, r = 14 + R() * 12; g.fillStyle = `hsl(100,32%,${16 + R() * 6}%)`; g.beginPath(); g.arc(x, y + 6, r, 0, TAU); g.fill(); g.fillStyle = `hsl(94,40%,${28 + R() * 8}%)`; g.beginPath(); g.arc(x - 3, y, r * 0.75, 0, TAU); g.fill(); } return c; })();
    // rock for the island's underside
    TEX.rock = (() => { const N = 128, [c, g] = mk(N, N), R = rng(21); g.fillStyle = '#4a3a2e'; g.fillRect(0, 0, N, N); for (let i = 0; i < 500; i++) { const l = 20 + R() * 40; g.fillStyle = `rgba(${l * 2 | 0},${l * 1.6 | 0},${l * 1.3 | 0},.5)`; g.fillRect(R() * N, R() * N, 2 + R() * 6, 1 + R() * 3); } for (let i = 0; i < 10; i++) { g.strokeStyle = 'rgba(20,14,10,.5)'; g.beginPath(); let x = R() * N, y = 0; g.moveTo(x, y); while (y < N) { x += (R() - 0.5) * 10; y += 6 + R() * 10; g.lineTo(x, y); } g.stroke(); } return c; })();
    TEX.mist = (() => { const [c, g] = mk(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; })();
    TEX.clouds = [];
    for (let v = 0; v < 4; v++) {
      const [c, g] = mk(256, 150), R = rng(300 + v), puffs = [];
      for (let i = 0; i < 46; i++) { const a = R() * TAU, rr = Math.sqrt(R()); puffs.push([128 + Math.cos(a) * rr * 98, 84 + Math.sin(a) * rr * 30 - (1 - rr) * 20, (15 + R() * 19) * (1.15 - rr * 0.45)]); }
      puffs.sort((p, q) => p[1] - q[1]);
      for (const [x, y, r] of puffs) { g.fillStyle = 'rgb(160,174,204)'; g.beginPath(); g.arc(x, y + r * 0.35, r, 0, TAU); g.fill(); }
      for (const [x, y, r] of puffs) { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#eef1f8'); gr.addColorStop(1, '#cdd5e6'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 0.9, 0, TAU); g.fill(); }
      for (const [x, y, r] of puffs) { if (y > 78) continue; g.fillStyle = 'rgba(255,253,248,.85)'; g.beginPath(); g.arc(x - r * 0.25, y - r * 0.35, r * 0.45, 0, TAU); g.fill(); }
      TEX.clouds.push(c);
    }
    { const [c, g] = mk(200, 270), R = rng(611);
      g.fillStyle = '#4b3628'; g.beginPath(); g.moveTo(90, 270); g.quadraticCurveTo(97, 200, 96, 135); g.lineTo(104, 135); g.quadraticCurveTo(103, 200, 110, 270); g.closePath(); g.fill();
      const cl = []; for (let i = 0; i < 30; i++) { const a = R() * TAU, r = Math.sqrt(R()); cl.push([100 + Math.cos(a) * r * 76, 96 + Math.sin(a) * r * 58, 16 + R() * 18]); }
      cl.sort((p, q) => p[1] - q[1]);
      for (const [x, y, r] of cl) { g.fillStyle = `hsl(340,${42 + R() * 10}%,${62 + R() * 6}%)`; g.beginPath(); g.arc(x, y + r * 0.2, r, 0, TAU); g.fill(); }
      for (const [x, y, r] of cl) { if (y > 112) continue; g.fillStyle = `hsla(345,70%,${84 + R() * 6}%,.8)`; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.45, 0, TAU); g.fill(); }
      TEX.blossom = c; }
    { const N = 256, [c, g] = mk(N, N), R = rng(808); const cols = ['#8fa34f', '#6b9447', '#bcad66', '#527f3d', '#9d8f58'];
      for (let y = 0; y < N; y += 32) for (let x = 0; x < N; x += 46) { g.fillStyle = cols[(R() * cols.length) | 0]; g.fillRect(x, y, 46, 32); g.strokeStyle = 'rgba(40,70,30,.6)'; g.strokeRect(x + 0.5, y + 0.5, 45, 31); }
      for (let i = 0; i < 260; i++) { g.fillStyle = `hsl(110,35%,${16 + R() * 10}%)`; g.beginPath(); g.arc(R() * N, R() * N, 2 + R() * 3, 0, TAU); g.fill(); }
      TEX.valley = c; }
    return TEX;
  }

  /* ---------- the jumper's shoes (first person, toe pointing away) ---------- */
  function drawShoe(cv, lavaLit) {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 3);
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    const g = cv.getContext('2d'), w = cv.width, h = cv.height, X = (u) => u * w, Y = (v) => v * h;
    g.clearRect(0, 0, w, h);
    const outline = (k, cy) => { // sole outline, k scales around the shoe's centre
      const P = (u, v) => [X(0.5 + (u - 0.5) * k), Y(cy + (v - cy) * k)];
      g.beginPath(); g.moveTo(...P(0.5, 0.03));
      g.bezierCurveTo(...P(0.86, 0.03), ...P(0.98, 0.17), ...P(0.95, 0.32));
      g.bezierCurveTo(...P(0.93, 0.5), ...P(0.88, 0.62), ...P(0.88, 0.82));
      g.lineTo(...P(0.12, 0.82));
      g.bezierCurveTo(...P(0.12, 0.62), ...P(0.05, 0.46), ...P(0.05, 0.32));
      g.bezierCurveTo(...P(0.04, 0.15), ...P(0.17, 0.03), ...P(0.5, 0.03)); g.closePath();
    };
    // soft contact shadow
    g.fillStyle = 'rgba(0,0,0,.35)'; g.filter = `blur(${w * 0.04}px)`; outline(1.04, 0.45); g.fill(); g.filter = 'none';
    // sole
    outline(1, 0.4); g.fillStyle = '#cfcac2'; g.fill(); g.strokeStyle = 'rgba(60,55,50,.5)'; g.lineWidth = w * 0.012; g.stroke();
    // upper
    outline(0.9, 0.42);
    const ug = g.createLinearGradient(0, 0, w, 0); ug.addColorStop(0, '#fbfaf7'); ug.addColorStop(0.6, '#efede8'); ug.addColorStop(1, '#cfccc5'); g.fillStyle = ug; g.fill();
    // toe cap seam
    g.strokeStyle = 'rgba(120,115,108,.45)'; g.lineWidth = w * 0.01; g.beginPath(); g.moveTo(X(0.2), Y(0.2)); g.quadraticCurveTo(X(0.5), Y(0.27), X(0.8), Y(0.2)); g.stroke();
    // accent panel along the outer side
    g.fillStyle = 'rgba(70,110,150,.75)'; g.beginPath(); g.moveTo(X(0.1), Y(0.3)); g.quadraticCurveTo(X(0.07), Y(0.5), X(0.14), Y(0.7)); g.lineTo(X(0.2), Y(0.68)); g.quadraticCurveTo(X(0.14), Y(0.5), X(0.16), Y(0.32)); g.closePath(); g.fill();
    // tongue and laces
    const tg = g.createLinearGradient(X(0.35), 0, X(0.65), 0); tg.addColorStop(0, '#e8e5df'); tg.addColorStop(1, '#d3cfc8');
    g.fillStyle = tg; g.beginPath(); g.moveTo(X(0.37), Y(0.72)); g.lineTo(X(0.37), Y(0.33)); g.quadraticCurveTo(X(0.5), Y(0.26), X(0.63), Y(0.33)); g.lineTo(X(0.63), Y(0.72)); g.closePath(); g.fill();
    g.strokeStyle = '#f7f6f3'; g.lineWidth = w * 0.03; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const v = 0.36 + i * 0.065; g.beginPath(); g.moveTo(X(0.33), Y(v)); g.lineTo(X(0.67), Y(v + 0.03)); g.stroke(); g.beginPath(); g.moveTo(X(0.67), Y(v)); g.lineTo(X(0.33), Y(v + 0.03)); g.stroke(); }
    g.fillStyle = '#8a857d'; for (let i = 0; i < 5; i++) { const v = 0.36 + i * 0.065; for (const u of [0.32, 0.68]) { g.beginPath(); g.arc(X(u), Y(v), w * 0.014, 0, TAU); g.fill(); } }
    // trouser leg and hem
    const lg = g.createLinearGradient(0, Y(0.64), 0, h); lg.addColorStop(0, '#323a4f'); lg.addColorStop(1, '#1b2030');
    g.fillStyle = lg; g.beginPath(); g.moveTo(X(0.03), h); g.lineTo(X(0.06), Y(0.67)); g.quadraticCurveTo(X(0.5), Y(0.62), X(0.94), Y(0.67)); g.lineTo(X(0.97), h); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = w * 0.012; g.beginPath(); g.moveTo(X(0.3), Y(0.7)); g.quadraticCurveTo(X(0.34), Y(0.85), X(0.28), h); g.moveTo(X(0.66), Y(0.7)); g.quadraticCurveTo(X(0.7), Y(0.86), X(0.74), h); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(X(0.08), Y(0.675)); g.quadraticCurveTo(X(0.5), Y(0.63), X(0.92), Y(0.675)); g.stroke();
    // warm light from the lava below
    if (lavaLit) { g.save(); g.globalCompositeOperation = 'source-atop'; const lgt = g.createLinearGradient(0, h, w * 0.4, 0); lgt.addColorStop(0, 'rgba(255,110,40,.45)'); lgt.addColorStop(0.6, 'rgba(255,110,40,.08)'); lgt.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = lgt; g.fillRect(0, 0, w, h); g.restore(); }
  }


  /* ---------- GPU ground: sky, lava, island grass and the garden, drawn per pixel by a shader ---------- */
  const FS = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform vec2 uRes; uniform vec3 uCam; uniform float uHor, uF, uT, uPhase, uNear, uIslZ, uIslY, uGateZ, uGlow, uWorld;
  vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
  float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { return vn(p) * 0.55 + vn(p * 2.1) * 0.3 + vn(p * 4.3) * 0.15; }
  // basalt plates split by glowing cracks; detail fades with distance so nothing shimmers
  vec3 lava(vec2 w, float dz) {
    vec2 uv = mod(w, 512.0) * vec2(1.55, 1.55);
    vec2 n = floor(uv), f = fract(uv); float d1 = 8.0, d2 = 8.0; float pool = 0.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j)), o = h2(n + g); o = 0.5 + 0.42 * sin(uT * 0.25 + 6.2831 * o);
      vec2 r = g + o - f; float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; pool = h1(n + g); } else if (d < d2) d2 = d;
    }
    float edge = sqrt(d2) - sqrt(d1);
    float soft = mix(0.05, 0.42, clamp(dz / 34.0, 0.0, 1.0));
    float crack = 1.0 - smoothstep(0.0, soft, edge);
    float heat = 0.65 + 0.35 * sin(uT * 1.3 + fbm(uv * 0.35) * 6.0);
    vec3 rock = mix(vec3(0.10, 0.075, 0.07), vec3(0.20, 0.13, 0.10), fbm(uv * 1.7));
    rock *= 0.8 + 0.4 * (1.0 - sqrt(d1));
    vec3 hot = mix(vec3(0.95, 0.30, 0.05), vec3(1.0, 0.78, 0.30), crack * heat);
    vec3 col = mix(rock, hot, crack * (0.75 + 0.25 * heat));
    if (pool > 0.9) col = mix(col, mix(vec3(1.0, 0.45, 0.08), vec3(1.0, 0.85, 0.4), 0.5 + 0.5 * sin(uT * 2.0 + uv.x)), (1.0 - smoothstep(0.15, 0.55, sqrt(d1))) * 0.9);
    col += vec3(0.9, 0.25, 0.05) * clamp(dz / 40.0, 0.0, 1.0) * 0.25; // far lava glows as a whole
    return col;
  }
  vec3 grass(vec2 w, float dz) {
    vec2 uv = w * 1.3;
    float n = fbm(uv * 0.8), m = fbm(uv * 3.0 + 7.0);
    vec3 col = mix(vec3(0.22, 0.42, 0.16), vec3(0.42, 0.62, 0.26), n);
    col = mix(col, vec3(0.18, 0.34, 0.12), smoothstep(0.55, 0.8, m) * 0.5);
    float near = 1.0 - clamp(dz / 18.0, 0.0, 1.0);
    float blade = vn(vec2(uv.x * 22.0, uv.y * 5.0)); col *= 0.88 + 0.24 * blade * near;
    vec2 fc = floor(uv * 4.0); float fl = h1(fc);
    if (fl > 0.965 && near > 0.0) { vec2 fp = fract(uv * 4.0) - 0.5; float d = length(fp); vec3 fcol = fl > 0.988 ? vec3(1.0, 0.85, 0.42) : fl > 0.976 ? vec3(0.92, 0.72, 1.0) : vec3(1.0, 0.97, 0.9); col = mix(col, fcol, (1.0 - smoothstep(0.05, 0.12, d)) * near); }
    return col;
  }

  // the valley far below the clouds: river, patchwork fields, villages and forest
  float rvx(float z) { return sin(z * 0.021) * 9.0 + sin(z * 0.0063 + 1.3) * 22.0; }
  vec3 valley(vec2 w, float pw) {
    float d = w.x - rvx(w.y), ad = abs(d);
    vec3 col = vec3(0.36, 0.52, 0.25);
    vec2 fc = w / vec2(7.0, 5.0) + vec2(vn(w * 0.02) * 0.8, 0.0);
    vec2 fi = floor(fc), ff = fract(fc);
    float hf = h1(fi + 31.0);
    vec3 fcol = hf < 0.22 ? vec3(0.56, 0.64, 0.31) : hf < 0.45 ? vec3(0.42, 0.58, 0.28) : hf < 0.62 ? vec3(0.74, 0.68, 0.40) : hf < 0.8 ? vec3(0.32, 0.50, 0.24) : vec3(0.62, 0.56, 0.35);
    float det = 1.0 - smoothstep(0.03, 0.12, pw);
    fcol *= 1.0 - 0.07 * (0.5 + 0.5 * sin((hf > 0.5 ? ff.x : ff.y) * 44.0)) * det;
    float edge = min(min(ff.x, 1.0 - ff.x) * 7.0, min(ff.y, 1.0 - ff.y) * 5.0);
    fcol = mix(fcol, vec3(0.20, 0.33, 0.15), (1.0 - smoothstep(0.12, 0.3 + pw * 1.5, edge)) * 0.75);
    float zone = 1.0 - smoothstep(13.0, 26.0, ad);
    col = mix(col, fcol, zone);
    if (hf > 0.9 && zone > 0.5 && ad > 4.5) {
      vec2 hp = ff * vec2(7.0, 5.0) / 1.3, hc = floor(hp), hl = fract(hp);
      if (h1(hc + fi * 7.0) > 0.3) { vec2 q = abs(hl - 0.5);
        if (q.x < 0.3 && q.y < 0.2) col = hl.y < 0.5 ? vec3(0.78, 0.30, 0.20) : vec3(0.56, 0.18, 0.13);
        else if (q.x < 0.36 && q.y < 0.3) col = mix(col, vec3(0.12, 0.14, 0.1), 0.35); }
    }
    float forest = smoothstep(0.5, 0.58, fbm(w * 0.035 + 3.0) + smoothstep(11.0, 30.0, ad) * 0.4);
    if (forest > 0.001) {
      vec2 ti = floor(w / 0.9), tf = fract(w / 0.9) - 0.5 - (h2(ti) - 0.5) * 0.35;
      float tr = 0.22 + 0.16 * h1(ti + 9.0), r = length(tf), crown = 1.0 - smoothstep(tr, tr + 0.06 + pw / 0.9, r);
      vec3 tc = mix(vec3(0.12, 0.27, 0.12), vec3(0.25, 0.44, 0.19), h1(ti + 5.0)) + 0.14 * (0.2 - tf.y - tf.x) * crown;
      vec3 fcl = mix(vec3(0.07, 0.15, 0.07), tc, crown);
      fcl = mix(fcl, vec3(0.15, 0.29, 0.13), smoothstep(0.12, 0.45, pw));
      col = mix(col, fcl, forest);
    }
    float rw = 2.0 + sin(w.y * 0.05) * 0.5;
    col = mix(col, vec3(0.80, 0.74, 0.56), 1.0 - smoothstep(rw + 0.5, rw + 0.6 + pw, ad));
    vec3 wc = mix(vec3(0.18, 0.52, 0.64), vec3(0.45, 0.78, 0.85), (0.5 + 0.5 * sin(w.y * 0.9 - uT * 1.6 + d * 2.0)) * det * 0.7);
    col = mix(col, wc, 1.0 - smoothstep(rw, rw + pw, ad));
    col = mix(col, vec3(0.30, 0.40, 0.25), smoothstep(30.0, 52.0, ad));
    return col;
  }
  void main() {
    float yN = 1.0 - gl_FragCoord.y / uRes.y, px = (gl_FragCoord.x - uRes.x * 0.5) / uRes.y;
    vec3 col;
    if (uPhase < 0.5 && uWorld > 0.5) {
      if (yN <= uHor) {
        float k = clamp(yN / max(uHor, 0.001), 0.0, 1.0);
        col = mix(vec3(0.15, 0.24, 0.45), vec3(0.48, 0.56, 0.71), smoothstep(0.0, 0.7, k));
        col = mix(col, vec3(0.99, 0.80, 0.62), smoothstep(0.72, 1.0, k));
        float hc = fbm(vec2(px * 2.5 + uT * 0.008, yN * 11.0));
        col = mix(col, vec3(1.0, 0.90, 0.84), smoothstep(0.58, 0.82, hc) * 0.32 * smoothstep(0.25, 0.85, k));
        float sd = length(vec2(px - 0.19, yN - uHor * 0.8));
        col += vec3(1.0, 0.78, 0.5) * 0.55 * exp(-sd * 7.0); col = mix(col, vec3(1.0, 0.96, 0.86), 1.0 - smoothstep(0.016, 0.021, sd));
      } else {
        float t = yN - uHor;
        float dzV = (uCam.y + 58.0) * uF / t, pw = dzV / (uF * uRes.y);
        col = valley(vec2(uCam.x + px * dzV / uF, uCam.z + dzV), pw);
        vec3 haze = mix(vec3(0.80, 0.81, 0.86), vec3(0.99, 0.83, 0.68), 1.0 - smoothstep(0.0, 0.1, t));
        col = mix(col, haze, smoothstep(70.0, 900.0, dzV) * 0.9);
        float dzC = (uCam.y + 22.0) * uF / t; vec2 wc = vec2(uCam.x + px * dzC / uF, uCam.z + dzC);
        float cd = fbm(wc * 0.03 + vec2(uT * 0.02, 0.0));
        vec3 cc = mix(vec3(0.72, 0.76, 0.86), vec3(1.0, 0.98, 0.95), smoothstep(0.5, 0.85, cd));
        col = mix(col, mix(cc, haze, smoothstep(80.0, 600.0, dzC)), smoothstep(0.54, 0.76, cd) * 0.9);
        float dzI = (uCam.y - uIslY) * uF / t, zI = uCam.z + dzI, xI = uCam.x + px * dzI / uF;
        float hw = mix(3.4, 7.0, clamp((zI - uIslZ) / 50.0, 0.0, 1.0));
        if (zI >= uIslZ && abs(xI) < hw && uCam.y > uIslY) {
          col = grass(vec2(xI, zI), dzI);
          float lg = length(vec2(xI * 0.8, zI - uGateZ + 0.2)); col += vec3(1.0, 0.82, 0.55) * (0.35 + 0.45 * uGlow) * (1.0 - smoothstep(0.0, 2.8, lg));
          col = mix(col, vec3(0.80, 0.80, 0.78), clamp(dzI / 60.0, 0.0, 1.0) * 0.5);
        }
      }
    } else if (uPhase < 0.5) {
      if (yN <= uHor) {
        float k = clamp(yN / max(uHor, 0.001), 0.0, 1.0);
        col = mix(vec3(0.031, 0.027, 0.039), vec3(0.086, 0.059, 0.063), smoothstep(0.0, 0.65, k));
        col = mix(col, vec3(0.24, 0.106, 0.07), smoothstep(0.65, 1.0, k));
        float r = length(vec2(px, (yN - uHor) * 1.6)); col += vec3(0.74, 0.9, 0.67) * 0.35 * uNear * (1.0 - smoothstep(0.0, 0.6, r));
      } else {
        float t = yN - uHor;
        float dz = uCam.y * uF / t; vec2 w = vec2(uCam.x + px * dz / uF + sin(yN * 90.0 + uT * 2.2) * 0.012 * dz * (t), uCam.z + dz);
        col = lava(w, dz);
        // the island's grass top: a raised plane past its front edge
        float dzI = (uCam.y - uIslY) * uF / t, zI = uCam.z + dzI, xI = uCam.x + px * dzI / uF;
        float hw = mix(3.4, 7.0, clamp((zI - uIslZ) / 50.0, 0.0, 1.0));
        if (zI >= uIslZ && abs(xI) < hw && uCam.y > uIslY) {
          col = grass(vec2(xI, zI), dzI);
          float lg = length(vec2(xI * 0.8, zI - uGateZ + 0.2)); col += vec3(1.0, 0.82, 0.55) * (0.35 + 0.45 * uGlow) * (1.0 - smoothstep(0.0, 2.8, lg));
          col = mix(col, vec3(0.47, 0.43, 0.35), clamp(dzI / 60.0, 0.0, 1.0) * 0.6);
        } else {
          col += vec3(1.0, 0.40, 0.10) * (0.10 + 0.06 * sin(uT * 1.7)) * clamp(t / (1.0 - uHor), 0.0, 1.0);
          col = mix(col, vec3(0.235, 0.11, 0.08), smoothstep(16.0, 46.0, dz));
        }
      }
    } else {
      if (yN <= uHor) {
        float k = clamp(yN / max(uHor, 0.001), 0.0, 1.0);
        col = mix(vec3(0.21, 0.31, 0.54), vec3(0.55, 0.62, 0.76), smoothstep(0.0, 0.6, k));
        col = mix(col, vec3(0.95, 0.84, 0.69), smoothstep(0.6, 1.0, k));
      } else {
        float t = yN - uHor, dz = uCam.y * uF / t; vec2 w = vec2(uCam.x + px * dz / uF, uCam.z + dz);
        col = grass(w, dz);
        float pxz = sin(w.y * 0.15) * 0.4 + sin(w.y * 0.05) * 0.8, dp = abs(w.x - pxz);
        vec3 path = mix(vec3(0.69, 0.59, 0.43), vec3(0.77, 0.73, 0.63), clamp(dz / 40.0, 0.0, 1.0)) * (0.92 + 0.12 * vn(w * 6.0));
        col = mix(col, path, 1.0 - smoothstep(0.5, 0.58, dp));
        if (uWorld > 0.5) {
          float rd = abs(w.x - (pxz + 4.2 + sin(w.y * 0.11) * 1.6));
          col = mix(col, vec3(0.86, 0.82, 0.66), 1.0 - smoothstep(1.15, 1.35, rd));
          vec3 rc = mix(vec3(0.16, 0.62, 0.70), vec3(0.55, 0.88, 0.90), (0.5 + 0.5 * sin(w.y * 3.0 - uT * 2.0 + rd * 4.0)) * (1.0 - clamp(dz / 25.0, 0.0, 1.0)) * 0.6);
          col = mix(col, rc, 1.0 - smoothstep(0.95, 1.05, rd));
        }
        col = mix(col, vec3(0.78, 0.82, 0.75), smoothstep(10.0, 50.0, dz));
      }
    }
    gl_FragColor = vec4(col, 1.0);
  }`;
  function makeGL(glc) {
    let gl = null;
    try { gl = glc.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); } catch (e) {}
    if (!gl) return null;
    const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; };
    const vs = sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uRes', 'uCam', 'uHor', 'uF', 'uT', 'uPhase', 'uNear', 'uIslZ', 'uIslY', 'uGateZ', 'uGlow', 'uWorld'].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });
    return {
      draw(u) {
        gl.viewport(0, 0, glc.width, glc.height);
        gl.uniform2f(U.uRes, glc.width, glc.height); gl.uniform3f(U.uCam, u.cx, u.cy, u.cz);
        gl.uniform1f(U.uHor, u.hor); gl.uniform1f(U.uF, u.F); gl.uniform1f(U.uT, u.t); gl.uniform1f(U.uPhase, u.phase); gl.uniform1f(U.uNear, u.near);
        gl.uniform1f(U.uIslZ, u.islZ); gl.uniform1f(U.uIslY, u.islY); gl.uniform1f(U.uGateZ, u.gateZ); gl.uniform1f(U.uGlow, u.glow); gl.uniform1f(U.uWorld, u.world);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      lost: () => gl.isContextLost()
    };
  }

  /* ---------- the journey ---------- */
  function Journey(canvas, opts) {
    const T = buildTextures();
    // the ground and sky go to the GPU when it can; the 2D canvas on top keeps the sprites sharp
    let glc = null, G = null;
    if (!/[?&]jr2d\b/.test(location.search)) { glc = document.createElement('canvas'); glc.className = 'jgl'; canvas.parentNode.insertBefore(glc, canvas); G = makeGL(glc); if (!G) { glc.remove(); glc = null; } }
    const ctx = canvas.getContext('2d', { alpha: !!G });
    canvas.parentNode.classList.toggle('gpu', !!G);
    if (glc) glc.addEventListener('webglcontextlost', (e) => { e.preventDefault(); G = null; glc.remove(); glc = null; canvas.parentNode && canvas.parentNode.classList.remove('gpu'); Q = 0.6; size(); });
    let QG = 1; // GPU resolution scale (1 = up to 2x pixels)
    // render scale: the 3D view is soft by nature (text stays crisp in the DOM); it adapts to the phone's speed
    let Q = 0.6; const QMIN = 0.3, QMAX = 0.72;
    if (G) Q = 0.72; // with the GPU drawing the ground, the sprite layer can stay sharp
    let workAvg = 8, workN = 0, dtAvg = 16.7, lastNow = 0;
    let W = 0, Hh = 0, F = 0;
    const lavaP = ctx.createPattern(T.lava, 'repeat'), grassP = ctx.createPattern(T.grass, 'repeat');
    const SP = 1.55, STONE_Y = 0.22, TEXS = 70; // world units between stones, stone height, texels per unit
    let target = Math.max(1, opts.target || 100);
    const SKY = opts.world === 'sky', VY = -58;
    const valleyP = ctx.createPattern(T.valley, 'repeat');
    const rvx = (z) => Math.sin(z * 0.021) * 9 + Math.sin(z * 0.0063 + 1.3) * 22;
    const mountains = []; { const R = rng(17);
      for (let k = -2; k < 200; k++) for (const side of [-1, 1]) for (const far of [0, 1]) {
        const z = k * 20 + R() * 10 + far * 10, h = far ? 95 + R() * 60 : 55 + R() * 50;
        mountains.push({ z, x: rvx(z) + side * (far ? 170 + R() * 60 : 100 + R() * 40), h, wb: far ? 60 + R() * 30 : 36 + R() * 24, j: R(), j2: R(), side });
      }
      mountains.sort((a, b) => b.z - a.z); }
    const skyClouds = []; { const R = rng(23); for (let k = -2; k < 400; k++) { const side = k % 2 ? 1 : -1; skyClouds.push({ z: k * 3.4 + R() * 2, x: side * (4.2 + R() * 9), y: -1.6 - R() * 5, s: 3.5 + R() * 5, v: k % 4, ph: R() * 6 }); } }
    const puffs = [];
    const ISL_Y = 0.55;
    const islandZ = () => target * SP - 0.55;          // front edge: you land just past it
    const gateZ = () => target * SP + 2.4;              // the doorway stands right where you land
    const pathX = (i) => (Math.sin(i * 0.9) * 0.45 + Math.sin(i * 0.31 + 1) * 0.35) * clamp((target - 1 - i) / 6, 0, 1);
    const rockP = ctx.createPattern(T.rock, 'repeat');

    function size() {
      const r = canvas.getBoundingClientRect(); let d = Math.min(devicePixelRatio || 1, 2) * Q;
      if (G) { d = Math.min(devicePixelRatio || 1, 2) * Math.max(0.6, Q / 0.72); const dg = Math.min(devicePixelRatio || 1, 2) * QG; glc.width = Math.max(2, Math.round(r.width * dg)); glc.height = Math.max(2, Math.round(r.height * dg)); }
      else if (r.height * d > 640) d = 640 / Math.max(1, r.height); // the scene is soft; more pixels only cost frames
      W = Math.max(2, Math.round(r.width * d)); Hh = Math.max(2, Math.round(r.height * d));
      canvas.width = W; canvas.height = Hh; F = Hh * 0.7;
    }
    size(); addEventListener('resize', size);
    const repaintFeet = () => { if (opts.feet) { feetLit = null; } }; addEventListener('resize', repaintFeet);

    // canyon walls: jagged spires both sides
    const walls = [-1, 1].map((side) => { const R = rng(side > 0 ? 5 : 9), a = []; for (let k = -4; k < 400; k++) a.push({ z: k * 1.1, x: side * (2.05 + R() * 0.7 + vnoise(k * 0.27 + (side > 0 ? 40 : 0)) * 0.9), h: 1.4 + R() * 1.8 + Math.pow(R(), 3) * 4.5 }); return a; });

    // state
    let gateGlow = 0, arrivedAt = 0, count = 0, pos = 0, jump = null, offY = 0, velY = 0, shake = 0, phase = 'lava', fade = 0, meadowZ = 0, lastTap = 0;
    const embers = [];
    function camAt(p) {
      const i = Math.floor(p), f = p - i;
      return { z: p * SP - 1.3, x: lerp(pathX(i), pathX(i + 1), f) * 0.8 };
    }
    function project(x, y, z, cam) {
      const dz = z - cam.z; if (dz < 0.12) return null;
      return { x: W / 2 + (x - cam.x) * F / dz, y: cam.hor + (cam.y - y) * F / dz, s: F / dz };
    }
    function burst(z, x) { if (SKY) { puffs.push({ x, z, t0: performance.now(), r: Math.random() * 6 }); return; } for (let i = 0; i < 14; i++) embers.push({ x: x + (Math.random() - 0.5) * 0.8, y: STONE_Y, z: z + (Math.random() - 0.5) * 0.5, vx: (Math.random() - 0.5) * 0.6, vy: 0.8 + Math.random() * 1.4, vz: (Math.random() - 0.5) * 0.4, life: 1 }); }

    /* ---- drawing ---- */
    function ground(pattern, cam, maxDz, wobble, t) {
      ctx.fillStyle = pattern;
      const m = new DOMMatrix();
      const near = cam.hor + (Hh - cam.hor) * 0.3; // close to the camera the ground changes slowly: draw two rows at a time
      for (let y = Math.ceil(cam.hor) + 1, step = 1; y < Hh; y += step) {
        step = y > near || Q < 0.45 ? 2 : 1;
        const dz = (cam.y) * F / (y - cam.hor); if (dz > maxDz) continue;
        const a = F / (dz * TEXS);
        m.a = a; m.d = 1; m.b = m.c = 0;
        m.e = W / 2 - cam.x * F / dz + (wobble ? Math.sin(y * 0.09 + t * 2.2) * wobble * (y - cam.hor) / Hh : 0);
        m.f = y - (cam.z + dz) * TEXS;
        pattern.setTransform(m); ctx.fillRect(0, y, W, step);
      }
    }
    function drawLava(t, cam) {
      if (SKY) return drawSky(t, cam);
      if (G) { drawWalls(cam, t); drawIsland(cam, t, gateGlow); drawStones(cam, t); drawEmbers(cam, t); return; }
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
      drawIsland(cam, t, gateGlow);
      drawStones(cam, t);
      drawEmbers(cam, t);
    }
    /* ---- above the clouds ---- */
    function drawSky(t, cam) {
      if (!G) {
        const g = ctx.createLinearGradient(0, 0, 0, cam.hor); g.addColorStop(0, '#263d73'); g.addColorStop(0.7, '#7a8fb5'); g.addColorStop(1, '#fccd9e');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, cam.hor + 2);
        ground(valleyP, { x: cam.x / 8, y: (cam.y - VY) / 8, z: cam.z / 8, hor: cam.hor }, 60, 0, t);
        const h = ctx.createLinearGradient(0, cam.hor, 0, cam.hor + Hh * 0.25); h.addColorStop(0, 'rgba(240,215,190,1)'); h.addColorStop(1, 'rgba(220,220,230,0)'); ctx.fillStyle = h; ctx.fillRect(0, cam.hor - 1, W, Hh * 0.25);
      }
      drawMountains(cam);
      drawBirds(cam, t);
      drawSkyClouds(cam, t, true);
      drawIsland(cam, t, gateGlow);
      drawSkyClouds(cam, t, false);
      drawStones(cam, t);
      drawPuffs(cam);
    }
    const hazeAt = (f) => `rgba(${lerp(205, 236, f) | 0},${lerp(206, 214, f) | 0},${lerp(216, 205, f) | 0},${(f * 0.92).toFixed(3)})`;
    function drawMountains(cam) {
      for (const m of mountains) {
        const dz = m.z - cam.z; if (dz < 130 || dz > 900) continue;
        const pk = project(m.x, VY + m.h, m.z, cam), bl = project(m.x - m.wb, VY, m.z, cam), br = project(m.x + m.wb, VY, m.z, cam);
        if (!pk || !bl || !br) continue;
        if (Math.max(pk.x, br.x) < -20 || Math.min(pk.x, bl.x) > W + 20) continue;
        const l1 = project(m.x - m.wb * (0.5 + m.j * 0.15), VY + m.h * (0.42 + m.j * 0.12), m.z, cam), r1 = project(m.x + m.wb * (0.45 + m.j * 0.2), VY + m.h * (0.5 - m.j * 0.12), m.z, cam);
        const l2 = project(m.x - m.wb * (0.78 + m.j2 * 0.1), VY + m.h * (0.12 + m.j2 * 0.12), m.z, cam), l3 = project(m.x - m.wb * (0.22 + m.j2 * 0.1), VY + m.h * (0.7 + m.j2 * 0.1), m.z, cam);
        const r2 = project(m.x + m.wb * (0.2 + m.j * 0.1), VY + m.h * (0.78 - m.j2 * 0.1), m.z, cam), r3 = project(m.x + m.wb * (0.75 + m.j2 * 0.12), VY + m.h * (0.2 + m.j * 0.1), m.z, cam);
        const outline = () => { ctx.beginPath(); ctx.moveTo(bl.x, bl.y); for (const q of [l2, l1, l3, pk, r2, r1, r3, br]) ctx.lineTo(q.x, q.y); ctx.closePath(); };
        const mid = project(m.x + m.wb * (m.j - 0.5) * 0.4, VY, m.z, cam);
        const g = ctx.createLinearGradient(0, pk.y, 0, bl.y); g.addColorStop(0, '#8a8f9e'); g.addColorStop(0.45, '#5f6f62'); g.addColorStop(1, '#3d5a35');
        ctx.fillStyle = g; outline(); ctx.fill();
        ctx.fillStyle = 'rgba(28,36,62,.3)'; ctx.beginPath(); ctx.moveTo(bl.x, bl.y); for (const q of [l2, l1, l3, pk]) ctx.lineTo(q.x, q.y); ctx.lineTo(lerp(pk.x, mid.x, 0.5) + (r1.x - l1.x) * 0.06, lerp(pk.y, mid.y, 0.5)); ctx.lineTo(mid.x, mid.y); ctx.closePath(); ctx.fill();
        if (m.h > 70) {
          const k = 0.55 + m.j * 0.1, a = [lerp(pk.x, l3.x, k), lerp(pk.y, l3.y, k)], b = [lerp(pk.x, r2.x, k * 0.9), lerp(pk.y, r2.y, k * 0.9)], c = [lerp(pk.x, mid.x, 0.18), lerp(pk.y, mid.y, 0.18)];
          const ab = [lerp(a[0], c[0], 0.5), lerp(a[1], c[1], 0.5) - (a[1] - pk.y) * 0.2], bb = [lerp(b[0], c[0], 0.5), lerp(b[1], c[1], 0.5) - (b[1] - pk.y) * 0.25];
          ctx.fillStyle = '#f3f1ee'; ctx.beginPath(); ctx.moveTo(pk.x, pk.y); ctx.lineTo(b[0], b[1]); ctx.lineTo(bb[0], bb[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(ab[0], ab[1]); ctx.lineTo(a[0], a[1]); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(120,135,175,.35)'; ctx.beginPath(); ctx.moveTo(pk.x, pk.y); ctx.lineTo(c[0], c[1]); ctx.lineTo(ab[0], ab[1]); ctx.lineTo(a[0], a[1]); ctx.closePath(); ctx.fill();
        }
        const fog = Math.pow(clamp((dz - 60) / 860, 0, 1), 0.7);
        if (fog > 0.02) { ctx.fillStyle = hazeAt(fog); outline(); ctx.fill(); }
      }
    }
    function drawSkyClouds(cam, t, far) {
      for (let i = skyClouds.length - 1; i >= 0; i--) {
        const c = skyClouds[i], dz = c.z - cam.z; if (dz < 0.6 || dz > 80 || (far ? dz < 16 : dz >= 16)) continue;
        const p = project(c.x + Math.sin(t * 0.15 + c.ph) * 0.4, c.y, c.z, cam); if (!p) continue;
        const w = c.s * p.s, h = w * (150 / 256); if (p.x + w / 2 < 0 || p.x - w / 2 > W || p.y - h > Hh) continue;
        ctx.globalAlpha = clamp((dz - 0.6) / 3, 0, 1) * (1 - clamp((dz - 55) / 25, 0, 1)) * 0.92;
        ctx.drawImage(T.clouds[c.v], p.x - w / 2, p.y - h * 0.62, w, h);
      }
      ctx.globalAlpha = 1;
    }
    function drawBirds(cam, t) {
      ctx.strokeStyle = 'rgba(32,36,50,.8)'; ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const dz = 16 + hash(i * 3) * 55, dir = hash(i + 11) < 0.5 ? -1 : 1, span = 44;
        const x = cam.x + ((((hash(i + 1) * span + t * (0.9 + hash(i + 2) * 0.8) * dir) % span) + span) % span - span / 2);
        const p = project(x, 1.2 + hash(i + 4) * 5 + Math.sin(t * 0.7 + i) * 0.3, cam.z + dz, cam); if (!p) continue;
        const s = 0.45 * p.s, f = Math.sin(t * 7 + i * 2.1);
        ctx.lineWidth = Math.max(1, s * 0.09); ctx.beginPath();
        ctx.moveTo(p.x - s, p.y - s * 0.35 * f); ctx.quadraticCurveTo(p.x - s * 0.45, p.y - s * 0.45 * f - s * 0.1, p.x, p.y);
        ctx.quadraticCurveTo(p.x + s * 0.45, p.y - s * 0.45 * f - s * 0.1, p.x + s, p.y - s * 0.35 * f); ctx.stroke();
      }
    }
    function drawPuffs(cam) {
      const now = performance.now();
      for (let i = puffs.length - 1; i >= 0; i--) {
        const q = puffs[i], a = (now - q.t0) / 750; if (a >= 1) { puffs.splice(i, 1); continue; }
        const p = project(q.x, STONE_Y + 0.05 + a * 0.15, q.z, cam); if (!p) continue;
        ctx.globalAlpha = (1 - a) * 0.75;
        for (let k = 0; k < 5; k++) { const ang = k / 5 * TAU + q.r, d = (0.3 + a * 0.9) * p.s, r = (0.25 + a * 0.45) * p.s; ctx.drawImage(T.mist, p.x + Math.cos(ang) * d - r, p.y + Math.sin(ang) * d * 0.35 - r * 0.6, r * 2, r * 1.2); }
      }
      ctx.globalAlpha = 1;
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
        if (SKY) {
          const cw = 1.75 * top.s, ch = cw * (150 / 256) * clamp(fore * 1.3, 0.5, 1.1), bob = Math.sin(t * 1.4 + i) * 0.02 * top.s;
          ctx.drawImage(T.clouds[i % 4], top.x - cw / 2, top.y - ch * 0.5 + bob, cw, ch);
          continue;
        }
        const fog = clamp((z - cam.z) / 40, 0, 1);
        // lava glow under the slab
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * (1 - fog * 0.7);
        ctx.drawImage(T.glow, top.x - w * 0.8, top.y + h * 0.05 - w * 0.25, w * 1.6, w * 0.6);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        ctx.drawImage(T.stones[i % 4], top.x - w / 2, top.y - (52 / 160) * h, w, h);
        if (fog > 0.05) { ctx.globalAlpha = fog * 0.75; ctx.fillStyle = '#3c1d16'; ctx.beginPath(); ctx.ellipse(top.x, top.y + h * 0.15, w * 0.5, h * 0.5, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
      }
    }
    const islandEdge = []; for (let k = 0; k <= 20; k++) { const x = -3.4 + k * 6.8 / 20, prof = 1 - Math.pow(Math.abs(x) / 3.4, 2) * 0.7; islandEdge.push([x, ISL_Y + (hash(k + 50) - 0.5) * 0.06, SKY ? ISL_Y - (1.2 + hash(k + 70) * 1.6) * prof * prof - 0.3 : -0.05 - (0.18 + hash(k + 70) * 0.28) * prof]); }
    const islandTrees = []; { const R = rng(91); for (let k = 0; k < 22; k++) { const side = k % 2 ? 1 : -1; islandTrees.push({ x: side * (1.5 + R() * 2.4), z: 0.4 + Math.floor(k / 2) * 1.9 + R() * 0.8, h: 2.1 + R() * 1.1, v: k % 4 }); } }
    function drawIsland(cam, t, glow) {
      const z0 = islandZ(); if (z0 - cam.z > 62) return;
      const zf = Math.max(z0, cam.z + 0.25);
      const topPts = islandEdge.map(([x, y]) => project(x, y, zf, cam)), botPts = islandEdge.map(([x, , yb]) => project(x * (SKY ? 0.62 : 0.86), yb, zf + (SKY ? 0.9 : 0.35), cam));
      if (topPts.some((p) => !p) || botPts.some((p) => !p)) return;
      const fl = project(-7, ISL_Y, z0 + 50, cam), fr = project(7, ISL_Y, z0 + 50, cam);
      // rock and earth underneath, textured, glowing where it meets the lava
      ctx.save();
      ctx.beginPath(); topPts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i].x, botPts[i].y); ctx.closePath();
      ctx.clip();
      const s0 = topPts[10].s / 90; rockP.setTransform(new DOMMatrix([s0, 0, 0, s0, topPts[10].x, topPts[10].y])); ctx.fillStyle = rockP; ctx.fillRect(0, 0, W, Hh);
      const cg = ctx.createLinearGradient(0, topPts[10].y, 0, botPts[10].y + 2);
      cg.addColorStop(0, 'rgba(90,60,35,.55)'); cg.addColorStop(0.18, 'rgba(40,26,18,.2)'); cg.addColorStop(0.7, 'rgba(20,12,10,.55)'); cg.addColorStop(1, SKY ? 'rgba(60,70,110,.6)' : 'rgba(255,110,40,.75)');
      ctx.fillStyle = cg; ctx.fillRect(0, 0, W, Hh);
      ctx.restore();
      // grass top, textured in perspective (on the GPU when available)
      if (!G) {
      ctx.save();
      ctx.beginPath(); topPts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); if (fl && fr) { ctx.lineTo(fr.x, fr.y); ctx.lineTo(fl.x, fl.y); } ctx.closePath(); ctx.clip();
      ground(grassP, { x: cam.x, y: cam.y - ISL_Y, z: cam.z, hor: cam.hor }, 60, 0, t);
      // light spilling from the doorway onto the grass
      const gp = project(0, ISL_Y, gateZ() - 0.2, cam);
      if (gp) { ctx.globalCompositeOperation = 'lighter'; const r = gp.s * 2.2, lg = ctx.createRadialGradient(gp.x, gp.y, 0, gp.x, gp.y, r); lg.addColorStop(0, `rgba(255,220,150,${0.35 + 0.4 * glow})`); lg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = lg; ctx.fillRect(gp.x - r, gp.y - r * 0.5, r * 2, r); ctx.globalCompositeOperation = 'source-over'; }
      // haze into the distance
      const hz = ctx.createLinearGradient(0, cam.hor, 0, topPts[10].y); hz.addColorStop(0, 'rgba(120,110,90,.6)'); hz.addColorStop(0.5, 'rgba(120,110,90,0)'); ctx.fillStyle = hz; ctx.fillRect(0, cam.hor - 2, W, topPts[10].y - cam.hor + 2);
      ctx.restore();
      }
      // grass lip with tufts along the front edge
      ctx.strokeStyle = '#3f7a31'; ctx.lineWidth = Math.max(2, topPts[10].s * 0.05); ctx.lineJoin = 'round';
      ctx.beginPath(); topPts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
      ctx.strokeStyle = '#5e9a45'; ctx.lineWidth = Math.max(1, topPts[10].s * 0.012);
      for (let i = 0; i < topPts.length - 1; i++) for (let j = 0; j < 4; j++) { const a = topPts[i], b = topPts[i + 1], f = (j + hash(i * 5 + j)) / 4, x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f), hgt = a.s * (0.05 + hash(i * 9 + j) * 0.07); ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x + (hash(j + i) - 0.5) * hgt, y - hgt); ctx.stroke(); }
      // waterfall pouring into the lava, with flowing streaks and steam
      const wf = project(2.2, ISL_Y, zf, cam), wb = SKY ? project(2.2, ISL_Y - 7, zf + 0.2, cam) : project(2.2 * 0.86, -0.1, zf + 0.35, cam);
      if (wf && wb) {
        const ww = Math.max(3, 0.4 * wf.s), hgt = wb.y - wf.y;
        const g2 = ctx.createLinearGradient(0, wf.y, 0, wb.y); g2.addColorStop(0, 'rgba(120,190,240,.95)'); g2.addColorStop(1, SKY ? 'rgba(230,245,255,0)' : 'rgba(220,240,255,.8)');
        ctx.fillStyle = g2; ctx.fillRect(wf.x - ww / 2, wf.y, ww, hgt);
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, ww * 0.08); ctx.setLineDash([hgt * 0.12, hgt * 0.1]); ctx.lineDashOffset = -t * hgt * 0.8;
        for (let i = 0; i < 4; i++) { const x = wf.x - ww / 2 + ww * (0.2 + i * 0.2); ctx.beginPath(); ctx.moveTo(x, wf.y); ctx.lineTo(x, wb.y); ctx.stroke(); }
        ctx.setLineDash([]);
        ctx.globalAlpha = SKY ? 0 : 0.7; if (!SKY) for (let i = 0; i < 3; i++) { const r = ww * (1.6 + i * 0.6 + Math.sin(t * 1.3 + i) * 0.2); ctx.drawImage(T.mist, wb.x - r, wb.y - r * 0.8 - i * ww * 0.5, r * 2, r * 1.4); } ctx.globalAlpha = 1;
      }
      // trees and bushes behind the doorway, then the doorway, then nearer ones
      const gz = gateZ();
      const drawTree = (tr) => { const p = project(tr.x, ISL_Y, z0 + tr.z, cam); if (!p) return; const th = tr.h * p.s, tw = th * (200 / 270); ctx.drawImage(T.trees[tr.v], p.x - tw / 2, p.y - th, tw, th); const b = project(tr.x * 0.7, ISL_Y, z0 + tr.z - 0.6, cam); if (b) { const bw = 0.9 * b.s; ctx.drawImage(T.bush, b.x - bw / 2, b.y - bw * 0.5, bw, bw * 0.58); } };
      const sorted = islandTrees.slice().sort((a, b) => b.z - a.z);
      sorted.filter((tr) => z0 + tr.z > gz).forEach(drawTree);
      drawGate(cam, t, glow);
      sorted.filter((tr) => z0 + tr.z <= gz).forEach(drawTree);
    }
    // a stone archway full of light, standing where the path ends
    function drawGate(cam, t, glow) {
      const gz = gateZ(); if (gz - cam.z < 0.3) return;
      const b = project(0, ISL_Y, gz, cam); if (!b) return;
      const s = b.s, P = (x, y) => [b.x + x * s, b.y - y * s];
      const RO = 0.78, RI = 0.47, SPR = 1.45;
      // light pouring out: rays and glow behind the opening
      ctx.globalCompositeOperation = 'lighter';
      const [cx, cy] = P(0, SPR * 0.8), rr = s * (2.2 + glow * 3);
      const lg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr); lg.addColorStop(0, `rgba(255,236,190,${0.55 + 0.45 * glow})`); lg.addColorStop(0.4, `rgba(255,200,120,${0.18 + 0.3 * glow})`); lg.addColorStop(1, 'rgba(255,180,100,0)');
      ctx.fillStyle = lg; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.28 + Math.sin(t * 0.4 + i) * 0.03, len = s * (2.6 + hash(i) * 1.5) * (1 + glow);
        ctx.fillStyle = `rgba(255,230,170,${0.05 + 0.05 * glow})`; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a - 0.06) * len, cy + Math.sin(a - 0.06) * len); ctx.lineTo(cx + Math.cos(a + 0.06) * len, cy + Math.sin(a + 0.06) * len); ctx.closePath(); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      // the opening itself
      const op = () => { const [lx, ly] = P(-RI, 0), [lx2, ly2] = P(-RI, SPR), [ax, ay] = P(0, SPR), [rx, ry] = P(RI, 0); ctx.moveTo(lx, ly); ctx.lineTo(lx2, ly2); ctx.arc(ax, ay, RI * s, Math.PI, 0); ctx.lineTo(rx, ry); ctx.closePath(); };
      ctx.beginPath(); op();
      const og = ctx.createLinearGradient(0, P(0, SPR + RI)[1], 0, b.y); og.addColorStop(0, '#fff6dc'); og.addColorStop(1, '#ffd38a'); ctx.fillStyle = og; ctx.fill();
      // depth: the arch's inner side, then its face
      const frame = (dx, dy, k) => { const [lx, ly] = P(-RO + dx, 0 + dy), [lx2, ly2] = P(-RO + dx, SPR + dy), [ax, ay] = P(dx, SPR + dy), [rx, ry] = P(RO + dx, dy); ctx.moveTo(lx, ly); ctx.lineTo(lx2, ly2); ctx.arc(ax, ay, RO * s * k, Math.PI, 0); ctx.lineTo(rx, ry); ctx.closePath(); };
      ctx.beginPath(); frame(0.07, -0.02, 1); op(); ctx.fillStyle = '#6d5c48'; ctx.fill('evenodd');
      ctx.beginPath(); frame(0, 0, 1); op();
      const sg = ctx.createLinearGradient(P(-RO, 0)[0], 0, P(RO, 0)[0], 0); sg.addColorStop(0, '#e9dcc0'); sg.addColorStop(0.5, '#d4c4a3'); sg.addColorStop(1, '#a8957a');
      ctx.fillStyle = sg; ctx.fill('evenodd');
      // stonework: voussoirs, keystone, capitals and bases
      ctx.strokeStyle = 'rgba(110,90,66,.6)'; ctx.lineWidth = Math.max(1, s * 0.012);
      const [ax, ay] = P(0, SPR);
      for (let i = 1; i < 9; i++) { const a = Math.PI + i * Math.PI / 9; ctx.beginPath(); ctx.moveTo(ax + Math.cos(a) * RI * s, ay + Math.sin(a) * RI * s); ctx.lineTo(ax + Math.cos(a) * RO * s, ay + Math.sin(a) * RO * s); ctx.stroke(); }
      for (let y = 0.35; y < SPR; y += 0.35) for (const sx of [-1, 1]) { const [x1, y1] = P(sx * RI, y), [x2] = P(sx * RO, y); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y1); ctx.stroke(); }
      const [kx, ky] = P(-0.11, SPR + RO + 0.02), kw = 0.22 * s, kh = (RO - RI + 0.08) * s; ctx.fillStyle = '#efe4cb'; ctx.fillRect(kx, ky, kw, kh); ctx.strokeRect(kx, ky, kw, kh);
      for (const sx of [-1, 1]) { const [x1, y1] = P(sx > 0 ? RI - 0.04 : -RO - 0.04, SPR + 0.1), w = (RO - RI + 0.08) * s, h = 0.12 * s; ctx.fillStyle = '#e3d5b8'; ctx.fillRect(x1, y1, w, h); const [x2, y2] = P(sx > 0 ? RI - 0.05 : -RO - 0.05, 0.16); ctx.fillRect(x2, y2, w + 0.02 * s, 0.16 * s); }
      // warm light catching the inner edge
      ctx.beginPath(); op(); ctx.strokeStyle = `rgba(255,214,140,${0.6 + 0.4 * glow})`; ctx.lineWidth = Math.max(1.5, s * 0.03); ctx.stroke();
      // motes drifting out of the doorway
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) { const k = (t * 0.15 + hash(i)) % 1, [mx, my] = P((hash(i + 3) - 0.5) * 1.6 * (0.4 + k), 0.3 + k * 2.4); ctx.fillStyle = `rgba(255,240,200,${(1 - k) * 0.8})`; const ms = clamp(s * 0.02, 1, 3.5); ctx.beginPath(); ctx.arc(mx, my, ms / 2, 0, 6.283); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over';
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
      if (G) { drawHills(cam); drawMeadowTrees(cam); drawMotes(t, cam); return; }
      let g = ctx.createLinearGradient(0, 0, 0, cam.hor);
      g.addColorStop(0, '#36508a'); g.addColorStop(0.6, '#8c9fc2'); g.addColorStop(1, '#f2d6b0');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, cam.hor + 2);
      drawHills(cam);
      ground(grassP, cam, 50, 0, t);
      drawPath(cam);
      g = ctx.createLinearGradient(0, cam.hor - 4, 0, cam.hor + Hh * 0.1); g.addColorStop(0, 'rgba(200,210,190,1)'); g.addColorStop(1, 'rgba(200,210,190,0)');
      ctx.fillStyle = g; ctx.fillRect(0, cam.hor - 4, W, Hh * 0.1 + 4);
      drawMeadowTrees(cam); drawMotes(t, cam);
    }
    function drawHills(cam) {
      ctx.fillStyle = '#6f8f6a'; ctx.beginPath(); ctx.moveTo(0, cam.hor + 2);
      for (let x = 0; x <= W; x += 6) ctx.lineTo(x, cam.hor - (vnoise(x / W * 5 + cam.x * 0.2) * 0.6 + 0.2) * Hh * 0.05);
      ctx.lineTo(W, cam.hor + 2); ctx.fill();
      if (G) { const g = ctx.createLinearGradient(0, cam.hor - Hh * 0.05, 0, cam.hor + 2); g.addColorStop(0, 'rgba(200,210,190,0)'); g.addColorStop(1, 'rgba(200,210,190,.85)'); ctx.fillStyle = g; ctx.fillRect(0, cam.hor - Hh * 0.05, W, Hh * 0.05 + 2); }
    }
    function drawMeadowTrees(cam) {
      // trees along both sides
      const k0 = Math.floor((cam.z) / 2.4) - 1;
      for (let k = k0 + 22; k >= k0; k--) {
        for (const side of [-1, 1]) {
          const tz = k * 2.4 + hash(k * 7 + side) * 1.2, tx = SKY && side > 0 ? 6.2 + hash(k * 13 + 3) * 3.5 + Math.sin(tz * 0.15) * 0.4 + Math.sin(tz * 0.05) * 0.8 : side * (2.2 + hash(k * 13 + side * 3) * 4.5);
          const p = project(tx, 0, tz, cam); if (!p) continue;
          const th = (2.4 + hash(k * 5 + side) * 1.6) * p.s, tw = th * (160 / 220);
          ctx.drawImage(SKY && (k + side + 9) % 3 === 0 ? T.blossom : T.trees[(k + (side > 0 ? 1 : 0)) % 3], p.x - tw / 2, p.y - th, tw, th);
        }
      }
    }
    function drawMotes(t, cam) {
      // drifting motes of light
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) { const x = (hash(i) * W + t * 8 * (0.5 + hash(i + 9))) % W, y = cam.hor * 0.6 + ((hash(i + 3) * Hh * 0.5 + Math.sin(t + i) * 10)); ctx.fillStyle = `rgba(255,250,210,${0.35 + 0.35 * Math.sin(t * 2 + i)})`; ctx.fillRect(x, y, 1.6, 1.6); }
      ctx.globalCompositeOperation = 'source-over';
    }

    /* ---- feet ---- */
    const feet = opts.feet || null; let feetLit = null, walk = 0;
    if (feet) feet.forEach((f) => { f.style.display = ''; });
    function paintFeet() { if (!feet) return; const lit = phase === 'lava' && !SKY; if (lit === feetLit) return; feetLit = lit; feet.forEach((f) => drawShoe(f, lit)); }
    function moveFeet(t, dt) {
      if (!feet) return; paintFeet();
      let k = jump ? clamp((performance.now() - jump.t0) / jump.dur, 0, 1) : 0;
      const tuck = Math.sin(k * Math.PI);                    // legs tuck under you mid-air
      const land = clamp(-offY * 2.5, -0.2, 0.25);           // small squash on landing
      let lw = 0, rw = 0;
      if (phase === 'meadow') { walk += dt * 3.2; lw = Math.max(0, Math.sin(walk)); rw = Math.max(0, Math.sin(walk + Math.PI)); }
      const sway = Math.sin(t * 1.1) * 1.5;
      feet[0].style.transform = `translate(${sway - tuck * 6}px, ${tuck * 46 - land * 10 - lw * 14}px) rotate(${-7 - tuck * 6}deg) scale(${1 - tuck * 0.06 + lw * 0.04})`;
      feet[1].style.transform = `translate(${sway + tuck * 6}px, ${tuck * 52 - land * 10 - rw * 14}px) rotate(${7 + tuck * 6}deg) scale(${1 - tuck * 0.06 + rw * 0.04}) scaleX(-1)`;
    }

    /* ---- loop ---- */
    let raf = 0, live = true, last = 0, prevT = 0;
    function frame(now) {
      if (!live) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      last = now; const w0 = performance.now();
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

      const base = camAt(pos + (fade > 0.5 ? ease((1 - fade) * 2) * 2.3 : 0));
      const groundY = lerp(STONE_Y, ISL_Y, clamp(pos - (target - 1), 0, 1));
      gateGlow = clamp(1 - (gateZ() - base.z - 1.3) / 6, 0, 1) * 0.5 + (fade > 0 ? 0.5 : 0);
      const cam = { x: base.x + (Math.random() - 0.5) * 0.02 * shake, z: base.z, y: 1.25 + groundY + lift + offY, hor: Hh * 0.345 + lift * Hh * 0.05 + offY * Hh * 0.1 };
      if (phase === 'meadow') { cam.z = meadowZ + (pos - target) * 1.2 + (performance.now() - (arrivedAt || performance.now())) / 1000 * 0.25; cam.x = Math.sin((cam.z + 1.2) * 0.15) * 0.4 + Math.sin((cam.z + 1.2) * 0.05) * 0.8; cam.y = 1.4 + lift * 0.6 + offY; }

      if (G) {
        ctx.clearRect(0, 0, W, Hh);
        const toGo = Math.max(0, islandZ() - cam.z);
        G.draw({ cx: cam.x, cy: cam.y, cz: cam.z, hor: cam.hor / Hh, F: F / Hh, t, phase: phase === 'lava' ? 0 : 1, near: clamp(1 - toGo / 60, 0, 1), islZ: islandZ(), islY: ISL_Y, gateZ: gateZ(), glow: gateGlow, world: SKY ? 1 : 0 });
      }
      if (phase === 'lava') drawLava(t, cam); else drawMeadow(t, cam);
      moveFeet(t, dt);

      // arrival: light floods in, then the garden
      if (fade > 0) {
        fade = Math.max(0, fade - dt / 1.8);
        const a = fade > 0.5 ? (1 - fade) * 2 : fade * 2;
        if (fade <= 0.5 && phase !== 'meadow') { phase = 'meadow'; meadowZ = 0; arrivedAt = performance.now(); }
        ctx.fillStyle = `rgba(255,248,228,${a})`; ctx.fillRect(0, 0, W, Hh);
      }
      // gentle vignette for legible text
      if (!G) { const g = ctx.createLinearGradient(0, 0, 0, Hh * 0.45); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh * 0.45); }
      // keep it smooth: drop resolution when frames take too long, raise it again when there is room
      // quality follows the real frame rate, which includes the phone's own drawing time
      const work = performance.now() - w0; workAvg = workAvg * 0.9 + work * 0.1;
      if (lastNow) { const dtf = now - lastNow; if (dtf < 200) dtAvg = dtAvg * 0.9 + dtf * 0.1; }
      lastNow = now;
      if (++workN > 24) {
        const slow = dtAvg > 21 || workAvg > 11;
        if (G && slow && QG > 0.55) { QG = Math.max(0.55, QG - 0.15); size(); workN = 0; dtAvg = 16.7; }
        else if (G && dtAvg < 17.4 && QG < 1 && Q >= QMAX) { QG = Math.min(1, QG + 0.05); size(); workN = 0; }
        else if (slow && Q > QMIN) { Q = Math.max(QMIN, Q - (dtAvg > 30 ? 0.12 : 0.06)); size(); workN = 0; dtAvg = 16.7; }
        else if (dtAvg < 17.6 && workAvg < 4.5 && Q < QMAX) { Q = Math.min(QMAX, Q + 0.03); size(); workN = 0; }
      }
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
      stop() { live = false; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('resize', repaintFeet); if (glc) glc.remove(); },
      get gpu() { return !!G; }
    };
  }

  Journey.texture = (k) => buildTextures()[k];
  // the real 3D journey loads on demand and takes over once it is ready; this flat one covers the wait and any phone without WebGL2
  // phones without a real graphics chip (software rendering) keep the flat version
  let SOFT = null;
  function softwareGL() {
    if (SOFT !== null) return SOFT;
    try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return (SOFT = true); const e = g.getExtension('WEBGL_debug_renderer_info'), r = e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); SOFT = /swiftshader|llvmpipe|softpipe|software/i.test(r); } catch (err) { SOFT = true; }
    return SOFT;
  }
  function Journey3(canvas, opts) {
    // a real 3D world when the phone can draw it; the flat journey only as a fallback
    const root = canvas.parentNode; let cur = null, count = 0, target = opts.target, dead = false, flat = null;
    const startFlat = () => { if (dead || cur) return; flat = Journey(canvas, opts); cur = flat; flat.setTarget(target); flat.jumpTo(count); root.classList.remove('j3wait'); };
    const want3 = !/[?&]jr2d\b|[?&]jr2\b/.test(location.search) && window.WebGL2RenderingContext && (/[?&]j3\b/.test(location.search) || !softwareGL());
    if (want3) {
      root.classList.add('j3wait'); canvas.style.visibility = 'hidden';
      const giveUp = setTimeout(() => { canvas.style.visibility = ''; startFlat(); }, 9000);
      import('./j3d.min.js').then((m) => dead || cur ? null : m.create(root, Object.assign({}, opts, { target, drawShoe }))).then((j) => {
        clearTimeout(giveUp); if (!j) return; if (dead || cur) { j.stop(); return; }
        j.setTarget(target); j.jumpTo(count); canvas.style.display = 'none'; root.classList.remove('j3wait'); root.classList.add('gpu', 'j3on'); cur = j;
      }).catch((e) => { console.warn('3D journey unavailable', e); clearTimeout(giveUp); canvas.style.visibility = ''; startFlat(); });
    } else startFlat();
    return {
      set(n) { count = n; if (cur) cur.set(n); }, jumpTo(n) { count = n; if (cur) cur.jumpTo(n); }, setTarget(n) { target = n; if (cur) cur.setTarget(n); },
      stop() { dead = true; if (cur) cur.stop(); }
    };
  }
  window.Journey = Journey3;
})();
