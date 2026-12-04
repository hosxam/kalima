/* Kalima — search every ayah by meaning (English) or by its Arabic words, offline once saved. */
(function () {
  'use strict';
  const K = window.Kalima, $ = K.$, I = K.I, esc = K.esc;
  const A = () => K.isAr();
  const L2 = (en, ar) => (A() ? ar : en);
  let EN = null, AR = null;
  const loadEN = () => EN || (EN = K.getJSON('data/search_en.json').catch((e) => { EN = null; throw e; }));
  const loadAR = () => AR || (AR = K.getJSON('data/search_ar.json').catch((e) => { AR = null; throw e; }));
  const fold = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); // Allāh -> allah
  const normAr = (t) => t.replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  const isArabic = (q) => /[؀-ۿ]/.test(q);
  const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  async function run(q) {
    if (isArabic(q)) {
      const idx = await loadAR(), terms = normAr(q).split(/\s+/).filter(Boolean);
      const out = []; let i = 0;
      for (let s = 1; s <= 114; s++) for (let a = 1; a <= K.meta(s).c; a++, i++) { const t = idx[i]; if (terms.every((w) => t.includes(w))) out.push([s, a]); }
      return { refs: out, terms, ar: true };
    }
    // light stemming so that patience finds patient, prayers finds prayer, forgiveness finds forgive
    const stem = (w) => { const x = w.replace(/(ness|ments?|ings?|ence|ance|fully|ful|ly|ed|es|s)$/, ''); return x.length >= 4 ? x : w; };
    const idx = await loadEN(), terms = fold(q).split(/\s+/).filter((w) => w.length > 1 || /\d/.test(w)).map(stem);
    const res = terms.map((w) => new RegExp('\\b' + reEsc(w), 'i'));
    const out = idx.filter(([, , t]) => { const f = fold(t); return res.every((r) => r.test(f)); }).map(([s, a]) => [s, a]);
    return { refs: out, terms, ar: false };
  }

  async function render(qRaw) {
    const q = decodeURIComponent(qRaw || '').trim();
    K.app.innerHTML = `<section class="view search-view">
      <div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><label class="search inbar">${I.search}<input id="sq" type="search" value="${esc(q)}" placeholder="${L2('A meaning, a word, or Arabic', 'معنى أو كلمة أو نص عربي')}" autocomplete="off" enterkeyhint="search"></label></div>
      <div id="sr"></div></section>`;
    $('#back').onclick = () => (history.length > 1 ? history.back() : K.go('#/'));
    const inp = $('#sq');
    inp.onkeydown = (e) => { if (e.key === 'Enter') { inp.blur(); history.replaceState(null, '', '#/f/' + encodeURIComponent(inp.value.trim())); K.route(); } };
    if (!q) { $('#sr').innerHTML = `<div class="empty">${L2('Search the meanings of every ayah, like <b>patience</b> or <b>mercy</b>, or type Arabic, like <b>صبر</b>.', 'ابحث في معاني كل الآيات، مثل <b>الصبر</b>، أو اكتب نصًا عربيًا مثل <b>صبر</b>.')}</div>`; setTimeout(() => inp.focus(), 300); return; }
    $('#sr').innerHTML = `<p class="lead">${L2('Searching…', 'جارٍ البحث…')}</p>`;
    let R;
    try { R = await run(q); } catch (e) { $('#sr').innerHTML = `<div class="empty">${L2('Search needs internet the first time, then works offline.', 'يحتاج البحث إلى الإنترنت أول مرة، ثم يعمل دون اتصال.')}</div>`; return; }
    await K.loadRoots().catch(() => {});
    // an Arabic query that is a root: offer the root explorer
    const rootKey = R.ar ? normAr(q).replace(/\s+/g, '') : '';
    const rootHit = rootKey.length >= 2 && rootKey.length <= 4 && K.ROOTS ? Object.keys(K.ROOTS).find((r) => normAr(r) === rootKey) : null;
    const MAX = 150, refs = R.refs.slice(0, MAX);
    $('#sr').innerHTML = `${rootHit ? `<button class="root-hit" data-root="${esc(rootHit)}">${L2('Root', 'الجذر')} <b class="ar">${esc(K.rootLetters(rootHit))}</b><span>${L2('See every word from this root', 'كل الكلمات من هذا الجذر')}</span>${I.next}</button>` : ''}
      <p class="lead">${R.refs.length ? (A() ? `${K.pl(R.refs.length, 'ayah')}${R.refs.length > MAX ? `، أول ${MAX} معروضة` : ''}` : `${R.refs.length.toLocaleString()} ${R.refs.length === 1 ? 'ayah' : 'ayahs'}${R.refs.length > MAX ? `, showing the first ${MAX}` : ''}`) : L2('No ayah matches that. Try a simpler word.', 'لا توجد آية مطابقة. جرّب كلمة أبسط.')}</p><div id="sl"></div>`;
    const rh = K.app.querySelector('.root-hit'); if (rh) rh.onclick = () => K.go('#/r/' + encodeURIComponent(rh.dataset.root));
    if (!refs.length) return;
    const terms = R.terms;
    const markEn = (t) => { let h = esc(t); terms.forEach((w) => { h = h.replace(new RegExp('(\\b' + reEsc(w).replace(/a/g, '[aā]').replace(/i/g, '[iī]').replace(/u/g, '[uū]').replace(/h/g, '[hḥ]') + '\\w*)', 'gi'), '<mark>$1</mark>'); }); return h; };
    const markAr = (v) => v.w.map((w) => { const n = normAr(w[0]); return terms.some((x) => n.includes(x)) ? `<mark>${esc(w[0])}</mark>` : esc(w[0]); }).join(' ');
    K.setCleanup(K.ayahList($('#sl'), refs, R.ar ? { markAr } : { mark: markEn }));
  }

  K.route2('f', { depth: () => 2, render: (p) => render(p.slice(1).join('/')) });
})();
