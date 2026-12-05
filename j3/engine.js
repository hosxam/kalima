/* The shared engine for the 3D dhikr worlds (all but the hopping ones, which keep their own engine).
   A world gets a ctx with the scene, the camera and live progress, builds itself, and drives the camera each frame. */
import { THREE, clamp, lerp, sky } from './kit.js';

export function createWorld(root, opts, def) {
  const canvas = document.createElement('canvas'); canvas.className = 'j3';
  root.insertBefore(canvas, root.firstChild);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const maxPR = Math.min(window.devicePixelRatio || 1, 2); let PR = maxPR;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0xffffff, 0.004);
  const camera = new THREE.PerspectiveCamera(def.fov || 64, 1, 0.05, 5000); camera.rotation.order = 'YXZ';
  const sunL = new THREE.DirectionalLight(0xffffff, 3); scene.add(sunL, sunL.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
  const U = {
    uT: { value: 0 }, uP: { value: 0 }, uG: { value: 0 }, uG2: { value: 0 }, uFogCol: { value: new THREE.Color() }, uFogD: { value: 0.004 },
    uSun: { value: new THREE.Vector3(0, 0.3, 1) }, uSunCol: { value: new THREE.Color(1, 0.9, 0.8) }, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() },
    uStars: { value: 0 }, uDisc: { value: 1 }, uGlowCol: { value: new THREE.Color(0, 0, 0) }, uCloud: { value: 0.3 }
  };
  const frames = [];
  const target0 = Math.max(1, opts.target || 100);
  const state = { count: 0, shown: 0, target: target0, lastStep: -10, dir: 1, steps: 0 };
  const ctx = { THREE, scene, camera, renderer, U, sunL, hemi, lightDir: new THREE.Vector3(0.3, 0.6, -0.5), root, opts, state, onFrame: (fn) => frames.push(fn), p: 0, t: 0, since: 10 };
  sky(ctx);
  const world = def.build(ctx) || {};
  if (/[?&]j3debug\b/.test(location.search)) window.__j3 = ctx;

  let W = 0, H = 0;
  function size() { const r = root.getBoundingClientRect(); W = Math.max(2, r.width); H = Math.max(2, r.height); renderer.setPixelRatio(PR); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);

  // feet: walking worlds keep the shoes and step them on each count; the rest hide them
  const feet = opts.feet || null; const walk = world.feet === 'walk';
  if (feet) feet.forEach((f) => { f.style.display = walk ? '' : 'none'; if (walk && opts.drawShoe) opts.drawShoe(f, !!world.feetLit); });
  function moveFeet(t) {
    if (!feet || !walk) return;
    const k = clamp(ctx.since / 0.42, 0, 1), lift = Math.sin(k * Math.PI), side = state.steps % 2;
    const sway = Math.sin(t * 1.1) * 1.5;
    const a = side ? 0 : lift, b = side ? lift : 0;
    feet[0].style.transform = `translate(${sway}px, ${-a * 22}px) rotate(-7deg) scale(${1 - a * 0.08})`;
    feet[1].style.transform = `translate(${sway}px, ${-b * 22}px) rotate(7deg) scale(${1 - b * 0.08}) scaleX(-1)`;
  }

  let raf = 0, live = true, prevT = 0, dtAvg = 16.7, nF = 0, lastNow = 0, needSize = false; const T0 = performance.now();
  function frame(now) {
    if (!live) return; raf = requestAnimationFrame(frame); if (document.hidden) { lastNow = 0; return; }
    if (needSize) { needSize = false; size(); }
    const t = (now - T0) / 1000, dt = Math.min(0.05, prevT ? t - prevT : 0.016); prevT = t;
    // the shown count glides to the real count
    const gap = state.count - state.shown; state.shown += gap * (1 - Math.exp(-dt * (Math.abs(gap) > 3 ? 4 : 7))); if (Math.abs(gap) < 0.001) state.shown = state.count;
    ctx.t = t; ctx.dt = dt; ctx.since = t - state.lastStep; ctx.p = clamp(state.shown / state.target, 0, 1);
    U.uT.value = t; U.uP.value = ctx.p; U.uG.value = world.g ? world.g(ctx.p) : ctx.p;
    for (const fn of frames) fn(t, dt);
    camera.updateMatrixWorld();
    sunL.position.copy(camera.position).addScaledVector(ctx.lightDir, 100); sunL.target.position.copy(camera.position); sunL.target.updateMatrixWorld();
    moveFeet(t);
    renderer.render(scene, camera);
    if (lastNow) { const d = now - lastNow; if (d < 200) dtAvg = dtAvg * 0.93 + d * 0.07; } lastNow = now;
    if (++nF > 45) {
      if (dtAvg > 20.5 && PR > 0.75) { PR = Math.max(0.75, PR - 0.25); needSize = true; nF = 0; dtAvg = 16.7; }
      else if (dtAvg < 16.9 && PR < maxPR && nF > 240) { PR = Math.min(maxPR, PR + 0.125); needSize = true; nF = 0; }
    }
  }

  return new Promise((resolve) => {
    // settle the camera on the first frame, then compile everything before showing it
    ctx.t = 0; ctx.dt = 0.016; ctx.p = 0; for (const fn of frames) fn(0, 0.016); camera.updateMatrixWorld();
    const done = () => {
      raf = requestAnimationFrame(frame);
      resolve({
        canvas, key: def.key,
        set(n) {
          if (n > state.count) { state.lastStep = ctx.t; state.steps++; state.dir = 1; if (world.step) world.step(n); }
          else if (n < state.count) { state.dir = -1; if (n < state.count - 50) state.shown = n; }
          state.count = n;
        },
        jumpTo(n) { state.count = n; state.shown = n; },
        setTarget(n) { state.target = Math.max(1, n); if (world.retarget) world.retarget(state.target); },
        stop() {
          live = false; cancelAnimationFrame(raf); removeEventListener('resize', size);
          if (feet) feet.forEach((f) => { f.style.display = ''; });
          renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
        }
      });
    };
    if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(done, done); else { renderer.compile(scene, camera); done(); }
  });
}
