/* Kalima — Learn tab: vocabulary course, themes, Quranic du'as, the 99 Names, reflection journal. */
(function () {
  'use strict';
  const K = window.Kalima, $ = K.$, I = K.I, esc = K.esc;
  const A = () => K.isAr();
  const L2 = (en, ar) => (A() ? ar : en);
  const cache = {};
  const data = (f) => cache[f] || (cache[f] = K.getJSON('data/' + f + '.json').catch((e) => { delete cache[f]; throw e; }));
  const DIAC = /[ً-ٰٟۖ-ۭـ]/g;

  /* ---------- a list of ayahs (themes, search, journal) that loads surahs as you scroll ---------- */
  // refs: [[s, a, extra?]], opts: { mark(v, s, a) -> html of the translation line, note(s, a) -> html }
  function ayahList(box, refs, opts = {}) {
    const groups = new Map();
    refs.forEach((r) => { if (!groups.has(r[0])) groups.set(r[0], []); groups.get(r[0]).push(r); });
    box.innerHTML = [...groups.entries()].map(([s, list]) => `<div class="al-g" data-s="${s}"><div class="rt-gh"><span>${esc(K.sn(s))}</span>${A() ? '' : `<span class="ar">${esc(K.meta(s).ar)}</span>`}<span class="n">${list.length}</span></div><div class="al-items" style="min-height:${Math.min(list.length, 30) * 120}px"></div></div>`).join('');
    const fill = async (g) => {
      if (g.dataset.done) return; g.dataset.done = '1';
      const s = +g.dataset.s, d = await K.surah(s).catch(() => null), Ar = K.LANG() !== 'en' ? await K.arData(s).catch(() => null) : null, it = g.querySelector('.al-items');
      if (!d) { it.innerHTML = `<div class="empty">${L2('Needs internet the first time.', 'يحتاج إلى الإنترنت أول مرة.')}</div>`; return; }
      it.innerHTML = groups.get(s).map((r) => {
        const a = r[1], v = d.v[a - 1];
        const meaning = K.LANG() === 'ar' && Ar ? `<div class="al-tr ar-prose" dir="rtl">${esc(Ar.v[a - 1].m)}</div>` : `<div class="al-tr" data-nt dir="ltr">${opts.mark ? opts.mark(v.t) : esc(v.t)}</div>`;
        return `<button class="al-i" data-go="#/a/${s}/${a}"><div class="al-k">${s}:${a}${opts.note ? opts.note(s, a) : ''}</div><div class="al-ar ar" data-nt>${opts.markAr ? opts.markAr(v) : v.w.map((w) => esc(w[0])).join(' ')} ${K.ayahMark(a)}</div>${meaning}</button>`;
      }).join('');
      it.style.minHeight = '';
      it.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => K.go(b.dataset.go));
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fill(e.target); io.unobserve(e.target); } }), { rootMargin: '700px 0px' });
    box.querySelectorAll('.al-g').forEach((g) => io.observe(g));
    return () => io.disconnect();
  }
  K.ayahList = ayahList;
  const bar = (title, back, right) => `<div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">${title}</div></div>${right || '<span style="width:40px"></span>'}</div>`;
  const wireBack = (h) => { $('#back').onclick = () => K.go(h); };

  /* ================= Learn hub ================= */
  async function renderHub() {
    const S = K.S, V = vocabStats(await data('vocab').catch(() => null));
    const notes = Object.keys(S.notes || {}).length;
    K.app.innerHTML = `<section class="view learn-view">
      <header class="masthead"><div class="id">${K.MARK}${K.mast('Learn', 'تعلّم')}</div><button class="icon-btn" id="gear" aria-label="Settings">${I.gear}</button></header>
      <p class="tagline">${L2('Small steps toward understanding the Quran in its own words.', 'خطوات صغيرة نحو فهم القرآن بلغته.')}</p>
      <button class="vocab-card" data-go="#/l/v">
        <span class="kring big" style="--p:${V ? V.coverage : 0}"><span>${V ? Math.round(V.coverage * 100) : 0}%</span></span>
        <span class="mid"><span class="label">${L2('Quranic vocabulary', 'مفردات القرآن')}</span>
          <span class="vk">${V && V.due ? L2(`${V.due} to review`, `${V.due} للمراجعة`) : V && !V.known ? L2('Start learning', 'ابدأ التعلّم') : L2('Today\'s words', 'كلمات اليوم')}</span>
          <span class="vd">${!V ? '' : V.known ? L2(`${V.known} words learned. They make up ${Math.round(V.coverage * 100)}% of the Quran's text`, `تعلّمت ${V.known} كلمة، تشكّل ${Math.round(V.coverage * 100)}٪ من نص القرآن`) : L2('500 words make up over half of the Quran\'s text. Start with ten.', '500 كلمة تشكّل أكثر من نصف نص القرآن. ابدأ بعشر.')}</span></span>${I.next}</button>
      <div class="learn-grid">
        <button class="lg" data-go="#/l/t"><span class="lg-i">${I.book}</span><span class="lg-t">${L2('Themes', 'موضوعات')}</span><span class="lg-d">${L2('Patience, mercy, the prophets…', 'الصبر، الرحمة، الأنبياء…')}</span></button>
        <button class="lg" data-go="#/l/d"><span class="lg-i">${I.mihrab}</span><span class="lg-t">${L2('Quranic du\'as', 'أدعية قرآنية')}</span><span class="lg-d">${L2('Rabbana and more, word by word', 'ربنا وغيرها، كلمةً كلمة')}</span></button>
        <button class="lg" data-go="#/l/n"><span class="lg-i">${I.spark}</span><span class="lg-t">${L2('The 99 Names', 'الأسماء الحسنى')}</span><span class="lg-d">${L2('Each with its meaning', 'لكل اسم معناه')}</span></button>
        <button class="lg" data-go="#/l/j"><span class="lg-i">${I.note}</span><span class="lg-t">${L2('Journal', 'دفتر التدبّر')}</span><span class="lg-d">${notes ? L2(`${notes} ${notes === 1 ? 'entry' : 'entries'}`, K.pl(notes, 'ayah')) : L2('Notes and highlights', 'ملاحظات وتظليل')}</span></button>
      </div>
    </section>${K.navHTML('l')}`;
    K.wireNav();
    $('#gear').onclick = () => K.openSettings();
    K.app.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => K.go(b.dataset.go));
  }

  /* ================= vocabulary: spaced repetition over the most frequent words ================= */
  const IV = [0, 1, 3, 7, 16, 35, 90]; // days until the next review, by box
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return K.dayKey(d); };
  function vstate() { const S = K.S; S.vocab = S.vocab || {}; if (!S.vocabDay || S.vocabDay.d !== K.today()) S.vocabDay = { d: K.today(), n: 0 }; return S.vocab; }
  function vocabStats(VD) {
    if (!VD) return null;
    const st = vstate(), t = K.today(); let known = 0, cov = 0, due = 0;
    VD.w.forEach((w, i) => { const x = st[i]; if (!x) return; if (x[0] >= 2) { known++; cov += w[3]; } if (x[1] <= t) due++; });
    return { known, coverage: cov / VD.total, due };
  }
  async function renderVocab() {
    const VD = await data('vocab'); const st = vstate(), S = K.S;
    if (K.LANG() !== 'en') await K.loadRootsAr();
    await K.loadRoots().catch(() => {});
    const perDay = S.settings.vocabPerDay || 10, t = K.today();
    const due = VD.w.map((_, i) => i).filter((i) => st[i] && st[i][1] <= t);
    const fresh = []; for (let i = 0; i < VD.w.length && fresh.length < Math.max(0, perDay - S.vocabDay.n); i++) if (!st[i]) fresh.push(i);
    let queue = [...due, ...fresh], pos = 0, learnedNow = 0, again = new Set();
    const V0 = vocabStats(VD);
    K.app.innerHTML = `<section class="vocab" id="vc">
      ${bar(L2('Vocabulary', 'المفردات'), true, `<button class="icon-btn" id="vset" aria-label="${L2('Words per day', 'عدد الكلمات يوميًا')}">${I.gear}</button>`)}
      <div class="vc-prog"><i id="vp"></i></div><div class="vc-meta" id="vm"></div>
      <div class="vc-card" id="card"><canvas id="vcv"></canvas><div class="vc-front" id="vf"></div><div class="vc-back" id="vb" hidden></div></div>
      <div class="vc-ctl" id="vctl"></div>
      <details class="vc-all"><summary>${L2('All 500 words', 'الكلمات الـ500 كلها')}</summary><div id="vlist"></div></details>
    </section>`;
    wireBack('#/l');
    let scene = null;
    const stopScene = () => { if (scene) { scene.stop(); scene = null; } };
    K.setCleanup(stopScene);
    $('#vset').onclick = () => {
      const opts = [5, 10, 15, 20, 30];
      K.sheetRoot.innerHTML = `<div class="sheet-bg" id="sbg"></div><div class="sheet"><div class="grab"></div><div class="sheet-head"><h3>${L2('New words each day', 'كلمات جديدة كل يوم')}</h3><button class="icon-btn" id="sx" aria-label="Close">${I.close}</button></div>
        <div class="seg wide" id="vpd">${opts.map((n) => `<button data-v="${n}" class="${perDay === n ? 'on' : ''}">${n}</button>`).join('')}</div>
        <p class="note">${L2('Words you know come back after 1, 3, 7, 16, 35 and 90 days, just before you would forget them.', 'تعود الكلمات التي تعرفها بعد 1 و3 و7 و16 و35 و90 يومًا، قبل أن تنساها.')}</p></div>`;
      const close = () => { K.sheetRoot.innerHTML = ''; K.route(); };
      $('#sbg').onclick = close; $('#sx').onclick = close;
      K.sheetRoot.querySelectorAll('#vpd button').forEach((b) => b.onclick = () => { S.settings.vocabPerDay = +b.dataset.v; K.save(); close(); });
    };
    const meaning = (w) => {
      if (K.LANG() === 'ar') { const RA = w[2] && K.ROOTS_AR && K.ROOTS_AR[w[2]]; return RA ? RA.m : 'حرف أو أداة تربط الكلام وتبيّن معناه'; }
      return K.cleanGloss(w[1]);
    };
    async function show() {
      stopScene();
      $('#vp').style.width = (queue.length ? pos / queue.length * 100 : 100) + '%';
      if (pos >= queue.length) return finish();
      const i = queue[pos], w = VD.w[i], isNew = !st[i];
      $('#vm').textContent = L2(`${pos + 1} of ${queue.length}${isNew ? ', new word' : ', review'}`, `${pos + 1} من ${queue.length}${isNew ? '، كلمة جديدة' : '، مراجعة'}`);
      $('#vf').innerHTML = `<div class="vc-ar ar" data-nt>${esc(w[0])}</div><div class="vc-n">${L2(`Appears ${w[3].toLocaleString()} times`, `وردت ${K.pl(w[3], 'time')}`)}</div>`;
      $('#vb').hidden = true; $('#card').classList.remove('flipped');
      const R = w[2] && K.ROOTS && K.ROOTS[w[2]];
      const cv = $('#vcv'); cv.style.opacity = '0';
      setTimeout(() => { if (!$('#vcv')) return; scene = Scenes.play(cv, { root: w[2], gloss: w[1], concepts: [], arabic: w[0], quiet: true, stillLabel: '' }); cv.style.opacity = '1'; }, 60);
      $('#vctl').innerHTML = `<button class="round" id="vsay" aria-label="${L2('Hear it', 'استمع')}">${I.speaker}</button><button class="pill primary" id="vshow">${L2('Show meaning', 'أظهر المعنى')}</button><span style="width:46px"></span>`;
      $('#vsay').onclick = () => K.playWord(w[4][0], w[4][1], w[4][2]);
      $('#vshow').onclick = async () => {
        $('#card').classList.add('flipped');
        const d = await K.surah(w[4][0]).catch(() => null), v = d && d.v[w[4][1] - 1];
        $('#vb').hidden = false;
        $('#vb').innerHTML = `<div class="vc-m ${K.LANG() === 'ar' ? 'ar-prose' : ''}" ${K.LANG() === 'ar' ? 'dir="rtl"' : 'data-nt dir="ltr"'}>${esc(meaning(w))}</div>
          ${w[2] ? `<button class="vc-root" data-root="${esc(w[2])}">${L2('Root', 'الجذر')} <b class="ar">${esc(K.rootLetters(w[2]))}</b>${R && K.LANG() !== 'ar' ? ` <span data-nt>${esc(R.m)}</span>` : ''}</button>` : ''}
          ${v ? `<button class="vc-ex" data-go="#/a/${w[4][0]}/${w[4][1]}/${w[4][2]}"><div class="ar" data-nt>${v.w.map((x, j) => j === w[4][2] - 1 ? `<mark>${esc(x[0])}</mark>` : esc(x[0])).join(' ')}</div><div class="vc-ref">${esc(K.sn(w[4][0]))} ${w[4][0]}:${w[4][1]}</div></button>` : ''}`;
        $('#vb').querySelectorAll('[data-go]').forEach((b) => b.onclick = () => K.go(b.dataset.go));
        $('#vb').querySelectorAll('[data-root]').forEach((b) => b.onclick = () => K.go('#/r/' + encodeURIComponent(b.dataset.root)));
        $('#vctl').innerHTML = `<button class="pill" id="vagain">${L2('Still learning', 'ما زلت أتعلّمها')}</button><button class="pill primary" id="vknow">${I.check}<span>${L2('I know it', 'أعرفها')}</span></button>`;
        $('#vagain').onclick = () => grade(i, false);
        $('#vknow').onclick = () => grade(i, true);
      };
    }
    function grade(i, ok) {
      const x = st[i] || [0, K.today()], isNew = !st[i];
      if (isNew) S.vocabDay.n++;
      if (ok) { const box = Math.min(IV.length - 1, (again.has(i) ? 1 : x[0] + 1)); st[i] = [box, addDays(IV[box])]; if (box >= 2 && x[0] < 2) learnedNow++; K.buzz(12); }
      else { st[i] = [0, K.today()]; if (!again.has(i)) { again.add(i); queue.push(i); } }
      S.days[K.today()] = (S.days[K.today()] || 0) + 1;
      K.save(); pos++; show();
    }
    function finish() {
      stopScene();
      const V = vocabStats(VD);
      $('#vm').textContent = '';
      $('#card').classList.remove('flipped');
      $('#vf').innerHTML = `<div class="vc-done"><span class="kring big" style="--p:${V.coverage}"><span>${Math.round(V.coverage * 100)}%</span></span>
        <h2>${queue.length ? L2('Done for today', 'انتهيت لليوم') : L2('Nothing due right now', 'لا شيء للمراجعة الآن')}</h2>
        <p>${L2(`You know ${V.known} of the 500 most frequent words. Together they make up ${Math.round(V.coverage * 100)}% of the Quran's text.`, `تعرف ${V.known} من أكثر 500 كلمة ورودًا، وهي تشكّل ${Math.round(V.coverage * 100)}٪ من نص القرآن.`)}</p>
        ${V.coverage > V0.coverage ? `<p class="up">+${Math.round((V.coverage - V0.coverage) * 1000) / 10}% ${L2('today', 'اليوم')}</p>` : ''}</div>`;
      $('#vb').hidden = true;
      $('#vctl').innerHTML = `<button class="pill" id="vmore">${L2('Five more words', 'خمس كلمات أخرى')}</button><button class="pill primary" id="vdone">${L2('Done', 'تم')}</button>`;
      $('#vdone').onclick = () => K.go('#/l');
      $('#vmore').onclick = () => { const add = []; for (let i = 0; i < VD.w.length && add.length < 5; i++) if (!st[i] && !queue.includes(i)) add.push(i); queue.push(...add); show(); };
    }
    // browse all words, coloured by how well you know them
    const list = $('#vlist'); let listed = false;
    $('.vc-all').addEventListener('toggle', () => { if (listed) return; listed = true;
      list.innerHTML = VD.w.map((w, i) => { const x = st[i]; const lv = !x ? 0 : x[0] >= 4 ? 3 : x[0] >= 2 ? 2 : 1; return `<div class="vl-r"><span class="vl-n">${i + 1}</span><span class="vl-ar ar" data-nt>${esc(w[0])}</span><span class="vl-g" ${K.LANG() === 'ar' ? 'hidden' : 'data-nt'}>${esc(K.cleanGloss(w[1]))}</span><i class="lv l${lv}"></i></div>`; }).join(''); });
    show();
  }

  /* ================= themes ================= */
  async function renderThemes() {
    const T = await data('themes');
    const sec = (g, title) => `<div class="group-t">${title}</div><div class="theme-grid">${T.filter((t) => t.g === g).map((t) => `<button class="theme" data-go="#/l/t/${t.id}"><span class="tt">${esc(A() ? t.ar : t.en)}</span><span class="tn">${A() ? K.pl(t.r.length, 'ayah') : `${t.r.length} ${t.r.length === 1 ? 'ayah' : 'ayahs'}`}</span></button>`).join('')}</div>`;
    K.app.innerHTML = `<section class="view">${bar(L2('Themes', 'موضوعات'))}
      <p class="lead">${L2('Ayahs gathered around one idea. Tap any ayah to explore it word by word.', 'آيات مجموعة حول فكرة واحدة. اضغط أي آية لتستكشفها كلمةً كلمة.')}</p>
      ${sec('v', L2('Values and the unseen', 'قيم وغيبيات'))}${sec('p', L2('Prophets and people', 'الأنبياء'))}</section>`;
    wireBack('#/l');
    K.app.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => K.go(b.dataset.go));
  }
  async function renderTheme(id) {
    const T = (await data('themes')).find((t) => t.id === id); if (!T) return K.go('#/l/t');
    K.app.innerHTML = `<section class="view">${bar(esc(A() ? T.ar : T.en))}<p class="lead">${A() ? K.pl(T.r.length, 'ayah') : `${T.r.length} ${T.r.length === 1 ? 'ayah' : 'ayahs'}`}</p><div id="tl"></div></section>`;
    wireBack('#/l/t');
    K.setCleanup(ayahList($('#tl'), T.r));
  }

  /* ================= Quranic du'as ================= */
  const DUAS = [[1, 6, 7, 'Guide us to the straight path', 'اهدنا الصراط المستقيم'], [2, 127, 128, 'Accept from us (Ibrahim and Ismail)', 'ربنا تقبّل منا'], [2, 201, 201, 'Good in this world and the next', 'ربنا آتنا في الدنيا حسنة'],
    [2, 250, 250, 'Patience and firm footing', 'ربنا أفرغ علينا صبرًا'], [2, 286, 286, 'Do not burden us', 'ربنا لا تؤاخذنا'], [3, 8, 9, 'Keep our hearts steady', 'ربنا لا تزغ قلوبنا'], [3, 16, 16, 'We have believed, so forgive us', 'ربنا إننا آمنا'],
    [3, 38, 38, 'Zakariya asks for good offspring', 'رب هب لي من لدنك ذرية طيبة'], [3, 53, 53, 'Count us among the witnesses', 'ربنا آمنا بما أنزلت'], [3, 147, 147, 'Forgive our excesses', 'ربنا اغفر لنا ذنوبنا وإسرافنا'],
    [3, 191, 194, 'The prayer of those who reflect', 'ربنا ما خلقت هذا باطلًا'], [7, 23, 23, 'Adam and Hawwa repent', 'ربنا ظلمنا أنفسنا'], [7, 47, 47, 'Not with the wrongdoers', 'ربنا لا تجعلنا مع القوم الظالمين'],
    [7, 126, 126, 'Patience, and dying as Muslims', 'ربنا أفرغ علينا صبرًا وتوفّنا مسلمين'], [7, 151, 151, 'Musa, for himself and his brother', 'رب اغفر لي ولأخي'], [10, 85, 86, 'Not a trial for the wrongdoers', 'ربنا لا تجعلنا فتنة'],
    [11, 47, 47, 'Nuh seeks refuge', 'رب إني أعوذ بك أن أسألك ما ليس لي به علم'], [12, 101, 101, 'Yusuf: let me die a Muslim', 'توفّني مسلمًا وألحقني بالصالحين'], [14, 40, 41, 'Ibrahim, for prayer and parents', 'رب اجعلني مقيم الصلاة'],
    [17, 24, 24, 'For your parents', 'رب ارحمهما كما ربياني صغيرًا'], [17, 80, 80, 'A truthful entrance and exit', 'رب أدخلني مدخل صدق'], [18, 10, 10, 'The youths of the cave', 'ربنا آتنا من لدنك رحمة'],
    [20, 25, 28, 'Musa: expand my chest', 'رب اشرح لي صدري'], [20, 114, 114, 'Increase me in knowledge', 'رب زدني علمًا'], [21, 83, 83, 'Ayyub in hardship', 'أني مسّني الضر'], [21, 87, 87, 'Yunus in the darkness', 'لا إله إلا أنت سبحانك'],
    [21, 89, 89, 'Zakariya: do not leave me alone', 'رب لا تذرني فردًا'], [23, 29, 29, 'A blessed landing', 'رب أنزلني منزلًا مباركًا'], [23, 97, 98, 'Refuge from the devils', 'رب أعوذ بك من همزات الشياطين'],
    [23, 109, 109, 'Forgive us and have mercy', 'ربنا آمنا فاغفر لنا وارحمنا'], [23, 118, 118, 'Forgive and have mercy', 'رب اغفر وارحم'], [25, 65, 66, 'Avert the punishment', 'ربنا اصرف عنا عذاب جهنم'],
    [25, 74, 74, 'Comfort in spouses and children', 'ربنا هب لنا من أزواجنا وذرياتنا قرة أعين'], [26, 83, 85, 'Ibrahim: join me with the righteous', 'رب هب لي حكمًا'], [27, 19, 19, 'Sulayman: make me grateful', 'رب أوزعني أن أشكر نعمتك'],
    [28, 16, 16, 'Musa: I have wronged myself', 'رب إني ظلمت نفسي فاغفر لي'], [28, 24, 24, 'Musa: in need of any good', 'رب إني لما أنزلت إليّ من خير فقير'], [37, 100, 100, 'Ibrahim asks for a righteous child', 'رب هب لي من الصالحين'],
    [40, 7, 9, 'The angels pray for the believers', 'ربنا وسعت كل شيء رحمة وعلمًا'], [46, 15, 15, 'Gratitude, parents and children', 'رب أوزعني أن أشكر نعمتك التي أنعمت عليّ وعلى والديّ'], [59, 10, 10, 'For the believers before us', 'ربنا اغفر لنا ولإخواننا'],
    [60, 4, 5, 'Ibrahim: upon You we rely', 'ربنا عليك توكلنا'], [66, 8, 8, 'Perfect our light', 'ربنا أتمم لنا نورنا'], [66, 11, 11, 'The wife of Pharaoh', 'رب ابن لي عندك بيتًا في الجنة'], [71, 28, 28, 'Nuh, for parents and believers', 'رب اغفر لي ولوالديّ']];
  async function renderDuas() {
    K.app.innerHTML = `<section class="view">${bar(L2('Quranic du\'as', 'أدعية قرآنية'))}
      <p class="lead">${L2('Supplications from the Quran itself. Play one to hear it, or open it word by word.', 'أدعية من القرآن نفسه. شغّل الدعاء لتسمعه، أو افتحه كلمةً كلمة.')}</p><div id="dl"></div></section>`;
    wireBack('#/l');
    const box = $('#dl');
    box.innerHTML = DUAS.map((d, i) => `<article class="dua" data-i="${i}"><div class="dua-h"><span class="dua-t">${esc(A() ? d[4] : d[3])}</span><span class="dua-r">${esc(K.sn(d[0]))} ${d[0]}:${d[1]}${d[2] > d[1] ? '–' + d[2] : ''}</span></div><div class="dua-body" style="min-height:120px"></div>
      <div class="dua-acts"><button class="round sm" data-play="${i}" aria-label="${L2('Play', 'تشغيل')}">${I.play}</button><button class="pill sm" data-go="#/a/${d[0]}/${d[1]}">${I.spark}<span>${L2('Word by word', 'كلمة كلمة')}</span></button></div></article>`).join('');
    const fill = async (el) => {
      const d = DUAS[+el.dataset.i], s = d[0], sd = await K.surah(s).catch(() => null); if (!sd) return;
      const Ar = K.LANG() !== 'en' ? await K.arData(s).catch(() => null) : null, body = el.querySelector('.dua-body');
      let ar = '', tr = [];
      for (let a = d[1]; a <= d[2]; a++) { const v = sd.v[a - 1]; ar += v.w.map((w, j) => `<span class="sw" data-a="${a}" data-w="${j + 1}">${esc(w[0])}</span>`).join(' ') + ' ' + K.ayahMark(a) + ' '; tr.push(K.LANG() === 'ar' && Ar ? Ar.v[a - 1].m : v.t); }
      body.innerHTML = `<div class="dua-ar ar" data-nt>${ar}</div><div class="dua-tr ${K.LANG() === 'ar' ? 'ar-prose' : ''}" ${K.LANG() === 'ar' ? 'dir="rtl"' : 'data-nt dir="ltr"'}>${esc(tr.join(' '))}</div>`;
      body.style.minHeight = '';
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fill(e.target); io.unobserve(e.target); } }), { rootMargin: '600px 0px' });
    box.querySelectorAll('.dua').forEach((el) => io.observe(el));
    box.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => K.go(b.dataset.go));
    let playingI = -1;
    box.querySelectorAll('[data-play]').forEach((b) => b.onclick = async () => {
      const i = +b.dataset.play, d = DUAS[i];
      if (playingI === i && K.P.mode === 'range') { K.stop(); return; }
      playingI = i; await K.playRange(d[0], d[1], d[2]);
    });
    // glow on the word being recited, play buttons follow the player
    let lit = null;
    const onP = () => {
      box.querySelectorAll('[data-play]').forEach((b) => { const on = +b.dataset.play === playingI && K.P.mode === 'range' && K.playing(); b.innerHTML = on ? I.pause : I.play; b.classList.toggle('on', on); });
      if (lit) lit.classList.remove('lit'); lit = null;
      if (K.P.mode === 'range' && playingI >= 0 && K.P.w) lit = box.querySelector(`.dua[data-i="${playingI}"] .sw[data-a="${K.P.a}"][data-w="${K.P.w}"]`);
      if (lit) lit.classList.add('lit');
    };
    K.P.listeners.add(onP);
    K.setCleanup(() => { io.disconnect(); K.P.listeners.delete(onP); });
  }

  /* ================= the 99 Names ================= */
  async function renderNames() {
    const N = await data('names');
    K.app.innerHTML = `<section class="view">${bar(L2('The 99 Names', 'الأسماء الحسنى'))}
      <p class="lead">${L2('The Most Beautiful Names, as commonly recited from the narration of at-Tirmidhi.', 'أسماء الله الحسنى كما تُذكر في رواية الترمذي المشهورة.')}</p>
      <div class="names">${N.map((n, i) => `<button class="nm" data-go="#/l/n/${i + 1}"><span class="nm-i">${i + 1}</span><span class="nm-ar ar" data-nt>${esc(n.ar)}</span><span class="nm-tr" data-nt>${esc(A() ? n.m : n.en)}</span></button>`).join('')}</div></section>`;
    wireBack('#/l');
    K.app.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => K.go(b.dataset.go));
  }
  async function renderName(i) {
    const N = await data('names'); i = Math.max(1, Math.min(99, i)); const n = N[i - 1];
    K.app.innerHTML = `<section class="name-view" id="nv"><canvas id="ncv"></canvas>
      <div class="bar"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="label">${i} ${L2('of', 'من')} 99</div></div><span style="width:40px"></span></div>
      <div class="nv-body"><div class="nv-ar ar" data-nt>${esc(n.ar)}</div><div class="nv-tr" data-nt>${esc(n.tr)}</div>
        <div class="nv-en" data-nt dir="ltr" ${K.LANG() === 'ar' ? 'hidden' : ''}>${esc(n.en)}</div><div class="nv-m ar-prose" dir="rtl" ${K.LANG() === 'en' ? 'hidden' : ''}>${esc(n.m)}</div></div>
      <div class="ex-controls"><button class="round" id="pv" aria-label="${L2('Previous', 'السابق')}" ${i <= 1 ? 'disabled' : ''}>${I.back}</button><span class="nv-root">${L2('Root', 'الجذر')} <b class="ar">${esc(K.rootLetters(n.r))}</b></span><button class="round" id="nx" aria-label="${L2('Next', 'التالي')}" ${i >= 99 ? 'disabled' : ''}>${I.next}</button></div></section>`;
    wireBack('#/l/n');
    const scene = Scenes.play($('#ncv'), { root: n.r, gloss: n.en, concepts: [], arabic: n.ar, quiet: true, stillLabel: '' });
    const nav = (d) => { const j = i + d; if (j >= 1 && j <= 99) { history.replaceState(null, '', '#/l/n/' + j); K.route(); } };
    $('#pv').onclick = () => nav(-1); $('#nx').onclick = () => nav(1);
    let sx = 0; const v = $('#nv');
    v.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    v.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 60) nav((dx < 0) !== A() ? 1 : -1); }, { passive: true });
    K.setCleanup(() => scene.stop());
  }

  /* ================= journal: notes and highlights ================= */
  function renderJournal() {
    const S = K.S, notes = S.notes || {};
    const keys = Object.keys(notes).sort((x, y) => (notes[y].u || 0) - (notes[x].u || 0));
    const refs = keys.map((k) => k.split(':').map(Number)).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    K.app.innerHTML = `<section class="view">${bar(L2('Journal', 'دفتر التدبّر'))}
      ${keys.length ? `<p class="lead">${L2('Your highlights and notes, by surah.', 'تظليلك وملاحظاتك، مرتّبة حسب السور.')}</p><div id="jl"></div>`
        : `<div class="empty"><b>${L2('Nothing here yet.', 'لا شيء هنا بعد.')}</b><br>${L2('In any surah, press and hold an ayah, or tap its ⋯ button, to highlight it or write what it means to you.', 'في أي سورة، اضغط مطوّلًا على آية أو اضغط زر ⋯ لتظلّلها أو تكتب ما تعنيه لك.')}</div>`}</section>`;
    wireBack('#/l');
    if (keys.length) K.setCleanup(ayahList($('#jl'), refs, {
      note: (s, a) => { const n = notes[`${s}:${a}`]; return `${n.c ? `<i class="jl-c c-${n.c}"></i>` : ''}${n.t ? `<span class="jl-note" data-nt dir="auto">${esc(n.t)}</span>` : ''}`; }
    }));
  }

  /* ---------- routes ---------- */
  K.route2('l', {
    tab: (p) => !p[1],
    depth: (p) => !p[1] ? 0 : p[2] ? 2 : 1,
    immersive: (p) => p[1] === 'v' || (p[1] === 'n' && !!p[2]),
    render: async (p) => {
      if (!p[1]) return renderHub();
      if (p[1] === 'v') return renderVocab();
      if (p[1] === 't') return p[2] ? renderTheme(p[2]) : renderThemes();
      if (p[1] === 'd') return renderDuas();
      if (p[1] === 'n') return p[2] ? renderName(+p[2]) : renderNames();
      if (p[1] === 'j') return renderJournal();
      return renderHub();
    }
  });
})();
