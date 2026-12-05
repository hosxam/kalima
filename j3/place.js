/* Scenes that change in place: the dark boulder that turns to gold, the volcano that cools into jungle,
   the island over a sea of fire, the chamber that opens into a garden, and the burning field that becomes a pond. */
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { stamps, rings } from './kit.js';
import { THREE, clamp, lerp, smooth, ease, rng, lin, vn, fbm, ridged, atmo, applyAtmo, terrain, water, scatter, flames, particles, rays, arms, glow,
  treeOak, treePine, treePalm, bush, flowerPatch, grassTuft, rock, paint, merge, lump, NOISE, OUT } from './kit.js';

/* ======================= the boulder and the gold inside ======================= */
function gold(ctx) {
  const st = ctx.state, cam = ctx.camera;
  const A = atmo({ zen: lin(0.12, 0.13, 0.25), hor: lin(0.72, 0.46, 0.4), fogD: 0.006, sun: new THREE.Vector3(-0.5, 0.06, 1), sunCol: lin(1, 0.62, 0.42), sunI: 1.6, light: new THREE.Vector3(-0.5, 0.4, -0.7), hemiS: lin(0.42, 0.42, 0.6), hemiG: lin(0.3, 0.24, 0.22), hemiI: 1.1, exp: 1.05, stars: 0.3, disc: 1, cloud: 0.3 });
  const B = atmo({ zen: lin(0.2, 0.25, 0.45), hor: lin(1.0, 0.72, 0.45), fogD: 0.005, sun: new THREE.Vector3(-0.5, 0.05, 1), sunCol: lin(1, 0.75, 0.45), sunI: 2.2, light: new THREE.Vector3(-0.5, 0.45, -0.7), hemiS: lin(0.55, 0.5, 0.6), hemiG: lin(0.45, 0.35, 0.25), hemiI: 1.2, exp: 1.05, stars: 0, disc: 1, cloud: 0.35 });
  terrain(ctx, { w: 1600, d: 1600, sx: 10, sz: 10, z0: -800, followX: false,
    glsl: `float H(vec2 p) { float r = length(p - vec2(0.0, 4.0)); return fbm(p * 0.08) * 0.6 * smoothstep(3.0, 10.0, r) + ridged(p * 0.004) * 160.0 * smoothstep(80.0, 400.0, r) - 0.2; }
      vec3 C(vec3 w, vec3 n, float pw) { vec3 g = mix(sr(0.36, 0.33, 0.3), sr(0.5, 0.45, 0.38), vn(w.xz * 0.5)); vec3 gr = mix(sr(0.32, 0.4, 0.2), sr(0.45, 0.5, 0.26), vn(w.xz * 0.2));
        vec3 c = mix(gr, g, smoothstep(0.2, 0.5, 1.0 - n.y) + vn(w.xz * 0.15) * 0.4); return mix(c, sr(0.95, 0.95, 0.97), smoothstep(80.0, 120.0, w.y)); }` });
  scatter(ctx, rock(150, lin(0.3, 0.28, 0.27), lin(0.45, 0.42, 0.4)), Array.from({ length: 30 }, (_, i) => { const R = rng(i + 151), a = R() * 6.28, r = 5 + R() * 30; return [Math.cos(a) * r, -0.2, 4 + Math.sin(a) * r, 0.2 + R() * 0.8, R() * 6, 0]; }), { flat: true });
  // the boulder: dark stone, its cracks fill with gold as you count
  const geo = new THREE.IcosahedronGeometry(1.7, 5); const gp = geo.attributes.position;
  for (let i = 0; i < gp.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(gp, i), n = v.clone().normalize(), k = 1 + (fbm(n.x * 2 + 5, n.y * 2 + n.z * 1.7) - 0.5) * 0.5 + (vn(n.x * 6, n.z * 6 + n.y * 3) - 0.5) * 0.12; gp.setXYZ(i, v.x * k, v.y * k * 0.85, v.z * k); }
  geo.computeVertexNormals();
  const uHit = { value: 0 };
  const bm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
  bm.onBeforeCompile = (sh) => {
    sh.uniforms.uG = ctx.U.uG; sh.uniforms.uT = ctx.U.uT; sh.uniforms.uHit = uHit;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uG, uT, uHit; varying vec3 vP; ${NOISE}
      vec3 vor3(vec3 p) { vec3 n = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0, id = 0.0;
        for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec3 g = vec3(float(i), float(j), float(k)); vec3 c = n + g;
          vec3 o = vec3(hi(c.xy + c.z * 17.0), hi(c.yz + c.x * 13.0), hi(c.zx + c.y * 7.0)); vec3 r = g + o - f; float d = dot(r, r);
          if (d < d1) { d2 = d1; d1 = d; id = hi(c.xy * 3.1 + c.z * 5.7); } else if (d < d2) d2 = d; }
        return vec3(sqrt(d1), sqrt(d2), id); }
      float crackMask() { vec3 v = vor3(vP * 1.5); float e = v.y - v.x; float w = 0.012 + 0.03 * uG; float on = smoothstep(v.z - 0.05, v.z + 0.05, uG * 1.15); return (1.0 - smoothstep(0.0, w, e)) * on; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n float cm = crackMask(); diffuseColor.rgb = mix(mix(sr(0.16, 0.15, 0.16), sr(0.34, 0.32, 0.31), vn(vP.xz * 3.0 + vP.y) * 0.7 + vn(vP.xy * 9.0) * 0.3), sr(0.9, 0.7, 0.25), cm);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.6, 0.16) * cm * (0.7 + uG * 0.9 + uHit * 1.5) * (0.9 + 0.1 * sin(uT * 3.0));`);
  };
  const boulder = new THREE.Mesh(geo, bm); boulder.position.set(0, 1.25, 4); ctx.scene.add(boulder);
  const inner = new THREE.PointLight(0xffc060, 0, 16, 1.6); inner.position.set(0, 1.8, 2.6); ctx.scene.add(inner);
  // what's inside: a cluster of gold, and the pieces that fly off
  const goldM = new THREE.MeshStandardMaterial({ color: lin(1, 0.78, 0.3), metalness: 1, roughness: 0.25, emissive: lin(0.6, 0.4, 0.1), emissiveIntensity: 0.6, flatShading: true });
  const core = new THREE.Group(); const R = rng(155);
  for (let i = 0; i < 34; i++) { const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 + R() * 0.3, 0), goldM); g.position.set((R() - 0.5) * 1.8, (R() - 0.4) * 1.4, (R() - 0.5) * 1.4); g.rotation.set(R() * 3, R() * 3, R() * 3); g.scale.set(1, 1.4 + R(), 1); core.add(g); }
  core.position.copy(boulder.position); core.visible = false; ctx.scene.add(core);
  const shardG = rock(156, lin(0.08, 0.08, 0.09), lin(0.18, 0.17, 0.17), 0.6);
  const shards = new THREE.InstancedMesh(shardG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), 26); shards.visible = false; shards.frustumCulled = false; ctx.scene.add(shards);
  const sv = Array.from({ length: 26 }, () => { const d = new THREE.Vector3(R() - 0.5, R() * 0.9, R() - 0.8).normalize(); return { d, s: 0.25 + R() * 0.45, sp: 4 + R() * 6, r: R() * 6 }; });
  const sparks = particles(ctx, { count: 160, box: [0.1, 0.1, 0.1], respawn: false, gravity: 9, color: new THREE.Color(3, 2, 0.6), size: 40, origin: () => [0, -50, 0] });
  const motes = particles(ctx, { count: 80, box: [6, 4, 6], vel: [0, 0.4, 0], life: 4, color: new THREE.Color(2, 1.5, 0.5), size: 30, twinkle: true, origin: () => [0, 1.6, 4] });
  const shafts = rays(ctx, 6, { w: 1.2, h: 14, color: new THREE.Color(1, 0.8, 0.4), alpha: 0.0 });
  shafts.children.forEach((m, i) => { m.position.set(0, 1.6, 4); m.rotation.set(0, i * 0.52, (i % 2 ? 1 : -1) * (0.2 + i * 0.12)); m.geometry.translate(0, 7, 0); });
  // a sledgehammer in your hands: a long hickory handle and a heavy iron head, its faces toward the rock
  const A2 = arms(ctx, { sleeve: lin(0.32, 0.26, 0.2) });
  const pick = new THREE.Group(); const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.027, 1.05, 10), new THREE.MeshStandardMaterial({ color: lin(0.62, 0.45, 0.28), roughness: 0.7 })); pick.add(handle);
  const steel = new THREE.MeshStandardMaterial({ color: lin(0.28, 0.29, 0.31), metalness: 0.8, roughness: 0.42 });
  const face = new THREE.MeshStandardMaterial({ color: lin(0.75, 0.76, 0.78), metalness: 0.9, roughness: 0.25 });
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.12, 0.3, 2, 0.015), steel); head.position.y = 0.5; pick.add(head);
  for (const sd of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.025, 16), face); f.rotation.x = Math.PI / 2; f.position.set(0, 0.5, sd * 0.155); pick.add(f); }
  const wedge = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.06, 10), steel); wedge.position.y = 0.42; pick.add(wedge);
  pick.traverse((o) => { if (o.isMesh) { o.renderOrder = 21; o.frustumCulled = false; } }); cam.add(pick);
  let endT = -1, hitDone = true;
  const sL = new THREE.Vector3(-0.2, -0.3, 0.03), sR = new THREE.Vector3(0.2, -0.3, 0.03), ax = new THREE.Vector3(), fwdP = new THREE.Vector3(0, 0, -1);
  ctx.onFrame((t, dt) => {
    const k = clamp(ctx.since / 0.55, 0, 1);
    // swing: wind up, strike at k = 0.45, recover
    const sw = k < 0.3 ? -ease(k / 0.3) * 1.1 : k < 0.45 ? lerp(-1.1, 0.75, ease((k - 0.3) / 0.15)) : lerp(0.75, 0, ease((k - 0.45) / 0.55));
    if (k >= 0.45 && !hitDone && st.count < st.target) { hitDone = true; uHit.value = 1; const pt = new THREE.Vector3(0.15, 1.5, 2.1); sparks.burst(pt.x, pt.y, pt.z, 28, 4, 3); }
    if (k < 0.45) hitDone = false;
    uHit.value = Math.max(0, uHit.value - dt * 3);
    pick.position.set(0.05, -0.2 + Math.sin(-sw) * 0.06, -0.78 - Math.max(0, sw) * 0.08); pick.rotation.set(-0.78 - sw * 0.75, 0.12, -0.22);
    // both hands on the handle, right above left, thumbs toward the head
    ax.set(0, 1, 0).applyEuler(pick.rotation);
    const hand = new THREE.Vector3(0, -0.2, 0).applyEuler(pick.rotation).add(pick.position), hand2 = new THREE.Vector3(0, -0.4, 0).applyEuler(pick.rotation).add(pick.position);
    A2.shaft(A2.R, sR, hand, ax, fwdP, 1, new THREE.Vector3(0.8, -1, 0.2)); A2.shaft(A2.L, sL, hand2, ax, fwdP, 1, new THREE.Vector3(-0.8, -1, 0.2));
    const shake = uHit.value * 0.02;
    cam.position.set((Math.random() - 0.5) * shake, 1.95 + (Math.random() - 0.5) * shake, -4.6); cam.rotation.set(-0.14, Math.PI, 0);
    inner.intensity = ctx.U.uG.value * 4 + uHit.value * 6;
    applyAtmo(ctx, A, B, ctx.U.uG.value);
    // the last strike opens it
    if (st.count >= st.target) { if (endT < 0) { endT = t; sparks.burst(0, 1.6, 3.2, 80, 7, 4); } } else { endT = -1; }
    const e = endT < 0 ? 0 : clamp((t - endT) / 1.6, 0, 1);
    boulder.visible = e <= 0; core.visible = e > 0; shards.visible = e > 0 && e < 1;
    if (e > 0) {
      const o = new THREE.Object3D(); const tt = (t - endT);
      sv.forEach((s, i) => { o.position.copy(boulder.position).addScaledVector(s.d, 1.4 + tt * s.sp); o.position.y -= 4.9 * tt * tt; o.rotation.set(s.r + tt * 3, s.r, 0); o.scale.setScalar(s.s * (1 - e * 0.3)); o.updateMatrix(); shards.setMatrixAt(i, o.matrix); });
      shards.instanceMatrix.needsUpdate = true; core.scale.setScalar(ease(clamp(e * 1.4, 0, 1))); core.rotation.y = t * 0.3;
      inner.intensity = 10;
    }
    shafts.userData.mat.uniforms.uA.value = 0.22 * e; motes.on = e > 0;
    pick.visible = A2.group.visible = e < 0.5;
  });
  return { g: (p) => p };
}

/* ======================= the volcano that cools into jungle ======================= */
function volcano(ctx) {
  const VC = new THREE.Vector2(0, 0);
  const Hv = (x, z) => { const r = Math.hypot(x, z), cone = 78 * Math.pow(1 - smooth(6, 170, r), 1.4), crater = -16 * (1 - smooth(4, 15, r)); return cone + crater + ridged(x * 0.03, z * 0.03) * 6 * smooth(10, 60, r) + fbm(x * 0.01, z * 0.01) * 10 - 2; };
  const GL = `float Hv(vec2 p) { float r = length(p); float cone = 78.0 * pow(1.0 - smoothstep(6.0, 170.0, r), 1.4); float crater = -16.0 * (1.0 - smoothstep(4.0, 15.0, r)); return cone + crater + ridged(p * 0.03) * 6.0 * smoothstep(10.0, 60.0, r) + fbm(p * 0.01) * 10.0 - 2.0; }`;
  const A = atmo({ zen: lin(0.1, 0.06, 0.07), hor: lin(0.42, 0.18, 0.12), glow: lin(0.3, 0.08, 0.02), fogD: 0.0035, sun: new THREE.Vector3(0.4, 0.2, -1), sunCol: lin(1, 0.5, 0.3), sunI: 1, light: new THREE.Vector3(0.4, 0.6, 0.6), hemiS: lin(0.4, 0.28, 0.28), hemiG: lin(0.6, 0.25, 0.12), hemiI: 1.1, exp: 1, disc: 0.3, cloud: 0.2 });
  const B = atmo({ zen: lin(0.22, 0.48, 0.85), hor: lin(0.86, 0.92, 0.94), fogD: 0.0022, sun: new THREE.Vector3(0.45, 0.45, -1), sunCol: lin(1, 0.94, 0.82), sunI: 3.2, light: new THREE.Vector3(0.5, 0.7, 0.4), hemiS: lin(0.62, 0.76, 1), hemiG: lin(0.35, 0.42, 0.28), hemiI: 1.3, exp: 1, disc: 1, cloud: 0.45 });
  // every remembrance brings a shower onto the mountain: where it lands on a river of lava, the lava hisses, steams and goes dark
  const cool = stamps(ctx, { size: 420, res: 512, grow: 12, maxR: 14 });
  terrain(ctx, { w: 1400, d: 1400, sx: 5, sz: 5, z0: -700, followX: false, eps: 1.5, uniforms: { uStamp: { value: cool.tex, type: 'sampler2D' } },
    glsl: `${GL} ${cool.glsl()} float H(vec2 p) { return Hv(p); }
      float chan(vec2 p) { float a = atan(p.y, p.x); float r = length(p); float c = abs(sin(a * 5.0 + fbm(p * 0.03) * 3.0 + r * 0.02)); return (1.0 - smoothstep(0.0, 0.12, c)) * smoothstep(12.0, 18.0, r) * (1.0 - smoothstep(110.0, 150.0, r)); }
      vec3 C(vec3 w, vec3 n, float pw) {
        float r = length(w.xz);
        vec3 ash = mix(sr(0.12, 0.1, 0.1), sr(0.26, 0.22, 0.2), vn(w.xz * 0.2) * 0.6 + vn(w.xz * 1.3) * 0.4);
        vec3 jungle = mix(sr(0.14, 0.32, 0.1), sr(0.32, 0.5, 0.16), fbm(w.xz * 0.05)) * (0.8 + 0.4 * vn(w.xz * 0.8));
        float grow = smoothstep(w.y - 10.0, w.y + 10.0, uG * 95.0 - 8.0);
        vec3 col = mix(ash, jungle, grow);
        float ch = chan(w.xz); float sc = stampAt(w.xz); col = mix(col, sr(0.08, 0.07, 0.07), ch * sc * (1.0 - grow));
        vec3 wet = sr(0.2, 0.45, 0.6);
        col = mix(col, mix(sr(0.1, 0.05, 0.04), wet, smoothstep(0.35, 0.65, uG)), ch);
        col = mix(col, sr(0.9, 0.86, 0.7), (1.0 - smoothstep(-1.5, 1.5, w.y)) * (1.0 - grow * 0.5));
        return col;
      }
      vec3 E(vec3 w, vec3 n) { float ch = chan(w.xz) * (1.0 - stampAt(w.xz)); float hot = 1.0 - smoothstep(0.3, 0.6, uG); float r = length(w.xz); float crater = (1.0 - smoothstep(6.0, 14.0, r)) * step(w.y, 70.0);
        return vec3(1.0, 0.32, 0.05) * (ch * 2.4 + crater * 3.0) * hot * (0.85 + 0.15 * sin(uT * 2.0 + r * 0.2)) + vec3(0.1, 0.35, 0.5) * ch * smoothstep(0.5, 0.8, uG) * 0.35; }`, E: true });
  water(ctx, { y: -0.6, size: 3000, follow: false, deep: lin(0.03, 0.2, 0.3), shallow: lin(0.1, 0.45, 0.5), wave: 0.35, scale: 0.08 }).position.set(0, -0.6, 0);
  const R = rng(161), trees = [], palms = [];
  for (let i = 0; i < 420; i++) { const a = R() * 6.28, r = 30 + Math.pow(R(), 0.7) * 260, x = Math.cos(a) * r, z = Math.sin(a) * r, h = Hv(x, z); if (h < 0.5) continue; const th = clamp((h + 8) / 95, 0, 0.97); (i % 3 ? trees : palms).push([x, h - 0.3, z, 2.5 + R() * 2.5, R() * 6, th]); }
  scatter(ctx, treeOak(162, lin(0.12, 0.3, 0.1), lin(0.3, 0.5, 0.16)), trees, { mode: 'grow' });
  scatter(ctx, treePalm(163), palms, { mode: 'grow', sway: true });
  const lavaSpray = particles(ctx, { count: 220, box: [6, 2, 6], vel: [0, 22, 0], jitter: 9, gravity: 14, life: 3, color: new THREE.Color(3, 1.1, 0.25), size: 260, origin: () => [0, 68, 0] });
  const smoke = particles(ctx, { count: 80, box: [10, 4, 10], vel: [1.5, 9, 0], jitter: 2, life: 9, color: new THREE.Color(0.18, 0.16, 0.16), size: 9000, normal: true, origin: () => [0, 72, 0] });
  const mist = particles(ctx, { count: 80, box: [12, 4, 12], vel: [0.5, 4, 0], jitter: 1.5, life: 8, color: new THREE.Color(0.9, 0.95, 1), size: 6000, normal: true, origin: () => [0, 66, 0] });
  const cam = ctx.camera;
  const rain = particles(ctx, { count: 500, box: [1, 1, 1], respawn: false, gravity: 30, color: new THREE.Color(0.8, 0.88, 1.0), size: 700, maxSize: 3, normal: true, origin: () => [0, -999, 0] });
  const steam = particles(ctx, { count: 200, box: [1, 1, 1], respawn: false, gravity: -2, color: new THREE.Color(2.2, 2.2, 2.25), size: 16000, maxSize: 90, normal: true, origin: () => [0, -999, 0] });
  // a point on a lava river on the slope facing you
  const onRiver = (ang) => { const r = 32 + Math.random() * 60; let a = ang; for (let i = 0; i < 5; i++) { const x = Math.cos(a) * r, z = Math.sin(a) * r, ph = a * 5 + fbm(x * 0.03, z * 0.03) * 3 + r * 0.02; a += (Math.round(ph / Math.PI) * Math.PI - ph) / 5; } const x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, Hv(x, z), z]; };
  let lastN = ctx.state.steps; const hits = [];
  ctx.onFrame((t) => {
    const g = ctx.U.uG.value, a = -0.6 + t * 0.03 + ctx.p * 0.8, k = clamp(ctx.since / 0.6, 0, 1);
    if (ctx.state.steps !== lastN) {
      lastN = ctx.state.steps;
      if (ctx.state.dir > 0) {
        const [x, y, z] = onRiver(Math.atan2(cam.position.z, cam.position.x) + (Math.random() - 0.5) * 0.9);
        for (let i = 0; i < 12; i++) rain.burst(x + (Math.random() - 0.5) * 18, y + 55, z + (Math.random() - 0.5) * 18, 20, 1.5, -4, 1.75);
        hits.push([x, y, z, t + 1.7]);
      }
    }
    for (let i = hits.length - 1; i >= 0; i--) if (t >= hits[i][3]) { const [x, y, z] = hits[i]; hits.splice(i, 1); cool.add(x, z, 10 + Math.random() * 6); steam.burst(x, y + 1, z, 30, 3, 5, 4); }
    steam.mat.uniforms.uAlpha.value = 0.5;
    cam.position.set(Math.sin(a) * 250, 46 + Math.sin(k * Math.PI) * 0.6, -Math.cos(a) * 250); cam.lookAt(0, 34, 0);
    lavaSpray.on = g < 0.55; lavaSpray.mat.uniforms.uAlpha.value = 1 - smooth(0.3, 0.55, g);
    smoke.mat.uniforms.uAlpha.value = 0.55 * (1 - smooth(0.3, 0.7, g)); mist.mat.uniforms.uAlpha.value = 0.3 * smooth(0.55, 0.9, g);
    applyAtmo(ctx, A, B, smooth(0.15, 0.85, g));
  });
  return { g: (p) => p };
}

/* ======================= the island above the sea of fire ======================= */
function islandGroup(ctx, R) {
  const g = new THREE.Group(), RAD = 12;
  const rk = new THREE.ConeGeometry(RAD, 26, 32, 12, true).toNonIndexed(); rk.rotateX(Math.PI); rk.translate(0, -13, 0);
  const rp = rk.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), n = 1 + Math.sin(x * 0.9 + y * 0.5) * 0.08 + Math.sin(z * 1.3 - y * 0.8) * 0.07; rp.setXYZ(i, x * n, y > -0.01 ? 0 : y, z * n); }
  rk.computeVertexNormals(); paint(rk, (c, x, y) => c.copy(lin(0.62, 0.48, 0.36)).lerp(lin(0.32, 0.25, 0.22), clamp(-y / 22, 0, 1)));
  g.add(new THREE.Mesh(rk, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })));
  const top = new THREE.CircleGeometry(RAD * 1.02, 56); top.rotateX(-Math.PI / 2); const tp = top.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i), r = Math.hypot(x, z) / RAD; tp.setY(i, Math.sin(x * 0.4) * Math.cos(z * 0.35) * 0.3 + (1 - r) * 1.2 - Math.pow(r, 6) * 0.4); }
  top.computeVertexNormals(); paint(top, (c, x, y, z) => c.copy(lin(0.3, 0.52, 0.18)).lerp(lin(0.48, 0.66, 0.24), 0.5 + 0.5 * Math.sin(x * 0.9 + z * 0.7)));
  g.add(new THREE.Mesh(top, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })));
  const geos = [treeOak(171), treeOak(172), treePine(173), treeOak(174, lin(0.84, 0.55, 0.65), lin(0.98, 0.8, 0.86))], tm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  for (let k = 0; k < 30; k++) { const a = R() * 6.28, r = 2 + R() * 9, x = Math.cos(a) * r, z = Math.sin(a) * r, t = new THREE.Mesh(geos[k % 4], tm); t.position.set(x, (1 - r / RAD) * 1.2, z); t.scale.setScalar(1.2 + R() * 0.8); t.rotation.y = R() * 6; g.add(t); }
  const wfM = new THREE.ShaderMaterial({ uniforms: ctx.U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uT; varying vec2 vUv; float h(float x) { return fract(sin(x * 91.7) * 4375.5); }
      void main() { float col = floor(vUv.x * 14.0); float s = fract(vUv.y * 3.0 + uT * (0.9 + h(col) * 0.5) + h(col + 3.0));
        float a = (0.55 + 0.45 * smoothstep(0.6, 1.0, s)) * smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * smoothstep(0.0, 0.5, vUv.y);
        gl_FragColor = vec4(vec3(0.85, 0.94, 1.0) * (0.9 + 0.3 * s), a * 0.9); }` });
  const wf = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 30), wfM); wf.position.set(RAD * 0.7, -14, RAD * 0.45); wf.rotation.y = 1.0; g.add(wf);
  return g;
}
function skyisle(ctx) {
  const A = atmo({ zen: lin(0.07, 0.04, 0.05), hor: lin(0.4, 0.14, 0.07), glow: lin(0.5, 0.12, 0.02), fogD: 0.0045, sun: new THREE.Vector3(0.6, 0.1, 0.8), sunCol: lin(1, 0.45, 0.25), sunI: 1.1, light: new THREE.Vector3(0.5, 0.5, 0.6), hemiS: lin(0.35, 0.22, 0.22), hemiG: lin(0.9, 0.35, 0.12), hemiI: 1.3, exp: 1, disc: 0.4, cloud: 0.2 });
  const B = atmo({ zen: lin(0.24, 0.4, 0.74), hor: lin(1.0, 0.78, 0.55), fogD: 0.0028, sun: new THREE.Vector3(0.6, 0.08, 0.8), sunCol: lin(1, 0.76, 0.48), sunI: 3, light: new THREE.Vector3(0.6, 0.45, 0.6), hemiS: lin(0.6, 0.66, 0.85), hemiG: lin(0.4, 0.42, 0.45), hemiI: 1.25, exp: 1, disc: 1, cloud: 0.45 });
  const isl = islandGroup(ctx, rng(170)); isl.position.set(0, 22, 0); ctx.scene.add(isl);
  // every remembrance sends a wave of cool water out across the fire: a ring, a hiss of steam, and a patch of sea that stays calm
  const cool = stamps(ctx, { size: 700, res: 512, grow: 7, maxR: 13 }), wave = rings(ctx, new THREE.Color(0.8, 0.95, 1.1), 8);
  water(ctx, { y: 0, size: 3000, follow: false, deep: lin(0.03, 0.15, 0.22), shallow: lin(0.12, 0.38, 0.45), wave: 0.4, scale: 0.08,
    uniforms: { uStamp: { value: cool.tex, type: 'sampler2D' } }, glsl: cool.glsl(),
    post: `{ vec2 uv = vW.xz * 0.12; vec3 v2 = vor(uv); float e = v2.y - v2.x; float crack = 1.0 - smoothstep(0.0, 0.05 + dist * 0.0006, e);
      vec3 lava = mix(vec3(0.02, 0.01, 0.01), mix(vec3(1.4, 0.3, 0.04), vec3(2.0, 0.9, 0.2), 0.5 + 0.5 * sin(uT + v2.z * 6.0)), crack) + vec3(0.25, 0.05, 0.0);
      float th = fbm(vW.xz * 0.004) * 0.9; float sc = stampAt(vW.xz); float m = max(smoothstep(th - 0.06, th + 0.06, uG * 1.05), sc);
      lava = mix(lava, vec3(0.25, 0.22, 0.2), smoothstep(0.0, 0.25, sc) * (1.0 - m)); col = mix(lava, col, m); }` }).position.set(0, 0, 0);
  const R = rng(175), fl = [];
  for (let i = 0; i < 220; i++) { const a = R() * 6.28, r = 20 + Math.pow(R(), 0.8) * 280; fl.push([Math.cos(a) * r, -0.5, Math.sin(a) * r, 3 + R() * 6, fbm(Math.cos(a) * r * 0.004, Math.sin(a) * r * 0.004) * 0.9 - 0.03]); }
  flames(ctx, fl);
  const cam = ctx.camera;
  const embers = particles(ctx, { count: 160, box: [80, 4, 80], vel: [0, 4, 0], life: 6, color: new THREE.Color(3, 1.1, 0.25), size: 200, fromBelow: true, origin: () => [0, 2, 0] });
  const gulls = particles(ctx, { count: 14, box: [60, 10, 60], vel: [3, 0, 1], jitter: 2, life: 12, color: new THREE.Color(0.95, 0.95, 0.95), size: 90, normal: true, origin: () => [0, 30, 0] });
  const steam = particles(ctx, { count: 160, box: [1, 1, 1], respawn: false, gravity: -1.5, color: new THREE.Color(0.95, 0.95, 0.95), size: 2600, maxSize: 110, normal: true, origin: () => [0, -999, 0] });
  const drops = particles(ctx, { count: 120, box: [1, 1, 1], respawn: false, gravity: 18, color: new THREE.Color(0.85, 0.95, 1.1), size: 160, maxSize: 7, normal: true, origin: () => [0, -999, 0] });
  let lastN = ctx.state.steps; const hits = [];
  ctx.onFrame((t) => {
    const g = ctx.U.uG.value, a = t * 0.05 + ctx.p * 1.2, k = clamp(ctx.since / 0.6, 0, 1);
    if (ctx.state.steps !== lastN) {
      lastN = ctx.state.steps;
      if (ctx.state.dir > 0) { // a spot of fire between you and the island, a little to the side
        const cx = cam.position.x, cz = cam.position.z, L = Math.hypot(cx, cz), dx = -cx / L, dz = -cz / L, f = 16 + Math.random() * 16, sd = (Math.random() - 0.5) * 22;
        const x = cx + dx * f - dz * sd, z = cz + dz * f + dx * sd;
        drops.burst(x, 24, z, 50, 0.7, -2, 1.55); hits.push([x, z, t + 1.5]);
      }
    }
    for (let i = hits.length - 1; i >= 0; i--) if (t >= hits[i][2]) { const [x, z] = hits[i]; hits.splice(i, 1); cool.add(x, z, 9 + Math.random() * 5); wave.add(x, 0.15, z, 9, 1.8, 1.2); steam.burst(x, 0.5, z, 26, 2.5, 3, 3.2); }
    steam.mat.uniforms.uAlpha.value = 0.45;
    cam.position.set(Math.sin(a) * 46, 30 + Math.sin(t * 0.3) * 1.5, -Math.cos(a) * 46); cam.lookAt(0, 20 - Math.sin(k * Math.PI) * 0.4, 0);
    isl.position.y = 22 + Math.sin(t * 0.5) * 0.4;
    embers.mat.uniforms.uAlpha.value = 1 - smooth(0.3, 0.75, g); gulls.mat.uniforms.uAlpha.value = smooth(0.6, 0.9, g);
    applyAtmo(ctx, A, B, smooth(0.1, 0.9, g));
  });
  return { g: (p) => p };
}

/* ======================= the chamber that opens into a garden ======================= */
function chamber(ctx) {
  const A = atmo({ zen: lin(0.28, 0.5, 0.86), hor: lin(0.9, 0.92, 0.9), fogD: 0.003, sun: new THREE.Vector3(0.3, 0.5, 1), sunCol: lin(1, 0.92, 0.75), sunI: 3, light: new THREE.Vector3(0.25, 0.55, -0.8), hemiS: lin(0.62, 0.74, 0.98), hemiG: lin(0.4, 0.4, 0.3), hemiI: 1.2, exp: 1, cloud: 0.45 });
  const uOpen = { value: 0 };
  const earth = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: THREE.BackSide });
  earth.onBeforeCompile = (sh) => {
    sh.uniforms.uOpen = uOpen; sh.uniforms.uG = ctx.U.uG;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uOpen, uG; varying vec3 vW; ${NOISE}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        // the far wall opens as an arch that keeps widening
        if (vW.z > 3.9) { vec2 q = vec2(vW.x, vW.y - 0.0); float w = uOpen * 2.6, h = uOpen * 3.2; float arch = q.y < h - w ? abs(q.x) - w : length(vec2(q.x, q.y - (h - w))) - w; if (arch < 0.0 && q.y > -0.05) discard; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 c = mix(sr(0.28, 0.2, 0.14), sr(0.42, 0.31, 0.21), vn(vec2(vW.x + vW.z, vW.y) * 2.0) * 0.6 + vn(vec2(vW.x - vW.z, vW.y * 6.0)) * 0.4);
        vec2 pq = vec2(vW.x + vW.z, vW.y) * 7.0; float pebble = step(0.9, hi(floor(pq))) * (1.0 - smoothstep(0.18, 0.32, length(fract(pq) - 0.5))); c = mix(c, sr(0.52, 0.48, 0.42), pebble * 0.7);
        float root = 1.0 - smoothstep(0.0, 0.03, abs(sin(vW.x * 2.0 + vW.z * 1.3 + vn(vec2(vW.x + vW.z, vW.y) * 1.5) * 5.0) * 0.5 - vW.y * 0.1 + 0.1) - 0.0);
        c = mix(c, sr(0.18, 0.12, 0.08), root * 0.0);
        float moss = smoothstep(0.4, 0.9, uG) * smoothstep(0.5, 0.8, vn(vec2(vW.x + vW.z, vW.y) * 1.3)); c = mix(c, sr(0.3, 0.46, 0.18), moss * 0.6);
        diffuseColor.rgb = c;`);
  };
  const room = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 8, 24, 16, 40), earth); room.position.set(0, 1.45, 0); ctx.scene.add(room);
  // outside: a garden in sunlight
  terrain(ctx, { w: 700, d: 700, sx: 4, sz: 4, z0: -340, followX: false,
    glsl: `float H(vec2 p) { float inside = (1.0 - smoothstep(2.2, 2.6, abs(p.x))) * (1.0 - smoothstep(3.9, 4.3, p.y)) * (1.0 - smoothstep(3.9, 4.3, -p.y)); return mix(fbm(p * 0.02) * 10.0 * smoothstep(10.0, 80.0, length(p)) - 0.04, -0.06, inside); }
      vec3 C(vec3 w, vec3 n, float pw) { vec3 g = mix(sr(0.32, 0.52, 0.18), sr(0.52, 0.66, 0.26), fbm(w.xz * 0.06)) * (0.85 + 0.3 * vn(w.xz * 2.0));
        vec2 fi = floor(w.xz * 1.6); float fl = hi(fi); if (fl > 0.95 && pw < 0.2) { float d = length(fract(w.xz * 1.6) - 0.5); g = mix(g, fl > 0.98 ? sr(1.0, 0.86, 0.3) : sr(0.95, 0.7, 0.95), 1.0 - smoothstep(0.07, 0.15, d)); }
        float inside = (1.0 - smoothstep(2.0, 2.1, abs(w.x))) * (1.0 - smoothstep(3.8, 3.9, w.z)) * (1.0 - smoothstep(3.8, 3.9, -w.z));
        float th = vn(w.xz * 2.0) * 0.8 + 0.1; vec3 soil = mix(sr(0.26, 0.18, 0.12), sr(0.36, 0.26, 0.18), vn(w.xz * 4.0));
        return mix(g, mix(soil, g, smoothstep(th - 0.05, th + 0.05, uG)), inside); }` });
  const R = rng(181), trees = [];
  for (let i = 0; i < 60; i++) { const a = (R() - 0.5) * 2.4, r = 14 + R() * 90; trees.push([Math.sin(a) * r, 0, 6 + Math.cos(a) * r, 1.4 + R(), R() * 6, 0]); }
  scatter(ctx, treeOak(182), trees.slice(0, 30)); scatter(ctx, treeOak(183, lin(0.84, 0.55, 0.65), lin(0.98, 0.8, 0.86)), trees.slice(30, 45)); scatter(ctx, treePine(184), trees.slice(45));
  scatter(ctx, flowerPatch(185), Array.from({ length: 70 }, () => [(R() - 0.5) * 3.6, -0.05, (R() - 0.5) * 7.4, 0.8 + R() * 0.5, R() * 6, 0.15 + R() * 0.8]), { mode: 'grow' });
  scatter(ctx, grassTuft(186), Array.from({ length: 140 }, () => [(R() - 0.5) * 3.8, -0.05, (R() - 0.5) * 7.6, 0.8 + R() * 0.6, R() * 6, 0.1 + R() * 0.8]), { mode: 'grow', side: THREE.DoubleSide });
  scatter(ctx, flowerPatch(187), Array.from({ length: 160 }, () => [(R() - 0.5) * 40, 0, 5 + R() * 40, 1 + R() * 0.6, R() * 6, 0]));
  const lamp = new THREE.PointLight(0xffb060, 9, 14, 1.2); lamp.position.set(0.6, 2.3, -1.0); ctx.scene.add(lamp);
  const lampGlow = glow(ctx, [255, 190, 110], 0.6); lampGlow.position.copy(lamp.position);
  const sun = new THREE.SpotLight(0xfff0d0, 0, 30, 0.6, 0.6, 1); sun.position.set(0, 4, 14); sun.target.position.set(0, 0, -2); ctx.scene.add(sun, sun.target);
  const shafts = rays(ctx, 5, { w: 1.2, h: 9, color: new THREE.Color(1, 0.95, 0.8), alpha: 0 });
  shafts.children.forEach((m, i) => { m.position.set((i - 2) * 0.55, 1.2, 1.5); m.rotation.set(Math.PI / 2 - 0.35, 0, 0); });
  const motes = particles(ctx, { count: 90, box: [3.6, 2.6, 7], vel: [0, 0.06, 0], jitter: 0.1, life: 7, color: new THREE.Color(1.4, 1.3, 1.0), size: 12, twinkle: true, origin: () => [0, 1.4, 0] });
  const cam = ctx.camera;
  ctx.onFrame((t) => {
    const g = ctx.U.uG.value; uOpen.value = smooth(0.0, 1.0, g) * 1.05;
    const s = 1 + g * 0.35; room.scale.set(s, 1 + g * 0.15, 1); room.position.y = 1.45 * (1 + g * 0.15);
    const k = clamp(ctx.since / 0.6, 0, 1);
    cam.position.set(0, 1.45, -3.4 + ctx.p * 1.5 + Math.sin(k * Math.PI) * 0.03); cam.rotation.set(0.02, Math.PI, 0);
    sun.intensity = g * 60; lamp.intensity = 9 * (1 - g * 0.7);
    shafts.userData.mat.uniforms.uA.value = 0.16 * smooth(0.2, 0.7, g);
    applyAtmo(ctx, A, A, 0); ctx.renderer.toneMappingExposure = lerp(1.6, 1.0, smooth(0.0, 0.5, g)); ctx.hemi.intensity = lerp(0.6, 1.2, smooth(0.0, 0.6, g)); ctx.sunL.intensity = lerp(0.2, 3, smooth(0.1, 0.6, g));
  });
  return { g: (p) => p };
}

/* ======================= the burning field that becomes a pond ======================= */
function pond(ctx) {
  const Hp = (x, z) => { const r = Math.hypot(x, (z - 14) * 1.2); return -2.4 * (1 - smooth(4, 14, r)) + fbm(x * 0.03, z * 0.03) * 6 * smooth(20, 70, r) + vn(x * 0.4, z * 0.4) * 0.15; };
  const A = atmo({ zen: lin(0.14, 0.08, 0.08), hor: lin(0.55, 0.24, 0.12), glow: lin(0.35, 0.1, 0.02), fogD: 0.009, sun: new THREE.Vector3(0.3, 0.2, 1), sunCol: lin(1, 0.5, 0.3), sunI: 1.2, light: new THREE.Vector3(0.3, 0.6, -0.6), hemiS: lin(0.45, 0.3, 0.28), hemiG: lin(0.7, 0.3, 0.15), hemiI: 1.1, exp: 1, disc: 0.3, cloud: 0.1 });
  const B = atmo({ zen: lin(0.26, 0.5, 0.82), hor: lin(0.86, 0.92, 0.9), fogD: 0.0045, sun: new THREE.Vector3(0.35, 0.4, 1), sunCol: lin(1, 0.94, 0.8), sunI: 3.1, light: new THREE.Vector3(0.35, 0.65, -0.6), hemiS: lin(0.6, 0.76, 0.98), hemiG: lin(0.38, 0.42, 0.3), hemiI: 1.3, exp: 1, disc: 1, cloud: 0.4 });
  terrain(ctx, { w: 600, d: 600, sx: 2, sz: 2, z0: -260, followX: false,
    glsl: `float H(vec2 p) { float r = length(vec2(p.x, (p.y - 14.0) * 1.2)); return -2.4 * (1.0 - smoothstep(4.0, 14.0, r)) + fbm(p * 0.03) * 6.0 * smoothstep(20.0, 70.0, r) + vn(p * 0.4) * 0.15; }
      vec3 C(vec3 w, vec3 n, float pw) {
        vec3 burnt = mix(sr(0.12, 0.1, 0.09), sr(0.3, 0.24, 0.2), vn(w.xz * 0.2) * 0.6 + vn(w.xz * 1.8) * 0.4);
        vec3 gr = mix(sr(0.30, 0.52, 0.18), sr(0.52, 0.66, 0.26), fbm(w.xz * 0.06)) * (0.85 + 0.3 * vn(w.xz * 2.0));
        vec2 fi = floor(w.xz * 1.6); float fl = hi(fi); if (fl > 0.955 && pw < 0.2) { float d = length(fract(w.xz * 1.6) - 0.5); gr = mix(gr, fl > 0.985 ? sr(1.0, 0.85, 0.3) : sr(1.0, 0.97, 0.94), 1.0 - smoothstep(0.08, 0.16, d)); }
        float r = length(vec2(w.x, (w.z - 14.0) * 1.2)); float th = r * 0.012 + fbm(w.xz * 0.05) * 0.4; float g = smoothstep(th - 0.06, th + 0.06, uG * 1.05);
        vec3 c = mix(burnt, gr, g); vec3 mud = mix(sr(0.36, 0.3, 0.22), sr(0.6, 0.55, 0.42), g);
        return mix(c, mud, 1.0 - smoothstep(-1.2, -0.4, w.y));
      }`, });
  const wat = water(ctx, { y: -2.4, size: 60, follow: false, deep: lin(0.04, 0.25, 0.3), shallow: lin(0.2, 0.55, 0.55), wave: 0.25, scale: 0.6 });
  wat.position.set(0, -2.4, 14);
  const R = rng(191), fl = [], palms = [], reeds = [];
  for (let i = 0; i < 220; i++) { const x = (R() - 0.5) * 120, z = -10 + R() * 110, r = Math.hypot(x, (z - 14) * 1.2); fl.push([x, Hp(x, z) - 0.2, z, 1.2 + R() * 3, r * 0.012 + R() * 0.3]); }
  flames(ctx, fl);
  for (let i = 0; i < 40; i++) { const a = R() * 6.28, r = 12 + R() * 30, x = Math.cos(a) * r, z = 14 + Math.sin(a) * r / 1.2; palms.push([x, Hp(x, z) - 0.2, z, 1 + R() * 0.6, R() * 6, clamp(0.3 + r * 0.008 + R() * 0.2, 0, 0.97)]); }
  scatter(ctx, treePalm(192), palms, { mode: 'grow', sway: true });
  for (let i = 0; i < 120; i++) { const a = R() * 6.28, r = 10 + R() * 4, x = Math.cos(a) * r, z = 14 + Math.sin(a) * r / 1.2; reeds.push([x, Hp(x, z), z, 1 + R() * 0.8, R() * 6, 0.4 + R() * 0.5]); }
  scatter(ctx, grassTuft(193, lin(0.25, 0.4, 0.14), lin(0.5, 0.62, 0.25)), reeds.map((r) => [r[0], r[1], r[2], r[3] * 2.2, r[4], r[5]]), { mode: 'grow', side: THREE.DoubleSide, sway: true });
  scatter(ctx, flowerPatch(194), Array.from({ length: 160 }, () => { const x = (R() - 0.5) * 70, z = -6 + R() * 60; return [x, Hp(x, z), z, 1 + R() * 0.6, R() * 6, clamp(0.2 + Math.hypot(x, (z - 14) * 1.2) * 0.012 + R() * 0.3, 0, 0.97)]; }), { mode: 'grow' });
  // a drop falls with each count
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), new THREE.MeshStandardMaterial({ color: lin(0.6, 0.85, 1), roughness: 0.05, metalness: 0.2, emissive: lin(0.2, 0.4, 0.6), emissiveIntensity: 0.6 })); drop.scale.set(1, 1.5, 1); ctx.scene.add(drop);
  const splash = particles(ctx, { count: 120, box: [0.1, 0.1, 0.1], respawn: false, gravity: 9, color: new THREE.Color(0.8, 0.95, 1.1), size: 30, normal: true, origin: () => [0, -50, 0] });
  const ringM = new THREE.MeshBasicMaterial({ color: lin(0.8, 0.95, 1), transparent: true, opacity: 0, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 32), ringM); ring.rotation.x = -Math.PI / 2; ctx.scene.add(ring);
  const smoke = particles(ctx, { count: 60, box: [60, 2, 60], vel: [0.3, 1.4, 0], life: 6, color: new THREE.Color(0.25, 0.23, 0.22), size: 1400, normal: true, fromBelow: true, origin: () => [0, 0, 20] });
  const cam = ctx.camera; let lastDrop = -1, wy = -2.4;
  ctx.onFrame((t) => {
    const g = ctx.U.uG.value, k = clamp(ctx.since / 0.7, 0, 1);
    cam.position.set(Math.sin(t * 0.05) * 3, 7.5, -12); cam.lookAt(0, -0.5, 12);
    wy = lerp(-2.6, -0.45, smooth(0.0, 0.7, g)); wat.position.y = wy; wat.scale.setScalar(lerp(0.15, 1, smooth(0.0, 0.6, g)));
    if (ctx.state.steps !== lastDrop && ctx.since < 0.05) lastDrop = ctx.state.steps;
    const dx = Math.sin(ctx.state.steps * 2.3) * 3, dz = 14 + Math.cos(ctx.state.steps * 1.7) * 2;
    drop.visible = ctx.since < 0.6 && ctx.state.steps > 0; drop.position.set(dx, lerp(16, wy, clamp(ctx.since / 0.55, 0, 1)), dz);
    if (ctx.since > 0.55 && ctx.since < 0.6 && ring.userData.s !== ctx.state.steps) { ring.userData.s = ctx.state.steps; splash.burst(dx, wy + 0.1, dz, 26, 2.2, 3); }
    const rk = clamp((ctx.since - 0.55) / 0.9, 0, 1); ring.position.set(dx, wy + 0.03, dz); ring.scale.setScalar(0.3 + rk * 3); ringM.opacity = ctx.state.steps > 0 && rk > 0 && rk < 1 ? (1 - rk) * 0.7 : 0;
    smoke.mat.uniforms.uAlpha.value = 0.35 * (1 - smooth(0.2, 0.6, g));
    applyAtmo(ctx, A, B, smooth(0.1, 0.8, g));
  });
  return { g: (p) => p };
}

export const PLACE = { gold, volcano, skyisle, chamber, pond };
