/* Kalima — the dhikr journey in real 3D (three.js).
   Two worlds share one engine: "sky" (cloud hopping high above a valley) and "lava" (stones across a lava canyon).
   Both end on a floating island with a doorway of light, then a garden. Built to Kalima.j3d.min.js and loaded on demand. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);

/* ---------- shared GLSL ---------- */
const NOISE = /* glsl */`
  float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec2 h2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += vn(p) * a; p = p * 2.03 + 17.1; a *= 0.5; } return s; }
  float fbm3(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { s += vn(p) * a; p = p * 2.03 + 17.1; a *= 0.5; } return s; }
  float ridged(vec2 p) { float s = 0.0, a = 0.55, w = 1.0; for (int i = 0; i < 5; i++) { float n = 1.0 - abs(vn(p) * 2.0 - 1.0); n *= n; s += n * a * w; w = clamp(n * 1.6, 0.0, 1.0); p = p * 2.1 + 9.3; a *= 0.5; } return s; }
  float vcx(float z) { return sin(z * 0.0021) * 22.0 + sin(z * 0.0007 + 1.0) * 30.0; }
  float rcx(float z) { return vcx(z) + sin(z * 0.006 + 2.0) * 16.0 + sin(z * 0.017) * 5.0; }
  float mpx(float z) { return sin(z * 0.06) * 1.0 + sin(z * 0.021) * 2.2; }
  float mrx(float z) { return mpx(z) + 11.0 + sin(z * 0.045) * 3.5; }
  float hSky0(vec2 p);
  float hSky(vec2 q) { return hSky0(q / 2.3) * 2.3; }
  float hSky0(vec2 p) {
    float av = abs(p.x - vcx(p.y));
    float h = -110.0 + vn(p * 0.012) * 4.0;
    h -= 5.5 * (1.0 - smoothstep(6.0, 13.0, abs(p.x - rcx(p.y))));
    h += smoothstep(80.0, 320.0, av) * (50.0 + ridged(p * 0.0034) * 250.0);
    h += smoothstep(35.0, 110.0, av) * fbm3(p * 0.02) * 14.0;
    return h;
  }
  float hLava(vec2 p) {
    float ax = abs(p.x) + (fbm3(p * 0.12) - 0.5) * 3.0;
    float wall = smoothstep(5.5, 8.5, ax);
    return -1.6 + wall * (5.0 + ridged(p * vec2(0.07, 0.045)) * 30.0 + vn(p * 0.5) * 3.0) * (1.0 + smoothstep(9.0, 40.0, ax) * 0.8);
  }
  float hMeadow(vec2 p) {
    float dp = abs(p.x - mpx(p.y)), dr = abs(p.x - mrx(p.y));
    float h = (sin(p.x * 0.045 + 1.3) * sin(p.y * 0.031) * 2.2 + sin(p.x * 0.11 + p.y * 0.05) * 0.8 + 3.0) * 0.5 * smoothstep(2.5, 20.0, dp);
    h += smoothstep(25.0, 90.0, abs(p.x)) * 9.0 * (0.6 + 0.4 * sin(p.y * 0.013 + p.x * 0.01));
    h -= 1.3 * (1.0 - smoothstep(2.2, 4.0, dr));
    return h;
  }
  float terrainH(vec2 p, float mode) { return mode < 0.5 ? hSky(p) : mode < 1.5 ? hLava(p) : mode < 2.5 ? hMeadow(p) : -40.0 + vn(p * 0.05) * 4.0; }
`;
const FOG = /* glsl */`
  uniform vec3 uFogCol; uniform float uFogD;
  vec3 applyFog(vec3 c, float dist) { float f = 1.0 - exp(-uFogD * uFogD * dist * dist); return mix(c, uFogCol, clamp(f, 0.0, 1.0)); }
`;
const OUT = /* glsl */`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

/* ---------- worlds ---------- */
const WORLDS = {
  sky: { mode: 0, light: new THREE.Vector3(0.55, 0.5, -0.67).normalize(), fog: lin(0.93, 0.85, 0.78), fogD: 0.00052, zen: lin(0.26, 0.45, 0.78), hor: lin(0.93, 0.85, 0.78), sunCol: lin(1.0, 0.86, 0.66), sun: new THREE.Vector3(-0.38, 0.09, 0.92).normalize(), sunI: 3.2, hemiS: lin(0.62, 0.74, 0.95), hemiG: lin(0.45, 0.40, 0.34), hemiI: 1.35, exp: 1.05, pitch: -0.23 },
  lava: { mode: 1, light: new THREE.Vector3(0.3, 0.8, -0.5).normalize(), fog: lin(0.16, 0.065, 0.045), fogD: 0.03, zen: lin(0.025, 0.02, 0.03), hor: lin(0.16, 0.065, 0.045), sunCol: lin(1.0, 0.62, 0.48), sun: new THREE.Vector3(-0.2, 0.6, 1).normalize(), sunI: 0.9, hemiS: lin(0.34, 0.22, 0.2), hemiG: lin(1.0, 0.40, 0.14), hemiI: 1.25, exp: 1.0, pitch: -0.19 },
  ice: { mode: 3, light: new THREE.Vector3(-0.3, 0.7, -0.6).normalize(), fog: lin(0.36, 0.42, 0.48), fogD: 0.014, zen: lin(0.14, 0.17, 0.22), hor: lin(0.36, 0.42, 0.48), sunCol: lin(0.85, 0.9, 1.0), sun: new THREE.Vector3(-0.3, 0.2, 1).normalize(), sunI: 1.4, hemiS: lin(0.55, 0.62, 0.72), hemiG: lin(0.2, 0.26, 0.3), hemiI: 1.4, exp: 1.05, pitch: -0.2 },
  meadow: { mode: 2, light: new THREE.Vector3(0.45, 0.6, -0.65).normalize(), fog: lin(0.80, 0.86, 0.90), fogD: 0.0075, zen: lin(0.24, 0.46, 0.82), hor: lin(0.80, 0.86, 0.90), sunCol: lin(1.0, 0.95, 0.85), sun: new THREE.Vector3(0.45, 0.42, 0.8).normalize(), sunI: 3.0, hemiS: lin(0.62, 0.76, 1.0), hemiG: lin(0.36, 0.42, 0.26), hemiI: 1.1, exp: 0.9, pitch: -0.1 }
};

/* ---------- textures ---------- */
function puffTexture() {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N), R = rng(7);
  const G = 16, grid = []; for (let i = 0; i < (G + 1) * (G + 1); i++) grid.push(R());
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), at = (a, b) => grid[((b % G + G) % G) * (G + 1) + ((a % G + G) % G)]; return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x / N * 2 - 1, dy = y / N * 2 - 1, r = Math.hypot(dx, dy);
    const n = vn(x / 16, y / 16) * 0.5 + vn(x / 8, y / 8) * 0.3 + vn(x / 4, y / 4) * 0.2;
    const v = (0.8 - r) + (n - 0.5) * 0.5, a = clamp(v / 0.45, 0, 1);
    const k = (y * N + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = Math.round(a * a * (3 - 2 * a) * 255);
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t;
}
function glowTexture(r, g2, b) {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${r},${g2},${b},1)`); gr.addColorStop(0.25, `rgba(${r},${g2},${b},.45)`); gr.addColorStop(1, `rgba(${r},${g2},${b},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, N, N); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- geometry helpers ---------- */
function paint(geo, fn) {
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { fn(c, p.getX(i), p.getY(i), p.getZ(i), i); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}
function lump(geo, amt, seed) {
  const p = geo.attributes.position, R = rng(seed), map = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!map.has(k)) map.set(k, 1 + (R() - 0.5) * amt);
    const s = map.get(k); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s);
  }
  geo.computeVertexNormals(); return geo;
}
function treeGeometry(seed, blossom) {
  const R = rng(seed), parts = [];
  const trunk = new THREE.CylinderGeometry(0.1, 0.19, 1.9, 7).toNonIndexed(); trunk.translate(0, 0.95, 0);
  parts.push(paint(trunk, (c, x, y) => c.copy(lin(0.33, 0.24, 0.17)).multiplyScalar(0.8 + y * 0.1)));
  const n = 4 + Math.floor(R() * 3);
  for (let i = 0; i < n; i++) {
    const r = 0.55 + R() * 0.4, b = lump(new THREE.IcosahedronGeometry(r, 2), 0.3, seed * 10 + i);
    const a = R() * Math.PI * 2, d = i === 0 ? 0 : 0.35 + R() * 0.35;
    b.translate(Math.cos(a) * d, 1.9 + (i === 0 ? 0.55 : R() * 0.7), Math.sin(a) * d);
    const base = blossom ? [lin(0.93, 0.62, 0.72), lin(0.99, 0.82, 0.88)] : [lin(0.20, 0.38, 0.13), lin(0.44, 0.62, 0.24)];
    const shade = R();
    parts.push(paint(b, (c, x, y) => { c.copy(base[0]).lerp(base[1], clamp((y - 1.6) / 1.6, 0, 1) * 0.8 + shade * 0.2); }));
  }
  const g = mergeGeometries(parts); g.computeVertexNormals(); return g;
}
function rockGeometry(seed, ice) {
  const g = new THREE.CylinderGeometry(1.25, 1.0, 0.6, 15, 3).toNonIndexed(), p = g.attributes.position, R = rng(seed);
  const rad = []; for (let k = 0; k < 15; k++) rad.push(0.82 + R() * 0.22);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), k = Math.round((a + Math.PI) / (Math.PI * 2) * 15) % 15;
    const s = rad[k] * (y > 0.29 ? 1 : 0.97); x *= s; z *= s * 0.85; if (y > 0.29) y += Math.sin(x * 3.1 + z * 2.3 + seed) * 0.04;
    p.setXYZ(i, x * 1.15, y, z);
  }
  g.computeVertexNormals();
  if (ice) return paint(g, (c, x, y) => { const v = 0.92 + Math.sin(x * 5.3 + y * 4.1) * 0.06; c.copy(y > 0.28 ? lin(0.92, 0.96, 1.0) : lin(0.55, 0.78, 0.9)).multiplyScalar(v); });
  return paint(g, (c, x, y) => { const v = 0.85 + Math.sin(x * 7.3 + y * 5.1) * 0.08; c.copy(y > 0.28 ? lin(0.62, 0.59, 0.56) : lin(0.36, 0.31, 0.28)).multiplyScalar(v); });
}

/* ---------- the engine ---------- */
export function create(root, opts) {
  const worldKey = opts.world === 'lava' || opts.world === 'ice' ? opts.world : 'sky', LAVA = worldKey === 'lava', ICE = worldKey === 'ice', LOW = LAVA || ICE;
  const canvas = document.createElement('canvas'); canvas.className = 'j3';
  root.insertBefore(canvas, root.firstChild);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const maxPR = Math.min(window.devicePixelRatio || 1, 2); let PR = maxPR;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(66, 1, 0.08, 6000); camera.rotation.order = 'YXZ';
  scene.fog = new THREE.FogExp2(0xffffff, 0.001);
  const sunL = new THREE.DirectionalLight(0xffffff, 3); scene.add(sunL); scene.add(sunL.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
  const T0 = performance.now();
  const U = { uT: { value: 0 }, uFogCol: { value: new THREE.Color() }, uFogD: { value: 0.001 }, uMode: { value: 0 }, uSun: { value: new THREE.Vector3() }, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color() }, uOff: { value: new THREE.Vector3() }, uSunV: { value: new THREE.Vector3() }, uLight: { value: new THREE.Vector3() } };

  /* sky dome */
  const skyMat = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 uZen, uHor, uSun, uSunCol; uniform float uMode, uT; varying vec3 vDir;
      ${NOISE}
      void main() {
        vec3 d = normalize(vDir); float e = max(d.y, 0.0);
        vec3 c = mix(uHor, uZen, pow(e, 0.42));
        float s = max(dot(d, uSun), 0.0);
        if (uMode < 0.5 || uMode > 1.5) {
          c += uSunCol * (pow(s, 6.0) * 0.35 + pow(s, 60.0) * 0.6) * (uMode < 0.5 ? 1.0 : 0.5);
          c = mix(c, vec3(1.6, 1.45, 1.25), smoothstep(0.9993, 0.9996, s));
          vec2 q = d.xz / (d.y + 0.12) * 1.4; float ci = fbm3(q * 0.9 + vec2(uT * 0.004, 0.0));
          c = mix(c, mix(vec3(1.0, 0.86, 0.78), vec3(1.0), uMode * 0.5), smoothstep(0.55, 0.85, ci) * 0.35 * smoothstep(0.02, 0.25, e));
        } else {
          c += vec3(0.5, 0.12, 0.03) * pow(1.0 - e, 8.0) * 0.6;
        }
        gl_FragColor = vec4(c, 1.0);
        ${OUT}
      }`
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), skyMat); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  /* terrain: a grid that follows the camera and is shaped on the GPU */
  const TW = 2600, TD = 3900;
  function grid(w, d, sx, sz, z0) {
    const nx = Math.round(w / sx), nz = Math.round(d / sz), g = new THREE.BufferGeometry(), pos = new Float32Array((nx + 1) * (nz + 1) * 3), idx = new Uint32Array(nx * nz * 6);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = (j * (nx + 1) + i) * 3; pos[k] = -w / 2 + i * sx; pos[k + 2] = z0 + j * sz; }
    let q = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, dd = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = dd; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.userData.sz = sz; return g;
  }
  const terrainMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
  terrainMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uT: U.uT, uMode: U.uMode, uOff: U.uOff });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uMode, uT; uniform vec3 uOff; varying vec3 vW; varying vec3 vNw;\n${NOISE}`)
      .replace('#include <beginnormal_vertex>', `
        vec2 wp = position.xz + uOff.xz; float e = uMode < 0.5 ? 5.0 : 0.6;
        float hc = terrainH(wp, uMode), hx = terrainH(wp + vec2(e, 0.0), uMode), hz = terrainH(wp + vec2(0.0, e), uMode);
        vec3 objectNormal = normalize(vec3(-(hx - hc) / e, 1.0, -(hz - hc) / e)); vNw = objectNormal;`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position.x, hc, position.z); vW = vec3(wp.x, hc, wp.y);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uMode, uT; varying vec3 vW; varying vec3 vNw;\n${NOISE}
        vec3 sr(float r, float g, float b) { return pow(vec3(r, g, b), vec3(2.2)); }
        vec3 skyGround(vec3 w0, vec3 n, float pw0) {
          vec3 w = w0 / 2.3; float pw = pw0 / 2.3;
          float slope = 1.0 - n.y, av = abs(w.x - vcx(w.z)), rd = abs(w.x - rcx(w.z));
          vec2 reg = floor(w.xz / 38.0 + vec2(0.0, floor(w.x / 38.0) * 0.5)); float ang = (h1(reg + 3.0) - 0.5) * 1.5; mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
          vec2 rw = rot * w.xz; vec2 fc = rw / vec2(6.5, 4.5) + vec2(vn(rw * 0.03) * 0.7, floor(rw.x / 6.5) * 0.37); vec2 fi = floor(fc), ff = fract(fc);
          float hf = h1(fi + 31.0);
          vec3 col = hf < 0.22 ? sr(0.56, 0.64, 0.30) : hf < 0.45 ? sr(0.40, 0.56, 0.26) : hf < 0.62 ? sr(0.76, 0.69, 0.40) : hf < 0.8 ? sr(0.30, 0.48, 0.22) : sr(0.64, 0.57, 0.34);
          col *= 0.86 + 0.28 * vn(w.xz * 0.8);
          float edge = min(min(ff.x, 1.0 - ff.x) * 6.5, min(ff.y, 1.0 - ff.y) * 4.5);
          col = mix(col, sr(0.24, 0.36, 0.16), (1.0 - smoothstep(0.1, 0.3 + pw * 1.5, edge)) * 0.6 * (1.0 - smoothstep(0.1, 0.4, pw)));
          if (hf > 0.9 && av < 60.0 && rd > 18.0) { vec2 hp = ff * vec2(6.5, 4.5) / 1.1, hc = floor(hp), hl = fract(hp); vec2 q = abs(hl - 0.5);
            if (h1(hc + fi * 3.0) > 0.35 && q.x < 0.32 && q.y < 0.22) col = hl.y < 0.5 ? sr(0.80, 0.34, 0.24) : sr(0.55, 0.20, 0.15); }
          float fm = smoothstep(0.56, 0.66, fbm3(w.xz * 0.02 + 3.0) + smoothstep(40.0, 110.0, av) * 0.5);
          // forest canopy: clumps of crowns, lit tops and dark gaps, seen from high above
          float cn = vn(w.xz * 1.6) * 0.5 + vn(w.xz * 3.7) * 0.3 + vn(w.xz * 0.5) * 0.2;
          vec3 fcol = mix(sr(0.09, 0.18, 0.08), mix(sr(0.22, 0.38, 0.15), sr(0.36, 0.52, 0.21), vn(w.xz * 0.2)), smoothstep(0.3, 0.7, cn));
          fcol = mix(fcol, mix(sr(0.17, 0.30, 0.12), sr(0.26, 0.40, 0.16), vn(w.xz * 0.2)), smoothstep(0.2, 0.6, pw));
          col = mix(col, fcol, fm);
          col = mix(col, sr(0.80, 0.74, 0.58), 1.0 - smoothstep(7.0, 8.0 + pw, rd));
          // mountains: forest low, rock where steep or high, snow on top
          float rock = smoothstep(0.32, 0.55, slope + vn(w.xz * 0.05) * 0.25) * smoothstep(-95.0, -60.0, w.y);
          col = mix(col, mix(sr(0.42, 0.40, 0.38), sr(0.56, 0.52, 0.48), vn(w.xz * 0.08)), rock);
          float snow = smoothstep(30.0, 60.0, w.y + vn(w.xz * 0.03) * 30.0) * (1.0 - smoothstep(0.45, 0.75, slope));
          col = mix(col, sr(0.96, 0.96, 0.98), snow);
          return col;
        }
        vec3 lavaGround(vec3 w, vec3 n) {
          float strata = vn(vec2(w.y * 1.6, w.z * 0.05 + w.x * 0.05)), grain = vn(w.xz * 2.2 + w.y * 1.3);
          vec3 col = mix(sr(0.17, 0.13, 0.12), sr(0.36, 0.28, 0.24), strata * 0.6 + grain * 0.4);
          col *= 0.75 + 0.35 * smoothstep(0.3, 0.9, n.y);
          return col;
        }
        vec3 meadowGround(vec3 w, vec3 n, float pw) {
          float dp = abs(w.x - mpx(w.z)), dr = abs(w.x - mrx(w.z));
          vec3 col = mix(sr(0.33, 0.47, 0.19), sr(0.50, 0.60, 0.27), fbm3(w.xz * 0.06));
          col = mix(col, sr(0.62, 0.62, 0.34), smoothstep(0.55, 0.8, vn(w.xz * 0.03)) * 0.35);
          col *= 0.8 + 0.4 * vn(w.xz * vec2(9.0, 3.0)) * (1.0 - smoothstep(0.03, 0.2, pw));
          vec2 fi = floor(w.xz * 2.0); float fl = h1(fi);
          if (fl > 0.955 && pw < 0.15 && dp > 1.3) { float d = length(fract(w.xz * 2.0) - 0.5); vec3 fc = fl > 0.992 ? sr(1.0, 0.86, 0.35) : fl > 0.984 ? sr(0.95, 0.75, 1.0) : sr(1.0, 0.98, 0.94); col = mix(col, fc, 1.0 - smoothstep(0.08, 0.16, d)); }
          col = mix(col, mix(sr(0.62, 0.53, 0.40), sr(0.72, 0.65, 0.53), vn(w.xz * 4.0)), 1.0 - smoothstep(0.85, 1.1 + pw, dp));
          col = mix(col, sr(0.80, 0.76, 0.60), 1.0 - smoothstep(3.0, 3.6, dr));
          return col;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 nw = normalize(vNw); float pw = length(fwidth(vW.xz));
        diffuseColor.rgb = uMode < 0.5 ? skyGround(vW, nw, pw) : uMode < 1.5 ? lavaGround(vW, nw) : meadowGround(vW, nw, pw);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (uMode > 0.5 && uMode < 1.5) { float g = exp(-max(vW.y, 0.0) * 1.1); totalEmissiveRadiance += vec3(1.0, 0.30, 0.06) * g * 0.9 * (0.85 + 0.25 * sin(uT * 1.7 + vW.z * 0.2)); }`);
  };
  const terrainBig = new THREE.Mesh(grid(TW, TD, 13, 13, -260), terrainMat), terrainFine = new THREE.Mesh(grid(320, 720, 1.6, 2, -40), terrainMat);
  [terrainBig, terrainFine].forEach((m) => { m.frustumCulled = false; scene.add(m); });
  let terrain = LOW ? terrainFine : terrainBig;

  /* water: the valley river, the garden stream, or the lava itself */
  const waterMat = new THREE.ShaderMaterial({
    uniforms: U, transparent: false, fog: false,
    vertexShader: `uniform vec3 uOff; varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, uMode; uniform vec3 uSun, uZen, uHor, uSunCol; varying vec3 vW;
      ${NOISE}${FOG}
      vec3 lava(vec2 w, float dist) {
        vec2 uv = w * 1.25; uv += (vec2(fbm3(uv * 0.35), fbm3(uv * 0.35 + 7.0)) - 0.5) * 1.4; vec2 n = floor(uv), f = fract(uv); float d1 = 8.0, d2 = 8.0, pool = 0.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = h2(n + g); o = 0.5 + 0.42 * sin(uT * 0.25 + 6.2831 * o); vec2 r = g + o - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; pool = h1(n + g); } else if (d < d2) d2 = d; }
        float edge = sqrt(d2) - sqrt(d1), soft = mix(0.035, 0.3, clamp(dist / 40.0, 0.0, 1.0));
        float crack = 1.0 - smoothstep(0.0, soft, edge), heat = 0.65 + 0.35 * sin(uT * 1.3 + fbm3(uv * 0.35) * 6.0);
        vec3 rock = mix(vec3(0.012, 0.008, 0.007), vec3(0.05, 0.025, 0.018), fbm3(uv * 1.7)) * (0.7 + 0.6 * (1.0 - sqrt(d1)));
        vec3 hot = mix(vec3(1.3, 0.24, 0.03), vec3(2.0, 0.85, 0.2), crack * heat);
        vec3 col = mix(rock, hot, crack * (0.75 + 0.25 * heat));
        if (pool > 0.9) col = mix(col, mix(vec3(1.4, 0.32, 0.04), vec3(2.0, 0.9, 0.22), 0.5 + 0.5 * sin(uT * 2.0 + uv.x)), (1.0 - smoothstep(0.15, 0.6, sqrt(d1))) * 0.9);
        col += vec3(0.6, 0.12, 0.02) * clamp(dist / 40.0, 0.0, 1.0) * 0.4;
        return col;
      }
      void main() {
        vec3 v = cameraPosition - vW; float dist = length(v); v /= dist; vec3 col;
        if (uMode > 0.5 && uMode < 1.5) col = lava(vW.xz, dist);
        else {
          float k = uMode < 0.5 ? 0.25 : uMode > 2.5 ? 0.3 : 1.6;
          vec2 g = vec2(vn(vW.xz * k + vec2(uT * 0.5, uT * 0.3)) - 0.5, vn(vW.xz * k * 1.3 - vec2(uT * 0.4, -uT * 0.2)) - 0.5);
          float wv = uMode > 2.5 ? 1.1 : 0.35; vec3 n = normalize(vec3(g.x * wv, 1.0, g.y * wv));
          vec3 r = reflect(-v, n); float fr = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
          vec3 skyc = mix(uHor, uZen, pow(max(r.y, 0.0), 0.42));
          vec3 deep = uMode < 0.5 ? vec3(0.03, 0.12, 0.14) : uMode > 2.5 ? vec3(0.012, 0.03, 0.045) : vec3(0.04, 0.22, 0.24);
          col = mix(deep, skyc, fr) + uSunCol * pow(max(dot(r, uSun), 0.0), 220.0) * 3.0;
          if (uMode > 2.5) { float fo = vn(vW.xz * 0.9 + vec2(uT * 0.4, uT * 0.25)) * vn(vW.xz * 0.23 - uT * 0.1); col += vec3(0.5, 0.58, 0.62) * smoothstep(0.42, 0.6, fo); }
        }
        gl_FragColor = vec4(applyFog(col, dist), 1.0);
        ${OUT}
      }`
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(TW, TD, 1, 1).rotateX(-Math.PI / 2), waterMat); water.frustumCulled = false; scene.add(water);

  /* a layer of low cloud between you and the valley */
  const layerMat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT; uniform vec3 uSunCol; varying vec3 vW; ${NOISE}${FOG}
      void main() {
        float d = fbm(vW.xz * 0.0024 + vec2(uT * 0.003, 0.0)); float a = smoothstep(0.5, 0.72, d);
        float dist = length(cameraPosition - vW);
        vec3 c = mix(vec3(0.62, 0.66, 0.76), vec3(1.05, 1.0, 0.95) + uSunCol * 0.1, smoothstep(0.5, 0.85, d));
        gl_FragColor = vec4(applyFog(c, dist), a * 0.85 * (1.0 - smoothstep(2200.0, 3200.0, dist)));
        ${OUT}
      }`
  });
  const layer = new THREE.Mesh(new THREE.PlaneGeometry(TW * 1.4, TD, 1, 1).rotateX(-Math.PI / 2), layerMat); layer.frustumCulled = false; layer.renderOrder = 1; scene.add(layer);

  /* cumulus clouds: soft lit puffs, sorted back to front each frame */
  const MAXP = 3000;
  const pg = new THREE.InstancedBufferGeometry(); pg.index = new THREE.PlaneGeometry(1, 1).index; pg.setAttribute('position', new THREE.PlaneGeometry(1, 1).attributes.position);
  const iPos = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const iDat = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4).setUsage(THREE.DynamicDrawUsage);
  pg.setAttribute('iPos', iPos); pg.setAttribute('iDat', iDat); pg.instanceCount = 0;
  const puffMat = new THREE.ShaderMaterial({
    uniforms: Object.assign({ uTex: { value: puffTexture() } }, U), transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute vec3 iPos; attribute vec4 iDat; varying vec2 vUv; varying vec4 vD; varying float vDist;
      void main() { vec4 mv = viewMatrix * vec4(iPos, 1.0); float c = cos(iDat.y), s = sin(iDat.y);
        vec2 q = mat2(c, -s, s, c) * position.xy; mv.xy += q * iDat.x; vUv = position.xy + 0.5; vD = iDat; vDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uSunV, uSunCol; varying vec2 vUv; varying vec4 vD; varying float vDist; ${FOG}
      void main() {
        float a = texture2D(uTex, vUv).a; if (a < 0.01) discard;
        vec2 p = vUv * 2.0 - 1.0; vec3 n = normalize(vec3(p, sqrt(max(0.0, 1.0 - dot(p, p))) + 0.25));
        float lit = clamp(dot(n, uSunV) * 0.5 + 0.5, 0.0, 1.0);
        float k = clamp(vD.z * 0.7 + (lit - 0.55) * 1.3 + 0.1, 0.0, 1.0);
        vec3 c = mix(vec3(0.44, 0.50, 0.66), vec3(1.12, 1.08, 1.02), smoothstep(0.05, 0.95, k)) + uSunCol * pow(lit, 5.0) * 0.22 * (0.3 + vD.z);
        float near = smoothstep(0.15, 1.2, vDist);
        gl_FragColor = vec4(applyFog(c, vDist), a * vD.w * near);
        ${OUT}
      }`
  });
  const puffs = new THREE.Mesh(pg, puffMat); puffs.frustumCulled = false; puffs.renderOrder = 3; scene.add(puffs);

  /* game constants (same rules as the flat version, in 3D units) */
  const SPW = LOW ? 2.6 : 3.3, KX = SPW / 1.55;
  let target = Math.max(1, opts.target || 100);
  const pathX = (i) => (Math.sin(i * 0.9) * 0.45 + Math.sin(i * 0.31 + 1) * 0.35) * KX * clamp((target - 1 - i) / 6, 0, 1);
  const islandFront = () => target * SPW - 0.9, ISL_Y = 0.55;
  const gateZ = () => islandFront() + 5.2;

  /* clouds to stand on, clouds around, clouds far away */
  // a cumulus: flat base, domed top, bigger puffs in the middle
  function cluster(seed, n, rx, ry, rz, size) {
    const R = rng(seed), a = [];
    for (let i = 0; i < n; i++) {
      const u = R() * Math.PI * 2, r = Math.sqrt(R());
      const y = (1 - r * r) * ry * (0.55 + R() * 0.6) - ry * 0.25;
      a.push([Math.cos(u) * r * rx, y, Math.sin(u) * r * rz, size * (0.7 + R() * 0.5) * (1.15 - r * 0.45), R() * 6.28, clamp((y + ry * 0.35) / (ry * 1.2), 0, 1)]);
    }
    return a;
  }
  const stepCache = new Map();
  const stepCloud = (i) => { if (!stepCache.has(i)) stepCache.set(i, cluster(1000 + i, 40, 1.35, 0.62, 1.0, 0.78)); return stepCache.get(i); };
  const ambCache = new Map();
  function ambient(k) {
    if (ambCache.has(k)) return ambCache.get(k);
    const R = rng(5000 + k), list = [];
    for (let m = 0; m < 3; m++) {
      const side = R() < 0.5 ? -1 : 1, far = m === 2;
      const x = side * (far ? 50 + R() * 170 : 16 + R() * 42), y = far ? -18 - R() * 34 : -10 - R() * 24, s = far ? 18 + R() * 20 : 7 + R() * 7;
      list.push({ x, y, s, z: k * 14 + R() * 10, pts: cluster(7000 + k * 3 + m, far ? 14 : 16, s, s * 0.5, s * 0.75, s * 0.62) });
    }
    ambCache.set(k, list); return list;
  }
  const order = new Uint16Array(MAXP), depth = new Float32Array(MAXP), raw = new Float32Array(MAXP * 8);
  const vm = new THREE.Matrix4();
  function buildPuffs(cam, t) {
    if (LOW || phase === 'meadow') { pg.instanceCount = 0; return; }
    let n = 0; vm.copy(camera.matrixWorldInverse); const e = vm.elements;
    const push = (x, y, z, s, rot, shade, alpha) => {
      if (n >= MAXP) return; const vz = e[2] * x + e[6] * y + e[10] * z + e[14]; if (vz > s) return;
      const o = n * 8; raw[o] = x; raw[o + 1] = y; raw[o + 2] = z; raw[o + 3] = s; raw[o + 4] = rot; raw[o + 5] = shade; raw[o + 6] = alpha; depth[n] = vz; order[n] = n; n++;
    };
    const first = Math.max(0, Math.floor(pos) - 1), last = Math.min(target - 1, Math.floor(pos) + 40);
    for (let i = first; i <= last; i++) {
      const cz = i * SPW, cx = pathX(i), bob = Math.sin(t * 1.3 + i) * 0.03;
      for (const p of stepCloud(i)) push(cx + p[0], -0.45 + p[1] + bob, cz + p[2], p[3], p[4] + t * 0.02, p[5], 1);
    }
    const k0 = Math.floor(cam.z / 14) - 1, k1 = k0 + Math.min(110, Math.ceil((target * SPW + 60 - cam.z) / 14) + 30);
    for (let k = k0; k <= k1; k++) ambient(k).forEach((c, m) => {
      if (c.z < cam.z - 30 || c.z - cam.z > (m === 2 ? 1500 : 360) || (m === 2 && k % 2)) return;
      const drift = Math.sin(t * 0.05 + k) * 2;
      for (const p of c.pts) push(c.x + p[0] + drift, c.y + p[1], c.z + p[2], p[3], p[4], p[5], 1);
    });
    const ord = Array.prototype.slice.call(order, 0, n).sort((a, b) => depth[a] - depth[b]);
    const P = iPos.array, D = iDat.array;
    for (let j = 0; j < n; j++) { const o = ord[j] * 8; P[j * 3] = raw[o]; P[j * 3 + 1] = raw[o + 1]; P[j * 3 + 2] = raw[o + 2]; D[j * 4] = raw[o + 3]; D[j * 4 + 1] = raw[o + 4]; D[j * 4 + 2] = raw[o + 5]; D[j * 4 + 3] = raw[o + 6]; }
    pg.instanceCount = n; iPos.needsUpdate = true; iDat.needsUpdate = true;
    iPos.addUpdateRange(0, n * 3); iDat.addUpdateRange(0, n * 4);
  }

  /* lava stones */
  const rockGeos = [0, 1, 2, 3].map((i) => rockGeometry(11 + i, ICE));
  const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: ICE ? 0.35 : 0.92, flatShading: true });
  if (LAVA) rockMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLy = position.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying float vLy;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.32, 0.06) * (1.0 - smoothstep(-0.3, 0.15, vLy)) * 0.9;');
  };
  const stones = []; if (LOW) for (let k = 0; k < 34; k++) { const m = new THREE.Mesh(rockGeos[k % 4], rockMat); m.visible = false; scene.add(m); stones.push(m); }
  function placeStones(t) {
    if (!LOW) return; const first = Math.max(0, Math.floor(pos) - 1);
    stones.forEach((m, k) => { const i = first + k; if (i > target - 1 || phase === 'meadow') { m.visible = false; return; } m.visible = true; m.geometry = rockGeos[i % 4]; m.position.set(pathX(i), 0.05 + Math.sin(t * 1.1 + i) * 0.015, i * SPW); m.rotation.y = i * 1.7; });
  }

  /* embers rising from the lava */
  const EN = 160, emb = new Float32Array(EN * 3), embV = new Float32Array(EN * 4);
  const embG = new THREE.BufferGeometry(); embG.setAttribute('position', new THREE.BufferAttribute(emb, 3));
  const embMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(60.0 / -mv.z, 1.5, 9.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `void main() { vec2 p = gl_PointCoord - 0.5; float a = 1.0 - smoothstep(0.1, 0.5, length(p)); gl_FragColor = vec4(vec3(3.0, 1.2, 0.3) * a, a); }` });
  const embers = new THREE.Points(embG, embMat); embers.frustumCulled = false; embers.visible = LAVA; scene.add(embers);
  function moveEmbers(cam, dt) {
    if (!LAVA || phase === 'meadow') { embers.visible = false; return; } embers.visible = true;
    for (let i = 0; i < EN; i++) {
      if (embV[i * 4 + 3] <= 0 || emb[i * 3 + 2] < cam.z) { emb[i * 3] = cam.x + (Math.random() - 0.5) * 12; emb[i * 3 + 1] = Math.random() * 0.5; emb[i * 3 + 2] = cam.z + 1 + Math.random() * 30; embV[i * 4] = (Math.random() - 0.5) * 0.3; embV[i * 4 + 1] = 0.5 + Math.random() * 1.2; embV[i * 4 + 2] = (Math.random() - 0.5) * 0.2; embV[i * 4 + 3] = 1 + Math.random() * 2.5; }
      emb[i * 3] += embV[i * 4] * dt; emb[i * 3 + 1] += embV[i * 4 + 1] * dt; emb[i * 3 + 2] += embV[i * 4 + 2] * dt; embV[i * 4 + 3] -= dt;
    }
    embG.attributes.position.needsUpdate = true;
  }
  // rain over the stormy sea
  const RN = ICE ? 700 : 1, rainP = new Float32Array(RN * 3), rainG = new THREE.BufferGeometry(); rainG.setAttribute('position', new THREE.BufferAttribute(rainP, 3));
  const rain = new THREE.Points(rainG, new THREE.PointsMaterial({ color: 0xc8d4e0, size: 0.05, transparent: true, opacity: 0.55, depthWrite: false })); rain.frustumCulled = false; rain.visible = ICE; scene.add(rain);
  for (let i = 0; i < RN; i++) { rainP[i * 3] = (Math.random() - 0.5) * 16; rainP[i * 3 + 1] = Math.random() * 14 - 2; rainP[i * 3 + 2] = Math.random() * 18 - 2; }
  function moveRain(cx, cy, cz, dt) {
    if (!ICE) return; rain.visible = phase !== 'meadow';
    for (let i = 0; i < RN; i++) { rainP[i * 3 + 1] -= 14 * dt; rainP[i * 3] -= 2 * dt; if (rainP[i * 3 + 1] < -1 || rainP[i * 3 + 2] < cz - 2) { rainP[i * 3] = cx + (Math.random() - 0.5) * 16; rainP[i * 3 + 1] = cy + 8 + Math.random() * 6; rainP[i * 3 + 2] = cz - 1 + Math.random() * 18; } }
    rainG.attributes.position.needsUpdate = true;
  }
  const bursts = [];
  function burst(x, z) {
    if (LAVA) { for (let k = 0; k < 14; k++) { const i = (Math.random() * EN) | 0; emb[i * 3] = x + (Math.random() - 0.5) * 1.4; emb[i * 3 + 1] = 0; emb[i * 3 + 2] = z + (Math.random() - 0.5); embV[i * 4] = (Math.random() - 0.5); embV[i * 4 + 1] = 1.2 + Math.random() * 2; embV[i * 4 + 3] = 0.8 + Math.random(); } }
    else bursts.push({ x, z, t0: performance.now() });
  }

  /* glow sprites */
  const warmGlow = glowTexture(255, 214, 150), lavaGlow = glowTexture(255, 120, 40);
  const sprite = (tex, s, add) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); m.scale.setScalar(s); return m; };
  const puffSprites = []; for (let k = 0; k < 10; k++) { const s = sprite(glowTexture(255, 255, 255), 1, false); s.material.opacity = 0; scene.add(s); puffSprites.push(s); }
  const horizonGlow = sprite(lavaGlow, 60, true); horizonGlow.visible = LAVA; scene.add(horizonGlow);

  /* the floating island with its doorway */
  const island = new THREE.Group(); scene.add(island);
  {
    const R = rng(91), RAD = 8.5;
    const rock = new THREE.ConeGeometry(RAD, LOW ? 6 : 20, 30, 10, true).toNonIndexed(); rock.rotateX(Math.PI); rock.translate(0, LOW ? -3 : -10, 0);
    const rp = rock.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), n = 1 + Math.sin(x * 1.3 + y * 0.7) * 0.08 + Math.sin(z * 1.9 - y * 1.1) * 0.07; rp.setXYZ(i, x * n, y > -0.01 ? 0 : y, z * n); }
    rock.computeVertexNormals();
    paint(rock, (c, x, y) => c.copy(lin(0.62, 0.48, 0.36)).lerp(lin(0.36, 0.28, 0.24), clamp(-y / (LOW ? 6 : 16), 0, 1)).multiplyScalar(0.85 + Math.sin(x * 5 + y * 3) * 0.1));
    island.add(new THREE.Mesh(rock, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, emissive: LAVA ? 0x401004 : 0x000000 })));
    const top = new THREE.CircleGeometry(RAD * 1.02, 48, 0, Math.PI * 2); top.rotateX(-Math.PI / 2);
    const tp = top.attributes.position; for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i), r = Math.hypot(x, z) / RAD; tp.setY(i, Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.12 - Math.pow(r, 6) * 0.35); }
    top.computeVertexNormals();
    paint(top, (c, x, y, z) => c.copy(lin(0.30, 0.52, 0.18)).lerp(lin(0.46, 0.66, 0.24), 0.5 + 0.5 * Math.sin(x * 1.7 + z * 1.3)));
    island.add(new THREE.Mesh(top, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })));
    const treeGeos = [treeGeometry(3, false), treeGeometry(5, false), treeGeometry(8, false), treeGeometry(13, !LAVA)];
    const tmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    for (let k = 0; k < 26; k++) {
      const side = k % 2 ? 1 : -1, x = side * (1.9 + R() * 5.6), zl = -6.8 + R() * 13;
      if (Math.hypot(x, zl) > 7.6 || (Math.abs(x) < 2.7 && zl < -1.2)) continue;
      const tr = new THREE.Mesh(treeGeos[k % 4], tmat); tr.position.set(x, 0, zl); tr.scale.setScalar(0.9 + R() * 0.7); tr.rotation.y = R() * 6; island.add(tr);
    }
    // the doorway: a stone arch filled with light
    const shp = new THREE.Shape(); shp.moveTo(-1.55, 0); shp.lineTo(-1.55, 2.5); shp.absarc(0, 2.5, 1.55, Math.PI, 0, true); shp.lineTo(1.55, 0); shp.lineTo(-1.55, 0);
    const hole = new THREE.Path(); hole.moveTo(-1.0, 0); hole.lineTo(1.0, 0); hole.lineTo(1.0, 2.5); hole.absarc(0, 2.5, 1.0, 0, Math.PI, false); hole.lineTo(-1.0, 0); shp.holes.push(hole);
    const arch = new THREE.ExtrudeGeometry(shp, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 24 });
    arch.translate(0, 0, -0.35);
    const gate = new THREE.Group(); gate.add(new THREE.Mesh(arch, new THREE.MeshStandardMaterial({ color: lin(0.88, 0.83, 0.74), roughness: 0.75 })));
    const inner = new THREE.Shape(); inner.moveTo(-1.0, 0); inner.lineTo(1.0, 0); inner.lineTo(1.0, 2.5); inner.absarc(0, 2.5, 1.0, 0, Math.PI, false); inner.lineTo(-1.0, 0);
    const light = new THREE.Mesh(new THREE.ShapeGeometry(inner, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.6, 1.7), fog: false, side: THREE.DoubleSide })); gate.add(light);
    const halo = sprite(warmGlow, 9, true); halo.position.set(0, 2.2, -0.6); gate.add(halo);
    gate.userData.halo = halo;
    island.add(gate); island.userData.gate = gate;
    const pl = new THREE.PointLight(0xffd9a0, 6, 14, 1.6); pl.position.set(0, 2, 0.5); gate.add(pl);
    // a waterfall off the right edge
    const wfMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uT; varying vec2 vUv; float h(float x) { return fract(sin(x * 91.7) * 4375.5); }
        void main() { float col = floor(vUv.x * 14.0); float s = fract(vUv.y * 3.0 + uT * (0.9 + h(col) * 0.5) + h(col + 3.0));
          float a = (0.55 + 0.45 * smoothstep(0.6, 1.0, s)) * smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * smoothstep(0.0, 0.5, vUv.y);
          gl_FragColor = vec4(vec3(0.85, 0.94, 1.0) * (0.9 + 0.3 * s), a * 0.9); }` });
    const wf = new THREE.Mesh(new THREE.PlaneGeometry(2.6, LOW ? 6 : 24), wfMat); wf.position.set(RAD * 0.62, LOW ? -3 : -12, -RAD * 0.5); wf.rotation.y = -0.9; island.add(wf);
  }
  const placeIsland = () => { island.position.set(0, ISL_Y, islandFront() + 8.5); };
  placeIsland();

  /* the garden: trees along the path */
  const mTrees = new THREE.Group(); scene.add(mTrees); mTrees.visible = false;
  {
    const geos = [treeGeometry(21, false), treeGeometry(23, false), treeGeometry(29, false), treeGeometry(31, true)], mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    const R = rng(77), per = geos.map(() => []);
    const mpx = (z) => Math.sin(z * 0.06) * 1.0 + Math.sin(z * 0.021) * 2.2, mrx = (z) => mpx(z) + 11 + Math.sin(z * 0.045) * 3.5;
    const hM = (x, z) => { const dp = Math.abs(x - mpx(z)); const s = clamp((dp - 2.5) / 17.5, 0, 1), ss = s * s * (3 - 2 * s); let h = (Math.sin(x * 0.045 + 1.3) * Math.sin(z * 0.031) * 2.2 + Math.sin(x * 0.11 + z * 0.05) * 0.8 + 3) * 0.5 * ss; const q = clamp((Math.abs(x) - 25) / 65, 0, 1); h += q * q * (3 - 2 * q) * 9 * (0.6 + 0.4 * Math.sin(z * 0.013 + x * 0.01)); return h; };
    for (let k = 0; k < 260; k++) {
      const z = -10 + k * 1.7 + R() * 1.5, side = R() < 0.5 ? -1 : 1;
      let x = mpx(z) + side * (3 + Math.pow(R(), 1.5) * 26);
      if (Math.abs(x - mrx(z)) < 4.5) x += side * 6;
      per[(k % 7 === 0) ? 3 : k % 3].push([x, hM(x, z), z, 0.9 + R() * 0.8, R() * 6]);
    }
    const o = new THREE.Object3D();
    per.forEach((list, gi) => { const im = new THREE.InstancedMesh(geos[gi], mat, list.length); list.forEach((p, i) => { o.position.set(p[0], p[1] - 0.1, p[2]); o.scale.setScalar(p[3]); o.rotation.y = p[4]; o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); mTrees.add(im); });
  }

  /* birds */
  const birdGeo = new THREE.BufferGeometry(); birdGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0.25, -1, 0, -0.1, 0, 0, -0.2, 0, 0, 0.25, 0, 0, -0.2, 1, 0, -0.1]), 3));
  const birdMat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: `uniform float uT; void main() { vec3 p = position; float ph = uT * 7.0 + float(gl_InstanceID) * 2.3; p.y += abs(p.x) * sin(ph) * 0.7; p.x *= 1.0 - abs(sin(ph)) * 0.15; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(p, 1.0); }`,
    fragmentShader: `void main() { gl_FragColor = vec4(0.10, 0.11, 0.14, 1.0); }` });
  const birds = new THREE.InstancedMesh(birdGeo, birdMat, 9); birds.frustumCulled = false; birds.visible = !LOW; scene.add(birds);
  const bo = new THREE.Object3D();
  function moveBirds(cam, t) {
    if (LOW || phase === 'meadow') { birds.visible = false; return; } birds.visible = true;
    for (let i = 0; i < 9; i++) {
      const R = rng(i + 40), dir = R() < 0.5 ? -1 : 1, span = 120, sp = 3 + R() * 3;
      const x = cam.x + ((((R() * span + t * sp * dir) % span) + span) % span - span / 2);
      bo.position.set(x, 4 + R() * 14 + Math.sin(t * 0.6 + i) * 0.6, cam.z + 30 + R() * 90); bo.rotation.set(0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0); bo.scale.setScalar(0.5 + R() * 0.3);
      bo.updateMatrix(); birds.setMatrixAt(i, bo.matrix);
    }
    birds.instanceMatrix.needsUpdate = true;
  }

  /* fade to light on arrival */
  const veil = document.createElement('div'); veil.className = 'j3-veil'; root.insertBefore(veil, canvas.nextSibling);

  /* world switching */
  let applied = null;
  function applyWorld(key) {
    if (applied === key) return; applied = key; const w = WORLDS[key];
    U.uMode.value = w.mode; U.uFogCol.value.copy(w.fog); U.uFogD.value = w.fogD; U.uZen.value.copy(w.zen); U.uHor.value.copy(w.hor); U.uSunCol.value.copy(w.sunCol); U.uSun.value.copy(w.sun); U.uLight.value.copy(w.light);
    scene.fog.color.copy(w.fog); scene.fog.density = w.fogD;
    sunL.color.copy(w.sunCol); sunL.intensity = w.sunI; hemi.color.copy(w.hemiS); hemi.groundColor.copy(w.hemiG); hemi.intensity = w.hemiI;
    renderer.toneMappingExposure = w.exp;
    layer.visible = key === 'sky';
    terrain = key === 'sky' ? terrainBig : terrainFine; terrainBig.visible = key === 'sky'; terrainFine.visible = key !== 'sky';
    water.position.y = key === 'sky' ? -258 : key === 'lava' || key === 'ice' ? 0 : -0.55;
    island.visible = key !== 'meadow'; mTrees.visible = key === 'meadow';
  }

  /* state (mirrors the flat journey) */
  let count = 0, pos = 0, jump = null, offY = 0, velY = 0, shake = 0, phase = 'lava', fade = 0, meadowZ = 0, arrivedAt = 0;
  let W = 0, H = 0;
  function size() {
    const r = root.getBoundingClientRect(); W = Math.max(2, r.width); H = Math.max(2, r.height);
    renderer.setPixelRatio(PR); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  size(); addEventListener('resize', size);

  // feet
  const feet = opts.feet || null; let feetLit = null, walk = 0;
  function moveFeet(t, dt) {
    if (!feet) return;
    const lit = phase === 'lava' && LAVA; if (lit !== feetLit && opts.drawShoe) { feetLit = lit; feet.forEach((f) => opts.drawShoe(f, lit)); }
    const k = jump ? clamp((performance.now() - jump.t0) / jump.dur, 0, 1) : 0, tuck = Math.sin(k * Math.PI), land = clamp(-offY * 2.5, -0.2, 0.25);
    let lw = 0, rw = 0; if (phase === 'meadow') { walk += dt * 3.2; lw = Math.max(0, Math.sin(walk)); rw = Math.max(0, Math.sin(walk + Math.PI)); }
    const sway = Math.sin(t * 1.1) * 1.5;
    feet[0].style.transform = `translate(${sway - tuck * 6}px, ${tuck * 46 - land * 10 - lw * 14}px) rotate(${-7 - tuck * 6}deg) scale(${1 - tuck * 0.06 + lw * 0.04})`;
    feet[1].style.transform = `translate(${sway + tuck * 6}px, ${tuck * 52 - land * 10 - rw * 14}px) rotate(${7 + tuck * 6}deg) scale(${1 - tuck * 0.06 + rw * 0.04}) scaleX(-1)`;
  }

  let raf = 0, live = true, prevT = 0, dtAvg = 16.7, nF = 0, lastNow = 0, needSize = false;
  const sunV = new THREE.Vector3();
  function frame(now) {
    if (!live) return; raf = requestAnimationFrame(frame); if (document.hidden) { lastNow = 0; return; }
    if (needSize) { needSize = false; size(); }
    const t = (now - T0) / 1000, dt = Math.min(0.05, prevT ? t - prevT : 0.016); prevT = t; U.uT.value = t;
    let lift = 0;
    if (jump) {
      const k = clamp((now - jump.t0) / jump.dur, 0, 1); pos = lerp(jump.from, jump.to, ease(k)); lift = Math.sin(k * Math.PI) * 0.75;
      if (k >= 1) { jump = null; velY = -1.1; shake = 1; if (phase === 'lava') { const i = Math.round(pos); if (i < target) burst(pathX(i), i * SPW); } }
    }
    velY += (-60 * offY - 9 * velY) * dt; offY += velY * dt; shake = Math.max(0, shake - dt * 4);
    if (fade > 0) {
      fade = Math.max(0, fade - dt / 1.8);
      if (fade <= 0.5 && phase !== 'meadow') { phase = 'meadow'; meadowZ = 0; arrivedAt = performance.now(); }
      veil.style.opacity = (fade > 0.5 ? (1 - fade) * 2 : fade * 2).toFixed(3);
    } else if (veil.style.opacity !== '0') veil.style.opacity = '0';
    applyWorld(phase === 'meadow' ? 'meadow' : worldKey);

    const w = WORLDS[applied];
    const p = pos + (fade > 0.5 ? ease((1 - fade) * 2) * 2.0 : 0), i = Math.floor(p), f = p - i;
    let cx = lerp(pathX(i), pathX(i + 1), f) * 0.8, cz = p * SPW - 1.6;
    const groundY = lerp(LOW ? 0.35 : 0, ISL_Y, clamp(pos - (target - 1), 0, 1));
    let cy = 1.65 + groundY + lift + offY * 1.2, pitch = w.pitch + lift * 0.05 + offY * 0.06, yaw = 0;
    if (phase === 'meadow') {
      cz = meadowZ + (pos - target) * 2 + (performance.now() - (arrivedAt || performance.now())) / 1000 * 0.45;
      const mpx = (z) => Math.sin(z * 0.06) * 1.0 + Math.sin(z * 0.021) * 2.2; cx = mpx(cz); yaw = -Math.atan2(mpx(cz + 4) - cx, 4) * 0.8;
      cy = 1.65 + lift * 0.5 + offY;
    } else yaw = -Math.atan2(pathX(i + 2) - pathX(i), SPW * 2) * 0.25;
    camera.position.set(cx + (Math.random() - 0.5) * 0.02 * shake, cy, cz);
    camera.rotation.set(pitch, Math.PI + yaw, 0);
    camera.updateMatrixWorld();

    // follow the camera with the ground, water, cloud layer and sky
    const SZ = terrain.geometry.userData.sz, oz = Math.floor(cz / SZ) * SZ; U.uOff.value.set(0, 0, oz); terrain.position.set(0, 0, oz);
    water.position.x = 0; water.position.z = cz + TD / 2 - 260; layer.position.set(0, -120, cz + TD / 2 - 260); sky.position.copy(camera.position);
    sunL.position.copy(camera.position).addScaledVector(U.uLight.value, 100); sunL.target.position.copy(camera.position);
    sunV.copy(U.uLight.value).add(new THREE.Vector3(0, 1.6, 0)).normalize().transformDirection(camera.matrixWorldInverse); U.uSunV.value.copy(sunV);
    horizonGlow.position.set(0, 4, cz + 55);
    const gate = island.userData.gate; gate.position.set(0, 0, gateZ() - island.position.z);
    const glow = clamp(1 - (gateZ() - cz - 2) / 12, 0, 1) * 0.5 + (fade > 0 ? 0.5 : 0);
    gate.userData.halo.scale.setScalar(7 + glow * 6 + Math.sin(t * 2) * 0.3);

    buildPuffs({ x: cx, z: cz }, t); placeStones(t); moveEmbers({ x: cx, z: cz }, dt); moveBirds({ x: cx, z: cz }, t); moveRain(cx, cy, cz, dt);
    // landing puffs of cloud
    for (let k = 0; k < puffSprites.length; k++) {
      const s = puffSprites[k], b = bursts[bursts.length - 1 - (k >> 1)];
      if (!b) { s.material.opacity = 0; continue; }
      const a = (now - b.t0) / 800; if (a >= 1) { s.material.opacity = 0; continue; }
      const side = k % 2 ? 1 : -1; s.position.set(b.x + side * (0.5 + a * 1.2), -0.1 + a * 0.3, b.z + 0.3); s.scale.setScalar(0.9 + a * 1.6); s.material.opacity = (1 - a) * 0.8;
    }
    while (bursts.length > 8) bursts.shift();

    moveFeet(t, dt);
    renderer.render(scene, camera);

    // keep it smooth: lower the pixel density if frames run long
    if (lastNow) { const d = now - lastNow; if (d < 200) dtAvg = dtAvg * 0.93 + d * 0.07; }
    lastNow = now;
    if (++nF > 45) {
      if (dtAvg > 20.5 && PR > 0.75) { PR = Math.max(0.75, PR - 0.25); needSize = true; nF = 0; dtAvg = 16.7; }
      else if (dtAvg < 16.9 && PR < maxPR && nF > 240) { PR = Math.min(maxPR, PR + 0.125); needSize = true; nF = 0; }
    }
  }

  applyWorld(worldKey);
  return new Promise((resolve) => {
    // compile everything before showing it, so the switch is seamless
    size(); camera.position.set(0, 1.65, -1.6); camera.rotation.set(WORLDS[worldKey].pitch, Math.PI, 0); camera.updateMatrixWorld();
    const done = () => {
      raf = requestAnimationFrame(frame);
      resolve({
        canvas,
        set(n) {
          if (n > count) { jump = { from: pos, to: n, t0: performance.now(), dur: n - pos > 1.5 ? 260 : 440 }; if (n >= target && count < target) setTimeout(() => { fade = 1; }, 320); }
          else if (n < count) { jump = null; pos = n; if (n < target && phase === 'meadow') { phase = 'lava'; fade = 0; } }
          count = n;
        },
        jumpTo(n) { count = n; pos = n; jump = null; phase = n >= target ? 'meadow' : 'lava'; fade = 0; arrivedAt = performance.now(); },
        setTarget(n) { target = Math.max(1, n); placeIsland(); stepCache.clear(); },
        stop() { live = false; cancelAnimationFrame(raf); removeEventListener('resize', size); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); veil.remove(); }
      });
    };
    if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(done, done); else { renderer.compile(scene, camera); done(); }
  });
}
