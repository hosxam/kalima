/* Water journeys: rowing through a glowing cave to the moonlit sea, swimming up from the deep, and the whale. */
import { THREE, clamp, lerp, smooth, ease, rng, lin, vn, fbm, atmo, applyAtmo, terrain, water, scatter, particles, rays, arms, glow,
  treePalm, bush, rock, paint, merge, lump, NOISE, OUT } from './kit.js';

/* ======================= rowing through the cave ======================= */
function cave(ctx) {
  const st = ctx.state; let Lc = 40 + st.target * 0.45, L = Lc + 45;
  const cx = (z) => Math.sin(z * 0.06) * 3 + Math.sin(z * 0.023 + 1) * 5;
  const pts = []; for (let z = -20; z <= Lc + 6; z += 2) pts.push(new THREE.Vector3(cx(z), 0.6 + Math.sin(z * 0.08) * 0.6, z));
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.TubeGeometry(curve, Math.round(pts.length * 3), 6, 28, false);
  const tp = tube.attributes.position; for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), c = curve.getPointAt(clamp((z + 20) / (Lc + 26), 0, 1)); const dx = x - c.x, dy = y - c.y, r = Math.hypot(dx, dy) || 1, k = 1 + (fbm(x * 0.25 + 3, z * 0.25) - 0.5) * 0.55 + (vn(x * 1.1, y * 1.1 + z * 0.7) - 0.5) * 0.12; tp.setXYZ(i, c.x + dx * k * (dy > 0 ? 1.0 : 1.25), c.y + dy * k * (dy > 0 ? 0.8 : 1.0), z); }
  tube.computeVertexNormals();
  const rockM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: THREE.BackSide });
  rockM.onBeforeCompile = (sh) => {
    sh.uniforms.uT = ctx.U.uT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uT; varying vec3 vW; ${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 c = mix(sr(0.34, 0.35, 0.4), sr(0.55, 0.55, 0.58), vn(vW.xz * 0.6) * 0.5 + vn(vec2(vW.x + vW.z, vW.y) * 1.4) * 0.5); c = mix(c, sr(0.1, 0.22, 0.24), smoothstep(1.2, -0.2, vW.y) * 0.6); diffuseColor.rgb = c;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec2 q = vec2(vW.x * 1.7 + vW.z * 0.3, vW.z * 1.7 + vW.y); float s = hi(floor(q * 1.3)); vec2 f = fract(q * 1.3) - 0.5;
          float gw = step(0.9, s) * (1.0 - smoothstep(0.05, 0.22, length(f))) * smoothstep(2.0, 4.5, vW.y) * (0.6 + 0.4 * sin(uT * 2.0 + s * 50.0));
          totalEmissiveRadiance += vec3(0.25, 0.95, 1.0) * gw * 2.2; }`);
  };
  const tunnel = new THREE.Mesh(tube, rockM); ctx.scene.add(tunnel);
  // stalactites
  const R = rng(121), stal = [];
  for (let i = 0; i < 160; i++) { const z = -10 + R() * (Lc + 4), c = curve.getPointAt(clamp((z + 20) / (Lc + 26), 0, 1)), x = c.x + (R() - 0.5) * 7; stal.push([x, c.y + 4.2 + R() * 0.8, z, 0.6 + R() * 1.2, R() * 6, 0]); }
  const sg = new THREE.ConeGeometry(0.22, 1.6, 6, 2); sg.rotateX(Math.PI); sg.translate(0, -0.6, 0); lump(sg, 0.2, 3);
  scatter(ctx, paint(sg.toNonIndexed(), (c, x, y) => c.copy(lin(0.32, 0.32, 0.36)).lerp(lin(0.5, 0.52, 0.55), clamp(-y, 0, 1))), stal, { flat: true });
  // water with glowing life in it
  water(ctx, { y: 0, size: 900, deep: lin(0.005, 0.02, 0.035), shallow: lin(0.01, 0.04, 0.06), wave: 0.25, scale: 0.5, flow: new THREE.Vector2(0, 0.3),
    post: `float sp = hi(floor(vW.xz * 2.2 + vec2(0.0, uT * 0.3))); vec2 sf = fract(vW.xz * 2.2 + vec2(0.0, uT * 0.3)) - 0.5;
      float bio = step(0.93, sp) * (1.0 - smoothstep(0.04, 0.25, length(sf))) * (0.55 + 0.45 * sin(uT * 3.0 + sp * 60.0));
      float wake = exp(-length(vW.xz - cameraPosition.xz - vec2(0.0, 1.5)) * 0.35); col += vec3(0.2, 0.85, 1.0) * bio * (0.8 + wake * 3.0) + vec3(0.05, 0.25, 0.32) * wake * 0.4;` });
  // the open sea beyond: far cliffs
  terrain(ctx, { w: 2400, d: 2400, sx: 20, sz: 20, z0: -1200, followX: false,
    glsl: `float H(vec2 p) { float d = length((p - vec2(0.0, ${(Lc + 260).toFixed(1)})) * vec2(1.0, 0.7)); return -8.0 + ridged(p * 0.004) * 140.0 * smoothstep(180.0, 520.0, d) * (1.0 - smoothstep(1100.0, 1200.0, d)) + (1.0 - smoothstep(0.0, 60.0, abs(p.x) - 30.0) * 1.0) * 0.0 + 60.0 * (1.0 - smoothstep(0.0, 14.0, ${(Lc + 2).toFixed(1)} - p.y)) * 0.0; }
      vec3 C(vec3 w, vec3 n, float pw) { return mix(sr(0.14, 0.15, 0.18), sr(0.22, 0.24, 0.26), vn(w.xz * 0.02)); }` });
  const lantern = new THREE.PointLight(0xffc070, 6, 16, 1.4); ctx.scene.add(lantern);
  const lanternGlow = glow(ctx, [255, 200, 120], 0.9);
  // the boat: a bow in front of you and two oars
  const wood = new THREE.MeshStandardMaterial({ color: lin(0.34, 0.22, 0.13), roughness: 0.8 }), dark = new THREE.MeshStandardMaterial({ color: lin(0.25, 0.16, 0.1), roughness: 0.85 });
  const boat = new THREE.Group();
  const hull = new THREE.Shape(); hull.moveTo(-0.62, 0); hull.quadraticCurveTo(-0.55, 1.7, 0, 2.5); hull.quadraticCurveTo(0.55, 1.7, 0.62, 0); hull.lineTo(-0.62, 0);
  const hg = new THREE.ExtrudeGeometry(hull, { depth: 0.38, bevelEnabled: false, curveSegments: 16 }); hg.rotateX(Math.PI / 2); hg.translate(0, 0.0, 0);
  const hm = new THREE.Mesh(hg, wood); boat.add(hm);
  const inner = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const s2 = new THREE.Shape(); s2.moveTo(-0.52, 0); s2.quadraticCurveTo(-0.45, 1.5, 0, 2.2); s2.quadraticCurveTo(0.45, 1.5, 0.52, 0); s2.lineTo(-0.52, 0); return s2; })(), { depth: 0.02, bevelEnabled: false, curveSegments: 16 }).rotateX(Math.PI / 2).translate(0, 0.02, 0), dark); boat.add(inner);
  for (let i = 0; i < 4; i++) { const plank = new THREE.Mesh(new THREE.BoxGeometry(1.2 - i * 0.22, 0.03, 0.1), wood); plank.position.set(0, 0.02, 0.3 + i * 0.45); boat.add(plank); }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6, 6), dark); pole.position.set(0, 0.3, 2.3); boat.add(pole);
  boat.position.set(0, -1.05, -0.2); boat.rotation.y = Math.PI; ctx.camera.add(boat); ctx.scene.add(ctx.camera);
  const oars = [-1, 1].map((s) => { const g = new THREE.Group(); const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 6), wood); shaft.rotation.z = Math.PI / 2; shaft.position.x = s * 1.1; g.add(shaft); const blade = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.18), wood); blade.position.x = s * 2.35; g.add(blade); g.position.set(s * 0.45, -0.62, -0.5); ctx.camera.add(g); return g; });
  boat.traverse((o) => { if (o.isMesh) { o.renderOrder = 20; o.frustumCulled = false; } }); oars.forEach((o) => o.traverse((m) => { if (m.isMesh) { m.renderOrder = 20; m.frustumCulled = false; } }));
  const A = atmo({ zen: lin(0.03, 0.07, 0.09), hor: lin(0.03, 0.08, 0.1), fogD: 0.011, sun: new THREE.Vector3(0, -1, 0), sunCol: lin(0.02, 0.04, 0.05), sunI: 0.1, light: new THREE.Vector3(0, 1, 0), hemiS: lin(0.3, 0.45, 0.5), hemiG: lin(0.12, 0.4, 0.45), hemiI: 3.6, exp: 1.25, stars: 0, disc: 0, cloud: 0 });
  const B = atmo({ zen: lin(0.02, 0.04, 0.11), hor: lin(0.12, 0.16, 0.28), fogD: 0.0022, sun: new THREE.Vector3(-0.25, 0.32, 1), sunCol: lin(0.45, 0.5, 0.6), sunI: 0.9, light: new THREE.Vector3(-0.3, 0.6, 0.8), hemiS: lin(0.3, 0.36, 0.55), hemiG: lin(0.06, 0.08, 0.12), hemiI: 0.9, exp: 1.15, stars: 1, disc: 1, cloud: 0.15 });
  const moonGlow = glow(ctx, [200, 215, 255], 120);
  const cam = ctx.camera, look = new THREE.Vector3();
  ctx.onFrame((t) => {
    const z = -14 + ctx.state.shown * (L / ctx.state.target) - 2, k = clamp(ctx.since / 0.7, 0, 1);
    const surge = Math.sin(k * Math.PI) * 0.0;
    const x = z < Lc ? cx(z) : lerp(cx(Lc), cx(Lc) * 0.3, smooth(Lc, Lc + 30, z));
    cam.position.set(x, 1.15 + Math.sin(t * 0.9) * 0.04, z + surge);
    const za = z + 6, xa = za < Lc ? cx(za) : lerp(cx(Lc), cx(Lc) * 0.3, smooth(Lc, Lc + 30, za));
    look.set(xa, 1.0, za); cam.lookAt(look); cam.rotateZ(Math.sin(t * 0.7) * 0.015);
    // oars: dip, pull back, lift and return
    const ph = k < 1 ? k : 1, a = Math.sin(ph * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5;
    oars.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.set(0, s * lerp(-0.55, 0.45, ph < 1 ? ease(ph) : 0) , s * (ph < 1 ? (ph < 0.6 ? -0.18 : lerp(-0.18, 0.12, (ph - 0.6) / 0.4)) : 0.12)); });
    const out = smooth(Lc - 6, Lc + 12, z); applyAtmo(ctx, A, B, out);
    lantern.position.copy(cam.position).add(new THREE.Vector3(0, -0.2, -2.6).applyQuaternion(cam.quaternion)); lanternGlow.position.copy(lantern.position).add(new THREE.Vector3(0, 0.25, 0));
    moonGlow.position.copy(cam.position).addScaledVector(ctx.U.uSun.value, 1500); moonGlow.material.opacity = out * 0.6;
    tunnel.visible = z < Lc + 40;
  });
  return { g: (p) => p, retarget(n) { Lc = 40 + n * 0.45; L = Lc + 45; } };
}

/* ======================= underwater helpers ======================= */
function fishGeo(len = 0.5, col1 = lin(0.75, 0.8, 0.85), col2 = lin(0.35, 0.45, 0.55)) {
  const b = new THREE.SphereGeometry(0.5, 10, 8); b.scale(0.35 * len, 0.45 * len, 1 * len);
  const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.45 * len, 0, 0.28 * len, -0.85 * len, 0, -0.28 * len, -0.85 * len], 3)); t.computeVertexNormals();
  return merge([paint(b, (c, x, y) => c.copy(col2).lerp(col1, clamp(0.5 - y / len * 2, 0, 1))), paint(t, (c) => c.copy(col2))]);
}
function fishSchool(ctx, geo, n, centerFn, opt = {}) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uT = ctx.U.uT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>\n float ph = uT * ${(opt.wig || 9).toFixed(1)} + float(gl_InstanceID) * 1.7; transformed.x += sin(ph + position.z * 6.0) * 0.12 * smoothstep(0.0, -0.6, position.z) * ${(opt.amp || 1).toFixed(2)};`); };
  mat.customProgramCacheKey = () => `fish:${opt.wig || 9}:${opt.amp || 1}`;
  const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; ctx.scene.add(im); const maxY = opt.maxY == null ? -1.5 : opt.maxY;
  const R = rng(opt.seed || 5), d = Array.from({ length: n }, () => [R() * 6.28, (R() - 0.5) * 2, 0.6 + R() * 0.8, R() * 6.28, opt.r ? opt.r * (0.6 + R() * 0.8) : 3 + R() * 4]), o = new THREE.Object3D();
  ctx.onFrame((t) => {
    const c = centerFn(t);
    for (let i = 0; i < n; i++) { const q = d[i], a = q[0] + t * q[2] * (opt.speed || 0.5); o.position.set(c.x + Math.cos(a) * q[4], Math.min(maxY, c.y + q[1] * (opt.h || 1.5) + Math.sin(t + q[3]) * 0.3), c.z + Math.sin(a) * q[4]); o.rotation.set(0, -a + (q[2] > 0 ? 0 : Math.PI), 0); o.scale.setScalar(opt.s || 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.instanceMatrix.needsUpdate = true;
  });
  return im;
}
function surfaceSheet(ctx, y) {
  const m = new THREE.ShaderMaterial({ uniforms: ctx.U, side: THREE.DoubleSide, transparent: false, fog: false,
    vertexShader: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT; uniform vec3 uZen, uHor, uSun, uSunCol; varying vec3 vW; ${NOISE}
      void main() { vec3 v = cameraPosition - vW; float dist = length(v); v /= dist; vec3 col;
        float rip = vn(vW.xz * 0.6 + vec2(uT * 0.4, uT * 0.2)) * 0.6 + vn(vW.xz * 1.5 - uT * 0.3) * 0.4;
        if (cameraPosition.y < vW.y) { float win = smoothstep(0.55, 0.9, v.y * -1.0 + 0.0) ; float cosT = -v.y;
          col = mix(vec3(0.03, 0.22, 0.28), vec3(0.75, 0.92, 0.95) + uSunCol * 0.3, smoothstep(0.55, 0.85, cosT)) * (0.8 + 0.4 * rip);
          col = mix(col, vec3(0.02, 0.14, 0.18), smoothstep(30.0, 140.0, dist)); }
        else { vec3 n = normalize(vec3((rip - 0.5) * 0.4, 1.0, (vn(vW.xz * 0.8 + uT * 0.3) - 0.5) * 0.4)); vec3 r = reflect(-v, n); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
          col = mix(vec3(0.02, 0.2, 0.26), mix(uHor, uZen, pow(max(r.y, 0.0), 0.45)), fr) + uSunCol * pow(max(dot(r, uSun), 0.0), 200.0) * 3.0; col = mix(col, uHor, smoothstep(200.0, 1500.0, dist)); }
        gl_FragColor = vec4(col, 1.0); ${OUT} }` });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), m); s.position.y = y; s.frustumCulled = false; ctx.scene.add(s);
  ctx.onFrame(() => { s.position.x = ctx.camera.position.x; s.position.z = ctx.camera.position.z; }); return s;
}
// set the fog and sky to the water colour while under the surface
function underwaterAtmo(ctx, depthCol, above) {
  return (camY, extra) => {
    if (camY < 0) {
      const d = clamp(-camY / 100, 0, 1), c = new THREE.Color(0.05, 0.32, 0.4).lerp(depthCol, d);
      const A = atmo({ zen: c, hor: c, fog: c, fogD: lerp(0.022, 0.045, d), sun: new THREE.Vector3(0.2, 1, 0.3), sunCol: lin(0.8, 0.95, 1), sunI: lerp(2.2, 0.4, d), light: new THREE.Vector3(0.2, 1, 0.2), hemiS: lin(0.4, 0.7, 0.8), hemiG: lin(0.05, 0.15, 0.2), hemiI: lerp(1.4, 0.6, d), exp: 1, stars: 0, disc: 0, cloud: 0 });
      applyAtmo(ctx, A, A, 0);
    } else applyAtmo(ctx, above, above, 0);
  };
}

/* ======================= swimming up from the deep ======================= */
function deep(ctx) {
  const st = ctx.state, Y0 = -92, ZL = 70;
  const above = atmo({ zen: lin(0.26, 0.5, 0.85), hor: lin(0.85, 0.9, 0.92), fogD: 0.0012, sun: new THREE.Vector3(0.2, 0.45, 1), sunCol: lin(1, 0.93, 0.8), sunI: 3, light: new THREE.Vector3(0.3, 0.7, -0.5), hemiS: lin(0.6, 0.75, 1), hemiG: lin(0.3, 0.35, 0.35), hemiI: 1.2, exp: 1, cloud: 0.45 });
  const uw = underwaterAtmo(ctx, new THREE.Color(0.0, 0.02, 0.05), above);
  terrain(ctx, { w: 500, d: 600, sx: 4, sz: 4, z0: -200,
    glsl: `float H(vec2 p) { return -112.0 + fbm(p * 0.03) * 14.0 + ridged(p * 0.012) * 30.0 * smoothstep(20.0, 120.0, abs(p.x)); }
      vec3 C(vec3 w, vec3 n, float pw) { return mix(sr(0.42, 0.40, 0.32), sr(0.25, 0.3, 0.28), smoothstep(0.3, 0.7, 1.0 - n.y) + vn(w.xz * 0.2) * 0.3); }` });
  surfaceSheet(ctx, 0);
  const R = rng(131), kelp = [];
  for (let i = 0; i < 220; i++) { const x = (R() - 0.5) * 120, z = -40 + R() * 160; kelp.push([x, -112 + fbm(x * 0.03, z * 0.03) * 14, z, 3 + R() * 5, R() * 6, 0]); }
  scatter(ctx, bush(133, lin(0.7, 0.3, 0.35), lin(0.95, 0.55, 0.5)), kelp.slice(0, 110).map((k) => [k[0], k[1], k[2], 1 + k[3] * 0.25, k[4], 0]));
  scatter(ctx, bush(134, lin(0.8, 0.5, 0.2), lin(1, 0.75, 0.35)), kelp.slice(110).map((k) => [k[0], k[1], k[2], 1 + k[3] * 0.2, k[4], 0]));
  scatter(ctx, rock(132, lin(0.3, 0.32, 0.3), lin(0.45, 0.45, 0.4)), Array.from({ length: 60 }, () => { const x = (R() - 0.5) * 140, z = -40 + R() * 170; return [x, -112 + fbm(x * 0.03, z * 0.03) * 14, z, 1 + R() * 4, R() * 6, 0]; }), { flat: true });
  const cam = ctx.camera, A = arms(ctx, { sleeve: lin(0.1, 0.12, 0.16) });
  const pos = () => { const p = ctx.p; return new THREE.Vector3(Math.sin(p * 5) * 2, lerp(Y0, -1.2, ease(clamp(p * 1.02, 0, 1))), p * ZL); };
  fishSchool(ctx, fishGeo(0.45, lin(0.85, 0.88, 0.9), lin(0.4, 0.5, 0.6)), 70, (t) => { const c = pos(); return new THREE.Vector3(c.x + 3, c.y + 4, c.z + 14); }, { seed: 3, r: 4, speed: 0.6 });
  fishSchool(ctx, fishGeo(0.4, lin(1, 0.85, 0.4), lin(0.9, 0.5, 0.2)), 50, (t) => { const c = pos(); return new THREE.Vector3(c.x - 5, Math.min(-4, c.y + 8), c.z + 22); }, { seed: 4, r: 3, speed: -0.7 });
  fishSchool(ctx, fishGeo(3.2, lin(0.35, 0.4, 0.45), lin(0.15, 0.18, 0.22)), 3, (t) => new THREE.Vector3(0, -80, 40), { seed: 6, r: 22, speed: 0.12, wig: 3, amp: 2, h: 6 });
  const sh = rays(ctx, 9, { w: 4, h: 90, color: new THREE.Color(0.7, 0.95, 1), alpha: 0.12 });
  const bubbles = particles(ctx, { count: 70, box: [1, 1, 1], vel: [0, 2.2, 0], jitter: 0.4, life: 3, color: new THREE.Color(0.9, 1, 1), size: 10, ring: true, origin: () => [cam.position.x, cam.position.y - 0.4, cam.position.z + 0.6] });
  const snow = particles(ctx, { count: 200, box: [20, 16, 20], vel: [0, -0.15, 0], jitter: 0.1, life: 8, color: new THREE.Color(0.6, 0.75, 0.8), size: 12, normal: true });
  let topT = -1;
  const sL = new THREE.Vector3(-0.3, -0.6, -0.12), sR = new THREE.Vector3(0.3, -0.6, -0.12), hL = new THREE.Vector3(), hR = new THREE.Vector3();
  ctx.onFrame((t) => {
    const c = pos(), k = clamp(ctx.since / 0.9, 0, 1);
    if (st.count >= st.target) { if (topT < 0) topT = t; } else topT = -1;
    const top = topT < 0 ? 0 : ease(clamp((t - topT) / 2.2, 0, 1));
    const glide = Math.sin(k * Math.PI) * 0.25;
    cam.position.set(c.x, lerp(c.y + glide, 0.45, top), c.z + glide);
    cam.rotation.set(lerp(0.55 - ctx.p * 0.3, 0.02, top), Math.PI + Math.sin(t * 0.3) * 0.05, Math.sin(t * 0.5) * 0.02);
    uw(cam.position.y);
    // breaststroke: reach forward together, sweep out and back
    const s = Math.sin(k * Math.PI), fw = k < 0.35 ? k / 0.35 : 1 - (k - 0.35) / 0.65;
    hL.set(lerp(-0.1, -0.52, s), lerp(-0.4, -0.3, s), lerp(-0.8 * fw - 0.45, -0.5, s)); hR.set(-hL.x, hL.y, hL.z);
    A.place(A.L, sL, hL, -0.4); A.place(A.R, sR, hR, 0.4); A.group.visible = top < 0.9;
    sh.children.forEach((m, i) => { m.position.set(c.x + (i - 4) * 5 + Math.sin(t * 0.2 + i) * 2, -45, c.z + 18 + (i % 3) * 7); m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), 0.25); });
    sh.userData.mat.uniforms.uA.value = 0.1 + 0.15 * smooth(-90, -10, cam.position.y);
    bubbles.on = cam.position.y < -0.5; snow.on = cam.position.y < -1;
  });
  return { g: (p) => p };
}

/* ======================= the whale rising to the shore ======================= */
function whaleGeo() {
  const prof = [[0, 0.05], [0.4, 0.55], [1.2, 1.15], [2.4, 1.45], [3.8, 1.5], [5.2, 1.3], [6.6, 0.95], [7.8, 0.55], [8.8, 0.28], [9.6, 0.16]];
  const pts = prof.map(([z, r]) => new THREE.Vector2(r, z));
  const body = new THREE.LatheGeometry(pts, 28); body.rotateX(-Math.PI / 2); body.scale(1, 0.82, 1); body.translate(0, 0, 4.8);
  const parts = [paint(body, (c, x, y, z) => { const belly = smooth(0.1, -0.6, y); c.copy(lin(0.22, 0.3, 0.4)).lerp(lin(0.78, 0.8, 0.78), belly); if (belly > 0.3 && Math.sin(x * 22) > 0.6 && z > 1) c.multiplyScalar(0.85); })];
  for (const s of [-1, 1]) { const f = new THREE.SphereGeometry(1, 12, 6); f.scale(1.6, 0.1, 0.45); f.rotateY(s * 0.5); f.rotateZ(s * 0.35); f.translate(s * 1.9, -0.65, 1.6); parts.push(paint(f, (c) => c.copy(lin(0.3, 0.36, 0.44)))); }
  const fl = new THREE.Shape(); fl.moveTo(0, 0); fl.quadraticCurveTo(1.2, 0.2, 2.4, 0.9); fl.quadraticCurveTo(1.6, -0.1, 0, -0.9); fl.quadraticCurveTo(-1.6, -0.1, -2.4, 0.9); fl.quadraticCurveTo(-1.2, 0.2, 0, 0);
  const fg = new THREE.ExtrudeGeometry(fl, { depth: 0.12, bevelEnabled: false, curveSegments: 10 }); fg.rotateX(-Math.PI / 2); fg.rotateY(Math.PI); fg.translate(0, 0, -5.0);
  parts.push(paint(fg, (c) => c.copy(lin(0.24, 0.3, 0.38))));
  const eye = new THREE.SphereGeometry(0.09, 8, 6); for (const s of [-1, 1]) { const e = eye.clone(); e.translate(s * 1.05, 0.05, 3.4); parts.push(paint(e, (c) => c.copy(lin(0.05, 0.05, 0.06)))); }
  return merge(parts);
}
function whale(ctx) {
  const st = ctx.state, ZL = 140;
  const above = atmo({ zen: lin(0.24, 0.5, 0.86), hor: lin(0.9, 0.9, 0.86), fogD: 0.0016, sun: new THREE.Vector3(-0.3, 0.35, 1), sunCol: lin(1, 0.9, 0.75), sunI: 3.1, light: new THREE.Vector3(-0.3, 0.7, -0.5), hemiS: lin(0.6, 0.75, 1), hemiG: lin(0.4, 0.38, 0.3), hemiI: 1.25, exp: 1, cloud: 0.4 });
  const uw = underwaterAtmo(ctx, new THREE.Color(0.0, 0.05, 0.12), above);
  terrain(ctx, { w: 700, d: 900, sx: 5, sz: 5, z0: -300,
    glsl: `float H(vec2 p) { float isl = length((p - vec2(18.0, ${(ZL + 46).toFixed(1)})) * vec2(1.0, 1.3)); float s = 9.0 * (1.0 - smoothstep(10.0, 38.0, isl)) + 3.0 * (1.0 - smoothstep(0.0, 14.0, isl));
        return mix(-70.0 + fbm(p * 0.02) * 10.0, -1.0, smoothstep(160.0, 40.0, isl)) + s + fbm(p * 0.05) * 1.5; }
      vec3 C(vec3 w, vec3 n, float pw) { vec3 sand = mix(sr(0.88, 0.8, 0.6), sr(0.95, 0.88, 0.7), vn(w.xz * 0.3)); vec3 gr = mix(sr(0.3, 0.5, 0.18), sr(0.5, 0.64, 0.25), vn(w.xz * 0.1)); vec3 deepc = sr(0.5, 0.48, 0.4);
        vec3 c = mix(deepc, sand, smoothstep(-20.0, -2.0, w.y)); return mix(c, gr, smoothstep(1.5, 3.5, w.y)); }` });
  surfaceSheet(ctx, 0);
  const R = rng(141), palms = [];
  const islH = (x, z) => { const isl = Math.hypot(x - 18, (z - ZL - 46) * 1.3); return -1 + 9 * (1 - smooth(10, 38, isl)) + 3 * (1 - smooth(0, 14, isl)); };
  for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = R() * 22, x = 18 + Math.cos(a) * r, z = ZL + 46 + Math.sin(a) * r / 1.3; const h = islH(x, z); if (h < 1.2) continue; palms.push([x, h - 0.2, z, 1.2 + R() * 0.6, R() * 6, 0]); }
  scatter(ctx, treePalm(142), palms, { sway: true }); scatter(ctx, bush(143), palms.map((p) => [p[0] + 1.5, p[1], p[2] + 1, 1.2, p[4], 0]));
  const wmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  wmat.onBeforeCompile = (sh) => { sh.uniforms.uT = ctx.U.uT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>\n float b = smoothstep(1.0, -5.5, position.z); transformed.y += sin(uT * 1.4 + position.z * 0.35) * 0.9 * b * b;`); };
  const W = new THREE.Mesh(whaleGeo(), wmat); W.scale.setScalar(1.4); ctx.scene.add(W);
  fishSchool(ctx, fishGeo(0.4, lin(0.95, 0.95, 0.9), lin(0.4, 0.6, 0.75)), 80, (t) => W.position.clone().add(new THREE.Vector3(-6, 3, 8)), { seed: 9, r: 5, speed: 0.5 });
  const sh = rays(ctx, 9, { w: 5, h: 90, color: new THREE.Color(0.7, 0.95, 1), alpha: 0.14 });
  const snow = particles(ctx, { count: 160, box: [24, 16, 24], vel: [0, -0.1, 0], jitter: 0.1, life: 8, color: new THREE.Color(0.6, 0.8, 0.85), size: 12, normal: true });
  const cam = ctx.camera;
  ctx.onFrame((t) => {
    const p = ease(clamp(ctx.p, 0, 1)), z = p * ZL, y = lerp(-48, -0.9, smooth(0, 0.97, ctx.p)) + Math.sin(t * 0.6) * 0.4;
    W.position.set(Math.sin(z * 0.03) * 4, y, z); W.rotation.set(-lerp(0.38, 0.0, smooth(0.75, 1, ctx.p)) + Math.sin(t * 0.6) * 0.04, Math.cos(z * 0.03) * 0.12, 0);
    const end = smooth(0.92, 1, ctx.p);
    cam.position.set(W.position.x + lerp(-9, -12, end), lerp(y + 2.5, 3.5, end), z - lerp(10, 16, end));
    cam.lookAt(W.position.x + 2, lerp(y + 1, 1, end), z + lerp(4, 30, end));
    uw(cam.position.y);
    sh.children.forEach((m, i) => { m.position.set(cam.position.x + (i - 4) * 6, -40, z + 10 + (i % 3) * 8); m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), 0.25); });
    sh.userData.mat.uniforms.uA.value = cam.position.y < 0 ? 0.16 : 0;
    snow.on = cam.position.y < 0;
  });
  return { g: (p) => p };
}

export const WATER = { cave, deep, whale };
