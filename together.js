/* Kalima — a shared khatm. No account and no server: the khatm's progress travels inside the link.
   Opening someone's link merges their progress with yours; sending an update shares yours. */
(function () {
  'use strict';
  const K = window.Kalima, $ = K.$, I = K.I, esc = K.esc;
  const A = () => K.isAr();
  const L2 = (en, ar) => (A() ? ar : en);
  const COLORS = ['#D8B36A', '#5DB2AC', '#E58FA0', '#9C8CF0', '#7FBF6A', '#E8935A', '#6FA8E8', '#C9C2B2'];
  const rid = () => Math.random().toString(36).slice(2, 8);
  const b64 = { enc: (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), dec: (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))) };
  function store() { const S = K.S; S.together = S.together || { groups: {}, active: null, myName: '' }; return S.together; }
  function link(g) { return `${location.origin}${location.pathname}#/k/t/${b64.enc({ g: g.id, n: g.name, m: g.members, j: g.juz })}`; }
  function merge(local, inc) {
    const g = local || { id: inc.g, name: inc.n, members: {}, juz: {}, me: null };
    Object.assign(g.members, inc.m || {});
    for (const [n, e] of Object.entries(inc.j || {})) { const mine = g.juz[n]; if (!mine || (e[2] || 0) > (mine[2] || 0)) g.juz[n] = e; }
    if (inc.n && !local) g.name = inc.n;
    return g;
  }
  const initials = (n) => (n || '?').trim().split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase();

  function askName(title, cb, fields) {
    const T = store();
    K.sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet"><div class="grab"></div><div class="sheet-head"><h3>${title}</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
      ${fields.includes('group') ? `<label class="fld"><span>${L2('Name of the khatm', 'اسم الختمة')}</span><input id="tg" maxlength="40" placeholder="${L2('Family khatm', 'ختمة العائلة')}"></label>` : ''}
      <label class="fld"><span>${L2('Your name', 'اسمك')}</span><input id="tn" maxlength="24" value="${esc(T.myName || '')}" placeholder="${L2('How others will see you', 'كما سيراك الآخرون')}"></label>
      <div class="head-actions" style="justify-content:flex-start"><button class="pill primary" id="tok">${L2('Continue', 'متابعة')}</button></div></div>`;
    const close = () => { K.sheetRoot.innerHTML = ''; };
    $('#sbg').onclick = close; $('#sx').onclick = close;
    $('#tok').onclick = () => { const n = $('#tn').value.trim(); if (!n) { $('#tn').focus(); return; } const gname = $('#tg') ? $('#tg').value.trim() : ''; T.myName = n; K.save(); close(); cb(n, gname); };
    setTimeout(() => ($('#tg') || $('#tn')).focus(), 350);
  }

  async function render(p) {
    const T = store();
    // opened from a link: merge, then join if new here
    if (p[2]) {
      let inc = null; try { inc = b64.dec(p[2]); } catch (e) {}
      history.replaceState(null, '', '#/k/t');
      if (inc && inc.g) {
        const had = T.groups[inc.g]; T.groups[inc.g] = merge(had, inc); T.active = inc.g; K.save();
        const g = T.groups[inc.g];
        if (!g.me) { return askName(L2(`Join “${esc(g.name)}”`, `انضم إلى «${esc(g.name)}»`), (n) => { const id = rid(); g.me = id; g.members[id] = n; K.save(); K.route(); }, []); }
        K.toast(L2('Progress updated', 'حُدّث التقدم'));
      } else K.toast(L2('That link is not a Kalima khatm', 'هذا الرابط ليس ختمة من كلمة'));
    }
    const g = T.active && T.groups[T.active];
    const head = `<div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">${L2('Shared khatm', 'ختمة مشتركة')}</div></div><span style="width:40px"></span></div>`;
    if (!g) {
      K.app.innerHTML = `<section class="view">${head}<div class="kh-intro"><h2>${L2('Read the Quran together', 'اقرؤوا القرآن معًا')}</h2>
        <p>${L2('Share the 30 juz between family or friends. Each person takes a juz, reads it and ticks it off, until the whole Quran is complete.', 'وزّعوا الأجزاء الثلاثين بين العائلة أو الأصدقاء. يأخذ كل شخص جزءًا ويقرؤه ثم يعلّمه، حتى تكتمل الختمة.')}</p>
        <p class="note">${L2('There is no account and no server. Progress travels in a link: send an update in your group chat, and whoever opens it gets the latest.', 'لا حساب ولا خادم. ينتقل التقدم عبر رابط: أرسل التحديث في مجموعتكم، ومن يفتحه يحصل على آخر تقدم.')}</p></div>
        <div class="head-actions" style="justify-content:flex-start"><button class="pill primary" id="tnew">${L2('Start a shared khatm', 'ابدأ ختمة مشتركة')}</button></div></section>`;
      $('#back').onclick = () => K.go('#/k');
      $('#tnew').onclick = () => askName(L2('Start a shared khatm', 'ابدأ ختمة مشتركة'), (n, gname) => { const id = rid(), me = rid(); T.groups[id] = { id, name: gname || L2('Our khatm', 'ختمتنا'), members: { [me]: n }, juz: {}, me }; T.active = id; K.save(); K.route(); }, ['group']);
      return;
    }
    const pm = await K.pageMap();
    const mids = Object.keys(g.members), col = (m) => COLORS[Math.max(0, mids.indexOf(m)) % COLORS.length];
    const done = Object.values(g.juz).filter((e) => e[1]).length, taken = Object.values(g.juz).filter((e) => e[0]).length;
    const others = Object.values(T.groups).filter((x) => x.id !== g.id);
    K.app.innerHTML = `<section class="view">${head}
      <div class="tg-head"><h2>${esc(g.name)}</h2><p>${A() ? `${done} من 30 جزءًا مقروءة، ${taken} مأخوذة` : `${done} of 30 juz read, ${taken} taken`}</p>
        <div class="tg-bar"><i style="width:${done / 30 * 100}%"></i><b style="width:${(taken - done) / 30 * 100}%"></b></div>
        <div class="tg-mem">${mids.map((m) => `<span class="mem" style="--c:${col(m)}"><i>${esc(initials(g.members[m]))}</i>${esc(g.members[m])}${m === g.me ? ` <em>${L2('(you)', '(أنت)')}</em>` : ''}</span>`).join('')}</div></div>
      <div class="juz-grid">${[...Array(30)].map((_, i) => { const n = i + 1, e = g.juz[n]; return `<button class="jz ${e && e[1] ? 'done' : ''} ${e && e[0] ? 'taken' : ''} ${e && e[0] === g.me ? 'mine' : ''}" data-n="${n}" style="${e && e[0] ? `--c:${col(e[0])}` : ''}"><b>${n}</b>${e && e[0] ? `<i>${e[1] ? I.check : esc(initials(g.members[e[0]]))}</i>` : ''}</button>`; }).join('')}</div>
      <div class="head-actions" style="justify-content:flex-start"><button class="pill primary" id="tsend">${I.share}<span>${L2('Send update', 'أرسل التحديث')}</span></button><button class="pill" id="tcopy">${I.copy}<span>${L2('Copy link', 'انسخ الرابط')}</span></button></div>
      <p class="note">${L2('Send an update whenever you take or finish a juz. Opening anyone\'s link merges their progress with yours.', 'أرسل تحديثًا كلما أخذت جزءًا أو أنهيته. فتح رابط أي شخص يدمج تقدمه مع تقدمك.')}</p>
      ${others.length ? `<div class="group-t">${L2('Your other shared khatms', 'ختماتك المشتركة الأخرى')}</div>${others.map((x) => `<button class="set-row plain" data-g="${x.id}"><span class="st">${esc(x.name)}</span>${I.next}</button>`).join('')}` : ''}
      <button class="pill" id="tnew2" style="margin-top:16px">${L2('Start another', 'ابدأ ختمة أخرى')}</button>
      <button class="pill" id="tleave" style="margin-top:16px">${I.trash}<span>${L2('Remove from this phone', 'احذف من هذا الهاتف')}</span></button>
    </section>`;
    $('#back').onclick = () => K.go('#/k');
    const share = async () => { const url = link(g); if (navigator.share) { try { await navigator.share({ title: g.name, text: L2(`Our shared khatm “${g.name}”: ${done} of 30 juz read`, `ختمتنا «${g.name}»: ${done} من 30 جزءًا`), url }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(url); K.toast(L2('Link copied', 'نُسخ الرابط')); } catch (e) {} };
    $('#tsend').onclick = share;
    $('#tcopy').onclick = async () => { try { await navigator.clipboard.writeText(link(g)); K.toast(L2('Link copied', 'نُسخ الرابط')); } catch (e) { K.toast(L2('Couldn\'t copy', 'تعذّر النسخ')); } };
    $('#tnew2').onclick = () => { T.active = null; K.route(); };
    $('#tleave').onclick = () => { if (K.confirm('Remove this shared khatm from this phone? Others keep their copy.')) { delete T.groups[g.id]; T.active = Object.keys(T.groups)[0] || null; K.save(); K.route(); } };
    K.app.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { T.active = b.dataset.g; K.save(); K.route(); });
    K.app.querySelectorAll('.jz').forEach((b) => b.onclick = () => {
      const n = +b.dataset.n, e = g.juz[n] || [null, 0, 0], mine = e[0] === g.me, [s, a] = pm.j[n - 1];
      const set = (m, d) => { g.juz[n] = [m, d, Date.now()]; K.save(); K.sheetRoot.innerHTML = ''; K.route(); };
      K.sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet"><div class="grab"></div><div class="sheet-head"><h3>${L2(`Juz ${n}`, `الجزء ${n}`)}</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
        <p class="lead">${e[0] ? (A() ? `مع ${esc(g.members[e[0]] || '')}${e[1] ? '، مقروء' : ''}` : `With ${esc(g.members[e[0]] || 'someone')}${e[1] ? ', read' : ''}`) : L2('Nobody has taken it yet', 'لم يأخذه أحد بعد')}. ${L2('Starts at', 'يبدأ من')} ${esc(K.sn(s))} ${s}:${a}</p>
        <div class="menu-list">
          <button id="jopen">${I.book}<span>${L2('Open this juz', 'افتح هذا الجزء')}</span></button>
          ${!e[0] || mine ? `<button id="jtake">${mine ? I.close : I.check}<span>${mine ? L2('Give it back', 'تخلَّ عنه') : L2('Take this juz', 'خذ هذا الجزء')}</span></button>` : ''}
          ${mine || !e[0] ? `<button id="jdone">${I.check}<span>${e[1] ? L2('Mark as not read', 'علّمه غير مقروء') : L2('Mark as read', 'علّمه مقروءًا')}</span></button>` : ''}
        </div></div>`;
      const close = () => { K.sheetRoot.innerHTML = ''; };
      $('#sbg').onclick = close; $('#sx').onclick = close;
      $('#jopen').onclick = () => { close(); K.go(`#/s/${s}/${a}`); };
      const jt = $('#jtake'); if (jt) jt.onclick = () => set(mine ? null : g.me, 0);
      const jd = $('#jdone'); if (jd) jd.onclick = () => set(g.me, e[1] ? 0 : 1);
    });
  }
  K.route2('k/t', { depth: () => 2, render });
})();
