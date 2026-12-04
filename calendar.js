/* Kalima — Islamic calendar, Friday (Al-Kahf and salawat) and Ramadan mode. Dates: Umm al-Qura. */
(function () {
  'use strict';
  const K = window.Kalima, $ = K.$, I = K.I, esc = K.esc;
  const A = () => K.isAr();
  const L2 = (en, ar) => (A() ? ar : en);
  const NUM = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' });
  function hij(d) {
    const p = NUM.formatToParts(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12));
    const g = (t) => +((p.find((x) => x.type === t) || {}).value || 0);
    return { d: g('day'), m: g('month'), y: g('year') || g('relatedYear') };
  }
  const monthName = (d) => new Intl.DateTimeFormat((A() ? 'ar' : 'en') + '-u-ca-islamic-umalqura' + (A() ? '-nu-latn' : ''), { month: 'long', year: 'numeric' }).format(d).replace(/ AH$/, '').replace(/ هـ$/, '');
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const EVENTS = [[1, 1, 'Islamic New Year', 'رأس السنة الهجرية'], [1, 10, 'Day of Ashura', 'يوم عاشوراء'], [9, 1, 'Ramadan begins', 'بداية رمضان'], [9, 27, 'The 27th night of Ramadan', 'ليلة السابع والعشرين'],
    [10, 1, 'Eid al-Fitr', 'عيد الفطر'], [12, 9, 'Day of Arafah', 'يوم عرفة'], [12, 10, 'Eid al-Adha', 'عيد الأضحى']];
  function upcoming(n = 7) {
    const out = [], t = day0(new Date());
    for (let i = 0; i < 400 && out.length < n; i++) { const d = addD(t, i), h = hij(d); const e = EVENTS.find((x) => x[0] === h.m && x[1] === h.d); if (e) out.push({ d, days: i, en: e[2], ar: e[3] }); }
    return out;
  }
  const inDays = (n) => n === 0 ? L2('Today', 'اليوم') : n === 1 ? L2('Tomorrow', 'غدًا') : A() ? `بعد ${K.pl(n, 'day')}` : `in ${n} days`;
  const gdate = (d, long) => d.toLocaleDateString(K.LOC(), { weekday: long ? 'long' : 'short', day: 'numeric', month: 'long' });
  const gspan = (a, b) => { const m = (d, y) => d.toLocaleDateString(K.LOC(), y ? { month: 'long', year: 'numeric' } : { month: 'long' }); return a.getMonth() === b.getMonth() ? m(a, true) : a.getFullYear() === b.getFullYear() ? `${m(a)}–${m(b, true)}` : `${m(a, true)}–${m(b, true)}`; };
  const isRamadan = () => hij(new Date()).m === 9 || !!K.S.settings.ramadanPreview;
  const isFriday = () => new Date().getDay() === 5;

  /* ---------- reminder buttons for the static calendars ---------- */
  function subButtons(file, label) {
    const sub = K.icsURL(file);
    if (K.isAndroid) return `<a class="pill primary sm" href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent('webcal://' + sub)}" target="_blank" rel="noopener">${I.bell}<span>${L2('Google Calendar', 'تقويم Google')}</span></a><a class="pill sm" href="ics/${file}" download>${I.down}<span>${L2('File', 'ملف')}</span></a>`;
    return `<a class="pill primary sm" href="webcal://${sub}">${I.bell}<span>${label}</span></a>`;
  }

  /* ================= calendar screen ================= */
  function renderCal(offset) {
    offset = offset || 0;
    const today = day0(new Date()), h0 = hij(today);
    // first day of the shown Hijri month
    let first = addD(today, -(h0.d - 1));
    for (let k = 0; k < Math.abs(offset); k++) first = offset > 0 ? addD(first, 30 - (hij(addD(first, 30)).d - 1)) : addD(first, -(hij(addD(first, -1)).d) );
    const hm = hij(first), cells = [];
    for (let i = 0; i < 31; i++) { const d = addD(first, i), h = hij(d); if (h.m !== hm.m) break; cells.push({ d, h }); }
    const lead = first.getDay();
    const wd = [...Array(7)].map((_, i) => new Date(2026, 10, 1 + i).toLocaleDateString(K.LOC(), { weekday: 'narrow' })); // Nov 1 2026 is a Sunday
    const ev = (h) => EVENTS.find((x) => x[0] === h.m && x[1] === h.d);
    const S = K.S;
    K.app.innerHTML = `<section class="view cal-view">
      <div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">${L2('Islamic calendar', 'التقويم الهجري')}</div></div><span style="width:40px"></span></div>
      <div class="cal-head"><button class="round sm" id="cprev" aria-label="${L2('Previous month', 'الشهر السابق')}">${I.back}</button><div class="cal-m"><div class="k">${esc(monthName(first))}</div><div class="d">${esc(gspan(first, cells[cells.length - 1].d))}</div></div><button class="round sm" id="cnext" aria-label="${L2('Next month', 'الشهر التالي')}">${I.next}</button></div>
      <div class="cal-grid">${wd.map((w) => `<span class="cw">${esc(w)}</span>`).join('')}${'<span></span>'.repeat(lead)}${cells.map(({ d, h }) => {
        const e = ev(h), white = h.d >= 13 && h.d <= 15 && h.m !== 9, sun = d.getDay() === 1 || d.getDay() === 4, isT = +d === +today;
        return `<span class="cd ${isT ? 'today' : ''} ${h.m === 9 ? 'ram' : ''} ${e ? 'ev' : ''}" title="${e ? esc(A() ? e[3] : e[2]) : ''}"><b>${h.d}</b><i>${d.getDate()}</i>${white ? '<u class="dot w"></u>' : sun ? '<u class="dot m"></u>' : ''}</span>`; }).join('')}</div>
      <div class="cal-key"><span><u class="dot w"></u>${L2('White Days, 13th to 15th', 'الأيام البيض')}</span><span><u class="dot m"></u>${L2('Mondays and Thursdays', 'الاثنين والخميس')}</span></div>
      <div class="group-t">${L2('Coming up', 'القادم')}</div>
      <div class="events">${upcoming().map((e) => `<div class="evr"><span class="mid"><span class="k">${esc(A() ? e.ar : e.en)}</span><span class="d">${esc(gdate(e.d, true))}</span></span><span class="ein">${esc(inDays(e.days))}</span></div>`).join('')}</div>
      <div class="group-t">${L2('Reminders in your calendar', 'تذكيرات في التقويم')}</div>
      <div class="rem"><div class="k">${L2('Fasting days', 'أيام الصيام')}</div><div class="d">${L2('White Days, Ashura, Arafah, and the start of Ramadan, the evening before', 'الأيام البيض وعاشوراء وعرفة وبداية رمضان، في الليلة السابقة')}</div><div class="row-btns">${subButtons('fasting.ics', L2('Add', 'إضافة'))}</div></div>
      <div class="rem"><div class="k">${L2('Monday and Thursday fasts', 'صيام الاثنين والخميس')}</div><div class="d">${L2('Every Sunday and Wednesday evening', 'مساء كل أحد وأربعاء')}</div><div class="row-btns">${subButtons('mon-thu.ics', L2('Add', 'إضافة'))}</div></div>
      <div class="rem"><div class="k">${L2('Friday: Surah Al-Kahf', 'الجمعة: سورة الكهف')}</div><div class="d">${L2('Every Friday at 9 in the morning', 'كل جمعة الساعة 9 صباحًا')}</div><div class="row-btns">${subButtons('friday.ics', L2('Add', 'إضافة'))}</div></div>
      <div class="set-group pad"><div class="set"><div><div class="k">${L2('Ramadan mode', 'وضع رمضان')}</div><div class="d">${L2('Turns on by itself in Ramadan. Switch it on to try it now.', 'يعمل تلقائيًا في رمضان. فعّله لتجربته الآن.')}</div></div><button class="toggle ${S.settings.ramadanPreview ? 'on' : ''}" id="rprev" aria-label="Ramadan mode"></button></div></div>
      <p class="note">${L2('Dates follow the Umm al-Qura calendar. The UAE and other countries confirm months by moon sighting, so a date can move by a day.', 'التواريخ وفق تقويم أم القرى. تعتمد الإمارات ودول أخرى رؤية الهلال، فقد يختلف التاريخ يومًا.')}</p>
    </section>`;
    $('#back').onclick = () => K.go('#/p');
    $('#cprev').onclick = () => { history.replaceState(null, '', '#/p/cal/' + (offset - 1)); K.route(); };
    $('#cnext').onclick = () => { history.replaceState(null, '', '#/p/cal/' + (offset + 1)); K.route(); };
    $('#rprev').onclick = (e) => { S.settings.ramadanPreview = !S.settings.ramadanPreview; e.currentTarget.classList.toggle('on', S.settings.ramadanPreview); K.save(); };
  }

  /* ================= Ramadan ================= */
  function nextFastMark(PR) {
    const now = new Date(), t = Prayer.times(PR.loc, now, PR).times;
    if (now < t.fajr) return { kind: 'suhoor', at: t.fajr };
    if (now < t.maghrib) return { kind: 'iftar', at: t.maghrib };
    return { kind: 'suhoor', at: Prayer.times(PR.loc, addD(now, 1), PR).times.fajr };
  }
  function ramState() { const S = K.S, y = hij(new Date()).y; if (!S.ramadan || S.ramadan.y !== y) S.ramadan = { y, fast: {}, tar: {} }; return S.ramadan; }
  function renderRamadan() {
    const PR = K.prayerState(), S = K.S, h = hij(new Date()), dayN = h.m === 9 ? h.d : 0, R = ramState();
    if (!PR.loc) { K.app.innerHTML = `<section class="view"><div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">${L2('Ramadan', 'رمضان')}</div></div><span style="width:40px"></span></div><div class="empty">${L2('Set your location in the Prayer tab first, for suhoor and iftar times.', 'حدّد موقعك في تبويب الصلاة أولًا لمواقيت السحور والإفطار.')}<br><br><button class="pill primary" id="gop">${L2('Set location', 'حدّد الموقع')}</button></div></section>`; $('#back').onclick = () => K.go('#/p'); $('#gop').onclick = () => K.go('#/p'); return; }
    const tz = K.cityTZ(PR.loc), t = Prayer.times(PR.loc, new Date(), PR).times;
    const grid = (key, label) => `<div class="group-t">${label}</div><div class="r-grid" data-k="${key}">${[...Array(30)].map((_, i) => `<button class="rg ${R[key][i + 1] ? 'on' : ''} ${i + 1 === dayN ? 'today' : ''}" data-d="${i + 1}">${i + 1}</button>`).join('')}</div>`;
    K.app.innerHTML = `<section class="view ramadan-view">
      <div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">${L2('Ramadan', 'رمضان')}</div></div><span style="width:40px"></span></div>
      <div class="ram-hero"><div class="crescent"></div><div class="label">${dayN ? L2(`Day ${dayN} of Ramadan`, `اليوم ${dayN} من رمضان`) : L2('Ramadan mode (preview)', 'وضع رمضان (تجربة)')}</div><div class="ram-k" id="rk"></div><div class="ram-c" id="rc"></div></div>
      <div class="pr-list ram-times"><div class="pr-row"><span class="pn">${L2('Suhoor ends', 'نهاية السحور')}</span><span class="pt">${K.fmtTime(t.fajr, tz)}</span></div><div class="pr-row"><span class="pn">${L2('Iftar', 'الإفطار')}</span><span class="pt">${K.fmtTime(t.maghrib, tz)}</span></div><div class="pr-row"><span class="pn">${L2('Isha and taraweeh', 'العشاء والتراويح')}</span><span class="pt">${K.fmtTime(t.isha, tz)}</span></div></div>
      ${grid('fast', L2('Fasts', 'الصيام'))}${grid('tar', L2('Taraweeh nights', 'ليالي التراويح'))}
      <div class="head-actions" style="justify-content:flex-start;margin-top:18px"><button class="pill" id="rkh">${I.book}<span>${L2('A khatm this Ramadan', 'ختمة في رمضان')}</span></button><button class="pill" id="rad">${I.moon}<span>${L2('Evening adhkar', 'أذكار المساء')}</span></button></div>
    </section>`;
    $('#back').onclick = () => K.go('#/p');
    $('#rad').onclick = () => K.go('#/d/evening');
    $('#rkh').onclick = () => { const left = Math.max(3, 30 - Math.max(0, dayN - 1)); if (S.khatm && !K.confirm('Replace your current khatm plan?')) return; S.khatm = { start: K.today(), days: left, done: [] }; K.save(); K.go('#/k'); };
    K.app.querySelectorAll('.r-grid').forEach((g) => g.querySelectorAll('.rg').forEach((b) => b.onclick = () => { const k = g.dataset.k, d = +b.dataset.d; if (R[k][d]) delete R[k][d]; else R[k][d] = 1; b.classList.toggle('on', !!R[k][d]); K.buzz(10); K.save(); }));
    const tick = () => { if (!$('#rk')) return; const m = nextFastMark(PR); $('#rk').textContent = m.kind === 'iftar' ? L2('Iftar in', 'الإفطار بعد') : L2('Suhoor ends in', 'ينتهي السحور بعد'); const ms = m.at - Date.now(), hh = Math.floor(ms / 3600000), mm = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60; $('#rc').textContent = `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`; };
    tick(); const iv = setInterval(tick, 1000); K.setCleanup(() => clearInterval(iv));
  }

  /* ================= cards on the home and prayer screens ================= */
  K.homeCard(() => {
    if (isRamadan()) {
      const PR = K.prayerState(); let line = L2('Suhoor, iftar and trackers', 'السحور والإفطار والمتابعة');
      if (PR.loc) { try { const m = nextFastMark(PR); line = `${m.kind === 'iftar' ? L2('Iftar', 'الإفطار') : L2('Suhoor ends', 'نهاية السحور')} ${K.fmtTime(m.at, K.cityTZ(PR.loc))}, ${A() ? 'بعد ' : 'in '}${K.fmtIn(m.at - new Date())}`; } catch (e) {} }
      const h = hij(new Date());
      return `<button class="ctx-card ram" data-go="#/p/ramadan"><span class="ctx-ic">${I.moon}</span><span class="mid"><span class="label">${h.m === 9 ? L2(`Ramadan, day ${h.d}`, `رمضان، اليوم ${h.d}`) : L2('Ramadan mode', 'وضع رمضان')}</span><span class="k">${esc(line)}</span></span>${I.next}</button>`;
    }
    if (isFriday()) {
      const done = K.S.kahf === K.today();
      return `<div class="ctx-card fri"><span class="ctx-ic">${I.mihrab}</span><span class="mid"><span class="label">${L2('Jumu\'ah Mubarak', 'جمعة مباركة')}</span><span class="k">${done ? L2('Al-Kahf read today', 'قرأت الكهف اليوم') : L2('Read Surah Al-Kahf today', 'اقرأ سورة الكهف اليوم')}${done ? ` ${I.check}` : ''}</span>
        <span class="ctx-acts"><button class="chip" data-go="#/s/18">${L2('Read', 'اقرأ')}</button><button class="chip" id="fri-listen">${L2('Listen', 'استمع')}</button><button class="chip" data-go="#/d/salawat">${L2('Salawat', 'الصلاة على النبي ﷺ')}</button></span></span></div>`;
    }
    return '';
  }, () => { const b = $('#fri-listen'); if (b) b.onclick = (e) => { e.stopPropagation(); K.playQueue([[18]], 'friday'); }; });
  K.prayerCard(() => {
    const ev = upcoming(1)[0], h = hij(new Date());
    const cal = `<button class="pr-card pr-extra" data-go="#/p/cal"><span class="ic">${I.cal}</span><span class="mid"><span class="k">${L2('Islamic calendar', 'التقويم الهجري')}</span><span class="d">${ev ? esc(`${A() ? ev.ar : ev.en}, ${inDays(ev.days)}`) : ''}</span></span>${I.next}</button>`;
    const ram = isRamadan() ? `<button class="pr-card pr-extra ram" data-go="#/p/ramadan"><span class="ic">${I.moon}</span><span class="mid"><span class="k">${h.m === 9 ? L2(`Ramadan, day ${h.d}`, `رمضان، اليوم ${h.d}`) : L2('Ramadan mode', 'وضع رمضان')}</span><span class="d">${L2('Suhoor, iftar, fasts and taraweeh', 'السحور والإفطار والصيام والتراويح')}</span></span>${I.next}</button>` : '';
    return ram + cal;
  });

  K.route2('p/cal', { depth: () => 1, render: (p) => renderCal(+p[2] || 0) });
  K.route2('p/ramadan', { depth: () => 1, render: renderRamadan });
  K.hij = hij;
})();
