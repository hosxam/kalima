/* Journeys across land that heals as you count: the bridge over fire, the oasis canal, the dry river,
   the night meadow at dawn, the burnt hills, the horse ride and the dark forest. */
import { THREE, clamp, lerp, smooth, rng, lin, vn, fbm, ridged, atmo, applyAtmo, terrain, water, scatter, flames, particles, rays,
  treeOak, treePine, treePalm, treeDead, treeAcacia, bush, flowerPatch, grassTuft, rock, paint, merge, lump, glow } from './kit.js';

const PXJ = (z) => Math.sin(z * 0.035) * 3 + Math.sin(z * 0.012 + 1) * 7;
const PXG = `float PX(float z) { return sin(z * 0.035) * 3.0 + sin(z * 0.012 + 1.0) * 7.0; }`;

/* the common machinery: length of the walk, terrain, camera, atmosphere */
function makeLand(ctx, cfg) {
  const st = ctx.state;
  let L = cfg.len(st.target);
  const uL = { value: L };
  const H = cfg.H;
  terrain(ctx, { glsl: `${PXG}\n${cfg.glsl}`, uniforms: Object.assign({ uL }, cfg.uniforms || {}), w: cfg.tw || 420, d: cfg.td || 760, sx: cfg.sx || 2, sz: cfg.sz || 2, z0: -80, E: cfg.E, eps: 0.6 });
  const cam = ctx.camera, look = new THREE.Vector3();
  const mode = cfg.mode || 'walk';
  let bobV = 0, bobY = 0;
  ctx.onFrame((t, dt) => {
    const step = L / st.target, z = cfg.z0 + st.shown * step;
    const x = PXJ(z), g = cfg.ground ? cfg.ground(x, z, ctx) : H(x, z);
    // a small dip and rise with every count
    const k = clamp(ctx.since / 0.45, 0, 1), dip = Math.sin(k * Math.PI) * (mode === 'ride' ? 0.18 : 0.07);
    const eye = cfg.eye || (mode === 'glide' ? 1.3 : mode === 'ride' ? 2.35 : 1.65);
    cam.position.set(x + (cfg.side || 0), g + eye + (mode === 'glide' ? Math.sin(t * 0.8) * 0.05 : -dip), z);
    const za = z + (cfg.lookAhead || 9), xa = PXJ(za) + (cfg.side || 0);
    look.set(xa, (cfg.ground ? cfg.ground(xa, za, ctx) : H(xa, za)) + eye * (cfg.lookY || 0.55), za);
    cam.lookAt(look); cam.rotateX(cfg.pitch || 0);
    applyAtmo(ctx, cfg.A, cfg.B, cfg.atmoT ? cfg.atmoT(ctx.p) : ctx.U.uG.value);
  });
  // where things can stand
  const around = (n, seed, o) => {
    const R = rng(seed), out = [];
    for (let i = 0; i < n * 3 && out.length < n; i++) {
      const z = lerp(o.z0 == null ? -20 : o.z0, o.z1 == null ? L + 80 : o.z1, R()), side = R() < 0.5 ? -1 : 1, d = lerp(o.d0 || 3, o.d1 || 40, Math.pow(R(), o.bias || 1)), x = PXJ(z) + side * d;
      if (o.keep && !o.keep(x, z, d)) continue;
      const th = o.th ? o.th(z, R(), d) : 0;
      out.push([x, H(x, z) - (o.sink || 0.05), z, lerp(o.s0 || 0.8, o.s1 || 1.4, R()), R() * 6.28, th]);
    }
    return out;
  };
  return { L: () => L, uL, H, around, retarget(n) { L = cfg.len(n); uL.value = L; } };
}
// grows a little before you reach it
const ahead = (L) => (z, r) => clamp(z / L * 0.95 - 0.14 + r * 0.1, 0.0, 0.97);

/* ======================= the bridge over the fire ======================= */
function sirat(ctx) {
  let zF = 0;
  const uZF = { value: 0 };
  const H0 = (x, z) => { const d = Math.abs(x - PXJ(z)), ch = -10 + fbm(x * 0.08, z * 0.08) * 3, hl = (fbm(x * 0.025, z * 0.025) * 12 - 3) * smooth(1.5, 16, d) - 0.15; return lerp(ch, hl, smooth(zF - 8, zF + 22, z)); };
  const A = atmo({ zen: lin(0.05, 0.03, 0.05), hor: lin(0.32, 0.11, 0.06), glow: lin(0.5, 0.12, 0.02), fogD: 0.011, sun: new THREE.Vector3(0, 0.2, 1), sunCol: lin(1, 0.5, 0.3), sunI: 0.5, light: new THREE.Vector3(0.2, 0.7, -0.6), hemiS: lin(0.3, 0.18, 0.18), hemiG: lin(1, 0.4, 0.15), hemiI: 1.2, exp: 1, stars: 0.4, disc: 0, cloud: 0 });
  const B = atmo({ zen: lin(0.30, 0.5, 0.8), hor: lin(0.98, 0.82, 0.64), fogD: 0.0055, sun: new THREE.Vector3(0.15, 0.08, 1), sunCol: lin(1, 0.84, 0.62), sunI: 3, light: new THREE.Vector3(0.4, 0.5, -0.7), hemiS: lin(0.6, 0.72, 0.95), hemiG: lin(0.42, 0.4, 0.3), hemiI: 1.3, exp: 1, stars: 0, disc: 1, cloud: 0.35 });
  const land = makeLand(ctx, {
    len: (n) => 70 + n * 0.9, z0: -2, H: (x, z) => H0(x, z), A, B, atmoT: (p) => smooth(0.66, 0.93, p), uniforms: { uZF },
    ground: (x, z) => lerp(0, H0(x, z), smooth(zF + 3, zF + 12, z)),
    glsl: `
      float H(vec2 p) { float d = abs(p.x - PX(p.y)); float ch = -10.0 + fbm(p * 0.08) * 3.0; float hl = (fbm(p * 0.025) * 12.0 - 3.0) * smoothstep(1.5, 16.0, d) - 0.15; return mix(ch, hl, smoothstep(uZF - 8.0, uZF + 22.0, p.y)); }
      vec3 C(vec3 w, vec3 n, float pw) {
        vec3 rk = mix(sr(0.09, 0.07, 0.07), sr(0.24, 0.19, 0.17), vn(w.xz * 0.7) * 0.6 + vn(vec2(w.x + w.z, w.y) * 1.3) * 0.4);
        vec3 gr = mix(sr(0.30, 0.50, 0.18), sr(0.50, 0.64, 0.26), fbm(w.xz * 0.08)) * (0.85 + 0.3 * vn(w.xz * 2.0) * (1.0 - smoothstep(0.05, 0.3, pw)));
        vec2 fi = floor(w.xz * 1.5); float fl = hi(fi); if (fl > 0.965 && pw < 0.2) { float d = length(fract(w.xz * 1.5) - 0.5); gr = mix(gr, fl > 0.985 ? sr(1.0, 0.86, 0.35) : sr(1.0, 0.97, 0.94), 1.0 - smoothstep(0.08, 0.16, d)); }
        gr = mix(gr, sr(0.45, 0.4, 0.34), smoothstep(0.4, 0.75, 1.0 - n.y));
        return mix(gr, rk, 1.0 - smoothstep(-4.0, -1.2, w.y));
      }
      vec3 E(vec3 w, vec3 n) { float deep = 1.0 - smoothstep(-8.5, -5.0, w.y); vec3 v = vor(w.xz * 0.32); float cr = 1.0 - smoothstep(0.0, 0.14, v.y - v.x);
        return vec3(1.0, 0.3, 0.05) * deep * (0.3 + cr * 2.4) * (0.85 + 0.15 * sin(uT * 2.0 + w.x * 0.3)); }`,
    E: true
  });
  const setZF = () => { zF = land.L() * 0.74; uZF.value = zF; }; setZF();
  // the bridge: a thin stone ribbon over the chasm
  const bridge = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, emissive: lin(0.5, 0.18, 0.06), emissiveIntensity: 0.12 }));
  const buildBridge = () => {
    const pos = [], col = [], idx = [], z1 = zF + 14; let n = 0;
    for (let z = -8; z <= z1; z += 0.5) {
      const x = PXJ(z), x2 = PXJ(z + 0.5), dx = x2 - x, len = Math.hypot(dx, 0.5), nx = 0.5 / len, nz = -dx / len, w = 0.42, y = 0, yb = -0.35;
      const c = lin(0.72, 0.66, 0.58).multiplyScalar(0.85 + vn(z * 0.7, 3) * 0.3);
      pos.push(x - nx * w, y, z - nz * w, x + nx * w, y, z + nz * w, x - nx * w, yb, z - nz * w, x + nx * w, yb, z + nz * w);
      for (let k = 0; k < 4; k++) col.push(c.r, c.g, c.b);
      if (n) { const a = (n - 1) * 4, b = n * 4; idx.push(a, b, a + 1, a + 1, b, b + 1, a + 2, a, b + 2, a, b, b + 2, a + 1, a + 3, b + 1, a + 3, b + 3, b + 1, a + 2, b + 2, a + 3, a + 3, b + 2, b + 3); }
      n++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    bridge.geometry.dispose(); bridge.geometry = g;
  };
  buildBridge(); ctx.scene.add(bridge);
  const R = rng(5), fl = [];
  for (let i = 0; i < 380; i++) { const z = -10 + R() * (zF + 4), side = R() < 0.5 ? -1 : 1, d = 2.5 + Math.pow(R(), 1.6) * 60, x = PXJ(z) + side * d; fl.push([x, H0(x, z) - 0.3, z, 2.2 + R() * 4.5 * (1 - d / 90), 2]); }
  flames(ctx, fl);
  const embers = particles(ctx, { count: 160, box: [26, 18, 40], vel: [0, 2.2, 0], life: 4, color: new THREE.Color(3, 1.1, 0.25), size: 50, origin: () => [ctx.camera.position.x, ctx.camera.position.y - 8, ctx.camera.position.z + 14] });
  const motes = particles(ctx, { count: 90, box: [30, 8, 40], vel: [0, 0.2, 0], life: 6, color: new THREE.Color(1.6, 1.3, 0.6), size: 30, twinkle: true });
  const L = land.L();
  scatter(ctx, treeOak(3), land.around(70, 11, { z0: zF + 14, z1: L + 120, d0: 7, d1: 70, s0: 1.2, s1: 2.2 }));
  scatter(ctx, treePine(4), land.around(50, 12, { z0: zF + 20, z1: L + 120, d0: 12, d1: 80, s0: 1.4, s1: 2.6 }));
  scatter(ctx, flowerPatch(5), land.around(140, 13, { z0: zF + 6, z1: L + 60, d0: 3.2, d1: 16, s0: 0.6, s1: 1.0 }));
  scatter(ctx, grassTuft(6), land.around(260, 14, { z0: zF + 4, z1: L + 60, d0: 0.8, d1: 18, s0: 1, s1: 1.8 }), { side: THREE.DoubleSide, sway: true });
  ctx.onFrame(() => { const z = ctx.camera.position.z; embers.on = z < zF + 4; motes.on = z > zF - 6; });
  return { feet: 'walk', g: (p) => p, retarget(n) { land.retarget(n); setZF(); buildBridge(); } };
}

/* ======================= the oasis canal ======================= */
function house(seed) {
  const R = rng(seed), parts = [], w = 3 + R() * 3, d = 3 + R() * 3, h = 2.4 + R() * 2.5;
  const box = new THREE.BoxGeometry(w, h, d, 2, 2, 2); box.translate(0, h / 2, 0); parts.push(paint(box.toNonIndexed(), (c, x, y) => c.copy(lin(0.78, 0.62, 0.44)).multiplyScalar(0.9 + vn(x * 2, y * 2) * 0.15)));
  for (let i = 0; i < 6; i++) { const b = new THREE.BoxGeometry(0.4, 0.45, 0.4); const s = i % 2 ? 1 : -1; b.translate(i < 4 ? s * (w / 2 - 0.2) : (i - 4.5) * w * 0.5, h + 0.2, i < 2 ? d / 2 - 0.2 : i < 4 ? -d / 2 + 0.2 : 0); parts.push(paint(b.toNonIndexed(), (c) => c.copy(lin(0.74, 0.58, 0.4)))); }
  for (let i = 0; i < 2; i++) { const win = new THREE.BoxGeometry(0.5, 0.7, 0.05); win.translate((i - 0.5) * w * 0.45, h * 0.6, -d / 2 - 0.01); parts.push(paint(win.toNonIndexed(), (c) => c.copy(lin(0.14, 0.1, 0.08)))); }
  const door = new THREE.BoxGeometry(0.8, 1.5, 0.05); door.translate(0, 0.75, -d / 2 - 0.01); parts.push(paint(door.toNonIndexed(), (c) => c.copy(lin(0.32, 0.2, 0.12))));
  return merge(parts);
}
function oasis(ctx) {
  const H = (x, z) => { const d = Math.abs(x - PXJ(z)); const base = (fbm(x * 0.012, z * 0.012) * 10 + ridged(x * 0.025, z * 0.025) * 4) * smooth(5, 40, d); return base - 0.9 * (1 - smooth(0.75, 0.95, d)) + 0.05 * vn(x * 1.3, z * 1.3); };
  const A = atmo({ zen: lin(0.32, 0.55, 0.86), hor: lin(0.98, 0.87, 0.7), fogD: 0.0045, sun: new THREE.Vector3(-0.35, 0.3, 1), sunCol: lin(1, 0.86, 0.64), sunI: 3.2, light: new THREE.Vector3(-0.5, 0.55, -0.6), hemiS: lin(0.62, 0.72, 0.92), hemiG: lin(0.62, 0.5, 0.36), hemiI: 1.2, exp: 1, cloud: 0.2 });
  const B = atmo({ zen: lin(0.3, 0.45, 0.78), hor: lin(1.0, 0.78, 0.55), fogD: 0.004, sun: new THREE.Vector3(-0.3, 0.12, 1), sunCol: lin(1, 0.75, 0.5), sunI: 3, light: new THREE.Vector3(-0.6, 0.4, -0.6), hemiS: lin(0.65, 0.66, 0.85), hemiG: lin(0.6, 0.46, 0.32), hemiI: 1.25, exp: 1.02, cloud: 0.3 });
  const land = makeLand(ctx, {
    len: (n) => 60 + n * 0.8, z0: -1, H, A, B, mode: 'glide', eye: 1.9, atmoT: (p) => p * 0.7, lookY: 0.55, lookAhead: 12, ground: (x, z) => -0.35,
    glsl: `float H(vec2 p) { float d = abs(p.x - PX(p.y)); float base = (fbm(p * 0.012) * 10.0 + ridged(p * 0.025) * 4.0) * smoothstep(5.0, 40.0, d); return base - 0.9 * (1.0 - smoothstep(0.75, 0.95, d)) + 0.05 * vn(p * 1.3); }
      vec3 C(vec3 w, vec3 n, float pw) {
        float d = abs(w.x - PX(w.z));
        vec3 sand = mix(sr(0.86, 0.70, 0.48), sr(0.94, 0.80, 0.58), vn(w.xz * 0.05)) * (0.94 + 0.08 * sin(w.x * 1.7 + w.z * 0.6 + vn(w.xz * 0.2) * 6.0) * (1.0 - smoothstep(0.05, 0.25, pw)));
        sand *= 0.85 + 0.15 * smoothstep(0.0, 0.25, n.y);
        vec3 earth = mix(sr(0.62, 0.48, 0.34), sr(0.7, 0.56, 0.4), vn(w.xz * 1.2));
        vec3 col = mix(earth, sand, smoothstep(3.0, 6.5, d));
        float lush = 1.0 - smoothstep(1.2 + uG * 9.0, 3.0 + uG * 15.0, d + (vn(w.xz * 0.18) - 0.5) * 5.0);
        vec3 grass = mix(sr(0.36, 0.5, 0.2), sr(0.55, 0.62, 0.28), vn(w.xz * 0.3)) * (0.85 + 0.3 * vn(w.xz * 3.0));
        col = mix(col, grass, lush * smoothstep(1.15, 1.5, d));
        vec2 bl = vec2(w.z * 2.0, w.y * 4.0); float joint = min(abs(fract(bl.x) - 0.5), abs(fract(bl.y) - 0.5));
        vec3 stone = mix(sr(0.76, 0.70, 0.6), sr(0.86, 0.80, 0.68), hi(floor(bl))) * (0.75 + 0.25 * smoothstep(0.0, 0.08, joint));
        col = mix(col, stone, 1.0 - smoothstep(1.05, 1.18, d));
        col = mix(col, sr(0.40, 0.42, 0.36), 1.0 - smoothstep(0.7, 0.78, d));
        return col;
      }`
  });
  water(ctx, { y: -0.36, deep: lin(0.05, 0.3, 0.32), shallow: lin(0.25, 0.62, 0.6), wave: 0.18, scale: 1.4, flow: new THREE.Vector2(0, -1.4) });
  const L = land.L(), th = ahead(L);
  scatter(ctx, treePalm(7), land.around(120, 21, { d0: 2.2, d1: 18, bias: 1.4, s0: 0.9, s1: 1.4, th }), { sway: true });
  scatter(ctx, treePalm(8), land.around(80, 22, { d0: 3, d1: 26, s0: 1, s1: 1.5, th }), { sway: true });
  scatter(ctx, bush(9, lin(0.28, 0.42, 0.16), lin(0.5, 0.6, 0.24)), land.around(140, 23, { d0: 1.5, d1: 12, s0: 0.8, s1: 1.4, th }));
  scatter(ctx, grassTuft(10), land.around(300, 24, { d0: 1.25, d1: 8, s0: 1, s1: 1.6, th }), { side: THREE.DoubleSide, sway: true });
  scatter(ctx, house(31), land.around(14, 25, { d0: 16, d1: 34, s0: 1, s1: 1.3, keep: (x, z) => z > 10 }));
  scatter(ctx, house(32), land.around(14, 26, { d0: 18, d1: 40, s0: 1, s1: 1.4, keep: (x, z) => z > 20 }));
  // the fountain where the water starts
  const basin = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.28, 10, 32), new THREE.MeshStandardMaterial({ color: lin(0.82, 0.76, 0.64), roughness: 0.8 })); ring.rotation.x = Math.PI / 2; basin.add(ring);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.2, 12), ring.material); col.position.y = 0.4; basin.add(col);
  basin.position.set(PXJ(-4.5), -0.1, -4.5); ctx.scene.add(basin);
  particles(ctx, { count: 70, box: [0.2, 0.1, 0.2], origin: () => [PXJ(-4.5), 1.0, -4.5], vel: [0, 2.4, 0], jitter: 1.0, gravity: 6, life: 0.9, color: new THREE.Color(1.2, 1.4, 1.6), size: 18 });
  return { feet: 'none', g: (p) => p, retarget: (n) => land.retarget(n) };
}

/* ======================= the dry river that fills ======================= */
function savanna(ctx) {
  const H = (x, z) => { const d = Math.abs(x - PXJ(z)); return (fbm(x * 0.014, z * 0.014) * 8 + vn(x * 0.07, z * 0.07)) * smooth(3, 18, d) - 1.8 * (1 - smooth(3.5, 7, d)); };
  const A = atmo({ zen: lin(0.55, 0.52, 0.58), hor: lin(0.95, 0.7, 0.48), fogD: 0.011, sun: new THREE.Vector3(0.2, 0.35, 1), sunCol: lin(1, 0.78, 0.55), sunI: 3, light: new THREE.Vector3(0.4, 0.6, -0.5), hemiS: lin(0.75, 0.66, 0.6), hemiG: lin(0.6, 0.45, 0.32), hemiI: 1.1, exp: 1, cloud: 0 });
  const B = atmo({ zen: lin(0.26, 0.5, 0.85), hor: lin(0.86, 0.9, 0.92), fogD: 0.004, sun: new THREE.Vector3(0.25, 0.4, 1), sunCol: lin(1, 0.94, 0.82), sunI: 3.2, light: new THREE.Vector3(0.4, 0.6, -0.5), hemiS: lin(0.62, 0.75, 0.98), hemiG: lin(0.4, 0.44, 0.3), hemiI: 1.25, exp: 1, cloud: 0.45 });
  let wy = -2.4;
  const land = makeLand(ctx, {
    len: (n) => 60 + n * 0.8, z0: -1, H, A, B, mode: 'glide', eye: 2.6, ground: (x, z) => Math.max(wy, H(x, z)), lookY: 0.6, lookAhead: 14,
    glsl: `float H(vec2 p) { float d = abs(p.x - PX(p.y)); return (fbm(p * 0.014) * 8.0 + vn(p * 0.07)) * smoothstep(3.0, 18.0, d) - 1.8 * (1.0 - smoothstep(3.5, 7.0, d)); }
      vec3 C(vec3 w, vec3 n, float pw) {
        float d = abs(w.x - PX(w.z));
        vec3 dry = mix(sr(0.66, 0.46, 0.30), sr(0.80, 0.60, 0.40), vn(w.xz * 0.08)) * (0.9 + 0.2 * vn(w.xz * 1.5));
        vec3 v = vor(w.xz * 1.6); float crack = 1.0 - smoothstep(0.0, 0.05 + pw * 1.6, v.y - v.x);
        vec3 mud = mix(sr(0.62, 0.48, 0.34), sr(0.72, 0.58, 0.42), v.z) * (1.0 - crack * 0.55);
        dry = mix(dry, mud, 1.0 - smoothstep(4.0, 6.5, d));
        vec3 gr = mix(sr(0.30, 0.50, 0.18), sr(0.52, 0.66, 0.26), fbm(w.xz * 0.06)) * (0.85 + 0.3 * vn(w.xz * 2.2));
        vec2 fi = floor(w.xz * 1.4); float fl = hi(fi); if (fl > 0.955 && pw < 0.2) { float dd = length(fract(w.xz * 1.4) - 0.5); gr = mix(gr, fl > 0.985 ? sr(1.0, 0.8, 0.3) : fl > 0.97 ? sr(0.85, 0.6, 1.0) : sr(1.0, 0.97, 0.94), 1.0 - smoothstep(0.08, 0.16, dd)); }
        float th = fbm(w.xz * 0.02) * 0.8 + d * 0.003;
        float g = smoothstep(th - 0.06, th + 0.06, uG * 1.05);
        return mix(dry, gr, g);
      }`
  });
  const wat = water(ctx, { y: -2.4, deep: lin(0.04, 0.22, 0.28), shallow: lin(0.2, 0.55, 0.55), wave: 0.3, scale: 0.6, flow: new THREE.Vector2(0, -0.9) });
  ctx.onFrame(() => { wy = lerp(-2.6, -0.6, smooth(0.02, 0.4, ctx.U.uG.value)); wat.position.y = wy; });
  const th = (z, r) => clamp(0.08 + r * 0.75, 0, 0.95);
  scatter(ctx, treeDead(41), land.around(60, 31, { d0: 6, d1: 50, s0: 1.2, s1: 2, th: (z, r) => 0.08 + r * 0.45 }), { mode: 'fade' });
  scatter(ctx, treeAcacia(42), land.around(70, 32, { d0: 7, d1: 60, s0: 1.2, s1: 2.2, th }), { mode: 'grow' });
  scatter(ctx, treeAcacia(43), land.around(50, 33, { d0: 10, d1: 70, s0: 1.4, s1: 2.4, th }), { mode: 'grow' });
  scatter(ctx, bush(44), land.around(160, 34, { d0: 5, d1: 30, th }), { mode: 'grow' });
  scatter(ctx, flowerPatch(45), land.around(200, 35, { d0: 6, d1: 24, s0: 1, s1: 1.6, th: (z, r) => 0.35 + r * 0.6 }), { mode: 'grow' });
  scatter(ctx, grassTuft(46), land.around(320, 36, { d0: 6, d1: 24, s0: 1, s1: 1.8, th: (z, r) => 0.2 + r * 0.7 }), { mode: 'grow', side: THREE.DoubleSide, sway: true });
  scatter(ctx, rock(47, lin(0.55, 0.42, 0.32), lin(0.7, 0.56, 0.42)), land.around(40, 37, { d0: 6, d1: 40, s0: 0.4, s1: 1.2 }), { flat: true });
  return { feet: 'none', g: (p) => p, retarget: (n) => land.retarget(n) };
}

/* ======================= night to dawn over the river ======================= */
function dawn(ctx) {
  const H = (x, z) => { const d = Math.abs(x - PXJ(z)); return (fbm(x * 0.02, z * 0.02) * 14 + ridged(x * 0.01, z * 0.01) * 10 * smooth(30, 90, d)) * smooth(4, 26, d) - 1.2 * (1 - smooth(2.5, 4.5, d)); };
  const A = atmo({ zen: lin(0.02, 0.03, 0.08), hor: lin(0.07, 0.09, 0.17), fogD: 0.008, sun: new THREE.Vector3(-0.4, 0.5, -0.2), sunCol: lin(0.55, 0.65, 0.95), sunI: 0.5, light: new THREE.Vector3(-0.4, 0.7, -0.3), hemiS: lin(0.2, 0.25, 0.4), hemiG: lin(0.08, 0.08, 0.1), hemiI: 0.8, exp: 1.1, stars: 1, disc: 0, cloud: 0.1 });
  const B = atmo({ zen: lin(0.28, 0.52, 0.88), hor: lin(1.0, 0.84, 0.66), fogD: 0.0045, sun: new THREE.Vector3(0.1, 0.07, 1), sunCol: lin(1, 0.82, 0.58), sunI: 3, light: new THREE.Vector3(0.3, 0.45, -0.75), hemiS: lin(0.62, 0.74, 0.98), hemiG: lin(0.45, 0.42, 0.3), hemiI: 1.3, exp: 1, stars: 0, disc: 1, cloud: 0.4 });
  const land = makeLand(ctx, {
    len: (n) => 60 + n * 0.8, z0: -1, H, A, B, mode: 'glide', eye: 2.5, ground: () => -0.55, lookY: 0.62, lookAhead: 14,
    glsl: `float H(vec2 p) { float d = abs(p.x - PX(p.y)); return (fbm(p * 0.02) * 14.0 + ridged(p * 0.01) * 10.0 * smoothstep(30.0, 90.0, d)) * smoothstep(4.0, 26.0, d) - 1.2 * (1.0 - smoothstep(2.5, 4.5, d)); }
      vec3 C(vec3 w, vec3 n, float pw) {
        vec3 bare = mix(sr(0.30, 0.27, 0.24), sr(0.42, 0.37, 0.31), vn(w.xz * 0.1)) * (0.85 + 0.25 * vn(w.xz * 1.8));
        vec3 gr = mix(sr(0.30, 0.52, 0.18), sr(0.52, 0.66, 0.26), fbm(w.xz * 0.05)) * (0.85 + 0.3 * vn(w.xz * 2.0));
        vec2 fi = floor(w.xz * 1.6); float fl = hi(fi); if (fl > 0.94 && pw < 0.2) { float dd = length(fract(w.xz * 1.6) - 0.5); gr = mix(gr, fl > 0.98 ? sr(1.0, 0.85, 0.3) : fl > 0.96 ? sr(0.9, 0.62, 1.0) : sr(1.0, 0.97, 0.94), 1.0 - smoothstep(0.08, 0.16, dd)); }
        vec3 rk = mix(sr(0.45, 0.42, 0.4), sr(0.6, 0.57, 0.53), vn(w.xz * 0.2)); float steep = smoothstep(0.45, 0.75, 1.0 - n.y);
        float th = fbm(w.xz * 0.025) * 0.85; float g = smoothstep(th - 0.07, th + 0.07, uG * 1.05);
        return mix(mix(bare, gr, g), rk, steep);
      }`
  });
  water(ctx, { y: -0.55, deep: lin(0.03, 0.12, 0.2), shallow: lin(0.12, 0.35, 0.45), wave: 0.3, scale: 0.7, flow: new THREE.Vector2(0, -0.9) });
  const th = (z, r) => clamp(0.1 + r * 0.8, 0, 0.95);
  scatter(ctx, treeOak(51), land.around(90, 41, { d0: 6, d1: 60, s0: 1.2, s1: 2.2, th }), { mode: 'grow' });
  scatter(ctx, treeOak(52, lin(0.84, 0.55, 0.65), lin(0.98, 0.8, 0.86)), land.around(40, 42, { d0: 6, d1: 40, s0: 1.1, s1: 1.8, th }), { mode: 'grow' });
  scatter(ctx, flowerPatch(53), land.around(260, 43, { d0: 3.5, d1: 26, s0: 1, s1: 1.7, th }), { mode: 'grow' });
  scatter(ctx, grassTuft(54), land.around(320, 44, { d0: 3.5, d1: 22, s0: 1, s1: 1.8, th }), { mode: 'grow', side: THREE.DoubleSide, sway: true });
  const ff = particles(ctx, { count: 110, box: [24, 4, 36], vel: [0, 0.15, 0], jitter: 0.6, life: 5, color: new THREE.Color(1.8, 1.6, 0.6), size: 34, twinkle: true, origin: () => [ctx.camera.position.x, ctx.camera.position.y - 0.3, ctx.camera.position.z + 14] });
  ctx.onFrame(() => { ff.mat.uniforms.uAlpha.value = 1 - smooth(0.3, 0.8, ctx.U.uG.value); });
  return { feet: 'none', g: (p) => p, retarget: (n) => land.retarget(n) };
}

/* ======================= burnt hills that heal (walking, and on horseback) ======================= */
function H0b(x, z) { return fbm(x * 0.02, z * 0.02) * 12 - 2 + ridged(x * 0.008, z * 0.008) * 12 * smooth(40, 120, Math.abs(x)); }
const Hb = (x, z) => { const d = Math.abs(x - PXJ(z)); return lerp(H0b(PXJ(z), z), H0b(x, z), smooth(1.6, 7, d)); };
const GLb = `float H0(vec2 p) { return fbm(p * 0.02) * 12.0 - 2.0 + ridged(p * 0.008) * 12.0 * smoothstep(40.0, 120.0, abs(p.x)); }
  float H(vec2 p) { float d = abs(p.x - PX(p.y)); return mix(H0(vec2(PX(p.y), p.y)), H0(p), smoothstep(1.6, 7.0, d)); }`;
function healed(ctx, opt) {
  const A = atmo({ zen: lin(0.14, 0.13, 0.18), hor: lin(0.46, 0.3, 0.24), glow: lin(0.25, 0.08, 0.02), fogD: 0.016, sun: new THREE.Vector3(0.3, 0.12, 1), sunCol: lin(1, 0.55, 0.35), sunI: 1.2, light: new THREE.Vector3(0.3, 0.5, -0.7), hemiS: lin(0.4, 0.34, 0.36), hemiG: lin(0.5, 0.25, 0.15), hemiI: 1, exp: 1, disc: 0.6, cloud: 0.2 });
  const B = atmo({ zen: lin(0.28, 0.52, 0.86), hor: lin(0.88, 0.9, 0.9), fogD: 0.004, sun: new THREE.Vector3(0.3, 0.35, 1), sunCol: lin(1, 0.93, 0.8), sunI: 3.2, light: new THREE.Vector3(0.45, 0.6, -0.6), hemiS: lin(0.62, 0.75, 0.98), hemiG: lin(0.4, 0.44, 0.3), hemiI: 1.3, exp: 1, disc: 1, cloud: 0.45 });
  const road = opt.road || 1.0;
  const land = makeLand(ctx, {
    len: (n) => 60 + n * (opt.ride ? 1.1 : 0.8), z0: -1, H: Hb, A, B, mode: opt.ride ? 'ride' : 'walk',
    glsl: `${GLb}
      vec3 C(vec3 w, vec3 n, float pw) {
        float d = abs(w.x - PX(w.z));
        vec3 ash = mix(sr(0.10, 0.09, 0.09), sr(0.24, 0.21, 0.19), vn(w.xz * 0.15) * 0.6 + vn(w.xz * 1.7) * 0.4);
        vec3 gr = mix(sr(0.30, 0.50, 0.18), sr(0.52, 0.66, 0.26), fbm(w.xz * 0.05)) * (0.85 + 0.3 * vn(w.xz * 2.0));
        vec2 fi = floor(w.xz * 1.5); float fl = hi(fi); if (fl > 0.96 && pw < 0.2) { float dd = length(fract(w.xz * 1.5) - 0.5); gr = mix(gr, fl > 0.985 ? sr(1.0, 0.85, 0.3) : sr(1.0, 0.97, 0.94), 1.0 - smoothstep(0.08, 0.16, dd)); }
        float th = fbm(w.xz * 0.025) * 0.85; float g = smoothstep(th - 0.07, th + 0.07, uG * 1.05);
        vec3 col = mix(ash, gr, g);
        vec3 dirt = mix(sr(0.46, 0.36, 0.26), sr(0.58, 0.47, 0.34), vn(w.xz * 3.0)) * (0.9 + 0.1 * vn(vec2(w.x * 8.0, w.z)));
        col = mix(col, dirt, 1.0 - smoothstep(${(road * 0.85).toFixed(2)}, ${(road * 1.15).toFixed(2)} + pw, d));
        return col;
      }
      vec3 E(vec3 w, vec3 n) { float th = fbm(w.xz * 0.025) * 0.85; float burn = 1.0 - smoothstep(th - 0.1, th, uG * 1.05); vec2 q = w.xz * 3.0; float sp = step(0.9, hi(floor(q))) * (1.0 - smoothstep(0.08, 0.2, length(fract(q) - 0.5))) * (0.6 + 0.4 * sin(uT * 3.0 + w.x * 5.0));
        return vec3(1.0, 0.3, 0.05) * burn * sp * 0.9 * step(${(road * 1.2).toFixed(2)}, abs(w.x - PX(w.z))); }`,
    E: true
  });
  const R = rng(61), fl = [], L = land.L();
  for (let i = 0; i < 160; i++) { const z = -5 + R() * (L + 40), side = R() < 0.5 ? -1 : 1, d = road * 1.8 + Math.pow(R(), 1.5) * 50, x = PXJ(z) + side * d; fl.push([x, Hb(x, z) - 0.2, z, 0.8 + R() * 2.4, 0.06 + R() * 0.6]); }
  flames(ctx, fl);
  const th = (z, r) => clamp(0.1 + r * 0.8, 0, 0.95);
  scatter(ctx, treeDead(62), land.around(90, 51, { d0: road * 2 + 2, d1: 60, s0: 1.2, s1: 2.2, th: (z, r) => 0.05 + r * 0.5 }), { mode: 'fade' });
  scatter(ctx, treeOak(63), land.around(90, 52, { d0: road * 2 + 2, d1: 70, s0: 1.2, s1: 2.4, th }), { mode: 'grow' });
  scatter(ctx, treePine(64), land.around(60, 53, { d0: road * 2 + 6, d1: 80, s0: 1.4, s1: 2.6, th }), { mode: 'grow' });
  scatter(ctx, flowerPatch(65), land.around(200, 54, { d0: road * 1.3, d1: 20, s0: 1, s1: 1.6, th }), { mode: 'grow' });
  scatter(ctx, grassTuft(66), land.around(300, 55, { d0: road * 1.2, d1: 20, s0: 1, s1: 1.8, th }), { mode: 'grow', side: THREE.DoubleSide, sway: true });
  const smoke = particles(ctx, { count: 70, box: [40, 2, 50], vel: [0.3, 1.4, 0], life: 6, color: new THREE.Color(0.25, 0.23, 0.22), size: 900, normal: true, fromBelow: true });
  ctx.onFrame(() => { smoke.mat.uniforms.uAlpha.value = 0.35 * (1 - smooth(0.15, 0.6, ctx.U.uG.value)); });
  return land;
}
function burnt(ctx) { const land = healed(ctx, {}); return { feet: 'walk', g: (p) => p, retarget: (n) => land.retarget(n) }; }
function ride(ctx) {
  const land = healed(ctx, { ride: true, road: 1.8 });
  // the horse: neck, head, ears and mane in front of you
  const horse = new THREE.Group(), coat = new THREE.MeshStandardMaterial({ color: lin(0.42, 0.25, 0.14), roughness: 0.75 }), dark = new THREE.MeshStandardMaterial({ color: lin(0.12, 0.08, 0.06), roughness: 0.8 });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.3, 1.1, 14), coat); neck.position.set(0, -0.55, 0.65); neck.rotation.x = 0.75; horse.add(neck);
  const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.52, 6, 12), coat); head.position.set(0, -0.12, 1.25); head.rotation.x = 1.25; horse.add(head);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), dark); muzzle.scale.set(1, 0.85, 1.1); muzzle.position.set(0, -0.3, 1.52); horse.add(muzzle);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 6), coat); ear.position.set(s * 0.08, 0.12, 1.0); ear.rotation.x = -0.3; horse.add(ear); }
  const maneG = []; for (let i = 0; i < 12; i++) { const m = new THREE.BoxGeometry(0.05, 0.16, 0.12); m.translate(0, 0, 0); m.rotateX(0.75); m.translate(0, -0.05 - i * 0.07, 0.95 - i * 0.07); maneG.push(m); }
  const mane = new THREE.Mesh(merge(maneG.map((g) => paint(g, (c) => c.copy(lin(0.1, 0.07, 0.05))))), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); horse.add(mane);
  horse.position.set(0, -0.42, -0.25); horse.scale.setScalar(0.8); horse.rotation.y = Math.PI; horse.traverse((o) => { if (o.isMesh) { o.renderOrder = 20; o.frustumCulled = false; } });
  ctx.camera.add(horse); ctx.scene.add(ctx.camera);
  ctx.onFrame((t) => { const k = clamp(ctx.since / 0.45, 0, 1), nod = Math.sin(k * Math.PI); horse.rotation.x = -nod * 0.12 + Math.sin(t * 1.5) * 0.015; horse.position.y = -0.42 - nod * 0.05; });
  // fences along the road
  const posts = [], R = rng(70);
  for (let z = -10; z < land.L() + 80; z += 2.6) for (const s of [-1, 1]) { const x = PXJ(z) + s * 2.6; posts.push([x, Hb(x, z), z, 1, 0, 0]); }
  const post = merge([paint(new THREE.BoxGeometry(0.12, 1.1, 0.12).translate(0, 0.55, 0), (c) => c.copy(lin(0.4, 0.3, 0.2))), paint(new THREE.BoxGeometry(0.06, 0.08, 2.6).translate(0, 0.85, 1.3), (c) => c.copy(lin(0.46, 0.35, 0.24))), paint(new THREE.BoxGeometry(0.06, 0.08, 2.6).translate(0, 0.45, 1.3), (c) => c.copy(lin(0.46, 0.35, 0.24)))]);
  scatter(ctx, post, posts.map((p) => [p[0], p[1], p[2], 1, Math.atan2(PXJ(p[2] + 2.6) - PXJ(p[2]), 2.6), 0]));
  scatter(ctx, house(71), land.around(10, 72, { z0: land.L() * 0.4, d0: 14, d1: 40, s0: 1.1, s1: 1.4 }));
  return { feet: 'none', g: (p) => p, retarget: (n) => land.retarget(n) };
}

/* ======================= the dark forest and the stream ======================= */
function forest(ctx) {
  const SX = 3.2;
  const H = (x, z) => { const d = Math.abs(x - PXJ(z)), ds = Math.abs(x - PXJ(z) - SX); return fbm(x * 0.03, z * 0.03) * 5 * smooth(1.4, 8, d) - 0.9 * (1 - smooth(0.9, 1.5, ds)); };
  const A = atmo({ zen: lin(0.03, 0.04, 0.06), hor: lin(0.1, 0.12, 0.13), glow: lin(0.35, 0.1, 0.02), fogD: 0.034, sun: new THREE.Vector3(0, 0.5, -1), sunCol: lin(0.6, 0.5, 0.5), sunI: 0.5, light: new THREE.Vector3(0.2, 0.8, -0.4), hemiS: lin(0.3, 0.34, 0.45), hemiG: lin(0.5, 0.22, 0.08), hemiI: 1.7, exp: 1.25, stars: 0.4, disc: 0, cloud: 0 });
  const B = atmo({ zen: lin(0.4, 0.58, 0.8), hor: lin(0.72, 0.82, 0.68), fogD: 0.022, sun: new THREE.Vector3(0.3, 0.6, 1), sunCol: lin(1, 0.9, 0.7), sunI: 3, light: new THREE.Vector3(0.35, 0.8, -0.4), hemiS: lin(0.6, 0.72, 0.6), hemiG: lin(0.3, 0.32, 0.2), hemiI: 1.2, exp: 1, stars: 0, disc: 0.5, cloud: 0.2 });
  const land = makeLand(ctx, {
    len: (n) => 50 + n * 0.7, z0: -1, H, A, B,
    glsl: `float H(vec2 p) { float d = abs(p.x - PX(p.y)), ds = abs(p.x - PX(p.y) - ${SX.toFixed(1)}); return fbm(p * 0.03) * 5.0 * smoothstep(1.4, 8.0, d) - 0.9 * (1.0 - smoothstep(0.9, 1.5, ds)); }
      vec3 C(vec3 w, vec3 n, float pw) {
        float d = abs(w.x - PX(w.z));
        vec3 litter = mix(sr(0.14, 0.10, 0.07), sr(0.26, 0.18, 0.11), vn(w.xz * 0.4) * 0.6 + vn(w.xz * 3.0) * 0.4);
        vec3 moss = mix(sr(0.22, 0.38, 0.13), sr(0.40, 0.55, 0.20), fbm(w.xz * 0.1)) * (0.85 + 0.3 * vn(w.xz * 2.5));
        vec2 fi = floor(w.xz * 1.8); float fl = hi(fi); if (fl > 0.95 && pw < 0.2) { float dd = length(fract(w.xz * 1.8) - 0.5); moss = mix(moss, fl > 0.98 ? sr(1.0, 0.95, 0.85) : sr(0.95, 0.7, 0.95), 1.0 - smoothstep(0.07, 0.15, dd)); }
        float th = fbm(w.xz * 0.04) * 0.85; float g = smoothstep(th - 0.07, th + 0.07, uG * 1.05);
        vec3 col = mix(litter, moss, g);
        vec3 dirt = mix(sr(0.32, 0.24, 0.16), sr(0.42, 0.32, 0.22), vn(w.xz * 3.0));
        col = mix(col, dirt, 1.0 - smoothstep(0.8, 1.1 + pw, d));
        return col;
      }`
  });
  water(ctx, { y: -0.45, deep: lin(0.03, 0.1, 0.1), shallow: lin(0.12, 0.3, 0.26), wave: 0.3, scale: 1.0, flow: new THREE.Vector2(0.2, -1.2) });
  const keep = (x, z, d) => Math.abs(x - PXJ(z) - SX) > 2.2;
  const L = land.L();
  scatter(ctx, treePine(81), land.around(260, 61, { d0: 2.8, d1: 45, bias: 1.4, s0: 1.8, s1: 3.6, keep }));
  scatter(ctx, treeOak(82, lin(0.14, 0.28, 0.1), lin(0.3, 0.46, 0.17)), land.around(160, 62, { d0: 3, d1: 40, s0: 1.8, s1: 3.2, keep }));
  scatter(ctx, flowerPatch(83), land.around(180, 63, { d0: 1.2, d1: 12, s0: 1, s1: 1.6, keep, th: (z, r) => 0.25 + r * 0.7 }), { mode: 'grow' });
  scatter(ctx, bush(84, lin(0.14, 0.28, 0.1), lin(0.3, 0.46, 0.17)), land.around(140, 64, { d0: 1.6, d1: 14, keep }));
  const R = rng(85), fl = [];
  for (let i = 0; i < 120; i++) { const z = -10 + R() * (L * 0.7), side = R() < 0.5 ? -1 : 1, d = 4 + R() * 30, x = PXJ(z) + side * d; if (!keep(x, z)) continue; fl.push([x, H(x, z) - 0.2, z, 1.2 + R() * 2.8, 0.05 + R() * 0.45]); }
  flames(ctx, fl);
  const wisps = particles(ctx, { count: 50, box: [30, 3, 40], vel: [0, 0.3, 0], jitter: 1.2, life: 5, color: new THREE.Color(0.18, 0.1, 0.24), size: 500, normal: true, wobble: 1 });
  const ff = particles(ctx, { count: 90, box: [20, 4, 30], vel: [0, 0.1, 0], jitter: 0.5, life: 5, color: new THREE.Color(1.8, 1.7, 0.6), size: 30, twinkle: true });
  const sh = rays(ctx, 7, { w: 2.5, h: 40, color: new THREE.Color(1, 0.92, 0.7), alpha: 0.18 });
  ctx.onFrame((t) => {
    const g = ctx.U.uG.value; wisps.mat.uniforms.uAlpha.value = 0.5 * (1 - smooth(0.1, 0.5, g)); ff.mat.uniforms.uAlpha.value = smooth(0.3, 0.7, g);
    sh.userData.mat.uniforms.uA.value = 0.2 * smooth(0.45, 0.9, g);
    const c = ctx.camera.position; sh.children.forEach((m, i) => { const z = Math.floor(c.z / 12) * 12 + i * 9 + 6, x = PXJ(z) + (i % 2 ? 6 : -5); m.position.set(x, 12, z); m.rotation.set(0, Math.atan2(c.x - x, c.z - z), 0.35); });
  });
  return { feet: 'walk', g: (p) => p, retarget: (n) => land.retarget(n) };
}

export const LAND = { sirat, oasis, savanna, dawn, burnt, ride, forest };
