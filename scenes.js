/* Kalima — generative word scenes. Each word gets a living picture chosen from its root. */
(function () {
  const TAU = Math.PI * 2;
  const MONO = '500 12px -apple-system, "SF Pro Text", system-ui, sans-serif';

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let s = seed || 1;
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // smooth 1D noise from sines
  function wav(x, a, b, c) { return Math.sin(x * a + c) * 0.6 + Math.sin(x * b + c * 1.7) * 0.4; }

  const STYLES = ['waves', 'rings', 'orbit', 'strands', 'dust', 'pulse', 'flow', 'bloom'];
  const OVERRIDE = {
    'حمد': 'waves', 'ربب': 'rings', 'علم': 'orbit', 'أله': 'strands', 'رحم': 'pulse',
    'نور': 'bloom', 'سمو': 'orbit', 'أرض': 'rings', 'هدي': 'flow', 'صرط': 'flow',
    'ملك': 'rings', 'يوم': 'orbit', 'عبد': 'strands', 'نعم': 'bloom', 'شمس': 'pulse', 'قمر': 'orbit',
    'ماء': 'waves', 'موه': 'waves', 'بحر': 'waves', 'نجم': 'dust', 'كوكب': 'dust', 'خلق': 'dust',
    'حيي': 'bloom', 'قلب': 'pulse', 'روح': 'flow', 'جنن': 'bloom', 'كتب': 'strands'
  };
  function styleFor(root, seed) {
    if (!root) return 'still';
    return OVERRIDE[root] || STYLES[hash(root) % STYLES.length];
  }

  function glowDot(ctx, x, y, r, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${alpha})`);
    g.addColorStop(0.18, color.replace('A', alpha));
    g.addColorStop(1, color.replace('A', 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  const VIOLET = 'rgba(93,178,172,A)', BLUE = 'rgba(216,179,106,A)', CYAN = 'rgba(235,203,141,A)', GOLD = 'rgba(243,217,164,A)'; // tile, gold, light gold

  function label(ctx, x, y, text, align, alpha) {
    if (!text) return;
    ctx.save(); ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(241,234,219,${0.72 * alpha})`;
    if (/[\u0600-\u06FF]/.test(text)) { ctx.font = '600 14px -apple-system, "SF Arabic", "Geeza Pro", sans-serif'; ctx.fillText(String(text), x, y); }
    else { ctx.font = MONO; const t = String(text); ctx.fillText(t.charAt(0).toUpperCase() + t.slice(1), x, y); }
    ctx.restore();
  }
  function leader(ctx, x1, y, x2, alpha) {
    ctx.save(); ctx.strokeStyle = `rgba(241,234,219,${0.25 * alpha})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); ctx.restore();
  }

  /* ---------- scene painters: (ctx, w, h, t, P, a) — a = fade-in alpha ---------- */
  const paint = {
    waves(ctx, w, h, t, P, a) {
      const lines = P.small ? 16 : 30, base = h * (P.small ? 0.5 : 0.64), span = h * (P.small ? 0.42 : 0.32);
      const cx = w * (0.45 + 0.1 * Math.sin(t * 0.15 + P.r1 * 6));
      for (let i = 0; i < lines; i++) {
        const k = i / lines, y0 = base + k * span;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const d = (x - cx) / (w * 0.35), bump = Math.exp(-d * d) * (1 - k) * h * 0.17;
          const y = y0 - bump - wav(x / w * 6 + i * 0.35, 1.3 + P.r2, 2.9, t * 0.5 + i * 0.2) * h * 0.012 * (1 + (1 - k) * 2);
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = `rgba(${200 + 40 * (1 - k)},${170 + 30 * (1 - k)},${110 + 40 * (1 - k)},${(0.5 - k * 0.38) * a})`;
        ctx.lineWidth = 1; ctx.stroke();
      }
      if (P.small) return;
      const p1 = [w * 0.2, h * 0.52 + Math.sin(t * 0.8) * 6], p2 = [w * 0.7, h * 0.6 + Math.cos(t * 0.7) * 6];
      glowDot(ctx, p1[0], p1[1], 34, VIOLET, 0.9 * a); glowDot(ctx, p2[0], p2[1], 30, BLUE, 0.9 * a);
      label(ctx, p1[0] + 26, p1[1], P.c[0], 'left', a); label(ctx, p2[0] - 24, p2[1] + 26, P.c[1], 'right', a);
      
    },
    rings(ctx, w, h, t, P, a) {
      const cx = w * 0.66, cy = h * 1.04, n = P.small ? 20 : 40, step = Math.max(w, h) * (P.small ? 0.04 : 0.022);
      for (let i = 1; i <= n; i++) {
        const r = i * step; ctx.beginPath();
        for (let s = 0; s <= 120; s++) {
          const an = Math.PI + (s / 120) * Math.PI;
          const rr = r + wav(an * 3 + i * 0.4, 2.1, 5.3, t * 0.4 + P.r1 * 9) * step * 0.35;
          const x = cx + Math.cos(an) * rr * 1.25, y = cy + Math.sin(an) * rr;
          s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        const glow = 0.25 + 0.5 * Math.max(0, Math.sin(t * 0.9 - i * 0.25));
        ctx.strokeStyle = `rgba(216,179,106,${glow * 0.9 * a * (1 - i / n * 0.6)})`; ctx.lineWidth = 1.1; ctx.stroke();
      }
      if (P.small) return;
      [[0.52, P.c[0]], [0.68, P.c[1]]].forEach(([fy, txt], j) => {
        const y = h * fy; leader(ctx, 14, y, w * (0.3 + j * 0.06), a); label(ctx, 14, y - 9, txt, 'left', a);
      });
    },
    orbit(ctx, w, h, t, P, a) {
      const cx = w * 0.55, cy = h * 0.6, n = P.small ? 5 : 7, tilt = -0.12;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (let i = 1; i <= n; i++) {
        const rx = w * 0.09 * i * (P.small ? 1.4 : 1), ry = rx * 0.34;
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, tilt, 0, TAU);
        ctx.strokeStyle = `rgba(216,179,106,${(0.38 - i * 0.03) * a})`; ctx.lineWidth = 1; ctx.stroke();
        const sp = 0.6 / Math.sqrt(i), an = t * sp + i * 1.7 + P.r1 * 6;
        const px = Math.cos(an) * rx, py = Math.sin(an) * ry;
        const gx = cx + ct * px - st * py, gy = cy + st * px + ct * py;
        glowDot(ctx, gx, gy, 6 + (i % 3) * 2, CYAN, 0.8 * a);
        if (!P.small && i === n - 1) label(ctx, gx + 12, gy - 12, P.c[0], 'left', a);
      }
      glowDot(ctx, cx, cy, P.small ? 22 : 40, BLUE, a); glowDot(ctx, cx, cy, P.small ? 9 : 14, CYAN, a);
      if (P.small) return;
      // a passing comet
      const cm = (t * 0.12 + P.r2) % 1, x = w * (1.1 - cm * 1.4), y = h * (0.18 + cm * 0.35);
      const g = ctx.createLinearGradient(x, y, x + 60, y - 22); g.addColorStop(0, `rgba(255,255,255,${0.8 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y - 22); ctx.stroke();
      label(ctx, w - 14, h * 0.92, P.c[1], 'right', a * 0.8);
    },
    strands(ctx, w, h, t, P, a) {
      if (!P.small && P.ar) {
        ctx.save(); ctx.font = `${Math.min(w * 0.36, 150)}px "Amiri Quran", serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
        ctx.fillStyle = `rgba(241,234,219,${0.1 * a})`; ctx.fillText(P.ar, -w * 0.04, h * 0.62); ctx.restore();
      }
      const n = P.small ? 9 : 16;
      for (let i = 0; i < n; i++) {
        const x0 = w * (0.3 + 0.7 * (i + 0.5) / n), ph = P.r1 * 10 + i * 0.7;
        ctx.beginPath();
        const y0 = P.small ? h * 0.05 : h * 0.35;
        for (let y = y0; y <= h; y += 6) {
          const k = y / h, x = x0 + Math.sin(k * 5 + t * 0.9 + ph) * w * 0.02 * (0.3 + k) - Math.pow(1 - k, 2) * w * 0.12 * Math.sin(ph);
          y > y0 ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        const lit = 0.25 + 0.6 * Math.max(0, Math.sin(t * 0.7 + i * 0.9));
        ctx.strokeStyle = `rgba(216,179,106,${lit * 0.85 * a})`; ctx.lineWidth = 1.3; ctx.stroke();
      }
      if (P.small) return;
      leader(ctx, w * 0.55, h * 0.56, w - 14, a); label(ctx, w - 14, h * 0.56 - 10, P.c[0], 'right', a);
      label(ctx, w - 14, h * 0.56 + 12, P.c[1], 'right', a * 0.7);
    },
    dust(ctx, w, h, t, P, a) {
      const cx = w * 0.5, cy = h * 0.66, arms = 3, per = P.small ? 120 : 420, R = Math.max(w, h) * 0.55;
      for (let i = 0; i < per; i++) {
        const k = i / per, arm = i % arms;
        const an = k * 7 + arm * TAU / arms + t * 0.08 + P.r1 * 6, r = Math.pow(k, 0.7) * R;
        const x = cx + Math.cos(an) * r * 1.2, y = cy + Math.sin(an) * r * 0.45;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(i * 12.9898 + t * 1.3));
        ctx.fillStyle = `rgba(241,${220 + 14 * (1 - k)},${190 + 29 * (1 - k)},${tw * (1 - k * 0.7) * a})`;
        ctx.fillRect(x, y, 1.6, 1.6);
      }
      glowDot(ctx, cx, cy, P.small ? 18 : 32, GOLD, 0.7 * a);
      if (P.small) return;
      label(ctx, 14, h * 0.5, P.c[0], 'left', a); label(ctx, w - 14, h * 0.9, P.c[1], 'right', a);
    },
    pulse(ctx, w, h, t, P, a) {
      const cx = w * 0.5, cy = h * (P.small ? 0.55 : 0.66), maxR = Math.max(w, h) * 0.6;
      for (let i = 0; i < 9; i++) {
        const k = ((t * 0.12 + i / 9) % 1), r = k * maxR;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU);
        ctx.strokeStyle = `rgba(93,178,172,${(1 - k) * 0.5 * a})`; ctx.lineWidth = 1.2 + (1 - k) * 1.5; ctx.stroke();
      }
      const beat = 1 + 0.08 * Math.pow(Math.max(0, Math.sin(t * 2.2)), 8);
      glowDot(ctx, cx, cy, (P.small ? 30 : 60) * beat, VIOLET, 0.9 * a); glowDot(ctx, cx, cy, (P.small ? 10 : 18) * beat, 'rgba(241,234,219,A)', a);
      if (P.small) return;
      glowDot(ctx, w * 0.16, h * 0.5, 16, BLUE, 0.7 * a); label(ctx, w * 0.16 + 16, h * 0.5, P.c[0], 'left', a);
      glowDot(ctx, w * 0.8, h * 0.84, 16, CYAN, 0.7 * a); label(ctx, w * 0.8 - 16, h * 0.84, P.c[1], 'right', a);
    },
    flow(ctx, w, h, t, P, a) {
      const n = P.small ? 14 : 34;
      for (let i = 0; i < n; i++) {
        const k = i / n, y0 = h * ((P.small ? 0.2 : 0.45) + (P.small ? 0.7 : 0.5) * k);
        ctx.beginPath();
        for (let x = -10; x <= w + 10; x += 5) {
          const y = y0 + Math.sin(x / w * 3 + k * 4 + P.r1 * 5) * h * 0.08 * (1 - Math.abs(k - 0.5)) + Math.sin(x / w * 9 + t * 0.6) * 2;
          x > -10 ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = `rgba(216,179,106,${0.16 * a})`; ctx.lineWidth = 1; ctx.stroke();
        // travelling light along the path
        const px = ((t * (40 + k * 50) + k * 900 + P.r2 * 500) % (w + 80)) - 40;
        const py = y0 + Math.sin(px / w * 3 + k * 4 + P.r1 * 5) * h * 0.08 * (1 - Math.abs(k - 0.5)) + Math.sin(px / w * 9 + t * 0.6) * 2;
        glowDot(ctx, px, py, P.small ? 5 : 8, CYAN, 0.8 * a);
      }
      if (P.small) return;
      label(ctx, 14, h * 0.22, P.c[0] + '  →', 'left', a); label(ctx, w - 14, h * 0.95, P.c[1], 'right', a);
    },
    bloom(ctx, w, h, t, P, a) {
      const cx = w * 0.5, cy = h * (P.small ? 0.55 : 0.68), petals = 6 + (P.seed % 5), R = Math.min(w, h) * (P.small ? 0.42 : 0.4);
      for (let layer = 0; layer < 5; layer++) {
        ctx.beginPath();
        for (let s = 0; s <= 240; s++) {
          const an = s / 240 * TAU, rr = R * (0.35 + layer * 0.15) * (0.75 + 0.25 * Math.cos(an * petals + t * 0.3 + layer));
          const x = cx + Math.cos(an + t * 0.05 * (layer % 2 ? 1 : -1)) * rr, y = cy + Math.sin(an + t * 0.05 * (layer % 2 ? 1 : -1)) * rr;
          s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = `rgba(${200 + layer * 8},${170 + layer * 10},${110 + layer * 18},${(0.5 - layer * 0.07) * a})`; ctx.lineWidth = 1.1; ctx.stroke();
      }
      glowDot(ctx, cx, cy, P.small ? 22 : 44, GOLD, 0.85 * a);
      if (P.small) return;
      label(ctx, 14, h * 0.5, P.c[0], 'left', a); label(ctx, w - 14, h * 0.95, P.c[1], 'right', a);
    },
    still(ctx, w, h, t, P, a) {
      const R = rng(P.seed);
      for (let i = 0; i < (P.small ? 30 : 90); i++) {
        const x = R() * w, y = h * 0.15 + R() * h * 0.85, tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.8 + i));
        ctx.fillStyle = `rgba(241,234,219,${tw * 0.6 * a})`; ctx.fillRect(x, y, 1.4, 1.4);
      }
      const x = w * 0.5 + Math.sin(t * 0.3) * w * 0.05, y = h * 0.6;
      glowDot(ctx, x, y, P.small ? 16 : 30, CYAN, 0.6 * a);
      if (!P.small && !P.quiet) label(ctx, w / 2, h * 0.9, 'a connecting word', 'center', a * 0.6);
    }
  };

  function prep(canvas, small) {
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 2);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function params(o) {
    const seed = hash((o.root || '') + '|' + (o.gloss || ''));
    const R = rng(seed);
    return { seed, r1: R(), r2: R(), c: o.concepts && o.concepts.length ? o.concepts : ['', ''], ar: o.arabic || '', tr: o.translit || '', small: !!o.small, quiet: !!o.quiet };
  }

  window.Scenes = {
    styleFor,
    play(canvas, o) {
      const P = params(o), style = styleFor(o.root), fn = paint[style];
      let { ctx, w, h } = prep(canvas, false), raf = 0, start = performance.now(), live = true;
      const onResize = () => { ({ ctx, w, h } = prep(canvas, false)); };
      window.addEventListener('resize', onResize);
      const frame = (now) => {
        if (!live) return;
        const el = (now - start) / 1000, a = Math.min(1, el / 0.5);
        ctx.clearRect(0, 0, w, h);
        fn(ctx, w, h, el + P.r1 * 20, P, a * a * (3 - 2 * a));
        if (o.mask !== false) {
          ctx.save(); ctx.globalCompositeOperation = 'destination-out';
          const g = ctx.createLinearGradient(0, 0, 0, h * 0.5); g.addColorStop(0, 'rgba(0,0,0,.92)'); g.addColorStop(0.55, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, h * 0.5); ctx.restore();
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      return { style, stop() { live = false; cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); ctx.clearRect(0, 0, w, h); } };
    },
    still(canvas, o) {
      const P = params(Object.assign({}, o, { small: true })), fn = paint[styleFor(o.root)];
      const { ctx, w, h } = prep(canvas, true);
      ctx.fillStyle = '#050918'; ctx.fillRect(0, 0, w, h);
      fn(ctx, w, h, 4 + P.r1 * 20, P, 1);
    }
  };
})();
