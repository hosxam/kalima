/* Kalima — Listen: playlists, nonstop recitation and a sleep timer. */
(function () {
  'use strict';
  const K = window.Kalima, $ = K.$, I = K.I, esc = K.esc;
  const A = () => K.isAr();
  const L2 = (en, ar) => (A() ? ar : en);
  // items: [surah] or [surah, fromAyah, toAyah]
  const LISTS = [
    { id: 'sleep', en: 'Before sleep', ar: 'قبل النوم', d: ['Ayat al-Kursi, the end of Al-Baqarah, the three Quls, Al-Mulk and As-Sajdah', 'آية الكرسي، خواتيم البقرة، المعوذات، الملك والسجدة'], items: [[2, 255, 255], [2, 285, 286], [109], [112], [113], [114], [67], [32]] },
    { id: 'friday', en: 'Friday', ar: 'يوم الجمعة', d: ['Surah Al-Kahf', 'سورة الكهف'], items: [[18]] },
    { id: 'morning', en: 'Morning light', ar: 'نور الصباح', d: ['Ya-Sin, Ar-Rahman and Al-Waqi\'ah', 'يس، الرحمن، الواقعة'], items: [[36], [55], [56]] },
    { id: 'amma', en: 'Juz Amma', ar: 'جزء عمّ', d: ['An-Naba to An-Nas, 37 surahs', 'من النبأ إلى الناس، 37 سورة'], items: Array.from({ length: 37 }, (_, i) => [78 + i]) },
    { id: 'short', en: 'Short surahs', ar: 'قصار السور', d: ['Ad-Duha to An-Nas, good for memorising', 'من الضحى إلى الناس، مناسبة للحفظ'], items: Array.from({ length: 22 }, (_, i) => [93 + i]) },
    { id: 'baqarah', en: 'Al-Baqarah', ar: 'سورة البقرة', d: ['The whole surah', 'السورة كاملة'], items: [[2]] }
  ];
  const SLEEP = [[0, 'Off', 'إيقاف'], [15, '15 min', '15 د'], [30, '30 min', '30 د'], [45, '45 min', '45 د'], [60, '1 hour', 'ساعة'], ['item', 'End of track', 'نهاية المقطع']];
  const itemName = (it) => `${K.sn(it[0])}${it[1] && !(it[1] === 1 && it[2] >= K.meta(it[0]).c) ? ` ${it[0]}:${it[1]}${it[2] > it[1] ? '–' + it[2] : ''}` : ''}`;

  function render() {
    K.app.innerHTML = `<section class="view listen-view">
      <div class="bar solid"><button class="icon-btn" id="back" aria-label="Back">${I.back}</button><div class="bar-title"><div class="t">${L2('Listen', 'استماع')}</div></div><span style="width:40px"></span></div>
      <div class="now" id="now"></div>
      <div class="group-t">${L2('Sleep timer', 'مؤقت النوم')}</div>
      <div class="sleep-row" id="sleep">${SLEEP.map(([v, en, ar]) => `<button class="chip" data-v="${v}">${A() ? ar : en}</button>`).join('')}</div>
      <p class="hint-s" id="sleft"></p>
      <div class="group-t">${L2('Playlists', 'قوائم التشغيل')}</div>
      <div class="lists">${LISTS.map((l) => `<div class="pl" data-id="${l.id}"><button class="pl-main" data-play="${l.id}"><span class="pl-ic">${l.id === 'sleep' ? I.moon : I.headphones}</span><span class="mid"><span class="k">${esc(A() ? l.ar : l.en)}</span><span class="d">${esc(A() ? l.d[1] : l.d[0])}</span></span><span class="pl-pp">${I.play}</span></button></div>`).join('')}</div>
      <div class="set-group pad"><div class="set"><div><div class="k">${L2('Repeat the playlist', 'كرّر قائمة التشغيل')}</div><div class="d">${L2('Start again from the top when it ends', 'ابدأ من جديد عند انتهائها')}</div></div><button class="toggle ${K.S.settings.listenRepeat ? 'on' : ''}" id="rpt" aria-label="Repeat"></button></div></div>
      <p class="note">${L2('Recitation keeps playing with the screen locked. Saved surahs play without internet.', 'تستمر التلاوة والشاشة مقفلة، والسور المحفوظة تعمل دون إنترنت.')}</p>
    </section>`;
    $('#back').onclick = () => (history.length > 1 ? history.back() : K.go('#/'));
    $('#rpt').onclick = (e) => { K.S.settings.listenRepeat = !K.S.settings.listenRepeat; e.currentTarget.classList.toggle('on', K.S.settings.listenRepeat); K.save(); if (K.P.queue) K.P.queue.repeat = K.S.settings.listenRepeat; };
    K.app.querySelectorAll('[data-play]').forEach((b) => b.onclick = () => {
      const l = LISTS.find((x) => x.id === b.dataset.play);
      if (K.P.queue && K.P.queue.name === l.id) { K.playing() ? K.pause() : K.resume(); return; }
      K.playQueue(l.items, l.id, K.S.settings.listenRepeat);
    });
    K.app.querySelectorAll('#sleep .chip').forEach((b) => b.onclick = () => { const v = b.dataset.v; K.setSleep(v === 'item' ? 'item' : +v); paint(); if (v !== '0') K.toast(L2('Sleep timer set', 'ضُبط مؤقت النوم')); });
    function paint() {
      const Q = K.P.queue, on = K.P.mode && K.P.s;
      $('#now').innerHTML = on ? `<div class="now-card"><span class="eq ${K.playing() ? 'on' : ''}"><i></i><i></i><i></i></span><span class="mid"><span class="label">${Q ? esc(A() ? LISTS.find((l) => l.id === Q.name).ar : LISTS.find((l) => l.id === Q.name).en) + ` ${Q.i + 1}/${Q.items.length}` : L2('Now playing', 'يُتلى الآن')}</span><span class="k">${esc(Q ? itemName(Q.items[Math.min(Q.i, Q.items.length - 1)]) : K.sn(K.P.s))} ${K.P.a ? `<span class="dim">${K.P.s}:${K.P.a}</span>` : ''}</span></span>
        <button class="round" id="npp" aria-label="Play or pause">${K.playing() ? I.pause : I.play}</button>${Q ? `<button class="round" id="nnx" aria-label="${L2('Next', 'التالي')}">${I.next}</button>` : ''}</div>` : '';
      const npp = $('#npp'); if (npp) npp.onclick = () => (K.playing() ? K.pause() : K.resume());
      const nnx = $('#nnx'); if (nnx) nnx.onclick = () => K.queueNext();
      K.app.querySelectorAll('.pl').forEach((el) => { const mine = Q && Q.name === el.dataset.id; el.classList.toggle('on', !!mine); el.querySelector('.pl-pp').innerHTML = mine && K.playing() ? I.pause : I.play; });
      const left = K.sleepLeft(), mode = K.sleepMode;
      K.app.querySelectorAll('#sleep .chip').forEach((b) => b.classList.toggle('on', mode === 'item' ? b.dataset.v === 'item' : mode === 'time' ? false : b.dataset.v === '0'));
      $('#sleft').textContent = mode === 'time' ? L2(`Stops in ${Math.ceil(left / 60000)} min`, `يتوقف بعد ${Math.ceil(left / 60000)} دقيقة`) : mode === 'item' ? L2('Stops when this track ends', 'يتوقف عند نهاية هذا المقطع') : '';
    }
    K.P.listeners.add(paint);
    const iv = setInterval(paint, 15000);
    paint();
    K.setCleanup(() => { K.P.listeners.delete(paint); clearInterval(iv); });
  }
  K.route2('listen', { depth: () => 1, render });
  K.LISTS = LISTS;
})();
