/* Climbs, hand over hand: out of a stone well, up a lighthouse ladder in a storm, up a cliff to the summit. */
import { THREE, clamp, lerp, smooth, ease, rng, lin, vn, fbm, ridged, atmo, applyAtmo, terrain, water, scatter, particles, rays, arms,
  treeOak, treePine, flowerPatch, grassTuft, bush, rock, paint, merge, NOISE } from './kit.js';

/* hands on a rope or a ladder, the camera rising with each pull, then over the top */
function makeClimb(ctx, cfg) {
  const st = ctx.state, cam = ctx.camera, A = arms(ctx, cfg.armsOpt || {});
  cam.fov = cfg.fov || 74; cam.updateProjectionMatrix();
  const STEP = cfg.rung || 0.28, HI = cfg.hi ?? 0.24, LO = -0.04, RUNG = cfg.rung || 0;
  const sL = new THREE.Vector3(), sR = new THREE.Vector3(), wv = new THREE.Vector3(), fv = new THREE.Vector3(), pv = new THREE.Vector3();
  const right = new THREE.Vector3(), fwd = new THREE.Vector3(), q = new THREE.Quaternion(), eu = new THREE.Euler(), inv = new THREE.Matrix4();
  const AX = new THREE.Vector3(1, 0, 0), NV = new THREE.Vector3(0, 0, 1);
  const poleL = new THREE.Vector3(-0.45, -1, 0.1), poleR = new THREE.Vector3(0.45, -1, 0.1);
  // each hand's height relative to the eyes; the gripping hand is pinned to the rope, so it sinks as the body climbs past it,
  // while the free hand opens, swings up beside it and closes higher
  const H = [{ r: HI, from: HI, to: HI }, { r: (HI + LO) / 2, from: 0, to: 0 }];
  let lastSteps = st.steps, topT = -1, free = -1, prevY = null, done = true, t0 = -10;
  ctx.climb = { H, get free() { return free; }, get done() { return done; } };
  const y0 = () => Math.max(cfg.y0, cfg.y1 - st.target * STEP);
  const camY = (p) => lerp(y0(), cfg.y1, p);
  const snapW = (y) => RUNG ? Math.round((y - cfg.rung0) / RUNG) * RUNG + cfg.rung0 + 0.02 : y;
  ctx.onFrame((t) => {
    const p = ctx.p; let k = clamp((t - t0) / 0.6, 0, 1), e = ease(k);
    if (st.count >= st.target) { if (topT < 0) topT = t; } else topT = -1;
    const top = topT < 0 ? 0 : ease(clamp((t - topT) / 2.6, 0, 1));
    const y = camY(p) + Math.sin(k * Math.PI) * 0.025;
    const c = cfg.camAt(y, top, t);
    cam.position.copy(c.pos); cam.rotation.set(c.pitch, c.yaw, c.roll || 0); cam.updateMatrixWorld();
    q.setFromEuler(eu.set(0, c.yaw, 0)); right.set(1, 0, 0).applyQuaternion(q); fwd.set(0, 0, -1).applyQuaternion(q);
    const cy = camY(p), dy = prevY === null || Math.abs(cy - prevY) > 2 ? 0 : cy - prevY; prevY = cy;
    // pinned hands sink with the climb (and rise if the count goes back)
    H.forEach((h, i) => { if (i !== free || done) h.r = clamp(h.r - dy, LO - 0.12, HI + 0.2); });
    // a new tap starts a pull; if the body is still well behind the count (fast taps), keep pulling hand over hand on our own
    const behind = camY(clamp(st.count / st.target, 0, 1)) - cy;
    if (st.steps !== lastSteps || (done && behind > 0.08 && top === 0)) {
      if (free >= 0 && !done) H[free].r = lerp(H[free].from, H[free].to, e);
      lastSteps = st.steps; done = false; t0 = t; k = 0; e = 0;
      free = H[0].r < H[1].r ? 0 : 1;
      H[free].from = H[free].r;
    }
    if (free >= 0 && !done) {
      const o = H[1 - free];
      // aim where the body will be once this pull lands
      const lift = Math.min(behind, STEP);
      let to = Math.max(HI + lift, o.r + (RUNG || 0.15));
      if (RUNG) to = snapW(cy + to) - cy;
      H[free].to = Math.min(to, 0.48);
      H[free].from -= dy; // its start point is on the rope too
      if (k >= 1) { H[free].r = H[free].to; done = true; }
    }
    const sh = (sv, sd) => sv.copy(c.pos).addScaledVector(right, sd * 0.19).addScaledVector(fwd, 0.03).add(new THREE.Vector3(0, -0.26, 0));
    sh(sL, -1); sh(sR, 1);
    cam.worldToLocal(sL); cam.worldToLocal(sR); inv.copy(cam.matrixWorld).invert();
    const g = cfg.grip;
    [A.L, A.R].forEach((arm, i) => {
      const side = i ? 1 : -1, moving = i === free && !done;
      const r = moving ? lerp(H[i].from, H[i].to, e) : H[i].r;
      const sw = moving ? Math.sin(e * Math.PI) : 0;
      // where the hand closes: on its own side of the rope / rung; the free hand swings a little out and back as it passes the other
      const ax = right, nv = cfg.ladder ? NV : fwd; // the left hand takes the left side of the ladder, as you see it
      const G = new THREE.Vector3(g.x, c.pos.y + r - top * 1.8, g.z).addScaledVector(ax, (cfg.ladder ? g.w : 0) * side + side * sw * 0.07).addScaledVector(nv, -sw * 0.08);
      if (cfg.ladder) { fv.set(0, 1, 0).addScaledVector(NV, -0.25).normalize(); pv.copy(NV).addScaledVector(fv, -0.2).normalize(); }
      else { fv.copy(right).multiplyScalar(-side * 0.72).add(new THREE.Vector3(0, 0.7, 0)).normalize(); pv.copy(fwd); }
      wv.copy(G).addScaledVector(nv, -0.048).addScaledVector(fv, -0.072);
      cam.worldToLocal(wv); fv.transformDirection(inv); pv.transformDirection(inv);
      A.hold(arm, i ? sR : sL, wv, fv, pv, moving ? 1 - sw * 0.9 : 1, i ? poleR : poleL);
    });
    A.group.visible = top < 0.98;
    applyAtmo(ctx, cfg.A, cfg.B, cfg.atmoT ? cfg.atmoT(ctx.U.uG.value, top) : ctx.U.uG.value);
    if (cfg.frame) cfg.frame(t, y, top);
  });
  return { arms: A };
}

function ropeMesh(ctx, x, z, y0, y1) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <color_fragment>', `#include <color_fragment>
      float a = atan(vP.z, vP.x); float tw = sin(vP.y * 70.0 + a * 3.0); diffuseColor.rgb = mix(vec3(0.33, 0.22, 0.12), vec3(0.62, 0.46, 0.28), 0.5 + 0.5 * tw);`);
  };
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, y1 - y0, 8, 1, true), m); r.position.set(x, (y0 + y1) / 2, z); ctx.scene.add(r); return r;
}

/* a meadow for the top of the well and the cliff */
function meadowTop(ctx, y, keepOut) {
  // a ring of meadow around the opening (a heightfield would cover the hole)
  const H = (x, z) => y + fbm(x * 0.02, z * 0.02) * 9 * smooth(8, 60, Math.hypot(x, z)) - 0.05;
  const ring = new THREE.RingGeometry(keepOut - 0.3, 260, 96, 60); ring.rotateX(-Math.PI / 2);
  const rp = ring.attributes.position; for (let i = 0; i < rp.count; i++) rp.setY(i, H(rp.getX(i), rp.getZ(i))); ring.computeVertexNormals();
  const gm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  gm.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; ${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 g = mix(sr(0.32, 0.52, 0.18), sr(0.52, 0.66, 0.26), fbm(vW.xz * 0.06)) * (0.85 + 0.3 * vn(vW.xz * 2.0)); float pw = length(fwidth(vW.xz));
      vec2 fi = floor(vW.xz * 1.6); float fl = hi(fi); if (fl > 0.95 && pw < 0.2) { float d = length(fract(vW.xz * 1.6) - 0.5); g = mix(g, fl > 0.98 ? sr(1.0, 0.86, 0.3) : sr(1.0, 0.97, 0.94), 1.0 - smoothstep(0.07, 0.15, d)); }
      diffuseColor.rgb = g;`);
  };
  ctx.scene.add(new THREE.Mesh(ring, gm));
  const R = rng(9), trees = [], fl = [], gt = [];
  for (let i = 0; i < 70; i++) { const a = R() * 6.28, r = 12 + R() * 90, x = Math.cos(a) * r, z = Math.sin(a) * r; trees.push([x, H(x, z) - 0.1, z, 1.2 + R(), R() * 6, 0]); }
  for (let i = 0; i < 160; i++) { const a = R() * 6.28, r = (keepOut || 2.5) + R() * 25, x = Math.cos(a) * r, z = Math.sin(a) * r; fl.push([x, H(x, z), z, 1 + R() * 0.6, R() * 6, 0]); gt.push([x + 0.6, H(x + 0.6, z), z + 0.3, 1 + R() * 0.8, R() * 6, 0]); }
  scatter(ctx, treeOak(91), trees.slice(0, 40)); scatter(ctx, treePine(92), trees.slice(40));
  scatter(ctx, flowerPatch(93), fl); scatter(ctx, grassTuft(94), gt, { side: THREE.DoubleSide, sway: true });
}

/* ======================= out of the well ======================= */
function well(ctx) {
  const RAD = 1.7, BOT = -26;
  const A = atmo({ zen: lin(0.3, 0.52, 0.88), hor: lin(0.86, 0.9, 0.95), fogD: 0.004, sun: new THREE.Vector3(0.25, 0.75, 0.5), sunCol: lin(1, 0.93, 0.8), sunI: 3.2, light: new THREE.Vector3(0.18, 1, 0.1), hemiS: lin(0.62, 0.74, 0.98), hemiG: lin(0.3, 0.28, 0.24), hemiI: 1.1, exp: 1, cloud: 0.45 });
  // the shaft: stone bricks, damp and dark below, mossy near the light
  const shaftM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, side: THREE.BackSide });
  shaftM.onBeforeCompile = (sh) => {
    sh.uniforms.uG = ctx.U.uG;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uG; varying vec3 vW; ${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float ang = atan(vW.z, vW.x) * ${RAD.toFixed(2)}; float row = floor(vW.y / 0.26); vec2 b = vec2(ang / 0.52 + row * 0.5, vW.y / 0.26);
        vec2 f = fract(b); float mort = min(min(f.x, 1.0 - f.x) * 2.0, min(f.y, 1.0 - f.y)); float id = hi(floor(b));
        vec3 st = mix(sr(0.36, 0.33, 0.30), sr(0.55, 0.50, 0.44), id) * (0.85 + 0.25 * vn(b * 3.0));
        st = mix(sr(0.12, 0.11, 0.1), st, smoothstep(0.02, 0.09, mort));
        float moss = smoothstep(-14.0, -2.0, vW.y + vn(vec2(ang, vW.y) * 0.8) * 5.0) * (0.4 + 0.6 * vn(vec2(ang * 2.0, vW.y * 2.0)));
        st = mix(st, sr(0.22, 0.38, 0.14) * (0.8 + 0.4 * id), moss * 0.85);
        float damp = 1.0 - smoothstep(${BOT.toFixed(1)}, -10.0, vW.y);
        st *= mix(1.0, 0.45, damp);
        diffuseColor.rgb = st * mix(0.12, 1.0, smoothstep(${BOT.toFixed(1)}, 0.0, vW.y));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float ang = atan(vW.z, vW.x) * ${RAD.toFixed(2)}; float row = floor(vW.y / 0.26); vec2 b = vec2(ang / 0.52 + row * 0.5, vW.y / 0.26); vec2 f = fract(b);
          vec2 gB = vec2(smoothstep(0.0, 0.08, f.x) - smoothstep(0.92, 1.0, f.x), smoothstep(0.0, 0.1, f.y) - smoothstep(0.9, 1.0, f.y)); normal = normalize(normal + vec3(0.0, gB.y * 0.0, 0.0)); }`);
  };
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(RAD, RAD, -BOT + 0.9, 48, 40, true), shaftM); shaft.position.y = (BOT + 0.9) / 2; ctx.scene.add(shaft);
  // the rim, frame and pulley at the top
  const stone = new THREE.MeshStandardMaterial({ color: lin(0.62, 0.58, 0.52), roughness: 0.9 }), wood = new THREE.MeshStandardMaterial({ color: lin(0.45, 0.32, 0.2), roughness: 0.85 });
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(RAD + 0.45, RAD + 0.45, 0.9, 40, 1, true), stone); rim.position.y = 0.45; ctx.scene.add(rim);
  const cap = new THREE.Mesh(new THREE.RingGeometry(RAD, RAD + 0.45, 40), stone); cap.rotation.x = -Math.PI / 2; cap.position.y = 0.9; ctx.scene.add(cap);
  for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), wood); post.position.set(s * (RAD + 0.2), 2.2, 0); ctx.scene.add(post); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2 * RAD + 0.8, 0.16, 0.16), wood); beam.position.set(0, 3.45, 0); ctx.scene.add(beam);
  const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16), wood); pulley.rotation.z = Math.PI / 2; pulley.rotation.y = Math.PI / 2; pulley.position.set(0, 3.25, 0.1); ctx.scene.add(pulley);
  ropeMesh(ctx, 0, 0.1, BOT + 0.2, 3.25);
  water(ctx, { y: BOT + 0.15, size: 2 * RAD, follow: false, deep: lin(0.01, 0.03, 0.04), shallow: lin(0.03, 0.07, 0.08), wave: 0.15, scale: 2 }).position.set(0, BOT + 0.15, 0);
  meadowTop(ctx, 0, RAD + 1.2);
  const sh = rays(ctx, 3, { w: 1.4, h: 26, color: new THREE.Color(1, 0.95, 0.8), alpha: 0.14 }); sh.children.forEach((m, i) => { m.position.set((i - 1) * 0.5, -10, 0.3 + i * 0.2); m.rotation.set(0, i * 1.1, 0.12); });
  const dust = particles(ctx, { count: 90, box: [2.4, 6, 2.4], vel: [0, 0.05, 0], jitter: 0.15, life: 6, color: new THREE.Color(1.4, 1.3, 1.1), size: 10, twinkle: true });
  makeClimb(ctx, {
    y0: BOT + 2.4, y1: -0.2, A, B: A,
    grip: { x: 0, z: 0.1, w: 0.03 },
    camAt: (y, top) => ({ pos: new THREE.Vector3(lerp(0, -0.9, top), lerp(y, 1.9, top), lerp(-0.4, -1.3, top)), pitch: lerp(0.34, -0.06, top), yaw: lerp(Math.PI, Math.PI - 0.5, top) }),
    frame: (t, y, top) => { sh.userData.mat.uniforms.uA.value = 0.14 * (1 - top); }
  });
  return { g: (p) => p };
}

/* ======================= up the lighthouse in a storm ======================= */
function lighthouse(ctx) {
  const TOP = 32, R0 = 3.0, R1 = 2.55, CZ = 3.25;
  const A = atmo({ zen: lin(0.10, 0.12, 0.16), hor: lin(0.3, 0.33, 0.37), fogD: 0.012, sun: new THREE.Vector3(-0.4, 0.3, 0.8), sunCol: lin(0.7, 0.75, 0.85), sunI: 0.9, light: new THREE.Vector3(-0.4, 0.7, -0.5), hemiS: lin(0.45, 0.5, 0.58), hemiG: lin(0.2, 0.22, 0.24), hemiI: 1.1, exp: 1.05, disc: 0, cloud: 0.95 });
  const B = atmo({ zen: lin(0.26, 0.4, 0.72), hor: lin(1.0, 0.76, 0.52), fogD: 0.0035, sun: new THREE.Vector3(-0.6, 0.08, 0.8), sunCol: lin(1, 0.72, 0.45), sunI: 3, light: new THREE.Vector3(-0.6, 0.35, -0.7), hemiS: lin(0.6, 0.62, 0.8), hemiG: lin(0.4, 0.32, 0.26), hemiI: 1.2, exp: 1, disc: 1, cloud: 0.35 });
  const towerM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 });
  towerM.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; ${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      float band = step(0.5, fract(vW.y / 8.0)); vec3 c = mix(sr(0.93, 0.92, 0.88), sr(0.72, 0.12, 0.1), band);
      float a = atan(vW.z - ${CZ.toFixed(2)}, vW.x); c *= 0.86 + 0.14 * vn(vec2(a * 6.0, vW.y * 1.5)); c *= 0.9 + 0.1 * smoothstep(0.0, 0.03, abs(fract(vW.y / 0.6) - 0.5));
      c = mix(c, c * 0.6, (1.0 - smoothstep(-2.0, 3.0, vW.y)) * 0.6);
      diffuseColor.rgb = c;`);
  };
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(R1, R0, TOP + 4, 48, 8), towerM); tower.position.set(0, (TOP - 4) / 2, CZ); ctx.scene.add(tower);
  const metal = new THREE.MeshStandardMaterial({ color: lin(0.2, 0.22, 0.24), roughness: 0.5, metalness: 0.6 });
  // ladder
  const ladderParts = [];
  for (const s of [-1, 1]) ladderParts.push(new THREE.BoxGeometry(0.05, TOP + 3, 0.05).translate(s * 0.26, (TOP - 3) / 2 + 1.5, 0));
  for (let y = -2; y < TOP + 1.2; y += 0.32) ladderParts.push(new THREE.CylinderGeometry(0.02, 0.02, 0.52, 6).rotateZ(Math.PI / 2).translate(0, y, 0));
  ctx.scene.add(new THREE.Mesh(merge(ladderParts.map((g) => paint(g, (c) => c.copy(lin(0.35, 0.36, 0.38))))), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.6 })));
  // gallery, railing, lantern room and its beam
  const gal = new THREE.Mesh(new THREE.CylinderGeometry(R1 + 0.9, R1 + 0.9, 0.25, 40), metal); gal.position.set(0, TOP + 0.1, CZ); ctx.scene.add(gal);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(R1 + 0.85, 0.035, 6, 48), metal); rail.rotation.x = Math.PI / 2; rail.position.set(0, TOP + 1.15, CZ); ctx.scene.add(rail);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.05, 4), metal); post.position.set(Math.cos(a) * (R1 + 0.85), TOP + 0.65, CZ + Math.sin(a) * (R1 + 0.85)); ctx.scene.add(post); }
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.4, 16, 1, true), new THREE.MeshStandardMaterial({ color: lin(0.7, 0.8, 0.85), roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.25 })); glass.position.set(0, TOP + 1.45, CZ); ctx.scene.add(glass);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: lin(0.6, 0.1, 0.08), roughness: 0.6 })); dome.position.set(0, TOP + 2.65, CZ); ctx.scene.add(dome);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.4, 2.2) })); lamp.position.set(0, TOP + 1.45, CZ); ctx.scene.add(lamp);
  const beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uA: { value: 0.5 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uA; varying vec2 vUv; void main() { float a = (1.0 - vUv.y) * smoothstep(0.0, 0.5, vUv.x) * smoothstep(1.0, 0.5, vUv.x); gl_FragColor = vec4(vec3(1.0, 0.92, 0.7) * a * uA, 1.0); }` });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(4, 60, 24, 1, true), beamM); beam.geometry.translate(0, -30, 0); beam.geometry.rotateX(Math.PI / 2);
  const beamPivot = new THREE.Group(); beamPivot.position.copy(lamp.position); beamPivot.add(beam); ctx.scene.add(beamPivot);
  // the sea and the rocks at the foot
  water(ctx, { y: -3.5, size: 1600, swell: true, wave: 0.9, scale: 0.12, deep: lin(0.03, 0.08, 0.1), shallow: lin(0.1, 0.2, 0.24), flow: new THREE.Vector2(0.4, 0.3), follow: false }).position.set(0, -3.5, 0);
  scatter(ctx, rock(101, lin(0.25, 0.25, 0.26), lin(0.38, 0.37, 0.36)), Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.28, r = R0 + 1.5 + (i % 3); return [Math.cos(a) * r, -3.6, CZ + Math.sin(a) * r, 1.4 + (i % 4) * 0.5, i, 0]; }), { flat: true });
  terrain(ctx, { w: 1600, d: 1600, sx: 16, sz: 16, z0: -800, followX: false,
    glsl: `float H(vec2 p) { float r = length(p - vec2(-180.0, 520.0)); return -20.0 + ridged(p * 0.006) * 90.0 * (1.0 - smoothstep(150.0, 420.0, r)) + 0.0 * vn(p); }
      vec3 C(vec3 w, vec3 n, float pw) { vec3 rk = mix(sr(0.25, 0.26, 0.27), sr(0.38, 0.37, 0.35), vn(w.xz * 0.05)); vec3 g = sr(0.26, 0.36, 0.18); return mix(rk, g, smoothstep(0.7, 0.9, n.y) * smoothstep(5.0, 20.0, w.y)); }` });
  const rain = particles(ctx, { count: 600, box: [14, 18, 14], vel: [-1.5, -16, 0], jitter: 0.5, life: 1.2, color: new THREE.Color(0.7, 0.75, 0.85), size: 14, normal: true, origin: () => [ctx.camera.position.x, ctx.camera.position.y + 4, ctx.camera.position.z + 4] });
  let flash = 0, nextFlash = 2;
  makeClimb(ctx, {
    y0: 0.2, y1: TOP - 1.2, A, B, ladder: true, rung: 0.32, rung0: -2, hi: 0.3, atmoT: (g) => smooth(0.25, 0.9, g),
    grip: { x: 0, z: 0, w: 0.08 },
    camAt: (y, top, t) => ({ pos: new THREE.Vector3(Math.sin(t * 0.7) * 0.02, lerp(y, TOP + 2.0, top), lerp(-0.5, -0.2, top)), pitch: lerp(0.34, -0.05, top), yaw: lerp(Math.PI, Math.PI - 0.55, top) }),
    frame: (t) => {
      const g = ctx.U.uG.value; rain.mat.uniforms.uAlpha.value = 0.55 * (1 - smooth(0.3, 0.75, g));
      if (t > nextFlash && g < 0.6) { flash = 1; nextFlash = t + 3 + Math.random() * 6; }
      flash = Math.max(0, flash - ctx.dt * 5); ctx.renderer.toneMappingExposure += flash * 1.6; ctx.U.uHor.value.offsetHSL(0, 0, flash * 0.2);
      beamPivot.rotation.y = t * 0.8; beamM.uniforms.uA.value = 0.35 * (1 - smooth(0.6, 1, g)) + 0.1;
    }
  });
  return { g: (p) => p };
}

/* ======================= up the cliff to the summit ======================= */
function cliff(ctx) {
  const TOP = 46;
  const A = atmo({ zen: lin(0.12, 0.14, 0.26), hor: lin(0.6, 0.42, 0.42), fogD: 0.006, sun: new THREE.Vector3(-0.5, 0.02, -0.6), sunCol: lin(1, 0.6, 0.45), sunI: 1.2, light: new THREE.Vector3(-0.6, 0.35, -0.7), hemiS: lin(0.45, 0.45, 0.6), hemiG: lin(0.3, 0.24, 0.22), hemiI: 1.1, exp: 1.1, stars: 0.3, disc: 0.4, cloud: 0.3 });
  const B = atmo({ zen: lin(0.28, 0.48, 0.82), hor: lin(1.0, 0.84, 0.64), fogD: 0.0035, sun: new THREE.Vector3(-0.6, 0.12, -0.6), sunCol: lin(1, 0.84, 0.62), sunI: 3.2, light: new THREE.Vector3(-0.55, 0.45, -0.7), hemiS: lin(0.6, 0.72, 0.96), hemiG: lin(0.42, 0.36, 0.3), hemiI: 1.25, exp: 1, stars: 0, disc: 1, cloud: 0.4 });
  // the rock face: a displaced wall, smoother along the rope line so nothing clips the view
  const wallM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  wallM.onBeforeCompile = (sh) => {
    sh.uniforms.uG = ctx.U.uG;
    const D = `float WD(vec2 q) { float a = 0.5 + 1.1 * smoothstep(0.8, 4.0, abs(q.x)); return (ridged(q * vec2(0.18, 0.12)) * 1.6 + fbm(q * 0.9) * 0.4) * a; }`;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec3 vNw; ${NOISE}\n${D}`)
      .replace('#include <beginnormal_vertex>', `vec2 q = position.xy; float d0 = WD(q), dx = WD(q + vec2(0.3, 0.0)), dy = WD(q + vec2(0.0, 0.3)); vec3 objectNormal = normalize(vec3((dx - d0) / 0.3, (dy - d0) / 0.3, 1.0)); vNw = objectNormal;`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position.xy, d0); vW = vec3(position.x, position.y, -d0);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uG; varying vec3 vW; varying vec3 vNw; ${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      float strata = vn(vec2(vW.x * 0.05, vW.y * 0.9)); vec3 c = mix(sr(0.5, 0.46, 0.42), sr(0.74, 0.68, 0.6), strata * 0.6 + vn(vW.xy * 1.7) * 0.25 + vn(vW.xy * 6.0) * 0.15);
      vec3 v = vor(vW.xy * vec2(0.7, 1.1)); c *= 0.55 + 0.45 * smoothstep(0.0, 0.06, v.y - v.x);
      c *= 0.85 + 0.25 * smoothstep(0.2, 0.9, vn(vec2(vW.x * 0.3, vW.y * 3.0)));
      float ledge = smoothstep(0.55, 0.85, normalize(vNw).y + vn(vW.xy * 0.7) * 0.3);
      float th = vn(vW.xy * 0.35) * 0.9; float g = smoothstep(th - 0.08, th + 0.08, uG * 1.05);
      c = mix(c, mix(sr(0.25, 0.42, 0.14), sr(0.45, 0.6, 0.22), vn(vW.xy * 2.0)), ledge * g);
      diffuseColor.rgb = c;`);
  };
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(90, TOP + 70, 180, 230), wallM); wall.position.set(0, (TOP - 70) / 2, 0); wall.rotation.y = Math.PI; ctx.scene.add(wall);
  // plants and flowers on the face, opening as you climb
  const R = rng(111), fl = [], bu = [];
  const WDJ = (qx, qy) => (ridged(qx * 0.18, qy * 0.12) * 1.6 + fbm(qx * 0.9, qy * 0.9) * 0.4) * (0.5 + 1.1 * smooth(0.8, 4, Math.abs(qx)));
  const wallY0 = (TOP - 70) / 2;
  for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * 30, y = -10 + R() * (TOP + 8); if (Math.abs(x) < 0.7) continue; const th = clamp((y + 10) / (TOP + 10) * 0.9 - 0.05 + R() * 0.1, 0, 0.97); (i % 3 ? fl : bu).push([x, y, -WDJ(-x, y - wallY0) + 0.05, 0.8 + R() * 0.7, R() * 6, th]); }
  const flowerOnWall = flowerPatch(112); flowerOnWall.rotateX(-Math.PI / 2 + 0.3);
  scatter(ctx, flowerOnWall, fl, { mode: 'grow' });
  const bushOnWall = bush(113); bushOnWall.rotateX(-Math.PI / 2 + 0.6);
  scatter(ctx, bushOnWall, bu, { mode: 'grow' });
  // the summit: a grassy ledge with a tree, and the valley far below
  const plateau = new THREE.Mesh(new THREE.BoxGeometry(90, 2, 60), new THREE.MeshStandardMaterial({ color: lin(0.36, 0.52, 0.2), roughness: 0.95 })); plateau.position.set(0, TOP - 1, 30.4); ctx.scene.add(plateau);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(90, 0.5, 1.4), new THREE.MeshStandardMaterial({ color: lin(0.3, 0.46, 0.16), roughness: 0.95 })); lip.position.set(0, TOP + 0.05, 0.2); ctx.scene.add(lip);
  const tops = []; for (let i = 0; i < 60 && tops.length < 40; i++) { const x = (R() - 0.5) * 50, z = 4 + R() * 40; if (Math.abs(x) < 5 && z < 16) continue; tops.push([x, TOP, z, 1.3 + R() * 1.2, R() * 6, 0]); }
  scatter(ctx, treeOak(114), tops.slice(0, 22)); scatter(ctx, treePine(115), tops.slice(22));
  scatter(ctx, flowerPatch(116), Array.from({ length: 80 }, () => [(R() - 0.5) * 24, TOP, 1 + R() * 14, 1 + R() * 0.6, R() * 6, 0]));
  scatter(ctx, grassTuft(117), Array.from({ length: 160 }, () => [(R() - 0.5) * 24, TOP, 0.6 + R() * 14, 1 + R(), R() * 6, 0]), { side: THREE.DoubleSide, sway: true });
  terrain(ctx, { w: 1800, d: 1800, sx: 15, sz: 15, z0: -900, followX: false,
    glsl: `float H(vec2 p) { return -60.0 + fbm(p * 0.006) * 40.0 + ridged(p * 0.003) * 120.0 * smoothstep(250.0, 700.0, length(p)); }
      vec3 C(vec3 w, vec3 n, float pw) { vec3 g = mix(sr(0.25, 0.42, 0.16), sr(0.42, 0.55, 0.24), fbm(w.xz * 0.02)); vec3 rk = sr(0.5, 0.47, 0.44); vec3 sn = sr(0.95, 0.95, 0.97);
        vec3 c = mix(g, rk, smoothstep(0.35, 0.6, 1.0 - n.y)); return mix(c, sn, smoothstep(40.0, 80.0, w.y)); }` });
  ropeMesh(ctx, 0, -1.15, -12, TOP + 0.6);
  const birds = particles(ctx, { count: 30, box: [60, 20, 40], vel: [2, 0, 0], jitter: 1, life: 10, color: new THREE.Color(0.1, 0.1, 0.12), size: 120, normal: true, origin: () => [0, ctx.camera.position.y + 6, -30] });
  makeClimb(ctx, {
    y0: -8, y1: TOP - 1.7, A, B,
    grip: { x: 0, z: -1.15, w: 0.03 },
    camAt: (y, top) => ({ pos: new THREE.Vector3(0, lerp(y, TOP + 1.7, top), lerp(-1.65, 3.5, top)), pitch: lerp(0.34, -0.12, top), yaw: Math.PI }),
    atmoT: (g) => smooth(0.2, 0.9, g)
  });
  return { g: (p) => p };
}

export const CLIMB = { well, lighthouse, cliff };
