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
  // a label pinned to a point: small dot, short leader, text; kept inside the frame
  function tag(ctx, P, w, x, y, text, side, a) {
    if (!text || P.small) return;
    x = Math.max(10, Math.min(w - 10, x));
    const k = Math.min(1, Math.max(0, (P.el - 0.55) / 0.5)), la = a * k * k * (3 - 2 * k), rise = (1 - k) * 6;
    if (la <= 0) return;
    ctx.save();
    const ar = /[\u0600-\u06FF]/.test(text);
    ctx.font = ar ? '600 14px -apple-system, "SF Arabic", "Geeza Pro", "Noto Sans Arabic", sans-serif' : MONO;
    const t = ar ? String(text) : String(text).charAt(0).toUpperCase() + String(text).slice(1);
    const tw = ctx.measureText(t).width, L = 18, gap = 6;
    let dir = side === 'left' ? -1 : 1;
    if (dir > 0 && x + L + gap + tw > w - 14) dir = -1; else if (dir < 0 && x - L - gap - tw < 14) dir = 1;
    const y2 = y - rise;
    ctx.fillStyle = `rgba(241,234,219,${0.8 * la})`; ctx.beginPath(); ctx.arc(x, y2, 2, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(241,234,219,${0.3 * la})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + dir * 5, y2); ctx.lineTo(x + dir * L, y2); ctx.stroke();
    ctx.fillStyle = `rgba(241,234,219,${0.82 * la})`; ctx.textBaseline = 'middle'; ctx.textAlign = dir > 0 ? 'left' : 'right';
    ctx.fillText(t, x + dir * (L + gap), y2);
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
      tag(ctx, P, w, p1[0], p1[1], P.c[0], 'right', a); tag(ctx, P, w, p2[0], p2[1], P.c[1], 'left', a);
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
      const ringPt = (i, an) => [cx + Math.cos(an) * i * step * 1.25, cy + Math.sin(an) * i * step];
      const tr = Math.PI * (1.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * 0.25 + P.r2 * 6)));
      const q1 = ringPt(Math.round(n * 0.62), tr); glowDot(ctx, q1[0], q1[1], 22, GOLD, 0.9 * a);
      const q2 = ringPt(Math.round(n * 0.34), Math.PI * 1.62); glowDot(ctx, q2[0], q2[1], 12, VIOLET, 0.8 * a);
      tag(ctx, P, w, q1[0], q1[1], P.c[0], 'right', a); tag(ctx, P, w, q2[0], q2[1], P.c[1], 'left', a);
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
        if (i === n - 3) tag(ctx, P, w, gx, gy, P.c[0], 'right', a);
      }
      glowDot(ctx, cx, cy, P.small ? 22 : 40, BLUE, a); glowDot(ctx, cx, cy, P.small ? 9 : 14, CYAN, a);
      if (P.small) return;
      // a passing comet
      const cm = (t * 0.12 + P.r2) % 1, x = w * (1.1 - cm * 1.4), y = h * (0.18 + cm * 0.35);
      const g = ctx.createLinearGradient(x, y, x + 60, y - 22); g.addColorStop(0, `rgba(255,255,255,${0.8 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y - 22); ctx.stroke();
      tag(ctx, P, w, cx - 4, cy + 16, P.c[1], 'left', a);
    },
    strands(ctx, w, h, t, P, a) {
      if (!P.small && P.ar) {
        ctx.save(); ctx.font = `${Math.min(w * 0.36, 150)}px "Amiri Quran", serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
        ctx.fillStyle = `rgba(241,234,219,${0.07 * a})`; ctx.fillText(P.ar, -w * 0.04, h * 0.62); ctx.restore();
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
      const sx = (i, k) => { const x0 = w * (0.3 + 0.7 * (i + 0.5) / n), ph = P.r1 * 10 + i * 0.7; return x0 + Math.sin(k * 5 + t * 0.9 + ph) * w * 0.02 * (0.3 + k) - Math.pow(1 - k, 2) * w * 0.12 * Math.sin(ph); };
      const i1 = Math.floor(n * 0.3), k1 = 0.45 + ((t * 0.07 + P.r2) % 1) * 0.45, i2 = Math.floor(n * 0.75), k2 = 0.7;
      glowDot(ctx, sx(i1, k1), h * k1, 18, GOLD, 0.9 * a); glowDot(ctx, sx(i2, k2), h * k2, 11, VIOLET, 0.8 * a);
      tag(ctx, P, w, sx(i1, k1), h * k1, P.c[0], 'left', a); tag(ctx, P, w, sx(i2, k2), h * k2, P.c[1], 'left', a);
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
      const an = 2.2 + t * 0.08 + P.r1 * 6, r = Math.pow(0.55, 0.7) * R, bx = cx + Math.cos(an) * r * 1.2, by = cy + Math.sin(an) * r * 0.45;
      glowDot(ctx, bx, by, 12, CYAN, 0.85 * a);
      tag(ctx, P, w, cx, cy, P.c[0], 'right', a); tag(ctx, P, w, bx, by, P.c[1], bx > cx ? 'right' : 'left', a);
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
      const o1 = [w * 0.2 + Math.sin(t * 0.5) * 4, h * 0.5], o2 = [w * 0.78, h * 0.84 + Math.cos(t * 0.6) * 4];
      glowDot(ctx, o1[0], o1[1], 16, BLUE, 0.7 * a); glowDot(ctx, o2[0], o2[1], 16, CYAN, 0.7 * a);
      tag(ctx, P, w, o1[0], o1[1], P.c[0], 'right', a); tag(ctx, P, w, o2[0], o2[1], P.c[1], 'left', a);
    },
    flow(ctx, w, h, t, P, a) {
      const n = P.small ? 14 : 34, pins = [];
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
        if (i === Math.floor(n * 0.2)) pins[0] = [w * 0.3, y0 + Math.sin(0.3 * 3 + k * 4 + P.r1 * 5) * h * 0.08 * (1 - Math.abs(k - 0.5)) + Math.sin(0.3 * 9 + t * 0.6) * 2];
        if (i === Math.floor(n * 0.8)) pins[1] = [w * 0.68, y0 + Math.sin(0.68 * 3 + k * 4 + P.r1 * 5) * h * 0.08 * (1 - Math.abs(k - 0.5)) + Math.sin(0.68 * 9 + t * 0.6) * 2];
      }
      if (P.small) return;
      pins.forEach((q, j) => { glowDot(ctx, q[0], q[1], j ? 14 : 20, j ? VIOLET : GOLD, 0.9 * a); tag(ctx, P, w, q[0], q[1], P.c[j], j ? 'left' : 'right', a); });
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
      const tip = (an, layer) => { const rr = R * (0.35 + layer * 0.15) * (0.75 + 0.25 * Math.cos(an * petals + t * 0.3 + layer)), a2 = an + t * 0.05 * (layer % 2 ? 1 : -1); return [cx + Math.cos(a2) * rr, cy + Math.sin(a2) * rr]; };
      const b1 = tip(Math.PI * 1.15, 4), b2 = tip(Math.PI * 1.9, 3);
      glowDot(ctx, b1[0], b1[1], 10, CYAN, 0.8 * a); glowDot(ctx, b2[0], b2[1], 9, VIOLET, 0.8 * a);
      tag(ctx, P, w, b1[0], b1[1], P.c[0], 'left', a); tag(ctx, P, w, b2[0], b2[1], P.c[1], 'right', a);
    },
    still(ctx, w, h, t, P, a) {
      const R = rng(P.seed);
      for (let i = 0; i < (P.small ? 30 : 90); i++) {
        const x = R() * w, y = h * 0.15 + R() * h * 0.85, tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.8 + i));
        ctx.fillStyle = `rgba(241,234,219,${tw * 0.6 * a})`; ctx.fillRect(x, y, 1.4, 1.4);
      }
      const x = w * 0.5 + Math.sin(t * 0.3) * w * 0.05, y = h * 0.6;
      glowDot(ctx, x, y, P.small ? 16 : 30, CYAN, 0.6 * a);
      if (!P.quiet) tag(ctx, P, w, x, y, P.still, 'right', a * 0.8);
    }
  };

  function prep(canvas, small, lo) {
    const dpr = lo ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function params(o) {
    const seed = hash((o.root || '') + '|' + (o.gloss || ''));
    const R = rng(seed);
    return { seed, r1: R(), r2: R(), c: o.concepts && o.concepts.length ? o.concepts : ['', ''], ar: o.arabic || '', tr: o.translit || '', small: !!o.small, quiet: !!o.quiet, still: o.stillLabel || 'a connecting word', el: 9 };
  }

  // where each picture opens from
  const FOCUS = { waves: [0.45, 0.6], rings: [0.66, 1.0], orbit: [0.55, 0.6], strands: [0.6, 0.45], dust: [0.5, 0.66], pulse: [0.5, 0.66], flow: [0.05, 0.7], bloom: [0.5, 0.68], still: [0.5, 0.6] };
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  function motes(ctx, w, h, t, seed, a) {
    const R = rng(seed ^ 0x9e3779b9);
    for (let i = 0; i < 26; i++) {
      const z = 0.3 + R() * 0.7, x = (R() * w + Math.sin(t * 0.2 * z + i) * 12) % w, y = h - ((R() * h + t * 8 * z) % h);
      ctx.fillStyle = `rgba(241,234,219,${0.18 * z * a})`; ctx.fillRect(x, y, 1.2 * z + 0.4, 1.2 * z + 0.4);
    }
  }

  window.Scenes = {
    styleFor,
    play(canvas, o) {
      const P = params(o), style = styleFor(o.root), fn = paint[style];
      let { ctx, w, h } = prep(canvas, false), raf = 0, start = performance.now(), live = true;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const onResize = () => { ({ ctx, w, h } = prep(canvas, false, lo)); };
      window.addEventListener('resize', onResize);
      let dtAvg = 16.7, last = 0, n = 0, lo = false;
      const frame = (now) => {
        if (!live) return;
        if (document.hidden) { raf = requestAnimationFrame(frame); return; }
        if (last) { const d = now - last; if (d < 200) dtAvg = dtAvg * 0.92 + d * 0.08; } last = now;
        if (!lo && ++n > 40 && dtAvg > 22) { lo = true; ({ ctx, w, h } = prep(canvas, false, true)); }
        const el = (now - start) / 1000, a = Math.min(1, el / 0.45), reveal = Math.min(1, el / 1.1);
        P.el = reduce ? 9 : el;
        ctx.clearRect(0, 0, w, h);
        motes(ctx, w, h, el, P.seed, a);
        fn(ctx, w, h, el + P.r1 * 20, P, reduce ? 1 : a * a * (3 - 2 * a));
        if (reveal < 1 && !reduce) { // open from the focal point with a soft edge
          const f = FOCUS[style] || [0.5, 0.6], fx = f[0] * w, fy = f[1] * h, R = Math.hypot(Math.max(fx, w - fx), Math.max(fy, h - fy)) * easeOut(reveal), soft = 80;
          ctx.save(); ctx.globalCompositeOperation = 'destination-in';
          const g = ctx.createRadialGradient(fx, fy, Math.max(0, R - soft), fx, fy, Math.max(1, R)); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore();
        }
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
