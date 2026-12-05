/* Shared building blocks for the 3D dhikr worlds: noise (identical in JS and GLSL), sky, terrain, water,
   plants that grow with progress, flames that die down, particles, first-person arms and props. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE, mergeGeometries };

export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
export const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
export const hex = (h) => new THREE.Color(h);

/* ---------- integer-hash value noise: the same numbers in JS and on the GPU ---------- */
export function hi(x, y) {
  let h = (Math.imul(Math.floor(x) | 0, 1597334677) ^ Math.imul(Math.floor(y) | 0, -482951495)) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0; h = Math.imul(h, 0x7feb352d) >>> 0; h = (h ^ (h >>> 15)) >>> 0; h = Math.imul(h, 0x846ca68b | 0) >>> 0; h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967295;
}
export function vn(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hi(ix, iy), hi(ix + 1, iy), fx), lerp(hi(ix, iy + 1), hi(ix + 1, iy + 1), fx), fy);
}
export function ridged(x, y) { let s = 0, a = 0.55, w = 1; for (let i = 0; i < 4; i++) { let n = 1 - Math.abs(vn(x, y) * 2 - 1); n *= n; s += n * a * w; w = clamp(n * 1.6, 0, 1); x = x * 2.1 + 9.3; y = y * 2.1 + 9.3; a *= 0.5; } return s; }
export function fbm(x, y, o = 4) { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += vn(x, y) * a; x = x * 2.03 + 17.1; y = y * 2.03 + 17.1; a *= 0.5; } return s; }

export const NOISE = /* glsl */`
  float hi(vec2 p) { ivec2 q = ivec2(floor(p)); uint h = (uint(q.x) * 1597334677u) ^ (uint(q.y) * 3812015801u);
    h ^= h >> 16u; h *= 0x7feb352du; h ^= h >> 15u; h *= 0x846ca68bu; h ^= h >> 16u; return float(h) / 4294967295.0; }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hi(i), hi(i + vec2(1, 0)), f.x), mix(hi(i + vec2(0, 1)), hi(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += vn(p) * a; p = p * 2.03 + 17.1; a *= 0.5; } return s; }
  float fbm2(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 2; i++) { s += vn(p) * a; p = p * 2.03 + 17.1; a *= 0.5; } return s / 0.75; }
  float ridged(vec2 p) { float s = 0.0, a = 0.55, w = 1.0; for (int i = 0; i < 4; i++) { float n = 1.0 - abs(vn(p) * 2.0 - 1.0); n *= n; s += n * a * w; w = clamp(n * 1.6, 0.0, 1.0); p = p * 2.1 + 9.3; a *= 0.5; } return s; }
  vec2 h22(vec2 p) { return vec2(hi(p), hi(p + vec2(37.0, 17.0))); }
  vec3 vor(vec2 p) { vec2 n = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0, id = 0.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = h22(n + g), r = g + o - f; float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; id = hi(n + g + 3.0); } else if (d < d2) d2 = d; }
    return vec3(sqrt(d1), sqrt(d2), id); }
  vec3 sr(float r, float g, float b) { return pow(vec3(r, g, b), vec3(2.2)); }
`;
export const FOG = /* glsl */`
  uniform vec3 uFogCol; uniform float uFogD;
  vec3 applyFog(vec3 c, float dist) { float f = 1.0 - exp(-uFogD * uFogD * dist * dist); return mix(c, uFogCol, clamp(f, 0.0, 1.0)); }
`;
export const OUT = /* glsl */`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

/* ---------- atmosphere: two moods and a blend between them ---------- */
export function atmo(o) {
  return Object.assign({ zen: lin(0.26, 0.45, 0.78), hor: lin(0.9, 0.85, 0.8), fog: null, fogD: 0.004, sun: new THREE.Vector3(0.3, 0.3, 1), sunCol: lin(1, 0.9, 0.75), sunI: 3, light: null, hemiS: lin(0.6, 0.7, 0.9), hemiG: lin(0.4, 0.38, 0.32), hemiI: 1.2, exp: 1, stars: 0, disc: 1, glow: lin(0, 0, 0), cloud: 0.3 }, o);
}
const _c = new THREE.Color(), _v = new THREE.Vector3();
export function applyAtmo(ctx, A, B, t) {
  const U = ctx.U; t = clamp(t, 0, 1);
  U.uZen.value.copy(A.zen).lerp(B.zen, t); U.uHor.value.copy(A.hor).lerp(B.hor, t);
  U.uFogCol.value.copy(A.fog || A.hor).lerp(B.fog || B.hor, t); U.uFogD.value = lerp(A.fogD, B.fogD, t);
  U.uSun.value.copy(A.sun).lerp(B.sun, t).normalize(); U.uSunCol.value.copy(A.sunCol).lerp(B.sunCol, t);
  U.uStars.value = lerp(A.stars, B.stars, t); U.uDisc.value = lerp(A.disc, B.disc, t); U.uGlowCol.value.copy(A.glow).lerp(B.glow, t); U.uCloud.value = lerp(A.cloud, B.cloud, t);
  ctx.scene.fog.color.copy(U.uFogCol.value); ctx.scene.fog.density = U.uFogD.value;
  ctx.sunL.color.copy(A.sunCol).lerp(B.sunCol, t); ctx.sunL.intensity = lerp(A.sunI, B.sunI, t);
  _v.copy(A.light || A.sun).lerp(B.light || B.sun, t).normalize(); ctx.lightDir.copy(_v);
  ctx.hemi.color.copy(A.hemiS).lerp(B.hemiS, t); ctx.hemi.groundColor.copy(A.hemiG).lerp(B.hemiG, t); ctx.hemi.intensity = lerp(A.hemiI, B.hemiI, t);
  ctx.renderer.toneMappingExposure = lerp(A.exp, B.exp, t);
}

/* ---------- sky dome ---------- */
export function sky(ctx) {
  const m = new THREE.ShaderMaterial({
    uniforms: ctx.U, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 uZen, uHor, uSun, uSunCol, uGlowCol; uniform float uT, uStars, uDisc, uCloud; varying vec3 vDir; ${NOISE}
      void main() {
        vec3 d = normalize(vDir); float e = max(d.y, 0.0);
        vec3 c = mix(uHor, uZen, pow(e, 0.45));
        c += uGlowCol * pow(1.0 - e, 6.0);
        float s = max(dot(d, uSun), 0.0);
        c += uSunCol * (pow(s, 7.0) * 0.32 + pow(s, 70.0) * 0.5) * uDisc;
        c = mix(c, uSunCol * 1.6 + 0.3, smoothstep(0.99935, 0.9996, s) * uDisc);
        if (uStars > 0.01) { vec2 q = d.xz / (d.y + 0.25) * 90.0; float st = hi(floor(q)); vec2 f = fract(q) - 0.5;
          float tw = 0.6 + 0.4 * sin(uT * 2.0 + st * 40.0); c += vec3(1.0, 0.97, 0.9) * step(0.985, st) * (1.0 - smoothstep(0.05, 0.22, length(f))) * uStars * tw * smoothstep(0.05, 0.3, e); }
        if (uCloud > 0.01) { vec2 q = d.xz / (d.y + 0.12) * 1.3; float ci = fbm(q * 0.9 + vec2(uT * 0.006, 0.0));
          c = mix(c, mix(uHor * 1.05, vec3(1.0), 0.4) + uSunCol * 0.08, smoothstep(0.55, 0.85, ci) * uCloud * smoothstep(0.02, 0.25, e)); }
        gl_FragColor = vec4(c, 1.0);
        ${OUT}
      }`
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), m); mesh.renderOrder = -10; mesh.frustumCulled = false;
  ctx.scene.add(mesh); ctx.onFrame(() => mesh.position.copy(ctx.camera.position)); return mesh;
}

/* ---------- terrain: a grid that follows the camera, shaped and coloured on the GPU ----------
   cfg.glsl defines: float H(vec2 p); vec3 C(vec3 w, vec3 n, float pw); and optionally vec3 E(vec3 w, vec3 n) */
export function terrain(ctx, cfg) {
  const W = cfg.w || 400, D = cfg.d || 700, sx = cfg.sx || 2, sz = cfg.sz || 2, z0 = cfg.z0 == null ? -60 : cfg.z0;
  const nx = Math.round(W / sx), nz = Math.round(D / sz), g = new THREE.BufferGeometry(), pos = new Float32Array((nx + 1) * (nz + 1) * 3), idx = new Uint32Array(nx * nz * 6);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = (j * (nx + 1) + i) * 3; pos[k] = -W / 2 + i * sx; pos[k + 2] = z0 + j * sz; }
  let q = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const off = { value: new THREE.Vector3() };
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: cfg.rough || 0.95, metalness: 0 });
  const extra = cfg.uniforms || {};
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, ctx.U, extra, { uOff: off });
    const decl = `uniform float uT, uP, uG; uniform vec3 uOff; ${Object.keys(extra).map((k) => `uniform ${extra[k].type || 'float'} ${k};`).join(' ')}\nvarying vec3 vW; varying vec3 vNw;\n${NOISE}\n${cfg.glsl}`;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${decl}`)
      .replace('#include <beginnormal_vertex>', `
        vec2 wp = position.xz + uOff.xz; float e = ${(cfg.eps || 0.5).toFixed(2)};
        float hc = H(wp), hx = H(wp + vec2(e, 0.0)), hz = H(wp + vec2(0.0, e));
        vec3 objectNormal = normalize(vec3(-(hx - hc) / e, 1.0, -(hz - hc) / e)); vNw = objectNormal;`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position.x, hc, position.z); vW = vec3(wp.x, hc, wp.y);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${decl}\n${cfg.E ? '' : 'vec3 E(vec3 w, vec3 n) { return vec3(0.0); }'}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 nw = normalize(vNw); float pw = length(fwidth(vW.xz)); diffuseColor.rgb = C(vW, nw, pw);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += E(vW, normalize(vNw));`);
  };
  const ck = 'terrain:' + cfg.glsl.length + ':' + cfg.glsl.slice(0, 60) + Object.keys(extra).join(','); mat.customProgramCacheKey = () => ck;
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.receiveShadow = false; ctx.scene.add(mesh);
  ctx.onFrame(() => { const c = ctx.camera.position, ox = cfg.followX ? Math.floor(c.x / sx) * sx : 0, oz = Math.floor(c.z / sz) * sz; off.value.set(ox, 0, oz); mesh.position.set(ox, 0, oz); });
  return mesh;
}

/* ---------- water ---------- */
export function water(ctx, cfg = {}) {
  const U = ctx.U, extra = cfg.uniforms || {};
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, extra, { uDeep: { value: cfg.deep || lin(0.03, 0.12, 0.15) }, uShal: { value: cfg.shallow || lin(0.1, 0.35, 0.38) }, uWave: { value: cfg.wave || 0.4 }, uScale: { value: cfg.scale || 0.35 }, uFlow: { value: cfg.flow || new THREE.Vector2(0, 0.6) }, uAlpha: { value: cfg.alpha || 1 } }),
    transparent: !!cfg.alpha, depthWrite: !cfg.alpha, fog: false, side: cfg.side || THREE.FrontSide,
    vertexShader: `uniform float uT, uWave; varying vec3 vW; ${NOISE}
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); ${cfg.swell ? `w.y += (sin(w.x * 0.21 + uT * 1.1) * 0.5 + sin(w.z * 0.17 + uT * 0.8) * 0.6 + sin((w.x + w.z) * 0.39 + uT * 1.7) * 0.25) * uWave;` : ''} vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, uWave, uScale, uAlpha, uG; uniform vec2 uFlow; uniform vec3 uSun, uZen, uHor, uSunCol, uDeep, uShal; ${Object.keys(extra).map((k) => `uniform ${extra[k].type || 'float'} ${k};`).join(' ')} varying vec3 vW; ${NOISE}${FOG}
      ${cfg.glsl || ''}
      void main() {
        vec3 v = cameraPosition - vW; float dist = length(v); v /= dist;
        vec2 p = vW.xz * uScale; vec2 fl = uFlow * uT;
        // ripples in three sizes; the small ones fade with distance so the far water stays calm
        float fade = 1.0 - smoothstep(8.0, 60.0, dist);
        vec2 g = vec2(0.0); float amp = 1.0, sc = 1.0;
        for (int i = 0; i < 3; i++) { vec2 q = p * sc + fl * (1.0 + float(i) * 0.6) + vec2(float(i) * 13.7);
          g += vec2(vn(q + vec2(0.06, 0.0)) - vn(q - vec2(0.06, 0.0)), vn(q + vec2(0.0, 0.06)) - vn(q - vec2(0.0, 0.06))) / 0.12 * amp * (i == 0 ? 1.0 : fade);
          sc *= 2.4; amp *= 0.45; }
        vec3 n = normalize(vec3(g.x * uWave * 0.35, 1.0, g.y * uWave * 0.35));
        vec3 r = reflect(-v, n); float fr = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
        vec3 sk = mix(uHor, uZen, pow(max(r.y, 0.0), 0.45));
        vec3 base = mix(uShal, uDeep, clamp(0.55 + n.x * 1.5, 0.0, 1.0));
        vec3 col = mix(base, sk, fr * 0.9) + uSunCol * pow(max(dot(r, uSun), 0.0), 300.0) * 3.0;
        ${cfg.post || ''}
        gl_FragColor = vec4(applyFog(col, dist), uAlpha);
        ${OUT}
      }`
  });
  const s = cfg.size || 1200, mesh = new THREE.Mesh(cfg.swell ? new THREE.PlaneGeometry(s, s, 120, 120).rotateX(-Math.PI / 2) : new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), m);
  mesh.position.y = cfg.y || 0; mesh.frustumCulled = false; mesh.renderOrder = cfg.order || 0; ctx.scene.add(mesh);
  if (cfg.follow !== false) ctx.onFrame(() => { const c = ctx.camera.position; mesh.position.x = Math.round(c.x / 8) * 8; mesh.position.z = Math.round(c.z / 8) * 8 + (cfg.ahead || s * 0.35); });
  return mesh;
}

/* ---------- geometry helpers ---------- */
export function paint(geo, fn) {
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { fn(c, p.getX(i), p.getY(i), p.getZ(i), i); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}
export function lump(geo, amt, seed) {
  const p = geo.attributes.position, R = rng(seed), map = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!map.has(k)) map.set(k, 1 + (R() - 0.5) * amt);
    const s = map.get(k); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s);
  }
  geo.computeVertexNormals(); return geo;
}
const ni = (g) => g.index ? g.toNonIndexed() : g;
function strip(g) { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k); return g; }
export function merge(parts) {
  const list = parts.map((p) => { const g = strip(ni(p)); if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.color) paint(g, (c) => c.setRGB(1, 1, 1)); return g; });
  const g = mergeGeometries(list); g.computeVertexNormals(); return g;
}

export function treeOak(seed, colA = lin(0.2, 0.38, 0.13), colB = lin(0.44, 0.62, 0.24)) {
  const R = rng(seed), parts = [];
  const trunk = new THREE.CylinderGeometry(0.1, 0.2, 1.9, 7); trunk.translate(0, 0.95, 0);
  parts.push(paint(ni(trunk), (c, x, y) => c.copy(lin(0.33, 0.24, 0.17)).multiplyScalar(0.8 + y * 0.1)));
  const n = 4 + Math.floor(R() * 3);
  for (let i = 0; i < n; i++) {
    const r = 0.55 + R() * 0.4, b = lump(new THREE.IcosahedronGeometry(r, 2), 0.3, seed * 10 + i);
    const a = R() * Math.PI * 2, d = i === 0 ? 0 : 0.35 + R() * 0.35; b.translate(Math.cos(a) * d, 1.9 + (i === 0 ? 0.55 : R() * 0.7), Math.sin(a) * d);
    const sh = R(); parts.push(paint(b, (c, x, y) => c.copy(colA).lerp(colB, clamp((y - 1.6) / 1.6, 0, 1) * 0.8 + sh * 0.2)));
  }
  return merge(parts);
}
export function treePine(seed) {
  const R = rng(seed), parts = [];
  const trunk = new THREE.CylinderGeometry(0.08, 0.16, 1.2, 6); trunk.translate(0, 0.6, 0);
  parts.push(paint(ni(trunk), (c) => c.copy(lin(0.3, 0.22, 0.16))));
  for (let i = 0; i < 4; i++) { const r = 1.05 - i * 0.22, cone = new THREE.ConeGeometry(r, 1.2, 8, 1); cone.translate(0, 1.2 + i * 0.62, 0); lump(cone, 0.12, seed + i); parts.push(paint(ni(cone), (c, x, y) => c.copy(lin(0.12, 0.26, 0.16)).lerp(lin(0.24, 0.42, 0.24), clamp(y / 3.6, 0, 1) * 0.7 + R() * 0.05))); }
  return merge(parts);
}
export function treePalm(seed) {
  const R = rng(seed), parts = [], H = 4 + R() * 1.5, lean = (R() - 0.5) * 0.6;
  const segs = 7; for (let i = 0; i < segs; i++) { const t0 = i / segs, t1 = (i + 1) / segs, c = new THREE.CylinderGeometry(0.13 - t1 * 0.04, 0.16 - t0 * 0.04, H / segs, 7); c.translate(lean * t0 * t0 * H * 0.5, H * (t0 + 0.5 / segs), 0); parts.push(paint(ni(c), (col, x, y) => col.copy(lin(0.45, 0.36, 0.25)).multiplyScalar(0.85 + ((y * 3) % 1) * 0.25))); }
  const top = new THREE.Vector3(lean * H * 0.5, H, 0);
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * Math.PI * 2 + R() * 0.3, len = 1.8 + R() * 0.7, droop = 0.6 + R() * 0.5;
    const pos = [], col = [], N = 8;
    for (let s = 0; s <= N; s++) { const t = s / N, w = Math.sin(t * Math.PI) * 0.32, r = t * len, y = Math.sin(t * Math.PI * 0.6) * 0.5 - t * t * droop * 1.6;
      const cx = Math.cos(a) * r, cz = Math.sin(a) * r, px = -Math.sin(a) * w, pz = Math.cos(a) * w;
      pos.push(top.x + cx - px, top.y + y, top.z + cz - pz, top.x + cx + px, top.y + y - 0.05, top.z + cz + pz); }
    const idx = []; for (let s = 0; s < N; s++) { const i0 = s * 2; idx.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2, i0, i0 + 2, i0 + 1, i0 + 1, i0 + 2, i0 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    parts.push(paint(g.toNonIndexed(), (c, x, y, z, i) => c.copy(lin(0.22, 0.42, 0.14)).lerp(lin(0.42, 0.6, 0.2), (i % 6) / 6 * 0.6 + 0.2)));
  }
  return merge(parts);
}
export function treeDead(seed) {
  const R = rng(seed), parts = [];
  const branch = (x, y, z, dir, len, r, depth) => {
    const c = new THREE.CylinderGeometry(r * 0.6, r, len, 5); c.translate(0, len / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); c.applyQuaternion(q); c.translate(x, y, z);
    parts.push(paint(ni(c), (col) => col.copy(lin(0.2, 0.16, 0.13))));
    if (depth > 0) { const e = new THREE.Vector3(x, y, z).addScaledVector(dir, len); for (let k = 0; k < 2; k++) { const d2 = dir.clone().add(new THREE.Vector3((R() - 0.5) * 1.4, 0.2 + R() * 0.3, (R() - 0.5) * 1.4)).normalize(); branch(e.x, e.y, e.z, d2, len * 0.65, r * 0.6, depth - 1); } }
  };
  branch(0, 0, 0, new THREE.Vector3((R() - 0.5) * 0.2, 1, (R() - 0.5) * 0.2).normalize(), 1.8, 0.16, 3);
  return merge(parts);
}
export function treeAcacia(seed) {
  const R = rng(seed), parts = [];
  const trunk = new THREE.CylinderGeometry(0.09, 0.16, 2.2, 6); trunk.translate(0, 1.1, 0); parts.push(paint(ni(trunk), (c) => c.copy(lin(0.36, 0.27, 0.2))));
  for (let i = 0; i < 5; i++) { const b = lump(new THREE.IcosahedronGeometry(0.8 + R() * 0.3, 1), 0.25, seed + i); b.scale(1.5, 0.38, 1.5); const a = R() * 6.28, d = R() * 0.9; b.translate(Math.cos(a) * d, 2.3 + R() * 0.3, Math.sin(a) * d); parts.push(paint(ni(b), (c, x, y) => c.copy(lin(0.26, 0.42, 0.14)).lerp(lin(0.46, 0.6, 0.22), clamp((y - 2.1) / 0.6, 0, 1)))); }
  return merge(parts);
}
export function bush(seed, colA = lin(0.2, 0.4, 0.14), colB = lin(0.42, 0.6, 0.22)) {
  const R = rng(seed), parts = [];
  for (let i = 0; i < 4; i++) { const b = lump(new THREE.IcosahedronGeometry(0.35 + R() * 0.25, 1), 0.3, seed + i); b.translate((R() - 0.5) * 0.7, 0.25 + R() * 0.2, (R() - 0.5) * 0.7); parts.push(paint(ni(b), (c, x, y) => c.copy(colA).lerp(colB, clamp(y / 0.7, 0, 1)))); }
  return merge(parts);
}
export function flowerPatch(seed, petal) {
  const R = rng(seed), parts = [];
  for (let i = 0; i < 7; i++) {
    const x = (R() - 0.5) * 0.9, z = (R() - 0.5) * 0.9, h = 0.22 + R() * 0.2;
    const st = new THREE.CylinderGeometry(0.008, 0.012, h, 3); st.translate(x, h / 2, z); parts.push(paint(ni(st), (c) => c.copy(lin(0.25, 0.45, 0.15))));
    const f = new THREE.IcosahedronGeometry(0.05 + R() * 0.03, 0); f.scale(1, 0.55, 1); f.translate(x, h, z); const pc = petal || [lin(1, 0.85, 0.3), lin(0.95, 0.7, 1), lin(1, 0.98, 0.95), lin(1, 0.55, 0.6)][(R() * 4) | 0];
    parts.push(paint(ni(f), (c) => c.copy(pc)));
  }
  return merge(parts);
}
export function grassTuft(seed, colA = lin(0.24, 0.42, 0.14), colB = lin(0.5, 0.66, 0.26)) {
  const R = rng(seed), pos = [], col = [], cA = colA, cB = colB;
  for (let i = 0; i < 9; i++) {
    const a = R() * Math.PI * 2, r = R() * 0.2, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.3 + R() * 0.35, w = 0.035, lean = (R() - 0.5) * 0.25, d = R() * Math.PI;
    const dx = Math.cos(d) * w, dz = Math.sin(d) * w;
    pos.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + lean, h, z + lean * 0.5, x + dx, 0, z + dz, x - dx, 0, z - dz, x + lean, h, z + lean * 0.5);
    for (let k = 0; k < 6; k++) { const c = (k % 3 === 2) ? cB : cA; col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return g;
}
export function rock(seed, colA = lin(0.42, 0.4, 0.38), colB = lin(0.6, 0.57, 0.53), squash = 0.7) {
  const g = lump(new THREE.IcosahedronGeometry(1, 1), 0.45, seed); g.scale(1, squash, 1);
  return paint(ni(g), (c, x, y) => c.copy(colA).lerp(colB, clamp(y * 0.8 + 0.4, 0, 1)));
}

/* ---------- instanced things that grow (or wither) with progress ----------
   items: [x, y, z, scale, rotY, threshold]; mode 'grow' scales in as uG passes threshold, 'fade' scales out, 'none' stays */
export function scatter(ctx, geo, items, opt = {}) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: opt.rough || 0.9, flatShading: !!opt.flat, side: opt.side || THREE.FrontSide, emissive: opt.emissive || 0x000000 });
  const mode = opt.mode || 'none', key = opt.uniform || 'uG';
  mat.onBeforeCompile = (sh) => {
    sh.uniforms[key] = ctx.U[key]; sh.uniforms.uT = ctx.U.uT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float aTh; uniform float ${key}, uT;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float gs = ${mode === 'grow' ? `smoothstep(aTh, aTh + 0.07, ${key})` : mode === 'fade' ? `1.0 - smoothstep(aTh, aTh + 0.07, ${key})` : '1.0'};
        transformed *= max(gs, 0.0001);
        ${opt.sway ? 'transformed.x += sin(uT * 1.3 + instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.4) * 0.04 * position.y;' : ''}`);
  };
  mat.customProgramCacheKey = () => `scatter:${mode}:${key}:${!!opt.sway}`;
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length)), o = new THREE.Object3D(), th = new Float32Array(Math.max(1, items.length));
  items.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.scale.setScalar(p[3] || 1); o.rotation.set(0, p[4] || 0, 0); if (p[6]) o.scale.y *= p[6]; o.updateMatrix(); im.setMatrixAt(i, o.matrix); th[i] = p[5] || 0; });
  im.count = items.length; geo.setAttribute('aTh', new THREE.InstancedBufferAttribute(th, 1));
  im.frustumCulled = false; ctx.scene.add(im); return im;
}

/* ---------- flames: billboards with a moving fire shader; they die out as uG passes each one's threshold ---------- */
export function flames(ctx, items, opt = {}) {
  const N = Math.max(1, items.length), g = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1); base.translate(0, 0.5, 0);
  g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
  const a = new Float32Array(N * 4), b = new Float32Array(N); items.forEach((p, i) => { a.set([p[0], p[1], p[2], p[3]], i * 4); b[i] = p[4] == null ? 2 : p[4]; });
  g.setAttribute('iP', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iTh', new THREE.InstancedBufferAttribute(b, 1)); g.instanceCount = items.length;
  const key = opt.uniform || 'uG';
  const m = new THREE.ShaderMaterial({ uniforms: Object.assign({}, ctx.U), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `attribute vec4 iP; attribute float iTh; uniform float uT, ${key}; varying vec2 vUv; varying float vK, vSeed; varying float vDist;
      void main() { float k = 1.0 - smoothstep(iTh - 0.06, iTh + 0.02, ${key}); vK = k; vSeed = fract(iP.x * 0.137 + iP.z * 0.071);
        vec4 mv = viewMatrix * vec4(iP.xyz, 1.0); float s = iP.w * (0.25 + 0.75 * k) * (0.9 + 0.1 * sin(uT * 7.0 + vSeed * 30.0));
        mv.xy += vec2(position.x * s * 0.7, position.y * s); vUv = uv; vDist = -mv.z; gl_Position = projectionMatrix * mv; if (k < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `uniform float uT; varying vec2 vUv; varying float vK, vSeed, vDist; ${NOISE}${FOG}
      void main() {
        vec2 p = vUv; float n = fbm(vec2(p.x * 3.0 + vSeed * 10.0, p.y * 2.2 - uT * 2.4 - vSeed * 5.0));
        float w = (1.0 - p.y) * 0.55 + 0.05; float d = abs(p.x - 0.5 + (n - 0.5) * 0.35 * p.y);
        float shape = smoothstep(w, w * 0.25, d) * smoothstep(1.0, 0.25, p.y + (n - 0.5) * 0.5) * smoothstep(0.0, 0.12, p.y);
        vec3 c = mix(vec3(1.0, 0.16, 0.02), vec3(1.0, 0.58, 0.16), smoothstep(0.25, 0.95, shape)) * 1.05 + vec3(0.45, 0.35, 0.15) * pow(shape, 3.0) * 0.8;
        float f = 1.0 - exp(-uFogD * uFogD * vDist * vDist);
        gl_FragColor = vec4(c * shape * vK * (1.0 - f * 0.85), 1.0);
        ${OUT}
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; ctx.scene.add(mesh); return mesh;
}

/* ---------- particles ---------- */
export function particles(ctx, cfg) {
  const N = cfg.count || 200, pos = new Float32Array(N * 3), vel = new Float32Array(N * 4), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const col = cfg.color || new THREE.Color(3, 1.2, 0.3);
  const m = new THREE.ShaderMaterial({ uniforms: Object.assign({ uCol: { value: col }, uSize: { value: cfg.size || 60 }, uAlpha: { value: 1 } }, ctx.U), transparent: true, depthWrite: false, blending: cfg.normal ? THREE.NormalBlending : THREE.AdditiveBlending, fog: false,
    vertexShader: `uniform float uSize, uT; varying float vTw; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vTw = 0.6 + 0.4 * sin(uT * 3.0 + position.x * 7.0 + position.z * 3.0); gl_PointSize = clamp(uSize / -mv.z, 1.0, ${(cfg.maxSize || 14).toFixed(1)}); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uAlpha; varying float vTw; void main() { vec2 p = gl_PointCoord - 0.5; float a = 1.0 - smoothstep(${cfg.ring ? '0.3, 0.5' : '0.08, 0.5'}, length(p)); ${cfg.twinkle ? 'a *= vTw;' : ''} gl_FragColor = vec4(uCol * a * uAlpha, ${cfg.normal ? 'a * uAlpha' : 'a'}); }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; ctx.scene.add(pts);
  const box = cfg.box || [20, 10, 30], c = ctx.camera.position;
  const spawn = (i, init) => {
    const o = cfg.origin ? cfg.origin() : [c.x, c.y, c.z + box[2] * 0.4];
    pos[i * 3] = o[0] + (Math.random() - 0.5) * box[0]; pos[i * 3 + 1] = o[1] + (cfg.fromBelow ? -box[1] * 0.5 + (init ? Math.random() * box[1] : 0) : (Math.random() - 0.5) * box[1]); pos[i * 3 + 2] = o[2] + (Math.random() - 0.5) * box[2];
    const v = cfg.vel || [0, 1, 0], j = cfg.jitter || 0.3;
    vel[i * 4] = v[0] + (Math.random() - 0.5) * j; vel[i * 4 + 1] = v[1] * (0.6 + Math.random() * 0.8); vel[i * 4 + 2] = v[2] + (Math.random() - 0.5) * j; vel[i * 4 + 3] = (cfg.life || 3) * (init ? Math.random() : 0.5 + Math.random() * 0.5);
  };
  for (let i = 0; i < N; i++) spawn(i, true);
  const api = {
    points: pts, mat: m, burst(x, y, z, n = 20, speed = 3, up = 2, life = 0) { for (let k = 0; k < n; k++) { const i = (Math.random() * N) | 0; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; const a = Math.random() * 6.28, s = speed * (0.4 + Math.random() * 0.6); vel[i * 4] = Math.cos(a) * s; vel[i * 4 + 1] = up * (0.5 + Math.random()); vel[i * 4 + 2] = Math.sin(a) * s; vel[i * 4 + 3] = life ? life * (0.7 + Math.random() * 0.6) : 0.5 + Math.random() * 0.8; } },
    on: true
  };
  ctx.onFrame((t, dt) => {
    pts.visible = api.on; if (!api.on) return;
    const gr = cfg.gravity || 0;
    for (let i = 0; i < N; i++) {
      vel[i * 4 + 3] -= dt; vel[i * 4 + 1] -= gr * dt;
      if (vel[i * 4 + 3] <= 0) { if (cfg.respawn === false) { pos[i * 3 + 1] = -9999; continue; } spawn(i, false); }
      pos[i * 3] += vel[i * 4] * dt + (cfg.wobble ? Math.sin(t * 2 + i) * cfg.wobble * dt : 0); pos[i * 3 + 1] += vel[i * 4 + 1] * dt; pos[i * 3 + 2] += vel[i * 4 + 2] * dt;
    }
    g.attributes.position.needsUpdate = true;
  });
  return api;
}

export function glowTex(r, g2, b) {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${r},${g2},${b},1)`); gr.addColorStop(0.25, `rgba(${r},${g2},${b},.45)`); gr.addColorStop(1, `rgba(${r},${g2},${b},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, N, N); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function glow(ctx, color, size, add = true) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(color[0], color[1], color[2]), transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false }));
  s.scale.setScalar(size); ctx.scene.add(s); return s;
}

/* ---------- light shafts: soft additive planes ---------- */
export function rays(ctx, n, opt = {}) {
  const grp = new THREE.Group(), m = new THREE.ShaderMaterial({ uniforms: Object.assign({ uCol: { value: opt.color || new THREE.Color(1.0, 0.9, 0.7) }, uA: { value: opt.alpha || 0.25 } }, ctx.U), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uA, uT; varying vec2 vUv; void main() { float a = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x) * smoothstep(0.0, 0.6, vUv.y) * (0.75 + 0.25 * sin(uT * 0.7 + vUv.x * 6.0)); gl_FragColor = vec4(uCol * a * uA, 1.0); }` });
  for (let i = 0; i < n; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(opt.w || 3, opt.h || 40), m); grp.add(p); }
  ctx.scene.add(grp); grp.userData.mat = m; return grp;
}

/* ---------- a persistent map of marks on the ground (cooled lava, wet earth): each mark grows from a point and stays ---------- */
export function stamps(ctx, cfg = {}) {
  const S = cfg.size || 600, res = cfg.res || 512, grow = cfg.grow || 9, maxR = cfg.maxR || 11;
  const rt = new THREE.WebGLRenderTarget(res, res, { depthBuffer: false });
  const sc = new THREE.Scene(), oc = new THREE.OrthographicCamera(-S / 2, S / 2, S / 2, -S / 2, -10, 10);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv; void main() { float a = atan(vUv.y, vUv.x); float r = length(vUv) * (1.0 + 0.12 * sin(a * 5.0 + 1.3) + 0.07 * sin(a * 11.0)); float v = 1.0 - smoothstep(0.72, 0.98, r); gl_FragColor = vec4(v, v, v, 1.0); }` });
  const geo = new THREE.PlaneGeometry(2, 2), live = [];
  let cleared = false;
  ctx.onFrame((t) => {
    const r = ctx.renderer, ac = r.autoClear, prev = r.getRenderTarget();
    if (!cleared) { const cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(); r.setRenderTarget(rt); r.setClearColor(0x000000, 1); r.clear(); r.setClearColor(cc, ca); r.setRenderTarget(prev); cleared = true; }
    if (!live.length) return;
    for (let i = live.length - 1; i >= 0; i--) { const m = live[i], age = t - m.userData.t0; if (age < 0) { m.userData.t0 = t; continue; } const R = Math.min(age * grow, m.userData.max); m.scale.setScalar(Math.max(0.01, R)); if (R >= m.userData.max) m.userData.done = (m.userData.done || 0) + 1; }
    r.autoClear = false; r.setRenderTarget(rt); r.render(sc, oc); r.setRenderTarget(prev); r.autoClear = ac;
    for (let i = live.length - 1; i >= 0; i--) if (live[i].userData.done > 1) { sc.remove(live[i]); live.splice(i, 1); }
  });
  return {
    tex: rt.texture, size: S,
    add(x, z, R = maxR) { const m = new THREE.Mesh(geo, mat); m.position.set(x, z, 0); m.rotation.z = Math.random() * 6.28; m.userData = { t0: ctx.t, max: R }; sc.add(m); live.push(m); },
    // GLSL: float stampAt(vec2 xz)
    glsl: (name = 'uStamp') => `float stampAt(vec2 p) { vec2 uv = p / ${S.toFixed(1)} + 0.5; if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 0.0; return texture2D(${name}, uv).r; }`
  };
}

/* ---------- expanding rings on a surface (a splash, a cooling wave) ---------- */
export function rings(ctx, color = new THREE.Color(0.9, 0.97, 1), n = 6) {
  const mat = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 }, uC: { value: color } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uA; uniform vec3 uC; varying vec2 vUv; void main() { float r = length(vUv); float a = smoothstep(0.78, 0.93, r) * (1.0 - smoothstep(0.93, 1.0, r)) + 0.25 * smoothstep(0.5, 0.95, r) * (1.0 - step(1.0, r)); gl_FragColor = vec4(uC * a * uA, 1.0); }' });
  const pool = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat.clone()); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 5; ctx.scene.add(m); return m; });
  let k = 0;
  ctx.onFrame((t) => pool.forEach((m) => { if (!m.visible) return; const age = t - m.userData.t0, L = m.userData.life; if (age > L) { m.visible = false; return; } m.scale.setScalar(0.5 + age * m.userData.speed); m.material.uniforms.uA.value = (1 - age / L) * m.userData.a; }));
  return { add(x, y, z, speed = 10, life = 1.6, a = 1) { const m = pool[k++ % n]; m.position.set(x, y, z); m.userData = { t0: ctx.t, speed, life, a }; m.visible = true; } };
}

/* ---------- first-person legs: knees that bend, shoes that land; drawn as if you glance down at your feet ---------- */
export function legs(camera, opt = {}) {
  const pantsC = opt.pants || lin(0.27, 0.35, 0.5), pants = new THREE.MeshStandardMaterial({ color: pantsC, roughness: 0.9, emissive: pantsC.clone().multiplyScalar(0.16) });
  const white = new THREE.MeshStandardMaterial({ color: lin(0.95, 0.95, 0.93), roughness: 0.6, emissive: lin(0.12, 0.12, 0.12) });
  const accent = new THREE.MeshStandardMaterial({ color: opt.accent || lin(0.25, 0.42, 0.72), roughness: 0.55, emissive: lin(0.03, 0.05, 0.09) });
  const sock = new THREE.MeshStandardMaterial({ color: lin(0.9, 0.9, 0.88), roughness: 0.8, emissive: lin(0.1, 0.1, 0.1) });
  const TH = 0.45, SH = 0.44, VP = opt.view ?? 0.95; // thigh, shin; the downward glance
  const grp = new THREE.Group(); camera.add(grp);
  const mkShoe = () => {
    const g = new THREE.Group();
    const sole = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.034, 0.3, 2, 0.014), white); sole.position.set(0, -0.066, -0.075); g.add(sole);
    const up = new THREE.Mesh(new RoundedBoxGeometry(0.108, 0.08, 0.22, 3, 0.034), white); up.position.set(0, -0.016, -0.045); g.add(up);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), white); toe.scale.set(0.048, 0.036, 0.065); toe.position.set(0, -0.034, -0.16); g.add(toe);
    const heel = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.05, 0.05, 2, 0.015), accent); heel.position.set(0, -0.025, 0.055); g.add(heel);
    const stripe = new THREE.Mesh(new RoundedBoxGeometry(0.098, 0.012, 0.2, 1, 0.005), accent); stripe.position.set(0, -0.048, -0.07); g.add(stripe);
    for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.006, 0.01), accent); l.position.set(0, 0.026 - i * 0.008, -0.05 - i * 0.03); l.rotation.x = 0.35; g.add(l); }
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.05, 12), sock); cuff.position.y = 0.03; g.add(cuff);
    return g;
  };
  const mk = (side) => {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 1, 12), pants);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.064, 1, 12), pants);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), pants);
    const shoe = mkShoe();
    grp.add(thigh, shin, knee, shoe);
    return { side, thigh, shin, knee, shoe };
  };
  const Lg = mk(-1), Rg = mk(1);
  grp.traverse((o) => { if (o.isMesh) { o.renderOrder = 19; o.frustumCulled = false; } });
  const M = new THREE.Matrix4().makeRotationX(VP), H = new THREE.Vector3(), A = new THREE.Vector3(), K = new THREE.Vector3(), d = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), e = new THREE.Euler();
  const toCam = (v) => v.applyMatrix4(M);
  // place one leg: hip and ankle in the body frame (eye at origin, y up, -z ahead), toe angle (+ = toe up)
  const solve = (lg, hip, ank, toe = 0, yaw = 0) => {
    H.copy(hip); A.copy(ank);
    d.subVectors(A, H); const dist = clamp(d.length(), 0.1, (TH + SH) * 0.999); d.normalize(); A.copy(H).addScaledVector(d, dist);
    const along = (TH * TH - SH * SH + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, TH * TH - along * along));
    P.set(lg.side * 0.08, 0, -1).addScaledVector(d, -new THREE.Vector3(lg.side * 0.08, 0, -1).dot(d)).normalize(); // knees forward
    K.copy(H).addScaledVector(d, along).addScaledVector(P, h);
    const h2 = toCam(H.clone()), k2 = toCam(K.clone()), a2 = toCam(A.clone());
    between(lg.thigh, h2, k2); between(lg.shin, k2, a2); lg.knee.position.copy(k2);
    lg.shoe.position.copy(a2); lg.shoe.quaternion.setFromRotationMatrix(M).multiply(Q.setFromEuler(e.set(toe, yaw, 0)));
  };
  const hipY = -0.68, hipZ = 0.08, GY = -1.55, hip = (side, drop = 0) => new THREE.Vector3(side * 0.1, hipY - drop, hipZ);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  let idle = 0;
  return {
    group: grp,
    // hop: k = 0..1 through a jump (or -1 standing), land = 0..1 squash after touching down
    hop(k, land = 0) {
      for (const lg of [Lg, Rg]) {
        const s = lg.side; let a, toe = 0;
        const stand = V(s * 0.12, GY, -0.26), tuck = V(s * 0.12, -1.36, -0.26), reach = V(s * 0.13, GY + 0.04, -0.4);
        if (k < 0) { a = stand.clone(); a.z -= land * 0.06; }
        else if (k < 0.15) { const u = k / 0.15; a = stand.clone(); a.z += u * 0.06; toe = -0.6 * u; }
        else if (k < 0.55) { const u = ease((k - 0.15) / 0.4); a = V(s * 0.12, lerp(GY, tuck.y, u), lerp(-0.2, tuck.z, u)); toe = lerp(-0.6, 0.25, u); }
        else { const u = ease((k - 0.55) / 0.45); a = tuck.clone().lerp(reach, u); toe = lerp(0.25, 0.15, u); }
        solve(lg, hip(s, k < 0 ? land * 0.14 : 0), a, toe, -s * 0.08);
      }
    },
    // walk: k = 0..1 through a step, par = which foot swings; rest blends both feet together
    walk(k, par, dt = 0.016) {
      idle = k >= 1 ? Math.min(1, idle + dt * 0.8) : 0;
      const u = ease(k), lift = Math.sin(k * Math.PI);
      for (const lg of [Lg, Rg]) {
        const s = lg.side, swing = (par ? 1 : -1) === s;
        let z = swing ? lerp(0.14, -0.34, u) : lerp(-0.34, 0.14, u), y = GY + (swing ? lift * 0.13 : 0), toe = swing ? lerp(-0.4, 0.2, u) * lift + (swing ? 0 : 0) : (u > 0.7 ? -0.35 * (u - 0.7) / 0.3 : 0);
        z = lerp(z, -0.24, idle); y = lerp(y, GY, idle); toe = lerp(toe, 0, idle);
        solve(lg, hip(s, lift * 0.03), V(s * 0.12, y, z), toe, -s * 0.07);
      }
    },
    set visible(v) { grp.visible = v; }
  };
}

/* ---------- first-person arms ---------- */
export function arms(ctx, opt = {}) {
  const skinC = opt.skin || lin(0.74, 0.54, 0.42), clothC = opt.sleeve || lin(0.22, 0.27, 0.36), gl = opt.glow ?? 0.14;
  // a little self-light so your own hands stay readable in dark worlds (caves, storms, the deep)
  const skin = new THREE.MeshStandardMaterial({ color: skinC, roughness: 0.72, emissive: skinC.clone().multiplyScalar(gl) });
  const cloth = new THREE.MeshStandardMaterial({ color: clothC, roughness: 0.9, emissive: clothC.clone().multiplyScalar(gl * 0.7) });
  const UA = opt.upper || 0.36, FA = opt.fore || 0.32;
  // an arm: an upper sleeve (shoulder to elbow), a forearm with a cuff (elbow to wrist), and a hand with jointed fingers and a thumb
  const mk = (side) => {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 1, 12, 1, false), cloth);
    const fore = new THREE.Group();
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, FA * 0.4, 12), cloth); cuff.position.y = FA * 0.2; fore.add(cuff);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.037, FA, 12), skin); arm.position.y = FA * 0.5; fore.add(arm);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 8), cloth); fore.add(elbow);
    const hand = new THREE.Group();
    const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), skin); hand.add(wrist);
    const pg = new RoundedBoxGeometry(0.074, 0.082, 0.032, 4, 0.0155), pp = pg.attributes.position;
    // a hand, not a brick: narrower at the wrist, domed across the back, the knuckle edge slightly rounded
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), v = (y + 0.041) / 0.082;
      pp.setX(i, x * (0.74 + 0.26 * Math.min(1, v * 1.3)));
      if (z > 0) pp.setZ(i, z + 0.007 * (1 - Math.min(1, (x / 0.037) ** 2)));
      pp.setY(i, y - 0.006 * (x / 0.037) ** 2 * (v > 0.5 ? 1 : 0));
    }
    pg.computeVertexNormals();
    const palm = new THREE.Mesh(pg, skin); palm.position.set(0, 0.046, 0.002); hand.add(palm);
    const knuck = new THREE.Mesh(new THREE.CapsuleGeometry(0.0125, 0.052, 3, 8), skin); knuck.rotation.z = Math.PI / 2; knuck.position.set(0, 0.086, 0.006); hand.add(knuck);
    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Group(); f.position.set((i - 1.5) * 0.0195 * -side, 0.086 - Math.abs(i - 1.2) * 0.004, 0); hand.add(f);
      const len = [0.024, 0.028, 0.026, 0.02][i];
      const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.0108, len, 3, 8), skin); a.position.y = len * 0.55; f.add(a);
      const k = new THREE.Group(); k.position.y = len + 0.008; f.add(k);
      const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.0097, len * 0.8, 3, 8), skin); b.position.y = len * 0.45; k.add(b);
      f.userData.k = k; fingers.push(f);
    }
    // the thumb sits on the index side (toward local +X for the right hand, -X for the left)
    const th = new THREE.Group(); th.position.set(side * 0.034, 0.028, -0.008); hand.add(th);
    const tb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0115, 0.036, 3, 6), skin); tb.position.y = 0.022; th.add(tb);
    const g = new THREE.Group(); g.add(upper, fore, hand);
    g.userData = { upper, fore, hand, fingers, thumb: th, side };
    return g;
  };
  const L = mk(-1), R = mk(1), grp = new THREE.Group(); grp.add(L, R); ctx.camera.add(grp); ctx.scene.add(ctx.camera);
  grp.traverse((o) => { if (o.isMesh) { o.renderOrder = 20; o.frustumCulled = false; } });
  const d = new THREE.Vector3(), E = new THREE.Vector3(), Wc = new THREE.Vector3(), P = new THREE.Vector3(), m = new THREE.Matrix4(), X = new THREE.Vector3(), Yv = new THREE.Vector3(), Z = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  // core: shoulder s, wrist w, the hand's finger direction fd and palm normal pn (all camera space); grip 0 open .. 1 closed
  const hold = (arm, s, w, fd, pn, grip = 1, pole = null) => {
    const u = arm.userData;
    d.subVectors(w, s); const dist = clamp(d.length(), 0.08, (UA + FA) * 0.995); d.normalize();
    const along = (UA * UA - FA * FA + dist * dist) / (2 * dist), hgt = Math.sqrt(Math.max(0, UA * UA - along * along));
    if (pole) P.copy(pole); else P.set(u.side * 0.8, -1, 0.35);
    P.addScaledVector(d, -P.dot(d)); if (P.lengthSq() < 1e-6) P.set(u.side, 0, 0); P.normalize();
    E.copy(s).addScaledVector(d, along).addScaledVector(P, hgt);
    Wc.copy(s).addScaledVector(d, dist);
    between(u.upper, s, E);
    u.fore.position.copy(E); u.fore.quaternion.setFromUnitVectors(up, Yv.subVectors(Wc, E).normalize());
    // hand: Y = finger direction, palm faces -Z... i.e. local -Z is the palm normal
    Yv.copy(fd).normalize(); Z.copy(pn).negate(); Z.addScaledVector(Yv, -Z.dot(Yv)).normalize(); X.crossVectors(Yv, Z).normalize();
    m.makeBasis(X, Yv, Z); u.hand.quaternion.setFromRotationMatrix(m); u.hand.position.copy(Wc);
    u.fingers.forEach((f, i) => { f.rotation.x = -(0.15 + grip * 1.2) - i * 0.05 * grip; f.userData.k.rotation.x = -(0.15 + grip * 1.25); });
    u.thumb.rotation.set(-0.35 - grip * 0.7, 0, -u.side * (0.55 - grip * 0.25));
  };
  // legacy: place the hand's grip point at h (camera space), shoulder s; the hand carries on from the forearm
  const fd = new THREE.Vector3(), pn = new THREE.Vector3(), w = new THREE.Vector3();
  const place = (arm, s, h, roll = 0, grip = 1) => {
    const side = arm.userData.side;
    fd.subVectors(h, s).normalize(); w.copy(h).addScaledVector(fd, -0.075);
    pn.set(-side * Math.cos(roll) * 0.9, -0.35, 0).addScaledVector(fd, 0.0); pn.addScaledVector(fd, -pn.dot(fd));
    if (pn.lengthSq() < 1e-4) pn.set(0, -1, 0);
    hold(arm, s, w, fd, pn.normalize(), grip);
  };
  // grip a shaft (handle, pole) of axis u at point G, the palm facing pn0 (made square to the shaft), thumb toward +u (th = 1) or -u
  const sZ = new THREE.Vector3(), sY = new THREE.Vector3(), sW = new THREE.Vector3(), sP = new THREE.Vector3();
  const shaft = (arm, s, G, u, pn0, th = 1, pole = null, grip = 1) => {
    sP.copy(pn0).addScaledVector(u, -pn0.dot(u)).normalize(); sZ.copy(sP).negate();
    sY.crossVectors(sZ, u).multiplyScalar(th * arm.userData.side).normalize();
    sW.copy(G).addScaledVector(sP, -0.045).addScaledVector(sY, -0.066);
    hold(arm, s, sW, sY, sP, grip, pole);
  };
  return { group: grp, L, R, place, hold, shaft, reach: UA + FA };
}

/* ---------- a tube with changing elliptical cross-sections along a path (for animal necks, heads) ---------- */
export function loft(pts, wx, wy, seg = 18, color) {
  const n = pts.length, pos = [], col = [], idx = [], up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const T = new THREE.Vector3().subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize();
    const S = new THREE.Vector3().crossVectors(T, up).normalize(), Uv = new THREE.Vector3().crossVectors(S, T).normalize();
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * Math.PI * 2, p = pts[i].clone().addScaledVector(S, Math.cos(a) * wx[i]).addScaledVector(Uv, Math.sin(a) * wy[i]);
      pos.push(p.x, p.y, p.z); const c = color ? color(i / (n - 1), a) : new THREE.Color(1, 1, 1); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// place a unit cylinder (height along Y, length 1) between two points
const _up = new THREE.Vector3(0, 1, 0);
export function between(mesh, a, b) { const d = new THREE.Vector3().subVectors(b, a), L = d.length(); mesh.position.copy(a).addScaledVector(d, 0.5); mesh.quaternion.setFromUnitVectors(_up, d.normalize()); mesh.scale.set(1, L, 1); }

/* ---------- the rowing boat you sit in: hull, gunwales, seat, two oars that row with each count ---------- */
export function boat(ctx, opt = {}) {
  const cam = ctx.camera, grp = new THREE.Group();
  cam.fov = opt.fov || 72; cam.updateProjectionMatrix();
  const woodC = opt.wood || lin(0.3, 0.19, 0.11), darkC = lin(0.17, 0.1, 0.06);
  // hull surface: stern behind you, a pointed bow rising ahead
  const NT = 26, NA = 14, pos = [], col = [], idx = [], rim = [[], []];
  const half = (t) => t < 0.5 ? 0.58 * (1 - Math.pow((0.5 - t) / 0.5, 2) * 0.25) : 0.58 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.5) / 0.5, 2.2)));
  const depth = (t) => 0.26 * (t < 0.6 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.6) / 0.4, 2))) * 0.85 + 0.15);
  for (let i = 0; i <= NT; i++) {
    const t = i / NT, z = lerp(0.9, -2.5, t), top = -0.66 + 0.16 * Math.pow(Math.max(0, (t - 0.65) / 0.35), 2), w = half(t), d = depth(t);
    for (let j = 0; j <= NA; j++) {
      const a = lerp(-Math.PI / 2, Math.PI / 2, j / NA), x = w * Math.sin(a), y = top - d * Math.cos(a);
      pos.push(x, y, z); const strake = Math.abs(a) / (Math.PI / 2) * 6, seam = Math.abs(strake - Math.round(strake)) < 0.06 ? 0.55 : 1; const c = woodC.clone().multiplyScalar((Math.floor(strake) % 2 ? 0.88 : 1.0) * seam * (0.9 + 0.1 * Math.sin(z * 9 + Math.floor(strake) * 3))); col.push(c.r, c.g, c.b);
      if (j === 0) rim[0].push(new THREE.Vector3(x, y, z)); if (j === NA) rim[1].push(new THREE.Vector3(x, y, z));
    }
  }
  for (let i = 0; i < NT; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); hg.setIndex(idx); hg.computeVertexNormals();
  grp.add(new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide })));
  const dark = new THREE.MeshStandardMaterial({ color: darkC, roughness: 0.75 });
  for (const r of rim) grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r), 40, 0.035, 6), dark));
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 0.24), dark); seat.position.set(0, -0.7, -1.15); grp.add(seat);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 2.4), dark); floor.position.set(0, -0.86, -0.6); grp.add(floor);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.32, 8), dark); stem.position.set(0, -0.42, -2.48); stem.rotation.x = -0.35; grp.add(stem);
  // a single-blade paddle, stroked on alternate sides, with both hands on it
  const oarM = new THREE.MeshStandardMaterial({ color: lin(0.58, 0.42, 0.26), roughness: 0.65 });
  const paddle = new THREE.Group();
  const LP = 1.5; // blade centre to grip
  { const bg = new THREE.CylinderGeometry(1, 1, 1, 16, 4); const bp = bg.attributes.position; // a flat, rounded blade
    for (let i = 0; i < bp.count; i++) { const y = bp.getY(i), r = y < -0.3 ? Math.sqrt(Math.max(0, 1 - ((y + 0.3) / 0.2) ** 2)) : 1 - (y + 0.3) * 0.55; bp.setX(i, bp.getX(i) * 0.095 * Math.max(0.15, r)); bp.setZ(i, bp.getZ(i) * 0.012); bp.setY(i, y * 0.5); }
    bg.computeVertexNormals(); const blade = new THREE.Mesh(bg, oarM); paddle.add(blade); }
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, LP - 0.2, 10), oarM); shaft.position.y = 0.2 + (LP - 0.2) / 2; paddle.add(shaft);
  const tgrip = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.09, 4, 8), dark); tgrip.rotation.z = Math.PI / 2; tgrip.position.y = LP; paddle.add(tgrip);
  grp.add(paddle);
  const A = arms(ctx, { sleeve: opt.sleeve || lin(0.26, 0.3, 0.38), upper: 0.41, fore: 0.39 });
  grp.traverse((o) => { if (o.isMesh) { o.renderOrder = 20; o.frustumCulled = false; } });
  cam.add(grp); ctx.scene.add(cam);
  const splash = particles(ctx, { count: 90, box: [0.1, 0.1, 0.1], respawn: false, gravity: 7, color: new THREE.Color(0.9, 1, 1.1), size: 26, normal: true, origin: () => [0, -999, 0] });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // poses for a stroke on side s: blade aim point B and grip T (camera space)
  const pose = (ph, s, W) => {
    if (ph === 'catch') return [V(s * 0.72, W - 0.08, -2.6), V(s * 0.04, -0.2, -0.86)];
    if (ph === 'exit') return [V(s * 0.8, W - 0.08, -1.4), V(s * 0.2, -0.3, -0.66)];
    if (ph === 'air') return [V(s * 0.86, W + 0.3, -2.1), V(s * 0.08, -0.2, -0.8)];
    return [V(s * 0.72, W + 0.22, -2.5), V(s * 0.05, -0.2, -0.86)]; // rest, poised to catch
  };
  const bez = (a, m, b, u) => a.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(m, 2 * u * (1 - u)).addScaledVector(b, u * u);
  const curB = V(0.7, -0.82, -1.55), curT = V(0.04, -0.19, -0.76), fromB = curB.clone(), fromT = curT.clone();
  let side = 1, lastN = ctx.state.steps, prevSide = 1;
  const sL = V(-0.2, -0.32, -0.22), sR = V(0.2, -0.32, -0.22), u = V(0, 0, 0), Gl = V(0, 0, 0), Z = V(0, 0, 0), Y = V(0, 0, 0), c = V(0, 0, 0), w = V(0, 0, 0), fwdC = V(0, 0, -1), tmp = V(0, 0, 0), q = new THREE.Quaternion();
  let wasIn = false;
  return {
    group: grp,
    // k: 0..1 through one stroke (1 = resting); waterY: the water height in camera space
    update(k, t, waterY = -0.98) {
      const W = waterY, n = ctx.state.steps;
      if (n !== lastN) { lastN = n; prevSide = side; side = n % 2 ? 1 : -1; fromB.copy(curB); fromT.copy(curT); }
      const s = side;
      // switch sides over the bow (if needed) -> catch -> pull back alongside the hull -> lift out and swing forward
      const SW = 0.2, DR = 0.62;
      if (k >= 1) { const [b, tt] = pose('rest', s, W); curB.lerp(b, 0.1); curT.lerp(tt, 0.1); }
      else if (k < SW) { const e = ease(k / SW), [b, tt] = pose('catch', s, W); const mB = prevSide !== s ? V(0, W + 0.55, -1.6) : fromB.clone().lerp(b, 0.5).add(V(0, 0.1, 0)), mT = fromT.clone().lerp(tt, 0.5).add(V(0, 0.05, 0)); curB.copy(bez(fromB, mB, b, e)); curT.copy(bez(fromT, mT, tt, e)); }
      else if (k < DR) { const e = ease((k - SW) / (DR - SW)), [b0, t0] = pose('catch', s, W), [b1, t1] = pose('exit', s, W); curB.copy(b0.lerp(b1, e)); curT.copy(t0.lerp(t1, e)); }
      else { const e = ease((k - DR) / (1 - DR)), [b0, t0] = pose('exit', s, W), [bm, tm] = pose('air', s, W), [b1, t1] = pose('rest', s, W); curB.copy(bez(b0, bm, b1, e)); curT.copy(bez(t0, tm, t1, e)); }
      // the paddle: its axis from the blade up to the grip, the blade face square to the stroke
      u.subVectors(curT, curB).normalize();
      const bladeC = Gl.copy(curT).addScaledVector(u, -LP).clone();
      paddle.position.copy(bladeC);
      Z.copy(fwdC).addScaledVector(u, -fwdC.dot(u)).normalize(); c.crossVectors(u, Z).normalize();
      paddle.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(c, u, Z));
      // hands: the top hand caps the grip, the lower hand (stroke side) holds the shaft
      const top = s > 0 ? A.L : A.R, low = s > 0 ? A.R : A.L;
      Y.copy(Z); // fingers wrap forward over the grip
      w.copy(curT).addScaledVector(u, 0.035).addScaledVector(Y, -0.06);
      A.hold(top, s > 0 ? sL : sR, w, Y, tmp.copy(u).negate(), 1, V(-s * 0.5, -1, 0.2));
      Gl.copy(curT).addScaledVector(u, -0.46);
      const pn = V(0, 0, 0).copy(fwdC).addScaledVector(u, -fwdC.dot(u)).normalize(); // palm toward the shaft, from behind it
      Y.crossVectors(pn.clone().negate(), u).multiplyScalar(-s).normalize();
      w.copy(Gl).addScaledVector(pn, -0.045).addScaledVector(Y, -0.065);
      A.hold(low, s > 0 ? sR : sL, w, Y, pn, 1, V(s * 0.8, -1, 0.3));
      const inW = k > SW && k < DR;
      if (inW && !wasIn) { tmp.set(s * 0.7, W, -2.5); cam.localToWorld(tmp); splash.burst(tmp.x, tmp.y, tmp.z, 14, 1.2, 1.6); }
      if (!inW && wasIn) { tmp.set(s * 0.8, W, -1.5); cam.localToWorld(tmp); splash.burst(tmp.x, tmp.y, tmp.z, 8, 0.8, 1.2); }
      wasIn = inW;
      grp.rotation.z = Math.sin(t * 0.9) * 0.012; grp.position.y = Math.sin(t * 1.3) * 0.012;
    }
  };
}
