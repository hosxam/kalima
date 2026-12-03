/* Kalima — a private, word-by-word Quran companion. */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const app = $('#app'), player = $('#player'), sheetRoot = $('#sheet-root');

  /* ---------------- icons ---------------- */
  const I = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.2-6.5a1 1 0 0 0 0-1.7L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    mark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    marked: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>'
  };

  /* ---------------- storage ---------------- */
  const KEY = 'kalima.v1';
  const defaults = { last: null, bookmarks: [], days: {}, seen: {}, words: 0, settings: { reciter: 'Alafasy_128kbps', autoWord: true, translit: true, arsize: 1 } };
  let S;
  try { S = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); S.settings = Object.assign({}, defaults.settings, S.settings || {}); }
  catch (e) { S = JSON.parse(JSON.stringify(defaults)); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function streak() {
    let n = 0; const d = new Date();
    if (!S.days[today()]) d.setDate(d.getDate() - 1);
    for (;;) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (S.days[k]) { n++; d.setDate(d.getDate() - 1); } else break; }
    return n;
  }
  function applySettings() { document.documentElement.style.setProperty('--arsize', S.settings.arsize); }
  applySettings();

  const RECITERS = [
    ['Alafasy_128kbps', 'Mishary Alafasy'], ['Husary_128kbps', 'Mahmoud Al-Husary'], ['Minshawy_Murattal_128kbps', 'Al-Minshawi'],
    ['Abdul_Basit_Murattal_192kbps', 'Abdul Basit'], ['Abdurrahmaan_As-Sudais_192kbps', 'As-Sudais'], ['Maher_AlMuaiqly_64kbps', 'Maher Al-Muaiqly'], ['Saood_ash-Shuraym_128kbps', 'Ash-Shuraym']
  ];
  const pad = (n, l = 3) => String(n).padStart(l, '0');
  const ayahAudio = (s, a) => `https://everyayah.com/data/${S.settings.reciter}/${pad(s)}${pad(a)}.mp3`;
  const wordAudio = (s, a, w) => `https://audio.qurancdn.com/wbw/${pad(s)}_${pad(a)}_${pad(w)}.mp3`;

  /* ---------------- data ---------------- */
  let INDEX = [], ROOTS = {};
  const cache = {};
  async function getJSON(u) { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }
  async function surah(n) { if (!cache[n]) cache[n] = getJSON(`data/s/${n}.json`); return cache[n]; }
  const meta = (n) => INDEX[n - 1];

  /* ---------------- helpers ---------------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cleanGloss = (g) => g.replace(/[()\[\]]/g, '').replace(/\s+/g, ' ').trim();
  const SOFT = new Set(['of', 'the', 'a', 'an', 'all', 'to', 'in', 'and', 'is', 'are', 'was', 'were', 'for', 'on', 'by', 'with', 'from', 'that', 'be', 'so', 'then', 'indeed', 'at', 'as', 'it', 'will', 'not', 'who', 'which', 'what']);
  function glossHTML(g) {
    const words = cleanGloss(g).split(' ');
    if (words.length === 1) return esc(words[0]);
    return words.map((w) => SOFT.has(w.toLowerCase()) ? `<i>${esc(w)}</i>` : esc(w)).join(' ');
  }
  const rootLetters = (r) => [...r].join(' ');
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
  const isBm = (s, a) => S.bookmarks.includes(`${s}:${a}`);
  function toggleBm(s, a) {
    const k = `${s}:${a}`, i = S.bookmarks.indexOf(k);
    if (i >= 0) S.bookmarks.splice(i, 1); else S.bookmarks.unshift(k);
    save(); toast(i >= 0 ? 'Bookmark removed' : 'Bookmarked ' + k); return i < 0;
  }
  const standalone = () => window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* ---------------- audio ---------------- */
  let audioState = null; // {kind:'seq', s, a, end} | {kind:'one'}
  function playUrl(url, onend) {
    player.onended = null; player.onerror = null;
    player.src = url; player.currentTime = 0;
    const p = player.play(); if (p && p.catch) p.catch(() => {});
    player.onended = onend || null;
    player.onerror = () => { toast('Audio needs an internet connection'); if (onend) stopAudio(); };
  }
  function stopAudio() { player.pause(); player.onended = null; audioState = null; document.querySelectorAll('.ayah.playing').forEach((e) => e.classList.remove('playing')); const f = $('.floating'); if (f) f.remove(); }

  /* ---------------- sky ---------------- */
  (function sky() {
    const c = $('#sky'), ctx = c.getContext('2d'); let w, h, stars = [];
    function size() {
      const d = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      stars = Array.from({ length: Math.round(w * h / 5200) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.2 + 0.2, p: Math.random() * 6, s: 0.4 + Math.random() }));
    }
    size(); addEventListener('resize', size);
    let last = 0;
    function draw(t) {
      requestAnimationFrame(draw);
      if (document.hidden || t - last < 50) return; last = t;
      const g = ctx.createRadialGradient(w * 0.5, h * 0.05, 0, w * 0.5, h * 0.05, h);
      g.addColorStop(0, '#13204f'); g.addColorStop(0.55, '#080e27'); g.addColorStop(1, '#05081a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (const s of stars) { const a = 0.25 + 0.6 * Math.abs(Math.sin(t / 1000 * s.s + s.p)); ctx.fillStyle = `rgba(210,225,255,${a})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); }
    }
    requestAnimationFrame(draw);
  })();

  /* ---------------- router ---------------- */
  let cleanup = null;
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  async function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    window.scrollTo(0, 0);
    try {
      if (parts[0] === 's' && meta(+parts[1])) await renderSurah(+parts[1], +parts[2] || 0);
      else if (parts[0] === 'a' && meta(+parts[1])) await renderExplore(+parts[1], Math.max(1, Math.min(+parts[2] || 1, meta(+parts[1]).c)));
      else renderHome();
    } catch (e) {
      console.error(e);
      app.innerHTML = `<section class="view"><div class="empty">This surah isn't downloaded yet and you're offline.<br><br><button class="pill" onclick="history.back()">Go back</button></div></section>`;
    }
  }
  addEventListener('hashchange', route);

  /* ---------------- home ---------------- */
  let homeTab = 'surahs', homeQuery = '';
  function renderHome() {
    stopAudio();
    const last = S.last;
    let cont = '';
    if (last && meta(last.s)) {
      cont = `<button class="card" id="cont"><div class="label">Continue</div><div class="meta">${esc(meta(last.s).en)} · ${last.s}:${last.a}</div><div class="ar" id="cont-ar"></div></button>`;
    }
    const install = (!standalone() && isIOS) ? `<div class="install">To install: tap <b>Share</b> in Safari, then <b>Add to Home Screen</b>. It will open full-screen and work offline.</div>` : '';
    app.innerHTML = `<section class="view">
      <div class="bar"><span style="width:40px"></span><span></span><button class="icon-btn" id="gear" aria-label="Settings">${I.gear}</button></div>
      <div class="hero"><div class="orb"></div><h1>Kalima<span>كلمة</span></h1><p>Sit with every word.</p>
        <div class="stats"><span class="stat"><b>${streak()}</b> day streak</span><span class="stat"><b>${S.words}</b> words explored</span></div></div>
      ${cont}${install}
      <label class="search">${I.search}<input id="q" type="search" placeholder="Surah name, number, or 2:255" value="${esc(homeQuery)}" autocomplete="off"></label>
      <div class="tabs"><button class="tab ${homeTab === 'surahs' ? 'on' : ''}" data-t="surahs">Surahs</button><button class="tab ${homeTab === 'marks' ? 'on' : ''}" data-t="marks">Bookmarks · ${S.bookmarks.length}</button></div>
      <div class="list" id="list"></div></section>`;
    if (last && meta(last.s)) {
      $('#cont').onclick = () => go(`#/a/${last.s}/${last.a}`);
      surah(last.s).then((d) => { const v = d.v[last.a - 1]; const el = $('#cont-ar'); if (v && el) el.textContent = v.w.map((w) => w[0]).join(' '); }).catch(() => {});
    }
    $('#gear').onclick = openSettings;
    document.querySelectorAll('.tab').forEach((b) => b.onclick = () => { homeTab = b.dataset.t; renderHome(); });
    const q = $('#q'); q.oninput = () => { homeQuery = q.value; fillList(); };
    q.onkeydown = (e) => { if (e.key === 'Enter') { const r = $('#list .row'); if (r) r.click(); } };
    fillList();
  }
  function fillList() {
    const list = $('#list'); if (!list) return;
    const q = homeQuery.trim().toLowerCase();
    let html = '';
    const m = q.match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/);
    if (m && meta(+m[1]) && +m[2] >= 1 && +m[2] <= meta(+m[1]).c) html += row(meta(+m[1]), `Go to ${m[1]}:${m[2]}`, `#/a/${m[1]}/${m[2]}`);
    if (homeTab === 'marks' && !m) {
      if (!S.bookmarks.length) html = '<div class="empty">Bookmark an ayah and it will wait for you here.</div>';
      else S.bookmarks.forEach((k) => { const [s, a] = k.split(':').map(Number); const mm = meta(s); if (mm && (!q || mm.en.toLowerCase().includes(q))) html += row(mm, `Ayah ${a}`, `#/a/${s}/${a}`, k); });
    } else {
      const norm = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
      const nq = norm(q);
      INDEX.forEach((c) => { if (!q || String(c.n) === q || norm(c.en).includes(nq) || c.tr.toLowerCase().includes(q) || c.ar.includes(homeQuery.trim())) html += row(c, `${c.tr} · ${c.c} ayahs · ${c.pl === 'makkah' ? 'Makki' : 'Madani'}`, `#/s/${c.n}`); });
      if (!html) html = '<div class="empty">No surah matches that.</div>';
    }
    list.innerHTML = html;
    list.querySelectorAll('.row').forEach((r) => r.onclick = () => go(r.dataset.h));
  }
  function row(c, sub, h, numText) {
    return `<button class="row" data-h="${h}"><span class="num">${numText ? '' : c.n}</span><span class="mid"><div class="en">${esc(c.en)}</div><div class="sub">${esc(sub)}</div></span><span class="ar">${esc(c.ar)}</span></button>`;
  }

  /* ---------------- surah ---------------- */
  async function renderSurah(n, focus) {
    const c = meta(n), d = await surah(n);
    const bism = (n !== 1 && n !== 9) ? `<div class="bism">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>` : '';
    const ayahs = d.v.map((v, i) => {
      const a = i + 1;
      return `<div class="ayah" id="ay${a}" data-a="${a}" role="button">
        <div class="top"><span class="key">${n}:${a}</span><span class="acts">
          <button data-act="play" aria-label="Play">${I.play}</button>
          <button data-act="mark" class="${isBm(n, a) ? 'on' : ''}" aria-label="Bookmark">${isBm(n, a) ? I.marked : I.mark}</button>
          <button data-act="explore" aria-label="Explore words">${I.spark}</button></span></div>
        <div class="ar">${v.w.map((w) => esc(w[0])).join(' ')}<span class="ayah-mark">${a}</span></div>
        <div class="en">${esc(v.t)}</div></div>`;
    }).join('');
    app.innerHTML = `<section class="view">
      <div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">${esc(c.en)}</div></div><button class="icon-btn" id="playall" aria-label="Play surah">${I.play}</button></div>
      <div class="surah-head"><div class="ar">${esc(c.ar)}</div><div class="en">${esc(c.tr)}</div><div class="sub">${c.c} ayahs · ${c.pl === 'makkah' ? 'Makki' : 'Madani'} · Juz ${c.j}</div></div>
      ${bism}<div>${ayahs}</div>
      <div style="display:flex;justify-content:space-between;margin-top:20px">
        ${n > 1 ? `<button class="pill" onclick="location.hash='#/s/${n - 1}'">${I.back} ${esc(meta(n - 1).en)}</button>` : '<span></span>'}
        ${n < 114 ? `<button class="pill" onclick="location.hash='#/s/${n + 1}'">${esc(meta(n + 1).en)} ${I.next}</button>` : '<span></span>'}
      </div></section>`;
    $('#back').onclick = () => go('#/');
    $('#playall').onclick = () => playSequence(n, focus || 1);
    app.querySelectorAll('.ayah').forEach((el) => {
      el.onclick = (e) => {
        const a = +el.dataset.a, b = e.target.closest('button');
        if (b && b.dataset.act === 'play') { playSequence(n, a, a); return; }
        if (b && b.dataset.act === 'mark') { const on = toggleBm(n, a); b.classList.toggle('on', on); b.innerHTML = on ? I.marked : I.mark; return; }
        go(`#/a/${n}/${a}`);
      };
    });
    if (focus) requestAnimationFrame(() => { const el = $('#ay' + focus); if (el) el.scrollIntoView({ block: 'center' }); });
    cleanup = stopAudio;
  }
  function playSequence(s, a, end) {
    stopAudio();
    const last = end || meta(s).c;
    audioState = { kind: 'seq', s, a, end: last, paused: false };
    let fl = document.createElement('div'); fl.className = 'floating';
    fl.innerHTML = `<span id="fl-t"></span><button class="round" id="fl-pp" style="width:36px;height:36px">${I.pause}</button><button class="round" id="fl-x" style="width:36px;height:36px">${I.stop}</button>`;
    document.body.appendChild(fl);
    $('#fl-x').onclick = stopAudio;
    $('#fl-pp').onclick = () => { if (player.paused) { player.play(); $('#fl-pp').innerHTML = I.pause; } else { player.pause(); $('#fl-pp').innerHTML = I.play; } };
    const step = () => {
      if (!audioState) return;
      const cur = audioState.a;
      document.querySelectorAll('.ayah.playing').forEach((e) => e.classList.remove('playing'));
      const el = $('#ay' + cur); if (el) { el.classList.add('playing'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      const t = $('#fl-t'); if (t) t.textContent = `${meta(s).en} ${s}:${cur}`;
      playUrl(ayahAudio(s, cur), () => { if (!audioState) return; if (audioState.a >= audioState.end) { stopAudio(); return; } audioState.a++; step(); });
    };
    step();
  }

  /* ---------------- explore ---------------- */
  async function renderExplore(s, a) {
    stopAudio();
    const c = meta(s), d = await surah(s), v = d.v[a - 1], W = v.w;
    S.last = { s, a }; save();
    let idx = -1, scene = null, mode = 'intro';

    app.innerHTML = `<section class="explore intro" id="ex">
      <div class="bar"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button>
        <div class="bar-title"><div class="label" style="color:var(--glow)">${esc(c.en)} ${s}:${a}</div></div>
        <button class="icon-btn" id="bm" aria-label="Bookmark">${isBm(s, a) ? I.marked : I.mark}</button></div>
      <div class="ex-top" id="top"><div class="label"><span id="wc">${W.length} words</span><span id="hint">tap a word</span></div>
        <div class="ayah-words" id="aw">${W.map((w, i) => `<span class="w" data-i="${i}"><span class="a">${esc(w[0])}</span><span class="tick"></span><span class="n">${pad(i + 1, 2)}</span></span>`).join('')}<span class="end-mark">${a}</span></div></div>
      <div class="ex-stage" id="stage"><canvas id="cv"></canvas><div class="ex-info" id="info"></div></div>
      <div class="ex-controls" id="ctl"></div></section>`;
    const ex = $('#ex'), info = $('#info'), ctl = $('#ctl'), cv = $('#cv'), top = $('#top');
    if (S.bookmarks.includes(`${s}:${a}`)) $('#bm').classList.add('on');
    $('#back').onclick = () => go(`#/s/${s}/${a}`);
    $('#bm').onclick = () => { const on = toggleBm(s, a); $('#bm').innerHTML = on ? I.marked : I.mark; $('#bm').classList.toggle('on', on); };
    app.querySelectorAll('.w').forEach((el) => el.onclick = () => selectWord(+el.dataset.i));

    function stopScene() { if (scene) { scene.stop(); scene = null; } }

    function intro() {
      mode = 'intro'; idx = -1; stopScene();
      const sm = $('.summary'); if (sm) sm.remove();
      ex.className = 'explore intro';
      app.querySelectorAll('.w.on').forEach((e) => e.classList.remove('on'));
      $('#wc').textContent = `${W.length} words`; $('#hint').textContent = 'tap a word';
      info.innerHTML = '';
      scene = Scenes.play(cv, { root: '', gloss: s + ':' + a, concepts: [], quiet: true });
      ctl.innerHTML = `<button class="round" id="pa" aria-label="Play ayah">${I.speaker}</button>
        <button class="pill primary" id="begin">Begin ${I.next}</button>
        <button class="round" id="nx" aria-label="Next ayah">${I.next}</button>`;
      $('#pa').onclick = () => playUrl(ayahAudio(s, a));
      $('#begin').onclick = () => selectWord(0);
      $('#nx').onclick = nextAyah;
    }

    function selectWord(i) {
      const sm = $('.summary'); if (sm) sm.remove();
      if (i < 0) return intro();
      if (i >= W.length) return summary();
      const first = mode !== 'word';
      mode = 'word'; idx = i; stopScene();
      ex.className = 'explore exploring';
      app.querySelectorAll('.w').forEach((e, j) => e.classList.toggle('on', j === i));
      const on = app.querySelector(`.w[data-i="${i}"]`);
      if (on) { const tr = top.getBoundingClientRect(), r = on.getBoundingClientRect(); if (r.top < tr.top || r.bottom > tr.bottom) on.scrollIntoView({ block: 'nearest', behavior: first ? 'auto' : 'smooth' }); }
      $('#wc').textContent = `Word ${i + 1} of ${W.length}`; $('#hint').textContent = 'swipe for next';
      const [ar, gl, tl, root] = W[i], R = root && ROOTS[root];
      info.innerHTML = `<div class="gloss">${glossHTML(gl)}</div>
        ${S.settings.translit ? `<div class="translit">${esc(tl)}</div>` : ''}
        <div class="rootline">${R ? `<div class="rl"><span class="label">Root</span><span class="letters">${esc(rootLetters(root))}</span></div>
          <div class="m">${esc(R.m)}</div><div class="cnt">Its root appears ${R.n.toLocaleString()} times in the Quran</div>`
          : `<div class="rl"><span class="label">No root</span></div><div class="m">a small word that joins and shapes the meaning around it</div>`}</div>`;
      // start the scene after layout settles (canvas size depends on stage height)
      requestAnimationFrame(() => { if (mode === 'word' && idx === i) scene = Scenes.play(cv, { root, gloss: gl, concepts: R ? R.c : [], arabic: ar, translit: tl }); });
      ctl.innerHTML = `<button class="round" id="pv" aria-label="Previous word">${I.back}</button>
        <div class="progress">${W.length <= 18 ? W.map((_, j) => `<span class="${j === i ? 'on' : j < i ? 'done' : ''}"></span>`).join('') : `<b class="label" style="color:var(--ink);direction:ltr">${i + 1} / ${W.length}</b>`}</div>
        <button class="round" id="nx" aria-label="Next word">${I.next}</button>`;
      $('#pv').onclick = () => selectWord(idx - 1);
      $('#nx').onclick = () => selectWord(idx + 1);
      if (S.settings.autoWord) playUrl(wordAudio(s, a, i + 1));
      const key = `${s}:${a}:${i}`;
      if (!S.seen[key]) { S.seen[key] = 1; S.words++; S.days[today()] = (S.days[today()] || 0) + 1; save(); }
    }

    function summary() {
      mode = 'summary'; idx = W.length; stopScene();
      ex.className = 'explore exploring';
      app.querySelectorAll('.w').forEach((e) => e.classList.add('on'));
      $('#wc').textContent = 'Word by word'; $('#hint').textContent = '';
      info.innerHTML = '';
      const sum = document.createElement('div'); sum.className = 'summary';
      sum.innerHTML = `<div class="strip">${W.map((w, j) => `<div class="mini"><canvas data-j="${j}"></canvas><div class="a">${esc(w[0])}</div><div class="g">${esc(cleanGloss(w[1]))}</div></div>`).join('')}</div>
        <div class="full">${esc(v.t)}</div><div class="src">${esc(c.en)} ${s}:${a} · Saheeh International</div>`;
      $('#stage').appendChild(sum);
      sum.querySelectorAll('canvas').forEach((cn) => { const w = W[+cn.dataset.j], R = w[3] && ROOTS[w[3]]; Scenes.still(cn, { root: w[3], gloss: w[1], concepts: R ? R.c : [], arabic: w[0] }); });
      sum.querySelectorAll('.mini').forEach((m, j) => m.onclick = () => { sum.remove(); selectWord(j); });
      ctl.innerHTML = `<button class="round" id="rp" aria-label="Explore again">${I.replay}</button>
        <button class="round" id="pa" aria-label="Play ayah">${I.speaker}</button>
        <button class="pill primary" id="nx">Next ayah ${I.next}</button>`;
      $('#rp').onclick = () => { sum.remove(); selectWord(0); };
      $('#pa').onclick = () => playUrl(ayahAudio(s, a));
      $('#nx').onclick = nextAyah;
    }

    function nextAyah() {
      if (a < c.c) go(`#/a/${s}/${a + 1}`);
      else if (s < 114) go(`#/a/${s + 1}/1`);
      else go('#/');
    }

    // swipe: in an RTL text, swiping right-to-left feels like "next"; accept both directions as intuitive
    let sx = 0, sy = 0;
    const stage = $('#stage');
    stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx)) return;
      if (mode === 'summary') return;
      if (dx < 0) selectWord(idx + 1); else selectWord(idx - 1);
    }, { passive: true });
    const onKey = (e) => { if (e.key === 'ArrowRight') selectWord(idx + 1); else if (e.key === 'ArrowLeft') selectWord(idx - 1); else if (e.key === 'Escape') go(`#/s/${s}/${a}`); };
    addEventListener('keydown', onKey);
    cleanup = () => { stopScene(); removeEventListener('keydown', onKey); player.pause(); };
    intro();
  }

  /* ---------------- settings ---------------- */
  function openSettings() {
    const st = S.settings;
    sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet"><div class="grab"></div><h3>Settings</h3>
      <div class="set"><div><div class="k">Reciter</div><div class="d">Used for ayah recitation</div></div><select id="rec">${RECITERS.map(([id, n]) => `<option value="${id}" ${id === st.reciter ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="set"><div><div class="k">Speak each word</div><div class="d">Plays the word's recitation when you open it</div></div><button class="toggle ${st.autoWord ? 'on' : ''}" id="tw"></button></div>
      <div class="set"><div><div class="k">Transliteration</div><div class="d">Show how each word is pronounced</div></div><button class="toggle ${st.translit ? 'on' : ''}" id="tt"></button></div>
      <div class="set"><div><div class="k">Arabic size</div></div><div class="seg" id="sz">${[[0.85, 'S'], [1, 'M'], [1.2, 'L'], [1.4, 'XL']].map(([v, l]) => `<button data-v="${v}" class="${+st.arsize === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div class="set" style="display:block"><div style="display:flex;justify-content:space-between;align-items:center"><div><div class="k">Save whole Quran offline</div><div class="d" id="offd">Text, meanings and roots for all 114 surahs (about 5 MB)</div></div><button class="pill" id="off">Download</button></div><div class="bar-prog"><i id="offp"></i></div></div>
      <div class="set"><div><div class="k">Reset progress</div><div class="d">Clears streak, words explored and last position. Keeps bookmarks.</div></div><button class="pill" id="rst">Reset</button></div>
      <div class="note">Private: no account, no tracking. Everything you do stays on this phone. Recitation streams from everyayah.com and quran.com when online.<br>Text and word meanings: Quran.com (Saheeh International). Roots: Quranic Arabic Corpus.</div></div>`;
    const close = () => { sheetRoot.innerHTML = ''; if (!location.hash || location.hash === '#/') renderHome(); };
    $('#sbg').onclick = close;
    $('#rec').onchange = (e) => { st.reciter = e.target.value; save(); };
    $('#tw').onclick = (e) => { st.autoWord = !st.autoWord; e.target.classList.toggle('on', st.autoWord); save(); };
    $('#tt').onclick = (e) => { st.translit = !st.translit; e.target.classList.toggle('on', st.translit); save(); };
    $('#sz').querySelectorAll('button').forEach((b) => b.onclick = () => { st.arsize = +b.dataset.v; save(); applySettings(); $('#sz').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); });
    $('#rst').onclick = () => { if (confirm('Reset your progress?')) { S.days = {}; S.seen = {}; S.words = 0; S.last = null; save(); toast('Progress reset'); } };
    $('#off').onclick = async () => {
      const btn = $('#off'); btn.disabled = true; let done = 0, fail = 0;
      for (let n = 1; n <= 114; n++) {
        try { const r = await fetch(`data/s/${n}.json`, { cache: 'reload' }); if (!r.ok) fail++; } catch (e) { fail++; }
        done++; const p = $('#offp'); if (p) p.style.width = (done / 114 * 100) + '%';
      }
      const d = $('#offd'); if (d) d.textContent = fail ? `${114 - fail} of 114 saved. Try again for the rest.` : 'All 114 surahs saved on this phone.';
      btn.disabled = false; btn.textContent = fail ? 'Retry' : 'Saved';
    };
  }

  /* ---------------- boot ---------------- */
  (async function boot() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    try { [INDEX, ROOTS] = await Promise.all([getJSON('data/index.json'), getJSON('data/roots.json')]); }
    catch (e) { app.innerHTML = '<section class="view"><div class="empty">Couldn\'t load. Check your connection and reopen.</div></section>'; return; }
    route();
  })();
})();
