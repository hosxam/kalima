/* Kalima — dhikr list and the "from darkness into light" journey scene. */
(function () {
  'use strict';

  // Each entry: id, Arabic, transliteration, English meaning, Arabic meaning, default target, virtue (en/ar) with source.
  const LIST = [
    { id: 'istighfar', ar: 'أَسْتَغْفِرُ ٱللَّهَ', tr: 'Astaghfirullah', en: 'I seek forgiveness from Allah', arM: 'أطلب من الله أن يغفر ذنوبي', t: 100,
      v: 'The Prophet ﷺ sought Allah\'s forgiveness a hundred times a day.', va: 'كان النبي ﷺ يستغفر الله في اليوم مئة مرة.', src: 'Muslim 2702' },
    { id: 'tasbih', ar: 'سُبْحَانَ ٱللَّهِ', tr: 'SubhanAllah', en: 'Glory be to Allah', arM: 'تنزيه الله عن كل نقص', t: 33,
      v: 'Part of the remembrance after every prayer: 33 times.', va: 'من أذكار ما بعد الصلاة: ثلاثًا وثلاثين مرة.', src: 'Muslim 597' },
    { id: 'tahmid', ar: 'ٱلْحَمْدُ لِلَّهِ', tr: 'Alhamdulillah', en: 'All praise is for Allah', arM: 'الثناء على الله بكل جميل', t: 33,
      v: 'Part of the remembrance after every prayer: 33 times.', va: 'من أذكار ما بعد الصلاة: ثلاثًا وثلاثين مرة.', src: 'Muslim 597' },
    { id: 'takbir', ar: 'ٱللَّهُ أَكْبَرُ', tr: 'Allahu Akbar', en: 'Allah is the Greatest', arM: 'الله أكبر من كل شيء', t: 33,
      v: 'Part of the remembrance after every prayer: 33 times.', va: 'من أذكار ما بعد الصلاة: ثلاثًا وثلاثين مرة.', src: 'Muslim 597' },
    { id: 'tahlil', ar: 'لَا إِلَٰهَ إِلَّا ٱللَّهُ', tr: 'La ilaha illallah', en: 'There is no god but Allah', arM: 'لا معبود بحق إلا الله', t: 100,
      v: 'The best remembrance is La ilaha illallah.', va: 'أفضل الذكر: لا إله إلا الله.', src: 'Tirmidhi 3383' },
    { id: 'bihamdihi', ar: 'سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ', tr: 'SubhanAllahi wa bihamdihi', en: 'Glory and praise be to Allah', arM: 'أنزه الله تنزيهًا مقرونًا بحمده', t: 100,
      v: 'Said 100 times a day, sins are wiped away even if they were like the foam of the sea.', va: 'من قالها في يوم مئة مرة حُطّت خطاياه وإن كانت مثل زبد البحر.', src: 'Bukhari 6405' },
    { id: 'azim', ar: 'سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ، سُبْحَانَ ٱللَّهِ ٱلْعَظِيمِ', tr: 'SubhanAllahi wa bihamdihi, SubhanAllahil-Azim', en: 'Glory and praise be to Allah, glory be to Allah the Magnificent', arM: 'تنزيه الله وحمده وتعظيمه', t: 100,
      v: 'Two phrases light on the tongue, heavy on the scale, beloved to the Most Merciful.', va: 'كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن.', src: 'Bukhari 6682' },
    { id: 'hawqala', ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ', tr: 'La hawla wa la quwwata illa billah', en: 'There is no power and no strength except through Allah', arM: 'لا تحوّل من حال إلى حال ولا قدرة إلا بالله', t: 100,
      v: 'A treasure from the treasures of Paradise.', va: 'كنز من كنوز الجنة.', src: 'Bukhari 6384' },
    { id: 'salawat', ar: 'ٱللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ', tr: 'Allahumma salli wa sallim ala nabiyyina Muhammad', en: 'O Allah, send blessings and peace upon our Prophet Muhammad', arM: 'الدعاء للنبي ﷺ بالرحمة والسلام', t: 100,
      v: 'Whoever sends one blessing upon the Prophet ﷺ, Allah sends ten upon him.', va: 'من صلى على النبي ﷺ واحدة صلى الله عليه بها عشرًا.', src: 'Muslim 408' },
    { id: 'wahdahu', ar: 'لَا إِلَٰهَ إِلَّا ٱللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', tr: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa ala kulli shay\'in qadir', en: 'There is no god but Allah alone, without partner. His is the dominion and His is the praise, and He has power over all things', arM: 'توحيد الله وإثبات الملك والحمد والقدرة له وحده', t: 100,
      v: 'Said 100 times a day: like freeing ten slaves, 100 good deeds written, 100 sins erased, and protection from Shaytan until evening.', va: 'من قالها في يوم مئة مرة كانت له عدل عشر رقاب، وكُتبت له مئة حسنة، ومُحيت عنه مئة سيئة، وكانت له حرزًا من الشيطان يومه ذلك حتى يمسي.', src: 'Bukhari 3293' }
  ];
  // After-prayer set: 33 + 33 + 33 + 1 = 100
  const SETS = {
    afterprayer: { id: 'afterprayer', title: 'After prayer', titleAr: 'أذكار بعد الصلاة', steps: [['tasbih', 33], ['tahmid', 33], ['takbir', 33], ['wahdahu', 1]],
      v: 'Whoever says these after every prayer, his sins are forgiven even if they were like the foam of the sea.', va: 'من قالها دبر كل صلاة غُفرت خطاياه وإن كانت مثل زبد البحر.', src: 'Muslim 597' }
  };
  const byId = (id) => LIST.find((d) => d.id === id);

  // a soft tick so each count is felt
  let actx = null;
  function tick(strong) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(strong ? 660 : 880, t); o.frequency.exponentialRampToValueAtTime(strong ? 440 : 620, t + 0.08);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(strong ? 0.25 : 0.12, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + (strong ? 0.6 : 0.12));
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + (strong ? 0.65 : 0.15));
      if (navigator.vibrate) navigator.vibrate(strong ? [30, 40, 60] : 8);
    } catch (e) {}
  }

  window.Dhikr = { LIST, SETS, byId, tick };
})();
