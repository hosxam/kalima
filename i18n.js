/* Kalima — Arabic interface. The app is written in English; when the app language is Arabic,
   every piece of interface text is translated as it reaches the page (exact phrases first,
   then patterns for phrases with numbers in them). Quran text, translations and word meanings
   are marked data-nt and left alone. */
(function (root) {
  'use strict';

  // Arabic counting: 1, 2, 3 to 10, 11 and up (by the last two digits)
  const PL = {
    ayah: ['آية واحدة', 'آيتان', '{n} آيات', '{n} آية'],
    word: ['كلمة واحدة', 'كلمتان', '{n} كلمات', '{n} كلمة'],
    surah: ['سورة واحدة', 'سورتان', '{n} سور', '{n} سورة'],
    time: ['مرة واحدة', 'مرتان', '{n} مرات', '{n} مرة'],
    day: ['يوم واحد', 'يومان', '{n} أيام', '{n} يومًا'],
    page: ['صفحة واحدة', 'صفحتان', '{n} صفحات', '{n} صفحة'],
    dhikr: ['ذكر واحد', 'ذكران', '{n} أذكار', '{n} ذكرًا'],
    month: ['شهر واحد', 'شهران', '{n} أشهر', '{n} شهرًا']
  };
  const num = (x) => +String(x).replace(/[,\s]/g, '');
  const fmt = (n) => n.toLocaleString('en-US');
  function pl(x, k) {
    const n = num(x), f = PL[k], r = n % 100;
    const s = n === 1 ? f[0] : n === 2 ? f[1] : (r >= 3 && r <= 10) ? f[2] : f[3];
    return s.replace('{n}', fmt(n));
  }

  const D = {
    // navigation and common
    'Quran': 'القرآن', 'Learn': 'تعلّم', 'Listen': 'استماع', 'More': 'المزيد', 'Has a note': 'فيها ملاحظة', 'Prayer': 'الصلاة', 'Dhikr': 'الذكر', 'Back': 'رجوع', 'Close': 'إغلاق', 'Settings': 'الإعدادات',
    'Bookmark': 'علامة', 'Play': 'تشغيل', 'Pause': 'إيقاف مؤقت', 'Resume': 'استئناف', 'Stop': 'إيقاف', 'Options': 'خيارات',
    'Previous ayah': 'الآية السابقة', 'Next ayah': 'الآية التالية', 'Play or pause': 'تشغيل أو إيقاف مؤقت', 'Now': 'الآن', 'Today': 'اليوم',
    'Done': 'تم', 'Again': 'من جديد', 'Complete': 'اكتمل', 'Change': 'تغيير', 'Removed': 'أُزيلت',
    // toasts and errors
    'Bookmark removed': 'أُزيلت العلامة', 'Downloads need an internet connection': 'الحفظ يحتاج إلى اتصال بالإنترنت',
    'Tap play again to start': 'اضغط تشغيل مرة أخرى للبدء',
    'Recitation needs internet, or save this surah offline first': 'التلاوة تحتاج إلى الإنترنت، أو احفظ السورة أولًا للاستماع دون اتصال',
    'Couldn\'t load the recitation': 'تعذّر تحميل التلاوة', 'Offline: save this surah to listen without internet': 'لا يوجد اتصال: احفظ هذه السورة للاستماع دون إنترنت',
    'This surah isn\'t saved on your phone yet, and you\'re offline.': 'هذه السورة غير محفوظة على هاتفك بعد، وأنت غير متصل.',
    'Back to surahs': 'العودة إلى السور', 'Couldn\'t load. Check your connection and reopen.': 'تعذّر التحميل. تحقّق من اتصالك وأعد فتح التطبيق.',
    // home
    'Open any ayah and tap a word to see what it means.': 'افتح أي آية واضغط على كلمة لترى معناها.',
    'Continue reading': 'تابع القراءة', 'Surah name, number, or 2:255': 'اسم السورة أو رقمها، أو 2:255',
    'Surahs': 'السور', 'Juz': 'الأجزاء', 'Bookmarks': 'العلامات', 'Saved': 'المحفوظة', 'No bookmarks yet.': 'لا توجد علامات بعد.',
    'Tap the bookmark on any ayah to keep it here.': 'اضغط على علامة الحفظ في أي آية لتظهر هنا.',
    'Waiting to save…': 'بانتظار الحفظ…', 'No surah matches that.': 'لا توجد سورة بهذا الاسم.', 'Saved offline': 'محفوظة دون اتصال',
    'Install Kalima': 'ثبّت تطبيق كلمة', 'Install': 'تثبيت', 'Not now': 'ليس الآن',
    // surah
    'Play from this ayah': 'شغّل من هذه الآية', 'Explore words': 'استكشف الكلمات', 'Play surah': 'تشغيل السورة', 'Memorise': 'احفظ',
    'Tajweed colour guide': 'دليل ألوان التجويد', 'Waiting to save': 'بانتظار الحفظ', 'Save offline': 'احفظ دون اتصال',
    // explore
    'Tap a word': 'اضغط على كلمة', 'Play ayah': 'تشغيل الآية', 'Begin': 'ابدأ', 'Swipe for the next word': 'اسحب للكلمة التالية',
    'Root': 'الجذر', 'No root': 'بلا جذر', 'Previous word': 'الكلمة السابقة', 'Next word': 'الكلمة التالية', 'Word by word': 'كلمة كلمة',
    'Explore again': 'استكشف من جديد',
    // dhikr
    'Each one you say is one step across.': 'كل ذكر تقوله خطوة إلى الأمام.', 'Remembrance': 'الأذكار',
    'Counts start again each day. The source for each one shows when you finish it.': 'يبدأ العدّ من جديد كل يوم، ويظهر مصدر كل ذكر عند إتمامه.',
    'Tap anywhere': 'اضغط في أي مكان', 'Undo last count': 'تراجع عن آخر عدّة', 'Start again from zero': 'ابدأ من الصفر',
    'Scene: above the clouds': 'المشهد: فوق السحاب', 'Scene: the lava canyon': 'المشهد: وادي الحمم', 'Sound on': 'الصوت مفعّل', 'Sound off': 'الصوت متوقف', 'Vibration on': 'الاهتزاز مفعّل', 'Vibration off': 'الاهتزاز متوقف',
    'How many': 'كم مرة', 'Your own number': 'عدد من اختيارك',
    // tajweed
    'Tajweed colours': 'ألوان التجويد', 'Prolong (madd)': 'المد', 'Natural, 2 counts': 'مد طبيعي، حركتان',
    'Permitted, 2, 4 or 6 counts': 'مد جائز، 2 أو 4 أو 6 حركات', 'Required, 4 to 5 counts': 'مد واجب، 4 إلى 5 حركات', 'Necessary, 6 counts': 'مد لازم، 6 حركات',
    'Nasal sound (ghunnah), 2 counts': 'الغنة، حركتان', 'Ghunnah on noon or meem with shaddah': 'غنة النون والميم المشددتين',
    'Merging with ghunnah': 'إدغام بغنة', 'Hiding (ikhfa)': 'إخفاء', 'Turning noon into meem (iqlab)': 'إقلاب', 'Other rules': 'أحكام أخرى',
    'Echo (qalqalah)': 'قلقلة', 'Merging without ghunnah': 'إدغام بلا غنة',
    'Silent: joining hamzah, solar laam and silent letters': 'ما لا يُنطق: همزة الوصل واللام الشمسية والحروف الساكنة',
    'Colours follow the common colour-coded mushaf. Text: Quran.com tajweed edition.': 'الألوان على طريقة مصحف التجويد الملوّن المعروف. النص من نسخة التجويد في Quran.com.',
    // prayer
    'Location isn\'t available on this device': 'الموقع غير متاح على هذا الجهاز', 'Finding your location…': 'جارٍ تحديد موقعك…',
    'Location is off for Kalima. Choose a city instead.': 'الموقع متوقف لتطبيق كلمة. اختر مدينة بدلًا من ذلك.',
    'Couldn\'t get your location. Choose a city instead.': 'تعذّر تحديد موقعك. اختر مدينة بدلًا من ذلك.',
    'Your location': 'موقعك', 'Choose a city': 'اختر مدينة', 'Search cities': 'ابحث عن مدينة',
    'No city by that name. Try your location instead.': 'لا توجد مدينة بهذا الاسم. جرّب موقعك بدلًا من ذلك.',
    'Prayer settings': 'إعدادات الصلاة', 'Location': 'الموقع', 'Not set': 'غير محدد', 'Locate': 'حدّد موقعي', 'City': 'مدينة',
    'Calculation method': 'طريقة الحساب', 'Automatic uses the official method for the country you\'re in': 'التلقائي يستخدم الطريقة الرسمية في البلد الذي أنت فيه',
    'Asr time': 'وقت العصر', 'Shafi\'i, Maliki, Hanbali': 'الشافعي والمالكي والحنبلي', 'Hanafi': 'الحنفي',
    'Set your location to see today\'s prayer times and the direction of the Qibla. It stays on this phone.': 'حدّد موقعك لترى مواقيت صلاة اليوم واتجاه القبلة. يبقى موقعك على هاتفك فقط.',
    'Use my location': 'استخدم موقعي', 'Next prayer': 'الصلاة القادمة', 'Qibla': 'القبلة', 'Alerts at each prayer': 'تنبيه عند كل صلاة',
    'Add to Calendar': 'أضف إلى التقويم', 'Add to Google Calendar': 'أضف إلى تقويم Google', 'Save calendar file': 'احفظ ملف التقويم',
    'Hold your phone flat': 'ضع هاتفك بشكل مستوٍ', 'Start compass': 'شغّل البوصلة', 'You are facing the Qibla': 'أنت تواجه القبلة',
    'Keep the phone flat and away from metal, magnets and other phones. If it seems off, move it in a figure 8 to recalibrate.': 'أبقِ الهاتف مستويًا وبعيدًا عن المعادن والمغناطيس والهواتف الأخرى. إن بدا الاتجاه غير دقيق فحرّك الهاتف على شكل رقم 8 لمعايرته.',
    'No compass on this device. The Kaaba mark shows the direction from north.': 'لا توجد بوصلة في هذا الجهاز. علامة الكعبة تُظهر الاتجاه من الشمال.',
    'Tap Start compass to use your phone\'s compass': 'اضغط «شغّل البوصلة» لاستخدام بوصلة هاتفك',
    'Compass access was declined. Allow Motion & Orientation for Kalima to use it.': 'رُفض الوصول إلى البوصلة. اسمح بالحركة والاتجاه لتطبيق كلمة لاستخدامها.',
    'Couldn\'t start the compass.': 'تعذّر تشغيل البوصلة.',
    'Automatic for your location': 'تلقائي حسب موقعك', 'UAE (IACAD Dubai)': 'الإمارات (دائرة الشؤون الإسلامية في دبي)', 'Umm al-Qura, Makkah': 'أم القرى، مكة المكرمة',
    'Muslim World League': 'رابطة العالم الإسلامي', 'Egyptian General Authority': 'الهيئة المصرية العامة للمساحة', 'University of Karachi': 'جامعة العلوم الإسلامية بكراتشي',
    'Qatar': 'قطر', 'Kuwait': 'الكويت', 'Moonsighting Committee': 'لجنة رؤية الهلال', 'ISNA (North America)': 'الجمعية الإسلامية لأمريكا الشمالية',
    'Diyanet (Turkey)': 'رئاسة الشؤون الدينية التركية', 'Singapore': 'سنغافورة',
    'Ajman': 'عجمان', 'Dubai': 'دبي', 'Sharjah': 'الشارقة', 'Abu Dhabi': 'أبوظبي', 'Al Ain': 'العين', 'Umm Al Quwain': 'أم القيوين', 'Ras Al Khaimah': 'رأس الخيمة',
    'Fujairah': 'الفجيرة', 'Makkah': 'مكة المكرمة', 'Madinah': 'المدينة المنورة', 'Riyadh': 'الرياض', 'Jeddah': 'جدة', 'Doha': 'الدوحة', 'Kuwait City': 'مدينة الكويت',
    'Manama': 'المنامة', 'Muscat': 'مسقط', 'Cairo': 'القاهرة', 'Khartoum': 'الخرطوم', 'Amman': 'عمّان', 'Jerusalem': 'القدس', 'Gaza': 'غزة', 'Istanbul': 'إسطنبول',
    'London': 'لندن', 'Berlin': 'برلين', 'Hamburg': 'هامبورغ', 'Hannover': 'هانوفر', 'Munich': 'ميونخ', 'Frankfurt': 'فرانكفورت', 'Cologne': 'كولونيا', 'Paris': 'باريس',
    'New York': 'نيويورك', 'Toronto': 'تورونتو', 'Karachi': 'كراتشي', 'Lahore': 'لاهور', 'Delhi': 'دلهي', 'Dhaka': 'دكا', 'Kuala Lumpur': 'كوالالمبور', 'Jakarta': 'جاكرتا',
    // memorise
    'Memorisation settings': 'إعدادات الحفظ', 'Show all': 'إظهار الكل', 'First letters': 'أوائل الحروف', 'Hide': 'إخفاء', 'Repeat': 'التكرار',
    'Ayahs': 'الآيات', 'This one': 'هذه الآية', 'A range': 'عدة آيات', 'From': 'من', 'to': 'إلى', 'Memorised': 'محفوظة', 'Mark memorised': 'علّمها محفوظة',
    'Repeats until you stop': 'يتكرر حتى توقفه',
    // root
    'Forms it takes': 'صيغه في القرآن', 'Where it appears': 'مواضعه', 'Needs internet the first time.': 'يحتاج إلى الإنترنت أول مرة.',
    // khatm
    'Plan a khatm': 'خطّط لختمة', 'Finish the whole Quran on a schedule': 'أتمّ القرآن كاملًا وفق جدول', 'Today\'s pages are done': 'أنهيت ورد اليوم',
    'Khatm': 'الختمة', 'Read the whole Quran': 'اقرأ القرآن كاملًا',
    'Choose a pace. Each day gets its share of the 604 pages, and you tick it off when you\'ve read it.': 'اختر وتيرتك. لكل يوم نصيبه من الصفحات الـ604، وتعلّمه عندما تقرؤه.',
    'Before Ramadan': 'قبل رمضان', 'One juz a day': 'جزء كل يوم', 'Half a juz a day': 'نصف جزء كل يوم', 'A third of a juz a day': 'ثلث جزء كل يوم',
    'Steady': 'بثبات', 'Gentle': 'على مهل', '30 days': '30 يومًا', '2 months': 'شهران', '3 months': '3 أشهر', '6 months': '6 أشهر', 'A year': 'سنة',
    'Your own number of days': 'عدد أيام من اختيارك', 'Khatm complete': 'اكتملت الختمة', 'Progress by juz': 'التقدم حسب الأجزاء',
    'Start reading': 'ابدأ القراءة', 'Read': 'مقروءة', 'Mark as read': 'علّمها مقروءة', 'All days': 'كل الأيام', 'End this plan': 'أنهِ هذه الخطة',
    'End this khatm plan? Your ticks will be cleared.': 'إنهاء خطة الختمة؟ ستُمسح كل العلامات.', 'No plan': 'لا توجد خطة',
    // adhkar
    'Morning adhkar': 'أذكار الصباح', 'Evening adhkar': 'أذكار المساء', 'After Fajr': 'بعد الفجر', 'After Asr': 'بعد العصر', 'Start again': 'ابدأ من جديد',
    'Said after Fajr, until the sun rises. Tap a card each time you say it.': 'تُقال بعد الفجر حتى طلوع الشمس. اضغط على البطاقة كلما قلت الذكر.',
    'Said after Asr, until the sun sets. Tap a card each time you say it.': 'تُقال بعد العصر حتى غروب الشمس. اضغط على البطاقة كلما قلت الذكر.',
    'All done for today': 'أتممتها كلها اليوم', 'Your morning adhkar are complete.': 'اكتملت أذكار الصباح.', 'Your evening adhkar are complete.': 'اكتملت أذكار المساء.',
    'Once': 'مرة واحدة', 'Daily reminder': 'تذكير يومي', 'Start these adhkar again from the top?': 'إعادة هذه الأذكار من البداية؟',
    // settings
    'App language': 'لغة التطبيق', 'Listening': 'الاستماع', 'Reading': 'القراءة', 'Memorisation': 'الحفظ', 'Offline': 'دون اتصال', 'Your progress': 'تقدمك',
    'About Kalima': 'عن كلمة', 'Text saved': 'النص محفوظ', 'Repeat without end': 'تكرار بلا نهاية',
    'Private: no account and no tracking. Everything stays on this phone.': 'خاص: بلا حساب ولا تتبع. كل شيء يبقى على هاتفك.',
    'Reciter': 'القارئ', 'For surahs, ayahs and memorisation': 'للسور والآيات والحفظ', 'Keep going into the next surah': 'تابع إلى السورة التالية',
    'When a surah ends, start the next one': 'عند انتهاء السورة تبدأ التالية', 'Follow along': 'تتبّع التلاوة', 'Scroll to the ayah being recited': 'انتقل إلى الآية التي تُتلى',
    'Speak each word': 'انطق كل كلمة', 'Plays the word when you open it': 'تُشغَّل الكلمة عند فتحها',
    'Meaning language': 'لغة المعاني', 'Translation, word meanings and roots': 'الترجمة ومعاني الكلمات والجذور', 'English': 'الإنجليزية', 'Both': 'كلتاهما',
    'English and Arabic': 'العربية والإنجليزية', 'Arabic size': 'حجم الخط العربي', 'Small': 'صغير', 'Medium': 'متوسط', 'Large': 'كبير', 'Largest': 'أكبر',
    'Colour the rules of recitation in the text': 'تلوين أحكام التلاوة في النص', 'Transliteration': 'النطق بالحروف اللاتينية', 'Show how each word is pronounced': 'إظهار نطق كل كلمة',
    'Repeat each ayah': 'كرّر كل آية', 'You can change this on the memorise screen too': 'يمكنك تغييره من شاشة الحفظ أيضًا', 'No end': 'بلا نهاية',
    'Pause between repeats': 'التوقف بين التكرارات', 'None': 'بدون', 'Show the translation': 'إظهار المعنى', 'Under the ayah while memorising': 'تحت الآية أثناء الحفظ',
    'Quran text and meanings': 'نص القرآن ومعانيه', 'All 114 surahs, in English and Arabic, work offline': 'السور الـ114 كلها، بالعربية والإنجليزية، تعمل دون اتصال',
    'Saving in the background': 'جارٍ الحفظ في الخلفية', 'Recitation saved on this phone': 'التلاوات المحفوظة على هاتفك', 'Save all 114 surahs': 'احفظ السور الـ114 كلها',
    'Save the rest': 'احفظ الباقي', 'Stop saving': 'أوقف الحفظ', 'Remove all': 'أزل الكل',
    'You can also save one surah at a time from its page. Saved recitations play with no internet, and word sounds come from them too.': 'يمكنك أيضًا حفظ سورة واحدة من صفحتها. التلاوات المحفوظة تعمل دون إنترنت، ومنها يأتي صوت الكلمات أيضًا.',
    'All surahs are already saved': 'كل السور محفوظة بالفعل', 'Nothing saved yet': 'لم يُحفظ شيء بعد', 'Remove all saved recitations from this phone?': 'إزالة كل التلاوات المحفوظة من هاتفك؟',
    'Words explored': 'الكلمات المستكشفة', 'Day streak': 'الأيام المتتالية', 'Ayahs memorised': 'الآيات المحفوظة', 'Dhikr said': 'الأذكار المقولة', 'Khatm plan': 'خطة الختمة',
    'Reset reading progress': 'إعادة ضبط تقدم القراءة', 'Clear memorised ayahs': 'مسح الآيات المحفوظة', 'Reset dhikr counts': 'تصفير عدّادات الأذكار',
    'Bookmarks and saved recitations are kept.': 'تبقى العلامات والتلاوات المحفوظة.',
    'Reset your streak, words explored and last position?': 'إعادة ضبط السلسلة والكلمات المستكشفة وآخر موضع؟', 'Reading progress reset': 'أُعيد ضبط تقدم القراءة',
    'Clear every ayah marked as memorised?': 'مسح كل الآيات المعلّمة محفوظة؟', 'Memorised ayahs cleared': 'مُسحت الآيات المحفوظة',
    'Reset all dhikr counts?': 'تصفير كل عدّادات الأذكار؟', 'Dhikr counts reset': 'صُفّرت عدّادات الأذكار',
    'A private, word-by-word Quran companion. No account, no tracking: everything stays on this phone.': 'رفيق خاص لفهم القرآن كلمةً كلمة. بلا حساب ولا تتبع: كل شيء يبقى على هاتفك.',
    'Quran text, word meanings, Tafsir al-Muyassar, tajweed': 'نص القرآن، معاني الكلمات، التفسير الميسر، التجويد', 'Arabic word meanings': 'معاني الكلمات بالعربية',
    'al-Siraj and Kalimat al-Quran via': 'السراج وكلمات القرآن عبر', 'Roots': 'الجذور', 'Quranic Arabic Corpus': 'المدونة القرآنية العربية', 'Recitations': 'التلاوات',
    'Morning and evening adhkar': 'أذكار الصباح والمساء', 'Seen Arabic adhkar database (Hisn al-Muslim)': 'قاعدة أذكار Seen Arabic (حصن المسلم)', 'Prayer times': 'مواقيت الصلاة',
    'adhan, calculated on the phone': 'مكتبة adhan، تُحسب على الهاتف',
    'Root meanings in English and Arabic are short AI-written study notes.': 'معاني الجذور بالعربية والإنجليزية ملاحظات دراسية قصيرة كتبها الذكاء الاصطناعي.'
  };

  const n2 = (m, i) => fmt(num(m[i]));
  const P = [
    [/^Bookmarked (\d+:\d+)$/, (m) => `أُضيفت ${m[1]} إلى العلامات`],
    [/^Couldn't save (.+)\. Try again\.$/, (m) => `تعذّر حفظ ${tr(m[1])}. حاول مرة أخرى.`],
    [/^Go to (\d+:\d+)$/, (m) => `انتقل إلى ${m[1]}`],
    [/^Ayah (\d+)$/, (m) => `الآية ${m[1]}`],
    [/^Saving… (\d+)%$/, (m) => `جارٍ الحفظ… ${m[1]}%`],
    [/^Saving (\d+)%$/, (m) => `جارٍ الحفظ ${m[1]}%`],
    [/^Save offline \((.+)\)$/, (m) => `احفظ دون اتصال (${m[1]})`],
    [/^Remove the saved recitation of (.+) \((.+)\)\?$/, (m) => `إزالة تلاوة ${m[1]} المحفوظة (${m[2]})؟`],
    [/^([\d,]+) of ([\d,]+) ayahs memorised$/, (m) => `حفظت ${n2(m, 1)} من ${pl(m[2], 'ayah')}`],
    [/^([\d,]+) of ([\d,]+) memorised$/, (m) => `حفظت ${n2(m, 1)} من ${n2(m, 2)}`],
    [/^([\d,]+) words?$/, (m) => pl(m[1], 'word')],
    [/^Word (\d+) of (\d+)$/, (m) => `الكلمة ${m[1]} من ${m[2]}`],
    [/^Appears ([\d,]+) times?\. See every ayah$/, (m) => `ورد ${pl(m[1], 'time')}. اعرض كل الآيات`],
    [/^(.+), Saheeh International$/, (m) => `${m[1]}، صحيح إنترناشيونال`],
    [/^Next ayah$/, () => 'الآية التالية'],
    [/^([\d,]+) today, ([\d,]+) in all$/, (m) => `اليوم ${n2(m, 1)}، والمجموع ${n2(m, 2)}`],
    [/^(Muslim|Bukhari|Tirmidhi|Abu Dawud|Ibn Majah|Nasa'i|Ahmad) (\d+)$/, (m) => `${{ Muslim: 'صحيح مسلم', Bukhari: 'صحيح البخاري', Tirmidhi: 'سنن الترمذي', 'Abu Dawud': 'سنن أبي داود', 'Ibn Majah': 'سنن ابن ماجه', "Nasa'i": 'سنن النسائي', Ahmad: 'مسند أحمد' }[m[1]]} ${m[2]}`],
    [/^Turn right (\d+)°$/, (m) => `استدر يمينًا ${m[1]}°`],
    [/^Turn left (\d+)°$/, (m) => `استدر يسارًا ${m[1]}°`],
    [/^Ayah (\d+) of (\d+)–(\d+), repeat (\d+) of (\S+)$/, (m) => `الآية ${m[1]} من ${m[2]}–${m[3]}، التكرار ${m[4]} من ${m[5]}`],
    [/^repeat (\d+) of (\S+)$/, (m) => `التكرار ${m[1]} من ${m[2]}`],
    [/^Repeats (\d+) times$/, (m) => `يتكرر ${pl(m[1], 'time')}`],
    [/^Repeat (\d+) times$/, (m) => `التكرار ${pl(m[1], 'time')}`],
    [/^([\d,]+) times? in ([\d,]+) surahs?$/, (m) => `ورد ${pl(m[1], 'time')} في ${pl(m[2], 'surah')}`],
    [/^Khatm, day (\d+) of (\d+)$/, (m) => `الختمة، اليوم ${m[1]} من ${m[2]}`],
    [/^Today: pages (\d+) to (\d+)$/, (m) => `اليوم: الصفحات ${m[1]} إلى ${m[2]}`],
    [/^(.+), (\d+) pages a day$/, (m) => `${tr(m[1])}، ${pl(m[2], 'page')} يوميًا`],
    [/^By (.+)$/, (m) => /[A-Za-z]/.test(m[1]) ? null : `بحلول ${m[1]}`],
    [/^Day (\d+) of (\d+)$/, (m) => `اليوم ${m[1]} من ${m[2]}`],
    [/^(\d+) of 604 pages\. (\d+) days? to catch up$/, (m) => `${m[1]} من 604 صفحات. عليك تعويض ${pl(m[2], 'day')}`],
    [/^(\d+) of 604 pages$/, (m) => `${m[1]} من 604 صفحات`],
    [/^Pages (\d+) to (\d+)$/, (m) => `الصفحات ${m[1]} إلى ${m[2]}`],
    [/^Day (\d+), pages (\d+) to (\d+)$/, (m) => `اليوم ${m[1]}، الصفحات ${m[2]} إلى ${m[3]}`],
    [/^(\d+) of (\d+) done today$/, (m) => `أتممت ${m[1]} من ${m[2]} اليوم`],
    [/^(\d+) of (\d+) done$/, (m) => `أتممت ${m[1]} من ${m[2]}`],
    [/^(\d+) adhkar$/, (m) => pl(m[1], 'dhikr')],
    [/^(\d+) times$/, (m) => pl(m[1], 'time')],
    [/^(\d+) day streak$/, (m) => `سلسلة ${pl(m[1], 'day')}`],
    [/^(\d+) (?:surah|surahs) saved$/, (m) => `${pl(m[1], 'surah')} محفوظة`],
    [/^(\d+) s$/, (m) => `${m[1]} ث`],
    // place names and surah names already come in Arabic, joined by English glue words
    [/^(.+), from (.+)$/, (m) => /[A-Za-z]/.test(m[1] + m[2]) ? null : `${m[1]}، من ${m[2]}`],
    [/^(.+) to (.+)$/, (m) => /[A-Za-z]/.test(m[1] + m[2]) ? null : `${m[1]} إلى ${m[2]}`]
  ];

  function tr(s, vars) {
    if (s == null) return s;
    s = String(s);
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
    if (lang !== 'ar' || !/[A-Za-z]/.test(s)) return s;
    const k = s.trim();
    if (!k) return s;
    let out = D[k];
    if (out == null) { for (const [re, f] of P) { const m = k.match(re); if (m) { const r = f(m); if (r != null) { out = r; break; } } } }
    return out == null ? s : s.replace(k, () => out);
  }

  /* ---------------- live translation of the page ---------------- */
  let lang = 'en', obs = null;
  const ATTRS = ['aria-label', 'placeholder', 'title'];
  const skipEl = (el) => el.hasAttribute('data-nt') || el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'TEXTAREA' || el.namespaceURI === 'http://www.w3.org/2000/svg';
  function doText(n) {
    const p = n.parentElement; if (!p || p.closest('[data-nt]')) return;
    const v = n.nodeValue; if (!v || !v.trim()) return;
    let out = tr(v);
    // Arabic text reads better with Arabic commas
    if (/[؀-ۿ]/.test(out) && out.indexOf(', ') >= 0 && !p.closest('.ar')) out = out.replace(/, /g, '، ');
    if (out !== v) n.nodeValue = out;
  }
  function doAttrs(el) { for (const a of ATTRS) { const v = el.getAttribute(a); if (v) { const o = tr(v); if (o !== v) el.setAttribute(a, o); } } }
  function walk(node) {
    if (node.nodeType === 3) return doText(node);
    if (node.nodeType !== 1 || skipEl(node) || (node.parentElement && node.parentElement.closest('[data-nt]'))) return;
    doAttrs(node);
    const w = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.nodeType === 1 && skipEl(n) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    let n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  function set(l) {
    lang = l === 'ar' ? 'ar' : 'en';
    const html = document.documentElement;
    html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (lang === 'ar') {
      if (!obs) {
        obs = new MutationObserver((recs) => { for (const r of recs) { if (r.type === 'childList') r.addedNodes.forEach(walk); else if (r.type === 'characterData') doText(r.target); else if (r.target.nodeType === 1) doAttrs(r.target); } });
        obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      }
      walk(document.body);
    } else if (obs) { obs.disconnect(); obs = null; }
  }

  root.I18N = { set, tr, pl, get lang() { return lang; } };
})(window);
