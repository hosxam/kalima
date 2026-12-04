/* Kalima — share an ayah as an image: night sky, gold lattice, the ayah and its meaning. */
(function () {
  'use strict';
  const K = window.Kalima, $ = K.$, I = K.I, esc = K.esc;
  const A = () => K.isAr();
  const L2 = (en, ar) => (A() ? ar : en);
  const W = 1080, H = 1350;
  let lattice = null;
  function latticeImg() {
    if (lattice) return lattice;
    lattice = new Promise((res) => {
      const el = document.querySelector('#sky .lattice'), bg = el ? getComputedStyle(el).backgroundImage : '';
      const m = bg.match(/url\("?(.*?)"?\)$/); if (!m) return res(null);
      const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null); img.src = m[1];
    });
    return lattice;
  }
  function wrap(ctx, text, maxW) {
    const words = text.split(/\s+/), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line); return lines;
  }
  async function draw(s, a, opts) {
    const d = await K.surah(s), v = d.v[a - 1];
    const Ar = opts.meaning === 'ar' ? await K.arData(s).catch(() => null) : null;
    await Promise.all([document.fonts.load('60px "Amiri Quran"', 'بسم'), document.fonts.load('italic 40px "Newsreader"', 'a'), document.fonts.load('500 40px "Newsreader"', 'a')]).catch(() => {});
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    // sky
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#17215C'); gr.addColorStop(0.5, '#0D1440'); gr.addColorStop(1, '#070B22'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const glow = (x, y, r, col, al) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${al})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(0, 0, W, H); };
    glow(W / 2, -80, 900, '216,179,106', 0.28); glow(W, H * 0.4, 700, '93,178,172', 0.10); glow(0, H * 0.85, 800, '110,90,200', 0.14);
    const img = await latticeImg();
    if (img) { // the lattice, fading out toward the bottom
      const lc = document.createElement('canvas'); lc.width = W; lc.height = H; const lg = lc.getContext('2d');
      const pat = lg.createPattern(img, 'repeat'); pat.setTransform(new DOMMatrix().scale(1.6)); lg.fillStyle = pat; lg.fillRect(0, 0, W, H);
      lg.globalCompositeOperation = 'destination-in'; const fade = lg.createLinearGradient(0, 0, 0, H); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.55, 'rgba(0,0,0,.35)'); fade.addColorStop(1, 'rgba(0,0,0,0)'); lg.fillStyle = fade; lg.fillRect(0, 0, W, H);
      g.globalAlpha = 0.16; g.drawImage(lc, 0, 0); g.globalAlpha = 1; }
    let seed = s * 1000 + a; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) { const x = rnd() * W, y = rnd() * H, r = rnd() * 1.6 + 0.4; g.fillStyle = `rgba(241,234,219,${0.2 + rnd() * 0.5})`; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
    // card frame
    const pad = 90; g.strokeStyle = 'rgba(216,179,106,.45)'; g.lineWidth = 2; g.strokeRect(pad - 30, pad - 30, W - 2 * (pad - 30), H - 2 * (pad - 30));
    g.strokeStyle = 'rgba(216,179,106,.18)'; g.strokeRect(pad - 18, pad - 18, W - 2 * (pad - 18), H - 2 * (pad - 18));
    // the ayah, sized to fit
    const arText = v.w.map((w) => w[0]).join(' '), mean = opts.meaning === 'ar' && Ar ? Ar.v[a - 1].m : opts.meaning === 'none' ? '' : v.t;
    const maxW = W - 2 * pad - 40;
    let fs = 78, lines, mlines = [], mfs = 40;
    for (;;) {
      g.font = `${fs}px "Amiri Quran"`; g.direction = 'rtl'; lines = wrap(g, arText, maxW);
      g.direction = opts.meaning === 'ar' ? 'rtl' : 'ltr'; g.font = opts.meaning === 'ar' ? `500 ${mfs}px -apple-system, "SF Arabic", "Geeza Pro", "Noto Naskh Arabic", sans-serif` : `italic ${mfs}px "Newsreader", Georgia, serif`;
      mlines = mean ? wrap(g, mean, maxW) : [];
      const hTot = lines.length * fs * 1.95 + (mlines.length ? 60 + mlines.length * mfs * 1.45 : 0);
      if (hTot < H - 2 * pad - 260 || fs <= 34) break;
      fs -= 4; mfs = Math.max(26, mfs - 1.5);
    }
    const hTot = lines.length * fs * 1.95 + (mlines.length ? 60 + mlines.length * mfs * 1.45 : 0);
    let y = (H - hTot) / 2 + fs * 0.9 - 30;
    g.textAlign = 'center'; g.fillStyle = '#F6EFE0'; g.direction = 'rtl'; g.font = `${fs}px "Amiri Quran"`;
    g.shadowColor = 'rgba(255,214,130,.35)'; g.shadowBlur = 18;
    lines.forEach((l) => { g.fillText(l, W / 2, y); y += fs * 1.95; });
    g.shadowBlur = 0;
    if (mlines.length) {
      y += 10; g.strokeStyle = 'rgba(216,179,106,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 50, y - fs * 0.9); g.lineTo(W / 2 + 50, y - fs * 0.9); g.stroke();
      y += 30 - fs * 0.2; g.fillStyle = '#C9C2B2'; g.direction = opts.meaning === 'ar' ? 'rtl' : 'ltr';
      g.font = opts.meaning === 'ar' ? `500 ${mfs}px -apple-system, "SF Arabic", "Geeza Pro", "Noto Naskh Arabic", sans-serif` : `italic ${mfs}px "Newsreader", Georgia, serif`;
      mlines.forEach((l) => { g.fillText(l, W / 2, y); y += mfs * 1.45; });
    }
    // reference and mark
    g.direction = 'ltr'; g.fillStyle = '#D8B36A'; g.font = '500 36px "Newsreader", Georgia, serif';
    g.fillText(`${K.meta(s).en} ${s}:${a}`, W / 2, H - pad - 40);
    g.font = '36px "Amiri Quran"'; g.direction = 'rtl'; g.fillText(`سورة ${K.meta(s).ar}`, W / 2, H - pad + 10);
    g.direction = 'ltr'; g.fillStyle = 'rgba(241,234,219,.45)'; g.font = '500 24px -apple-system, system-ui, sans-serif'; g.fillText('Kalima', W / 2, pad + 14);
    return c;
  }
  async function open(s, a) {
    const S = K.S, meaning0 = S.settings.shareMeaning || (K.LANG() === 'ar' ? 'ar' : 'en');
    K.sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet share-sheet"><div class="grab"></div>
      <div class="sheet-head"><h3>${L2('Share as an image', 'شارك كصورة')}</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
      <div class="share-prev" id="sp"><div class="spin"></div></div>
      <div class="seg wide" id="smean">${[['en', 'English'], ['ar', 'العربية'], ['none', L2('Ayah only', 'الآية فقط')]].map(([v, l]) => `<button data-v="${v}" class="${meaning0 === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="head-actions"><button class="pill primary" id="sgo">${I.share}<span>${L2('Share', 'مشاركة')}</span></button><button class="pill" id="ssave">${I.down}<span>${L2('Save image', 'احفظ الصورة')}</span></button></div></div>`;
    const close = () => { K.sheetRoot.innerHTML = ''; };
    $('#sbg').onclick = close; $('#sx').onclick = close;
    let canvas = null, meaning = meaning0;
    const paint = async () => { $('#sp').innerHTML = '<div class="spin"></div>'; canvas = await draw(s, a, { meaning }); const im = new Image(); im.src = canvas.toDataURL('image/jpeg', 0.9); im.alt = ''; $('#sp').innerHTML = ''; $('#sp').appendChild(im); };
    K.sheetRoot.querySelectorAll('#smean button').forEach((b) => b.onclick = () => { meaning = b.dataset.v; S.settings.shareMeaning = meaning; K.save(); K.sheetRoot.querySelectorAll('#smean button').forEach((x) => x.classList.toggle('on', x === b)); paint(); });
    const blob = () => new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.92));
    const fname = `Kalima ${s}-${a}.jpg`;
    $('#ssave').onclick = async () => { if (!canvas) return; const b = await blob(), u = URL.createObjectURL(b), el = document.createElement('a'); el.href = u; el.download = fname; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); };
    $('#sgo').onclick = async () => {
      if (!canvas) return; const b = await blob(), f = new File([b], fname, { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: `${K.meta(s).en} ${s}:${a}` }); } catch (e) {} }
      else $('#ssave').click();
    };
    paint();
  }
  window.KalimaShare = { open, draw };
})();
