/* Kalima — a private, word-by-word Quran companion. */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const app = $('#app'), player = $('#player'), sheetRoot = $('#sheet-root');
  const wordPlayer = new Audio(); wordPlayer.preload = 'auto';

  /* ---------------- icons ---------------- */
  const I = {
    back: '<svg class="dir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg class="dir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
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
    cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="7" y="3.5" width="12.5" height="16" rx="2.2"/><path d="M4.5 7.5v10.3A2.7 2.7 0 0 0 7.2 20.5h8.3"/><path d="M11 9.5h5M11 13h3.5"/></svg>',
    headphones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4.5" height="6.5" rx="1.6"/><rect x="16" y="14" width="4.5" height="6.5" rx="1.6"/></svg>',
    scene: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M2.5 19.5 9 9.5l3.5 5 2.5-3.5 6.5 8.5z"/><path d="M15.5 7.2a2.6 2.6 0 0 1 5 .6 2 2 0 0 1-.5 3.9h-5a1.9 1.9 0 0 1 .5-4.5z"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12v6.5A2 2 0 0 0 7 20.5h10a2 2 0 0 0 2-2V12"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 3.5H6.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-10z"/><path d="M14.5 3.5v5h5M8.5 13h7M8.5 16.5h5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>'
  };

  const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="mark" aria-hidden="true"> <defs> <radialGradient id="mk-bg" cx="50%" cy="42%" r="72%"><stop offset="0" stop-color="#22327A"/><stop offset=".55" stop-color="#121C49"/><stop offset="1" stop-color="#080D26"/></radialGradient> <radialGradient id="mk-field" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#1D2B69"/><stop offset="1" stop-color="#15204F"/></radialGradient> <linearGradient id="mk-gold" gradientUnits="userSpaceOnUse" x1="10" y1="10" x2="90" y2="90"><stop offset="0" stop-color="#FBE7B2"/><stop offset=".45" stop-color="#E2B866"/><stop offset=".7" stop-color="#C08B3E"/><stop offset="1" stop-color="#F0D08A"/></linearGradient> <radialGradient id="mk-light" cx="50%" cy="68%" r="70%"><stop offset="0" stop-color="#FFFDF3"/><stop offset=".35" stop-color="#FFEFC4"/><stop offset=".8" stop-color="#F2C875"/><stop offset="1" stop-color="#D9A24E"/></radialGradient> <radialGradient id="mk-spill" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#FFE7AE" stop-opacity=".75"/><stop offset="1" stop-color="#FFE7AE" stop-opacity="0"/></radialGradient> <filter id="mk-bloom" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4.5"/></filter> <filter id="mk-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".9"/></filter> <filter id="mk-shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.1" stdDeviation="1.2" flood-color="#000" flood-opacity=".45"/></filter> <radialGradient id="mk-vig" cx="50%" cy="50%" r="50%"><stop offset=".6" stop-color="#F3D9A0" stop-opacity="0"/><stop offset=".92" stop-color="#F3D9A0" stop-opacity=".05"/><stop offset="1" stop-color="#F3D9A0" stop-opacity="0"/></radialGradient> </defs> <g transform="translate(50 50) scale(1.0) translate(-50 -50)"> <path d="M23,23 H77 V77 H23 Z" fill="url(#mk-field)"/><path d="M50,11.82 L88.18,50 L50,88.18 L11.82,50 Z" fill="url(#mk-field)"/> <path d="M42.6 66 V49.6 C42.6 41.4 46.4 36 50 31.2 C53.6 36 57.4 41.4 57.4 49.6 V66 Z" fill="#FFE2A0" opacity=".55" filter="url(#mk-bloom)"/> <ellipse cx="50" cy="67.6" rx="14" ry="3.4" fill="url(#mk-spill)" filter="url(#mk-soft)"/> <g filter="url(#mk-shadow)"><path d="M65.709,23.000 L77.000,23.000 L77.000,56.658" fill="none" stroke="#24170a" stroke-width="4.9" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M65.709,23.000 L77.000,23.000 L77.000,56.658" fill="none" stroke="url(#mk-gold)" stroke-width="3.6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M65.709,23.000 L77.000,23.000 L77.000,56.658" fill="none" stroke="#fff6dc" stroke-width=".45" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M77.000,65.709 L77.000,77.000 L43.342,77.000" fill="none" stroke="#24170a" stroke-width="4.9" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M77.000,65.709 L77.000,77.000 L43.342,77.000" fill="none" stroke="url(#mk-gold)" stroke-width="3.6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M77.000,65.709 L77.000,77.000 L43.342,77.000" fill="none" stroke="#fff6dc" stroke-width=".45" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M34.291,77.000 L23.000,77.000 L23.000,43.342" fill="none" stroke="#24170a" stroke-width="4.9" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M34.291,77.000 L23.000,77.000 L23.000,43.342" fill="none" stroke="url(#mk-gold)" stroke-width="3.6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M34.291,77.000 L23.000,77.000 L23.000,43.342" fill="none" stroke="#fff6dc" stroke-width=".45" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M23.000,34.291 L23.000,23.000 L56.658,23.000" fill="none" stroke="#24170a" stroke-width="4.9" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M23.000,34.291 L23.000,23.000 L56.658,23.000" fill="none" stroke="url(#mk-gold)" stroke-width="3.6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M23.000,34.291 L23.000,23.000 L56.658,23.000" fill="none" stroke="#fff6dc" stroke-width=".45" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M42.016,19.800 L50.000,11.816 L73.800,35.616" fill="none" stroke="#24170a" stroke-width="4.9" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M42.016,19.800 L50.000,11.816 L73.800,35.616" fill="none" stroke="url(#mk-gold)" stroke-width="3.6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M42.016,19.800 L50.000,11.816 L73.800,35.616" fill="none" stroke="#fff6dc" stroke-width=".45" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M80.200,42.016 L88.184,50.000 L64.384,73.800" fill="none" stroke="#24170a" stroke-width="4.9" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M80.200,42.016 L88.184,50.000 L64.384,73.800" fill="none" stroke="url(#mk-gold)" stroke-width="3.6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M80.200,42.016 L88.184,50.000 L64.384,73.800" fill="none" stroke="#fff6dc" stroke-width=".45" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M57.984,80.200 L50.000,88.184 L26.200,64.384" fill="none" stroke="#24170a" stroke-width="4.9" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M57.984,80.200 L50.000,88.184 L26.200,64.384" fill="none" stroke="url(#mk-gold)" stroke-width="3.6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M57.984,80.200 L50.000,88.184 L26.200,64.384" fill="none" stroke="#fff6dc" stroke-width=".45" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M19.800,57.984 L11.816,50.000 L35.616,26.200" fill="none" stroke="#24170a" stroke-width="4.9" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M19.800,57.984 L11.816,50.000 L35.616,26.200" fill="none" stroke="url(#mk-gold)" stroke-width="3.6" stroke-linejoin="miter" stroke-miterlimit="4"/><path d="M19.800,57.984 L11.816,50.000 L35.616,26.200" fill="none" stroke="#fff6dc" stroke-width=".45" stroke-opacity=".6" stroke-linejoin="miter" stroke-miterlimit="4"/></g> <path d="M40.4 66.8 V49.4 C40.4 40.2 45 34 50 28.4 C55 34 59.6 40.2 59.6 49.4 V66.8" fill="none" stroke="url(#mk-gold)" stroke-width=".9" stroke-linecap="round"/> <path d="M42.6 66 V49.6 C42.6 41.4 46.4 36 50 31.2 C53.6 36 57.4 41.4 57.4 49.6 V66 Z" fill="url(#mk-light)"/> <path d="M44.2 66 V50 C44.2 43 47 38.5 50 34.4" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".5" stroke-linecap="round"/> <path d="M38 67.2 H62" stroke="url(#mk-gold)" stroke-width=".7" stroke-linecap="round" opacity=".9"/> </g></svg>`;

  /* ---------------- storage ---------------- */
  const KEY = 'kalima.v1';
  const PHONE_AR = /^ar\b/i.test(navigator.language || '');
  const defaults = { last: null, bookmarks: [], days: {}, seen: {}, words: 0, dl: {}, textSaved: false,
    dhikr: null, arSaved: false,
    settings: { reciter: 7, autoWord: true, translit: true, arsize: 1, continueNext: true, follow: true, lang: PHONE_AR ? 'ar' : 'en', ui: PHONE_AR ? 'ar' : 'en', dhikrSound: true, vibrate: true, tajweed: false } };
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
  /* ---------------- app language ---------------- */
  I18N.set(S.settings.ui);
  const isAr = () => I18N.lang === 'ar';
  const tr = I18N.tr, pl = I18N.pl;
  const confirm = (m) => window.confirm(tr(m));
  const LOC = () => isAr() ? 'ar-AE' : [];
  const COMMA = () => isAr() ? '، ' : ', ';

  const RECITERS = [[7, 'Mishary Alafasy'], [6, 'Mahmoud Al-Husary'], [9, 'Al-Minshawi'], [2, 'Abdul Basit (Murattal)'], [1, 'Abdul Basit (Mujawwad)'],
    [3, 'As-Sudais'], [10, 'Ash-Shuraym'], [4, 'Abu Bakr Ash-Shatri'], [5, 'Hani Ar-Rifai'], [97, 'Yasser Ad-Dossari'], [161, 'Khalifa Al-Tunaiji']];
  const RECITERS_AR = { 7: 'مشاري العفاسي', 6: 'محمود خليل الحصري', 9: 'محمد صديق المنشاوي', 2: 'عبد الباسط عبد الصمد (مرتّل)', 1: 'عبد الباسط عبد الصمد (مجوّد)',
    3: 'عبد الرحمن السديس', 10: 'سعود الشريم', 4: 'أبو بكر الشاطري', 5: 'هاني الرفاعي', 97: 'ياسر الدوسري', 161: 'خليفة الطنيجي' };
  const reciterName = (r) => isAr() && RECITERS_AR[r] ? RECITERS_AR[r] : (RECITERS.find((x) => x[0] === r) || [0, ''])[1];
  const pad = (n, l = 3) => String(n).padStart(l, '0');
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const arNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
  const ayahMark = (a) => `<span class="am">۝${arNum(a)}</span>`;
  const wordAudio = (s, a, w) => `https://audio.qurancdn.com/wbw/${pad(s)}_${pad(a)}_${pad(w)}.mp3`;
  const mb = (b) => { const ar = I18N.lang === 'ar'; return b >= 1e9 ? (b / 1e9).toFixed(2) + (ar ? ' غيغابايت' : ' GB') : b >= 1e6 ? Math.round(b / 1e6) + (ar ? ' ميغابايت' : ' MB') : Math.max(1, Math.round(b / 1e3)) + (ar ? ' كيلوبايت' : ' KB'); };

  /* ---------------- data ---------------- */
  let INDEX = [], ROOTS = null, SIZES = {};
  const cache = {}, tcache = {};
  async function getJSON(u) { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }
  async function surah(n) { if (!cache[n]) cache[n] = getJSON(`data/s/${n}.json`).catch((e) => { delete cache[n]; throw e; }); return cache[n]; }
  async function timing(r, s) { const k = r + ':' + s; if (!tcache[k]) tcache[k] = getJSON(`data/t/${r}/${s}.json`).catch((e) => { delete tcache[k]; throw e; }); return tcache[k]; }
  const meta = (n) => INDEX[n - 1];
  const sn = (n) => isAr() ? meta(n).ar : meta(n).en; // surah name in the app language
  const acache = {}; let ROOTS_AR = null;
  async function arData(n) { if (!acache[n]) acache[n] = getJSON(`data/ar/${n}.json`).catch((e) => { delete acache[n]; throw e; }); return acache[n]; }
  let rootsP = null; // word roots load the first time a word is opened, not at start
  const loadRoots = () => rootsP || (rootsP = getJSON('data/roots.json').then((r) => (ROOTS = r)).catch((e) => { rootsP = null; throw e; }));
  async function loadRootsAr() { if (!ROOTS_AR) { try { ROOTS_AR = await getJSON('data/roots_ar.json'); } catch (e) { ROOTS_AR = null; } } return ROOTS_AR; }
  const tjcache = {};
  async function tjData(n) { if (!tjcache[n]) tjcache[n] = getJSON(`data/tj/${n}.json`).catch((e) => { delete tjcache[n]; throw e; }); return tjcache[n]; }
  let RIDX = null, PAGES = null, ADHKAR = null;
  RIDX = {}; // the index of where each root appears, split by first letter
  const rootIndex = async (root) => { const k = root.codePointAt(0); if (!RIDX[k]) RIDX[k] = getJSON(`data/ri/${k}.json`).catch((e) => { delete RIDX[k]; throw e; }); return RIDX[k]; };
  const pageMap = async () => PAGES || (PAGES = await getJSON('data/pages.json'));
  const adhkarData = async () => ADHKAR || (ADHKAR = await getJSON('data/adhkar.json'));
  const LANG = () => S.settings.lang || 'en';
  const needAr = () => LANG() !== 'en';
  const arCount = (n) => Number(n).toLocaleString('en-US');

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
  const isAndroid = /android/i.test(navigator.userAgent);
  const CAN_VIBRATE = isAndroid && 'vibrate' in navigator;
  const buzz = (ms) => { if (CAN_VIBRATE && S.settings.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } };
  const mast = (en, ar) => isAr() ? `<h1 class="h-ar">${ar}${en === 'Kalima' ? `<span class="lat" data-nt>${en}</span>` : ''}</h1>` : `<h1>${en}<span class="ar">${ar}</span></h1>`;

  /* ---------------- installing: iPhone shows how, Android gets a real Install button ---------------- */
  let installEvt = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (!location.hash.replace(/^#\/?/, '') && $('.masthead')) renderHome(); });
  addEventListener('appinstalled', () => { installEvt = null; });
  function installCard() {
    if (standalone() || S.installHidden) return '';
    const x = `<button class="icon-btn inst-x" id="instx" aria-label="Close">${I.close}</button>`;
    if (isIOS) return `<div class="install">${x}<p>${isAr() ? 'للتثبيت: اضغط <b>مشاركة</b> في Safari ثم <b>إضافة إلى الشاشة الرئيسية</b>، واحفظ السور من التطبيق المثبّت.' : 'To install: tap <b>Share</b> in Safari, then <b>Add to Home Screen</b>. Save surahs from the installed app.'}</p></div>`;
    if (installEvt) return `<div class="install">${x}<p>${isAr() ? 'ثبّت كلمة على هاتفك ليُفتح كتطبيق ويعمل دون إنترنت.' : 'Install Kalima on your phone so it opens like an app and works without internet.'}</p><button class="pill primary" id="inst">${I.down}<span>Install</span></button></div>`;
    if (isAndroid) return `<div class="install">${x}<p>${isAr() ? 'للتثبيت: افتح قائمة المتصفح <b>⋮</b> ثم اضغط <b>تثبيت التطبيق</b> أو <b>إضافة إلى الشاشة الرئيسية</b>.' : 'To install: open the browser menu <b>⋮</b> and tap <b>Install app</b> or <b>Add to Home screen</b>.'}</p></div>`;
    return '';
  }

  /* ---------------- calendar alerts: Apple Calendar keeps the alerts of a subscription, Google needs one setting ---------------- */
  const icsURL = (file) => `${location.host}${location.pathname.replace(/[^/]*$/, '')}ics/${file}`;
  function calButtons(sub, fileId, label) {
    const file = `<button class="pill ${sub ? '' : 'primary'}" id="${fileId}">${I.down}<span>Save calendar file</span></button>`;
    if (!sub) return file;
    if (isAndroid) return `<a class="pill primary" href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent('webcal://' + sub)}" target="_blank" rel="noopener">${I.bell}<span>Add to Google Calendar</span></a>${file}`;
    return `<a class="pill primary" href="webcal://${sub}">${I.bell}<span>${label || 'Add to Calendar'}</span></a>`;
  }
  function calHelp(sub, kind) {
    const A = isAr(), pr = kind === 'prayer';
    if (sub && isAndroid) return A ? `يضيف تقويم ${pr ? 'مواقيت الصلاة' : 'تذكير الأذكار'} إلى تقويم Google. لا يأخذ Google التنبيهات من التقاويم المضافة، فافتح إعدادات هذا التقويم في تطبيق التقويم واختر إشعارًا في وقت الحدث. أو احفظ الملف وافتحه في تقويم سامسونج، فهو يحتفظ بالتنبيهات.`
      : `Adds a ${pr ? 'Prayer times' : 'adhkar reminder'} calendar to Google Calendar. Google doesn't keep alerts from added calendars, so open that calendar's settings in the Calendar app and add a notification at the time of the event. Or save the file and open it in Samsung Calendar, which keeps the alerts.`;
    if (sub) return A ? (pr ? 'يضيف تقويم مواقيت الصلاة إلى هاتفك مع تنبيه عند كل صلاة. عندما يسألك الهاتف اضغط اشتراك، وأوقف خيار إزالة التنبيهات، ثم اضغط إضافة.' : 'تذكير بعد الفجر بعشرين دقيقة وبعد العصر بربع ساعة. عندما يسألك الهاتف اضغط اشتراك وأوقف خيار إزالة التنبيهات.')
      : (pr ? 'Adds a Prayer times calendar to your iPhone with an alert at each prayer. When iPhone asks, tap Subscribe, turn off Remove Alerts, then tap Add.' : 'A reminder 20 minutes after Fajr and 15 minutes after Asr. When iPhone asks, tap Subscribe and turn off Remove Alerts.');
    return A ? (pr ? 'يحفظ مواقيت الصلاة للأشهر الستة القادمة في ملف تقويم، مع تنبيه لكل صلاة. افتح الملف بعد حفظه.' : 'يحفظ تذكيرات ستة أشهر في ملف تقويم. افتح الملف بعد حفظه.')
      : (pr ? 'Saves the next six months of prayer times as a calendar file, each with an alert. Open the file after saving it.' : 'Saves six months of reminders as a calendar file. Open the file after saving it.');
  }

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
      if (e.name !== 'AbortError') { toast(navigator.onLine ? `Couldn't save ${sn(job.s)}. Try again.` : 'Downloads need an internet connection'); DL.queue = []; }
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
  // play a run of ayahs, e.g. a du'a; mode 'range' keeps the mini player and stops at the end
  async function playRange(s, a1, a2) {
    wordPlayer.pause();
    try { await prepare(s); } catch (e) { toast('Recitation needs internet, or save this surah offline first'); return false; }
    P.mode = 'range'; P.stopAt = P.t.v[a2 - 1][1]; P.range = [s, a1, a2];
    seekTo(P.t.v[a1 - 1][0]); startPlay(); setMeta(); emitP(); return true;
  }
  // playlists: a queue of surahs or ayah ranges, played one after another
  function playQueue(items, name, repeat) { P.queue = { items, i: 0, name, repeat: !!repeat }; playItem(); }
  function playItem() {
    const Q = P.queue; if (!Q) return;
    if (Q.i >= Q.items.length) { if (Q.repeat) Q.i = 0; else { P.queue = null; P.mode = null; emitP(); return; } }
    const it = Q.items[Q.i], c = meta(it[0]);
    if (!it[1] || (it[1] === 1 && it[2] >= c.c)) playSurah(it[0], 1); else playRange(it[0], it[1], it[2]);
  }
  function queueNext() {
    if (sleepMode === 'item') { stopSleep(); P.queue = null; stop(); toast('Sleep timer: stopped'); return true; }
    if (!P.queue) return false; P.queue.i++; playItem(); return true;
  }
  // sleep timer: minutes, or 'item' = at the end of what is playing
  let sleepAt = 0, sleepMode = null, sleepT = 0;
  function setSleep(min) {
    clearInterval(sleepT); player.volume = 1;
    if (min === 'item') { sleepMode = 'item'; sleepAt = 0; }
    else if (min) { sleepMode = 'time'; sleepAt = Date.now() + min * 60000; sleepT = setInterval(() => {
      const left = sleepAt - Date.now();
      if (left <= 0) { stopSleep(); P.queue = null; stop(); player.volume = 1; return; }
      if (left < 20000) { try { player.volume = Math.max(0.05, left / 20000); } catch (e) {} } // fades where the phone allows it
    }, 500); }
    else stopSleep();
    emitP();
  }
  function stopSleep() { clearInterval(sleepT); sleepAt = 0; sleepMode = null; try { player.volume = 1; } catch (e) {} }
  const sleepLeft = () => sleepMode === 'time' ? Math.max(0, sleepAt - Date.now()) : sleepMode === 'item' ? -1 : 0;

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
  function stop() { player.pause(); wordPlayer.pause(); P.mode = null; P.stopAt = null; P.queue = null; emitP(); }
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
    if (P.stopAt != null && ms >= P.stopAt) { player.pause(); P.stopAt = null; const was = P.mode; if (was === 'ayah' && P.onAyahEnd && P.onAyahEnd()) return; if (was === 'range' && queueNext()) return; P.mode = null; P.range = null; if (was !== 'clip') emitP(); return; }
    if (P.mode === 'clip') return;
    const [a, w] = locate(ms);
    if (a !== P.a || w !== P.w) { const ayahChanged = a !== P.a; P.a = a; P.w = w; if (ayahChanged) setMeta(); emitP(); }
  }
  function tick() { cancelAnimationFrame(P.raf); const f = () => { onTime(); if (!player.paused) P.raf = requestAnimationFrame(f); }; P.raf = requestAnimationFrame(f); }
  player.addEventListener('timeupdate', onTime); // keeps working with the screen locked
  player.addEventListener('play', () => { tick(); emitP(); });
  player.addEventListener('pause', emitP);
  player.addEventListener('ended', () => {
    if (P.mode === 'surah' && P.s === 18) { S.kahf = today(); save(); }
    if (P.mode === 'surah' && queueNext()) return;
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
      navigator.mediaSession.metadata = new MediaMetadata({ title: `${sn(P.s)}${P.a ? ' ' + P.s + ':' + P.a : ''}`, artist: reciterName(P.r), album: 'Kalima', artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    } catch (e) {}
  }
  if ('mediaSession' in navigator) {
    const h = (k, f) => { try { navigator.mediaSession.setActionHandler(k, f); } catch (e) {} };
    h('play', resume); h('pause', pause); h('stop', stop);
    h('previoustrack', () => { if (P.queue && P.queue.i > 0) { P.queue.i--; playItem(); } else stepAyah(-1); });
    h('nexttrack', () => { if (P.queue) queueNext(); else stepAyah(1); });
    h('seekto', (d) => { if (d.seekTime != null) player.currentTime = d.seekTime; });
  }

  /* ---------------- mini player (shows whenever a surah is playing) ---------------- */
  const mini = document.createElement('div'); mini.className = 'mini-player'; mini.hidden = true;
  mini.innerHTML = `<div class="mp-bar"><i></i></div><button class="mp-info" id="mp-go"><span class="mp-t"></span><span class="mp-s"></span></button>
    <button class="mp-b" id="mp-prev" aria-label="Previous ayah">${I.prev}</button><button class="mp-b main" id="mp-pp" aria-label="Play or pause">${I.pause}</button>
    <button class="mp-b" id="mp-next" aria-label="Next ayah">${I.fwd}</button><button class="mp-b" id="mp-x" aria-label="Stop">${I.close}</button>`;
  document.body.appendChild(mini);
  $('#mp-prev', mini).onclick = () => stepAyah(-1);
  $('#mp-next', mini).onclick = () => { if (P.queue) queueNext(); else stepAyah(1); };
  $('#mp-pp', mini).onclick = () => playing() ? pause() : resume();
  $('#mp-x', mini).onclick = stop;
  $('#mp-go', mini).onclick = () => { if (P.s) go(`#/s/${P.s}/${P.a || 1}`); };
  let inExplore = false;
  function renderMini() {
    const show = (P.mode === 'surah' || P.mode === 'range') && !inExplore;
    mini.hidden = !show; document.body.classList.toggle('has-mini', show);
    if (!show) return;
    $('.mp-t', mini).textContent = `${sn(P.s)} ${P.s}:${P.a || 1}`;
    $('.mp-s', mini).textContent = reciterName(P.r) + (isSaved(P.r, P.s) ? (isAr() ? '، محفوظة' : ', saved') : '');
    $('#mp-pp', mini).innerHTML = playing() ? I.pause : I.play;
  }
  P.listeners.add(renderMini);
  setInterval(() => { if (!mini.hidden && player.duration) $('.mp-bar i', mini).style.width = (player.currentTime / player.duration * 100) + '%'; }, 500);

  /* ---------------- sky: glow and stars painted once; the lattice drifts and stars twinkle in CSS ---------------- */
  (function sky() {
    const base = $('#sky-base'), tw = $('#sky-tw');
    if (!base) return;
    const lat = document.querySelector('#sky .lattice'), m = lat && getComputedStyle(lat).backgroundImage.match(/url\("?(.*?)"?\)$/);
    const latticeImg = m ? new Image() : null;
    if (latticeImg) { latticeImg.onload = () => paint(); latticeImg.src = m[1]; }
    function paint() {
      const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
      for (const c of [base, tw]) { c.width = w * d; c.height = h * d; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); }
      const ctx = base.getContext('2d');
      let g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#16205A'); g.addColorStop(0.45, '#0D1440'); g.addColorStop(1, '#070B22');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const glow = (x, y, r, col) => { const q = ctx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); ctx.fillStyle = q; ctx.fillRect(0, 0, w, h); };
      glow(w * 0.5, -h * 0.05, Math.max(w, h) * 0.65, 'rgba(216,179,106,0.20)');   // warm light from above
      glow(w * 0.92, h * 0.32, w * 0.75, 'rgba(93,178,172,0.10)');                 // teal on the right
      glow(w * 0.05, h * 0.72, w * 0.9, 'rgba(110,90,200,0.12)');                  // violet low on the left
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0, n = Math.round(w * h / 3800); i < n; i++) {
        const x = rnd() * w, y = rnd() * h, r = rnd() * 0.9 + 0.3, a = (0.25 + rnd() * 0.55) * (1 - y / h * 0.45);
        ctx.fillStyle = `rgba(241,234,219,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      // the star lattice, painted once with a soft fade toward the bottom (no animation, no cost while scrolling)
      if (latticeImg && latticeImg.complete && latticeImg.naturalWidth) {
        const lc = document.createElement('canvas'); lc.width = w * d; lc.height = h * d; const lg = lc.getContext('2d'); lg.setTransform(d, 0, 0, d, 0, 0);
        lg.fillStyle = lg.createPattern(latticeImg, 'repeat'); lg.fillRect(0, 0, w, h);
        lg.globalCompositeOperation = 'destination-in';
        const fade = lg.createRadialGradient(w / 2, 0, 0, w / 2, 0, Math.max(w, h) * 0.95); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.45, 'rgba(0,0,0,.5)'); fade.addColorStop(0.8, 'rgba(0,0,0,.15)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
        lg.fillStyle = fade; lg.fillRect(0, 0, w, h);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.15; ctx.drawImage(lc, 0, 0); ctx.restore();
      }
      const t = tw.getContext('2d');
      for (let i = 0, n = Math.round(w * h / 16000); i < n; i++) {
        const x = rnd() * w, y = rnd() * h * 0.8, r = 1 + rnd() * 1.1;
        const q = t.createRadialGradient(x, y, 0, x, y, r * 5); q.addColorStop(0, 'rgba(255,244,214,.9)'); q.addColorStop(0.25, 'rgba(255,232,180,.35)'); q.addColorStop(1, 'rgba(255,232,180,0)');
        t.fillStyle = q; t.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
        t.fillStyle = 'rgba(255,250,235,.95)'; t.beginPath(); t.arc(x, y, r * 0.6, 0, 6.283); t.fill();
      }
    }
    paint(); let tm = 0; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(paint, 150); });
  })();

  /* ---------------- back button closes sheets (Android) ---------------- */
  (function sheetHistory() {
    let depth = 0, ignore = 0;
    const count = () => sheetRoot.querySelectorAll('.sheet-bg').length;
    new MutationObserver(() => {
      const c = count();
      while (depth < c) { depth++; history.pushState({ kSheet: depth }, ''); }
      if (c < depth) { const diff = depth - c; depth = c; if (history.state && history.state.kSheet) { ignore++; history.go(-diff); } }
    }).observe(sheetRoot, { childList: true });
    addEventListener('popstate', () => {
      if (ignore) { ignore--; return; }
      const bgs = sheetRoot.querySelectorAll('.sheet-bg');
      if (bgs.length) { depth = bgs.length - 1; bgs[bgs.length - 1].click(); }
    });
  })();

  /* ---------------- router ---------------- */
  let cleanup = null, booted = false, lastHash = location.hash;
  const parse = (h) => h.replace(/^#\/?/, '').split('/').filter(Boolean);
  function navKind(from, to) {
    const a = parse(from), b = parse(to);
    const depth = (p) => { const m = modFor(p); if (m && m.depth) return m.depth(p); return depth0(p); };
    const depth0 = (p) => !p[0] ? 0 : (p[0] === 'd' || p[0] === 'p') ? (p[1] ? 1 : 0) : (p[0] === 's' || p[0] === 'k') ? 1 : (p[0] === 'a' || p[0] === 'h') ? 2 : p[0] === 'r' ? 3 : 0;
    const da = depth(a), db = depth(b);
    if (from === to) return 'none';
    if (da === 0 && db === 0) return 'tab';
    if (db > da) return 'forward';
    if (db < da) return 'back';
    const key = (p) => (+p[1] || 0) * 1000 + (+p[2] || 0); // same depth: next ayah or surah moves forward
    return key(b) >= key(a) ? 'forward' : 'back';
  }
  const MODS = {};
  const modFor = (p) => MODS[p[0] + '/' + p[1]] || MODS[p[0]];
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  async function render() {
    if (cleanup) { cleanup(); cleanup = null; }
    sheetRoot.innerHTML = '';
    const parts = parse(location.hash);
    const mod = modFor(parts);
    inExplore = parts[0] === 'a' || parts[0] === 'h' || ((parts[0] === 'd' || parts[0] === 'p') && !!parts[1]) || !!(mod && mod.immersive && mod.immersive(parts));
    document.body.classList.toggle('has-tabbar', !parts[0] || ((parts[0] === 'd' || parts[0] === 'p') && !parts[1]) || !!(mod && mod.tab && mod.tab(parts)));
    renderMini();
    window.scrollTo(0, 0);
    try {
      if (mod) await mod.render(parts);
      else if (parts[0] === 'h' && meta(+parts[1])) await renderHifz(+parts[1], +parts[2] || 1);
      else if (parts[0] === 'r' && parts[1]) await renderRoot(decodeURIComponent(parts[1]));
      else if (parts[0] === 'k') await renderKhatm();
      else if (parts[0] === 'd' && (parts[1] === 'morning' || parts[1] === 'evening')) await renderAdhkar(parts[1]);
      else if (parts[0] === 'p' && parts[1] === 'qibla') renderQibla();
      else if (parts[0] === 'p') renderPrayer();
      else if (parts[0] === 'd' && parts[1]) renderJourney(parts[1]);
      else if (parts[0] === 'd') renderDhikrList();
      else if (parts[0] === 's' && meta(+parts[1])) await renderSurah(+parts[1], +parts[2] || 0);
      else if (parts[0] === 'a' && meta(+parts[1])) await renderExplore(+parts[1], Math.max(1, Math.min(+parts[2] || 1, meta(+parts[1]).c)), +parts[3] || 0);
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
  const HOME_CARDS = [], HOME_WIRE = [], PRAYER_CARDS = []; // feature modules add cards to the top of the home screen
  const JUZ_AR = ['الٓمٓ', 'سَيَقُولُ', 'تِلْكَ ٱلرُّسُلُ', 'لَن تَنَالُوا', 'وَٱلْمُحْصَنَٰتُ', 'لَا يُحِبُّ ٱللَّهُ', 'وَإِذَا سَمِعُوا', 'وَلَوْ أَنَّنَا', 'قَالَ ٱلْمَلَأُ', 'وَٱعْلَمُوٓا', 'يَعْتَذِرُونَ', 'وَمَا مِن دَآبَّةٍ', 'وَمَآ أُبَرِّئُ', 'رُبَمَا', 'سُبْحَٰنَ ٱلَّذِىٓ', 'قَالَ أَلَمْ', 'ٱقْتَرَبَ لِلنَّاسِ', 'قَدْ أَفْلَحَ', 'وَقَالَ ٱلَّذِينَ', 'أَمَّنْ خَلَقَ', 'ٱتْلُ مَآ أُوحِىَ', 'وَمَن يَقْنُتْ', 'وَمَا لِىَ', 'فَمَنْ أَظْلَمُ', 'إِلَيْهِ يُرَدُّ', 'حمٓ', 'قَالَ فَمَا خَطْبُكُمْ', 'قَدْ سَمِعَ ٱللَّهُ', 'تَبَٰرَكَ', 'عَمَّ'];
  function dateLine() {
    const d = new Date(), wd = d.toLocaleDateString(LOC(), { weekday: 'long' });
    return `${wd}${COMMA()}${isAr() ? Prayer.hijriAr(d) : Prayer.hijri(d).replace(/ AH$/, '')}`;
  }
  function homeStats() {
    const st = streak(), w = S.words;
    if (!w && !st) return '';
    return homeLine();
  }
  // the day at a glance: next prayer, the adhkar due now, today's khatm portion
  function todayTiles() {
    const PR = S.prayer, now = new Date();
    let pr;
    if (PR && PR.loc) { try { const nx = Prayer.next(PR.loc, PR, now); pr = `<button class="tile" data-go="#/p"><span class="tl">${isAr() ? 'الصلاة القادمة' : 'Next prayer'}</span><span class="tv">${esc(prName(nx.key))}</span><span class="ts">${esc(fmtTime(nx.at, cityTZ(PR.loc)))}</span></button>`; } catch (e) {} }
    if (!pr) pr = `<button class="tile" data-go="#/p"><span class="tl">${isAr() ? 'الصلاة' : 'Prayer'}</span><span class="tv">${isAr() ? 'المواقيت' : 'Times'}</span><span class="ts">${isAr() ? 'حدّد موقعك' : 'Set location'}</span></button>`;
    const kind = adhkarNow(), st = adhkarState(), total = kind === 'morning' ? 26 : 24, done = Object.keys(st[kind]).length;
    const ad = `<button class="tile ${done >= total ? 'ok' : ''}" data-go="#/d/${kind}"><span class="tl">${isAr() ? 'الآن' : 'Now'}</span><span class="tv">${kind === 'morning' ? (isAr() ? 'الصباح' : 'Morning') : (isAr() ? 'المساء' : 'Evening')}</span><span class="ts">${done >= total ? (isAr() ? 'تمت الأذكار' : 'Adhkar done') : done ? (isAr() ? `${done} من ${total}` : `${done} of ${total}`) : (isAr() ? 'الأذكار' : 'adhkar')}</span></button>`;
    const K = S.khatm;
    let kh;
    if (K) { const i = Math.min(dayIndex(K.start), K.days - 1), [pa, pb] = portion(K, i), td = (K.done || []).includes(i), pct = Math.round(khatmDone(K) / 604 * 100);
      kh = `<button class="tile ${td ? 'ok' : ''}" data-go="#/k" style="--p:${pct / 100}"><span class="tl">${isAr() ? `الختمة \u2066${pct}%\u2069` : `Khatm ${pct}%`}</span><span class="tv">${isAr() ? `اليوم ${i + 1}` : `Day ${i + 1}`}</span><span class="ts">${td ? (isAr() ? 'تم ورد اليوم' : 'Read today') : (isAr() ? `ص \u2066${pa}–${pb}\u2069` : `Pages ${pa}–${pb}`)}</span><i class="tbar"></i></button>`; }
    else kh = `<button class="tile" data-go="#/k"><span class="tl">${isAr() ? 'الختمة' : 'Khatm'}</span><span class="tv">${isAr() ? 'خطّة' : 'Plan'}</span><span class="ts">${isAr() ? 'اختم القرآن' : 'Start one'}</span></button>`;
    return `<div class="tiles">${pr}${ad}${kh}</div>`;
  }
  function homeLine() {
    const st = streak(), w = S.words;
    if (!w && !st) return 'Open any ayah and tap a word to see what it means.';
    if (isAr()) return [st ? `سلسلة ${pl(st, 'day')}` : '', `${pl(w, 'word')} مستكشفة`].filter(Boolean).join('، ');
    const parts = [];
    if (st) parts.push(`${st}-day streak`);
    parts.push(`${w.toLocaleString()} ${w === 1 ? 'word' : 'words'} explored`);
    return parts.join(', ');
  }
  function renderHome() {
    const last = S.last;
    let cont = '';
    if (last && meta(last.s)) cont = `<button class="card" id="cont"><div class="label">Continue reading</div><div class="meta">${esc(sn(last.s))} ${last.s}:${last.a}</div><div class="ar" id="cont-ar"></div></button>`;
    const install = installCard();
    app.innerHTML = `<section class="view">
      <header class="masthead"><div class="id">${MARK}${mast('Kalima', 'كلمة')}</div><div class="mh-acts"><button class="icon-btn" id="listen" aria-label="Listen">${I.headphones}</button><button class="icon-btn" id="gear" aria-label="Settings">${I.gear}</button></div></header>
      <p class="tagline"><span class="today-date">${esc(dateLine())}</span>${homeStats() ? `<span class="stats">${esc(homeStats())}</span>` : ''}</p>
      ${HOME_CARDS.map((f) => { try { return f() || ''; } catch (e) { return ''; } }).join('')}${cont}${todayTiles()}${install}
      <label class="search">${I.search}<input id="q" type="search" placeholder="Surah name, number, or 2:255" value="${esc(homeQuery)}" autocomplete="off" enterkeyhint="go"></label>
      <div class="tabs"><button class="tab ${homeTab === 'surahs' ? 'on' : ''}" data-t="surahs">Surahs</button><button class="tab ${homeTab === 'juz' ? 'on' : ''}" data-t="juz">Juz</button><button class="tab ${homeTab === 'marks' ? 'on' : ''}" data-t="marks">Bookmarks</button><button class="tab ${homeTab === 'saved' ? 'on' : ''}" data-t="saved">Saved</button></div>
      <div class="list" id="list"></div></section>${navHTML('q')}`;
    wireNav();
    if (last && meta(last.s)) {
      $('#cont').onclick = () => go(`#/a/${last.s}/${last.a}`);
      surah(last.s).then((d) => { const v = d.v[last.a - 1]; const el = $('#cont-ar'); if (v && el) el.textContent = v.w.map((w) => w[0]).join(' '); }).catch(() => {});
    }
    $('#gear').onclick = () => openSettings();
    app.querySelectorAll('.tiles [data-go], .ctx-card [data-go]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); go(b.dataset.go); });
    app.querySelectorAll('.ctx-card[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
    HOME_WIRE.forEach((f) => { try { f(); } catch (e) {} });
    $('#listen').onclick = () => go('#/listen');
    const ib = $('#inst'); if (ib) ib.onclick = async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; renderHome(); };
    const ix = $('#instx'); if (ix) ix.onclick = () => { S.installHidden = true; save(); renderHome(); };
    document.querySelectorAll('.tab').forEach((b) => b.onclick = () => { homeTab = b.dataset.t; renderHome(); });
    const q = $('#q'); q.oninput = () => { homeQuery = q.value; fillList(); };
    q.onkeydown = (e) => { if (e.key === 'Enter') { const r = $('#list .row'); if (r) { q.blur(); r.click(); } else if (q.value.trim()) go('#/f/' + encodeURIComponent(q.value.trim())); } };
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
    if (homeTab === 'juz' && !m) {
      if (!PAGES) { pageMap().then(fillList).catch(() => { list.innerHTML = '<div class="empty">Needs internet the first time.</div>'; }); return; }
      PAGES.j.forEach(([s, a], i) => { const j = i + 1; if (q && String(j) !== q.replace(/\D/g, '')) return;
        html += `<button class="row" data-h="#/s/${s}/${a}"><span class="num">${j}</span><span class="mid"><div class="en" data-nt>${isAr() ? `الجزء ${j}` : `Juz ${j}`}</div><div class="sub">${esc(sn(s))} ${s}:${a}</div></span><span class="ar juz-name">${JUZ_AR[i]}</span></button>`; });
    } else if (homeTab === 'marks' && !m) {
      if (!S.bookmarks.length) html = '<div class="empty">No bookmarks yet.<br>Tap the bookmark on any ayah to keep it here.</div>';
      else S.bookmarks.forEach((k) => { const [s, a] = k.split(':').map(Number); const mm = meta(s); if (mm && match(mm)) html += row(mm, `Ayah ${a}`, `#/a/${s}/${a}`); });
    } else if (homeTab === 'saved' && !m) {
      const r = S.settings.reciter, saved = INDEX.filter((c) => isSaved(r, c.n) && match(c));
      const busy = [DL.cur, ...DL.queue].filter(Boolean).filter((j) => j.r === r);
      busy.forEach((j) => { const c = meta(j.s), p = DL.progress[dlKey(j.r, j.s)]; html += row(c, p != null ? `Saving… ${Math.round(p * 100)}%` : 'Waiting to save…', `#/s/${c.n}`); });
      saved.forEach((c) => { html += row(c, `${reciterName(r)}${COMMA()}${mb(S.dl[dlKey(r, c.n)])}`, `#/s/${c.n}`); });
      if (!html) html = isAr() ? `<div class="empty">لا توجد سور محفوظة بصوت ${esc(reciterName(r))} بعد.<br>افتح سورة واضغط <b>احفظ دون اتصال</b> لتستمع دون إنترنت.</div>`
        : `<div class="empty">Nothing saved for ${esc(reciterName(r))} yet.<br>Open a surah and tap <b>Save offline</b> to listen without internet.</div>`;
    } else {
      INDEX.forEach((c) => { if (match(c)) html += row(c, isAr() ? `${c.pl === 'makkah' ? 'مكية' : 'مدنية'}، ${pl(c.c, 'ayah')}` : `${c.tr}, ${c.c} ayahs`, `#/s/${c.n}`, isSaved(S.settings.reciter, c.n)); });
      if (!html) html = '<div class="empty">No surah matches that.</div>';
    }
    if (q.length >= 2 && !m) html = `<button class="row search-all" data-h="#/f/${encodeURIComponent(homeQuery.trim())}"><span class="num s-ic">${I.search}</span><span class="mid"><div class="en">${isAr() ? 'ابحث في كل الآيات' : 'Search every ayah'}</div><div class="sub" data-nt>“${esc(homeQuery.trim())}”</div></span>${I.next}</button>` + html;
    list.innerHTML = html;
    list.querySelectorAll('.row').forEach((r) => r.onclick = () => go(r.dataset.h));
  }
  function row(c, sub, h, saved) {
    return `<button class="row" data-h="${h}"><span class="num">${c.n}</span><span class="mid"><div class="en" data-nt>${esc(isAr() ? c.ar : c.en)}${saved ? `<span class="saved-dot" title="${isAr() ? 'محفوظة دون اتصال' : 'Saved offline'}">${I.check}</span>` : ''}</div><div class="sub">${esc(sub)}</div></span>${isAr() ? `<span class="lat-name" data-nt>${esc(c.en)}</span>` : `<span class="ar">${esc(c.ar)}</span>`}</button>`;
  }

  /* ---------------- meaning language ---------------- */
  function meaningHTML(v, A, i, compact) {
    const L = LANG(), en = `<div class="en" data-nt dir="auto">${esc(v.t)}</div>`;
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
    const ayahHTML = (v, i) => {
      const a = i + 1;
      const nt = (S.notes || {})[`${n}:${a}`];
      return `<div class="ayah ${nt && nt.c ? 'hl-' + nt.c : ''}" id="ay${a}" data-a="${a}">
        <div class="top"><span class="key">${n}:${a}${nt && nt.t ? `<span class="has-note" aria-label="Has a note">${I.note}</span>` : ''}</span><span class="acts">
          <button data-act="play" aria-label="Play from this ayah">${I.play}</button>
          <button data-act="mark" class="${isBm(n, a) ? 'on' : ''}" aria-label="Bookmark">${isBm(n, a) ? I.marked : I.mark}</button>
          <button data-act="explore" aria-label="Explore words">${I.spark}</button>
          <button data-act="more" aria-label="More">${I.dots}</button></span></div>
        <div class="ar">${v.w.map((w, j) => `<span class="sw" data-w="${j + 1}">${wordHTML(v, i, j)}</span>`).join(' ')} ${ayahMark(a)}</div>
        ${meaningHTML(v, A, i, true)}</div>`;
    };
    // first screenful now, the rest streams in while the phone is idle
    const firstN = Math.min(d.v.length, Math.max(30, (focus || 0) + 12));
    const ayahs = d.v.slice(0, firstN).map(ayahHTML).join('');
    app.innerHTML = `<section class="view surah-view">
      <div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">${esc(sn(n))}</div></div><button class="icon-btn" id="gear" aria-label="Settings">${I.gear}</button></div>
      <div class="surah-head"><div class="ar">${esc(c.ar)}</div><div class="en" data-nt>${esc(isAr() ? c.en : c.tr)}</div><div class="sub">${isAr() ? `${c.pl === 'makkah' ? 'مكية' : 'مدنية'}، ${pl(c.c, 'ayah')}، الجزء ${c.j}` : `${c.pl === 'makkah' ? 'Makki' : 'Madani'}, ${c.c} ayahs, juz ${c.j}`}</div>
        <div class="head-actions"><button class="pill primary" id="playall">${I.play}<span>Play surah</span></button><button class="pill" id="memo">${I.replay}<span>Memorise</span></button><button class="pill" id="dl"></button></div>
        ${memorisedIn(n) ? `<div class="reciter-line">${memorisedIn(n)} of ${c.c} ayahs memorised</div>` : ''}
        <div class="reciter-line" id="recl"></div>${TJ ? '<button class="tj-link" id="tjg">Tajweed colour guide</button>' : ''}</div>
      ${bism}<div id="ayahs">${ayahs}</div>
      <div class="pager">
        ${n > 1 ? `<button class="pill" data-go="#/s/${n - 1}">${I.back} ${esc(sn(n - 1))}</button>` : '<span></span>'}
        ${n < 114 ? `<button class="pill" data-go="#/s/${n + 1}">${esc(sn(n + 1))} ${I.next}</button>` : '<span></span>'}
      </div></section>`;
    $('#back').onclick = () => go('#/');
    $('#gear').onclick = () => openSettings();
    $('#memo').onclick = () => go(`#/h/${n}/${(S.hifzLast && S.hifzLast.s === n && S.hifzLast.a) || 1}`);
    if ($('#tjg')) $('#tjg').onclick = openTajweedGuide;
    app.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
    const r = () => S.settings.reciter;
    const playAll = $('#playall'), dlBtn = $('#dl');
    const isThis = () => P.mode === 'surah' && P.s === n && P.r === r();
    playAll.onclick = () => { if (isThis()) { playing() ? pause() : resume(); } else playSurah(n, 1); };
    dlBtn.onclick = () => {
      const k = dlKey(r(), n);
      if (isSaved(r(), n)) { if (confirm(`Remove the saved recitation of ${sn(n)} (${mb(S.dl[k])})?`)) removeDownload(r(), n); }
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
      $('#recl').textContent = isAr() ? `بصوت ${reciterName(r())}${isSaved(r(), n) ? '، محفوظة على هاتفك' : ''}` : `Recited by ${reciterName(r())}${isSaved(r(), n) ? ', saved on this phone' : ''}`;
    }
    paintHead();
    const box = $('#ayahs');
    box.onclick = (e) => {
      const el = e.target.closest('.ayah'); if (!el) return;
      const a = +el.dataset.a, b = e.target.closest('button');
      if (b && b.dataset.act === 'play') { if (isThis() && P.a === a) { playing() ? pause() : resume(); } else playSurah(n, a); return; }
      if (b && b.dataset.act === 'mark') { const on = toggleBm(n, a); b.classList.toggle('on', on); b.innerHTML = on ? I.marked : I.mark; return; }
      if (b && b.dataset.act === 'more') { ayahMenu(n, a); return; }
      if (Date.now() - pressAt < 600) return;
      go(`#/a/${n}/${a}`);
    };
    // long press opens the ayah menu
    let pressT = 0, pressAt = 0;
    box.addEventListener('touchstart', (e) => { const el = e.target.closest('.ayah'); if (!el || e.target.closest('button')) return; pressT = setTimeout(() => { pressAt = Date.now(); buzz(15); ayahMenu(n, +el.dataset.a); }, 520); }, { passive: true });
    ['touchend', 'touchmove', 'touchcancel'].forEach((ev) => box.addEventListener(ev, () => clearTimeout(pressT), { passive: true }));
    if (n === 18) { const io18 = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { S.kahf = today(); save(); io18.disconnect(); } })); const watch18 = () => { const last = $('#ay110'); if (last) io18.observe(last); else setTimeout(watch18, 600); }; watch18(); }
    let nextA = firstN;
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 30));
    const more = () => {
      if (!box.isConnected || nextA >= d.v.length) return;
      const end = Math.min(d.v.length, nextA + 50);
      box.insertAdjacentHTML('beforeend', d.v.slice(nextA, end).map((v, j) => ayahHTML(v, nextA + j)).join(''));
      nextA = end; if (litA) { const el = $('#ay' + litA); if (el) el.classList.add('playing'); }
      if (nextA < d.v.length) idle(more);
    };
    if (nextA < d.v.length) idle(more);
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
  /* ---------------- ayah menu: highlight, note, share, copy ---------------- */
  const HL = [['', 'None', 'بدون'], ['gold', 'Gold', 'ذهبي'], ['teal', 'Teal', 'فيروزي'], ['rose', 'Rose', 'وردي'], ['violet', 'Violet', 'بنفسجي']];
  async function ayahMenu(n, a) {
    const k = `${n}:${a}`, d = await surah(n), v = d.v[a - 1];
    S.notes = S.notes || {};
    const cur = S.notes[k] || {};
    sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet ayah-menu"><div class="grab"></div>
      <div class="sheet-head"><h3>${esc(sn(n))} ${n}:${a}</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
      <div class="am-ar ar" data-nt>${v.w.map((w) => esc(w[0])).join(' ')}</div>
      <div class="group-t">${isAr() ? 'التظليل' : 'Highlight'}</div>
      <div class="hl-row">${HL.map(([c, en, ar]) => `<button class="hl-sw ${c ? 'c-' + c : 'none'} ${(cur.c || '') === c ? 'on' : ''}" data-c="${c}" aria-label="${isAr() ? ar : en}">${c ? '' : I.close}</button>`).join('')}</div>
      <div class="group-t">${isAr() ? 'ملاحظة' : 'Note'}</div>
      <textarea id="am-note" rows="3" placeholder="${isAr() ? 'ما الذي لفت انتباهك في هذه الآية؟' : 'What stood out to you in this ayah?'}">${esc(cur.t || '')}</textarea>
      <div class="menu-list">
        <button id="am-share">${I.share}<span>${isAr() ? 'شارك كصورة' : 'Share as an image'}</span></button>
        <button id="am-copy">${I.copy}<span>${isAr() ? 'نسخ النص' : 'Copy text'}</span></button>
        <button id="am-play">${I.play}<span>${isAr() ? 'شغّل من هنا' : 'Play from here'}</span></button>
        <button id="am-hifz">${I.replay}<span>${isAr() ? 'احفظ هذه الآية' : 'Memorise this ayah'}</span></button>
      </div></div>`;
    const commit = () => {
      const t = $('#am-note').value.trim(), c = (sheetRoot.querySelector('.hl-sw.on') || {}).dataset ? sheetRoot.querySelector('.hl-sw.on').dataset.c : '';
      if (t || c) S.notes[k] = { t, c, d: (S.notes[k] && S.notes[k].d) || today(), u: Date.now() }; else delete S.notes[k];
      save();
      const el = $('#ay' + a);
      if (el) {
        el.className = el.className.replace(/\bhl-\w+/g, '').trim() + (c ? ' hl-' + c : '');
        const key = el.querySelector('.key'); const has = key.querySelector('.has-note');
        if (t && !has) key.insertAdjacentHTML('beforeend', `<span class="has-note" aria-label="Has a note">${I.note}</span>`); else if (!t && has) has.remove();
      }
    };
    const close = () => { commit(); sheetRoot.innerHTML = ''; };
    $('#sbg').onclick = close; $('#sx').onclick = close;
    sheetRoot.querySelectorAll('.hl-sw').forEach((b) => b.onclick = () => { sheetRoot.querySelectorAll('.hl-sw').forEach((x) => x.classList.toggle('on', x === b)); commit(); });
    $('#am-share').onclick = () => { commit(); sheetRoot.innerHTML = ''; if (window.KalimaShare) KalimaShare.open(n, a); };
    $('#am-copy').onclick = async () => {
      const A = LANG() !== 'en' ? await arData(n).catch(() => null) : null;
      const text = `${v.w.map((w) => w[0]).join(' ')}\n\n${LANG() === 'ar' && A ? A.v[a - 1].m : v.t}\n\n${sn(n)} ${n}:${a}`;
      try { await navigator.clipboard.writeText(text); toast(isAr() ? 'نُسخ النص' : 'Copied'); } catch (e) { toast(isAr() ? 'تعذّر النسخ' : 'Couldn\'t copy'); }
    };
    $('#am-play').onclick = () => { close(); playSurah(n, a); };
    $('#am-hifz').onclick = () => { close(); go(`#/h/${n}/${a}`); };
  }

  // load timings ahead so that a tap starts sound immediately (iOS needs that)
  function prepareLater(s) { if (!playing()) timing(S.settings.reciter, s).catch(() => {}); }

  /* ---------------- explore ---------------- */
  async function renderExplore(s, a, startWord) {
    const c = meta(s), d = await surah(s), v = d.v[a - 1], W = v.w;
    const L = LANG(), A = needAr() ? await arData(s).catch(() => null) : null;
    const TJ = S.settings.tajweed ? await tjData(s).catch(() => null) : null;
    const exWord = (i) => (TJ && TJ[a - 1] && TJ[a - 1][i]) ? TJ[a - 1][i] : esc(W[i][0]);
    await Promise.all([loadRoots(), needAr() ? loadRootsAr() : null]);
    const conceptsFor = (root) => { const R = root && (L === 'ar' ? ROOTS_AR && ROOTS_AR[root] : ROOTS[root]); return R ? R.c : []; };
    S.last = { s, a }; save();
    if (P.mode === 'ayah' || P.mode === 'clip') stop();
    let idx = -1, scene = null, mode = 'intro';

    app.innerHTML = `<section class="explore intro" id="ex">
      <div class="bar"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button>
        <div class="bar-title"><div class="label">${esc(sn(s))} ${s}:${a}</div></div>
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
      info.innerHTML = `<div class="intro-tr" data-nt dir="auto">${L === 'ar' && A ? `<div class="ar-prose" dir="rtl">${esc(A.v[a - 1].m)}</div>` : esc(v.t)}${L === 'both' && A ? `<div class="ar-prose" dir="rtl">${esc(A.v[a - 1].m)}</div>` : ''}</div>`;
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
            ${WA.src !== 'root' && RA ? `<div class="m ar-prose">${esc(RA.m)}</div>` : ''}<button class="cnt root-link" data-root="${esc(root)}">ورد ${arCount(R.n)} مرة، اعرض كل الآيات</button></div>` : ''}</div>`;
      } else {
        info.innerHTML = `<div class="gloss" data-nt dir="ltr">${glossHTML(gl)}</div>
          ${S.settings.translit ? `<div class="translit" data-nt dir="ltr">${esc(tl)}</div>` : ''}
          ${L === 'both' ? `<div class="both-ar" dir="rtl">${phraseLine}<span>${esc(WA.text)}</span>${srcLine}</div>` : ''}
          <div class="rootline">${R ? `<div class="rl"><span class="label">Root</span><span class="letters">${esc(rootLetters(root))}</span></div>
            <div class="m" data-nt dir="ltr">${esc(R.m)}</div><button class="cnt root-link" data-root="${esc(root)}">Appears ${R.n.toLocaleString()} times. See every ayah ${I.next}</button>`
            : `<div class="rl"><span class="label">No root</span></div><div class="m" data-nt dir="ltr">a small word that joins and shapes the meaning around it</div>`}</div>`;
      }
      info.querySelectorAll('.root-link').forEach((b) => b.onclick = (e) => { e.stopPropagation(); go('#/r/' + encodeURIComponent(b.dataset.root)); });
      cv.style.opacity = '0';
      setTimeout(() => { if (mode === 'word' && idx === i) { scene = Scenes.play(cv, { root, gloss: gl, concepts: conceptsFor(root), arabic: ar, translit: tl, stillLabel: L === 'ar' ? 'كلمة رابطة' : 'a connecting word' }); cv.style.opacity = '1'; } }, first ? 0 : 160);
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
      sum.innerHTML = `<div class="strip">${W.map((w, j) => `<button class="mini"><canvas data-j="${j}"></canvas><div class="a">${esc(w[0])}</div><div class="g" data-nt ${L === 'ar' ? 'dir="rtl"' : 'dir="ltr"'}>${esc(L === 'ar' ? (conceptsFor(w[3])[0] || '') : cleanGloss(w[1]))}</div></button>`).join('')}</div>
        ${L !== 'ar' ? `<div class="full" data-nt dir="ltr">${esc(v.t)}</div><div class="src">${esc(sn(s))} ${s}:${a}, Saheeh International</div>` : ''}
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
      if ((dx < 0) !== isAr()) selectWord(idx + 1); else selectWord(idx - 1);
    }, { passive: true });
    const onKey = (e) => { const fwd = isAr() ? 'ArrowLeft' : 'ArrowRight', bwd = isAr() ? 'ArrowRight' : 'ArrowLeft'; if (e.key === fwd) selectWord(idx + 1); else if (e.key === bwd) selectWord(idx - 1); else if (e.key === 'Escape') go(`#/s/${s}/${a}`); };
    addEventListener('keydown', onKey);
    cleanup = () => { stopScene(); removeEventListener('keydown', onKey); P.listeners.delete(onP); wordPlayer.pause(); if (P.mode === 'ayah' || P.mode === 'clip') stop(); };
    prepareLater(s);
    intro();
    if (startWord && startWord <= W.length) selectWord(startWord - 1);
  }

  /* ---------------- bottom tab bar ---------------- */
  function navHTML(active) {
    return `<nav class="tabbar"><button data-nav="#/" class="${active === 'q' ? 'on' : ''}">${I.book}<span>Quran</span></button><button data-nav="#/l" class="${active === 'l' ? 'on' : ''}">${I.cards}<span>Learn</span></button><button data-nav="#/p" class="${active === 'p' ? 'on' : ''}">${I.mihrab}<span>Prayer</span></button><button data-nav="#/d" class="${active === 'd' ? 'on' : ''}">${I.beads}<span>Dhikr</span></button></nav>`;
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
        <span class="dk-mid"><span class="dk-ar">${esc(d.ar)}</span><span class="dk-en" data-nt>${esc(ar ? d.arM : d.en)}</span></span><span class="dk-t">×${tgt}</span></button>`;
    };
    const set = Dhikr.SETS.afterprayer, setTotal = set.steps.reduce((a, x) => a + x[1], 0), setCur = D.cur.afterprayer || 0;
    app.innerHTML = `<section class="view dhikr-view">
      <header class="masthead"><div class="id">${MARK}${mast('Dhikr', 'ذِكْر')}</div><button class="icon-btn" id="gear" aria-label="Settings">${I.gear}</button></header>
      <p class="tagline">${todayTotal() ? `${todayTotal().toLocaleString()} today, ${(D.total || 0).toLocaleString()} in all` : 'Each one you say is one step across.'}</p>
      ${adhkarCards()}
      <button class="dk-set" data-id="afterprayer">${ring(Math.min(1, setCur / setTotal), setCur >= setTotal ? I.check : setCur)}
        <span class="dk-mid"><span class="label" style="color:var(--gold)">${isAr() ? set.titleAr : set.title}</span>
        <span class="dk-steps">${set.steps.map(([id, n]) => `<span><b class="ar">${esc(Dhikr.byId(id).ar.split('،')[0])}</b> ×${n}</span>`).join('')}</span></span></button>
      <div class="group-t">Remembrance</div>
      <div class="dk-list">${Dhikr.LIST.map(card).join('')}</div>
      <div class="note">Counts start again each day. The source for each one shows when you finish it.</div>
    </section>${navHTML('d')}`;
    wireNav();
    $('#gear').onclick = () => openSettings();
    app.querySelectorAll('[data-id]').forEach((b) => b.onclick = () => go('#/d/' + b.dataset.id));
    app.querySelectorAll('[data-adh]').forEach((b) => b.onclick = () => go('#/d/' + b.dataset.adh));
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
        <div class="jr-ar" id="jar"></div><div class="jr-tr" id="jtr" data-nt dir="ltr"></div><div class="jr-en" id="jen" data-nt></div>
        <div class="jr-n" id="jn"></div><div class="jr-prog"><i id="jp"></i></div><div class="jr-sub" id="jsub"></div>
      </header>
      <div class="jr-feet"><canvas class="foot l"></canvas><canvas class="foot r"></canvas></div>
      <div class="jr-hint" id="hint">Tap anywhere</div>
      <div class="jr-done" id="jdone" hidden></div>
    </section>`;
    const world = S.settings.jworld === 'lava' ? 'lava' : 'sky';
    const J = Journey($('#jc'), { target: total, world, feet: [...app.querySelectorAll('.foot')] });
    function stepAt(c) {
      let acc = 0;
      for (let i = 0; i < steps.length; i++) { if (c < acc + steps[i][1] || i === steps.length - 1) return { i, d: Dhikr.byId(steps[i][0]), within: c - acc, len: steps[i][1] }; acc += steps[i][1]; }
    }
    let lastStep = -1;
    function paint() {
      const st = stepAt(Math.min(count, total - 1)), done = count >= total;
      if (st.i !== lastStep) {
        lastStep = st.i;
        $('#jar').textContent = st.d.ar; $('#jtr').textContent = isAr() ? '' : st.d.tr;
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
          <p class="jd-v" data-nt ${ar ? 'dir="rtl"' : 'dir="ltr"'}>${esc(ar ? virtue.va : virtue.v)}</p>${both ? `<p class="jd-v ar-prose" dir="rtl">${esc(virtue.va)}</p>` : ''}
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
      buzz(boundary ? 40 : 9);
      J.set(count); paint(); saveSoon();
    }
    function undo() { if (count <= 0) return; count--; const st = stepAt(Math.min(count, total - 1)); D.cur[id] = count; credit(st.d.id, -1); J.set(count); paint(); saveSoon(); }
    function reset() { count = 0; D.cur[id] = 0; dismissed = false; save(); J.jumpTo(0); lastStep = -1; paint(); }
    $('#jr').addEventListener('pointerdown', (e) => { if (e.target.closest('button') || e.target.closest('.jd')) return; e.preventDefault(); add(); });
    $('#back').onclick = () => go('#/d');
    $('#menu').onclick = () => {
      const opts = set ? [] : [33, 99, 100, 300, 1000];
      sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet"><div class="grab"></div>
        <div class="sheet-head"><h3>${set ? esc(isAr() ? set.titleAr : set.title) : 'Options'}</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
        <div class="menu-list">
          <button id="m-undo" ${count ? '' : 'disabled'}>${I.minus}<span>Undo last count</span></button>
          <button id="m-reset" ${count ? '' : 'disabled'}>${I.replay}<span>Start again from zero</span></button>
          <button id="m-world">${I.scene}<span>${world === 'sky' ? 'Scene: above the clouds' : 'Scene: the lava canyon'}</span></button>
          <button id="m-snd">${S.settings.dhikrSound ? I.sound : I.mute}<span>Sound ${S.settings.dhikrSound ? 'on' : 'off'}</span></button>
          ${CAN_VIBRATE ? `<button id="m-vib">${I.beads}<span>Vibration ${S.settings.vibrate ? 'on' : 'off'}</span></button>` : ''}
        </div>
        ${opts.length ? `<div class="group-t">How many</div><div class="target-grid">${opts.map((n) => `<button class="pill ${n === total ? 'primary' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
          <div class="set"><div class="k">Your own number</div><input id="tn" type="number" inputmode="numeric" min="1" max="100000" placeholder="${total}" class="num-in"></div>` : ''}</div>`;
      const closeS = () => { sheetRoot.innerHTML = ''; };
      $('#sbg').onclick = closeS; $('#sx').onclick = closeS;
      $('#m-undo').onclick = () => { undo(); closeS(); };
      $('#m-reset').onclick = () => { reset(); closeS(); };
      $('#m-world').onclick = () => { S.settings.jworld = world === 'sky' ? 'lava' : 'sky'; save(); closeS(); route(); };
      $('#m-snd').onclick = () => { S.settings.dhikrSound = !S.settings.dhikrSound; save(); closeS(); };
      const mv = $('#m-vib'); if (mv) mv.onclick = () => { S.settings.vibrate = !S.settings.vibrate; save(); if (S.settings.vibrate) buzz(20); closeS(); };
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
  function fmtTime(d, tz) { try { return d.toLocaleTimeString(LOC(), { hour: 'numeric', minute: '2-digit', timeZone: tz }); } catch (e) { return d.toLocaleTimeString(LOC(), { hour: 'numeric', minute: '2-digit' }); } }
  function fmtIn(ms) { const m = Math.max(0, Math.round(ms / 60000)); const h = Math.floor(m / 60), mm = m % 60; return isAr() ? (h ? `${h} س ${mm} د` : `${mm} دقيقة`) : (h ? `${h} h ${mm} min` : `${mm} min`); }
  const prName = (k) => isAr() ? Prayer.AR[k] : Prayer.NAMES[k];
  const hijriNow = (d) => isAr() ? Prayer.hijriAr(d) : Prayer.hijri(d);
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
    const fill = () => { const q = $('#cq').value.trim().toLowerCase(); $('#cl').innerHTML = Prayer.CITIES.filter((c) => !q || c.name.toLowerCase().includes(q) || tr(c.name).includes(q)).map((c, i) => `<button class="menu-list-btn" data-c="${Prayer.CITIES.indexOf(c)}">${esc(c.name)}</button>`).join('') || '<div class="empty">No city by that name. Try your location instead.</div>'; $('#cl').querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { const c = Prayer.CITIES[+b.dataset.c]; prayerState().loc = { lat: c.lat, lng: c.lng, name: c.name, near: c.name, tz: c.tz, src: 'city' }; save(); close(); done && done(); }); };
    $('#cq').oninput = fill; fill();
  }
  function prayerSettings() {
    const PR = prayerState();
    sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet"><div class="grab"></div><div class="sheet-head"><h3>Prayer settings</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
      <div class="set"><div><div class="k">Location</div><div class="d">${PR.loc ? esc(tr(PR.loc.name)) + (PR.loc.src === 'gps' ? (isAr() ? '، من هاتفك' : ', from your phone') : '') : 'Not set'}</div></div><div class="row-btns" style="margin:0"><button class="pill" id="ps-gps">${I.pin}<span>Locate</span></button><button class="pill" id="ps-city">City</button></div></div>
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
    const head = `<header class="masthead"><div class="id">${MARK}${mast('Prayer', 'الصلاة')}</div><button class="icon-btn" id="pset" aria-label="Prayer settings">${I.gear}</button></header>`;
    if (!PR.loc) {
      app.innerHTML = `<section class="view">${head}<p class="tagline">${esc(hijriNow())}</p>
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
      const subURL = slug ? icsURL(slug + '.ics') : '';
      const uaeMethod = r.method === 'uae';
      app.innerHTML = `<section class="view">${head}
        <p class="tagline">${esc(hijriNow(now))}${ar && !isAr() ? ` <span class="ar-prose">${esc(Prayer.hijriAr(now))}</span>` : ''}</p>
        <div class="pr-next">
          <div class="label">Next prayer</div>
          <div class="pr-name">${prName(nx.key)}${isAr() ? '' : `<span class="ar">${Prayer.AR[nx.key]}</span>`}</div>
          <div class="pr-at">${fmtTime(nx.at, tz)}<span>${isAr() ? 'بعد' : 'in'} ${fmtIn(nx.at - now)}</span></div>
        </div>
        <div class="pr-list">${Prayer.ORDER.map((k) => `<div class="pr-row ${k === cur ? 'now' : ''} ${t[k] < now && k !== cur ? 'past' : ''} ${k === 'sunrise' ? 'minor' : ''}"><span class="pn">${prName(k)}</span>${isAr() ? '<span class="pa"></span>' : `<span class="pa ar">${Prayer.AR[k]}</span>`}<span class="pt">${fmtTime(t[k], tz)}</span></div>`).join('')}</div>
        <button class="pr-card" id="qb"><span class="qb-mini" style="--q:${q}deg"><i></i></span><span class="mid"><span class="k">Qibla</span><span class="d">${isAr() ? `${Math.round(q)}° من الشمال، ${Math.round(km).toLocaleString('en-US')} كم إلى الكعبة` : `${Math.round(q)}° from north, ${Math.round(km).toLocaleString()} km to the Kaaba`}</span></span>${I.next}</button>
        ${PRAYER_CARDS.map((f) => { try { return f() || ''; } catch (e) { return ''; } }).join('')}
        <div class="pr-card alerts"><span class="ic">${I.bell}</span><span class="mid"><span class="k">Alerts at each prayer</span>
          <span class="d">${calHelp(slug && uaeMethod, 'prayer')}</span>
          ${calButtons(slug && uaeMethod ? subURL : '', 'icsdl')}</span></div>
        <p class="pr-foot">${isAr() ? `${esc(tr(PR.loc.name))}${PR.loc.src === 'gps' ? '، من هاتفك' : ''}. ${esc(tr(methodName))}${PR.madhab === 'hanafi' ? '، العصر على المذهب الحنفي' : ''}.` : `${esc(PR.loc.name)}${PR.loc.src === 'gps' ? ', from your phone' : ''}. ${esc(methodName)}${PR.madhab === 'hanafi' ? ', Hanafi Asr' : ''}.`} <button class="tj-link inline" id="pchg">Change</button></p>
      </section>${navHTML('p')}`;
      wireNav();
      $('#pset').onclick = prayerSettings; $('#pchg').onclick = prayerSettings;
      $('#qb').onclick = () => go('#/p/qibla');
      app.querySelectorAll('.pr-extra[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
      const dl = $('#icsdl');
      if (dl) dl.onclick = () => {
        const text = Prayer.ics(PR.loc, PR, new Date(), 183, PR.loc.name);
        const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
        const a = document.createElement('a'); a.href = url; a.download = `Prayer times ${PR.loc.name.replace(/[^\w ]/g, '')}.ics`; document.body.appendChild(a); a.click(); a.remove();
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
    const lbl = (isAr() ? [['ش', 0], ['ق', 90], ['ج', 180], ['غ', 270]] : [['N', 0], ['E', 90], ['S', 180], ['W', 270]]).map(([t, d]) => `<text transform="rotate(${d}) translate(0 -108) rotate(${-d})" class="${d === 0 ? 'n' : ''}">${t}</text>`).join('');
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
      <div class="qb-sub">${isAr() ? `${Math.round(q)}° من الشمال. ${Math.round(km).toLocaleString('en-US')} كم إلى الكعبة.` : `${Math.round(q)}° from north. ${Math.round(km).toLocaleString()} km to the Kaaba.`}</div>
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
  /* ================= memorisation ================= */
  const memorisedIn = (n) => Object.keys(S.hifz || {}).filter((k) => +k.split(':')[0] === n).length;
  async function renderHifz(s, a0) {
    const c = meta(s), d = await surah(s), TJ = S.settings.tajweed ? await tjData(s).catch(() => null) : null;
    S.hifz = S.hifz || {};
    let a = Math.max(1, Math.min(a0, c.c)), from = a, to = a, range = false, hide = S.settings.hifzHide || 'show';
    let rep = S.settings.hifzRepeat == null ? 5 : S.settings.hifzRepeat, left = 0, round = 0, running = false, gapT = 0;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const firstCluster = (w) => { const m = w.match(/^[^ً-ٰٟۖ-ۭ]*?[ء-يٱ-ۓ][ً-ٰٟۖ-ۭ]*/); return m ? m[0] : w.slice(0, 1); };
    app.innerHTML = `<section class="hifz" id="hz">
      <div class="bar"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">Memorise</div></div><button class="icon-btn" id="hset" aria-label="Memorisation settings">${I.gear}</button></div>
      <div class="hz-nav"><button class="round" id="pv" aria-label="Previous ayah">${I.back}</button><div class="hz-key"><div class="k" id="hk"></div><div class="d" id="hp"></div></div><button class="round" id="nx" aria-label="Next ayah">${I.next}</button></div>
      <div class="hz-text" id="ht"></div>
      <div class="hz-tr" id="htr" data-nt dir="auto"></div>
      <div class="hz-tools">
        <div class="seg" id="hm">${[['show', 'Show all'], ['first', 'First letters'], ['hide', 'Hide']].map(([v, l]) => `<button data-v="${v}" class="${hide === v ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="hz-row"><span class="label">Repeat</span><div class="seg" id="hr">${[[3, '3'], [5, '5'], [10, '10'], [20, '20'], [0, '∞']].map(([v, l]) => `<button data-v="${v}" class="${rep === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <div class="hz-row"><span class="label">Ayahs</span><div class="seg" id="hrg"><button data-v="one" class="on">This one</button><button data-v="range">A range</button></div></div>
        ${SR ? `<button class="pill rec-btn" id="hrec">${I.mic}<span>${isAr() ? 'اختبر تلاوتي' : 'Check my recitation'}</span><i class="beta">${isAr() ? 'تجريبي' : 'beta'}</i></button>` : ''}
        <div class="hz-range" id="hrange" hidden><label>From <input type="number" inputmode="numeric" id="rf" min="1" max="${c.c}"></label><label>to <input type="number" inputmode="numeric" id="rt" min="1" max="${c.c}"></label></div>
      </div>
      <div class="hz-ctl"><button class="pill" id="mem">${I.check}<span>Memorised</span></button><button class="hz-play" id="hplay" aria-label="Play">${I.play}</button><div class="hz-count" id="hc"></div></div>
    </section>`;
    const ht = $('#ht'), hz = $('#hz');
    function paintText() {
      const v = d.v[a - 1];
      $('#hk').textContent = `${sn(s)} ${s}:${a}`;
      $('#hp').textContent = `${memorisedIn(s)} of ${c.c} memorised`;
      ht.innerHTML = v.w.map((w, j) => {
        const full = (TJ && TJ[a - 1] && TJ[a - 1][j]) || esc(w[0]);
        const shown = hide === 'show' ? full : hide === 'first' ? esc(firstCluster(w[0])) + '<span class="hz-tat">ـــ</span>' : '<span class="hz-blank">' + esc(w[0]) + '</span>';
        return `<span class="hw ${hide !== 'show' ? 'masked' : ''}" data-j="${j}" data-full="${encodeURIComponent(full)}">${shown}</span>`;
      }).join(' ') + ' ' + ayahMark(a);
      ht.querySelectorAll('.hw.masked').forEach((el) => el.onclick = () => { el.innerHTML = decodeURIComponent(el.dataset.full); el.classList.remove('masked'); el.classList.add('revealed'); });
      $('#htr').textContent = S.settings.hifzTr ? v.t : '';
      const on = !!S.hifz[`${s}:${a}`]; $('#mem').classList.toggle('saved', on); $('#mem').innerHTML = `${I.check}<span>${on ? 'Memorised' : 'Mark memorised'}</span>`;
      $('#pv').disabled = a <= 1; $('#nx').disabled = a >= c.c;
      S.hifzLast = { s, a }; save();
    }
    function paintCount() {
      const total = rep === 0 ? '∞' : rep;
      $('#hc').textContent = running ? `${range ? `Ayah ${a} of ${from}–${to}, ` : ''}repeat ${round} of ${total}` : (rep === 0 ? 'Repeats until you stop' : `Repeats ${rep} times`);
      $('#hplay').innerHTML = running ? I.pause : I.play;
    }
    function playCurrent() { playAyah(s, a); }
    function startRun() {
      running = true; round = 1; left = rep === 0 ? Infinity : rep;
      P.onAyahEnd = () => {
        if (!running) return false;
        left--;
        const gap = (S.settings.hifzGap == null ? 1 : S.settings.hifzGap) * 1000;
        if (left > 0) { round++; paintCount(); gapT = setTimeout(() => running && playCurrent(), gap); return true; }
        if (range) { a = a >= to ? from : a + 1; left = rep === 0 ? Infinity : rep; round = 1; paintText(); paintCount(); gapT = setTimeout(() => running && playCurrent(), gap + 400); return true; }
        stopRun(); return false;
      };
      playCurrent(); paintCount();
    }
    function stopRun() { running = false; clearTimeout(gapT); P.onAyahEnd = null; if (P.mode === 'ayah') stop(); paintCount(); }
    // light up words as they are recited
    let lit = null;
    const onP = () => { if (lit) lit.classList.remove('lit'); lit = (P.mode === 'ayah' && P.s === s && P.a === a && P.w) ? ht.querySelector(`.hw[data-j="${P.w - 1}"]`) : null; if (lit) lit.classList.add('lit'); if (!running) $('#hplay').innerHTML = I.play; };
    P.listeners.add(onP);
    $('#back').onclick = () => go(`#/s/${s}/${a}`);
    $('#hset').onclick = () => openSettings('hifz');
    $('#pv').onclick = () => { stopRec(); if (a > 1) { a--; if (!range) from = to = a; if (running) { left = rep === 0 ? Infinity : rep; round = 1; playCurrent(); } paintText(); paintCount(); } };
    $('#nx').onclick = () => { stopRec(); if (a < c.c) { a++; if (!range) from = to = a; if (running) { left = rep === 0 ? Infinity : rep; round = 1; playCurrent(); } paintText(); paintCount(); } };
    $('#hplay').onclick = () => running ? stopRun() : startRun();
    $('#mem').onclick = () => { const k = `${s}:${a}`; if (S.hifz[k]) delete S.hifz[k]; else { S.hifz[k] = today(); S.days[today()] = (S.days[today()] || 0) + 1; } save(); paintText(); };
    hz.querySelectorAll('#hm button').forEach((b) => b.onclick = () => { hide = b.dataset.v; S.settings.hifzHide = hide; save(); hz.querySelectorAll('#hm button').forEach((x) => x.classList.toggle('on', x === b)); paintText(); });
    hz.querySelectorAll('#hr button').forEach((b) => b.onclick = () => { rep = +b.dataset.v; S.settings.hifzRepeat = rep; save(); hz.querySelectorAll('#hr button').forEach((x) => x.classList.toggle('on', x === b)); if (running) left = rep === 0 ? Infinity : Math.max(1, rep - round + 1); paintCount(); });
    const rf = $('#rf'), rt = $('#rt');
    hz.querySelectorAll('#hrg button').forEach((b) => b.onclick = () => {
      range = b.dataset.v === 'range'; hz.querySelectorAll('#hrg button').forEach((x) => x.classList.toggle('on', x === b));
      $('#hrange').hidden = !range;
      if (range) { from = a; to = Math.min(c.c, a + 4); rf.value = from; rt.value = to; } else from = to = a;
      paintCount();
    });
    const fixRange = () => { from = Math.max(1, Math.min(c.c, +rf.value || 1)); to = Math.max(from, Math.min(c.c, +rt.value || from)); rf.value = from; rt.value = to; if (a < from || a > to) { a = from; paintText(); } };
    rf.onchange = fixRange; rt.onchange = fixRange;
    // recite and check: speech recognition compared word by word, forgiving Uthmani spelling
    let rec = null;
    const normW = (w) => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\u0621-\u064A]/g, '');
    const lev = (x, y) => { const m = x.length, n2 = y.length; if (!m || !n2) return Math.max(m, n2); let prev = Array.from({ length: n2 + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n2; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); prev = cur; } return prev[n2]; };
    const sim = (x, y) => x && y ? (x === y ? 1 : 1 - lev(x, y) / Math.max(x.length, y.length)) : 0;
    function judge(heard) {
      const exp = d.v[a - 1].w.map((w) => normW(w[0])), ok = new Set(); let i = 0;
      for (const h of heard) { if (!h) continue; for (let k = i; k < Math.min(exp.length, i + 3); k++) { if (sim(h, exp[k]) >= 0.6 || (h.length >= 3 && exp[k].includes(h) && h.length / exp[k].length > 0.5)) { ok.add(k); i = k + 1; break; } } }
      ht.querySelectorAll('.hw').forEach((el) => { const j = +el.dataset.j; el.classList.toggle('said', ok.has(j)); el.classList.toggle('missed', !ok.has(j) && j < i); if (ok.has(j) && el.classList.contains('masked')) { el.innerHTML = decodeURIComponent(el.dataset.full); el.classList.remove('masked'); } });
      return { said: ok.size, total: exp.length, end: i >= exp.length };
    }
    let lastR = null;
    function stopRec(msg) {
      if (rec && lastR && !lastR.end && !msg) { // stopped partway: the words not reached count as missed
        ht.querySelectorAll('.hw').forEach((el) => { if (!el.classList.contains('said')) el.classList.add('missed'); });
        msg = isAr() ? `${lastR.said} من ${lastR.total}. حاول مرة أخرى` : `${lastR.said} of ${lastR.total}. Try again`;
      }
      lastR = null;
      if (rec) { const r0 = rec; rec = null; try { r0.stop(); } catch (e) {} } const b = $('#hrec'); if (b) { b.classList.remove('on'); b.querySelector('span').textContent = isAr() ? 'اختبر تلاوتي' : 'Check my recitation'; } if (msg) $('#hc').textContent = msg; }
    if (SR) $('#hrec').onclick = () => {
      if (rec) { stopRec(); return; }
      if (running) stopRun();
      paintText();
      rec = new SR(); rec.lang = 'ar-SA'; rec.continuous = true; rec.interimResults = true;
      const b = $('#hrec'); b.classList.add('on'); b.querySelector('span').textContent = isAr() ? 'أستمع… اضغط للإيقاف' : 'Listening… tap to stop';
      $('#hc').textContent = isAr() ? 'اقرأ الآية بصوت واضح' : 'Recite the ayah aloud';
      rec.onresult = (e) => {
        let t = ''; for (let i = 0; i < e.results.length; i++) t += ' ' + e.results[i][0].transcript;
        const r = judge(t.split(/\s+/).map(normW));
        lastR = r;
        $('#hc').textContent = isAr() ? `${r.said} من ${r.total} كلمات` : `${r.said} of ${r.total} words`;
        if (r.end) { const all = r.said === r.total; stopRec(all ? (isAr() ? 'أحسنت، قرأت كل الكلمات' : 'Every word, well done') : (isAr() ? `${r.said} من ${r.total}. حاول مرة أخرى` : `${r.said} of ${r.total}. Try again`)); if (all) buzz(40); }
      };
      rec.onerror = (e) => stopRec(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? (isAr() ? 'لم يُسمح باستخدام الميكروفون' : 'Microphone access was declined') : e.error === 'network' ? (isAr() ? 'التعرّف على الصوت يحتاج إلى الإنترنت' : 'Speech recognition needs internet') : e.error === 'no-speech' ? (isAr() ? 'لم أسمع شيئًا' : 'Didn\'t hear anything') : '');
      rec.onend = () => { if (rec) stopRec(); };
      try { rec.start(); } catch (e) { stopRec(isAr() ? 'تعذّر بدء الاستماع' : 'Couldn\'t start listening'); }
    };
    cleanup = () => { running = false; clearTimeout(gapT); P.onAyahEnd = null; P.listeners.delete(onP); if (P.mode === 'ayah') stop(); stopRec(); };
    prepareLater(s);
    paintText(); paintCount();
  }

  /* ================= root explorer ================= */
  async function renderRoot(root) {
    const [idx] = await Promise.all([rootIndex(root), loadRoots()]), X = idx[root];
    if (!X) { go('#/'); return; }
    if (needAr()) await loadRootsAr();
    const L = LANG(), R = ROOTS[root], RA = ROOTS_AR && ROOTS_AR[root];
    const occ = []; for (let i = 0; i < X.o.length; i += 3) occ.push([X.o[i], X.o[i + 1], X.o[i + 2]]);
    const bySurah = new Map(); occ.forEach((o) => { if (!bySurah.has(o[0])) bySurah.set(o[0], []); const L2 = bySurah.get(o[0]), last = L2[L2.length - 1]; if (last && last[1] === o[1]) last[3].push(o[2]); else L2.push([o[0], o[1], o[2], [o[2]]]); });
    const meaning = L === 'ar' && RA ? `<p class="rt-m ar-prose" dir="rtl">${esc(RA.m)}</p>` : `<p class="rt-m" data-nt dir="ltr">${esc(R ? R.m : '')}</p>${L === 'both' && RA ? `<p class="rt-m ar-prose" dir="rtl">${esc(RA.m)}</p>` : ''}`;
    app.innerHTML = `<section class="view root-view">
      <div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">Root</div></div><span style="width:40px"></span></div>
      <div class="rt-head"><div class="rt-letters ar">${esc(rootLetters(root))}</div>${meaning}
        <p class="rt-n">${occ.length.toLocaleString()} ${occ.length === 1 ? 'time' : 'times'} in ${bySurah.size} ${bySurah.size === 1 ? 'surah' : 'surahs'}</p></div>
      <div class="group-t">Forms it takes</div>
      <div class="rt-forms">${X.f.map(([ar, gl, n]) => `<span class="rt-f"><b class="ar">${esc(ar)}</b>${L === 'ar' ? '' : `<span data-nt dir="ltr">${esc(gl)}</span>`}<i>${n}</i></span>`).join('')}</div>
      <div class="group-t">Where it appears</div>
      <div id="rtl">${[...bySurah.entries()].map(([sn, list]) => `<div class="rt-g" data-s="${sn}"><div class="rt-gh"><span>${esc(isAr() ? meta(sn).ar : meta(sn).en)}</span>${isAr() ? '' : `<span class="ar">${esc(meta(sn).ar)}</span>`}<span class="n">${list.length}</span></div><div class="rt-items" data-n="${list.length}" style="min-height:${Math.min(list.length, 40) * 96}px"></div></div>`).join('')}</div>
    </section>`;
    $('#back').onclick = () => history.length > 1 ? history.back() : go('#/');
    const fill = async (g) => {
      if (g.dataset.done) return; g.dataset.done = '1';
      const sn = +g.dataset.s, data = await surah(sn).catch(() => null), box = g.querySelector('.rt-items');
      if (!data) { box.innerHTML = '<div class="empty">Needs internet the first time.</div>'; return; }
      box.innerHTML = bySurah.get(sn).map(([s2, a2, w2, ws]) => {
        const v = data.v[a2 - 1];
        return `<button class="rt-i" data-go="#/a/${s2}/${a2}/${w2}"><div class="rt-k"><span>${s2}:${a2}</span><span class="g" data-nt dir="ltr" ${L === 'ar' ? 'hidden' : ''}>${ws.map((x) => esc(cleanGloss(v.w[x - 1][1]))).join(', ')}</span></div>
          <div class="rt-ar ar">${v.w.map((w, j) => ws.includes(j + 1) ? `<mark>${esc(w[0])}</mark>` : esc(w[0])).join(' ')}</div></button>`;
      }).join('');
      box.style.minHeight = '';
      box.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fill(e.target); io.unobserve(e.target); } }), { rootMargin: '600px 0px' });
    app.querySelectorAll('.rt-g').forEach((g) => io.observe(g));
    cleanup = () => io.disconnect();
  }

  /* ================= khatm plan ================= */
  const dayIndex = (start) => { const a = new Date(start + 'T00:00:00'), b = new Date(today() + 'T00:00:00'); return Math.round((b - a) / 86400000); };
  const portion = (K, i) => { const per = 604 / K.days; return [Math.floor(i * per) + 1, Math.floor((i + 1) * per)]; };
  const khatmDone = (K) => (K.done || []).reduce((t, i) => { const [a, b] = portion(K, i); return t + (b - a + 1); }, 0);
  function nextRamadan() {
    try {
      const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }), d = new Date(); d.setHours(12);
      for (let i = 1; i < 400; i++) { d.setDate(d.getDate() + 1); const parts = f.formatToParts(d), m = +parts.find((x) => x.type === 'month').value, day = +parts.find((x) => x.type === 'day').value; if (m === 9 && day === 1) return new Date(d); }
    } catch (e) {} return null;
  }
  function khatmCard() {
    const K = S.khatm;
    if (!K) return `<button class="khatm-row" id="khatm"><span class="kr-ic">${I.book}</span><span class="mid"><span class="k">Plan a khatm</span><span class="d">Finish the whole Quran on a schedule</span></span>${I.next}</button>`;
    const i = Math.min(dayIndex(K.start), K.days - 1), [pa, pb] = portion(K, i), done = khatmDone(K), todayDone = (K.done || []).includes(i);
    return `<button class="khatm-row" id="khatm"><span class="kring" style="--p:${done / 604}"><span>${Math.round(done / 604 * 100)}%</span></span><span class="mid"><span class="k">Khatm, day ${i + 1} of ${K.days}</span><span class="d">${todayDone ? 'Today\'s pages are done' : `Today: pages ${pa} to ${pb}`}</span></span>${I.next}</button>`;
  }
  async function renderKhatm() {
    const pm = await pageMap(), K = S.khatm;
    const head = `<div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">Khatm</div></div><span style="width:40px"></span></div>`;
    const pageStart = (p) => pm.p[p - 1], pageEndAyah = (p) => { if (p >= 604) return [114, 6]; const [s2, a2] = pm.p[p]; return a2 > 1 ? [s2, a2 - 1] : [s2 - 1, meta(s2 - 1).c]; };
    const where = (p1, p2) => { const [s1, a1] = pageStart(p1), [s2, a2] = pageEndAyah(p2); return `${sn(s1)} ${s1}:${a1} to ${s1 === s2 ? '' : sn(s2) + ' '}${s2}:${a2}`; };
    if (!K) {
      const ram = nextRamadan(), toRam = ram ? Math.round((ram - new Date()) / 86400000) : 0;
      const opts = [[30, 'One juz a day', '30 days'], [60, 'Half a juz a day', '2 months'], [90, 'A third of a juz a day', '3 months'], [182, 'Steady', '6 months'], [365, 'Gentle', 'A year']];
      if (toRam > 7) opts.unshift([toRam, 'Before Ramadan', `By ${ram.toLocaleDateString(LOC(), { day: 'numeric', month: isAr() ? 'long' : 'short' })}`]);
      app.innerHTML = `<section class="view">${head}<div class="kh-intro"><h2>Read the whole Quran</h2><p>Choose a pace. Each day gets its share of the 604 pages, and you tick it off when you've read it.</p></div>
        <button class="together-row" id="ktog"><span class="kr-ic">${I.book}</span><span class="mid"><span class="k">${isAr() ? 'ختمة مشتركة' : 'Read together'}</span><span class="d">${isAr() ? 'وزّعوا الأجزاء بين العائلة أو الأصدقاء' : 'Share the 30 juz with family or friends'}</span></span>${I.next}</button>
        <div class="set-group kh-opts">${opts.map(([d2, t, sub]) => `<button class="set-row" data-d="${d2}"><span class="st">${t}</span><span class="sv">${sub}, ${Math.ceil(604 / d2)} pages a day</span>${I.next}</button>`).join('')}</div>
        <div class="set-group pad"><div class="set"><div class="k">Your own number of days</div><input id="kd" type="number" inputmode="numeric" min="3" max="1000" placeholder="45" class="num-in"></div></div></section>`;
      $('#back').onclick = () => go('#/');
      const startPlan = (days) => { S.khatm = { start: today(), days: Math.max(3, Math.min(1000, Math.round(days))), done: [] }; save(); route(); };
      app.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => startPlan(+b.dataset.d));
      $('#kd').onchange = (e) => { if (+e.target.value >= 3) startPlan(+e.target.value); };
      $('#ktog').onclick = () => go('#/k/t');
      return;
    }
    const di = dayIndex(K.start), i = Math.max(0, Math.min(di, K.days - 1)), done = khatmDone(K), behind = Math.max(0, Math.min(di, K.days) - (K.done || []).filter((x) => x < di).length);
    const [pa, pb] = portion(K, i), tDone = (K.done || []).includes(i), fin = done >= 604;
    const pj = []; { let j = 0; for (let pg = 1; pg <= 604; pg++) { const [ps, pa2] = pageStart(pg); while (j < 29 && (ps > pm.j[j + 1][0] || (ps === pm.j[j + 1][0] && pa2 >= pm.j[j + 1][1]))) j++; pj[pg] = j; } }
    const juzOf = (page) => pj[page];
    const juzDone = Array(30).fill(0); (K.done || []).forEach((d2) => { const [a2, b2] = portion(K, d2); for (let p = a2; p <= b2; p++) juzDone[juzOf(p)]++; });
    const juzPages = Array(30).fill(0); for (let p = 1; p <= 604; p++) juzPages[juzOf(p)]++;
    app.innerHTML = `<section class="view">${head}
      <div class="kh-top"><span class="kring big" style="--p:${done / 604}"><span>${Math.round(done / 604 * 100)}%</span></span>
        <div><div class="kh-day">${fin ? 'Khatm complete' : `Day ${Math.min(di + 1, K.days)} of ${K.days}`}</div><div class="kh-sub">${done} of 604 pages${behind && !fin ? `. ${behind} ${behind === 1 ? 'day' : 'days'} to catch up` : ''}</div></div></div>
      <div class="juz-bar" aria-label="Progress by juz">${juzDone.map((x, k) => `<i style="--f:${x / juzPages[k]}"></i>`).join('')}</div>
      ${fin ? '' : `<div class="kh-today"><div class="label">Today</div><div class="kh-pages">Pages ${pa} to ${pb}</div><div class="kh-where">${where(pa, pb)}</div>
        <div class="head-actions" style="justify-content:flex-start"><button class="pill primary" id="kread">${I.book}<span>Start reading</span></button><button class="pill ${tDone ? 'saved' : ''}" id="kdone">${I.check}<span>${tDone ? 'Read' : 'Mark as read'}</span></button></div></div>`}
      <div class="group-t">All days</div>
      <div class="kh-days">${Array.from({ length: K.days }, (_, d2) => { const [a2, b2] = portion(K, d2), ok = (K.done || []).includes(d2); const dt = new Date(K.start + 'T12:00:00'); dt.setDate(dt.getDate() + d2);
        return `<button class="kh-d ${ok ? 'ok' : ''} ${d2 === i ? 'today' : ''} ${d2 < di && !ok ? 'late' : ''}" data-d="${d2}"><span class="c">${ok ? I.check : ''}</span><span class="mid"><span class="k">Day ${d2 + 1}, pages ${a2} to ${b2}</span><span class="d">${dt.toLocaleDateString(LOC(), { weekday: isAr() ? 'long' : 'short', day: 'numeric', month: isAr() ? 'long' : 'short' })}, from ${sn(pageStart(a2)[0])}</span></span></button>`; }).join('')}</div>
      <button class="together-row" id="ktog"><span class="kr-ic">${I.book}</span><span class="mid"><span class="k">${isAr() ? 'ختمة مشتركة' : 'Read together'}</span><span class="d">${isAr() ? 'وزّعوا الأجزاء بين العائلة أو الأصدقاء' : 'Share the 30 juz with family or friends'}</span></span>${I.next}</button>
      <button class="pill" id="kreset" style="margin-top:20px">${I.trash}<span>End this plan</span></button>
    </section>`;
    $('#back').onclick = () => go('#/');
    const toggle = (d2) => { K.done = K.done || []; const k = K.done.indexOf(d2); if (k >= 0) K.done.splice(k, 1); else { K.done.push(d2); S.days[today()] = (S.days[today()] || 0) + 1; } save(); route(); };
    if ($('#kread')) $('#kread').onclick = () => { const [s2, a2] = pageStart(pa); go(`#/s/${s2}/${a2}`); };
    if ($('#kdone')) $('#kdone').onclick = () => toggle(i);
    app.querySelectorAll('.kh-d').forEach((b) => b.onclick = () => toggle(+b.dataset.d));
    $('#ktog').onclick = () => go('#/k/t');
    $('#kreset').onclick = () => { if (confirm('End this khatm plan? Your ticks will be cleared.')) { S.khatm = null; save(); route(); } };
    requestAnimationFrame(() => { const t = app.querySelector('.kh-d.today'); if (t && di > 3) t.scrollIntoView({ block: 'center' }); window.scrollTo(0, 0); });
  }

  /* ================= morning and evening adhkar ================= */
  function adhkarState() { if (!S.adhkar || S.adhkar.day !== today()) S.adhkar = { day: today(), morning: {}, evening: {} }; return S.adhkar; }
  function adhkarNow() {
    const PR = S.prayer;
    if (PR && PR.loc) { try { const t = Prayer.times(PR.loc, new Date(), PR).times, now = new Date(); return now >= t.asr || now < t.fajr ? 'evening' : 'morning'; } catch (e) {} }
    const h = new Date().getHours(); return h >= 4 && h < 15 ? 'morning' : 'evening';
  }
  function adhkarCards() {
    const st = adhkarState(), now = adhkarNow();
    const card = (k, title, sub, total) => { const done = Object.keys(st[k]).length; return `<button class="adh-card ${now === k ? 'now' : ''}" data-adh="${k}"><span class="mid"><span class="label">${now === k ? 'Now' : sub}</span><span class="k">${title}</span><span class="d">${done ? `${done} of ${total} done today` : `${total} adhkar`}</span></span>${I.next}</button>`; };
    return `<div class="adh-row">${card('morning', 'Morning adhkar', 'After Fajr', 26)}${card('evening', 'Evening adhkar', 'After Asr', 24)}</div>`;
  }
  async function renderAdhkar(kind) {
    const all = await adhkarData(), list = all.filter((x) => x.t === 0 || x.t === (kind === 'morning' ? 1 : 2));
    const st = adhkarState(), mine = st[kind], L = LANG();
    const remaining = (x) => Math.max(0, x.n - (mine[x.o] || 0));
    const PR = S.prayer, slug = PR && PR.loc ? UAE_ICS[PR.loc.near] : null;
    const remind = slug ? calButtons(icsURL(slug + '-adhkar.ics'), 'adl', 'Daily reminder') : (PR && PR.loc ? calButtons('', 'adl', 'Daily reminder') : '');
    app.innerHTML = `<section class="view adhkar-view">
      <div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">${kind === 'morning' ? 'Morning adhkar' : 'Evening adhkar'}</div></div><button class="icon-btn" id="arst" aria-label="Start again">${I.replay}</button></div>
      <p class="adh-intro">${kind === 'morning' ? 'Said after Fajr, until the sun rises.' : 'Said after Asr, until the sun sets.'} Tap a card each time you say it.</p>
      <div class="adh-prog"><i id="ap"></i></div><p class="adh-pn" id="apn"></p>
      <div id="al">${list.map((x) => `<article class="adh ${remaining(x) ? '' : 'done'}" data-o="${x.o}">
          <div class="adh-ar ar">${esc(x.ar).replace(/\n/g, '<br>')}</div>
          ${L !== 'ar' ? `<p class="adh-tr" data-nt dir="ltr">${esc(x.tr)}</p>` : ''}
          <details class="adh-more"><summary>${L === 'ar' || isAr() ? 'الفضل والمصدر' : 'Virtue and source'}</summary>${L !== 'ar' ? `<p data-nt dir="ltr">${esc(x.f)}</p><p class="src" data-nt dir="ltr">${esc(x.s)}</p>` : ''}${L !== 'en' ? `<p class="ar-prose" dir="rtl">${esc(x.fa)}</p><p class="src ar-prose" dir="rtl">${esc(x.sa)}</p>` : ''}</details>
          <div class="adh-foot"><span class="adh-n">${x.n > 1 ? `${x.n} times` : 'Once'}</span><span class="adh-c" aria-live="polite">${remaining(x) ? remaining(x) : I.check}</span></div>
        </article>`).join('')}</div>
      <div class="adh-end"><p id="aend"></p>${remind ? `<p class="adh-rem">${calHelp(!!slug, 'adhkar')}</p>` : ''}<div class="head-actions">${remind}</div></div>
    </section>`;
    const paintProg = () => { const done = list.filter((x) => !remaining(x)).length; $('#ap').style.width = (done / list.length * 100) + '%'; $('#apn').textContent = done === list.length ? 'All done for today' : `${done} of ${list.length} done`; $('#aend').textContent = done === list.length ? (kind === 'morning' ? 'Your morning adhkar are complete.' : 'Your evening adhkar are complete.') : ''; };
    app.querySelectorAll('.adh').forEach((el) => el.addEventListener('click', (e) => {
      if (e.target.closest('details')) return;
      const o = +el.dataset.o, x = list.find((y) => y.o === o); if (!remaining(x)) return;
      mine[o] = (mine[o] || 0) + 1; save();
      const r = remaining(x), c = el.querySelector('.adh-c');
      c.innerHTML = r ? r : I.check; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
      if (S.settings.dhikrSound) Dhikr.tick(!r);
      buzz(r ? 9 : 40);
      if (!r) { el.classList.add('done'); const D = dhikrState(); D.total = (D.total || 0) + x.n; S.days[today()] = (S.days[today()] || 0) + 1; save(); const nxt = [...app.querySelectorAll('.adh:not(.done)')][0]; if (nxt) setTimeout(() => nxt.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250); }
      paintProg();
    }));
    $('#back').onclick = () => go('#/d');
    $('#arst').onclick = () => { if (confirm('Start these adhkar again from the top?')) { st[kind] = {}; save(); route(); } };
    const adl = $('#adl'); if (adl) adl.onclick = () => { const text = Prayer.icsAdhkar(PR.loc, PR, new Date(), 183, PR.loc.name); const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); const a2 = document.createElement('a'); a2.href = url; a2.download = `Adhkar reminders ${PR.loc.name.replace(/[^\w ]/g, '')}.ics`; document.body.appendChild(a2); a2.click(); a2.remove(); };
    paintProg();
  }

  /* ---------------- settings: a short list of sections, each with its own page ---------------- */
  function openSettings(startAt) {
    const st = S.settings;
    const r0 = st.reciter, l0 = st.lang, tj0 = st.tajweed, ui0 = st.ui;
    sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet settings" role="dialog" aria-label="Settings"><div class="grab"></div><div id="sc"></div></div>`;
    const sc = $('#sc');
    let paint = null;
    const close = () => { if (paint) DL.listeners.delete(paint); sheetRoot.innerHTML = ''; if (st.ui !== ui0) renderMini(); const h = location.hash.replace(/^#\/?/, ''); if (!h) renderHome(); else if ((h.startsWith('s/') && st.reciter !== r0) || st.ui !== ui0 || (st.lang !== l0 && !h.startsWith('d/')) || (st.tajweed !== tj0 && (h.startsWith('s/') || h.startsWith('a/') || h.startsWith('h/')))) route(); };
    $('#sbg').onclick = close;
    const langName = () => isAr() ? { en: 'الإنجليزية', ar: 'العربية', both: 'العربية والإنجليزية' } : { en: 'English', ar: 'العربية', both: 'English and Arabic' };
    const memCount = Object.keys(S.hifz || {}).length;
    const SECTIONS = [
      ['listen', I.speaker, 'Listening', () => reciterName(st.reciter)],
      ['read', I.book, 'Reading', () => langName()[st.lang || 'en'] + (st.tajweed ? (isAr() ? '، التجويد' : ', tajweed') : '')],
      ['hifz', I.replay, 'Memorisation', () => `Repeat ${st.hifzRepeat === 0 ? 'without end' : (st.hifzRepeat || 5) + ' times'}`],
      ['offline', I.down, 'Offline', () => { const n = Object.keys(S.dl).filter((k) => +k.split(':')[0] === st.reciter).length; return n ? `${n} ${n === 1 ? 'surah' : 'surahs'} saved` : 'Text saved'; }],
      ['progress', I.spark, 'Your progress', () => `${streak()} day streak`],
      ['about', I.mihrab, 'About Kalima', () => '']
    ];
    function head(title, back) { return `<div class="sheet-head">${back ? `<button class="icon-btn" id="sback" aria-label="Back">${I.back}</button>` : ''}<h3>${title}</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>`; }
    function wireHead() { $('#sx').onclick = close; const b = $('#sback'); if (b) b.onclick = () => show('home', true); }
    function toggles() { sc.querySelectorAll('.toggle').forEach((b) => b.onclick = () => { st[b.dataset.k] = !st[b.dataset.k]; b.classList.toggle('on', st[b.dataset.k]); save(); if (b.dataset.k === 'tajweed' && st.tajweed) saveAllText(); }); }
    function seg(id, key, num) { sc.querySelectorAll(`#${id} button`).forEach((b) => b.onclick = () => { st[key] = num ? +b.dataset.v : b.dataset.v; save(); if (key === 'arsize') applySettings(); if (key === 'lang' && needAr()) loadRootsAr(); sc.querySelectorAll(`#${id} button`).forEach((x) => x.classList.toggle('on', x === b)); }); }
    const tg = (k, label, desc) => `<div class="set"><div><div class="k">${label}</div>${desc ? `<div class="d">${desc}</div>` : ''}</div><button class="toggle ${st[k] ? 'on' : ''}" data-k="${k}" aria-label="${label}"></button></div>`;
    const PAGES = {
      home() {
        sc.innerHTML = head('Settings') + `<div class="set-group pad"><div class="set lang-set"><div class="k">App language</div><div class="seg" id="ui" data-nt>${[['en', 'English'], ['ar', 'العربية']].map(([v, l]) => `<button data-v="${v}" class="${(st.ui || 'en') === v ? 'on' : ''}">${l}</button>`).join('')}</div></div></div>
          <div class="set-group">${SECTIONS.map(([k, ic, t, v]) => `<button class="set-row" data-p="${k}"><span class="si">${ic}</span><span class="st">${t}</span><span class="sv">${esc(v())}</span>${I.next}</button>`).join('')}</div>
          <p class="note">Private: no account and no tracking. Everything stays on this phone.</p>`;
        wireHead(); sc.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => show(b.dataset.p));
        sc.querySelectorAll('#ui button').forEach((b) => b.onclick = () => {
          const v = b.dataset.v; if (v === st.ui) return;
          st.ui = v; if (v === 'ar' && st.lang === 'en') st.lang = 'ar'; else if (v === 'en' && st.lang === 'ar') st.lang = 'en';
          save(); I18N.set(v); if (needAr()) loadRootsAr(); show('home');
        });
      },
      listen() {
        sc.innerHTML = head('Listening', true) + `<div class="set-group pad">
          <div class="set"><div><div class="k">Reciter</div><div class="d">For surahs, ayahs and memorisation</div></div><select id="rec">${RECITERS.map(([id]) => `<option value="${id}" ${id === st.reciter ? 'selected' : ''}>${esc(reciterName(id))}</option>`).join('')}</select></div>
          ${tg('continueNext', 'Keep going into the next surah', 'When a surah ends, start the next one')}
          ${tg('follow', 'Follow along', 'Scroll to the ayah being recited')}
          ${tg('autoWord', 'Speak each word', 'Plays the word when you open it')}</div>`;
        wireHead(); toggles();
        $('#rec').onchange = (e) => { st.reciter = +e.target.value; save(); if (P.mode) stop(); P.loadedKey = null; };
      },
      read() {
        sc.innerHTML = head('Reading', true) + `<div class="set-group pad">
          <div class="set stack"><div><div class="k">Meaning language</div><div class="d">Translation, word meanings and roots</div></div><div class="seg" id="lg">${[['en', 'English'], ['ar', 'العربية'], ['both', 'Both']].map(([v, l]) => `<button data-v="${v}" class="${(st.lang || 'en') === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
          <div class="set stack"><div><div class="k">Arabic size</div></div><div class="seg" id="sz">${[[0.85, 'Small'], [1, 'Medium'], [1.2, 'Large'], [1.4, 'Largest']].map(([v, l]) => `<button data-v="${v}" class="${+st.arsize === v ? 'on' : ''}">${l}</button>`).join('')}</div></div></div>
          <div class="set-group pad">
          ${tg('tajweed', 'Tajweed colours', 'Colour the rules of recitation in the text')}
          <button class="set-row plain" id="tjg2"><span class="st">Tajweed colour guide</span>${I.next}</button></div>
          <div class="set-group pad">${tg('translit', 'Transliteration', 'Show how each word is pronounced')}</div>`;
        wireHead(); toggles(); seg('lg', 'lang'); seg('sz', 'arsize', true);
        $('#tjg2').onclick = openTajweedGuide;
      },
      hifz() {
        const rep = st.hifzRepeat == null ? 5 : st.hifzRepeat;
        sc.innerHTML = head('Memorisation', true) + `<div class="set-group pad">
          <div class="set stack"><div><div class="k">Repeat each ayah</div><div class="d">You can change this on the memorise screen too</div></div><div class="seg" id="hr">${[[3, '3'], [5, '5'], [10, '10'], [20, '20'], [0, 'No end']].map(([v, l]) => `<button data-v="${v}" class="${rep === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
          <div class="set stack"><div><div class="k">Pause between repeats</div></div><div class="seg" id="hg">${[[0, 'None'], [1, '1 s'], [2, '2 s'], [4, '4 s']].map(([v, l]) => `<button data-v="${v}" class="${(st.hifzGap == null ? 1 : st.hifzGap) === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
          ${tg('hifzTr', 'Show the translation', 'Under the ayah while memorising')}</div>`;
        wireHead(); toggles(); seg('hr', 'hifzRepeat', true); seg('hg', 'hifzGap', true);
      },
      offline() {
        sc.innerHTML = head('Offline', true) + `<div class="set-group pad">
          <div class="set"><div><div class="k">Quran text and meanings</div><div class="d" id="txt"></div></div><span class="ok-badge" id="txtb"></span></div></div>
          <div class="set-group pad"><div class="set" style="display:block;border:0"><div class="k">Recitation saved on this phone</div><div class="d" id="aud"></div>
            <div class="row-btns"><button class="pill" id="dlall">${I.down}<span>Save all 114 surahs</span></button><button class="pill" id="clr">${I.trash}<span>Remove all</span></button></div>
            <div class="bar-prog" id="allp" hidden><i></i></div></div></div>
          <p class="note">You can also save one surah at a time from its page. Saved recitations play with no internet, and word sounds come from them too.</p>`;
        wireHead();
        $('#dlall').onclick = () => {
          const r = st.reciter, left = INDEX.filter((c) => !isSaved(r, c.n)), bytes = left.reduce((t, c) => t + ((SIZES[r] || [])[c.n - 1] || 0), 0);
          if (DL.cur || DL.queue.length) { cancelDownloads(); return; }
          if (!left.length) return toast('All surahs are already saved');
          if (confirm(isAr() ? `حفظ ${pl(left.length, 'surah')} بصوت ${reciterName(r)}؟ الحجم نحو ${mb(bytes)}. أبقِ التطبيق مفتوحًا واستخدم شبكة Wi-Fi.` : `Save ${left.length} surahs by ${reciterName(r)}? About ${mb(bytes)}. Keep the app open and use Wi-Fi.`)) left.forEach((c) => queueDownload(r, c.n));
        };
        $('#clr').onclick = async () => {
          if (!Object.keys(S.dl).length) return toast('Nothing saved yet');
          if (!confirm('Remove all saved recitations from this phone?')) return;
          cancelDownloads(); try { await caches.delete(AUDIO_CACHE); } catch (e) {} S.dl = {}; save(); P.loadedKey = null; emitDL(); toast('Removed');
        };
        paint = () => {
          if (!$('#aud')) return;
          const r = st.reciter, mine = Object.keys(S.dl).filter((k) => +k.split(':')[0] === r), all = Object.values(S.dl).reduce((t, b) => t + b, 0);
          const busy = DL.cur || DL.queue.length;
          const togo = DL.queue.length + (DL.cur ? 1 : 0);
          $('#aud').textContent = isAr() ? `${mine.length} من 114 سورة بصوت ${reciterName(r)}` + (all ? `، ${mb(all)} إجمالًا` : '') + (busy ? `. جارٍ الحفظ، بقي ${pl(togo, 'surah')}` : '')
            : `${mine.length} of 114 surahs by ${reciterName(r)}` + (all ? `, ${mb(all)} in total` : '') + (busy ? `. Saving, ${togo} to go` : '');
          $('#dlall').innerHTML = busy ? `${I.close}<span>Stop saving</span>` : `${I.down}<span>${mine.length ? 'Save the rest' : 'Save all 114 surahs'}</span>`;
          const bar = $('#allp'); bar.hidden = !busy;
          if (busy) { const cur = DL.cur ? (DL.progress[dlKey(DL.cur.r, DL.cur.s)] || 0) : 0; $('#allp i').style.width = ((mine.length + cur) / 114 * 100) + '%'; }
          $('#txt').textContent = S.textSaved && S.arSaved ? 'All 114 surahs, in English and Arabic, work offline' : 'Saving in the background';
          $('#txtb').innerHTML = S.textSaved && S.arSaved ? I.check : '';
        };
        DL.listeners.add(paint); paint();
      },
      progress() {
        const D = S.dhikr || {}, mem = Object.keys(S.hifz || {}).length, K = S.khatm;
        sc.innerHTML = head('Your progress', true) + `<div class="set-group pad stats-list">
          <div class="set"><span class="k">Words explored</span><span class="v">${S.words.toLocaleString()}</span></div>
          <div class="set"><span class="k">Day streak</span><span class="v">${streak()}</span></div>
          <div class="set"><span class="k">Ayahs memorised</span><span class="v">${mem.toLocaleString()}</span></div>
          <div class="set"><span class="k">Dhikr said</span><span class="v">${(D.total || 0).toLocaleString()}</span></div>
          <div class="set"><span class="k">Khatm plan</span><span class="v">${K ? `${khatmDone(K)} of 604 pages` : 'No plan'}</span></div></div>
          <div class="set-group pad">
            <button class="set-row plain danger" id="r1"><span class="st">Reset reading progress</span></button>
            <button class="set-row plain danger" id="r2"><span class="st">Clear memorised ayahs</span></button>
            <button class="set-row plain danger" id="r3"><span class="st">Reset dhikr counts</span></button></div>
          <p class="note">Bookmarks and saved recitations are kept.</p>`;
        wireHead();
        $('#r1').onclick = () => { if (confirm('Reset your streak, words explored and last position?')) { S.days = {}; S.seen = {}; S.words = 0; S.last = null; save(); toast('Reading progress reset'); show('progress', true); } };
        $('#r2').onclick = () => { if (confirm('Clear every ayah marked as memorised?')) { S.hifz = {}; save(); toast('Memorised ayahs cleared'); show('progress', true); } };
        $('#r3').onclick = () => { if (confirm('Reset all dhikr counts?')) { S.dhikr = null; S.adhkar = null; save(); toast('Dhikr counts reset'); show('progress', true); } };
      },
      about() {
        sc.innerHTML = head('About Kalima', true) + `<div class="about">${MARK}<p>A private, word-by-word Quran companion. No account, no tracking: everything stays on this phone.</p></div>
          <div class="set-group pad credits">
            <div class="set"><span class="k">Quran text, word meanings, Tafsir al-Muyassar, tajweed</span><span class="v">Quran.com</span></div>
            <div class="set"><span class="k">Arabic word meanings</span><span class="v">al-Siraj and Kalimat al-Quran via <a href="https://quranpedia.net">Quranpedia</a></span></div>
            <div class="set"><span class="k">Roots</span><span class="v">Quranic Arabic Corpus</span></div>
            <div class="set"><span class="k">Recitations</span><span class="v">QuranicAudio</span></div>
            <div class="set"><span class="k">Morning and evening adhkar</span><span class="v">Seen Arabic adhkar database (Hisn al-Muslim)</span></div>
            <div class="set"><span class="k">Prayer times</span><span class="v">adhan, calculated on the phone</span></div></div>
          <p class="note">Root meanings in English and Arabic are short AI-written study notes.</p>`;
        wireHead();
      }
    };
    function show(page, back) {
      if (paint) { DL.listeners.delete(paint); paint = null; }
      PAGES[page]();
      sc.classList.remove('in-r', 'in-l'); void sc.offsetWidth; const cls = back ? 'in-l' : (page === 'home' ? '' : 'in-r'); if (cls) sc.classList.add(cls);
    }
    show(typeof startAt === 'string' && PAGES[startAt] ? startAt : 'home');
  }

  /* ---------------- keep all text offline automatically ---------------- */
  async function saveAllText() {
    if ((S.textSaved && S.arSaved && S.riSaved && S.learnSaved && (!S.settings.tajweed || S.tjSaved)) || !navigator.onLine) return;
    persist();
    const urls = [];
    if (!S.textSaved) for (let k = 1; k <= 114; k++) urls.push(`data/s/${k}.json`);
    if (!S.arSaved) { urls.push('data/roots_ar.json'); for (let k = 1; k <= 114; k++) urls.push(`data/ar/${k}.json`); }
    if (!S.learnSaved) ['data/search_en.json', 'data/search_ar.json', 'data/vocab.json', 'data/themes.json', 'data/names.json'].forEach((u) => urls.push(u));
    if (!S.riSaved) [1571,1576,1578,1579,1580,1581,1582,1583,1584,1585,1586,1587,1588,1589,1590,1591,1592,1593,1594,1601,1602,1603,1604,1605,1606,1607,1608,1610].forEach((k) => urls.push(`data/ri/${k}.json`));
    const wantTj = S.settings.tajweed && !S.tjSaved; if (wantTj) for (let k = 1; k <= 114; k++) urls.push(`data/tj/${k}.json`);
    let fail = 0, i = 0;
    const worker = async () => { while (i < urls.length) { const u = urls[i++]; try { const r = await fetch(u); if (!r.ok) fail++; } catch (e) { fail++; } } };
    await Promise.all([worker(), worker(), worker(), worker()]);
    if (!fail) { S.textSaved = true; S.arSaved = true; S.riSaved = true; S.learnSaved = true; if (wantTj) S.tjSaved = true; save(); emitDL(); }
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

  /* ---------------- what the feature modules use ---------------- */
  window.Kalima = {
    get S() { return S; }, save, go, route, $, app, sheetRoot, I, MARK, esc, isAr, tr, pl, LANG, needAr, sn, meta, surah, arData, tjData, getJSON,
    get INDEX() { return INDEX; }, loadRoots, get ROOTS() { return ROOTS; }, loadRootsAr, get ROOTS_AR() { return ROOTS_AR; },
    P, player, playAyah, playSurah, playRange, playQueue, queueNext, stop, pause, resume, playing, playWord, setSleep, sleepLeft, get sleepMode() { return sleepMode; },
    toast, confirm, LOC, COMMA, today, dayKey, streak, prName, fmtTime, fmtIn, cityTZ, prayerState, navHTML, wireNav, ayahMark, mast, cleanGloss, glossHTML, rootLetters,
    icsURL, calButtons, calHelp, isAndroid, isIOS, buzz, adhkarNow, pageMap, portion, dayIndex, khatmDone, openSettings, ayahMenu, wordAr,
    setCleanup(f) { cleanup = f; }, route2(key, mod) { MODS[key] = mod; }, homeCard(f, wire) { HOME_CARDS.push(f); if (wire) HOME_WIRE.push(wire); }, prayerCard(f) { PRAYER_CARDS.push(f); }, emitP
  };

  /* ---------------- boot ---------------- */
  (async function boot() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    try { INDEX = await getJSON('data/index.json'); }
    catch (e) { app.innerHTML = '<section class="view"><div class="empty">Couldn\'t load. Check your connection and reopen.</div></section>'; return; }
    getJSON('data/t/sizes.json').then((x) => { SIZES = x; emitDL(); }).catch(() => {});
    route();
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
    idle(() => { loadRoots().catch(() => {}); if (needAr()) loadRootsAr(); });
    setTimeout(() => { saveAllText(); verifyDownloads(); }, 2500);
  })();

  // for testing
  window.__kalima = { P, S, DL, player };
})();
