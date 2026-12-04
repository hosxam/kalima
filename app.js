/* Kalima — a private, word-by-word Quran companion. */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const app = $('#app'), player = $('#player'), sheetRoot = $('#sheet-root');
  const wordPlayer = new Audio(); wordPlayer.preload = 'auto';

  /* ---------------- icons ---------------- */
  const I = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.2-6.5a1 1 0 0 0 0-1.7L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2v14H6zM20 5.8v12.4a.8.8 0 0 1-1.2.7L9.6 12.7a.8.8 0 0 1 0-1.4l9.2-6.2a.8.8 0 0 1 1.2.7z"/></svg>',
    fwd: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 5h2v14h-2zM4 5.8v12.4a.8.8 0 0 0 1.2.7l9.2-6.2a.8.8 0 0 0 0-1.4L5.2 5.1A.8.8 0 0 0 4 5.8z"/></svg>',
    mark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    marked: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5v13"/></svg>',
    beads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="4.5" r="1.6"/><circle cx="17.3" cy="6.7" r="1.6"/><circle cx="19.5" cy="12" r="1.6"/><circle cx="17.3" cy="17.3" r="1.6"/><circle cx="6.7" cy="6.7" r="1.6"/><circle cx="4.5" cy="12" r="1.6"/><circle cx="6.7" cy="17.3" r="1.6"/><path d="M12 19.5v2.5M10.5 22h3"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 12h12"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
    mihrab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 21V11c0-4 3.5-6.5 7-9 3.5 2.5 7 5 7 9v10z"/><path d="M9.5 21v-6.5c0-1.6 1.1-2.8 2.5-3.8 1.4 1 2.5 2.2 2.5 3.8V21"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>'
  };

  const MARK = `<svg class="mark" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="mk-light" cx="50%" cy="62%" r="60%"><stop offset="0" stop-color="#FFF7E4"/><stop offset=".55" stop-color="#F3D9A0"/><stop offset="1" stop-color="#D8B36A"/></radialGradient><filter id="mk-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs><path d="M42.6 66.5 V50.5 C42.6 41.5 46.6 35.5 50 30.5 C53.4 35.5 57.4 41.5 57.4 50.5 V66.5 Z" fill="#F3D9A0" opacity=".55" filter="url(#mk-soft)"/><polygon points="50.00,10.00 61.72,21.72 78.28,21.72 78.28,38.28 90.00,50.00 78.28,61.72 78.28,78.28 61.72,78.28 50.00,90.00 38.28,78.28 21.72,78.28 21.72,61.72 10.00,50.00 21.72,38.28 21.72,21.72 38.28,21.72" fill="none" stroke="#D8B36A" stroke-width="2.6" stroke-linejoin="round"/><polygon points="50.00,15.50 60.10,25.60 74.40,25.60 74.40,39.90 84.50,50.00 74.40,60.10 74.40,74.40 60.10,74.40 50.00,84.50 39.90,74.40 25.60,74.40 25.60,60.10 15.50,50.00 25.60,39.90 25.60,25.60 39.90,25.60" fill="none" stroke="#A88748" stroke-width="1" stroke-linejoin="round" opacity=".8"/><path d="M42.6 66.5 V50.5 C42.6 41.5 46.6 35.5 50 30.5 C53.4 35.5 57.4 41.5 57.4 50.5 V66.5 Z" fill="url(#mk-light)"/></svg>`;

  /* ---------------- storage ---------------- */
  const KEY = 'kalima.v1';
  const defaults = { last: null, bookmarks: [], days: {}, seen: {}, words: 0, dl: {}, textSaved: false,
    dhikr: null, arSaved: false,
    settings: { reciter: 7, autoWord: true, translit: true, arsize: 1, continueNext: true, follow: true, lang: 'en', dhikrSound: true, tajweed: false } };
  let S;
  try { S = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); S.settings = Object.assign({}, defaults.settings, S.settings || {}); }
  catch (e) { S = JSON.parse(JSON.stringify(defaults)); }
  if (typeof S.settings.reciter !== 'number') S.settings.reciter = 7; // migrate from the first version
  S.dl = S.dl || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => dayKey(new Date());
  function streak() {
    let n = 0; const d = new Date();
    if (!S.days[today()]) d.setDate(d.getDate() - 1);
    while (S.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function applySettings() { document.documentElement.style.setProperty('--arsize', S.settings.arsize); }
  applySettings();

  const RECITERS = [[7, 'Mishary Alafasy'], [6, 'Mahmoud Al-Husary'], [9, 'Al-Minshawi'], [2, 'Abdul Basit (Murattal)'], [1, 'Abdul Basit (Mujawwad)'],
    [3, 'As-Sudais'], [10, 'Ash-Shuraym'], [4, 'Abu Bakr Ash-Shatri'], [5, 'Hani Ar-Rifai'], [97, 'Yasser Ad-Dossari'], [161, 'Khalifa Al-Tunaiji']];
  const reciterName = (r) => (RECITERS.find((x) => x[0] === r) || [0, ''])[1];
  const pad = (n, l = 3) => String(n).padStart(l, '0');
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const arNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
  const ayahMark = (a) => `<span class="am">۝${arNum(a)}</span>`;
  const wordAudio = (s, a, w) => `https://audio.qurancdn.com/wbw/${pad(s)}_${pad(a)}_${pad(w)}.mp3`;
  const mb = (b) => b >= 1e9 ? (b / 1e9).toFixed(2) + ' GB' : b >= 1e6 ? Math.round(b / 1e6) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';

  /* ---------------- data ---------------- */
  let INDEX = [], ROOTS = {}, SIZES = {};
  const cache = {}, tcache = {};
  async function getJSON(u) { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }
  async function surah(n) { if (!cache[n]) cache[n] = getJSON(`data/s/${n}.json`).catch((e) => { delete cache[n]; throw e; }); return cache[n]; }
  async function timing(r, s) { const k = r + ':' + s; if (!tcache[k]) tcache[k] = getJSON(`data/t/${r}/${s}.json`).catch((e) => { delete tcache[k]; throw e; }); return tcache[k]; }
  const meta = (n) => INDEX[n - 1];
  const acache = {}; let ROOTS_AR = null;
  async function arData(n) { if (!acache[n]) acache[n] = getJSON(`data/ar/${n}.json`).catch((e) => { delete acache[n]; throw e; }); return acache[n]; }
  async function loadRootsAr() { if (!ROOTS_AR) { try { ROOTS_AR = await getJSON('data/roots_ar.json'); } catch (e) { ROOTS_AR = null; } } return ROOTS_AR; }
  const tjcache = {};
  async function tjData(n) { if (!tjcache[n]) tjcache[n] = getJSON(`data/tj/${n}.json`).catch((e) => { delete tjcache[n]; throw e; }); return tjcache[n]; }
  const LANG = () => S.settings.lang || 'en';
  const needAr = () => LANG() !== 'en';
  const arCount = (n) => Number(n).toLocaleString('ar-EG');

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
  let toastT = 0;
  function toast(msg) { const old = $('.toast'); if (old) old.remove(); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2600); }
  const isBm = (s, a) => S.bookmarks.includes(`${s}:${a}`);
  function toggleBm(s, a) {
    const k = `${s}:${a}`, i = S.bookmarks.indexOf(k);
    if (i >= 0) S.bookmarks.splice(i, 1); else S.bookmarks.unshift(k);
    save(); toast(i >= 0 ? 'Bookmark removed' : 'Bookmarked ' + k); return i < 0;
  }
  const standalone = () => window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function persist() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} }

  /* ================= offline audio store ================= */
  const AUDIO_CACHE = 'kalima-audio-v1';
  const dlKey = (r, s) => r + ':' + s;
  const isSaved = (r, s) => !!S.dl[dlKey(r, s)];
  const DL = { queue: [], cur: null, listeners: new Set(), progress: {} };
  const emitDL = () => DL.listeners.forEach((f) => { try { f(); } catch (e) {} });
  function queueDownload(r, s) {
    if (isSaved(r, s) || DL.queue.some((q) => q.r === r && q.s === s) || (DL.cur && DL.cur.r === r && DL.cur.s === s)) return;
    DL.queue.push({ r, s }); persist(); emitDL(); pump();
  }
  function cancelDownloads(onlyKey) {
    DL.queue = onlyKey ? DL.queue.filter((q) => dlKey(q.r, q.s) !== onlyKey) : [];
    if (DL.cur && (!onlyKey || dlKey(DL.cur.r, DL.cur.s) === onlyKey)) DL.cur.ctrl.abort();
    emitDL();
  }
  async function pump() {
    if (DL.cur || !DL.queue.length) return;
    const job = DL.queue.shift(); job.ctrl = new AbortController(); DL.cur = job; DL.progress[dlKey(job.r, job.s)] = 0; emitDL();
    try {
      const t = await timing(job.r, job.s);
      // keep the text and timings for this surah offline too
      try { await Promise.all([fetch(`data/t/${job.r}/${job.s}.json`), fetch(`data/s/${job.s}.json`)]); } catch (e) {}
      const res = await fetch(t.u, { signal: job.ctrl.signal, mode: 'cors' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const total = +res.headers.get('content-length') || (SIZES[job.r] || [])[job.s - 1] || 0;
      // stream straight into storage (no big file held in memory); count bytes on a second branch for progress
      const [toCache, toCount] = res.body.tee();
      const c = await caches.open(AUDIO_CACHE);
      const putting = c.put(t.u, new Response(toCache, { headers: { 'Content-Type': 'audio/mpeg', ...(total ? { 'Content-Length': String(total) } : {}) } }));
      const reader = toCount.getReader(); let got = 0, lastEmit = 0;
      for (;;) {
        const { done, value } = await reader.read(); if (done) break;
        got += value.length;
        if (total && performance.now() - lastEmit > 250) { DL.progress[dlKey(job.r, job.s)] = Math.min(0.99, got / total); emitDL(); lastEmit = performance.now(); }
      }
      await putting;
      const blob = { size: got };
      S.dl[dlKey(job.r, job.s)] = blob.size; save();
      if (P.loadedKey === dlKey(job.r, job.s) && !playing()) P.loadedKey = null; // switch to the saved copy next time
    } catch (e) {
      if (e.name !== 'AbortError') { toast(navigator.onLine ? `Couldn't save ${meta(job.s).en}. Try again.` : 'Downloads need an internet connection'); DL.queue = []; }
    }
    delete DL.progress[dlKey(job.r, job.s)]; DL.cur = null; emitDL(); pump();
  }
  async function removeDownload(r, s) {
    try { const t = await timing(r, s); const c = await caches.open(AUDIO_CACHE); await c.delete(t.u); } catch (e) {}
    delete S.dl[dlKey(r, s)]; save(); if (P.r === r && P.s === s) P.loadedKey = null; emitDL();
  }
  // reconcile the saved list with what is really in the cache (storage can be cleared by iOS)
  async function verifyDownloads() {
    try {
      const c = await caches.open(AUDIO_CACHE), keys = new Set((await c.keys()).map((q) => q.url));
      let changed = false;
      for (const k of Object.keys(S.dl)) { const [r, s] = k.split(':').map(Number); try { const t = await timing(r, s); if (!keys.has(t.u)) { delete S.dl[k]; changed = true; } } catch (e) {} }
      if (changed) { save(); emitDL(); }
    } catch (e) {}
  }

  /* ================= player ================= */
  // One long file per surah + exact timings for every ayah and word.
  const P = { r: 0, s: 0, t: null, src: '', blobUrl: '', loadedKey: null, mode: null, stopAt: null, a: 0, w: 0, listeners: new Set(), pendingSeek: null, raf: 0 };
  const emitP = () => P.listeners.forEach((f) => { try { f(); } catch (e) {} });
  const playing = () => !player.paused && !player.ended;

  // iOS only allows audio that starts inside a tap; unlock the element on the first touch.
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  let unlocked = false;
  function unlock() {
    if (unlocked) return; unlocked = true;
    [player, wordPlayer].forEach((el) => { if (!el.src) { el.src = SILENT; const p = el.play(); if (p && p.catch) p.catch(() => {}); } });
  }
  addEventListener('touchend', unlock, { capture: true, once: true });
  addEventListener('click', unlock, { capture: true, once: true });

  async function prepare(s) {
    const r = S.settings.reciter, key = dlKey(r, s);
    if (P.loadedKey === key) return;
    const t = await timing(r, s);
    let src = t.u;
    if (isSaved(r, s)) {
      try {
        const hit = await (await caches.open(AUDIO_CACHE)).match(t.u);
        if (!hit) { delete S.dl[key]; save(); }
        else if (navigator.serviceWorker && navigator.serviceWorker.controller) src = new URL('_audio?u=' + encodeURIComponent(t.u), location.href).href;
        else { const b = await hit.blob(); if (P.blobUrl) URL.revokeObjectURL(P.blobUrl); P.blobUrl = URL.createObjectURL(b); src = P.blobUrl; }
      } catch (e) {}
    }
    if (player.src !== src) { player.src = src; player.load(); }
    Object.assign(P, { r, s, t, src, loadedKey: key, a: 0, w: 0 });
  }
  function seekTo(ms) {
    const go = () => { try { player.currentTime = ms / 1000; } catch (e) {} };
    if (player.readyState >= 1) go(); else { P.pendingSeek = ms; player.addEventListener('loadedmetadata', function f() { player.removeEventListener('loadedmetadata', f); if (P.pendingSeek != null) { try { player.currentTime = P.pendingSeek / 1000; } catch (e) {} P.pendingSeek = null; } }); }
  }
  function startPlay() { const p = player.play(); if (p && p.catch) p.catch((e) => { if (e.name === 'NotAllowedError') toast('Tap play again to start'); }); tick(); }
  async function playSurah(s, a = 1) {
    wordPlayer.pause();
    try { await prepare(s); } catch (e) { toast('Recitation needs internet, or save this surah offline first'); return; }
    P.mode = 'surah'; P.stopAt = null;
    seekTo(a <= 1 ? 0 : P.t.v[a - 1][0]); startPlay(); setMeta(); emitP();
  }
  async function playAyah(s, a) {
    wordPlayer.pause();
    try { await prepare(s); } catch (e) { toast('Recitation needs internet, or save this surah offline first'); return; }
    const v = P.t.v[a - 1]; P.mode = 'ayah'; P.stopAt = v[1];
    seekTo(v[0]); startPlay(); setMeta(); emitP();
  }
  async function playWord(s, a, w) {
    if (P.mode === 'surah' && playing()) return; // don't talk over a recitation
    const r = S.settings.reciter;
    if (isSaved(r, s)) { // offline: cut the word out of the saved surah recitation
      try { await prepare(s); const seg = (P.t.v[a - 1][2] || []).find((g) => g[0] === w); if (seg) { P.mode = 'clip'; P.stopAt = seg[2]; seekTo(seg[1]); startPlay(); return; } } catch (e) {}
    }
    if (!navigator.onLine) return;
    player.pause(); wordPlayer.src = wordAudio(s, a, w); const p = wordPlayer.play(); if (p && p.catch) p.catch(() => {});
  }
  function pause() { player.pause(); emitP(); }
  function resume() { if (P.t) { startPlay(); emitP(); } }
  function stop() { player.pause(); wordPlayer.pause(); P.mode = null; P.stopAt = null; emitP(); }
  function stepAyah(d) {
    if (!P.t) return; const a = Math.max(1, Math.min(P.t.v.length, (P.a || 1) + d));
    if (P.mode === 'surah') { seekTo(P.t.v[a - 1][0]); if (player.paused) startPlay(); } else playAyah(P.s, a);
  }
  function locate(ms) {
    const v = P.t.v; let lo = 0, hi = v.length - 1, a = 0;
    if (ms < v[0][0]) return [0, 0];
    while (lo <= hi) { const m = (lo + hi) >> 1; if (v[m][0] <= ms) { a = m; lo = m + 1; } else hi = m - 1; }
    let w = 0; for (const g of v[a][2]) { if (ms >= g[1] && ms < g[2]) { w = g[0]; break; } }
    return [a + 1, w];
  }
  function onTime() {
    if (!P.t) return;
    const ms = player.currentTime * 1000;
    if (P.stopAt != null && ms >= P.stopAt) { player.pause(); P.stopAt = null; const was = P.mode; P.mode = null; if (was !== 'clip') emitP(); return; }
    if (P.mode === 'clip') return;
    const [a, w] = locate(ms);
    if (a !== P.a || w !== P.w) { const ayahChanged = a !== P.a; P.a = a; P.w = w; if (ayahChanged) setMeta(); emitP(); }
  }
  function tick() { cancelAnimationFrame(P.raf); const f = () => { onTime(); if (!player.paused) P.raf = requestAnimationFrame(f); }; P.raf = requestAnimationFrame(f); }
  player.addEventListener('timeupdate', onTime); // keeps working with the screen locked
  player.addEventListener('play', () => { tick(); emitP(); });
  player.addEventListener('pause', emitP);
  player.addEventListener('ended', () => {
    if (P.mode === 'surah' && S.settings.continueNext && P.s < 114) { playSurah(P.s + 1, 1); return; }
    P.mode = null; emitP();
  });
  player.addEventListener('error', () => {
    if (!player.src || player.src.startsWith('data:')) return;
    if (P.mode) toast(navigator.onLine ? 'Couldn\'t load the recitation' : 'Offline: save this surah to listen without internet');
    P.mode = null; P.loadedKey = null; emitP();
  });
  function setMeta() {
    if (!('mediaSession' in navigator) || !P.s) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: `${meta(P.s).en}${P.a ? ' · ' + P.s + ':' + P.a : ''}`, artist: reciterName(P.r), album: 'Kalima', artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    } catch (e) {}
  }
  if ('mediaSession' in navigator) {
    const h = (k, f) => { try { navigator.mediaSession.setActionHandler(k, f); } catch (e) {} };
    h('play', resume); h('pause', pause); h('stop', stop);
    h('previoustrack', () => stepAyah(-1)); h('nexttrack', () => stepAyah(1));
    h('seekto', (d) => { if (d.seekTime != null) player.currentTime = d.seekTime; });
  }

  /* ---------------- mini player (shows whenever a surah is playing) ---------------- */
  const mini = document.createElement('div'); mini.className = 'mini-player'; mini.hidden = true;
  mini.innerHTML = `<div class="mp-bar"><i></i></div><button class="mp-info" id="mp-go"><span class="mp-t"></span><span class="mp-s"></span></button>
    <button class="mp-b" id="mp-prev" aria-label="Previous ayah">${I.prev}</button><button class="mp-b main" id="mp-pp" aria-label="Play or pause">${I.pause}</button>
    <button class="mp-b" id="mp-next" aria-label="Next ayah">${I.fwd}</button><button class="mp-b" id="mp-x" aria-label="Stop">${I.close}</button>`;
  document.body.appendChild(mini);
  $('#mp-prev', mini).onclick = () => stepAyah(-1);
  $('#mp-next', mini).onclick = () => stepAyah(1);
  $('#mp-pp', mini).onclick = () => playing() ? pause() : resume();
  $('#mp-x', mini).onclick = stop;
  $('#mp-go', mini).onclick = () => { if (P.s) go(`#/s/${P.s}/${P.a || 1}`); };
  let inExplore = false;
  function renderMini() {
    const show = P.mode === 'surah' && !inExplore;
    mini.hidden = !show; document.body.classList.toggle('has-mini', show);
    if (!show) return;
    $('.mp-t', mini).textContent = `${meta(P.s).en} ${P.s}:${P.a || 1}`;
    $('.mp-s', mini).textContent = reciterName(P.r) + (isSaved(P.r, P.s) ? ', saved' : '');
    $('#mp-pp', mini).innerHTML = playing() ? I.pause : I.play;
  }
  P.listeners.add(renderMini);
  setInterval(() => { if (!mini.hidden && player.duration) $('.mp-bar i', mini).style.width = (player.currentTime / player.duration * 100) + '%'; }, 500);

  /* ---------------- sky: painted once, never animated ---------------- */
  (function sky() {
    const c = $('#sky'), ctx = c.getContext('2d');
    function paint() {
      const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const g = ctx.createRadialGradient(w * 0.5, -h * 0.1, 0, w * 0.5, -h * 0.1, h * 1.1);
      g.addColorStop(0, '#182350'); g.addColorStop(0.6, '#0D1430'); g.addColorStop(1, '#090E24');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0, n = Math.round(w * h / 9000); i < n; i++) { const x = rnd() * w, y = rnd() * h, r = rnd() * 0.9 + 0.25; ctx.fillStyle = `rgba(241,234,219,${0.15 + rnd() * 0.45})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); }
    }
    paint(); let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(paint, 150); });
  })();

  /* ---------------- router ---------------- */
  let cleanup = null, booted = false, lastHash = location.hash;
  const parse = (h) => h.replace(/^#\/?/, '').split('/').filter(Boolean);
  function navKind(from, to) {
    const a = parse(from), b = parse(to);
    const depth = (p) => !p[0] ? 0 : (p[0] === 'd' || p[0] === 'p') ? (p[1] ? 1 : 0) : p[0] === 's' ? 1 : p[0] === 'a' ? 2 : 0;
    const da = depth(a), db = depth(b);
    if (from === to) return 'none';
    if (da === 0 && db === 0) return 'tab';
    if (db > da) return 'forward';
    if (db < da) return 'back';
    const key = (p) => (+p[1] || 0) * 1000 + (+p[2] || 0); // same depth: next ayah or surah moves forward
    return key(b) >= key(a) ? 'forward' : 'back';
  }
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  async function render() {
    if (cleanup) { cleanup(); cleanup = null; }
    sheetRoot.innerHTML = '';
    const parts = parse(location.hash);
    inExplore = parts[0] === 'a' || ((parts[0] === 'd' || parts[0] === 'p') && !!parts[1]);
    document.body.classList.toggle('has-tabbar', !parts[0] || ((parts[0] === 'd' || parts[0] === 'p') && !parts[1]));
    renderMini();
    window.scrollTo(0, 0);
    try {
      if (parts[0] === 'p' && parts[1] === 'qibla') renderQibla();
      else if (parts[0] === 'p') renderPrayer();
      else if (parts[0] === 'd' && parts[1]) renderJourney(parts[1]);
      else if (parts[0] === 'd') renderDhikrList();
      else if (parts[0] === 's' && meta(+parts[1])) await renderSurah(+parts[1], +parts[2] || 0);
      else if (parts[0] === 'a' && meta(+parts[1])) await renderExplore(+parts[1], Math.max(1, Math.min(+parts[2] || 1, meta(+parts[1]).c)));
      else renderHome();
    } catch (e) {
      console.error(e);
      app.innerHTML = `<section class="view"><div class="empty">This surah isn't saved on your phone yet, and you're offline.<br><br><button class="pill" id="eb">Back to surahs</button></div></section>`;
      $('#eb').onclick = () => go('#/');
    }
  }
  async function route() {
    const to = location.hash, kind = booted ? navKind(lastHash, to) : 'none'; lastHash = to;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (kind !== 'none' && !reduce && document.startViewTransition) {
      document.documentElement.dataset.nav = kind;
      const vt = document.startViewTransition(render);
      try { await vt.finished; } catch (e) {}
    } else {
      await render();
      if (kind !== 'none' && !reduce) { const v = app.firstElementChild; if (v) v.classList.add('enter-' + kind); }
    }
    booted = true;
  }
  addEventListener('hashchange', route);

  /* ---------------- home ---------------- */
  let homeTab = 'surahs', homeQuery = '';
  function homeLine() {
    const st = streak(), w = S.words;
    if (!w && !st) return 'Open any ayah and tap a word to see what it means.';
    const parts = [];
    if (st) parts.push(`${st}-day streak`);
    parts.push(`${w.toLocaleString()} ${w === 1 ? 'word' : 'words'} explored`);
    return parts.join(', ');
  }
  function renderHome() {
    const last = S.last;
    let cont = '';
    if (last && meta(last.s)) cont = `<button class="card" id="cont"><div class="label">Continue reading</div><div class="meta">${esc(meta(last.s).en)} ${last.s}:${last.a}</div><div class="ar" id="cont-ar"></div></button>`;
    const install = (!standalone() && isIOS) ? `<div class="install">To install: tap <b>Share</b> in Safari, then <b>Add to Home Screen</b>. Open Kalima from your Home Screen and save surahs there; Safari and the Home Screen app keep separate storage.</div>` : '';
    app.innerHTML = `<section class="view">
      <header class="masthead"><div class="id">${MARK}<h1>Kalima<span class="ar">كلمة</span></h1></div><button class="icon-btn" id="gear" aria-label="Settings">${I.gear}</button></header>
      <p class="tagline">${homeLine()}</p>
      ${cont}${install}
      <label class="search">${I.search}<input id="q" type="search" placeholder="Surah name, number, or 2:255" value="${esc(homeQuery)}" autocomplete="off" enterkeyhint="go"></label>
      <div class="tabs"><button class="tab ${homeTab === 'surahs' ? 'on' : ''}" data-t="surahs">Surahs</button><button class="tab ${homeTab === 'marks' ? 'on' : ''}" data-t="marks">Bookmarks</button><button class="tab ${homeTab === 'saved' ? 'on' : ''}" data-t="saved">Saved</button></div>
      <div class="list" id="list"></div></section>${navHTML('q')}`;
    wireNav();
    if (last && meta(last.s)) {
      $('#cont').onclick = () => go(`#/a/${last.s}/${last.a}`);
      surah(last.s).then((d) => { const v = d.v[last.a - 1]; const el = $('#cont-ar'); if (v && el) el.textContent = v.w.map((w) => w[0]).join(' '); }).catch(() => {});
    }
    $('#gear').onclick = openSettings;
    document.querySelectorAll('.tab').forEach((b) => b.onclick = () => { homeTab = b.dataset.t; renderHome(); });
    const q = $('#q'); q.oninput = () => { homeQuery = q.value; fillList(); };
    q.onkeydown = (e) => { if (e.key === 'Enter') { const r = $('#list .row'); if (r) { q.blur(); r.click(); } } };
    fillList();
  }
  DL.listeners.add(() => { if (homeTab === 'saved' && $('#list') && !location.hash.replace(/^#\/?/, '')) fillList(); });
  function fillList() {
    const list = $('#list'); if (!list) return;
    const q = homeQuery.trim().toLowerCase();
    let html = '';
    const m = q.match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/);
    if (m && meta(+m[1]) && +m[2] >= 1 && +m[2] <= meta(+m[1]).c) html += row(meta(+m[1]), `Go to ${m[1]}:${m[2]}`, `#/a/${m[1]}/${m[2]}`);
    const norm = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, ''), nq = norm(q);
    const match = (c) => !q || String(c.n) === q || norm(c.en).includes(nq) || c.tr.toLowerCase().includes(q) || c.ar.includes(homeQuery.trim());
    if (homeTab === 'marks' && !m) {
      if (!S.bookmarks.length) html = '<div class="empty">No bookmarks yet.<br>Tap the bookmark on any ayah to keep it here.</div>';
      else S.bookmarks.forEach((k) => { const [s, a] = k.split(':').map(Number); const mm = meta(s); if (mm && match(mm)) html += row(mm, `Ayah ${a}`, `#/a/${s}/${a}`); });
    } else if (homeTab === 'saved' && !m) {
      const r = S.settings.reciter, saved = INDEX.filter((c) => isSaved(r, c.n) && match(c));
      const busy = [DL.cur, ...DL.queue].filter(Boolean).filter((j) => j.r === r);
      busy.forEach((j) => { const c = meta(j.s), p = DL.progress[dlKey(j.r, j.s)]; html += row(c, p != null ? `Saving… ${Math.round(p * 100)}%` : 'Waiting to save…', `#/s/${c.n}`); });
      saved.forEach((c) => { html += row(c, `${reciterName(r)}, ${mb(S.dl[dlKey(r, c.n)])}`, `#/s/${c.n}`); });
      if (!html) html = `<div class="empty">Nothing saved for ${esc(reciterName(r))} yet.<br>Open a surah and tap <b>Save offline</b> to listen without internet.</div>`;
    } else {
      INDEX.forEach((c) => { if (match(c)) html += row(c, `${c.tr}, ${c.c} ayahs`, `#/s/${c.n}`, isSaved(S.settings.reciter, c.n)); });
      if (!html) html = '<div class="empty">No surah matches that.</div>';
    }
    list.innerHTML = html;
    list.querySelectorAll('.row').forEach((r) => r.onclick = () => go(r.dataset.h));
  }
  function row(c, sub, h, saved) {
    return `<button class="row" data-h="${h}"><span class="num">${c.n}</span><span class="mid"><div class="en">${esc(c.en)}${saved ? `<span class="saved-dot" title="Saved offline">${I.check}</span>` : ''}</div><div class="sub">${esc(sub)}</div></span><span class="ar">${esc(c.ar)}</span></button>`;
  }

  /* ---------------- meaning language ---------------- */
  function meaningHTML(v, A, i, compact) {
    const L = LANG(), en = `<div class="en">${esc(v.t)}</div>`;
    if (L === 'en' || !A || !A.v[i]) return en;
    const x = A.v[i];
    const ar = (compact && x.g) ? `<div class="tafsir dim" dir="rtl">يُنظر تفسير الآية ${arCount(x.g)}</div>` : `<div class="tafsir" dir="rtl">${esc(x.m)}</div>`;
    return L === 'ar' ? ar : en + ar;
  }
  // the Arabic meaning of a word: classical gharib dictionary first, then the root's meaning
  function wordAr(A, a, i, root) {
    const x = A && A.v[a - 1] && A.v[a - 1].w[i];
    if (x) return { text: x[0], phrase: x[1], src: 'gharib' };
    const R = root && ROOTS_AR && ROOTS_AR[root];
    if (R) return { text: R.m, phrase: '', src: 'root' };
    return { text: 'حرف أو أداة تربط الكلام وتبيّن معناه', phrase: '', src: 'none' };
  }

  /* ---------------- surah ---------------- */
  async function renderSurah(n, focus) {
    const c = meta(n), d = await surah(n);
    const A = needAr() ? await arData(n).catch(() => null) : null;
    const TJ = S.settings.tajweed ? await tjData(n).catch(() => null) : null;
    const wordHTML = (v, i, j) => (TJ && TJ[i] && TJ[i][j]) ? TJ[i][j] : esc(v.w[j][0]);
    const bism = (n !== 1 && n !== 9) ? `<div class="bism">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>` : '';
    const ayahs = d.v.map((v, i) => {
      const a = i + 1;
      return `<div class="ayah" id="ay${a}" data-a="${a}">
        <div class="top"><span class="key">${n}:${a}</span><span class="acts">
          <button data-act="play" aria-label="Play from this ayah">${I.play}</button>
          <button data-act="mark" class="${isBm(n, a) ? 'on' : ''}" aria-label="Bookmark">${isBm(n, a) ? I.marked : I.mark}</button>
          <button data-act="explore" aria-label="Explore words">${I.spark}</button></span></div>
        <div class="ar">${v.w.map((w, j) => `<span class="sw" data-w="${j + 1}">${wordHTML(v, i, j)}</span>`).join(' ')} ${ayahMark(a)}</div>
        ${meaningHTML(v, A, i, true)}</div>`;
    }).join('');
    app.innerHTML = `<section class="view surah-view">
      <div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">${esc(c.en)}</div></div><button class="icon-btn" id="gear" aria-label="Settings">${I.gear}</button></div>
      <div class="surah-head"><div class="ar">${esc(c.ar)}</div><div class="en">${esc(c.tr)}</div><div class="sub">${c.pl === 'makkah' ? 'Makki' : 'Madani'}, ${c.c} ayahs, juz ${c.j}</div>
        <div class="head-actions"><button class="pill primary" id="playall">${I.play}<span>Play surah</span></button><button class="pill" id="dl"></button></div>
        <div class="reciter-line" id="recl"></div>${TJ ? '<button class="tj-link" id="tjg">Tajweed colour guide</button>' : ''}</div>
      ${bism}<div id="ayahs">${ayahs}</div>
      <div class="pager">
        ${n > 1 ? `<button class="pill" data-go="#/s/${n - 1}">${I.back} ${esc(meta(n - 1).en)}</button>` : '<span></span>'}
        ${n < 114 ? `<button class="pill" data-go="#/s/${n + 1}">${esc(meta(n + 1).en)} ${I.next}</button>` : '<span></span>'}
      </div></section>`;
    $('#back').onclick = () => go('#/');
    $('#gear').onclick = openSettings;
    if ($('#tjg')) $('#tjg').onclick = openTajweedGuide;
    app.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
    const r = () => S.settings.reciter;
    const playAll = $('#playall'), dlBtn = $('#dl');
    const isThis = () => P.mode === 'surah' && P.s === n && P.r === r();
    playAll.onclick = () => { if (isThis()) { playing() ? pause() : resume(); } else playSurah(n, 1); };
    dlBtn.onclick = () => {
      const k = dlKey(r(), n);
      if (isSaved(r(), n)) { if (confirm(`Remove the saved recitation of ${c.en} (${mb(S.dl[k])})?`)) removeDownload(r(), n); }
      else if (DL.progress[k] != null || DL.queue.some((q) => dlKey(q.r, q.s) === k)) cancelDownloads(k);
      else queueDownload(r(), n);
    };
    function paintHead() {
      const k = dlKey(r(), n), p = DL.progress[k], queued = DL.queue.some((q) => dlKey(q.r, q.s) === k);
      const size = (SIZES[r()] || [])[n - 1];
      if (isSaved(r(), n)) { dlBtn.innerHTML = `${I.check}<span>Saved offline</span>`; dlBtn.className = 'pill saved'; }
      else if (p != null) { dlBtn.innerHTML = `<span class="ring" style="--p:${p}"></span><span>Saving ${Math.round(p * 100)}%</span>`; dlBtn.className = 'pill'; }
      else if (queued) { dlBtn.innerHTML = `<span>Waiting to save</span>`; dlBtn.className = 'pill'; }
      else { dlBtn.innerHTML = `${I.down}<span>Save offline${size ? ' (' + mb(size) + ')' : ''}</span>`; dlBtn.className = 'pill'; }
      playAll.innerHTML = isThis() && playing() ? `${I.pause}<span>Pause</span>` : isThis() ? `${I.play}<span>Resume</span>` : `${I.play}<span>Play surah</span>`;
      $('#recl').textContent = `Recited by ${reciterName(r())}${isSaved(r(), n) ? ', saved on this phone' : ''}`;
    }
    paintHead();
    app.querySelectorAll('.ayah').forEach((el) => {
      el.onclick = (e) => {
        const a = +el.dataset.a, b = e.target.closest('button');
        if (b && b.dataset.act === 'play') { if (isThis() && P.a === a) { playing() ? pause() : resume(); } else playSurah(n, a); return; }
        if (b && b.dataset.act === 'mark') { const on = toggleBm(n, a); b.classList.toggle('on', on); b.innerHTML = on ? I.marked : I.mark; return; }
        go(`#/a/${n}/${a}`);
      };
    });
    // follow the recitation: light up the ayah and the word being recited
    let litA = 0, litW = null, userScrollAt = 0;
    const onScroll = () => { userScrollAt = Date.now(); };
    addEventListener('touchmove', onScroll, { passive: true });
    function follow() {
      paintHead();
      const on = P.s === n && P.r === r() && (P.mode === 'surah' || P.mode === 'ayah');
      const a = on ? P.a : 0;
      if (a !== litA) {
        const old = $('#ay' + litA); if (old) { old.classList.remove('playing'); old.querySelectorAll('.btn-on').forEach((x) => x.classList.remove('btn-on')); }
        litA = a; const el = $('#ay' + a);
        if (el) { el.classList.add('playing'); if (S.settings.follow && Date.now() - userScrollAt > 5000) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      }
      app.querySelectorAll('.ayah [data-act="play"]').forEach((b) => { const mine = on && +b.closest('.ayah').dataset.a === a && playing(); b.innerHTML = mine ? I.pause : I.play; b.classList.toggle('on', mine); });
      if (litW) litW.classList.remove('lit');
      litW = on && P.w ? app.querySelector(`#ay${a} .sw[data-w="${P.w}"]`) : null;
      if (litW) litW.classList.add('lit');
    }
    P.listeners.add(follow); DL.listeners.add(paintHead);
    follow();
    prepareLater(n);
    if (focus) requestAnimationFrame(() => { const el = $('#ay' + focus); if (el) el.scrollIntoView({ block: 'center' }); });
    cleanup = () => { P.listeners.delete(follow); DL.listeners.delete(paintHead); removeEventListener('touchmove', onScroll); };
  }
  // load timings ahead so that a tap starts sound immediately (iOS needs that)
  function prepareLater(s) { if (!playing()) timing(S.settings.reciter, s).catch(() => {}); }

  /* ---------------- explore ---------------- */
  async function renderExplore(s, a) {
    const c = meta(s), d = await surah(s), v = d.v[a - 1], W = v.w;
    const L = LANG(), A = needAr() ? await arData(s).catch(() => null) : null;
    const TJ = S.settings.tajweed ? await tjData(s).catch(() => null) : null;
    const exWord = (i) => (TJ && TJ[a - 1] && TJ[a - 1][i]) ? TJ[a - 1][i] : esc(W[i][0]);
    if (needAr()) await loadRootsAr();
    const conceptsFor = (root) => { const R = root && (L === 'ar' ? ROOTS_AR && ROOTS_AR[root] : ROOTS[root]); return R ? R.c : []; };
    S.last = { s, a }; save();
    if (P.mode === 'ayah' || P.mode === 'clip') stop();
    let idx = -1, scene = null, mode = 'intro';

    app.innerHTML = `<section class="explore intro" id="ex">
      <div class="bar"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button>
        <div class="bar-title"><div class="label">${esc(c.en)} ${s}:${a}</div></div>
        <button class="icon-btn" id="bm" aria-label="Bookmark">${isBm(s, a) ? I.marked : I.mark}</button></div>
      <div class="ex-top" id="top"><div class="label"><span id="wc">${W.length} words</span><span id="hint">Tap a word</span></div>
        <div class="ayah-words" id="aw">${W.map((w, i) => `<span class="w" data-i="${i}"><span class="a">${exWord(i)}</span><span class="tick"></span><span class="n">${i + 1}</span></span>`).join('')}<span class="w end"><span class="a">${ayahMark(a)}</span></span></div></div>
      <div class="ex-stage" id="stage"><canvas id="cv"></canvas><div class="ex-info" id="info"></div></div>
      <div class="ex-controls" id="ctl"></div></section>`;
    const ex = $('#ex'), info = $('#info'), ctl = $('#ctl'), cv = $('#cv'), top = $('#top');
    if (isBm(s, a)) $('#bm').classList.add('on');
    $('#back').onclick = () => go(`#/s/${s}/${a}`);
    $('#bm').onclick = () => { const on = toggleBm(s, a); $('#bm').innerHTML = on ? I.marked : I.mark; $('#bm').classList.toggle('on', on); };
    app.querySelectorAll('.w[data-i]').forEach((el) => el.onclick = () => selectWord(+el.dataset.i));

    function stopScene() { if (scene) { scene.stop(); scene = null; } }
    const removeSummary = () => { const sm = $('.summary'); if (sm) sm.remove(); };
    const ayahOn = () => P.mode === 'ayah' && P.s === s && P.a === a && playing();
    function speakerBtn() { return `<button class="round" id="pa" aria-label="Play ayah">${ayahOn() ? I.pause : I.speaker}</button>`; }
    function wireSpeaker() { const b = $('#pa'); if (b) b.onclick = () => { if (ayahOn()) stop(); else playAyah(s, a); }; }

    function intro() {
      removeSummary();
      mode = 'intro'; idx = -1; stopScene();
      ex.className = 'explore intro' + (W.length <= 12 && v.t.length < 160 ? ' short' : '');
      app.querySelectorAll('.w.on').forEach((e) => e.classList.remove('on'));
      $('#wc').textContent = `${W.length} words`; $('#hint').textContent = 'Tap a word';
      info.innerHTML = `<div class="intro-tr">${L === 'ar' && A ? `<div class="ar-prose" dir="rtl">${esc(A.v[a - 1].m)}</div>` : esc(v.t)}${L === 'both' && A ? `<div class="ar-prose" dir="rtl">${esc(A.v[a - 1].m)}</div>` : ''}</div>`;
      scene = Scenes.play(cv, { root: '', gloss: s + ':' + a, concepts: [], quiet: true });
      ctl.innerHTML = `${speakerBtn()}<button class="pill primary" id="begin">Begin ${I.next}</button><button class="round" id="nx" aria-label="Next ayah">${I.next}</button>`;
      wireSpeaker();
      $('#begin').onclick = () => selectWord(0);
      $('#nx').onclick = nextAyah;
    }

    function selectWord(i) {
      removeSummary();
      if (i < 0) return intro();
      if (i >= W.length) return summary();
      const first = mode !== 'word';
      mode = 'word'; idx = i; stopScene();
      ex.className = 'explore exploring';
      app.querySelectorAll('.w[data-i]').forEach((e, j) => e.classList.toggle('on', j === i));
      const on = app.querySelector(`.w[data-i="${i}"]`);
      if (on) { const tr = top.getBoundingClientRect(), r = on.getBoundingClientRect(); if (r.top < tr.top || r.bottom > tr.bottom) on.scrollIntoView({ block: 'nearest', behavior: first ? 'auto' : 'smooth' }); }
      $('#wc').textContent = `Word ${i + 1} of ${W.length}`; $('#hint').textContent = 'Swipe for the next word';
      const [ar, gl, tl, root] = W[i], R = root && ROOTS[root];
      const WA = needAr() ? wordAr(A, a, i, root) : null, RA = root && ROOTS_AR && ROOTS_AR[root];
      const srcLine = WA && WA.src === 'gharib' ? `<div class="srcline" dir="rtl">السراج في بيان غريب القرآن</div>` : '';
      const phraseLine = WA && WA.phrase ? `<div class="phrase" dir="rtl">«${esc(WA.phrase)}»</div>` : '';
      if (L === 'ar') {
        info.innerHTML = `<div class="ex-ar" dir="rtl">${phraseLine}<div class="gloss-ar ${WA.text.length > 70 ? 'long' : ''}">${esc(WA.text)}</div>${srcLine}
          ${R ? `<div class="rootline"><div class="rl"><span class="label">الجذر</span><span class="letters">${esc(rootLetters(root))}</span></div>
            ${WA.src !== 'root' && RA ? `<div class="m ar-prose">${esc(RA.m)}</div>` : ''}<div class="cnt">ورد هذا الجذر ${arCount(R.n)} مرة في القرآن</div></div>` : ''}</div>`;
      } else {
        info.innerHTML = `<div class="gloss">${glossHTML(gl)}</div>
          ${S.settings.translit ? `<div class="translit">${esc(tl)}</div>` : ''}
          ${L === 'both' ? `<div class="both-ar" dir="rtl">${phraseLine}<span>${esc(WA.text)}</span>${srcLine}</div>` : ''}
          <div class="rootline">${R ? `<div class="rl"><span class="label">Root</span><span class="letters">${esc(rootLetters(root))}</span></div>
            <div class="m">${esc(R.m)}</div><div class="cnt">This root appears ${R.n.toLocaleString()} times in the Quran</div>`
            : `<div class="rl"><span class="label">No root</span></div><div class="m">a small word that joins and shapes the meaning around it</div>`}</div>`;
      }
      cv.style.opacity = '0';
      setTimeout(() => { if (mode === 'word' && idx === i) { scene = Scenes.play(cv, { root, gloss: gl, concepts: conceptsFor(root), arabic: ar, translit: tl }); cv.style.opacity = '1'; } }, first ? 0 : 160);
      ctl.innerHTML = `<button class="round" id="pv" aria-label="Previous word">${I.back}</button>
        <div class="progress">${W.length <= 16 ? W.map((_, j) => `<span class="${j === i ? 'on' : j < i ? 'done' : ''}"></span>`).join('') : `<b class="count">${i + 1} / ${W.length}</b>`}</div>
        <button class="round" id="nx" aria-label="Next word">${I.next}</button>`;
      $('#pv').onclick = () => selectWord(idx - 1);
      $('#nx').onclick = () => selectWord(idx + 1);
      if (S.settings.autoWord) playWord(s, a, i + 1);
      const key = `${s}:${a}:${i}`;
      if (!S.seen[key]) { S.seen[key] = 1; S.words++; S.days[today()] = (S.days[today()] || 0) + 1; save(); }
    }

    function summary() {
      removeSummary();
      mode = 'summary'; idx = W.length; stopScene();
      ex.className = 'explore exploring summary-mode';
      app.querySelectorAll('.w[data-i]').forEach((e) => e.classList.add('on'));
      $('#wc').textContent = 'Word by word'; $('#hint').textContent = '';
      info.innerHTML = '';
      const sum = document.createElement('div'); sum.className = 'summary';
      sum.innerHTML = `<div class="strip">${W.map((w, j) => `<button class="mini"><canvas data-j="${j}"></canvas><div class="a">${esc(w[0])}</div><div class="g" ${L === 'ar' ? 'dir="rtl"' : ''}>${esc(L === 'ar' ? (conceptsFor(w[3])[0] || '') : cleanGloss(w[1]))}</div></button>`).join('')}</div>
        ${L !== 'ar' ? `<div class="full">${esc(v.t)}</div><div class="src">${esc(c.en)} ${s}:${a}, Saheeh International</div>` : ''}
        ${L !== 'en' && A ? `<div class="full ar-prose" dir="rtl">${esc(A.v[a - 1].m)}</div><div class="src" dir="rtl">التفسير الميسر</div>` : ''}`;
      $('#stage').appendChild(sum);
      sum.querySelectorAll('canvas').forEach((cn) => { const w = W[+cn.dataset.j], R = w[3] && ROOTS[w[3]]; Scenes.still(cn, { root: w[3], gloss: w[1], concepts: conceptsFor(w[3]), arabic: w[0] }); });
      sum.querySelectorAll('.mini').forEach((m, j) => m.onclick = () => selectWord(j));
      ctl.innerHTML = `<button class="round" id="rp" aria-label="Explore again">${I.replay}</button>${speakerBtn()}<button class="pill primary" id="nx">Next ayah ${I.next}</button>`;
      wireSpeaker();
      $('#rp').onclick = () => selectWord(0);
      $('#nx').onclick = nextAyah;
    }

    function nextAyah() {
      if (a < c.c) go(`#/a/${s}/${a + 1}`);
      else if (s < 114) go(`#/a/${s + 1}/1`);
      else go('#/');
    }

    // light up words while the ayah is being recited
    let lit = null;
    const onP = () => {
      const b = $('#pa'); if (b) b.innerHTML = ayahOn() ? I.pause : I.speaker;
      if (lit) lit.classList.remove('lit');
      lit = (P.mode === 'ayah' && P.s === s && P.a === a && P.w) ? app.querySelector(`.w[data-i="${P.w - 1}"]`) : null;
      if (lit) lit.classList.add('lit');
    };
    P.listeners.add(onP);

    let sx = 0, sy = 0;
    const stage = $('#stage');
    stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx) || mode === 'summary') return;
      if (dx < 0) selectWord(idx + 1); else selectWord(idx - 1);
    }, { passive: true });
    const onKey = (e) => { if (e.key === 'ArrowRight') selectWord(idx + 1); else if (e.key === 'ArrowLeft') selectWord(idx - 1); else if (e.key === 'Escape') go(`#/s/${s}/${a}`); };
    addEventListener('keydown', onKey);
    cleanup = () => { stopScene(); removeEventListener('keydown', onKey); P.listeners.delete(onP); wordPlayer.pause(); if (P.mode === 'ayah' || P.mode === 'clip') stop(); };
    prepareLater(s);
    intro();
  }

  /* ---------------- bottom tab bar ---------------- */
  function navHTML(active) {
    return `<nav class="tabbar"><button data-nav="#/" class="${active === 'q' ? 'on' : ''}">${I.book}<span>Quran</span></button><button data-nav="#/p" class="${active === 'p' ? 'on' : ''}">${I.mihrab}<span>Prayer</span></button><button data-nav="#/d" class="${active === 'd' ? 'on' : ''}">${I.beads}<span>Dhikr</span></button></nav>`;
  }
  function wireNav() { app.querySelectorAll('[data-nav]').forEach((b) => b.onclick = () => go(b.dataset.nav)); }

  /* ---------------- dhikr ---------------- */
  function dhikrState() {
    if (!S.dhikr) S.dhikr = { cur: {}, day: {}, total: 0, targets: {}, lastDay: today() };
    const D = S.dhikr;
    if (D.lastDay !== today()) { D.cur = {}; D.lastDay = today(); save(); } // a fresh start every day
    return D;
  }
  const todayTotal = () => Object.values(dhikrState().day[today()] || {}).reduce((a, b) => a + b, 0);

  function renderDhikrList() {
    const D = dhikrState(), ar = LANG() === 'ar';
    const ring = (p, inner) => `<span class="dk-ring" style="--p:${p}"><span>${inner}</span></span>`;
    const card = (d) => {
      const tgt = D.targets[d.id] || d.t, cur = D.cur[d.id] || 0, done = cur >= tgt;
      return `<button class="dk" data-id="${d.id}">${ring(Math.min(1, cur / tgt), done ? I.check : cur)}
        <span class="dk-mid"><span class="dk-ar">${esc(d.ar)}</span><span class="dk-en">${esc(ar ? d.arM : d.en)}</span></span><span class="dk-t">×${tgt}</span></button>`;
    };
    const set = Dhikr.SETS.afterprayer, setTotal = set.steps.reduce((a, x) => a + x[1], 0), setCur = D.cur.afterprayer || 0;
    app.innerHTML = `<section class="view dhikr-view">
      <header class="masthead"><div class="id">${MARK}<h1>Dhikr<span class="ar">ذِكْر</span></h1></div><button class="icon-btn" id="gear" aria-label="Settings">${I.gear}</button></header>
      <p class="tagline">${todayTotal() ? `${todayTotal().toLocaleString()} today, ${(D.total || 0).toLocaleString()} in all` : 'Each one you say is one step across.'}</p>
      <button class="dk-set" data-id="afterprayer">${ring(Math.min(1, setCur / setTotal), setCur >= setTotal ? I.check : setCur)}
        <span class="dk-mid"><span class="label" style="color:var(--gold)">${ar ? set.titleAr : set.title}</span>
        <span class="dk-steps">${set.steps.map(([id, n]) => `<span><b class="ar">${esc(Dhikr.byId(id).ar.split('،')[0])}</b> ×${n}</span>`).join('')}</span></span></button>
      <div class="group-t">Remembrance</div>
      <div class="dk-list">${Dhikr.LIST.map(card).join('')}</div>
      <div class="note">Counts start again each day. The source for each one shows when you finish it.</div>
    </section>${navHTML('d')}`;
    wireNav();
    $('#gear').onclick = openSettings;
    app.querySelectorAll('[data-id]').forEach((b) => b.onclick = () => go('#/d/' + b.dataset.id));
  }

  function renderJourney(id) {
    const D = dhikrState(), set = Dhikr.SETS[id], single = Dhikr.byId(id);
    if (!set && !single) { go('#/d'); return; }
    const ar = LANG() === 'ar', both = LANG() === 'both';
    const steps = set ? set.steps : [[id, D.targets[id] || single.t]];
    const total = steps.reduce((a, x) => a + x[1], 0);
    const virtue = set || single;
    let count = D.cur[id] || 0, dismissed = count >= total;
    app.innerHTML = `<section class="journey" id="jr"><canvas id="jc"></canvas>
      <header class="jr-top">
        <div class="jr-bar"><button class="jr-icon" id="back" aria-label="Back">${I.back}</button><button class="jr-icon" id="menu" aria-label="Options">${I.dots}</button></div>
        <div class="jr-ar" id="jar"></div><div class="jr-tr" id="jtr"></div><div class="jr-en" id="jen"></div>
        <div class="jr-n" id="jn"></div><div class="jr-prog"><i id="jp"></i></div><div class="jr-sub" id="jsub"></div>
      </header>
      <div class="jr-feet"><canvas class="foot l"></canvas><canvas class="foot r"></canvas></div>
      <div class="jr-hint" id="hint">Tap anywhere</div>
      <div class="jr-done" id="jdone" hidden></div>
    </section>`;
    const J = Journey($('#jc'), { target: total, feet: [...app.querySelectorAll('.foot')] });
    function stepAt(c) {
      let acc = 0;
      for (let i = 0; i < steps.length; i++) { if (c < acc + steps[i][1] || i === steps.length - 1) return { i, d: Dhikr.byId(steps[i][0]), within: c - acc, len: steps[i][1] }; acc += steps[i][1]; }
    }
    let lastStep = -1;
    function paint() {
      const st = stepAt(Math.min(count, total - 1)), done = count >= total;
      if (st.i !== lastStep) {
        lastStep = st.i;
        $('#jar').textContent = st.d.ar; $('#jtr').textContent = st.d.tr;
        $('#jen').innerHTML = ar ? `<span dir="rtl">${esc(st.d.arM)}</span>` : both ? `${esc(st.d.en)}<span class="jr-enar" dir="rtl">${esc(st.d.arM)}</span>` : esc(st.d.en);
        $('#jr').classList.toggle('long', st.d.ar.length > 40);
        ['#jar', '#jtr', '#jen'].forEach((k) => { const el = $(k); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); });
      }
      $('#jp').style.width = Math.min(100, count / total * 100) + '%';
      $('#jn').textContent = count.toLocaleString();
      $('#jsub').textContent = set && !done ? `${Math.min(st.within, st.len)} / ${st.len}` : '';
      $('#hint').classList.toggle('gone', count > 0);
      const box = $('#jdone');
      if (done && !dismissed) {
        box.hidden = false;
        box.innerHTML = `<div class="jd"><div class="jd-k">${ar ? 'اكتمل' : 'Complete'}</div>
          <p class="jd-v" ${ar ? 'dir="rtl"' : ''}>${esc(ar ? virtue.va : virtue.v)}</p>${both ? `<p class="jd-v ar-prose" dir="rtl">${esc(virtue.va)}</p>` : ''}
          <div class="jd-src">${esc(virtue.src)}</div>
          <div class="jd-btns"><button id="again">${ar ? 'من جديد' : 'Again'}</button><button id="fin">${ar ? 'تم' : 'Done'}</button></div></div>`;
        $('#again').onclick = (e) => { e.stopPropagation(); reset(); };
        $('#fin').onclick = (e) => { e.stopPropagation(); go('#/d'); };
      } else if (!done) { box.hidden = true; dismissed = false; }
    }
    let saveT = 0;
    const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(save, 400); };
    function credit(dId, n) {
      const day = (D.day[today()] = D.day[today()] || {});
      day[dId] = Math.max(0, (day[dId] || 0) + n); D.total = Math.max(0, (D.total || 0) + n);
      if (n > 0) S.days[today()] = (S.days[today()] || 0) + 1;
    }
    function add() {
      const st = stepAt(Math.min(count, total - 1));
      if (count >= total && !$('#jdone').hidden) { dismissed = true; $('#jdone').hidden = true; } // keep going past the goal
      count++; D.cur[id] = count; credit(st.d.id, 1);
      const boundary = count === total || (set && st.within + 1 === st.len);
      if (S.settings.dhikrSound) Dhikr.tick(boundary);
      J.set(count); paint(); saveSoon();
    }
    function undo() { if (count <= 0) return; count--; const st = stepAt(Math.min(count, total - 1)); D.cur[id] = count; credit(st.d.id, -1); J.set(count); paint(); saveSoon(); }
    function reset() { count = 0; D.cur[id] = 0; dismissed = false; save(); J.jumpTo(0); lastStep = -1; paint(); }
    $('#jr').addEventListener('pointerdown', (e) => { if (e.target.closest('button') || e.target.closest('.jd')) return; e.preventDefault(); add(); });
    $('#back').onclick = () => go('#/d');
    $('#menu').onclick = () => {
      const opts = set ? [] : [33, 99, 100, 300, 1000];
      sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet"><div class="grab"></div>
        <div class="sheet-head"><h3>${set ? esc(ar ? set.titleAr : set.title) : 'Options'}</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
        <div class="menu-list">
          <button id="m-undo" ${count ? '' : 'disabled'}>${I.minus}<span>Undo last count</span></button>
          <button id="m-reset" ${count ? '' : 'disabled'}>${I.replay}<span>Start again from zero</span></button>
          <button id="m-snd">${S.settings.dhikrSound ? I.sound : I.mute}<span>Sound ${S.settings.dhikrSound ? 'on' : 'off'}</span></button>
        </div>
        ${opts.length ? `<div class="group-t">How many</div><div class="target-grid">${opts.map((n) => `<button class="pill ${n === total ? 'primary' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
          <div class="set"><div class="k">Your own number</div><input id="tn" type="number" inputmode="numeric" min="1" max="100000" placeholder="${total}" class="num-in"></div>` : ''}</div>`;
      const closeS = () => { sheetRoot.innerHTML = ''; };
      $('#sbg').onclick = closeS; $('#sx').onclick = closeS;
      $('#m-undo').onclick = () => { undo(); closeS(); };
      $('#m-reset').onclick = () => { reset(); closeS(); };
      $('#m-snd').onclick = () => { S.settings.dhikrSound = !S.settings.dhikrSound; save(); closeS(); };
      const apply = (n) => { n = Math.max(1, Math.min(100000, Math.round(n))); D.targets[id] = n; save(); closeS(); route(); };
      sheetRoot.querySelectorAll('[data-n]').forEach((b) => b.onclick = () => apply(+b.dataset.n));
      const tn = $('#tn'); if (tn) tn.onchange = () => { if (+tn.value > 0) apply(+tn.value); };
    };
    const onKey = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); add(); } else if (e.key === 'Backspace') undo(); };
    addEventListener('keydown', onKey);
    J.jumpTo(count);
    paint();
    cleanup = () => { J.stop(); removeEventListener('keydown', onKey); clearTimeout(saveT); save(); };
  }

  /* ---------------- tajweed guide ---------------- */
  function openTajweedGuide() {
    const G = [
      ['Prolong (madd)', [['madda_normal', 'Natural, 2 counts'], ['madda_permissible', 'Permitted, 2, 4 or 6 counts'], ['madda_obligatory', 'Required, 4 to 5 counts'], ['madda_necessary', 'Necessary, 6 counts']]],
      ['Nasal sound (ghunnah), 2 counts', [['ghunnah', 'Ghunnah on noon or meem with shaddah'], ['idgham_ghunnah', 'Merging with ghunnah'], ['ikhafa', 'Hiding (ikhfa)'], ['iqlab', 'Turning noon into meem (iqlab)']]],
      ['Other rules', [['qalaqah', 'Echo (qalqalah)'], ['idgham_wo_ghunnah', 'Merging without ghunnah'], ['ham_wasl', 'Silent: joining hamzah, solar laam and silent letters']]]
    ];
    const prev = sheetRoot.innerHTML;
    sheetRoot.insertAdjacentHTML('beforeend', `<div class="sheet-bg" id="tbg" style="z-index:22"></div><div class="sheet" id="tsh" style="z-index:23"><div class="grab"></div>
      <div class="sheet-head"><h3>Tajweed colours</h3><button class="icon-btn" id="tx" aria-label="Close">${I.close}</button></div>
      ${G.map(([t, rows]) => `<div class="group-t">${t}</div>${rows.map(([c, d]) => `<div class="tj-row"><span class="tj-sw t-${c}"></span><span>${d}</span></div>`).join('')}`).join('')}
      <div class="note">Colours follow the common colour-coded mushaf. Text: Quran.com tajweed edition.</div></div>`);
    const close = () => { $('#tbg') && $('#tbg').remove(); $('#tsh') && $('#tsh').remove(); };
    $('#tbg').onclick = close; $('#tx').onclick = close;
  }

  /* ---------------- prayer ---------------- */
  const prayerState = () => S.prayer || (S.prayer = { loc: null, method: 'auto', madhab: 'shafi' });
  const deviceTZ = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return undefined; } };
  const cityTZ = (loc) => loc.tz || deviceTZ();
  function fmtTime(d, tz) { try { return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone: tz }); } catch (e) { return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } }
  function fmtIn(ms) { const m = Math.max(0, Math.round(ms / 60000)); const h = Math.floor(m / 60), mm = m % 60; return h ? `${h} h ${mm} min` : `${mm} min`; }
  function findMe(done) {
    if (!navigator.geolocation) { toast('Location isn\'t available on this device'); return; }
    toast('Finding your location…');
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = pos.coords.latitude, lng = pos.coords.longitude, n = Prayer.nearestCity(lat, lng);
      const PR = prayerState();
      PR.loc = { lat, lng, name: n.km < 40 ? n.city.name : 'Your location', near: n.city.name, tz: deviceTZ(), src: 'gps' };
      save(); done && done();
    }, (err) => { toast(err.code === 1 ? 'Location is off for Kalima. Choose a city instead.' : 'Couldn\'t get your location. Choose a city instead.'); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 6 * 3600e3 });
  }
  function pickCity(done) {
    sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet"><div class="grab"></div><div class="sheet-head"><h3>Choose a city</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
      <label class="search">${I.search}<input id="cq" type="search" placeholder="Search cities" autocomplete="off"></label><div id="cl"></div></div>`;
    const close = () => { sheetRoot.innerHTML = ''; };
    $('#sbg').onclick = close; $('#sx').onclick = close;
    const fill = () => { const q = $('#cq').value.trim().toLowerCase(); $('#cl').innerHTML = Prayer.CITIES.filter((c) => !q || c.name.toLowerCase().includes(q)).map((c, i) => `<button class="menu-list-btn" data-c="${Prayer.CITIES.indexOf(c)}">${esc(c.name)}</button>`).join('') || '<div class="empty">No city by that name. Try your location instead.</div>'; $('#cl').querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { const c = Prayer.CITIES[+b.dataset.c]; prayerState().loc = { lat: c.lat, lng: c.lng, name: c.name, near: c.name, tz: c.tz, src: 'city' }; save(); close(); done && done(); }); };
    $('#cq').oninput = fill; fill();
  }
  function prayerSettings() {
    const PR = prayerState();
    sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet"><div class="grab"></div><div class="sheet-head"><h3>Prayer settings</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
      <div class="set"><div><div class="k">Location</div><div class="d">${PR.loc ? esc(PR.loc.name) + (PR.loc.src === 'gps' ? ', from your phone' : '') : 'Not set'}</div></div><div class="row-btns" style="margin:0"><button class="pill" id="ps-gps">${I.pin}<span>Locate</span></button><button class="pill" id="ps-city">City</button></div></div>
      <div class="set stack"><div><div class="k">Calculation method</div><div class="d">Automatic uses the official method for the country you're in</div></div><select id="ps-m" style="width:100%;max-width:none;margin-top:10px">${Prayer.METHODS.map(([k, n]) => `<option value="${k}" ${PR.method === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="set stack"><div><div class="k">Asr time</div></div><div class="seg"><button data-mz="shafi" class="${PR.madhab !== 'hanafi' ? 'on' : ''}">Shafi'i, Maliki, Hanbali</button><button data-mz="hanafi" class="${PR.madhab === 'hanafi' ? 'on' : ''}">Hanafi</button></div></div></div>`;
    const close = () => { sheetRoot.innerHTML = ''; route(); };
    $('#sbg').onclick = close; $('#sx').onclick = close;
    $('#ps-gps').onclick = () => findMe(close);
    $('#ps-city').onclick = () => pickCity(() => route());
    $('#ps-m').onchange = (e) => { PR.method = e.target.value; save(); };
    sheetRoot.querySelectorAll('[data-mz]').forEach((b) => b.onclick = () => { PR.madhab = b.dataset.mz; save(); sheetRoot.querySelectorAll('[data-mz]').forEach((x) => x.classList.toggle('on', x === b)); });
  }
  const UAE_ICS = { 'Ajman': 'ajman', 'Dubai': 'dubai', 'Sharjah': 'sharjah', 'Abu Dhabi': 'abu-dhabi', 'Al Ain': 'al-ain', 'Umm Al Quwain': 'umm-al-quwain', 'Ras Al Khaimah': 'ras-al-khaimah', 'Fujairah': 'fujairah' };
  function renderPrayer() {
    const PR = prayerState(), ar = LANG() === 'ar';
    const head = `<header class="masthead"><div class="id">${MARK}<h1>Prayer<span class="ar">الصلاة</span></h1></div><button class="icon-btn" id="pset" aria-label="Prayer settings">${I.gear}</button></header>`;
    if (!PR.loc) {
      app.innerHTML = `<section class="view">${head}<p class="tagline">${esc(Prayer.hijri())}</p>
        <div class="pr-empty"><p>Set your location to see today's prayer times and the direction of the Qibla. It stays on this phone.</p>
        <div class="head-actions" style="justify-content:flex-start"><button class="pill primary" id="gps">${I.pin}<span>Use my location</span></button><button class="pill" id="city">Choose a city</button></div></div></section>${navHTML('p')}`;
      wireNav(); $('#pset').onclick = prayerSettings; $('#gps').onclick = () => findMe(route); $('#city').onclick = () => pickCity(route);
      return;
    }
    const tz = cityTZ(PR.loc);
    const draw = () => {
      const now = new Date(), r = Prayer.times(PR.loc, now, PR), t = r.times, nx = Prayer.next(PR.loc, PR, now), cur = Prayer.current(PR.loc, PR, now);
      const q = Prayer.qibla(PR.loc), km = Prayer.distanceKm(PR.loc, Prayer.KAABA);
      const methodName = (Prayer.METHODS.find((m) => m[0] === r.method) || [0, r.method])[1];
      const slug = PR.loc.src === 'city' || PR.loc.name !== 'Your location' ? UAE_ICS[PR.loc.near] : null;
      const uaeMethod = r.method === 'uae';
      app.innerHTML = `<section class="view">${head}
        <p class="tagline">${esc(Prayer.hijri(now))}${ar ? ` <span class="ar-prose">${esc(Prayer.hijriAr(now))}</span>` : ''}</p>
        <div class="pr-next">
          <div class="label">Next prayer</div>
          <div class="pr-name">${Prayer.NAMES[nx.key]}<span class="ar">${Prayer.AR[nx.key]}</span></div>
          <div class="pr-at">${fmtTime(nx.at, tz)}<span>in ${fmtIn(nx.at - now)}</span></div>
        </div>
        <div class="pr-list">${Prayer.ORDER.map((k) => `<div class="pr-row ${k === cur ? 'now' : ''} ${t[k] < now && k !== cur ? 'past' : ''} ${k === 'sunrise' ? 'minor' : ''}"><span class="pn">${Prayer.NAMES[k]}</span><span class="pa ar">${Prayer.AR[k]}</span><span class="pt">${fmtTime(t[k], tz)}</span></div>`).join('')}</div>
        <button class="pr-card" id="qb"><span class="qb-mini" style="--q:${q}deg"><i></i></span><span class="mid"><span class="k">Qibla</span><span class="d">${Math.round(q)}° from north, ${Math.round(km).toLocaleString()} km to the Kaaba</span></span>${I.next}</button>
        <div class="pr-card alerts"><span class="ic">${I.bell}</span><span class="mid"><span class="k">Alerts at each prayer</span>
          <span class="d">${slug && uaeMethod ? 'Adds a Prayer times calendar to your iPhone with an alert at each prayer. When iPhone asks, tap Subscribe, turn off Remove Alerts, then tap Add.' : 'Adds the next six months of prayer times to your iPhone Calendar, each with an alert. Open the file from Downloads after saving it.'}</span>
          ${slug && uaeMethod ? `<a class="pill primary" href="webcal://${location.host}${location.pathname.replace(/[^/]*$/, '')}ics/${slug}.ics">${I.bell}<span>Add to Calendar</span></a>` : `<button class="pill primary" id="icsdl">${I.down}<span>Save calendar file</span></button>`}</span></div>
        <p class="pr-foot">${esc(PR.loc.name)}${PR.loc.src === 'gps' ? ', from your phone' : ''}. ${esc(methodName)}${PR.madhab === 'hanafi' ? ', Hanafi Asr' : ''}. <button class="tj-link inline" id="pchg">Change</button></p>
      </section>${navHTML('p')}`;
      wireNav();
      $('#pset').onclick = prayerSettings; $('#pchg').onclick = prayerSettings;
      $('#qb').onclick = () => go('#/p/qibla');
      const dl = $('#icsdl');
      if (dl) dl.onclick = () => {
        const text = Prayer.ics(PR.loc, PR, new Date(), 183, PR.loc.name);
        const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
        const a = document.createElement('a'); a.href = url; a.download = `Prayer times ${PR.loc.name}.ics`; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      };
    };
    draw();
    const iv = setInterval(() => { if (!document.hidden && !sheetRoot.innerHTML) draw(); }, 30000);
    cleanup = () => clearInterval(iv);
  }

  /* ---------------- qibla compass ---------------- */
  function renderQibla() {
    const PR = prayerState();
    if (!PR.loc) { go('#/p'); return; }
    const q = Prayer.qibla(PR.loc), km = Prayer.distanceKm(PR.loc, Prayer.KAABA);
    let ticks = '';
    for (let d = 0; d < 360; d += 5) { const long = d % 30 === 0; ticks += `<line x1="0" y1="${long ? -128 : -132}" x2="0" y2="-140" transform="rotate(${d})" class="${long ? 'lg' : ''}"/>`; }
    const lbl = [['N', 0], ['E', 90], ['S', 180], ['W', 270]].map(([t, d]) => `<text transform="rotate(${d}) translate(0 -108) rotate(${-d})" class="${t === 'N' ? 'n' : ''}">${t}</text>`).join('');
    app.innerHTML = `<section class="qibla" id="qbs">
      <div class="bar"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">Qibla</div></div><span style="width:40px"></span></div>
      <div class="qb-wrap"><div class="qb-pointer"></div>
        <svg class="qb-dial" id="dial" viewBox="-160 -160 320 320" aria-hidden="true">
          <circle r="150" class="rim"/><circle r="141" class="face"/>
          <g class="ticks">${ticks}</g><g class="labels">${lbl}</g>
          <g transform="rotate(${q})"><line x1="0" y1="0" x2="0" y2="-118" class="qline"/><g transform="translate(0 -128)"><rect x="-9" y="-9" width="18" height="18" rx="2" class="kaaba"/><rect x="-9" y="-4" width="18" height="3" class="kband"/></g></g>
          <circle r="5" class="hub"/>
        </svg></div>
      <div class="qb-status" id="qst">Hold your phone flat</div>
      <div class="qb-sub">${Math.round(q)}° from north. ${Math.round(km).toLocaleString()} km to the Kaaba.</div>
      <div class="qb-act"><button class="pill primary" id="qgo" hidden>${I.mihrab}<span>Start compass</span></button></div>
      <p class="qb-note">Keep the phone flat and away from metal, magnets and other phones. If it seems off, move it in a figure 8 to recalibrate.</p>
    </section>`;
    $('#back').onclick = () => go('#/p');
    const dial = $('#dial'), st = $('#qst'), root = $('#qbs');
    let heading = null, shown = null, raf = 0, aligned = false, live = true;
    function onOri(e) {
      let h = null;
      if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
      else if (e.absolute && typeof e.alpha === 'number') h = 360 - e.alpha;
      if (h == null) return;
      const so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      heading = (h + so + 360) % 360;
    }
    function frame() {
      if (!live) return;
      raf = requestAnimationFrame(frame);
      if (heading == null) return;
      if (shown == null) shown = heading;
      const d = ((heading - shown + 540) % 360) - 180; shown = (shown + d * 0.18 + 360) % 360; // smooth, across the 0/360 seam
      dial.style.transform = `rotate(${-shown}deg)`;
      const off = ((q - shown + 540) % 360) - 180, ok = Math.abs(off) < 4;
      if (ok !== aligned) { aligned = ok; root.classList.toggle('aligned', ok); if (ok && navigator.vibrate) navigator.vibrate(30); }
      st.textContent = ok ? 'You are facing the Qibla' : off > 0 ? `Turn right ${Math.round(off)}°` : `Turn left ${Math.round(-off)}°`;
    }
    function start() {
      // iPhone reports webkitCompassHeading on deviceorientation; Android reports an absolute alpha on deviceorientationabsolute
      addEventListener('deviceorientation', onOri, true);
      addEventListener('deviceorientationabsolute', onOri, true);
      setTimeout(() => { if (heading == null && live) st.textContent = 'No compass on this device. The Kaaba mark shows the direction from north.'; }, 3000);
      raf = requestAnimationFrame(frame);
      cleanup = () => { live = false; cancelAnimationFrame(raf); removeEventListener('deviceorientation', onOri, true); removeEventListener('deviceorientationabsolute', onOri, true); };
    }
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const b = $('#qgo'); b.hidden = false; st.textContent = 'Tap Start compass to use your phone\'s compass';
      b.onclick = async () => { try { const r = await DeviceOrientationEvent.requestPermission(); if (r === 'granted') { b.hidden = true; st.textContent = 'Hold your phone flat'; start(); } else st.textContent = 'Compass access was declined. Allow Motion & Orientation for Kalima to use it.'; } catch (e) { st.textContent = 'Couldn\'t start the compass.'; } };
      cleanup = () => { live = false; };
    } else start();
  }

  /* ---------------- settings ---------------- */
  function openSettings() {
    const st = S.settings;
    sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet" role="dialog" aria-label="Settings"><div class="grab"></div>
      <div class="sheet-head"><h3>Settings</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
      <div class="group-t">Listening</div>
      <div class="set"><div><div class="k">Reciter</div><div class="d">For surah and ayah recitation</div></div><select id="rec">${RECITERS.map(([id, n]) => `<option value="${id}" ${id === st.reciter ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="set"><div><div class="k">Keep going into the next surah</div><div class="d">When a surah ends, start the next one</div></div><button class="toggle ${st.continueNext ? 'on' : ''}" data-k="continueNext" aria-label="Keep going into the next surah"></button></div>
      <div class="set"><div><div class="k">Follow along</div><div class="d">Scroll to the ayah being recited</div></div><button class="toggle ${st.follow ? 'on' : ''}" data-k="follow" aria-label="Follow along"></button></div>
      <div class="set"><div><div class="k">Speak each word</div><div class="d">Plays the word when you open it</div></div><button class="toggle ${st.autoWord ? 'on' : ''}" data-k="autoWord" aria-label="Speak each word"></button></div>
      <div class="group-t">Reading</div>
      <div class="set stack"><div><div class="k">Meaning language</div><div class="d">Translation, word meanings and roots</div></div><div class="seg" id="lg">${[['en', 'English'], ['ar', 'العربية'], ['both', 'Both']].map(([v, l]) => `<button data-v="${v}" class="${(st.lang || 'en') === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div class="set"><div><div class="k">Tajweed colours</div><div class="d">Colour the rules of recitation in the text. <button class="tj-link inline" id="tjg2">Colour guide</button></div></div><button class="toggle ${st.tajweed ? 'on' : ''}" data-k="tajweed" aria-label="Tajweed colours"></button></div>
      <div class="set"><div><div class="k">Transliteration</div><div class="d">Show how each word is pronounced</div></div><button class="toggle ${st.translit ? 'on' : ''}" data-k="translit" aria-label="Transliteration"></button></div>
      <div class="set"><div><div class="k">Arabic size</div></div><div class="seg" id="sz">${[[0.85, 'S'], [1, 'M'], [1.2, 'L'], [1.4, 'XL']].map(([v, l]) => `<button data-v="${v}" class="${+st.arsize === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div class="group-t">Offline</div>
      <div class="set"><div><div class="k">Quran text and meanings</div><div class="d" id="txt"></div></div><span class="ok-badge" id="txtb"></span></div>
      <div class="set" style="display:block"><div class="k">Recitation saved on this phone</div><div class="d" id="aud"></div>
        <div class="row-btns"><button class="pill" id="dlall">${I.down}<span>Save all 114 surahs</span></button><button class="pill" id="clr">${I.trash}<span>Remove all</span></button></div>
        <div class="bar-prog" id="allp" hidden><i></i></div></div>
      <div class="set"><div><div class="k">Reset progress</div><div class="d">Clears streak, words explored and last position. Keeps bookmarks and downloads.</div></div><button class="pill" id="rst">Reset</button></div>
      <div class="note">Private: no account and no tracking. Everything stays on this phone.<br>Text, word meanings and Tafsir al-Muyassar: Quran.com. Arabic word meanings: al-Siraj fi Bayan Gharib al-Quran and Kalimat al-Quran via <a href="https://quranpedia.net" style="color:var(--glow)">Quranpedia.net</a> (2026-11-28). Roots: Quranic Arabic Corpus. Recitations: QuranicAudio. Root meanings are short AI-written study notes.</div></div>`;
    const r0 = st.reciter, l0 = st.lang, tj0 = st.tajweed;
    const close = () => { DL.listeners.delete(paint); sheetRoot.innerHTML = ''; const h = location.hash.replace(/^#\/?/, ''); if (!h) renderHome(); else if ((h.startsWith('s/') && st.reciter !== r0) || (st.lang !== l0 && !h.startsWith('d/')) || (st.tajweed !== tj0 && (h.startsWith('s/') || h.startsWith('a/')))) route(); };
    $('#sbg').onclick = close; $('#sx').onclick = close;
    $('#tjg2').onclick = (e) => { e.stopPropagation(); openTajweedGuide(); };
    $('#rec').onchange = (e) => { st.reciter = +e.target.value; save(); if (P.mode) stop(); P.loadedKey = null; paint(); };
    sheetRoot.querySelectorAll('.toggle').forEach((b) => b.onclick = () => { st[b.dataset.k] = !st[b.dataset.k]; b.classList.toggle('on', st[b.dataset.k]); save(); if (b.dataset.k === 'tajweed' && st.tajweed) saveAllText(); });
    $('#lg').querySelectorAll('button').forEach((b) => b.onclick = () => { st.lang = b.dataset.v; save(); if (needAr()) loadRootsAr(); $('#lg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); });
    $('#sz').querySelectorAll('button').forEach((b) => b.onclick = () => { st.arsize = +b.dataset.v; save(); applySettings(); $('#sz').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); });
    $('#rst').onclick = () => { if (confirm('Reset your progress?')) { S.days = {}; S.seen = {}; S.words = 0; S.last = null; save(); toast('Progress reset'); } };
    $('#dlall').onclick = () => {
      const r = st.reciter, left = INDEX.filter((c) => !isSaved(r, c.n)), bytes = left.reduce((t, c) => t + ((SIZES[r] || [])[c.n - 1] || 0), 0);
      if (!left.length) return toast('All surahs are already saved');
      if (DL.cur || DL.queue.length) { cancelDownloads(); return; }
      if (confirm(`Save ${left.length} surahs by ${reciterName(r)}? About ${mb(bytes)}. Keep the app open and use Wi-Fi.`)) left.forEach((c) => queueDownload(r, c.n));
    };
    $('#clr').onclick = async () => {
      const keys = Object.keys(S.dl); if (!keys.length) return toast('Nothing saved yet');
      if (!confirm('Remove all saved recitations from this phone?')) return;
      cancelDownloads(); try { await caches.delete(AUDIO_CACHE); } catch (e) {} S.dl = {}; save(); P.loadedKey = null; emitDL(); toast('Removed');
    };
    async function paint() {
      if (!$('#aud')) return;
      const r = st.reciter, mine = Object.keys(S.dl).filter((k) => +k.split(':')[0] === r), all = Object.values(S.dl).reduce((t, b) => t + b, 0);
      const busy = DL.cur || DL.queue.length;
      $('#aud').textContent = `${mine.length} of 114 surahs by ${reciterName(r)}` + (all ? ` · ${mb(all)} in total` : '') + (busy ? ` · saving, ${DL.queue.length + (DL.cur ? 1 : 0)} left` : '');
      $('#dlall').innerHTML = busy ? `${I.close}<span>Stop saving</span>` : `${I.down}<span>${mine.length ? 'Save the rest' : 'Save all 114 surahs'}</span>`;
      const bar = $('#allp'); bar.hidden = !busy;
      if (busy) { const done = mine.length, cur = DL.cur ? (DL.progress[dlKey(DL.cur.r, DL.cur.s)] || 0) : 0; $('#allp i').style.width = ((done + cur) / 114 * 100) + '%'; }
      $('#txt').textContent = S.textSaved && S.arSaved ? 'All 114 surahs, English and Arabic, work offline' : 'Saving in the background…';
      $('#txtb').innerHTML = S.textSaved && S.arSaved ? I.check : '';
    }
    DL.listeners.add(paint); paint();
  }

  /* ---------------- keep all text offline automatically ---------------- */
  async function saveAllText() {
    if ((S.textSaved && S.arSaved && (!S.settings.tajweed || S.tjSaved)) || !navigator.onLine) return;
    persist();
    const urls = [];
    if (!S.textSaved) for (let k = 1; k <= 114; k++) urls.push(`data/s/${k}.json`);
    if (!S.arSaved) { urls.push('data/roots_ar.json'); for (let k = 1; k <= 114; k++) urls.push(`data/ar/${k}.json`); }
    const wantTj = S.settings.tajweed && !S.tjSaved; if (wantTj) for (let k = 1; k <= 114; k++) urls.push(`data/tj/${k}.json`);
    let fail = 0, i = 0;
    const worker = async () => { while (i < urls.length) { const u = urls[i++]; try { const r = await fetch(u); if (!r.ok) fail++; } catch (e) { fail++; } } };
    await Promise.all([worker(), worker(), worker(), worker()]);
    if (!fail) { S.textSaved = true; S.arSaved = true; if (wantTj) S.tjSaved = true; save(); emitDL(); }
  }

  /* ---------------- updates ---------------- */
  if ('serviceWorker' in navigator) {
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded) return; reloaded = true;
      const doReload = () => location.reload();
      if (playing()) player.addEventListener('pause', doReload, { once: true }); else doReload();
    });
  }

  /* ---------------- boot ---------------- */
  (async function boot() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    try { [INDEX, ROOTS] = await Promise.all([getJSON('data/index.json'), getJSON('data/roots.json')]); }
    catch (e) { app.innerHTML = '<section class="view"><div class="empty">Couldn\'t load. Check your connection and reopen.</div></section>'; return; }
    getJSON('data/t/sizes.json').then((x) => { SIZES = x; emitDL(); }).catch(() => {});
    if (needAr()) await loadRootsAr();
    route();
    setTimeout(() => { saveAllText(); verifyDownloads(); }, 2500);
  })();

  // for testing
  window.__kalima = { P, S, DL, player };
})();
