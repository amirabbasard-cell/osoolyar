(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
  const PDF_NAME = '17072-ar-alvasit-fi-osolel-feghh-koli.pdf';
  const PDF_URL = new URL(`assets/${PDF_NAME}`, document.baseURI).href;
  const PDF_PAGE_COUNT = 521;
  const raw1 = window.VASIT_CONTENT;
  const raw1Extra = window.VASIT_VOLUME1_EXTRA;
  const raw2 = window.VASIT_VOLUME2;
  const runtimeError = $('#app-runtime-error');
  const faNum = n => String(n ?? '').replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = v => String(v ?? '').toLocaleLowerCase('fa').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064B-\u065F\u0670]/g,'').replace(/\s+/g,' ').trim();
  const showFatal = message => { if(runtimeError){runtimeError.hidden=false;runtimeError.textContent=message;} };
  if (!raw1 || !raw1.topics || !Array.isArray(raw1.supplementalGroups) || !Array.isArray(raw1Extra) || !raw2 || !Array.isArray(raw2.groups) || !Array.isArray(raw2.topics)) {
    showFatal('فایل‌های دادهٔ سایت بارگذاری نشده‌اند. همهٔ فایل‌های ZIP را در کنار index.html و با همین نام‌ها در ریشهٔ مخزن GitHub قرار بده.');
    return;
  }
  const v1Titles = {
    definition:'تعریف علم اصول فقه', subject:'موضوع، مسائل و غایت علم', 'principle-proof':'تفاوت مسئلهٔ اصولی و قاعدهٔ فقهی',
    'command-repetition':'دلالت امر بر تکرار یا مرّه','command-immediacy':'دلالت امر بر فور یا تراخی','amr-definition':'دلالت صیغهٔ امر بر وجوب','amr-obligation':'مبانی دلالت امر بر وجوب',
    'news-sentence':'دلالت جملهٔ خبری بر وجوب','intent-compliance':'قصد امتثال در متعلق امر','worship-conventional':'واجب تعبدی و توصلی','command-choice':'دوران مفاد صیغهٔ امر میان دو قسم',
    'nahy-meaning':'حقیقت نهی و دلالت آن','nahy-corruption':'اقتضای نهی در عبادات و معاملات','prohibition-continuity':'دلالت نهی بر دوام و تکرار',
    'concept-definition':'مفهوم و منطوق','condition-concept':'مفهوم شرط','description-concept':'مفهوم وصف و لقب','exception-concept':'مفهوم غایت',
    'general-definition':'عام و خاص','general-forms':'اقسام عام و ابزار عموم','specification':'تخصیص و مخصص متصل و منفصل','conflict-general':'نسبت عام و خاص و مسئلهٔ تخصیص',
    'absolute-definition':'مطلق و مقید','restriction':'حمل مطلق بر مقید','ambiguous-clear':'مجمل و مبین','clarification':'رفع اجمال و بیان مراد'
  };
  const flatten = raw1.supplementalGroups.flatMap(g => (g.topics||[]).map(t => ({...t,title:t.title||t.arabicTitle||t.id,groupId:g.id,groupTitle:g.title,volume:1})));
  const v1map = new Map(flatten.map(t=>[t.id,t]));
  Object.entries(raw1.topics).forEach(([id,t])=>v1map.set(id,{...t,id,title:v1Titles[id]||t.title||t.arabicTitle||id,volume:1}));
  raw1Extra.forEach(t=>v1map.set(t.id,{...t,volume:1}));
  const v1Specs = [
    {id:'v1-intro',title:'پیش‌درآمد و مبادی علم اصول',description:'تاریخ علم اصول، تعریف، موضوع، مسائل، غایت و جایگاه قواعد اصولی',ids:['history-usul','definition','subject','principle-proof']},
    {id:'v1-alfaz',title:'وضع و مباحث الفاظ',description:'وضع، اقسام آن، معنای حرفی، نشانه‌های وضع و حقیقت شرعیه',ids:['wad-definition','wad-types','letter-meaning','wad-signs','sharia-truth']},
    {id:'v1-sahih',title:'صحیح و اعم و مبحث مشتق',description:'وضع الفاظ عبادات و معاملات و صدق مشتق در فرض انقضای تلبس',ids:['sahih-amm','sahih-effects','mushtaq']},
    {id:'v1-amr',title:'مقصد اول: اوامر',description:'دلالت امر، اجزاء، مقدمات واجب و تقسیم‌های واجب',ids:['command-repetition','command-immediacy','amr-definition','amr-obligation','news-sentence','intent-compliance','worship-conventional','ijza-command','ijza-alternate','ijza-apparent','amare-vs-usul','intro-obligation','intro-conditions','conditional-obligation','suspended-obligation','reward-nonprimary-duty','anti-obligation','command-object','lesser-greater','command-choice']},
    {id:'v1-nahy',title:'مقصد دوم: نواهی',description:'دلالت نهی و اقتضای فساد در عبادات و معاملات',ids:['nahy-meaning','prohibition-continuity','union-command-prohibition','nahy-corruption']},
    {id:'v1-mafahim',title:'مقصد سوم: مفاهیم',description:'مفهوم شرط، وصف، غایت و لقب و تنبیهات آن',ids:['concept-definition','condition-concept','causes-overlap','negative-universal','description-concept','exception-concept','label-concept']},
    {id:'v1-aam-khaas',title:'مقصد چهارم: عام و خاص',description:'اقسام عموم، مخصص‌ها، اجمال مخصص و نسبت ادله',ids:['general-definition','general-forms','specification','custom-ambiguity','mukhasis-masdaq','search-before-specification','pronoun-general','concept-specification','book-single-report','specification-abrogation','oral-address','conflict-general']},
    {id:'v1-mutlaq',title:'مقصد پنجم: مطلق و مقید، مجمل و مبین',description:'مقدمات حکمت، حمل مطلق بر مقید و راه‌های رفع اجمال',ids:['absolute-definition','mutlaq-after-restriction','wisdom-prerequisites','restriction','ambiguous-clear','clarification']}
  ];
  const v1Groups = v1Specs.map(g=>({...g,topics:g.ids.map(id=>v1map.get(id)).filter(Boolean).map(t=>({...t,
    title:t.title||v1Titles[t.id]||t.arabicTitle||t.id,volume:1,groupId:g.id,groupTitle:g.title,
    bookPage:Number(t.page||1),pdfPage:Math.min(PDF_PAGE_COUNT,Number(t.page||1)+25),
    translation:t.translation||'',explanation:t.explanation||'',exam:t.exam||t.summary||[],summary:t.summary||t.exam||[],terms:t.terms||[]
  }))})).filter(g=>g.topics.length);
  const v2Map = new Map(raw2.topics.map(t=>[t.id,t]));
  const v2Groups = raw2.groups.map(g=>({...g,topics:(g.topicIds||[]).map(id=>v2Map.get(id)).filter(Boolean).map(t=>({...t,
    volume:2,groupId:g.id,groupTitle:g.title,pdfPage:Math.min(PDF_PAGE_COUNT,Number(t.page||280)),bookPage:Math.max(1,Number(t.page||280)-271),
    translation:t.translation||'',explanation:t.explanation||'',exam:t.exam||t.summary||[],summary:t.summary||t.exam||[],terms:t.terms||[]
  }))})).filter(g=>g.topics.length);
  const allGroups=[...v1Groups,...v2Groups];
  const allTopics=allGroups.flatMap(g=>g.topics);
  const topicById=new Map(allTopics.map(t=>[t.id,t]));
  const state={volume:1,activeTopicId:allTopics[0]?.id||null,activeView:'overview',tab:'explain'};
  let done=new Set();
  let currentPdfPage=0;
  let pdfHasLoaded=false;
  let pdfProbePromise=null;
  let searchIndex=[];
  try { done=new Set(JSON.parse(localStorage.getItem('vasit-progress-v2')||'[]')); } catch {}
  const groupGuides={
    'v1-intro':'در مباحث مقدماتی، نخست باید جایگاه هر اصطلاح در فرایند استنباط روشن شود: تعریف علم، موضوع مشترک مسائل، خودِ مسائل و غایت علم چهار امر جداگانه‌اند. همچنین مسئلهٔ اصولی را باید از مسئلهٔ فقهی و قاعدهٔ فقهی با معیار نقش آن در استنباط تشخیص داد.',
    'v1-alfaz':'در مباحث الفاظ، محور کار کشف رابطهٔ لفظ و معنا و تعیین ظهور عرفی است. ابتدا باید وضع، موضوع‌له و استعمال را از یکدیگر جدا کرد؛ سپس با توجه به قرینه، تبادر، صحت حمل، اطراد و سیاق، ظهور قابل استناد را شناخت. نتیجهٔ زبانی تنها وقتی در استنباط اثر دارد که مقدمات و قرائن آن احراز شود.',
    'v1-sahih':'در صحیح و اعم، مسئله صرفاً این نیست که یک عمل در خارج صحیح است یا فاسد؛ پرسش دربارهٔ گسترهٔ معنای لفظ و وضع آن است. در مشتق نیز باید ذات، مبدأ و زمان تلبس را جدا کرد و محل نزاع را به فرض انقضای مبدأ محدود ساخت. ثمرهٔ اصولی ادعایی باید مستقلاً سنجیده شود.',
    'v1-amr':'در اوامر، از ظهور صیغه و جملهٔ خبری آغاز می‌شود و سپس نوع وجوب، متعلق امر، قصد امتثال، اجزاء، مقدمهٔ واجب و اقسام واجب بررسی می‌گردد. در هر مسئله، اصلِ دلالت را از قرینه و نیز حکم واقعی را از وظیفهٔ ظاهری جدا نگه دار.',
    'v1-nahy':'در نواهی، صرف وجود نهی برای نتیجه‌گیری دربارهٔ فساد کافی نیست. باید متعلق نهی، نوع آن (مولوی تحریمی، تنزیهی یا ارشادی)، و نسبت نهی با عبادت یا معامله بررسی شود. سپس اثر هر مبنا را در صحت، فساد و امکان امتثال در همان فرض مشخص تحلیل کن.',
    'v1-mafahim':'در مفاهیم، از دلالت مطابقیِ جمله فراتر می‌رویم و بررسی می‌کنیم آیا ساختار کلام، عرفاً بر انتفای حکم هنگام انتفای قید نیز دلالت دارد یا نه. وجود شرط یا وصف به‌تنهایی مفهوم نمی‌سازد؛ باید نوع قید و قرائن انحصار یا عدم انحصار و ظهور عرفی سنجیده شود.',
    'v1-aam-khaas':'در عام و خاص، ابتدا ظهور عام و دامنهٔ شمول آن تعیین می‌شود؛ سپس مخصص متصل یا منفصل، اجمال مخصص، زمان فحص و حجیت باقی بررسی می‌شود. خلط میان «تخصیص در مراد جدی» و «مجازی‌شدن استعمال» از خطاهای رایج این فصل است.',
    'v1-mutlaq':'در مطلق و مقید، اطلاق به صرف نبودن قید در جمله ثابت نمی‌شود؛ باید مقدمات حکمت و امکان بیان قید احراز شود. پس از ورود دلیل مقید نیز وحدت حکم، موضوع، سبب و امکان جمع عرفی باید بررسی شود. در مجمل و مبین نیز جهت اجمال و قرینهٔ رافع آن دقیقاً تعیین می‌شود.',
    'v2-hujaj':'در حجج و امارات، بحث اصلی اعتبار و حدود اتکای فقیه به دلیل است. باید میان قطع، دلیل معتبر، اماره و ظن غیرمعتبر فرق گذاشت. در هر منبع، هم دلیل اعتبار و هم محدودهٔ دلالت و شرایط استناد بررسی می‌شود؛ نام‌بردن از یک منبع به‌تنهایی اثبات‌کنندهٔ حجیت هر نقل یا برداشت از آن نیست.',
    'v2-usul-amaliyya':'اصول عملی در جایی مطرح می‌شوند که دلیل اجتهادیِ معتبر برای تعیین حکم یا وظیفه در دست نیست. پیش از انتخاب اصل، باید نوع شک، وجود علم سابق، امکان احتیاط و نسبت تکلیف و مکلف‌به روشن شود. برائت، تخییر، احتیاط و استصحاب مجاری یکسان ندارند و جایگزین‌کردن بی‌ضابطهٔ یکی با دیگری خطاست.',
    'v2-taaruz':'در تعارض ادله، ابتدا باید امکان جمع عرفی بررسی شود؛ هر ناسازگاری ظاهری تعارض مستقر نیست. تعارض دو دلیل را از تزاحم دو تکلیف جدا کن: در تعارض، مشکل در مقام دلالت و حجیت دلیل‌هاست؛ در تزاحم، هر دو تکلیف می‌توانند ثابت باشند اما امتثال هم‌زمان ممکن نیست. پس از احراز تعارض مستقر، نوبت قواعد و مرجحات می‌رسد.',
    'v2-ijtihad':'در اجتهاد و تقلید، مباحث به صلاحیت استنباط، روش دستیابی به حکم یا وظیفه، و رجوع غیرمجتهد به متخصص مربوط می‌شود. باید حقیقت اجتهاد را از صرف آگاهی به چند فتوا جدا کرد و در هر مسئله، شرایط و حدود حجیت قول و عمل را مطابق تقریر متن سنجید.'
  };
  const topicFocus={
    'definition':'در تعریف علم، متن بر دو کارکرد علم اصول تکیه دارد: آماده‌سازی قواعد برای استنباط حکم شرعی و تعیین آنچه مجتهد در مقام عمل به آن می‌رسد. بنابراین تعریف نباید فقط به «قواعد استنباط» محدود شود؛ بخش مربوط به تعیین وظیفهٔ عملی نیز در موارد فقدان دلیل اجتهادی اهمیت دارد.',
    'subject':'در تقریر مؤلف، «حجت در فقه» به‌عنوان موضوع علم اصول مطرح می‌شود. مقصود از حجت، چیزی است که در مسیر استنباط یا تعیین وظیفه، منجّز یا معذّر باشد. هنگام پاسخ، موضوع علم را با غایت آن یکی نگیر: غایت، دست‌یابی به نتیجهٔ استنباط است؛ موضوع، محور مشترک گزاره‌های اصولی است.',
    'principle-proof':'برای تفکیک مسئلهٔ اصولی از قاعدهٔ فقهی، صرف کلی‌بودن قاعده کافی نیست. باید دید نتیجهٔ مستقیم قاعده بر فعل مکلف بار می‌شود یا آنکه قاعده واسطه‌ای در استنباط حکم قرار می‌گیرد. معیار کارکرد قاعده در قیاس استنباط است، نه صرفاً نام یا شکل جمله.',
    'wad-types':'چهار قسم وضع از ترکیب دو محور به دست می‌آید: عام یا خاص بودن تصور واضع از معنا، و عام یا خاص بودن موضوع‌له. در تقریر پاسخ، این دو محور را مستقل بنویس و سپس چهار خانه را پر کن؛ مهم‌ترین لغزش، یکی‌گرفتن «تصور معنا» با «موضوع‌له» است.',
    'wad-signs':'تبادر، صحت حمل و اطراد باید به‌عنوان نشانه‌های کشف وضع تحلیل شوند، نه اینکه صرف احساس شخصیِ آشنایی با یک واژه حجت شمرده شود. در تبادر باید نبود قرینه و منشأ زبانیِ انسباق بررسی شود؛ در صحت حمل نیز باید حمل حقیقی را از حمل با تسامح یا قرینه جدا کرد.',
    'sharia-truth':'در حقیقت شرعیه، محور زمانی مهم است: رواج یک معنای اصطلاحی در میان متشرعهٔ دوره‌های بعد، به‌تنهایی ثابت نمی‌کند که همان معنا در عصر شارع حقیقت شرعیه بوده است. باید زمان استعمال، نوع استعمال، قرائن و مبنای انتخاب‌شده دربارهٔ نقل یا بقای معنای لغوی بررسی شود.',
    'sahih-amm':'نزاع صحیح و اعم دربارهٔ مدلول و موضوع‌له نام عبادت‌ها و معاملات است، نه صرفاً دربارهٔ معیار فقهیِ صحت یک مصداق. در تحلیل ثمره، ابتدا مبنای وضع را تعیین کن و سپس ببین آیا تمسک به اطلاق یا اصل عملی واقعاً بر آن مبنا متوقف است یا خیر.',
    'sahih-effects':'ثمرهٔ اصولی باید نتیجه‌ای باشد که با تغییر مبنای صحیحی یا اعمی تغییر کند. بنابراین هر تفاوت فقهی، ثمرهٔ این نزاع محسوب نمی‌شود. تمسک به اطلاق، تمسک به برائت و تشخیص صدق عنوان بر مصداق، سه مسیر تحلیلی متفاوت‌اند و باید جداگانه سنجیده شوند.',
    'mushtaq':'در مشتق، نزاع در جایی پدیدار می‌شود که ذات باقی است اما مبدأ اشتقاق از آن زائل شده؛ مانند کسی که قبلاً عالم بوده و اکنون علم ندارد. صورت مسئله را با سه جزء بنویس: ذات، مبدأ و زمان تلبس. سپس بررسی کن آیا عنوان مشتق در فرض انقضای مبدأ حقیقتاً صدق می‌کند یا نه.',
    'amr-definition':'ظهور صیغهٔ امر در وجوب را از خودِ مادهٔ امر، قرائن مقامیه و استعمال‌های غیرالزامی جدا کن. پاسخ دقیق باید نشان دهد آیا وجوب از وضع، اطلاق، حکم عقل به لزوم اطاعت یا مبنای دیگری استفاده می‌شود؛ انتساب یک مبنا به مؤلف را فقط مطابق متن انجام بده.',
    'ijza-command':'در اجزاء، سه تعبیر را خلط نکن: سقوط همان امر، عدم لزوم اعاده و عدم لزوم قضا. ممکن است یک عمل نسبت به امر نخست مجزی باشد، اما پرسش دربارهٔ کفایت آن از تکلیف دیگری باقی بماند. فرض امر و زمان امتثال را دقیق مشخص کن.',
    'ijza-alternate':'در امر اضطراری، اصل انجام بدل در حال عذر با کفایت آن پس از رفع عذر دو پرسش جداست. باید از دلیل بدل فهمید آیا بدل، جانشین کامل تکلیف اختیاری شده یا فقط وظیفهٔ فعلی زمان عذر را تعیین می‌کند؛ بقای وقت و امکان تدارک نیز در فرض مسئله اثر دارد.',
    'ijza-apparent':'در امر ظاهری، عمل بر اساس اماره یا اصل انجام شده و سپس احتمال یا یقین به خلاف مطرح می‌شود. حجیت دلیل در زمان عمل را از اجزاء واقعی جدا کن؛ بعد زمان کشف خلاف و نوع حجت را لحاظ کن. صرف معذوربودن مکلف در زمان عمل، همیشه مساوی با سقوط اعاده یا قضا نیست.',
    'condition-concept':'در مفهوم شرط، باید میان ثبوت حکم در فرض وجود شرط و انتفای حکم با انتفای شرط ملازمه برقرار شود. صرف ذکر شرط برای اثبات انحصار کافی نیست؛ باید ظهور عرفی، اطلاق و قرائن رقیب سنجیده شود. تنبیهات تداخل اسباب و مسببات نیز مسئله‌ای جدا از اصل مفهوم شرط‌اند.',
    'general-forms':'عام استغراقی هر فرد را مستقلاً دربرمی‌گیرد؛ عام مجموعی افراد را به‌عنوان یک مجموعه لحاظ می‌کند؛ و عام بدلی با تحقق یکی از افراد امتثال می‌شود. این تقسیم را با تقسیم اطلاق به شمولی و بدلی مقایسه کن، اما آن دو را از حیث مبنا و موضوع یکسان فرض نکن.',
    'specification':'مخصص متصل در شکل‌گیری ظهور کلام دخالت مستقیم دارد؛ مخصص منفصل پس از انعقاد ظهور عام، دامنهٔ مراد جدی را محدود می‌کند. پس از تخصیص باید جداگانه بررسی شود که عام در باقی افراد حجت هست یا نه و آیا اجمال مخصص به آن سرایت می‌کند.',
    'wisdom-prerequisites':'مقدمات حکمت برای انعقاد اطلاق لازم‌اند: متکلم در مقام بیان باشد، امکان تقیید و ذکر قید وجود داشته باشد و قرینهٔ معتبر بر تقیید در کار نباشد. فقدان قید فقط در کنار این مقدمات ظهور اطلاقی می‌سازد؛ سکوت متکلم همیشه اطلاق‌آور نیست.',
    'restriction':'برای حمل مطلق بر مقید، وحدت حکم و نسبت قابل جمع میان دو خطاب را بررسی کن. اگر موضوع یا سبب یا حکم متفاوت باشد، صرف وجود یک قید در دلیل دیگر برای محدودکردن مطلق کافی نیست. نتیجه باید به همان فرضی محدود شود که شرایط جمع عرفی در آن احراز شده است.',
    'reason-as-evidence':'در بحث دلیل عقلی، میان حکم قطعی عقل و حدس دربارهٔ ملاکات پنهان احکام فرق بگذار. متن بر این نکته تأکید دارد که ادراک مصلحت شخصی یا ناقص، به‌تنهایی کاشف از حکم شرعی نیست؛ ادراک قطعی و عمومیِ حکم عقلی، با شرایط خودش، می‌تواند مبنای کشف ملازمه قرار گیرد.',
    'single-report':'در خبر واحد، بحث صرفاً وثاقت شخص راوی نیست؛ باید معیار حجیت و موضوع آن را مشخص کرد. در تقریر متن، سیرهٔ عقلایی و اطمینان به صدور خبر نقش محوری دارد؛ ازاین‌رو ممکن است خبر راوی غیرثقه با قرائن اطمینان‌آور پذیرفته شود و خبر راوی ثقه با قرائن خلاف، قابل اعتماد نباشد.',
    'qiyas':'در قیاس باید میان علت منصوص و علت حدسی تمایز گذاشت. انتقال حکم از اصل به فرع بر پایهٔ شباهت ظنی یا استنباط ناقص ملاک، بدون دلیل معتبر، حجت نمی‌شود. در پاسخ، نوع قیاس و دلیل اعتبار یا عدم اعتبار همان قسم را مشخص کن؛ همهٔ صورت‌های تنقیح مناط یک حکم ندارند.',
    'hadith-raf':'در حدیث رفع، نخست باید متعلق رفع و نوع «ما لا یعلمون» را تعیین کرد و سپس نسبت آن را با برائت شرعی توضیح داد. حدیث در مقام رفع مؤاخذه یا آثار قابل رفعِ امر مجهول تحلیل می‌شود؛ نباید بدون بررسی مبنا، همهٔ آثار وضعی و تکلیفی را یکسان مشمول دانست.',
    'istishab':'استصحاب بر پیوند میان یقین سابق و شک لاحق استوار است. باید وحدت موضوع و بقاء متعلق یقین را احراز کرد؛ شک در اصل حدوث، شک در بقاء و شک در مقتضی یا رافع، در تحلیل استصحاب تفاوت دارند. صرف تقدم زمانی یک علم برای جریان استصحاب کافی نیست.',
    'conflict-vs-crowding':'تعارض در مقام دلالت و حجیت دو دلیل ناسازگار مطرح می‌شود؛ تزاحم در مقام امتثال دو تکلیف ثابت است. در تعارض، باید از جمع عرفی و قواعد علاجیه سخن گفت؛ در تزاحم، قدرت، اهمیت و امکان امتثال مطرح است. تشخیص درست عنوان مسئله، مسیر پاسخ را عوض می‌کند.'
  };
  const groupDiagrams={
    'v1-intro':['تعریف و قلمرو علم','موضوع و محور مشترک','مسائل و قواعد مورد بحث','غایت: استنباط یا تعیین وظیفه'],
    'v1-alfaz':['لفظ و معنای مورد نظر','تشخیص وضع و نوع استعمال','بررسی قرینه و ظهور عرفی','استفاده از ظهور در فهم خطاب'],
    'v1-sahih':['تعیین محل نزاع','تفکیک صحیحی از اعمی','بررسی دلیل هر مبنا','سنجش ثمرهٔ اصولی'],
    'v1-amr':['صدور امر و احراز خطاب','تشخیص ظهور و قرائن','تحلیل متعلق و قیود امتثال','نتیجه: وجوب، اجزاء یا مقدمه'],
    'v1-nahy':['صدور نهی','تعیین متعلق نهی','تشخیص مولوی یا ارشادی بودن','بررسی اثر بر صحت و فساد'],
    'v1-mafahim':['تعیین منطوق قضیه','شناسایی قید: شرط، وصف یا غایت','احراز ملازمه و ظهور عرفی','اثبات یا نفی مفهوم'],
    'v1-aam-khaas':['انعقاد ظهور عام','ورود مخصص متصل یا منفصل','تعیین افراد باقی‌مانده','بررسی حجیت عام در باقی'],
    'v1-mutlaq':['خطاب مطلق','احراز مقدمات حکمت','مقایسه با دلیل مقید','بررسی وحدت حکم و موضوع','حمل یا عدم حمل مطلق بر مقید'],
    'v2-hujaj':['تعیین دلیل یا اماره','شناخت نوع حجت و موضوع آن','بررسی دلیل اعتبار','تعیین حدود حجیت و آثار'],
    'v2-usul-amaliyya':['فقدان دلیل اجتهادی معتبر','تشخیص حالت شک و سابقهٔ یقین','تعیین مجرای اصل عملی','استخراج وظیفهٔ عملی'],
    'v2-taaruz':['مواجههٔ دو دلیل','بررسی جمع عرفی','احراز تعارض مستقر','اعمال قاعده یا مرجح'],
    'v2-ijtihad':['تشخیص مسئلهٔ فقهی','گردآوری و ارزیابی ادله','اعمال قواعد اصولی','استنباط حکم یا تعیین وظیفه']
  };
  const specialDiagrams={
    'wad-types':['تصور عام + موضوع‌له عام','تصور عام + موضوع‌له خاص','تصور خاص + موضوع‌له خاص','تصور خاص + موضوع‌له عام'],
    'ijza-alternate':['وجود عذر و امر اضطراری','انجام عمل بدل','رفع عذر و بررسی وقت','سنجش اجزاء، اعاده و قضا'],
    'ijza-apparent':['وجود اماره یا اصل عملی','عمل مکلف بر طبق حجت','کشف خلاف','بررسی دلیل اجزاء و آثار آن'],
    'condition-concept':['وجود شرط و ثبوت حکم','انتفای شرط','بررسی انحصار و قرائن','نتیجه دربارهٔ انتفای حکم'],
    'single-report':['صدور خبر واحد','احراز وثوق به صدور','بررسی سیره و امضای شارع','تعیین حدود حجیت خبر'],
    'qiyas':['وجود اصل دارای حکم','فرض فرع جدید','ادعای علت مشترک','بررسی اعتبار راه کشف علت'],
    'hadith-raf':['شک در تکلیف یا موضوع','بررسی شمول «رفع»','تعیین اثر قابل رفع','نتیجه در برائت شرعی'],
    'istishab':['یقین به حالت سابق','پیدایش شک لاحق','احراز وحدت موضوع','حکم به بقاء در مقام عمل'],
    'conflict-vs-crowding':['تعارض: ناسازگاری دو دلیل','تزاحم: ناتوانی از جمع در امتثال','تشخیص محل نزاع','انتخاب قاعدهٔ متناسب']
  };
  const groupTerms={
    'v1-intro':['علم اصول','استنباط','حجت','مسئلهٔ اصولی'], 'v1-alfaz':['وضع','واضع','موضوع‌له','تبادر','قرینه'],
    'v1-sahih':['صحیحی','اعمی','مشتق','مبدأ','تلبّس'], 'v1-amr':['امر','وجوب','امتثال','اجزاء','واجب غیری'],
    'v1-nahy':['نهی مولوی','نهی ارشادی','فساد','عبادت','معامله'], 'v1-mafahim':['منطوق','مفهوم','شرط','وصف','غایت'],
    'v1-aam-khaas':['عام','خاص','مخصص متصل','مخصص منفصل','حجیت باقی'], 'v1-mutlaq':['مطلق','مقید','مقدمات حکمت','مجمل','مبین'],
    'v2-hujaj':['قطع','حجیت','اماره','خبر واحد','سیرهٔ عقلایی'], 'v2-usul-amaliyya':['برائت','تخییر','احتیاط','استصحاب','شک'],
    'v2-taaruz':['تعارض','تزاحم','جمع عرفی','مرجح'], 'v2-ijtihad':['اجتهاد','تقلید','استنباط','فتوا','حجیت']
  };
  const termDescriptions={
    'علم اصول':'دانش بررسی قواعدی که در استنباط حکم شرعی یا تعیین وظیفهٔ عملی نقش واسطه دارند.',
    'استنباط':'فرایند به‌دست‌آوردن حکم یا وظیفه از ادله و قواعد معتبر.',
    'حجت':'دلیل یا اماره‌ای که در مقام استنباط، منجّز یا معذّر شمرده می‌شود.',
    'وضع':'قرار دادن لفظ برای معنا و ایجاد رابطهٔ دلالی میان آن دو.',
    'موضوع‌له':'معنایی که لفظ برای دلالت بر آن قرار داده شده است.',
    'تبادر':'انسباق یک معنا به ذهن از شنیدن لفظ، با فرض نبود قرینهٔ صارفه.',
    'قرینه':'نشانه‌ای لفظی یا مقامی که در تعیین مراد و ظهور کلام اثر می‌گذارد.',
    'صحیحی':'قائل به وضع نام عبادات برای ماهیت صحیح و واجد شرایط معتبر.',
    'اعمی':'قائل به وضع نام عبادات برای معنایی عام‌تر از خصوص فرد صحیح.',
    'مشتق':'عنوانی که از مبدأیی گرفته شده و بر ذات حمل می‌شود، مانند عالم و ضارب.',
    'مبدأ':'معنایی که مشتق از آن ساخته می‌شود؛ مانند علم در عالم.',
    'تلبّس':'اتصاف ذات به مبدأ در زمان مورد بحث.',
    'امر':'طلب و بعث مولوی یا ساختار زبانی دال بر آن، بر اساس محل بحث.',
    'وجوب':'الزام شرعی به انجام فعل.',
    'امتثال':'انجام مأموربه بر اساس فرمان و شرایط معتبر آن.',
    'اجزاء':'کفایت امتثال از تکلیف مورد نظر و بی‌نیازی از تدارک در محدودهٔ بحث.',
    'واجب غیری':'واجبی که وجوبش به‌سبب توقف واجب دیگر بر آن مطرح می‌شود.',
    'نهی مولوی':'منع صادرشده در مقام جعل تکلیف و بیان حرمت یا کراهت.',
    'نهی ارشادی':'نهی‌ای که به حکم یا اثر وضعی، مانند فساد، راهنمایی می‌کند.',
    'فساد':'عدم ترتب اثر یا عدم تحقق صحت شرعی در موردی که اثر معتبر انتظار می‌رود.',
    'منطوق':'مدلولی که کلام به‌طور مستقیم بر آن دلالت می‌کند.',
    'مفهوم':'مدلول غیرمستقیم قضیه که از ملازمهٔ عرفیِ معتبر به دست می‌آید.',
    'شرط':'قیدی که تحقق حکم یا موضوع در ساختار قضیه به آن وابسته شده است.',
    'وصف':'قید وصفیِ ذکرشده برای موضوع یا متعلق در خطاب.',
    'غایت':'حدّ پایانی که در ساختار دلیل برای حکم یا موضوع ذکر می‌شود.',
    'عام':'لفظی که بر افراد متعدد یک عنوان به نحو شمول یا استغراق دلالت می‌کند.',
    'خاص':'دلیلی که برخی افراد یا حالات را از شمول عام خارج می‌کند.',
    'مخصص متصل':'قرینهٔ تخصیص که در همان کلام عام آمده است.',
    'مخصص منفصل':'دلیل جداگانه‌ای که پس از کلام عام، دامنهٔ مراد جدی را محدود می‌کند.',
    'مطلق':'لفظ یا خطاب فاقد قید، با فرض تحقق شرایط انعقاد اطلاق.',
    'مقید':'خطابی که موضوع یا متعلق را به قیدی خاص محدود می‌کند.',
    'مقدمات حکمت':'شرایطی که با تحقق آن‌ها سکوت متکلم از قید، ظهور در اطلاق می‌سازد.',
    'مجمل':'کلامی که مراد از جهت مورد بحث بدون قرینه روشن نیست.',
    'مبین':'کلامی که مراد از جهت مورد بحث روشن و قابل تعیین است.',
    'قطع':'یقین و انکشاف تام که در مباحث اصولی آثار خاص خود را دارد.',
    'اماره':'دلیلی ظنی که شارع یا بنای معتبر، در محدوده‌ای خاص آن را حجت قرار داده است.',
    'خبر واحد':'خبری که به حد تواتر نرسیده و اعتبار آن نیازمند دلیل حجیت است.',
    'سیرهٔ عقلایی':'روش مستقر و متعارف عقلا در زندگی و داوری‌های عقلایی.',
    'برائت':'اصل عملیِ ناظر به نفی الزامِ مشکوک در شرایط جریان آن.',
    'تخییر':'اصل یا وظیفهٔ عملی در موردی که مکلف میان چند طرفِ هم‌عرض مخیر می‌شود.',
    'احتیاط':'رعایت تکلیف محتمل به‌گونه‌ای که از مخالفت با واقع پرهیز شود.',
    'استصحاب':'حکم به بقاء حالت سابق در فرض یقین سابق و شک لاحق با تحقق شرایط.',
    'شک':'تساوی یا عدم ترجیح معرفتی نسبت به دو طرف در مورد بحث.',
    'تعارض':'ناسازگاری دو دلیل در مقام دلالت یا حجیت به‌نحوی که جمع آن‌ها ممکن نباشد.',
    'تزاحم':'ناتوانی مکلف از امتثال هم‌زمان دو تکلیف ثابت در مقام عمل.',
    'جمع عرفی':'رفع ناسازگاری ظاهری دو دلیل بر اساس فهم عرفی و قواعد تفسیر کلام.',
    'اجتهاد':'به‌کارگیری توان علمی و قواعد معتبر برای استنباط حکم یا وظیفهٔ شرعی.',
    'تقلید':'رجوع غیرمتخصص به فقیه واجد شرایط در مقام عمل، مطابق ضوابط باب تقلید.'
  };
  const sourceNotice='این توضیح، تقریر آموزشی و بازنویسی مستقل است؛ برای کشف دقیق مبنای مؤلف، ترتیب استدلال، نقل اقوال و پاورقی‌ها به صفحهٔ اصلی ارجاع‌شده مراجعه کن.';
  const getGroups=()=>state.volume==='all'?allGroups:allGroups.filter(g=>g.topics[0]?.volume===Number(state.volume));
  const getTopics=()=>getGroups().flatMap(g=>g.topics);
  const activeTopic=()=>topicById.get(state.activeTopicId)||getTopics()[0]||allTopics[0];
  const progressKey='vasit-progress-v2';
  function updateProgress(){
    const topics=getTopics(); const count=topics.filter(t=>done.has(t.id)).length; const pct=topics.length?Math.round(count/topics.length*100):0;
    $('#topic-count').textContent=`${faNum(topics.length)} عنوان`;
    $('#progress-label').textContent=`${faNum(pct)}٪`; $('#progress-fill').value=pct;
    $('#progress-detail').textContent=count?`${faNum(count)} از ${faNum(topics.length)} عنوان مطالعه شده است.`:'هنوز عنوانی علامت‌گذاری نشده است.';
  }
  function saveProgress(){try{localStorage.setItem(progressKey,JSON.stringify([...done]));}catch{}}
  function updateBreadcrumb(){
    const title=state.activeView==='reader'?(activeTopic()?.title||'شرح مباحث'):{overview:'نمای کلی',map:'نمودار جامع',summary:'خلاصهٔ کتاب',about:'دربارهٔ پروژه'}[state.activeView]||'نمای کلی';
    const vol=state.volume===2?'جلد دوم':state.volume==='all'?'هر دو جلد':'جلد اول';
    const crumb=$('#breadcrumb'); if(crumb) crumb.innerHTML=`<span id="breadcrumb-volume">${vol}</span><i>›</i><b>${esc(title)}</b>`;
    const bookTitle=$('#sidebar-book-title'); if(bookTitle) bookTitle.textContent=state.volume===2?'نقشهٔ جلد دوم':state.volume==='all'?'نقشهٔ هر دو جلد':'نقشهٔ جلد اول';
  }
  function renderNav(){
    const nav=$('#topic-nav'); if(!nav)return;
    const current=activeTopic();
    nav.innerHTML=getGroups().map(group=>{
      const isCurrent=group.id===current?.groupId;
      return `<details class="nav-group" ${isCurrent?'open':''}><summary class="nav-group-heading"><div><b>${esc(group.title)}</b><small>${esc(group.description||'')}</small></div><span class="nav-group-count">${faNum(group.topics.length)} عنوان</span></summary><div class="nav-group-items">${group.topics.map(t=>`<button type="button" class="nav-topic ${t.id===state.activeTopicId?'active':''} ${done.has(t.id)?'done':''}" data-topic-id="${esc(t.id)}"><span class="nav-topic-title">${esc(t.title)}</span><span class="nav-topic-page">ص ${faNum(t.bookPage)} · PDF ${faNum(t.pdfPage)}</span></button>`).join('')}</div></details>`;
    }).join('');
    updateProgress();
  }
  function updateNavSelection(){
    $$('.nav-topic').forEach(b=>b.classList.toggle('active',b.dataset.topicId===state.activeTopicId));
    const active=activeTopic(); $$('.nav-group').forEach(d=>{const groupId=d.querySelector('[data-topic-id]')?.dataset.topicId;const g=allTopics.find(t=>t.id===groupId)?.groupId;d.open=g===active?.groupId;});
    updateProgress();
  }
  function setView(view){
    if(!['overview','reader','map','summary','about'].includes(view))return;
    state.activeView=view;
    $$('.view-tab').forEach(b=>{const active=b.dataset.view===view;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));});
    $$('[data-panel]').forEach(p=>{const active=p.dataset.panel===view;p.hidden=!active;p.classList.toggle('active',active);});
    if(view==='reader')renderTopic(); else if(view==='map')renderMap(); else if(view==='summary')renderSummary();
    updateBreadcrumb();
  }
  function pdfTarget(page){return `${PDF_URL}#page=${page}&zoom=page-width`;}
  function verifyPdfPath(){
    if(pdfProbePromise)return pdfProbePromise;
    const status=$('#pdf-load-status');
    pdfProbePromise=fetch(PDF_URL,{method:'HEAD',cache:'no-store'}).then(r=>{
      if(!r.ok)throw new Error(`HTTP ${r.status}`);
      const type=(r.headers.get('content-type')||'').toLowerCase();
      if(type && !type.includes('pdf') && !type.includes('octet-stream'))throw new Error(`نوع فایل نامعتبر: ${type}`);
      if(status)status.textContent='فایل PDF پیدا شد؛ در حال نمایش صفحهٔ متناظر.';
      return true;
    }).catch(err=>{
      if(status)status.textContent=`فایل PDF از مسیر assets پیدا نشد (${err.message}). پوشهٔ assets و نام دقیق فایل را در ریشهٔ مخزن بررسی کن؛ پیوند مستقیم نیز قابل آزمایش است.`;
      return false;
    });
    return pdfProbePromise;
  }
  function setPDFPage(page){
    const n=Math.max(1,Math.min(PDF_PAGE_COUNT,Math.round(Number(page)||1)));
    const iframe=$('#original-pdf-frame'),input=$('#pdf-page-input'),label=$('#pdf-current-label'),open=$('#pdf-open-original'),status=$('#pdf-load-status');
    if(input)input.value=String(n);
    if(label)label.textContent=`صفحهٔ PDF ${faNum(n)} از ${faNum(PDF_PAGE_COUNT)}`;
    if(open)open.href=pdfTarget(n);
    if(!iframe)return;
    if(location.protocol==='file:'){
      if(status)status.textContent='برای نمایش مطمئن PDF، سایت را از GitHub Pages یا وب‌سرور اجرا کن؛ بازکردن مستقیم فایل HTML ممکن است محدودیت مرورگر ایجاد کند.';
      return;
    }
    if(n===currentPdfPage && pdfHasLoaded)return;
    const target=pdfTarget(n);
    if(!pdfHasLoaded){
      iframe.src=target; pdfHasLoaded=true; currentPdfPage=n;
      if(status)status.textContent='در حال بارگذاری نسخهٔ اصلی؛ در صورت نمایش‌ندادن، PDF را در زبانهٔ جدید باز کن.';
      verifyPdfPath();
      return;
    }
    if(n===currentPdfPage)return;
    currentPdfPage=n;
    // Try updating the fragment without recreating the frame. If the browser's
    // built-in PDF viewer disallows access, the cached PDF URL is used as fallback.
    try{
      const w=iframe.contentWindow;
      if(w && w.location.href.startsWith(PDF_URL.split('#')[0])) w.location.hash=`page=${n}&zoom=page-width`;
      else iframe.src=target;
    }catch{iframe.src=target;}
  }
  function getDiagram(topic){
    const names=specialDiagrams[topic.id]||groupDiagrams[topic.groupId]||['تعیین موضوع مسئله','شناسایی مبنا و دلیل','بررسی اشکال و قیدها','تنظیم نتیجهٔ محدود به فرض'];
    const descriptions=['مرحلهٔ نخست','مرحلهٔ تحلیل','مرحلهٔ ارزیابی','جمع‌بندی'];
    return names.map((name,i)=>({name,desc:descriptions[Math.min(i,3)]}));
  }
  function getTerms(topic){
    const terms=topic.terms?.length?topic.terms:(groupTerms[topic.groupId]||[]);
    const unique=[...new Set(terms)];
    return unique.map(term=>({term,description:termDescriptions[term]||`اصطلاح مرتبط با مبحث «${topic.title}»؛ معنای دقیق آن را با توجه به سیاق همین فصل و کاربرد مؤلف تعیین کن.`}));
  }
  function renderDiagram(topic){
    return `<div class="study-diagram" aria-label="نمودار مراحل تحلیل">${getDiagram(topic).map((s,i)=>`<div class="diagram-step"><div><b>${faNum(i+1)}. ${esc(s.name)}</b><small>${esc(s.desc)}</small></div></div>`).join('')}</div>`;
  }
  function renderExplanation(topic){
    const paragraphs=(topic.explanation||'شرح تفصیلی این عنوان در دادهٔ فعلی درج نشده است؛ صفحهٔ متناظر PDF را مطالعه کن.').split(/\n+/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('');
    const focus=topicFocus[topic.id]||groupGuides[topic.groupId]||'در تحلیل این مبحث، نخست موضوع و محل نزاع را دقیق تعریف کن؛ سپس مبنا و دلیل را از نتیجه جدا ساز و هر اشکال را در همان فرضی پاسخ بده که بر آن وارد شده است.';
    const exam=topic.exam||topic.summary||[];
    return `<div class="section-kicker">شرح آموزشی مستقل · جلد ${topic.volume===1?'اول':'دوم'}</div><h3>${esc(topic.title)}</h3><p class="lead">${esc(topic.translation)}</p>
      <section class="study-section"><h4>۱. تقریر اصل مسئله</h4>${paragraphs}</section>
      <section class="study-section"><h4>۲. تحلیل اصولی و نکتهٔ محوری</h4><p>${esc(focus)}</p></section>
      <section class="study-section"><h4>۳. مسیر تحلیل و تنظیم پاسخ</h4>${renderDiagram(topic)}<p>در پاسخ علمی، میان تصور موضوع، اثبات مبنا، دلالت دلیل و نتیجهٔ فقهی تفکیک کن. اگر متن چند قول نقل می‌کند، هر قول را با دلیل و نقد خودش بنویس و نتیجه را بدون ذکر فرض‌ها تعمیم نده.</p></section>
      <div class="study-note"><b>نکتهٔ روشی برای مطالعهٔ متن اصلی</b><p>از صفحهٔ PDF کنار درس‌نامه، عبارتِ محل بحث را بخوان؛ سپس محل نزاع، اقوال، دلیل هر قول، اشکال‌ها، پاسخ‌ها و نتیجهٔ مؤلف را جداگانه یادداشت کن. پاورقی‌ها را نیز از حیث مأخذ روایت، کتاب یا توضیح اصطلاحی بررسی کن.</p></div>
      <section class="study-section"><h4>۴. محورهای مهم برای بازخوانی</h4><ul class="summary-points">${exam.slice(0,5).map(x=>`<li>${esc(x)}</li>`).join('') || '<li>تعریف، محل نزاع، مبنا، دلیل و نتیجه را استخراج کن.</li>'}</ul></section>
      <p class="source-note">${sourceNotice} ارجاع: صفحهٔ چاپی ${faNum(topic.bookPage)}؛ صفحهٔ فایل PDF ${faNum(topic.pdfPage)}.</p>`;
  }
  function renderSummaryTab(topic){
    const points=topic.summary?.length?topic.summary:(topic.exam||[]);
    const flow=renderDiagram(topic);
    return `<div class="section-kicker">مرور فشرده و نقشهٔ استدلال</div><h3>خلاصهٔ مبحث: ${esc(topic.title)}</h3><p class="lead">${esc(topic.translation)}</p>
      <section class="study-section"><h4>خلاصهٔ نکات</h4><ol class="summary-points">${points.map(x=>`<li>${esc(x)}</li>`).join('')||'<li>تعریف و محل نزاع را از متن استخراج کن.</li>'}</ol></section>
      <section class="study-section"><h4>نمودار مرحله‌ای</h4>${flow}</section>
      <div class="study-note"><b>خلاصهٔ یک‌خطی</b><p>${esc(topicFocus[topic.id]||groupGuides[topic.groupId]||topic.explanation||topic.translation)}</p></div>
      <section class="study-section"><h4>سه پرسش برای تثبیت</h4><ul class="summary-points"><li>این مسئله دقیقاً چه چیزی را اثبات یا نفی می‌کند؟</li><li>کدام مقدمه یا دلیل برای رسیدن به نتیجه لازم است؟</li><li>نتیجه در چه فرضی جاری نیست یا به قید نیاز دارد؟</li></ul></section>`;
  }
  function renderExamTab(topic){
    const questions=topic.exam?.length?topic.exam:topic.summary||[];
    const extras=[`مقصود از «${topic.title}» چیست و محل نزاع آن را چگونه تقریر می‌کنی؟`,`مبنای اصلی این بحث و مهم‌ترین اشکال یا قید آن را با ارجاع به متن توضیح بده.`,`ثمره یا اثر عملی این مبحث چیست و در چه فرضی جاری نمی‌شود؟`];
    return `<div class="section-kicker">آمادگی امتحانی</div><h3>پرسش‌ها و الگوی پاسخ: ${esc(topic.title)}</h3>
      <section class="study-section"><h4>نکات امتحانی متن</h4><ol class="summary-points">${questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ol></section>
      ${extras.map((q,i)=>`<article class="question-card"><h4>سؤال ${faNum(i+1)}</h4><p>${esc(q)}</p></article>`).join('')}
      <div class="study-note"><b>قالب پاسخ تشریحیِ دقیق</b><p>۱) تعریف اصطلاح و تعیین محل نزاع؛ ۲) تفکیک اقوال و مبانی؛ ۳) بیان دلیل هر قول؛ ۴) تقریر اشکال‌ها و پاسخ‌های متن؛ ۵) تعیین نظر نهایی مؤلف؛ ۶) ذکر ثمره و حدود جریان مسئله. در امتحان، ترتیب استدلال و قیود هر قول را حفظ کن و از پاسخ کلی و بی‌تفصیل پرهیز کن.</p></div>
      <p class="source-note">این بخش بانک پرسش و نقشهٔ پاسخ است، نه تضمین نمره. پاسخ نهایی باید از مطالعهٔ عبارت‌های کتاب و پاورقی‌ها تکمیل شود.</p>`;
  }
  function renderTermsTab(topic){
    const terms=getTerms(topic);
    return `<div class="section-kicker">واژگان علمی</div><h3>اصطلاحات کلیدی مبحث</h3><div class="term-list">${terms.map(x=>`<span class="term-chip">${esc(x.term)}</span>`).join('')}</div><div class="term-definition-list">${terms.map(x=>`<article class="term-definition"><b>${esc(x.term)}</b><p>${esc(x.description)}</p></article>`).join('')}</div><div class="study-note"><b>تمرین اصطلاح‌شناسی</b><p>هر اصطلاح را با عبارت کتاب مقابله کن. اگر مؤلف برای اصطلاح معنای خاص یا قیدی افزوده است، همان قید را بر تعریف عمومی مقدم بدار.</p></div>`;
  }
  function renderMapTab(topic){
    const group=allGroups.find(g=>g.id===topic.groupId); const siblings=group?.topics||[]; const index=siblings.findIndex(t=>t.id===topic.id);
    return `<div class="section-kicker">جایگاه در ساختمان کتاب</div><h3>ارتباط مبحث با مطالب قبل و بعد</h3><p>${esc(group?.description||'')}</p><div class="recap-box"><b>جایگاه فعلی</b><p>این عنوان، مبحث ${faNum(index+1)} از ${faNum(siblings.length)} عنوان در بخش «${esc(group?.title||'')}» است.</p></div><div class="topic-map-list">${siblings.map((t,i)=>`<button type="button" class="text-button ${t.id===topic.id?'active':''}" data-topic-id="${esc(t.id)}">${faNum(i+1)}. ${esc(t.title)} · ص ${faNum(t.bookPage)}</button>`).join('')}</div><div class="study-note"><b>رابطهٔ مباحث</b><p>برای فهم پیوستگی، مقدمه‌ای را که این بحث از مطالب پیشین می‌گیرد مشخص کن؛ سپس بنویس نتیجهٔ آن در کدام بحث بعدی به کار می‌رود.</p></div>`;
  }
  function renderTopicTab(){
    const topic=activeTopic(),target=$('#topic-content'); if(!topic||!target)return;
    $$('.reader-tab').forEach(b=>{const a=b.dataset.topicTab===state.tab;b.classList.toggle('active',a);b.setAttribute('aria-selected',String(a));});
    if(state.tab==='explain')target.innerHTML=renderExplanation(topic);
    else if(state.tab==='summary')target.innerHTML=renderSummaryTab(topic);
    else if(state.tab==='exam')target.innerHTML=renderExamTab(topic);
    else if(state.tab==='terms')target.innerHTML=renderTermsTab(topic);
    else target.innerHTML=renderMapTab(topic);
  }
  function renderTopic(){
    const topic=activeTopic(); if(!topic)return;
    state.activeTopicId=topic.id;
    $('#topic-group-label').textContent=topic.groupTitle||'';
    $('#topic-title').textContent=topic.title;
    $('#topic-intro').textContent=topic.translation||'';
    $('#topic-page').textContent=`صفحهٔ چاپی ${faNum(topic.bookPage)} · صفحهٔ PDF ${faNum(topic.pdfPage)}`;
    const mark=$('#mark-complete'); mark.textContent=done.has(topic.id)?'✓ مطالعه شد؛ لغو علامت':'✓ علامت‌گذاری به‌عنوان مطالعه‌شده';
    renderTopicTab(); setPDFPage(topic.pdfPage); updateBreadcrumb(); updateNavSelection();
  }
  function selectTopic(id){
    const topic=topicById.get(id); if(!topic)return;
    state.volume=topic.volume; state.activeTopicId=id; state.tab='explain';
    syncVolumeButtons(false); renderNav(); setView('reader');
    history.replaceState(null,'',`${location.pathname}${location.search}#topic=${encodeURIComponent(id)}`);
    $('#sidebar')?.classList.remove('open');
  }
  function syncVolumeButtons(render=true){
    $$('[data-volume]').forEach(b=>{const on=String(b.dataset.volume)===String(state.volume);b.setAttribute('aria-pressed',String(on));b.classList.toggle('primary',on);b.classList.toggle('subtle',!on);});
    updateBreadcrumb(); if(render){renderNav();renderOverviewMap();if(state.activeView==='summary')renderSummary();if(state.activeView==='map')renderMap();}
  }
  function renderOverviewMap(){
    const host=$('#overview-map');if(!host)return;
    host.innerHTML=getGroups().map((g,i)=>`<button type="button" class="overview-node" data-group-first="${esc(g.topics[0]?.id||'')}"><span class="map-level">${faNum(i+1)}</span><b>${esc(g.title)}</b><small>${faNum(g.topics.length)} عنوان · ${esc(g.description||'')}</small></button>`).join('');
  }
  function renderMap(){
    const host=$('#full-map');if(!host)return;
    host.innerHTML=`<div class="map-root"><b>الوسیط فی أصول الفقه</b><small>دو جلد · ${faNum(getTopics().length)} عنوان آموزشی</small></div>`+getGroups().map((g,i)=>`<section class="map-level"><h3>${esc(g.title)}</h3><div class="topic-map-list">${g.topics.map((t,j)=>`<button type="button" class="map-node" data-topic-id="${esc(t.id)}"><span>${faNum(j+1)}</span>${esc(t.title)}<small>ص ${faNum(t.bookPage)}</small></button>`).join('')}</div></section>`).join('');
  }
  function renderSummary(){
    const host=$('#book-summary');if(!host)return;
    host.innerHTML=getGroups().map(g=>`<article class="summary-item"><div class="section-kicker">${faNum(g.topics.length)} عنوان</div><h3>${esc(g.title)}</h3><p>${esc(g.description||'')}</p><div class="summary-pages">${g.topics.map(t=>`<button type="button" class="text-button" data-topic-id="${esc(t.id)}">${esc(t.title)} · ص ${faNum(t.bookPage)}</button>`).join('')}</div></article>`).join('');
    const checklist=$('#review-checklist');if(checklist)checklist.innerHTML=getGroups().map(g=>`<label class="check-row"><input type="checkbox"><span>مرور کامل ${esc(g.title)} و پاسخ به پرسش‌های آن</span></label>`).join('');
  }
  function searchTopics(q){
    const box=$('#search-results');if(!box)return;const s=normalize(q);if(!s){box.classList.remove('open');box.innerHTML='';return;}
    const hits=searchIndex.filter(x=>x.text.includes(s)).slice(0,18);
    box.innerHTML=hits.length?hits.map(x=>`<button type="button" class="search-result" data-topic-id="${esc(x.id)}"><span>${esc(x.title)}<small> · ${x.volume===1?'جلد اول':'جلد دوم'}</small></span><b>ص ${faNum(x.bookPage)}</b></button>`).join(''):'<p class="empty-state">نتیجه‌ای پیدا نشد.</p>';
    box.classList.add('open');
  }
  function toggleDone(){
    const t=activeTopic();if(!t)return;if(done.has(t.id))done.delete(t.id);else done.add(t.id);saveProgress();
    $('#mark-complete').textContent=done.has(t.id)?'✓ مطالعه شد؛ لغو علامت':'✓ علامت‌گذاری به‌عنوان مطالعه‌شده';
    renderNav();
  }
  function moveTopic(delta){const topics=getTopics(),i=topics.findIndex(t=>t.id===state.activeTopicId),next=topics[Math.max(0,Math.min(topics.length-1,i+delta))];if(next)selectTopic(next.id);}
  function copyTopicLink(){const t=activeTopic();if(!t)return;const url=`${location.href.split('#')[0]}#topic=${encodeURIComponent(t.id)}`;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(url).then(()=>alert('پیوند مبحث کپی شد.')).catch(()=>prompt('پیوند مبحث:',url));else prompt('پیوند مبحث:',url);}
  function exportWord(){
    const topics=getTopics();const rows=topics.map(t=>`<h2>${esc(t.title)}</h2><p><b>عنوان عربی:</b> ${esc(t.arabicTitle||'')}</p><p><b>صفحهٔ چاپی:</b> ${t.bookPage} · <b>صفحهٔ PDF:</b> ${t.pdfPage}</p><p><b>ترجمه و تقریر موضوع:</b> ${esc(t.translation)}</p><p><b>شرح:</b> ${esc(t.explanation)}</p><p><b>نکتهٔ تحلیلی:</b> ${esc(topicFocus[t.id]||groupGuides[t.groupId]||'')}</p><ul>${(t.exam||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p><b>نقشه:</b> ${esc((specialDiagrams[t.id]||groupDiagrams[t.groupId]||[]).join(' ← '))}</p>`).join('');
    const doc=`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><body style="font-family:Tahoma;line-height:2"><h1>الوسیط فی أصول الفقه — درس‌نامه</h1>${rows}<p>مدیریت و تدوین پروژه: امیرعباس اردکانی</p></body></html>`;
    const url=URL.createObjectURL(new Blob(['\ufeff',doc],{type:'application/msword;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='جزوه-آموزشی-الوسیط.doc';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
  }
  // One delegated handler: topics, map nodes, tabs, view switch, volume and theme.
  document.addEventListener('click',event=>{
    const el=event.target instanceof Element?event.target:null;if(!el)return;
    const topic=el.closest('[data-topic-id]');if(topic){selectTopic(topic.dataset.topicId);return;}
    const first=el.closest('[data-group-first]');if(first){selectTopic(first.dataset.groupFirst);return;}
    const view=el.closest('[data-view]');if(view){setView(view.dataset.view);return;}
    const volume=el.closest('[data-volume]');if(volume){const v=volume.dataset.volume;state.volume=v==='all'?'all':Number(v);if(!getTopics().some(t=>t.id===state.activeTopicId))state.activeTopicId=getTopics()[0]?.id||allTopics[0]?.id;syncVolumeButtons();if(state.activeView==='reader')renderTopic();return;}
    const tab=el.closest('[data-topic-tab]');if(tab){state.tab=tab.dataset.topicTab;renderTopicTab();return;}
    const theme=el.closest('[data-theme-choice]');if(theme){document.body.dataset.theme=theme.dataset.themeChoice;$$('.theme-swatch').forEach(b=>b.setAttribute('aria-pressed',String(b===theme)));return;}
  });
  $('#global-search')?.addEventListener('input',e=>searchTopics(e.target.value));
  $('#global-search')?.addEventListener('focus',e=>searchTopics(e.target.value));
  document.addEventListener('click',e=>{const el=e.target instanceof Element?e.target:null;if(el&&!el.closest('.search-box')&&!el.closest('#search-results'))$('#search-results')?.classList.remove('open');});
  $('#mark-complete')?.addEventListener('click',toggleDone);
  $('#copy-topic-link')?.addEventListener('click',copyTopicLink);
  $('#start-study')?.addEventListener('click',()=>selectTopic(v1Groups[0]?.topics[0]?.id||allTopics[0]?.id));
  $('#prev-topic')?.addEventListener('click',()=>moveTopic(-1));$('#next-topic')?.addEventListener('click',()=>moveTopic(1));
  $('#print-pdf')?.addEventListener('click',()=>window.print());$('#summary-print')?.addEventListener('click',()=>{setView('summary');window.print();});$('#export-word')?.addEventListener('click',exportWord);
  $('#mobile-menu-toggle')?.addEventListener('click',()=>$('#sidebar')?.classList.toggle('open'));
  $('#pdf-go')?.addEventListener('click',()=>{const n=Math.max(1,Math.min(PDF_PAGE_COUNT,Number($('#pdf-page-input').value)||1));setPDFPage(n);});
  $('#pdf-page-input')?.addEventListener('keydown',e=>{if(e.key==='Enter')setPDFPage(e.currentTarget.value);});
  $('#pdf-prev')?.addEventListener('click',()=>setPDFPage(Number($('#pdf-page-input').value)-1));$('#pdf-next')?.addEventListener('click',()=>setPDFPage(Number($('#pdf-page-input').value)+1));
  const searchHost=$('.topbar-actions');if(searchHost&&!$('#search-results')){const box=document.createElement('div');box.id='search-results';box.className='search-results';searchHost.appendChild(box);}
  searchIndex=allTopics.map(t=>({id:t.id,title:t.title,volume:t.volume,bookPage:t.bookPage,text:normalize([t.title,t.arabicTitle,t.translation,t.explanation,(t.exam||[]).join(' '),(t.terms||[]).join(' ')].join(' '))}));
  const hash=location.hash.match(/topic=([^&]+)/);if(hash){try{const id=decodeURIComponent(hash[1]);if(topicById.has(id)){state.activeTopicId=id;state.volume=topicById.get(id).volume;state.activeView='reader';}}catch{}}
  syncVolumeButtons();renderNav();renderOverviewMap();renderSummary();
  if(state.activeView==='reader')setView('reader');else setView('overview');
})();
