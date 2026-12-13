/* صيد الأسماك في الإسكندرية — منطق الصفحة
   كل شيء هنا بيشتغل في متصفح الزائر: مفيش سيرفر ولا قاعدة بيانات. */
(function () {
  'use strict';

  var DEFAULTS = {
    siteName: 'صيد الأسماك في الإسكندرية',
    tagline: '',
    groupUrl: '',
    groupMembers: '',
    pageUrl: '',
    whatsappNumber: '',
    whatsappMessage: '',
    phoneNumber: '',
    amazonTag: '',
    amazonDomain: 'www.amazon.eg',
    announcement: '',
    defaultSpot: 'qaitbay',
    featured: null
  };
  var C = {};
  var user = window.SITE_CONFIG || {};
  Object.keys(DEFAULTS).forEach(function (k) { C[k] = (user[k] !== undefined && user[k] !== null) ? user[k] : DEFAULTS[k]; });

  function $(s, el) { return (el || document).querySelector(s); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch (e) { /* التخزين ممنوع أو فاضي: عادي */ }
    return null;
  }

  /* ------------------------------------------------------------------ أماكن */
  var SPOTS = [
    { id: 'qaitbay', name: 'قايتباي والميناء الشرقي', lat: 31.2139, lon: 29.8853,
      type: 'قلعة وحواجز وميناء',
      desc: 'من أشهر الأماكن. الجهة المواجهة للبحر المفتوح بتتضرب بموج قوي أيام الرياح الشمالية، والميناء الشرقي من جوّه أهدى وأأمن.',
      target: 'القاروص، الدنيس، السبيط بالليل قرب الأضواء',
      note: 'زحمة. ابعد عن حواف الحاجز المبلولة، وخد بالك من الخيوط المتشابكة بين الصيادين.' },
    { id: 'stanley', name: 'ستانلي', lat: 31.2349, lon: 29.9467,
      type: 'كوبري وصخور وحواجز',
      desc: 'الموج بيتكسر على الحواجز بعنف، وده بيجيب أسماك، بس بيخلّي الوقوف خطر لما البحر يعلى.',
      target: 'القاروص بالصناعي، المرجان والشرغوش بالقاع',
      note: 'الطحالب على الصخور بتخلّي الأرض زلقة جداً. نعل مانع للانزلاق ضروري.' },
    { id: 'shatby', name: 'الشاطبي والكورنيش', lat: 31.2085, lon: 29.9110,
      type: 'كورنيش وصخور قريبة',
      desc: 'مكان سهل الوصول، ومناسب للصيد القريب والبوري والقاع الخفيف.',
      target: 'البوري، المرجان، الدنيس الصغير',
      note: 'اختار نقطة بعيد عن المارة عشان خيوطك وأمان الناس.' },
    { id: 'sidibishr', name: 'سيدي بشر', lat: 31.2610, lon: 29.9930,
      type: 'صخور وكاسرات أمواج',
      desc: 'صخور وكاسرات أمواج، معروف بصيد الليل بالصناعي. الموج بيكون عالي أيام الشمال والشمال الغربي.',
      target: 'القاروص، الدنيس',
      note: 'ماتنزلش الصخور المبلولة لوحدك بالليل.' },
    { id: 'montaza', name: 'المنتزه', lat: 31.2886, lon: 30.0155,
      type: 'صخور وخليج',
      desc: 'مناطق متنوعة بين صخور ورمل. أهدى في أيام الصيف، ومفتوح للموج في الشتاء.',
      target: 'الدنيس، الشرغوش، البوري',
      note: 'شوف الأماكن المسموح بيها والتزم بتعليمات الحراسة.' },
    { id: 'abuqir', name: 'أبو قير', lat: 31.3300, lon: 30.0680,
      type: 'ميناء وصخور وقلعة',
      desc: 'منطقة صيد تاريخية بميناء وصخور، ومراكب صيادين. الصيد من الصخور الخارجية بيتأثر بالموج.',
      target: 'القاروص، الدنيس، السبيط',
      note: 'فيه مناطق مؤمّنة قريبة من الميناء، التزم بالتعليمات وماتصورش في الأماكن الممنوعة.' },
    { id: 'maks', name: 'المكس', lat: 31.1520, lon: 29.8320,
      type: 'قرية صيادين وخليج',
      desc: 'قرية صيادين غرب إسكندرية، وفيها أماكن أهدى من الكورنيش. الصيد هناك غالباً بالمراكب أو من أماكن مسموحة.',
      target: 'البوري والأسماك الصغيرة، ومراكب الشباك',
      note: 'جزء من المنطقة صناعي وفيه ممنوعات. اسأل أهل المكان قبل ما تحط عدّتك.' },
    { id: 'agamy', name: 'العجمي', lat: 31.0980, lon: 29.7600,
      type: 'شواطئ رملية وبعض الصخور',
      desc: 'شواطئ رملية مناسبة للصيد بالرمي بعيد (سيرف) أكتر من الصخور، وأهدى صيفاً.',
      target: 'الدنيس، الموسى، البوري',
      note: 'الصيف زحمة مصطافين: ابعد عن مناطق السباحة.' }
  ];

  var DIRS = ['شمالية', 'شمالية شرقية', 'شرقية', 'جنوبية شرقية', 'جنوبية', 'جنوبية غربية', 'غربية', 'شمالية غربية'];
  function dirName(deg) {
    if (deg === null || deg === undefined) return '';
    return DIRS[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
  }

  /* ------------------------------------------------------------------ أسماك */
  var FISH = [
    { name: 'القاروص', e: '🐟',
      where: 'الحواجز والصخور وقرب فتحات الصرف والمياه اللي فيها حركة، وعند الفجر والغروب وبالليل.',
      bait: 'جمبري حي، سردين، حبار، أو صناعي (مينو، سوفت بلاستيك، سبون).',
      method: 'سبينج (رمي وسحب) أو قاع بشعرة. سنارة ٢٫٤ إلى ٢٫٧ متر ومعاها خيط ٠٫٢٠ إلى ٠٫٢٥ ملم أو ضفيرة PE.',
      tip: 'بعد النوّة بيوم أو اتنين والمية لسه فيها شوية عكارة، غالباً بتكون فرصة كويسة جداً. جرّب الصناعي بسرعات سحب مختلفة قبل ما تغيّر المكان.' },
    { name: 'الدنيس', e: '🐟',
      where: 'قرب الصخور والقاع الرملي الصخري، ولما الموج يخفّ بعد الاضطراب.',
      bait: 'جمبري طازج، محار أو بلح البحر، قطع حبار.',
      method: 'صيد قاع بسنارة متوسطة وشعرة فلوروكربون. اتجاه الطُعم للقاع.',
      tip: 'أسنانه قوية بتكسر الأصداف، فاستعمل صنارة قوية. الجمبري الطازج بيفرق كتير عن المجمّد.' },
    { name: 'المرجان', e: '🐠',
      where: 'القاع الصخري القريب من الشاطئ والحواجز.',
      bait: 'جمبري، دود بحري، حبار مقطّع.',
      method: 'قاع بأكتر من صنارة على شعرة واحدة (باترنوستر).',
      tip: 'النقرة سريعة، فماتتأخرش في الشد. بيحب الطُعم الصغير.' },
    { name: 'الشرغوش', e: '🐟',
      where: 'قرب الصخور والكسّارات، وأفضل وقت بعد الشروق.',
      bait: 'جمبري، دود، قطع سردين أو عيش للصغير.',
      method: 'قاع قريب أو فلوت خفيف.',
      tip: 'حذر جداً: استعمل شعرة رفيعة ومخفيّة، وماتحطش رصاصة تقيلة.' },
    { name: 'البوري', e: '🐟',
      where: 'الموانئ والمناطق الهادية، ومياه فيها طحالب.',
      bait: 'عجين، عيش، قطع طحالب، أو طُعم صغير جداً.',
      method: 'فلوت بشعرة رفيعة جداً.',
      tip: 'الصبر هو السر. اشتغل طُعم الأرض (الشَّمّ) قبل الصيد عشان تجمّعه حواليك.' },
    { name: 'السبيط (الحبّار)', e: '🦑',
      where: 'الميناء الشرقي ومناطق قريبة من الأضواء بالليل، وغالباً في الشتاء.',
      bait: 'صناعي مخصوص للسبيط (إيجي) أو جمبري صناعي.',
      method: 'سبينج خفيف ورفع وإنزال الصناعي ببطء.',
      tip: 'استعمل ضوء كشاف خفيف ومرتب وماتشوّحش بالضوء في وش الناس. هتلاقي الحبر على الرصيف: ده مؤشر إنك في مكان فيه سبيط.' },
    { name: 'الموسى (سمك موسى)', e: '🐟',
      where: 'القاع الرملي والطيني قرب الشواطئ.',
      bait: 'دود، جمبري صغير.',
      method: 'قاع بسنارة طويلة من الشاطئ (سيرف).',
      tip: 'بيحب الظلمة، فأحسن وقته غالباً بعد الغروب أو الفجر.' }
  ];

  var TECH = [
    { title: 'صيد القاع (باترنوستر)', items: [
      'رصاصة في آخر الخيط، وفوقها ١ إلى ٣ صنانير على شُعَر قصيرة (٣٠ إلى ٤٠ سم).',
      'اربط الرصاصة بخيط أضعف شوية من الرئيسي: لو علقت في الصخر، الرصاصة هي اللي تتقطع مش الطقم كله.',
      'وزن الرصاصة على حسب الموج: عايزها تثبت من غير ما تكون تقيلة بزيادة.' ] },
    { title: 'السبينج بالصناعي', items: [
      'الأحسن للقاروص. ارمي بشكل موازي للحاجز مش مباشرة للبحر.',
      'غيّر السرعة والعمق: أحياناً سحب بطيء، وأحياناً توقف مفاجئ بيجيب الهجمة.',
      'اربط الصناعي بعقدة مرنة (كلنش أو لوب) عشان الحركة تبقى حرة.' ] },
    { title: 'الفلوت للبوري والصغار', items: [
      'عوامة صغيرة حساسة، وشعرة رفيعة، وصنارة صغيرة رقم ١٢ تقريباً.',
      'ارمي حبات طُعم صغيرة حواليك كل شوية عشان تجمّع السمك.',
      'ماتشدش بسرعة: استنى لما العوامة تغطس بوضوح.' ] },
    { title: 'عُقد لازم تتقنها', items: [
      'عقدة البالومار: قوية وبسيطة للصنانير والصناعي.',
      'عقدة الكلنش المحسّنة: للخيوط الأحادية.',
      'عقدة الحلقة (لوب): تخلّي الصناعي يتحرك بحرية.',
      'بلّل العقدة بريقك قبل الشد، وجرّبها كل رمية.' ] },
    { title: 'اختيار الخيط والشعرة', items: [
      'خيط رئيسي أحادي ٠٫٢٥ إلى ٠٫٣٥ ملم للقاع، أو ضفيرة PE رفيعة للسبينج.',
      'الضفيرة قوية وحساسة، لكن لازم معاها شعرة فلوروكربون في الآخر عشان الصخور ما تقطعهاش.',
      'غيّر الجزء اللي جنب الطُعم كل ما تحس بخشونة أو تآكل.' ] },
    { title: 'قراءة البحر', items: [
      'الموج الخفيف يحرّك الطعام ويقرّب السمك، وفوق متر ونص بيبقى خطر مش فرصة.',
      'تابع اتجاه الرياح مش بس سرعتها: الشمالية والشمالية الغربية بتكسّر الموج على كورنيش إسكندرية.',
      'الضغط الجوي لما بينزل تدريجياً قبل التغيير غالباً بينشّط السمك، ولما بينزل بسرعة افهمها إنذار مش فرصة.',
      'المد والجزر في المتوسط ضعيف جداً (حوالي ٣٠ سم)، فالرياح والموج والضغط أهم منه.' ] }
  ];

  var GEAR_TABS = [
    { id: 'rod', label: '🎣 عدّة الصياد', items: [
      { t: 'سنارة سبينج', i: '🎣', w: 'الأساس لصيد الصناعي والقاع الخفيف', q: 'spinning fishing rod 2.7m' },
      { t: 'بكرة صيد', i: '⚙️', w: 'مقاس ٤٠٠٠ مناسب لمعظم صيد الشاطئ', q: 'spinning reel 4000 saltwater' },
      { t: 'خيط ضفيرة PE', i: '🧵', w: 'حساسية وقوة للسبينج', q: 'braided fishing line PE 8 strands' },
      { t: 'خيط فلوروكربون', i: '🪢', w: 'شعرات مخفيّة ومقاومة للصخر', q: 'fluorocarbon leader line' },
      { t: 'صنانير ورصاص', i: '🪝', w: 'مقاسات متنوعة للقاع والفلوت', q: 'fishing hooks and sinkers kit' },
      { t: 'وصلات وسويفل', i: '🔗', w: 'بتمنع لف الخيط وتسهّل تبديل الطُعم', q: 'fishing swivels snaps barrel connectors' },
      { t: 'صناعي ولورات', i: '🐠', w: 'مينو وسوفت بلاستيك للقاروص', q: 'fishing lures minnow soft plastic' },
      { t: 'عوامات وفلوت', i: '🔴', w: 'للصيد العائم والقريب من الشاطئ', q: 'fishing floats bobbers' },
      { t: 'مقص وبنسة صيد', i: '✂️', w: 'قص الخيط وفك الصنارة بأمان', q: 'fishing pliers scissors' }
    ] },
    { id: 'bag', label: '🧰 شنط وصناديق', items: [
      { t: 'شنطة عدّة', i: '🧰', w: 'تنظيم الصنانير والأدوات', q: 'fishing tackle box' },
      { t: 'شنطة ظهر للصيد', i: '🎒', w: 'تشيل العدّة وإيديك فاضية على الصخور', q: 'fishing backpack tackle' },
      { t: 'حقيبة مبرّدة', i: '🧊', w: 'تحفظ الصيد والمشروبات', q: 'cooler bag' },
      { t: 'حقيبة سنارة', i: '🎽', w: 'تحمي السنارة والبكرة في المواصلات', q: 'fishing rod case bag' }
    ] },
    { id: 'shoes', label: '🥾 أحذية', items: [
      { t: 'حذاء مانع للانزلاق', i: '🥾', w: 'مهم جداً على الصخور المبلولة', q: 'non slip water shoes' },
      { t: 'حذاء مياه خفيف', i: '👟', w: 'للصيد من الشاطئ والمياه الضحلة', q: 'aqua shoes quick dry' },
      { t: 'شراب نيوبرين', i: '🧦', w: 'دفا وحماية في الشتا', q: 'neoprene socks fishing' }
    ] },
    { id: 'clothes', label: '🧥 ملابس', items: [
      { t: 'جاكيت صيد ضد الرياح', i: '🧥', w: 'خفيف ومقاوم للرذاذ في شتا إسكندرية', q: 'windproof fishing jacket' },
      { t: 'نظارة مستقطبة', i: '🕶️', w: 'بتقلل لمعة المية وبتحمي عينك من الصنارة', q: 'polarized fishing sunglasses' },
      { t: 'قبعة صيد', i: '🧢', w: 'حماية من الشمس في الصيف', q: 'fishing hat sun protection' },
      { t: 'قفازات صيد', i: '🧤', w: 'مسكة أحسن وحماية من الخيط والصنانير', q: 'fishing gloves' },
      { t: 'غطاء رقبة', i: '🧣', w: 'شمس وهوا وبرد، قطعة واحدة بتنفع كل المواسم', q: 'neck gaiter buff fishing' }
    ] },
    { id: 'dry', label: '💧 ضد الماء', items: [
      { t: 'شنطة ضد الماء', i: '🎒', w: 'تحمي الموبايل والمحفظة من الرذاذ والموج', q: 'waterproof dry bag 10L' },
      { t: 'جراب موبايل ضد الماء', i: '📱', w: 'تصوّر وتتواصل من غير قلق', q: 'waterproof phone pouch' },
      { t: 'محفظة ضد الماء', i: '👛', w: 'للمفاتيح والفلوس والكروت', q: 'waterproof wallet keys pouch' }
    ] },
    { id: 'extra', label: '✨ إضافات', items: [
      { t: 'كشاف رأس', i: '🔦', w: 'ليدين حرّتين للصيد بالليل', q: 'headlamp rechargeable' },
      { t: 'جاكيت نجاة', i: '🦺', w: 'للصيد من الحواجز أو المراكب', q: 'life jacket adult' },
      { t: 'كرسي صيد قابل للطي', i: '🪑', w: 'راحة لو الجلسة هتطول', q: 'folding fishing chair' },
      { t: 'حامل سنارة', i: '📍', w: 'يسيب إيدك وانت مستني', q: 'fishing rod holder' },
      { t: 'ماسك سمك وميزان', i: '⚖️', w: 'مسكة آمنة وقياس للصيدة', q: 'fish lip gripper scale' },
      { t: 'ترمس', i: '☕', w: 'مشروب سخن في ليالي الشتا', q: 'vacuum flask thermos' },
      { t: 'شنطة إسعافات', i: '🩹', w: 'جروح الصنانير والصخور', q: 'first aid kit small' }
    ] }
  ];
  var FEATURED_DEFAULT = [
    { icon: '🔗', title: 'وصلات وسويفل صيد', note: 'قطعة صغيرة بتفرق: بتمنع لف الخيط وتخليك تبدّل الطُعم بسرعة. مناسبة للمبتدئين.', asin: 'B0BZ4FYZKM' },
    { icon: '✂️', title: 'مقص وبنسة صيد', note: 'أداة بسيطة بتوفر عليك وقت وتحميك من الصنارة وانت بتفكها.', q: 'fishing pliers scissors' }
  ];

  var SAFETY = [
    'شوف حالة البحر قبل ما تتحرك. لو الصفحة بتقول "خطر" يبقى سيب الحواجز والصخور.',
    'ماتديش ضهرك للبحر على الصخور. موجة واحدة أكبر من اللي قبلها كفاية.',
    'ما تنزلش الصخور المبلولة أو المغطاة بالطحالب. الأرض هناك زي الصابون.',
    'الصيد بالليل: ماتروحش لوحدك، وخد كشاف وبطارية بديلة، وقول لحد انت فين.',
    'خد جاكيت نجاة لو هتصطاد من حاجز أو مركب، حتى لو بتعرف تعوم.',
    'لو حد وقع في المية: ماتنزلش وراه. رنّ على الإسعاف والنجدة وارمي له حاجة تطفو.',
    'خد ماية وأكل خفيف وشاحن. وفي الصيف خد قبعة، وفي الشتا جاكيت ما بتتبلّلش.',
    'خد بالك من الصنانير: اقفل السنارة قبل ما تتحرك، وخبّي الأطقم الحادة بعيد عن الأطفال.'
  ];
  var RULES = [
    'ممنوع الصيد بالمتفجرات أو السم أو الكهرباء. ده جريمة وبيدمر البحر.',
    'ارجع الأسماك الصغيرة للمية بهدوء بإيدك المبلولة، وماتلمسش الخياشيم.',
    'التزم بالمواسم والمقاسات والتراخيص اللي تحددها الجهات المختصة (هيئة الثروة السمكية والمحافظة). القوانين بتتغير فاتأكد بنفسك.',
    'ابعد عن المناطق العسكرية والموانئ المؤمّنة والأماكن اللي مكتوب فيها ممنوع الصيد أو التصوير.',
    'نضّف مكانك قبل ما تمشي: الخيوط والشباك البلاستيك بتقتل طيور وأسماك.',
    'احترم الصياد اللي جنبك: ماتحطش خيطك على خيطه، وسيب مسافة معقولة.'
  ];

  var FAQ = [
    ['الصفحة دي بتتحدث إزاي؟', 'بنجيب بيانات الطقس والأمواج من خدمة Open-Meteo كل ما حد يفتح الصفحة، وبنحسب عليها حالة البحر وتقدير أفضل وقت للصيد. مفيش حاجة بتتكتب بإيد حد.'],
    ['إيه معنى "خطر" و"احترس"؟', 'بنقارن ارتفاع الموج وسرعة الهبّات بحدود عامة للصيد من الحواجز والصخور. دي مش نشرة رسمية. لو البحر شكله عالي قدامك، صدّق عينيك قبل أي رقم.'],
    ['ليه نجوم "أفضل وقت" مجرد تقدير؟', 'لأن الصيد بيتأثر بعوامل كتير مش بتتقاس: نوع السمك، وكمية الطُعم الطبيعي، والحركة في المكان. التقدير مبني على خبرة عامة (الفجر والغروب، الضغط، الموج، القمر).'],
    ['أماكن الصيد دي قانونية كلها؟', 'الصفحة بتعرض أماكن معروفة بس، ومش بتحدد إيه المسموح. كل منطقة ليها تعليماتها. اسأل أهل المكان والحراسة قبل ما تصطاد.'],
    ['ليه الأمواج بتختلف عن اللي أنا شايفه؟', 'نماذج الأمواج بتقدّر الحالة على شبكة حوالي ٨ كم، فدقتها قرب الشاطئ محدودة، والحواجز والخلجان بتغيّر الموج محلياً. اعتبرها اتجاه عام.'],
    ['إزاي أضيف مكان أو معلومة؟', 'ادخل الجروب واكتب اقتراحك، وهنضيفه في التحديث الجاي.']
  ];

  /* نصايح اليوم (بتتبدل كل يوم) */
  var TIPS = [
    'الفجر وأول ساعة بعد الشروق من أحسن أوقات اليوم. ولو السما غيم، السمك بيفضل يتغذى أطول.',
    'الموج الخفيف بيحرّك الطعام ويقرّب السمك من الصخور، لكن لو عدّى متر ونص، سيبها.',
    'غيّر الطُعم قبل ما تغيّر المكان. لو ٢٠ دقيقة من غير نقرة، جرّب طُعم أو عمق مختلف.',
    'فلوروكربون رفيع في آخر الشعرة بيزوّد النقرات في المياه الصافية.',
    'بعد النوّة بيوم أو اتنين والمية لسه عكرة شوية، غالباً بتبقى فرصة كويسة للقاروص.',
    'ماتديش ضهرك للبحر على الصخور. موجة واحدة غلط تكفي.',
    'اربط الرصاصة بخيط أضعف شوية من الخيط الرئيسي: لو علقت في الصخر، تقطع الرصاصة وتحافظ على الطقم.',
    'الجمبري الطازج بيفرق كتير عن المجمّد، خصوصاً مع الدنيس.',
    'الحذاء المانع للانزلاق أهم من أغلى بكرة.',
    'الصبر نص الصيدة: افحص الطُعم كل ربع ساعة وماتسيبش الخيط مرخي.',
    'الريح الشمالية الغربية القوية بتكسّر الموج على الكورنيش. تابع اتجاه الموج مش ارتفاعه بس.',
    'لو بتصطاد بالليل، خلّي كشاف الرأس بضوء أحمر لو متاح. الضوء الأبيض القوي بيخوّف السمك القريب.',
    'اتعلم عقدة واحدة كويس، زي البالومار، أحسن من خمس عقد غلط.',
    'خد معاك ماية وأكل خفيف وشاحن. وصيد الليل ماتروحش له لوحدك.',
    'اظبط فرامل البكرة (الدراج) قبل الرمية. السمكة لما تسحب، سيب الفرامل تشتغل ماتلفّش بالعافية.',
    'لو مفيش نقرة، اسأل أقرب صياد قاعد من بدري. معلومة المكان عنده.',
    'ابعد عن المناطق المؤمّنة والعسكرية والتزم بتعليمات الأمن.',
    'جرّب أول ساعتين بعد الغروب: كتير من الصيادين بيعتبروها من أفضل الأوقات في الصيف.',
    'ارجع السمك الصغير بهدوء بإيد مبلولة، وماتلمسش الخياشيم.',
    'الضفيرة PE قوية وحساسة، لكن لازم معاها شعرة فلوروكربون عشان الصخور ما تقطعهاش.',
    'النقرة الخفيفة السريعة غالباً سمك صغير. استنى شوية قبل الشد.',
    'في أيام الخماسين الجو بيبقى حار ومغبّر: اشرب ماية كتير وخد استراحات.',
    'مصبّات الصرف بتجمع أسماك صغيرة وده بيجذب القاروص، بس اتأكد إن المكان آمن ومسموح.',
    'قبل أي خروجة: شوف التوقعات هنا، وبلّغ حد إنت رايح فين.',
    'الدنيس والمرجان بيحبوا الطُعم القريب من القاع، والقاروص غالباً بيهاجم في النص وعلى السطح.',
    'الحر الشديد بيقلّل نشاط السمك: الصبح بدري أو بعد العصر أنسب.',
    'اغسل عدّتك بمية حلوة بعد الخروجة. ملح البحر بياكل البكرات والصنانير.',
    'نضّف مكانك قبل ما تمشي: الخيوط البلاستيك خطر على الطيور والأسماك.',
    'لو شايف مية عكرة جداً بعد نوّة قوية، استنى شوية: الصيد هيتحسن لما تهدى شوية.',
    'الصيد مش بس سمك. هو هدوء وصحبة، فنضّف وراك وخلّي المكان نضيف لحد بعدك.'
  ];

  /* موسم الشهر */
  var SEASONS = [
    ['يناير', 'شتا وبرد وموج. النوّات بتكتر، والصيد من الحواجز خطر. أحسن وقت للقاروص والدنيس في الأيام الهادية بعد النوّة، وبالفجر وبالليل.'],
    ['فبراير', 'لسه شتا ونوّات متقطّعة. السبيط غالباً بيكون ظاهر بالليل. راقب الموج كل يوم.'],
    ['مارس', 'بداية تحسّن الجو، لكن مفاجآت الرياح بتفضل. الدنيس والمرجان والبوري ممكن يتحركوا قرب الصخور.'],
    ['أبريل', 'بحر أهدى غالباً. ناس كتير بترجع للصيد. جرّب الفجر وبعد الغروب.'],
    ['مايو', 'جو معتدل وبحر هادي في الغالب. وقت حلو للقاع والفلوت، وفرصة للدنيس والشرغوش.'],
    ['يونيو', 'بداية الصيف: المية بتدفى، والصيد بيكون أحسن في الصبح بدري وبعد الغروب.'],
    ['يوليو', 'حر وزحمة مصطافين. الصيد الأفضل بالليل أو الفجر وبعيد عن السباحة.'],
    ['أغسطس', 'أعلى حرارة. السمك بيتحرك أعمق في النهار. الصبر والتوقيت أهم من أي طُعم.'],
    ['سبتمبر', 'بداية الاعتدال. فترة حلوة للدنيس والقاروص مع هدوء البحر، وبتبدأ النوّات المبكرة.'],
    ['أكتوبر', 'خريف معتدل. جو مناسب وفرص كويسة قرب الحواجز. راقب الرياح.'],
    ['نوفمبر', 'بداية النوّات والموج العالي. الصيد ممكن يكون ممتاز بعد النوّة، لكن السلامة أولاً.'],
    ['ديسمبر', 'شتا ونوّات وبحر عالي. اختار الأيام الهادية وماتخاطرش بالصخور.']
  ];

  /* ------------------------------------------------------------------ وقت القاهرة */
  var cairoFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
  });
  function cairoParts() {
    var o = {};
    cairoFmt.formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    return o;
  }
  function cairoHourKey() {
    var p = cairoParts();
    return p.year + '-' + p.month + '-' + p.day + 'T' + p.hour + ':00';
  }
  function cairoMinutes() {
    var p = cairoParts();
    return parseInt(p.hour, 10) * 60 + parseInt(p.minute, 10);
  }
  function minutesOf(iso) { // "YYYY-MM-DDTHH:MM"
    if (!iso) return null;
    var m = /T(\d{2}):(\d{2})/.exec(iso);
    return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : null;
  }
  function fmtClock(mins) {
    mins = ((mins % 1440) + 1440) % 1440;
    var h = Math.floor(mins / 60), m = mins % 60;
    var suffix = h < 12 ? 'ص' : 'م';
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ':' + (m < 10 ? '0' + m : m) + ' ' + suffix;
  }
  function fmtHour(iso) {
    var m = minutesOf(iso);
    if (m === null) return '';
    var h = Math.floor(m / 60), suffix = h < 12 ? 'ص' : 'م';
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ' ' + suffix;
  }
  var DAYNAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function dayLabel(isoDate, idx) {
    if (idx === 0) return 'النهاردة';
    if (idx === 1) return 'بكرة';
    var d = new Date(isoDate + 'T12:00:00Z');
    return DAYNAMES[d.getUTCDay()];
  }

  /* ------------------------------------------------------------------ القمر */
  function moonInfo(date) {
    var syn = 29.530588853;
    var ref = Date.UTC(2000, 0, 6, 18, 14);
    var days = (date.getTime() - ref) / 86400000;
    var age = ((days % syn) + syn) % syn;
    var frac = age / syn;
    var illum = (1 - Math.cos(2 * Math.PI * frac)) / 2;
    var name;
    if (age < 1.85) name = 'محاق';
    else if (age < 5.54) name = 'هلال متزايد';
    else if (age < 9.23) name = 'تربيع أول';
    else if (age < 12.92) name = 'أحدب متزايد';
    else if (age < 16.61) name = 'بدر';
    else if (age < 20.3) name = 'أحدب متناقص';
    else if (age < 23.99) name = 'تربيع أخير';
    else if (age < 27.68) name = 'هلال متناقص';
    else name = 'محاق';
    var strong = (age < 2.5 || age > 27 || (age > 13.2 && age < 16.3));
    return { age: age, frac: frac, illum: illum, name: name, strong: strong };
  }
  function moonSVG(frac) {
    var r = 40, cx = 50, cy = 50;
    var k = Math.cos(2 * Math.PI * frac);
    var rx = Math.abs(k) * r;
    var waxing = frac < 0.5;
    var s1 = waxing ? 1 : 0;
    var s2;
    if (waxing) s2 = k > 0 ? 0 : 1; else s2 = k > 0 ? 1 : 0;
    var lit = 'M ' + cx + ' ' + (cy - r) +
      ' A ' + r + ' ' + r + ' 0 0 ' + s1 + ' ' + cx + ' ' + (cy + r) +
      ' A ' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + s2 + ' ' + cx + ' ' + (cy - r) + ' Z';
    return '<svg viewBox="0 0 100 100" width="84" height="84" role="img" aria-label="شكل القمر الآن">' +
      '<circle cx="50" cy="50" r="40" fill="#14303d" stroke="rgba(234,247,245,.25)"/>' +
      '<path d="' + lit + '" fill="#F4EBC8"/></svg>';
  }

  /* ------------------------------------------------------------------ حساب الحالة */
  function safetyLevel(wave, gust) {
    var lvl = 0;
    if (wave !== null && wave !== undefined) {
      if (wave >= 1.2) lvl = Math.max(lvl, 2); else if (wave >= 0.7) lvl = Math.max(lvl, 1);
    }
    if (gust !== null && gust !== undefined) {
      if (gust >= 45) lvl = Math.max(lvl, 2); else if (gust >= 30) lvl = Math.max(lvl, 1);
    }
    return lvl;
  }
  var SAFETY_TEXT = [
    ['البحر مناسب', 'الموج والهبّات في الحدود المعتادة. التزم بالحذر العادي.'],
    ['احترس', 'موج أو رياح أعلى من المعتاد. ابعد عن حواف الحواجز والصخور المبلولة.'],
    ['خطر: ماتصطادش من الصخور', 'الموج أو الهبّات عالية. الصيد من الحواجز والصخور مش آمن دلوقتي.']
  ];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function computeOutlook(ctx) {
    var s = 2.5, reasons = [];
    var w = ctx.wave, wind = ctx.wind, trend = ctx.trend, moon = ctx.moon;
    if (ctx.safety === 2) {
      return { score: 1, reasons: ['البحر خطر دلوقتي: الأولوية للسلامة قبل السمك.'], blocked: true };
    }
    if (trend !== null) {
      if (trend <= -0.5 && trend >= -3) { s += 1; reasons.push('الضغط بينزل تدريجياً: ده غالباً بينشّط السمك.'); }
      else if (trend < -3) { reasons.push('الضغط بينزل بسرعة: ممكن يكون في تغيّر جوي قريب. احترس.'); }
      else if (trend > 3) { s -= 0.5; reasons.push('الضغط بيطلع بسرعة: السمك ساعات بيهدى بعد التغيّر.'); }
      else { reasons.push('الضغط مستقر.'); }
    }
    if (w !== null) {
      if (w >= 0.3 && w <= 0.9) { s += 0.5; reasons.push('موج خفيف بيحرّك الطعام: كويس.'); }
      else if (w < 0.2) { s -= 0.5; reasons.push('البحر ساكن جداً: السمك ممكن يبقى حذر.'); }
      else if (w > 0.9) { s -= 0.5; reasons.push('الموج عالي شوية: الصيد أصعب.'); }
    }
    if (wind !== null) {
      if (wind >= 8 && wind <= 22) { s += 0.5; reasons.push('رياح معتدلة تساعد على الرمي والحركة.'); }
      else if (wind > 30) { s -= 1; reasons.push('الرياح قوية: صعبة على الرمي والخيط.'); }
    }
    if (ctx.nearDawnDusk) { s += 1; reasons.push('إحنا في فترة الفجر أو الغروب: من أنشط أوقات السمك.'); }
    if (moon && moon.strong) { s += 0.5; reasons.push('القمر قريب من المحاق أو البدر: كتير من الصيادين بيلاحظوا نشاط أعلى.'); }
    if (ctx.safety === 1) {
      s = Math.min(s, 3.5);
      reasons.push('الموج أو الرياح أعلى من المعتاد: اشتغل بحذر.');
    }
    s = Math.round(clamp(s, 1, 5) * 2) / 2;
    return { score: s, reasons: reasons, blocked: false };
  }
  function starsHTML(score) {
    var full = Math.floor(score), half = (score - full) >= 0.5, out = '';
    for (var i = 1; i <= 5; i++) {
      if (i <= full) out += '★';
      else if (i === full + 1 && half) out += '<span class="half">★</span>';
      else out += '<span class="off">★</span>';
    }
    return out;
  }
  var OUTLOOK_TEXT = function (s) { return s >= 4 ? 'فرصة ممتازة' : s >= 3 ? 'فرصة جيدة' : s >= 2 ? 'فرصة متوسطة' : 'فرصة ضعيفة'; };

  /* ------------------------------------------------------------------ جلب البيانات */
  var state = { spot: null, data: null, loading: false };

  function fetchJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  function loadSpot(spot, force) {
    state.spot = spot;
    var cacheKey = 'fw_' + spot.id;
    var cached = null;
    try { cached = JSON.parse(store(cacheKey) || 'null'); } catch (e) { cached = null; }
    var fresh = cached && (Date.now() - cached.t) < 30 * 60 * 1000;
    if (fresh && !force) { state.data = cached; renderAll(false); return; }

    $('#nowCard').innerHTML = '<div class="loading">⏳ بنحمّل حالة البحر…</div>';
    var wUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + spot.lat + '&longitude=' + spot.lon +
      '&hourly=temperature_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,surface_pressure,precipitation_probability,cloud_cover' +
      '&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min,wind_gusts_10m_max' +
      '&timezone=Africa%2FCairo&forecast_days=7&wind_speed_unit=kmh';
    var mUrl = 'https://marine-api.open-meteo.com/v1/marine?latitude=' + spot.lat + '&longitude=' + spot.lon +
      '&hourly=wave_height,wave_direction,wave_period,sea_surface_temperature' +
      '&daily=wave_height_max&timezone=Africa%2FCairo&forecast_days=7';
    var pw = fetchJSON(wUrl);
    var pm = fetchJSON(mUrl).catch(function () { return null; });
    Promise.all([pw, pm]).then(function (res) {
      var obj = { t: Date.now(), w: res[0], m: res[1] };
      store(cacheKey, JSON.stringify(obj));
      state.data = obj;
      renderAll(false);
    }).catch(function () {
      if (cached) { state.data = cached; renderAll(true); }
      else { state.data = null; renderError(); }
    });
  }

  function at(arr, i) {
    if (!arr) return null;
    var v = arr[i];
    return (v === undefined || v === null) ? null : v;
  }
  function round1(v) { return v === null ? null : Math.round(v * 10) / 10; }
  function f1(v) { return v === null ? '—' : v.toFixed(1); }

  function indexFor(times) {
    if (!times) return 0;
    var i = times.indexOf(cairoHourKey());
    return i < 0 ? 0 : i;
  }

  function buildModel() {
    var d = state.data; if (!d || !d.w) return null;
    var h = d.w.hourly, dly = d.w.daily;
    var mh = d.m && d.m.hourly ? d.m.hourly : null;
    var iw = indexFor(h.time);
    var im = mh ? indexFor(mh.time) : 0;
    var wave = mh ? round1(at(mh.wave_height, im)) : null;
    var model = {
      iw: iw, im: im,
      temp: round1(at(h.temperature_2m, iw)),
      wind: round1(at(h.wind_speed_10m, iw)),
      gust: round1(at(h.wind_gusts_10m, iw)),
      windDir: at(h.wind_direction_10m, iw),
      pressure: at(h.surface_pressure, iw),
      pressure3: iw >= 3 ? at(h.surface_pressure, iw - 3) : null,
      rain: at(h.precipitation_probability, iw),
      cloud: at(h.cloud_cover, iw),
      wave: wave,
      wavePeriod: mh ? round1(at(mh.wave_period, im)) : null,
      sea: mh ? round1(at(mh.sea_surface_temperature, im)) : null,
      sunrise: dly ? at(dly.sunrise, 0) : null,
      sunset: dly ? at(dly.sunset, 0) : null
    };
    model.trend = (model.pressure !== null && model.pressure3 !== null) ? (model.pressure - model.pressure3) : null;
    model.safety = safetyLevel(model.wave, model.gust);
    return model;
  }

  /* ------------------------------------------------------------------ عرض */
  function renderError() {
    var c = $('#nowCard');
    c.innerHTML = '<div class="loading">⚠️ تعذّر تحميل بيانات الطقس دلوقتي.<br><small>اتأكد من النت وجرّب تاني.</small><br></div>';
    var b = el('button', 'btn ghost retry', '🔄 جرّب تاني');
    b.type = 'button';
    b.addEventListener('click', function () { loadSpot(state.spot, true); });
    c.appendChild(b);
    $('#hourly').innerHTML = '';
    $('#daily').innerHTML = '';
  }

  function renderAll(stale) {
    var m = buildModel();
    if (!m) { renderError(); return; }
    renderNow(m, stale);
    renderHourly(m);
    renderDaily();
  }

  function metric(lbl, val, sub) {
    return '<div class="metric"><div class="lbl">' + lbl + '</div><div class="val">' + val + '</div>' +
      (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div>';
  }

  function renderNow(m, stale) {
    var moon = moonInfo(new Date());
    var nowMin = cairoMinutes();
    var sr = minutesOf(m.sunrise), ss = minutesOf(m.sunset);
    var near = false;
    if (sr !== null && Math.abs(nowMin - sr) <= 75) near = true;
    if (ss !== null && Math.abs(nowMin - ss) <= 75) near = true;
    var out = computeOutlook({ wave: m.wave, wind: m.wind, trend: m.trend, moon: moon, safety: m.safety, nearDawnDusk: near });

    var st = SAFETY_TEXT[m.safety];
    var html = '<div class="status s' + m.safety + '"><span class="dot"></span><div>' + st[0] +
      '<small>' + st[1] + (m.wave === null ? ' (بيانات الأمواج غير متاحة حالياً، الحكم من الرياح بس.)' : '') + '</small></div></div>';

    var trendTxt = '';
    if (m.trend !== null) {
      trendTxt = m.trend <= -0.5 ? '↓ بينزل' : m.trend >= 0.5 ? '↑ بيطلع' : '→ مستقر';
    }
    html += '<div class="metrics">' +
      metric('ارتفاع الموج', m.wave !== null ? f1(m.wave) + ' م' : '—', m.wavePeriod !== null ? 'الفترة ' + f1(m.wavePeriod) + ' ث' : 'غير متاح') +
      metric('الرياح', m.wind !== null ? Math.round(m.wind) + ' كم/س' : '—', 'رياح ' + dirName(m.windDir) + (m.gust !== null ? ' · هبّات ' + Math.round(m.gust) : '')) +
      metric('حرارة الهواء', m.temp !== null ? Math.round(m.temp) + '°' : '—', m.sea !== null ? 'المية ' + Math.round(m.sea) + '°' : '') +
      metric('الضغط', m.pressure !== null ? Math.round(m.pressure) + ' هكتوباسكال' : '—', trendTxt) +
      metric('احتمال المطر', m.rain !== null ? Math.round(m.rain) + '%' : '—', '') +
      metric('الغيوم', m.cloud !== null ? Math.round(m.cloud) + '%' : '—', '') +
      '</div>';

    html += '<div class="outlook"><b>تقدير فرصة الصيد دلوقتي</b><br>' +
      (out.blocked ? '' : '<span class="stars" aria-label="' + out.score + ' من 5">' + starsHTML(out.score) + '</span> ') +
      '<b>' + (out.blocked ? '⛔ غير مناسب الآن' : OUTLOOK_TEXT(out.score)) + '</b>' +
      '<ul class="reasons">' + out.reasons.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>';

    if (sr !== null && ss !== null) {
      html += '<div class="windows"><div class="win">🌅 فجر وشروق: من ' + fmtClock(sr - 60) + ' إلى ' + fmtClock(sr + 90) + '</div>' +
        '<div class="win">🌇 غروب: من ' + fmtClock(ss - 90) + ' إلى ' + fmtClock(ss + 60) + '</div></div>';
    }
    html += '<p class="small muted">تقدير استرشادي مبني على خبرة عامة، مش ضمان صيد.</p></div>';
    if (stale) html += '<p class="stale">⚠️ مفيش نت دلوقتي، ده آخر تحديث محفوظ.</p>';
    var upd = new Date(state.data.t);
    html += '<p class="small muted">آخر تحديث: ' + fmtClock(upd.getHours() * 60 + upd.getMinutes()) + '</p>';

    var card = $('#nowCard');
    card.innerHTML = html;
    var rb = el('button', 'btn ghost retry', '🔄 تحديث');
    rb.type = 'button';
    rb.addEventListener('click', function () { loadSpot(state.spot, true); });
    card.appendChild(rb);
    renderBest(m, sr, ss, nowMin);
  }

  /* أحسن وقت النهاردة: أقرب نافذة فجر/غروب مع مراعاة حالة البحر */
  function renderBest(m, sr, ss, nowMin) {
    var box = $('#bestHour');
    if (!box) return;
    if (sr === null || ss === null) { box.hidden = true; return; }
    var dawn = [sr - 60, sr + 90], dusk = [ss - 90, ss + 60];
    var pick, label, inside = false, tomorrow = false;
    if (nowMin <= dawn[1]) { pick = dawn; label = 'الفجر والشروق'; inside = nowMin >= dawn[0]; }
    else if (nowMin <= dusk[1]) { pick = dusk; label = 'الغروب'; inside = nowMin >= dusk[0]; }
    else { pick = dawn; label = 'فجر بكرة'; tomorrow = true; }
    var when = 'من ' + fmtClock(pick[0]) + ' إلى ' + fmtClock(pick[1]);
    var html, cls = 'best';
    if (m.safety === 2) {
      cls += ' bad';
      html = '<b>⏰ أحسن وقت النهاردة</b><p>البحر خطر دلوقتي، فالأحسن تأجّل الصيد من الحواجز والصخور وتشوف توقعات بكرة.</p>';
    } else {
      html = '<b>⏰ أحسن وقت النهاردة</b><p><strong>' + label + '</strong> ' + when +
        (inside ? ' · <em>إحنا جواه دلوقتي</em>' : '') + '</p>' +
        '<small>' + (m.safety === 1 ? 'البحر مش هادي، اصطاد بحذر وبعيد عن الحواجز العالية. ' : '') +
        'الفجر والغروب غالباً أنشط أوقات السمك.</small>';
    }
    box.className = cls;
    box.innerHTML = html;
    box.hidden = false;
  }

  function renderHourly(m) {
    var d = state.data, h = d.w.hourly, mh = d.m && d.m.hourly ? d.m.hourly : null;
    var wrap = $('#hourly');
    wrap.innerHTML = '';
    for (var k = 0; k < 24; k += 3) {
      var i = m.iw + k;
      if (!h.time[i]) break;
      var im = mh ? m.im + k : null;
      var wave = (mh && mh.wave_height) ? round1(at(mh.wave_height, im)) : null;
      var gust = round1(at(h.wind_gusts_10m, i));
      var lv = safetyLevel(wave, gust);
      var card = el('div', 'hr',
        '<div class="t">' + (k === 0 ? 'الآن' : fmtHour(h.time[i])) + '</div>' +
        '<div>🌊 ' + (wave !== null ? f1(wave) + ' م' : '—') + '</div>' +
        '<div>💨 ' + (gust !== null ? Math.round(gust) : '—') + ' كم/س</div>' +
        '<div>🌡 ' + (at(h.temperature_2m, i) !== null ? Math.round(at(h.temperature_2m, i)) + '°' : '—') + '</div>' +
        '<div class="bar s' + lv + '"></div>');
      wrap.appendChild(card);
    }
  }

  function renderDaily() {
    var d = state.data, dly = d.w.daily, md = d.m && d.m.daily ? d.m.daily : null;
    var wrap = $('#daily');
    wrap.innerHTML = '';
    if (!dly || !dly.time) return;
    for (var i = 0; i < dly.time.length; i++) {
      var wave = md ? round1(at(md.wave_height_max, i)) : null;
      var gust = round1(at(dly.wind_gusts_10m_max, i));
      var lv = safetyLevel(wave, gust);
      var tmax = at(dly.temperature_2m_max, i), tmin = at(dly.temperature_2m_min, i);
      var row = el('div', 'day',
        '<div class="d">' + dayLabel(dly.time[i], i) + '</div>' +
        '<div class="m">🌊 ' + (wave !== null ? f1(wave) + ' م' : '—') + ' · 💨 ' + (gust !== null ? Math.round(gust) : '—') +
        ' · 🌡 ' + (tmin !== null ? Math.round(tmin) : '—') + '–' + (tmax !== null ? Math.round(tmax) : '—') + '°</div>' +
        '<div><span class="dot s' + lv + '" title="' + SAFETY_TEXT[lv][0] + '"></span></div>');
      wrap.appendChild(row);
    }
  }

  /* ------------------------------------------------------------------ أجزاء ثابتة */
  function renderChips() {
    var wrap = $('#spotChips');
    SPOTS.forEach(function (sp) {
      var b = el('button', 'chip');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.dataset.id = sp.id;
      b.textContent = sp.name;
      b.addEventListener('click', function () {
        store('fw_spot', sp.id);
        markChip(sp.id);
        loadSpot(sp, false);
      });
      wrap.appendChild(b);
    });
  }
  function markChip(id) {
    var chips = document.querySelectorAll('.chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].setAttribute('aria-selected', chips[i].dataset.id === id ? 'true' : 'false');
    }
  }

  function renderStatic() {
    var fl = $('#fishList');
    FISH.forEach(function (f) {
      fl.appendChild(el('div', 'card',
        '<h3>' + f.e + ' ' + f.name + '</h3>' +
        '<div class="kv"><b>بتلاقيه فين:</b> ' + f.where + '</div>' +
        '<div class="kv"><b>الطُعم:</b> ' + f.bait + '</div>' +
        '<div class="kv"><b>الأسلوب:</b> ' + f.method + '</div>' +
        '<div class="kv"><b>سر الصنعة:</b> ' + f.tip + '</div>'));
    });
    var sl = $('#spotList');
    SPOTS.forEach(function (s) {
      sl.appendChild(el('div', 'card',
        '<h3>📍 ' + s.name + '</h3>' +
        '<span class="tag">' + s.type + '</span>' +
        '<p>' + s.desc + '</p>' +
        '<div class="kv"><b>المستهدف:</b> ' + s.target + '</div>' +
        '<div class="kv"><b>ملاحظة:</b> ' + s.note + '</div>'));
    });
    sl.appendChild(el('p', 'small muted', 'ملاحظات عامة من خبرة الصيادين. الأحوال والتعليمات بتتغير حسب الموسم والمكان، فاسأل أهل المكان وماتعتمدش عليها لوحدها.'));
    var tl = $('#techList');
    TECH.forEach(function (t) {
      tl.appendChild(el('div', 'card',
        '<h3>' + t.title + '</h3><ul>' + t.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'));
    });
    $('#safetyList').innerHTML = SAFETY.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    $('#rulesList').innerHTML = RULES.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    var faq = $('#faqList');
    FAQ.forEach(function (q) {
      var d = el('details');
      d.appendChild(el('summary', null, q[0]));
      d.appendChild(el('p', null, q[1]));
      faq.appendChild(d);
    });
    renderGear();
  }

  function amazonUrl(g) {
    var tag = (C.amazonTag || '').trim();
    var dom = (C.amazonDomain || 'www.amazon.eg').trim();
    var t = tag ? 'tag=' + encodeURIComponent(tag) : '';
    if (g.url) {
      return g.url + (t ? (g.url.indexOf('?') >= 0 ? '&' : '?') + t : '');
    }
    if (g.asin) return 'https://' + dom + '/dp/' + encodeURIComponent(g.asin) + (t ? '?' + t : '');
    return 'https://' + dom + '/s?k=' + encodeURIComponent(g.q || g.title || '') + (t ? '&' + t : '');
  }

  function selectGear(id, scroll) {
    var tabs = document.querySelectorAll('#gearTabs button');
    var found = false;
    Array.prototype.forEach.call(tabs, function (b) {
      var on = b.getAttribute('data-id') === id;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) found = true;
    });
    if (!found) return;
    var wrap = $('#gearList');
    wrap.innerHTML = '';
    var tab = GEAR_TABS.filter(function (t) { return t.id === id; })[0];
    tab.items.forEach(function (g) {
      var a = el('a', 'gear',
        '<div class="ic">' + g.i + '</div><b>' + g.t + '</b><span>' + g.w + '</span><em>شوف على أمازون</em>');
      a.href = amazonUrl(g);
      a.target = '_blank';
      a.rel = 'sponsored nofollow noopener';
      wrap.appendChild(a);
    });
    var note = $('#gearNote');
    if (note) {
      note.hidden = id !== 'shoes';
    }
    if (scroll) {
      var sec = $('#gear');
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderGear() {
    var tag = (C.amazonTag || '').trim();
    var box = $('#gearTabs');
    GEAR_TABS.forEach(function (t, idx) {
      var b = el('button', 'gtab', t.label);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('data-id', t.id);
      b.addEventListener('click', function () { selectGear(t.id, false); });
      box.appendChild(b);
    });
    selectGear('rod', false);

    /* اختيارات الأسبوع: من config.js لو موجودة، وإلا بتتبدّل لوحدها كل أسبوع من picks.json، وإلا الافتراضي */
    var fbox = $('#featured');
    function drawFeatured(feat) {
      if (!fbox || !feat || !feat.length) return;
      fbox.innerHTML = '';
      feat.forEach(function (f) {
        var a = el('a', 'feat',
          '<div class="ic">' + (f.icon || '⭐') + '</div><div><b>' + (f.title || '') + '</b><span>' + (f.note || '') + '</span></div>');
        a.href = amazonUrl({ url: f.url, asin: f.asin, q: f.q, title: f.title });
        a.target = '_blank';
        a.rel = 'sponsored nofollow noopener';
        fbox.appendChild(a);
      });
      $('#featuredWrap').hidden = false;
    }
    function weekIndex() {
      var p = cairoParts();
      var days = Math.floor(Date.UTC(parseInt(p.year, 10), parseInt(p.month, 10) - 1, parseInt(p.day, 10)) / 86400000);
      return Math.floor((days + 3) / 7);
    }
    function pickWeekly(data) {
      var per = Math.max(1, Math.min(4, parseInt(data.perWeek, 10) || 2));
      var pool = (data.items || []).filter(function (x) { return x && x.title && !x.paused && (x.asin || x.url || x.q); });
      if (pool.length < per) return null;
      var start = (weekIndex() * per) % pool.length, out = [];
      for (var k = 0; k < per; k++) out.push(pool[(start + k) % pool.length]);
      return out;
    }
    if (C.featured && C.featured.length) {
      drawFeatured(C.featured);
    } else {
      drawFeatured(FEATURED_DEFAULT);
      try {
        fetch('picks.json?w=' + weekIndex(), { cache: 'no-cache' })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) { var w = data && pickWeekly(data); if (w) drawFeatured(w); })
          .catch(function () { });
      } catch (e) { }
    }

    if (tag) {
      var d = $('#affDisclosure');
      d.hidden = false;
      d.textContent = 'شفافية: الروابط دي أفلييت. لو اشتريت منها بناخد عمولة صغيرة من أمازون من غير ما تدفع جنيه زيادة، وبتساعد الصفحة تفضل شغالة ومتحدّثة. بصفتنا مشاركين في برنامج Amazon Associates، قد نحصل على عمولة من المشتريات المؤهلة.';
    }
  }

  function renderMoonSeason() {
    var now = new Date();
    var m = moonInfo(now);
    $('#moonCard').innerHTML = moonSVG(m.frac) + '<div><h3>القمر: ' + m.name + '</h3>' +
      '<div class="kv">الإضاءة ' + Math.round(m.illum * 100) + '% · عمره ' + Math.round(m.age) + ' يوم</div>' +
      '<div class="small muted">' + (m.strong
        ? 'قريب من المحاق أو البدر: كتير من الصيادين بيلاحظوا نشاط أعلى وتيارات أقوى.'
        : 'مرحلة متوسطة. اعتمد أكتر على الفجر والغروب وحالة البحر.') + '</div></div>';
    var mi = parseInt(cairoParts().month, 10) - 1;
    var s = SEASONS[mi] || SEASONS[0];
    $('#seasonCard').innerHTML = '<h3>موسم ' + s[0] + '</h3><p>' + s[1] + '</p>' +
      '<p class="small muted">إرشاد عام: النوّات والمواسم بتختلف من سنة لسنة.</p>';
    var p = cairoParts();
    var start = Date.UTC(parseInt(p.year, 10), 0, 0);
    var doy = Math.floor((Date.UTC(parseInt(p.year, 10), parseInt(p.month, 10) - 1, parseInt(p.day, 10)) - start) / 86400000);
    $('#tipCard').innerHTML = '<b>💡 نصيحة النهاردة</b><p class="big">' + TIPS[doy % TIPS.length] + '</p>';
  }

  function renderCTA(target, withGear) {
    var box = $(target);
    if (!box) return;
    box.innerHTML = '';
    function add(cls, text, href, ext) {
      var a = el('a', 'btn ' + cls, text);
      a.href = href;
      if (ext !== false) { a.target = '_blank'; a.rel = 'noopener'; }
      box.appendChild(a);
    }
    if (C.groupUrl) add('fb', '👥 انضم للجروب', C.groupUrl);
    if (withGear) {
      ['rod|🎣 عدّة الصياد', 'bag|🧰 تجهيزات الرحلة'].forEach(function (x) {
        var parts = x.split('|');
        var g = el('a', 'btn amber', parts[1]);
        g.href = '#gear';
        g.addEventListener('click', function (ev) {
          ev.preventDefault();
          selectGear(parts[0], true);
        });
        box.appendChild(g);
      });
    }
    if (C.pageUrl) add('primary', '📘 صفحتنا على فيسبوك', C.pageUrl);
    var wa = String(C.whatsappNumber || '').replace(/[^0-9]/g, '');
    if (wa) add('green', '💬 واتساب', 'https://wa.me/' + wa + (C.whatsappMessage ? '?text=' + encodeURIComponent(C.whatsappMessage) : ''));
    var ph = String(C.phoneNumber || '').replace(/[^0-9+]/g, '');
    if (ph) add('ghost', '📞 اتصال', 'tel:' + ph, false);
  }

  function setupShare() {
    var b = $('#shareBtn');
    if (!b) return;
    b.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      var text = 'صفحة صيد الأسماك في الإسكندرية: طقس وأمواج وأفضل أوقات الصيد 🎣';
      if (navigator.share) {
        navigator.share({ title: C.siteName, text: text, url: url }).catch(function () { });
      } else {
        window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
      }
    });
  }


  /* ------------------------------------------------------------------ زرار المعدات العائم */
  function setupFab() {
    var fab = $('#gearFab');
    var gear = $('#gear');
    if (!fab || !gear) return;
    fab.addEventListener('click', function (ev) {
      ev.preventDefault();
      selectGear('rod', true);
    });
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop;
      var r = gear.getBoundingClientRect();
      var visible = r.top < window.innerHeight * 0.8 && r.bottom > 0;
      fab.hidden = !(y > 450 && !visible);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------ تثبيت الصفحة كتطبيق */
  function setupInstall() {
    var btn = $('#installBtn');
    var hint = $('#installHint');
    if (!btn) return;
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone;
    if (standalone) return;
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferred = e;
      btn.hidden = false;
    });
    btn.addEventListener('click', function () {
      if (deferred) {
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; btn.hidden = true; });
      } else if (hint) {
        hint.hidden = !hint.hidden;
      }
    });
    var ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) {
      btn.hidden = false;
    }
    window.addEventListener('appinstalled', function () { btn.hidden = true; });
  }

  function registerSW() {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { });
      });
    }
  }

  /* ------------------------------------------------------------------ تشغيل */
  function init() {
    $('#siteName').textContent = C.siteName;
    document.title = C.siteName + ' | طقس وأمواج وأفضل أوقات الصيد';
    $('#tagline').textContent = C.tagline;
    $('#members').textContent = C.groupMembers;
    if (C.announcement) {
      var a = $('#announce');
      a.textContent = C.announcement;
      a.hidden = false;
    }
    renderStatic();
    renderCTA('#cta', true);
    renderCTA('#cta2');
    renderMoonSeason();
    renderChips();
    setupShare();
    setupFab();
    setupInstall();
    registerSW();
    if (/^#gear-/.test(location.hash)) selectGear(location.hash.slice(6), true);

    var startId = store('fw_spot') || C.defaultSpot;
    var spot = SPOTS[0];
    for (var i = 0; i < SPOTS.length; i++) if (SPOTS[i].id === startId) spot = SPOTS[i];
    markChip(spot.id);
    loadSpot(spot, false);

    /* تحديث تلقائي لو الصفحة فضلت مفتوحة */
    setInterval(function () { if (!document.hidden && state.spot) loadSpot(state.spot, true); }, 30 * 60 * 1000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && state.data && (Date.now() - state.data.t) > 30 * 60 * 1000) loadSpot(state.spot, true);
    });
  }
  init();
})();
