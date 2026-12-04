/* Kalima — dhikr list and the "from darkness into light" journey scene. */
(function () {
  'use strict';

  // Each entry: id, Arabic, transliteration, English meaning, Arabic meaning, default target, virtue (en/ar) with source.
  const LIST = [
    { id: 'istighfar', ar: 'أَسْتَغْفِرُ ٱللَّهَ', tr: 'Astaghfirullah', en: 'I seek forgiveness from Allah', arM: 'أطلب من الله أن يغفر ذنوبي', t: 100,
      v: 'The Prophet ﷺ sought Allah\'s forgiveness a hundred times a day.', va: 'كان النبي ﷺ يستغفر الله في اليوم مئة مرة.', src: 'Muslim 2702' },
    { id: 'tasbih', ar: 'سُبْحَانَ ٱللَّهِ', tr: 'SubhanAllah', en: 'Glory be to Allah', arM: 'تنزيه الله عن كل نقص', t: 33,
      v: 'Part of the remembrance after every prayer: 33 times.', va: 'من أذكار ما بعد الصلاة: ثلاثًا وثلاثين مرة.', src: 'Muslim 597' },
    { id: 'tahmid', ar: 'ٱلْحَمْدُ لِلَّهِ', tr: 'Alhamdulillah', en: 'All praise is for Allah', arM: 'الثناء على الله بكل جميل', t: 33,
      v: 'Part of the remembrance after every prayer: 33 times.', va: 'من أذكار ما بعد الصلاة: ثلاثًا وثلاثين مرة.', src: 'Muslim 597' },
    { id: 'takbir', ar: 'ٱللَّهُ أَكْبَرُ', tr: 'Allahu Akbar', en: 'Allah is the Greatest', arM: 'الله أكبر من كل شيء', t: 33,
      v: 'Part of the remembrance after every prayer: 33 times.', va: 'من أذكار ما بعد الصلاة: ثلاثًا وثلاثين مرة.', src: 'Muslim 597' },
    { id: 'tahlil', ar: 'لَا إِلَٰهَ إِلَّا ٱللَّهُ', tr: 'La ilaha illallah', en: 'There is no god but Allah', arM: 'لا معبود بحق إلا الله', t: 100,
      v: 'The best remembrance is La ilaha illallah.', va: 'أفضل الذكر: لا إله إلا الله.', src: 'Tirmidhi 3383' },
    { id: 'bihamdihi', ar: 'سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ', tr: 'SubhanAllahi wa bihamdihi', en: 'Glory and praise be to Allah', arM: 'أنزه الله تنزيهًا مقرونًا بحمده', t: 100,
      v: 'Said 100 times a day, sins are wiped away even if they were like the foam of the sea.', va: 'من قالها في يوم مئة مرة حُطّت خطاياه وإن كانت مثل زبد البحر.', src: 'Bukhari 6405' },
    { id: 'azim', ar: 'سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ، سُبْحَانَ ٱللَّهِ ٱلْعَظِيمِ', tr: 'SubhanAllahi wa bihamdihi, SubhanAllahil-Azim', en: 'Glory and praise be to Allah, glory be to Allah the Magnificent', arM: 'تنزيه الله وحمده وتعظيمه', t: 100,
      v: 'Two phrases light on the tongue, heavy on the scale, beloved to the Most Merciful.', va: 'كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن.', src: 'Bukhari 6682' },
    { id: 'hawqala', ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ', tr: 'La hawla wa la quwwata illa billah', en: 'There is no power and no strength except through Allah', arM: 'لا تحوّل من حال إلى حال ولا قدرة إلا بالله', t: 100,
      v: 'A treasure from the treasures of Paradise.', va: 'كنز من كنوز الجنة.', src: 'Bukhari 6384' },
    { id: 'salawat', ar: 'ٱللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ', tr: 'Allahumma salli wa sallim ala nabiyyina Muhammad', en: 'O Allah, send blessings and peace upon our Prophet Muhammad', arM: 'الدعاء للنبي ﷺ بالرحمة والسلام', t: 100,
      v: 'Whoever sends one blessing upon the Prophet ﷺ, Allah sends ten upon him.', va: 'من صلى على النبي ﷺ واحدة صلى الله عليه بها عشرًا.', src: 'Muslim 408' },
    { id: 'wahdahu', ar: 'لَا إِلَٰهَ إِلَّا ٱللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', tr: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa ala kulli shay\'in qadir', en: 'There is no god but Allah alone, without partner. His is the dominion and His is the praise, and He has power over all things', arM: 'توحيد الله وإثبات الملك والحمد والقدرة له وحده', t: 100,
      v: 'Said 100 times a day: like freeing ten slaves, 100 good deeds written, 100 sins erased, and protection from Shaytan until evening.', va: 'من قالها في يوم مئة مرة كانت له عدل عشر رقاب، وكُتبت له مئة حسنة، ومُحيت عنه مئة سيئة، وكانت له حرزًا من الشيطان يومه ذلك حتى يمسي.', src: 'Bukhari 3293' }
  ];
  // After-prayer set: 33 + 33 + 33 + 1 = 100
  const SETS = {
    afterprayer: { id: 'afterprayer', title: 'After prayer', titleAr: 'أذكار بعد الصلاة', steps: [['tasbih', 33], ['tahmid', 33], ['takbir', 33], ['wahdahu', 1]],
      v: 'Whoever says these after every prayer, his sins are forgiven even if they were like the foam of the sea.', va: 'من قالها دبر كل صلاة غُفرت خطاياه وإن كانت مثل زبد البحر.', src: 'Muslim 597' }
  };
  const byId = (id) => LIST.find((d) => d.id === id);

  /* ---------------- journey scene ---------------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (c1, c2, t) => c1.map((v, i) => Math.round(lerp(v, c2[i], t)));
  function pal(stops, t) { // stops: [[t, [r,g,b]], ...]
    for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const [t0, a] = stops[i - 1], [t1, b] = stops[i]; return mix(a, b, (t - t0) / (t1 - t0 || 1)); }
    return stops[stops.length - 1][1];
  }
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const SKY_TOP = [[0, [14, 4, 10]], [0.45, [26, 14, 52]], [0.8, [70, 90, 170]], [1, [110, 170, 235]]];
  const SKY_HOR = [[0, [92, 24, 14]], [0.45, [150, 60, 90]], [0.8, [250, 170, 140]], [1, [255, 236, 190]]];
  const GROUND_FAR = [[0, [58, 14, 8]], [0.5, [44, 30, 66]], [0.82, [70, 110, 90]], [1, [96, 170, 92]]];
  const GROUND_NEAR = [[0, [22, 5, 4]], [0.5, [16, 12, 36]], [0.82, [30, 70, 44]], [1, [44, 120, 52]]];
  const STONE = [[0, [120, 110, 105]], [0.6, [140, 135, 160]], [1, [150, 190, 120]]];

  function hash(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

  function Journey(canvas) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, raf = 0, live = true;
    let pos = 0, target = 0, jumpT = 1, progress = 0, shownP = 0, flash = 0, done = false, doneT = 0;
    const sparks = Array.from({ length: 60 }, (_, i) => ({ x: hash(i) , y: hash(i + 99), s: 0.3 + hash(i + 7) * 0.7 }));
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); const r = canvas.getBoundingClientRect(); w = r.width; h = r.height; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);

    const SP = 1.25; // world units between stones
    function project(x, z, camZ, hor, camH) {
      const dz = z - camZ; if (dz <= 0.05) return null;
      const f = h * 0.9;
      return { x: w / 2 + (x / dz) * f * 0.5, y: hor + (camH / dz) * f * 0.5, s: f / dz };
    }
    const stoneX = (i) => Math.sin(i * 0.55) * 0.9 + Math.sin(i * 0.21) * 0.6;

    function frame(now) {
      if (!live) return;
      raf = requestAnimationFrame(frame);
      const t = now / 1000;
      // animate jump: pos eases toward target over ~0.32s
      if (jumpT < 1) { jumpT = Math.min(1, jumpT + 1 / 60 / 0.32); }
      const from = target - 1, e = jumpT < 1 ? (1 - Math.pow(1 - jumpT, 3)) : 1;
      pos = target <= 0 ? 0 : lerp(Math.max(0, from), target, e);
      const hop = jumpT < 1 ? Math.sin(jumpT * Math.PI) * 0.35 : 0;
      shownP = lerp(shownP, progress, 0.08);
      const p = shownP;
      if (done) doneT = Math.min(1, doneT + 1 / 60 / 2.2);

      const hor = h * (0.44 - hop * 0.06), camH = 1.15 + hop, camZ = pos * SP - 0.9, camX = lerp(stoneX(Math.floor(pos)), stoneX(Math.ceil(pos)), pos % 1) * 0.85;

      // sky
      const top = pal(SKY_TOP, p), hz = pal(SKY_HOR, p);
      let g = ctx.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, rgb(top)); g.addColorStop(1, rgb(hz));
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, hor + 1);
      // stars fade out as dawn comes
      if (p < 0.75) for (let i = 0; i < 70; i++) { const a = (0.75 - p) * (0.4 + 0.6 * Math.abs(Math.sin(t * hash(i) * 2 + i))); ctx.fillStyle = `rgba(255,235,220,${a * 0.8})`; ctx.fillRect(hash(i + 3) * w, hash(i + 11) * hor * 0.85, 1.3, 1.3); }
      // sun / light source rising at the end of the path
      const sunY = lerp(hor + 30, hor - h * 0.12, Math.max(0, (p - 0.55) / 0.45));
      const sunR = lerp(40, 120, p);
      g = ctx.createRadialGradient(w / 2, sunY, 0, w / 2, sunY, sunR * 3);
      g.addColorStop(0, rgb(mix([255, 120, 60], [255, 250, 225], p), 0.9)); g.addColorStop(0.18, rgb(mix([255, 90, 40], [255, 230, 170], p), 0.45)); g.addColorStop(1, 'rgba(255,200,150,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, hor + 2);
      // far hills, parallax
      for (let layer = 0; layer < 3; layer++) {
        const col = mix(pal(GROUND_FAR, p), hz, 0.55 - layer * 0.17), off = -camX * (8 + layer * 10);
        ctx.fillStyle = rgb(col); ctx.beginPath(); ctx.moveTo(0, hor + 1);
        for (let x = 0; x <= w; x += 8) { const k = (x + off) / w; ctx.lineTo(x, hor - (Math.sin(k * (3 + layer) + layer * 2) * 0.5 + 0.5) * h * (0.05 + layer * 0.025) - (layer === 2 ? 0 : 4)); }
        ctx.lineTo(w, hor + 1); ctx.closePath(); ctx.fill();
      }
      // garden trees appear on the horizon as you approach the end
      if (p > 0.55) {
        const a = Math.min(1, (p - 0.55) / 0.35);
        for (let i = 0; i < 14; i++) {
          const side = i % 2 ? 1 : -1, x = w / 2 + side * (w * 0.12 + hash(i) * w * 0.4) - camX * 20, s = (10 + hash(i + 5) * 16) * (0.6 + p);
          ctx.fillStyle = rgb(mix([30, 50, 40], [40, 110, 60], p), a);
          ctx.fillRect(x - s * 0.08, hor - s * 0.9, s * 0.16, s * 0.9);
          ctx.beginPath(); ctx.arc(x, hor - s * 1.1, s * 0.55, 0, 6.283); ctx.arc(x - s * 0.35, hor - s * 0.85, s * 0.4, 0, 6.283); ctx.arc(x + s * 0.35, hor - s * 0.85, s * 0.4, 0, 6.283); ctx.fill();
        }
      }
      // ground
      g = ctx.createLinearGradient(0, hor, 0, h); g.addColorStop(0, rgb(pal(GROUND_FAR, p))); g.addColorStop(1, rgb(pal(GROUND_NEAR, p)));
      ctx.fillStyle = g; ctx.fillRect(0, hor, w, h - hor);
      // embers glowing in the dark ground (fade away as light comes)
      if (p < 0.6) {
        const a = 1 - p / 0.6;
        for (let i = 0; i < 26; i++) {
          const zz = Math.floor(camZ) + 1 + ((i * 0.37) % 9), q = project((hash(i) - 0.5) * 14, zz + hash(i + 2), camZ, hor, camH + 0.3);
          if (!q || q.y > h + 60) continue;
          const r = q.s * (0.25 + hash(i + 4) * 0.35), flick = 0.6 + 0.4 * Math.sin(t * 3 + i);
          const gg = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r);
          gg.addColorStop(0, `rgba(255,${120 + 60 * flick | 0},40,${0.55 * a * flick})`); gg.addColorStop(1, 'rgba(255,60,20,0)');
          ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(q.x, q.y, r, r * 0.35, 0, 0, 6.283); ctx.fill();
        }
      }
      // flowers in the garden
      if (p > 0.8) {
        const a = Math.min(1, (p - 0.8) / 0.2);
        for (let i = 0; i < 80; i++) {
          const zz = Math.floor(camZ) + 1 + ((i * 0.29) % 12), q = project((hash(i + 40) - 0.5) * 12, zz + hash(i + 41), camZ, hor, camH + 0.25);
          if (!q || q.y > h) continue;
          ctx.fillStyle = [`rgba(255,240,250,${a})`, `rgba(255,210,120,${a})`, `rgba(220,160,255,${a})`][i % 3];
          ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(1, q.s * 0.025), 0, 6.283); ctx.fill();
        }
      }
      // stepping stones, far to near
      const first = Math.max(0, Math.floor(pos) - 1), last = Math.floor(pos) + 16;
      const stoneC = pal(STONE, p);
      for (let i = last; i >= first; i--) {
        const q = project(stoneX(i) - camX, i * SP + 0.35, camZ, hor, camH);
        if (!q || q.y > h + q.s) continue;
        const rx = q.s * 0.27, ry = rx * 0.34, thick = q.s * 0.06;
        const fog = Math.min(1, Math.max(0, (i - pos) / 16));
        const col = mix(stoneC, pal(SKY_HOR, p), fog * 0.6);
        // under-glow
        if (p < 0.6) { const gg = ctx.createRadialGradient(q.x, q.y + thick, 0, q.x, q.y + thick, rx * 1.4); gg.addColorStop(0, `rgba(255,90,30,${0.35 * (1 - p / 0.6) * (1 - fog)})`); gg.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(q.x, q.y + thick, rx * 1.4, ry * 1.6, 0, 0, 6.283); ctx.fill(); }
        ctx.fillStyle = rgb(mix(col, [0, 0, 0], 0.45)); ctx.beginPath(); ctx.ellipse(q.x, q.y + thick, rx, ry, 0, 0, Math.PI); ctx.rect(q.x - rx, q.y, rx * 2, thick); ctx.fill();
        ctx.fillStyle = rgb(col); ctx.beginPath(); ctx.ellipse(q.x, q.y, rx, ry, 0, 0, 6.283); ctx.fill();
        // light ring on the next stone
        if (i === Math.floor(pos) + 1 && !done) { ctx.strokeStyle = `rgba(255,240,200,${0.35 + 0.25 * Math.sin(t * 4)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(q.x, q.y, rx * 1.08, ry * 1.12, 0, 0, 6.283); ctx.stroke(); }
        // mossy rim in the garden
        if (p > 0.75) { ctx.strokeStyle = `rgba(120,200,110,${(p - 0.75) * 3 * (1 - fog)})`; ctx.lineWidth = Math.max(1, q.s * 0.012); ctx.beginPath(); ctx.ellipse(q.x, q.y, rx, ry, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); }
      }
      // floating particles: rising sparks in the dark, drifting light motes later
      for (const sp of sparks) {
        const yy = ((sp.y - t * 0.05 * sp.s) % 1 + 1) % 1, x = ((sp.x * w - camX * 30 * sp.s) % w + w) % w;
        const c = p < 0.6 ? `rgba(255,${140 + 80 * sp.s | 0},60,${0.6 * sp.s})` : `rgba(255,250,220,${0.5 * sp.s})`;
        ctx.fillStyle = c; ctx.fillRect(x, hor * 0.4 + yy * (h - hor * 0.4), 1.5 + sp.s, 1.5 + sp.s);
      }
      // tap flash ring
      if (flash > 0) { flash = Math.max(0, flash - 0.05); ctx.strokeStyle = `rgba(255,245,220,${flash * 0.5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(w / 2, h * 0.86, (1 - flash) * w * 0.4, (1 - flash) * w * 0.1, 0, 0, 6.283); ctx.stroke(); }
      // arrival glow
      if (done) { ctx.fillStyle = `rgba(255,248,225,${0.35 * Math.sin(doneT * Math.PI)})`; ctx.fillRect(0, 0, w, h); }
      // vignette for legibility
      g = ctx.createLinearGradient(0, 0, 0, h * 0.42); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h * 0.42);
      g = ctx.createLinearGradient(0, h * 0.78, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = g; ctx.fillRect(0, h * 0.78, w, h * 0.22);
    }
    raf = requestAnimationFrame(frame);
    return {
      set(count, p, isDone) { const prev = target; target = count; if (count > prev) { jumpT = 0; flash = 1; } else if (count < prev) { jumpT = 1; } progress = Math.min(1, p); if (isDone && !done) { done = true; doneT = 0; } if (!isDone) done = false; },
      jumpTo(count, p) { target = count; pos = count; progress = shownP = Math.min(1, p); jumpT = 1; done = p >= 1; },
      stop() { live = false; cancelAnimationFrame(raf); removeEventListener('resize', size); }
    };
  }

  // a soft tick so each count is felt
  let actx = null;
  function tick(strong) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(strong ? 660 : 880, t); o.frequency.exponentialRampToValueAtTime(strong ? 440 : 620, t + 0.08);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(strong ? 0.25 : 0.12, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + (strong ? 0.6 : 0.12));
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + (strong ? 0.65 : 0.15));
      if (navigator.vibrate) navigator.vibrate(strong ? [30, 40, 60] : 8);
    } catch (e) {}
  }

  window.Dhikr = { LIST, SETS, byId, Journey, tick };
})();
