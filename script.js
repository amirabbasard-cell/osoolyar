/*
 * مدرسهٔ اصول — منطق رابط کاربری جلد اول الوسیط
 * مستقل، بدون کتابخانه و درخواست شبکه‌ای بیرونی.
 * یادداشت امانت علمی: این فایل محتوای کامل کتاب یا ترجمهٔ کامل آن نیست؛
 * مدخل‌های زیر راهنمای آموزشیِ مقدماتی‌اند و ارجاع صفحه باید با PDF تطبیق داده شود.
 */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = 'madraseh-osul-progress-v1';
  const THEME_KEY = 'madraseh-osul-theme-v1';

  const groups = [
    {
      id: 'intro', title: 'مقدمات علم اصول', description: 'مفاهیم پایه و جایگاه علم اصول',
      topics: [
        topic('definition', 'تعریف علم اصول فقه', 'مقدمات', 'علم اصول دانشی است که قواعد عمومیِ مورد نیاز در فرایند استنباط حکم شرعی را بررسی می‌کند. این قواعد معمولاً به یک باب فقهی خاص اختصاص ندارند؛ بلکه در ابواب گوناگون فقه کاربرد دارند. باید میان «قاعدهٔ اصولی» و «مسئلهٔ فقهی» فرق گذاشت: مسئلهٔ فقهی مستقیماً دربارهٔ وظیفهٔ عملی مکلف بحث می‌کند، اما قاعدهٔ اصولی در مسیر کشف یا تعیین وظیفه به کار می‌آید.', ['موضوع و غایت علم اصول را از هم جدا کن.', 'قاعدهٔ اصولی ابزار استنباط است، نه خودِ حکم فرعی.', 'کاربرد یک قاعده در چند باب فقهی از نشانه‌های عمومیت آن است.'], ['علم اصول', 'استنباط', 'قاعدهٔ اصولی']),
        topic('subject', 'موضوع و غایت علم اصول', 'مقدمات', 'در بررسی هر علم باید موضوع، مسائل و غایت آن را از یکدیگر بازشناخت. موضوع، محور وحدت‌بخش مسائل است؛ مسائل، گزاره‌هایی هستند که در آن علم اثبات یا نفی می‌شوند؛ و غایت، فایده‌ای است که از فراگیری و به‌کارگیری آن علم انتظار می‌رود. در علم اصول، غایت اصلی فراهم‌کردن ابزارهای روشمند برای استنباط است.', ['موضوع مساوی با غایت نیست.', 'مسئلهٔ هر علم باید با محور آن علم تناسب داشته باشد.', 'غایت علم اصول با نتیجهٔ کاربردی آن در فقه پیوند دارد.'], ['موضوع', 'مسائل', 'غایت']),
        topic('principle-proof', 'دلیل و حجّت در استنباط', 'مقدمات', 'در دانش اصول، صرفِ احتمال یا پسند شخصی برای انتساب یک حکم به شریعت کافی نیست. مجتهد باید بر اساس دلیل معتبر یا اصل عملیِ دارای مستند، وظیفه را تعیین کند. «دلیل» ناظر به راه کشف حکم است و «اصل عملی» در جایی کارکرد دارد که دسترسی به دلیل معتبر برای تعیین حکم واقعی فراهم نباشد.', ['میان کشف حکم واقعی و تعیین وظیفهٔ ظاهری فرق بگذار.', 'اعتبار دلیل نیازمند ملاک و مستند است.', 'اصل عملی جایگزین دلخواه دلیل اجتهادی نیست.'], ['دلیل', 'حجّت', 'اصل عملی'])
      ]
    },
    {
      id: 'commands', title: 'مقصد اوامر', description: 'صیغهٔ امر، دلالت‌ها و مباحث وابسته',
      topics: [
        topic('amr-definition', 'حقیقت و دلالت صیغهٔ امر', 'مقصد اوامر', 'در این مبحث باید میان ساختار لفظیِ امر، معنای استعمالی آن و نتیجه‌ای که در مقام امتثال بر عهدهٔ مکلف می‌آید تفکیک کرد. صیغهٔ امر در کاربردهای گوناگون دیده می‌شود؛ ازاین‌رو برای تعیین دلالت آن باید قرائن لفظی و مقامی و مبنای اصولیِ بحث را در نظر گرفت.', ['هر امرِ ظاهری لزوماً در همهٔ شرایط یک ظهور نهایی ندارد.', 'قرینه می‌تواند ظهور ابتدایی را تغییر دهد.', 'دلالت لفظی را با حکم عقل به اطاعت خلط نکن.'], ['صیغهٔ امر', 'ظهور', 'قرینه']),
        topic('amr-obligation', 'آیا صیغهٔ امر بر وجوب دلالت می‌کند؟', 'مقصد اوامر', 'محل بحث این است که آیا وجوب از مدلول لفظیِ صیغهٔ امر به دست می‌آید یا الزامِ اطاعت در مرحله‌ای دیگر و به حکم عقل فهمیده می‌شود. در تحلیل این مسئله باید میان معنای وضعیِ صیغه، ظهور عرفی و حکم عقل به لزوم امتثال تفکیک کرد؛ زیرا این سه سطح یکسان نیستند.', ['سه سطح وضع، ظهور عرفی و حکم عقل را جداگانه بررسی کن.', 'وجود قرینه بر استحباب یا اباحه در تحلیل ظهور مؤثر است.', 'مبنای مؤلف را با عبارت دقیق کتاب تطبیق بده.'], ['وجوب', 'استحباب', 'حکم عقل']),
        topic('news-sentence', 'جملهٔ خبری در مقام انشاء', 'مقصد اوامر', 'گاهی جمله از نظر قالب، خبری است اما در مقام طلب یا انشاء به کار می‌رود. در چنین مواردی نباید تنها به صورت دستوری جمله بسنده کرد؛ بلکه باید مقام استعمال و قرائن را شناخت. پرسش اصولی آن است که آیا این قالب خبری، ظهور ویژه‌ای در الزام دارد یا الزام از قرائن و مناسبات دیگر فهمیده می‌شود.', ['صورت خبری را از کارکرد انشایی جدا کن.', 'مقام کلام و قرائن در تشخیص مراد دخالت دارند.', 'نمونه‌های روایی را با توجه به سیاق بررسی کن.'], ['جملهٔ خبری', 'انشاء', 'مقام استعمال']),
        topic('intent-compliance', 'قصد امتثال و امکان اخذ آن در متعلق امر', 'مقصد اوامر', 'بحث قصد امتثال ناظر به این پرسش است که آیا مولا می‌تواند قصد انجام فرمان را در متعلق همان فرمان اخذ کند یا نه. در تقریر مسئله باید میان خودِ امر و قصدی که فعل به‌عنوان امتثالِ آن امر انجام می‌شود فرق گذاشت. همچنین باید قدرت بر متعلق را در ظرف مناسب سنجید و اشکال دور یا تقدم و تأخر را دقیق صورت‌بندی کرد.', ['متعلق امر را از داعی و انگیزهٔ مکلف جدا کن.', 'قصد امتثال با خودِ امر یکی نیست.', 'دلیل امتناع و پاسخ هر دلیل را مستقل گزارش کن.'], ['قصد امتثال', 'تعبدی', 'توصلی']),
        topic('worship-conventional', 'واجب تعبدی و واجب توصلی', 'مقصد اوامر', 'واجب تعبدی عملی است که در امتثال آن قصد قربت یا عنوانی که دلیل معتبر تعیین می‌کند دخالت دارد؛ در مقابل، در واجب توصلی تحقق متعلق به‌خودی‌خود برای سقوط تکلیف کافی است، هرچند قصد قربت نیز همراه آن باشد. تشخیص این دو عنوان باید با توجه به دلیل خاص و مبنای اصولی انجام شود.', ['تعبدی بودن را با دشوار بودن عمل یکی ندان.', 'در توصلی، قصد قربت می‌تواند وجود داشته باشد اما شرط سقوط تکلیف نیست.', 'در موارد شک، باید امکان تمسک به اطلاق و سپس اصل عملی بررسی شود.'], ['تعبدی', 'توصلی', 'قصد قربت']),
        topic('command-repetition', 'مرّه و تکرار در امر', 'مقصد اوامر', 'یکی از پرسش‌ها این است که آیا امر، یک بار انجام دادن متعلق را اقتضا می‌کند یا تکرار آن را نیز می‌رساند. پاسخ به این پرسش به تحلیل دلالت صیغه و قرائن وابسته است. همچنین باید میان تعداد دفعات امتثال و استمرار زمانیِ متعلق تفاوت گذاشت.', ['مرّه و تکرار دو احتمال در کیفیت امتثال‌اند.', 'تکرار زمانی همیشه از خود صیغه فهمیده نمی‌شود.', 'قرائن و دلیل خارجی ممکن است تکرار را لازم کند.'], ['مرّه', 'تکرار', 'امتثال']),
        topic('command-immediacy', 'فور و تراخی', 'مقصد اوامر', 'در این بحث بررسی می‌شود که آیا امر بر انجام فوری دلالت دارد یا تأخیرِ غیرمخلّ به امتثال نیز مجاز است. باید میان دلالت خودِ صیغه و حکم عقل یا دلیل خارجی دربارهٔ تأخیر فرق گذاشت. اگر قرینه‌ای بر فور وجود داشته باشد، نتیجه تابع همان قرینه خواهد بود.', ['فور به معنای انجام بی‌درنگ است.', 'تراخی یعنی تأخیر در محدوده‌ای که با تکلیف ناسازگار نباشد.', 'ملاک فور را بدون بررسی دلیل به لفظ نسبت نده.'], ['فور', 'تراخی', 'قرینه']),
        topic('command-choice', 'امر پس از منع و امر به یکی از چند چیز', 'مقصد اوامر', 'در برخی صورت‌ها، امر پس از نهی یا در مقام انتخاب میان چند متعلق مطرح می‌شود. تحلیل اصولی نیازمند توجه به سیاق، سابقهٔ خطاب و نسبت میان متعلق‌هاست. در امر تخییری نیز باید فرق میان تخییر شرعی و عقلی و نیز میان افراد یک طبیعت و چند عنوان مستقل را شناخت.', ['امر پس از منع را با امر ابتدایی یکسان فرض نکن.', 'تخییر عقلی و تخییر شرعی دو تحلیل متفاوت دارند.', 'متعلق‌های بدلی و مستقل را از هم جدا کن.'], ['امر پس از منع', 'تخییر', 'بدل'])
      ]
    },
    {
      id: 'prohibitions', title: 'مقصد نواهی', description: 'صیغهٔ نهی و دلالت آن بر منع',
      topics: [
        topic('nahy-meaning', 'معنای صیغهٔ نهی', 'مقصد نواهی', 'نهی در مقام طلب ترک یا بازداشتن از انجام فعل به کار می‌رود. در تحلیل آن باید میان معنای صیغه، ظهور در الزام و آثار فقهیِ نهی تفکیک کرد. همانند امر، قرائن می‌توانند نوع درخواست و شدت آن را روشن کنند.', ['نهی را از خبر دادن دربارهٔ ترک جدا کن.', 'ظهور در حرمت و قرائن صارفه را جداگانه بسنج.', 'ماده و هیئت را در تحلیل لفظی خلط نکن.'], ['نهی', 'حرمت', 'ترک']),
        topic('nahy-corruption', 'آیا نهی مقتضی فساد است؟', 'مقصد نواهی', 'بحث اقتضای نهی نسبت به فساد، دربارهٔ اثر نهی بر صحت یا بطلان عمل است. پاسخ واحدی برای همهٔ موارد وجود ندارد؛ زیرا باید میان نهی از عبادت، نهی از معامله و نیز نهیِ متعلق به ذات عمل یا امر خارج از آن فرق گذاشت.', ['عبادی و معاملی بودن مورد را مشخص کن.', 'نهی از ذات عمل را از نهی از امر خارج جدا کن.', 'حرمت تکلیفی و فساد وضعی دو مفهوم متفاوت‌اند.'], ['فساد', 'صحت', 'نهی عبادی', 'نهی معاملی']),
        topic('prohibition-continuity', 'دلالت نهی بر دوام و تکرار', 'مقصد نواهی', 'در نهی، مسئلهٔ دوام و تکرار از این جهت مطرح می‌شود که آیا مطلوب، ترکِ یک‌باره است یا استمرار ترک در طول زمان. تحلیل باید با ماهیت متعلق و قرائن همراه باشد؛ زیرا گاهی تحقق یک بارِ فعل، موضوعِ منع را محقق می‌کند و گاهی ترک مستمر مطلوب است.', ['ترک دفعی و ترک مستمر را تفکیک کن.', 'طبیعت متعلق و زمان‌های تحقق آن را بررسی کن.', 'قرینهٔ خاص می‌تواند محدودهٔ نهی را تعیین کند.'], ['دوام', 'تکرار', 'ترک مستمر'])
      ]
    },
    {
      id: 'concepts', title: 'مقصد مفاهیم', description: 'مفهوم موافق و مخالف و اقسام آن',
      topics: [
        topic('concept-definition', 'مفهوم و منطوق', 'مقصد مفاهیم', 'منطوق، معنایی است که کلام در همان ساختار و موضوعِ بیان‌شده بر آن دلالت می‌کند؛ مفهوم، دلالتی است که از خصوصیتِ بیان و با رعایت شرایط آن، نسبت به موردِ بیان‌نشده فهمیده می‌شود. هر سکوتی مفهوم اصطلاحی نیست؛ مفهوم نیازمند ملاک و شرایط مشخص است.', ['منطوق با مفهوم مخالف فرق دارد.', 'صرف ذکرنشدن یک قید، مفهوم نمی‌سازد.', 'مفهوم باید به ساختار دلالیِ کلام مستند باشد.'], ['منطوق', 'مفهوم', 'دلالت التزامی']),
        topic('condition-concept', 'مفهوم شرط', 'مقصد مفاهیم', 'در مفهوم شرط، پرسش این است که آیا تعلیق حکم بر شرط، انتفای سنخ حکم هنگام انتفای شرط را می‌رساند یا نه. برای اثبات مفهوم باید روشن شود که شرط، صرفاً قیدِ مورد غالب یا توضیحی نیست و در کلام نقش انحصاری یا دخالت مؤثر دارد.', ['تعلیق حکم بر شرط را شناسایی کن.', 'انحصار شرط یا دخالت آن در ثبوت حکم اهمیت دارد.', 'انتفای شخص حکم را با انتفای سنخ حکم خلط نکن.'], ['شرط', 'مفهوم شرط', 'انتفای حکم']),
        topic('description-concept', 'مفهوم وصف و لقب', 'مقصد مفاهیم', 'در مفهوم وصف بررسی می‌شود که آیا آوردن وصف برای موضوع، نفی حکم از فاقد وصف را می‌رساند یا نه. مفهوم لقب نیز دربارهٔ دلالت نام یا عنوانِ موضوع بر نفی حکم از غیر آن است. در هر دو مورد باید میان قید احترازی و قید توضیحی تفاوت گذاشت.', ['وصف احترازی را از توضیحی جدا کن.', 'صرف نام‌بردن از موضوع، به‌تنهایی مفهوم نمی‌سازد.', 'برای اثبات مفهوم، قرینه و ظهور عرفی لازم است.'], ['وصف', 'لقب', 'قید احترازی']),
        topic('exception-concept', 'مفهوم غایت و حصر', 'مقصد مفاهیم', 'غایت، مرزی است که حکم یا موضوع تا آن امتداد پیدا می‌کند. در مفهوم غایت باید بررسی کرد که آیا پایان‌یافتن حکم در آن سوی غایت از ساختار جمله فهمیده می‌شود یا خیر. حصر نیز با ابزارها و ساختارهای ویژه، محدودکردن حکم به یک موضوع یا عنوان را می‌رساند.', ['مغیّا و غایت را مشخص کن.', 'حکمِ پیش از غایت و پس از آن را جداگانه بررسی کن.', 'حصر ادعایی باید از ساختار معتبر کلام فهمیده شود.'], ['غایت', 'مغیّا', 'حصر'])
      ]
    },
    {
      id: 'general-specific', title: 'مقصد عام و خاص', description: 'عموم، الفاظ عموم و نسبت‌های ادله',
      topics: [
        topic('general-definition', 'عام و خاص', 'مقصد عام و خاص', 'عام لفظی است که بر افراد متعدد و فراگیر دلالت می‌کند و خاص دایرهٔ شمول را محدود می‌سازد. در مقام استنباط باید ابتدا ظهور هر دلیل را مستقل فهمید و سپس نسبت میان دو دلیل را سنجید. عام و خاص می‌توانند در یک کلام یا در دو دلیل جداگانه مطرح شوند.', ['عموم را با اطلاق یکی ندان.', 'خاص می‌تواند قرینه بر محدودشدن مراد از عام باشد.', 'نسبت دو دلیل پس از فهم ظهور هر دو سنجیده می‌شود.'], ['عام', 'خاص', 'تخصیص']),
        topic('general-forms', 'صِیَغ و ابزارهای عموم', 'مقصد عام و خاص', 'برخی الفاظ و ساختارهای زبانی برای افادهٔ عموم به کار می‌روند. تشخیص دلالت آن‌ها وابسته به زبان، سیاق و قرائن است. در بررسی هر صیغه باید دید آیا عموم از وضع لفظ به دست می‌آید یا از مقدمات حکمت و قرائن مقام.', ['ادات عموم را از قرائن اطلاق جدا کن.', 'ساختار جمله در فهم شمول نقش دارد.', 'وجود عهد یا قرینه ممکن است دامنهٔ عموم را محدود کند.'], ['صیغهٔ عموم', 'استغراق', 'عهد']),
        topic('specification', 'تخصیص و مخصّص', 'مقصد عام و خاص', 'تخصیص یعنی خارج‌کردن برخی افراد از حکم عام به کمک دلیل خاص. مخصّص ممکن است متصل به کلام یا جدا از آن باشد. در تحلیل باید میان انعقاد ظهور عام و کشف مراد نهایی پس از ملاحظهٔ مخصّص فرق گذاشت.', ['مخصّص متصل و منفصل را تشخیص بده.', 'خاصِ معتبر می‌تواند قرینه بر مراد نهایی از عام باشد.', 'تخصیص با نسخ و تقیید یکسان نیست.'], ['تخصیص', 'مخصّص', 'عام باقی']),
        topic('conflict-general', 'نسبت عام و خاص و جمع عرفی', 'مقصد عام و خاص', 'اگر دو دلیل در ظاهر ناسازگار باشند، باید ابتدا امکان جمع عرفی را سنجید. در نسبت عام و خاص، خاص معمولاً دامنهٔ عام را توضیح یا محدود می‌کند. این فرایند با تعارض مستقر متفاوت است؛ زیرا در جمع عرفی هر دو دلیل در چارچوبی معقول قابل استفاده‌اند.', ['پیش از حکم به تعارض، جمع عرفی را بررسی کن.', 'خاص و عام را از حیث سند و دلالت ارزیابی کن.', 'نتیجهٔ تخصیص، کنارگذاشتن کامل عام نیست.'], ['جمع عرفی', 'تعارض', 'نسبت عام و خاص'])
      ]
    },
    {
      id: 'absolute-qualified', title: 'مقصد مطلق و مقید؛ مجمل و مبین', description: 'اطلاق، تقیید و روشن‌بودن مراد',
      topics: [
        topic('absolute-definition', 'مطلق و مقید', 'مقصد مطلق و مقید', 'مطلق بر طبیعت بدون لحاظ قیدِ خاص دلالت می‌کند و مقید همان طبیعت را همراه با قیدی معین بیان می‌کند. اطلاق معمولاً با مقدمات حکمت و در صورت تحقق شرایط آن فهمیده می‌شود؛ بنابراین هر لفظِ بدون قید، خودبه‌خود مطلق اصطلاحی نیست.', ['اطلاق را با عموم یکی ندان.', 'مقدمات حکمت در شکل‌گیری ظهور اطلاق نقش دارند.', 'قید باید به موضوع یا متعلق مربوط باشد تا اثر تقییدی داشته باشد.'], ['مطلق', 'مقید', 'مقدمات حکمت']),
        topic('restriction', 'حمل مطلق بر مقید', 'مقصد مطلق و مقید', 'در مواجهه با دلیل مطلق و دلیل مقید باید نسبت دو خطاب، وحدت حکم، موضوع، سبب و شرایط دیگر را بررسی کرد. در برخی موارد، دلیل مقید قرینه بر مراد از مطلق است؛ اما این نتیجه بدون احراز شرایط جمع به دست نمی‌آید.', ['صرف وجود دو لفظ مطلق و مقید برای حمل کافی نیست.', 'وحدت حکم و نسبت موضوعی را بررسی کن.', 'موردهای اختلاف سبب و حکم را جداگانه تحلیل کن.'], ['حمل مطلق بر مقید', 'وحدت حکم', 'قید']),
        topic('ambiguous-clear', 'مجمل و مبین', 'مقصد مطلق و مقید', 'مبین کلامی است که مراد آن از جهت مورد بحث روشن باشد؛ مجمل کلامی است که تعیین مراد از آن بدون قرینه یا بیان تکمیلی ممکن نباشد. اجمال می‌تواند از لفظ، ترکیب، مرجع ضمیر یا وضعیت مقام ناشی شود. گاهی یک کلام از جهتی مبین و از جهت دیگر مجمل است.', ['اجمال نسبی و وابسته به جهت را در نظر بگیر.', 'مبین‌بودن همیشه به معنای نبود هیچ احتمال زبانی نیست.', 'قرینهٔ متصل یا منفصل ممکن است اجمال را برطرف کند.'], ['مجمل', 'مبین', 'قرینه']),
        topic('clarification', 'راه‌های رفع اجمال', 'مقصد مطلق و مقید', 'برای رفع اجمال باید به قرائن لفظی و مقامی، سیاق، بیان‌های دیگر و قواعد معتبر مراجعه کرد. در بررسی یک دلیل، نباید پیش از گردآوری قرائن، معنای احتمالی را به‌عنوان مراد قطعی معرفی کرد. همچنین باید روشن باشد که قرینه واقعاً ناظر به همان جهتِ اجمال است.', ['قرینه باید با محل اجمال ارتباط داشته باشد.', 'سیاق و کلام‌های مرتبط را بررسی کن.', 'میان احتمال معنایی و ظهور معتبر فرق بگذار.'], ['رفع اجمال', 'سیاق', 'قرینهٔ منفصل'])
      ]
    }
  ];

  function topic(id, title, group, explanation, exam, terms) {
    return { id, title, group, explanation, exam, terms, page: null };
  }

  const supplemental = window.VASIT_CONTENT || {};
  const addedGroups = Array.isArray(supplemental.supplementalGroups) ? supplemental.supplementalGroups : [];
  const commandGroupIndex = groups.findIndex(group => group.id === 'commands');
  groups.splice(commandGroupIndex < 0 ? groups.length : commandGroupIndex, 0, ...addedGroups);
  const detailedTopics = supplemental.topics && typeof supplemental.topics === 'object' ? supplemental.topics : {};
  groups.forEach(group => {
    group.topics = group.topics.map(item => ({
      ...item,
      ...(detailedTopics[item.id] || {}),
      summary: detailedTopics[item.id]?.summary || item.summary || item.exam || [],
      group: group.title
    }));
  });
  const allTopics = groups.flatMap(group => group.topics.map(item => ({ ...item, groupId: group.id, groupTitle: group.title })));
  const topicById = new Map(allTopics.map(item => [item.id, item]));
  let currentTopicId = allTopics[0]?.id || null;
  let currentTab = 'translation';
  let progress = loadProgress();
  let searchResultsEl = null;

  function loadProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return parsed && typeof parsed === 'object' && Array.isArray(parsed.done) ? new Set(parsed.done.filter(id => typeof id === 'string')) : new Set();
    } catch { return new Set(); }
  }
  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ done: [...progress] })); } catch { /* مرورگر ممکن است ذخیره‌سازی را مسدود کرده باشد */ }
  }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  }
  function setTheme(theme) {
    const allowed = ['purple', 'white', 'yellow', 'blue'];
    if (!allowed.includes(theme)) theme = 'purple';
    document.body.dataset.theme = theme;
    $$('[data-theme-choice]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
  }
  function renderProgress() {
    const count = allTopics.length;
    const completed = allTopics.filter(item => progress.has(item.id)).length;
    const percent = count ? Math.round(completed / count * 100) : 0;
    const label = $('#progress-label');
    const fill = $('#progress-fill');
    const detail = $('#progress-detail');
    if (label) label.textContent = `${toPersianDigits(percent)}٪`;
    if (fill) fill.value = percent;
    if (detail) detail.textContent = completed ? `${toPersianDigits(completed)} عنوان از ${toPersianDigits(count)} عنوان مطالعه شده است.` : 'هنوز عنوانی علامت‌گذاری نشده است.';
    const countEl = $('#topic-count');
    if (countEl) countEl.textContent = `${toPersianDigits(count)} عنوان`;
    $$('.nav-topic').forEach(button => {
      const done = progress.has(button.dataset.topicId);
      button.classList.toggle('done', done);
      const marker = $('.nav-done', button);
      if (done && !marker) button.insertAdjacentHTML('beforeend', '<span class="nav-done" aria-label="مطالعه شده">✓</span>');
      if (!done && marker) marker.remove();
    });
  }
  function toPersianDigits(value) { return String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]); }

  function renderNavigation() {
    const nav = $('#topic-nav');
    if (!nav) return;
    nav.replaceChildren();
    groups.forEach(group => {
      const wrapper = document.createElement('section');
      wrapper.className = 'nav-group';
      const heading = document.createElement('div');
      heading.className = 'nav-group-heading';
      heading.innerHTML = `<span><b>${escapeHTML(group.title)}</b><small>${escapeHTML(group.description)}</small></span><span class="nav-group-count">${toPersianDigits(group.topics.length)}</span>`;
      const items = document.createElement('div');
      items.className = 'nav-group-items';
      group.topics.forEach(item => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'nav-topic'; button.dataset.topicId = item.id;
        button.innerHTML = `<span class="nav-topic-title">${escapeHTML(item.title)}</span><span class="nav-topic-page">${item.page ? `ص ${toPersianDigits(item.page)}` : '—'}</span>`;
        button.addEventListener('click', () => openTopic(item.id));
        items.append(button);
      });
      wrapper.append(heading, items); nav.append(wrapper);
    });
    renderProgress();
  }

  function switchView(view) {
    const valid = ['overview', 'reader', 'map', 'summary', 'about'];
    if (!valid.includes(view)) view = 'overview';
    $$('.view-tab').forEach(tab => {
      const active = tab.dataset.view === view;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    $$('[data-panel]').forEach(panel => {
      const active = panel.dataset.panel === view;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
    const labels = { overview: 'نمای کلی', reader: 'شرح مباحث', map: 'نمودار جامع', summary: 'خلاصهٔ کتاب', about: 'درباره و امانت علمی' };
    const crumb = $('#breadcrumb');
    if (crumb) crumb.innerHTML = `<span>جلد اول</span><i>›</i><b>${labels[view]}</b>`;
    if (view === 'map') renderFullMap();
    if (view === 'summary') renderSummary();
    if (view === 'overview') renderOverviewMap();
    if (view === 'reader') $('#sidebar')?.classList.remove('open');
  }

  function openTopic(id) {
    const item = topicById.get(id);
    if (!item) return;
    currentTopicId = id;
    currentTab = 'translation';
    $('#topic-group-label').textContent = item.groupTitle;
    $('#topic-title').textContent = item.title;
    $('#topic-intro').textContent = item.explanation;
    $('#topic-page').textContent = item.page ? `صفحهٔ PDF: ${toPersianDigits(item.page)}` : 'شمارهٔ صفحه: نیازمند تطبیق با PDF';
    $$('.nav-topic').forEach(button => button.classList.toggle('active', button.dataset.topicId === id));
    $$('.reader-tab').forEach(tab => {
      const active = tab.dataset.topicTab === currentTab;
      tab.classList.toggle('active', active); tab.setAttribute('aria-selected', String(active));
    });
    renderTopicContent();
    const index = allTopics.findIndex(entry => entry.id === id);
    $('#prev-topic').disabled = index <= 0;
    $('#next-topic').disabled = index >= allTopics.length - 1;
    $('#mark-complete').textContent = progress.has(id) ? '✓ از حالت مطالعه‌شده خارج کن' : '✓ علامت‌گذاری به‌عنوان مطالعه‌شده';
    switchView('reader');
    history.replaceState(null, '', `#topic=${encodeURIComponent(id)}`);
    $('#sidebar')?.classList.remove('open');
  }

  function renderTopicContent() {
    const item = topicById.get(currentTopicId);
    const container = $('#topic-content');
    if (!item || !container) return;
    if (currentTab === 'arabic') {
      container.innerHTML = `<h3>عنوان عربی مبحث</h3><div class="arabic-title" lang="ar" dir="rtl">${escapeHTML(item.arabicTitle || 'عنوان عربی در فهرست ثبت نشده است.')}</div><p class="lead">این قسمت عنوان عربی و اصطلاح اصلی مبحث را نشان می‌دهد؛ متن پیوستهٔ کتاب در نسخهٔ PDF اصلی مطالعه می‌شود.</p>`;
    } else if (currentTab === 'translation') {
      container.innerHTML = `<h3>برگردان فارسی و صورت مسئله</h3><p>${escapeHTML(item.translation || item.title)}</p><div class="recap-box"><b>عنوان فارسی</b><p>${escapeHTML(item.title)}</p></div>`;
    } else if (currentTab === 'explain') {
      container.innerHTML = `<h3>شرح آموزشی</h3><p>${escapeHTML(item.explanation)}</p><p class="lead">روش مطالعه: نخست صورت مسئله و محل نزاع را روشن کن؛ سپس مبانی، دلیل‌ها، اشکال‌ها و نتیجه را جداگانه بررسی کن.</p><div class="recap-box"><b>پرسش راهنما</b><p>این بحث در کدام مرحله از فهم خطاب یا استنباط حکم نقش دارد؟ چه قیدی ممکن است نتیجه را تغییر دهد؟</p></div>`;
    } else if (currentTab === 'exam') {
      const points = item.summary || item.exam || [];
      container.innerHTML = `<h3>خلاصهٔ امتحانی</h3><ul>${points.map(point => `<li>${escapeHTML(point)}</li>`).join('')}</ul><div class="recap-box"><b>قالب پاسخ امتحانی</b><p>تعریف اصطلاح، محل نزاع، اقوال یا احتمالات، دلیل‌ها، نقدها و نتیجه را به همین ترتیب تنظیم کن.</p></div>`;
    } else if (currentTab === 'terms') {
      container.innerHTML = `<h3>اصطلاحات کلیدی</h3><div class="term-list">${(item.terms || []).map(term => `<span class="term-chip">${escapeHTML(term)}</span>`).join('')}</div><p class="lead">معنای دقیق اصطلاحات را با متن اصلی و تقریر استاد تطبیق بده.</p>`;
    } else {
      container.innerHTML = `<h3>نقشهٔ مبحث</h3><div class="topic-map-list">${['صورت مسئله', 'مبنای بحث', 'دلیل‌ها و قرائن', 'اشکال‌ها و پاسخ‌ها', 'نتیجه'].map((label, index) => `<button type="button" class="topic-map-node" data-map-step="${index}">${toPersianDigits(index + 1)}. ${label}</button>`).join('')}</div><div class="recap-box" id="topic-map-detail"><b>صورت مسئله</b><p>ابتدا پرسش دقیق این مبحث را از عنوان و متن درس مشخص کن.</p></div>`;
      $$('[data-map-step]', container).forEach(button => button.addEventListener('click', () => {
        const descriptions = [
          'پرسش اصلی و محدودهٔ نزاع را به زبان روشن بنویس.',
          'مبنای لفظی، عقلی یا اصولیِ هر دیدگاه را مشخص کن.',
          'دلیل‌ها و قرائن مرتبط را از یکدیگر جدا ساز.',
          'هر اشکال را کنار پاسخ مربوط به همان اشکال قرار بده.',
          'نتیجه را با رعایت قیود و بدون تعمیم بی‌دلیل بیان کن.'
        ];
        $('#topic-map-detail', container).innerHTML = `<b>${escapeHTML(button.textContent)}</b><p>${descriptions[Number(button.dataset.mapStep)]}</p>`;
      }));
    }
  }

  function renderOverviewMap() {
    const map = $('#overview-map');
    if (!map) return;
    map.replaceChildren();
    groups.forEach(group => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'overview-node';
      button.innerHTML = `<b>${escapeHTML(group.title)}</b><small>${escapeHTML(group.description)}</small><span class="node-pages">${toPersianDigits(group.topics.length)} مدخل آموزشی</span>`;
      button.addEventListener('click', () => openTopic(group.topics[0].id));
      map.append(button);
    });
  }

  function renderFullMap() {
    const map = $('#full-map');
    if (!map) return;
    map.replaceChildren();
    const root = document.createElement('div'); root.className = 'map-root';
    const rootButton = document.createElement('button'); rootButton.type = 'button'; rootButton.textContent = 'الوسیط فی أصول الفقه · جلد اول';
    root.append(rootButton); map.append(root);
    const connector = document.createElement('div'); connector.className = 'map-connect'; map.append(connector);
    groups.forEach(group => {
      const level = document.createElement('div'); level.className = 'map-level';
      group.topics.forEach(item => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'map-node'; button.textContent = item.title;
        button.addEventListener('click', () => {
          $$('.map-node', map).forEach(node => node.classList.remove('selected'));
          button.classList.add('selected');
          const detail = $('#map-detail');
          detail.innerHTML = `<span class="section-kicker">${escapeHTML(group.title)}</span><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.explanation)}</p><button type="button" class="action-button primary" id="map-open-topic">مطالعهٔ این مبحث</button>`;
          $('#map-open-topic', detail).addEventListener('click', () => openTopic(item.id));
        });
        level.append(button);
      });
      map.append(level);
    });
  }

  function renderSummary() {
    const summary = $('#book-summary');
    if (!summary || summary.dataset.rendered === 'yes') return;
    summary.dataset.rendered = 'yes';
    summary.innerHTML = groups.map(group => `<article class="summary-item"><h3>${escapeHTML(group.title)}</h3><p>${escapeHTML(group.description)}. محور این بخش، شناخت دقیق موضوع و نسبت آن با دلالت الفاظ و فرایند استنباط است. برای تسلط، تعریف‌ها را از متن اصلی استخراج کن و سپس محل نزاع، اقوال، ادله و نتیجه را در قالب یک جدول یا نقشهٔ ذهنی مرتب ساز.</p><div class="summary-pages">${toPersianDigits(group.topics.length)} مدخل آموزشی در این درگاه</div></article>`).join('');
    const checklist = $('#review-checklist');
    if (checklist && !checklist.dataset.rendered) {
      checklist.dataset.rendered = 'yes';
      const items = ['تعریف دقیق اصطلاحات هر مبحث را از متن استخراج کرده‌ام.', 'محل نزاع و اقوال مسئله را از یکدیگر جدا کرده‌ام.', 'برای هر قول، دلیل و پاسخ اشکال را می‌توانم توضیح بدهم.', 'موارد وجود قرینه و نبود قرینه را از هم تشخیص می‌دهم.', 'ارجاع صفحه‌ها را با نسخهٔ PDF خودم تطبیق داده‌ام.'];
      checklist.innerHTML = items.map((item, index) => `<label class="check-row"><input type="checkbox" data-review-check="${index}"><span>${item}</span></label>`).join('');
    }
  }

  function performSearch(query) {
    const term = query.trim().toLocaleLowerCase('fa');
    if (!term) { searchResultsEl?.remove(); searchResultsEl = null; return; }
    const matches = allTopics.filter(item => `${item.title} ${item.groupTitle} ${item.explanation} ${item.terms.join(' ')}`.toLocaleLowerCase('fa').includes(term)).slice(0, 10);
    if (!searchResultsEl) {
      searchResultsEl = document.createElement('div'); searchResultsEl.className = 'search-results'; searchResultsEl.id = 'search-results';
      $('.topbar-actions')?.append(searchResultsEl);
    }
    searchResultsEl.replaceChildren();
    if (!matches.length) { searchResultsEl.textContent = 'مطلبی با این عبارت پیدا نشد.'; return; }
    matches.forEach(item => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'search-result';
      button.textContent = `${item.title} — ${item.groupTitle}`;
      button.addEventListener('click', () => { openTopic(item.id); $('#global-search').value = ''; searchResultsEl?.remove(); searchResultsEl = null; });
      searchResultsEl.append(button);
    });
  }

  function exportWord() {
    const title = 'راهنمای آموزشی الوسیط فی أصول الفقه — جلد اول';
    const sections = groups.map(group => `<h2>${escapeHTML(group.title)}</h2><p>${escapeHTML(group.description)}</p>${group.topics.map(item => `<h3>${escapeHTML(item.title)}</h3><p dir="rtl"><b>عنوان عربی:</b> ${escapeHTML(item.arabicTitle || '')}</p><p><b>برگردان فارسی:</b> ${escapeHTML(item.translation || item.title)}</p><p><b>شرح آموزشی:</b> ${escapeHTML(item.explanation)}</p><ul>${(item.summary || item.exam || []).map(point => `<li>${escapeHTML(point)}</li>`).join('')}</ul><p><b>اصطلاحات:</b> ${(item.terms || []).map(escapeHTML).join('، ')}</p>`).join('')}`).join('');
    const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:Tahoma,Arial,sans-serif;direction:rtl;text-align:justify;line-height:2;margin:2cm;color:#222}h1,h2,h3{color:#51377e}h2{border-bottom:1px solid #ddd;padding-bottom:8px}li{margin:6px 0}</style></head><body><h1>${title}</h1><p>این جزوه، راهنمای آموزشی تألیفی است و جایگزین متن اصلی یا شرح استاد نیست. ارجاع صفحات باید با PDF تطبیق داده شود.</p>${sections}</body></html>`;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
    downloadBlob(blob, 'rahnamaye-alvasit-jeld1.doc');
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename;
    document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function installStudyAnimation() {
    const art = $('.hero-art');
    if (!art) return;
    art.classList.add('animation-ready');
    art.setAttribute('role', 'img');
    art.setAttribute('aria-label', 'انیمیشن طلبه‌ای با عبا که چهارزانو کتاب اصول می‌خواند، سر بلند می‌کند و چراغ فهم بالای سرش روشن می‌شود.');
    const head = $('#student-head', art);
    const bulb = $('#bulb-group', art);
    if (head) head.style.transformBox = 'view-box';
    if (bulb) bulb.style.transformBox = 'view-box';
    // CSS animation runs continuously. JS adds a visible state marker and restarts it on tab return.
    const restart = () => {
      art.classList.remove('animation-ready');
      void art.offsetWidth;
      art.classList.add('animation-ready');
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) restart(); });
  }

  function bindEvents() {
    $$('.view-tab').forEach(tab => tab.addEventListener('click', () => switchView(tab.dataset.view)));
    $$('[data-theme-choice]').forEach(button => button.addEventListener('click', () => setTheme(button.dataset.themeChoice)));
    $('#start-study')?.addEventListener('click', () => openTopic(allTopics[0].id));
    $('#mobile-menu-toggle')?.addEventListener('click', () => $('#sidebar')?.classList.toggle('open'));
    $('#global-search')?.addEventListener('input', event => performSearch(event.target.value));
    document.addEventListener('click', event => {
      if (searchResultsEl && !event.target.closest('.topbar-actions')) { searchResultsEl.remove(); searchResultsEl = null; }
    });
    $$('.reader-tab').forEach(tab => tab.addEventListener('click', () => {
      currentTab = tab.dataset.topicTab;
      $$('.reader-tab').forEach(other => { const active = other === tab; other.classList.toggle('active', active); other.setAttribute('aria-selected', String(active)); });
      renderTopicContent();
    }));
    $('#mark-complete')?.addEventListener('click', () => {
      if (!currentTopicId) return;
      if (progress.has(currentTopicId)) progress.delete(currentTopicId); else progress.add(currentTopicId);
      saveProgress(); renderProgress();
      $('#mark-complete').textContent = progress.has(currentTopicId) ? '✓ از حالت مطالعه‌شده خارج کن' : '✓ علامت‌گذاری به‌عنوان مطالعه‌شده';
    });
    $('#prev-topic')?.addEventListener('click', () => {
      const index = allTopics.findIndex(item => item.id === currentTopicId);
      if (index > 0) openTopic(allTopics[index - 1].id);
    });
    $('#next-topic')?.addEventListener('click', () => {
      const index = allTopics.findIndex(item => item.id === currentTopicId);
      if (index >= 0 && index < allTopics.length - 1) openTopic(allTopics[index + 1].id);
    });
    $('#copy-topic-link')?.addEventListener('click', async () => {
      const url = `${location.href.split('#')[0]}#topic=${encodeURIComponent(currentTopicId || '')}`;
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
        else { const input = document.createElement('textarea'); input.value = url; document.body.append(input); input.select(); document.execCommand('copy'); input.remove(); }
        $('#copy-topic-link').textContent = 'پیوند کپی شد ✓';
      } catch { $('#copy-topic-link').textContent = 'کپی خودکار ممکن نشد؛ نشانی صفحه را کپی کن'; }
      setTimeout(() => { const button = $('#copy-topic-link'); if (button) button.textContent = 'کپی پیوند این مبحث'; }, 2200);
    });
    $('#export-word')?.addEventListener('click', exportWord);
    $('#print-pdf')?.addEventListener('click', () => window.print());
    $('#summary-print')?.addEventListener('click', () => { switchView('summary'); window.print(); });
  }

  function init() {
    let theme = 'purple';
    try { theme = localStorage.getItem(THEME_KEY) || 'purple'; } catch { /* ignore */ }
    setTheme(theme);
    renderNavigation(); renderOverviewMap(); bindEvents(); installStudyAnimation();
    const hash = location.hash.match(/topic=([^&]+)/);
    if (hash) {
      try { const id = decodeURIComponent(hash[1]); if (topicById.has(id)) { openTopic(id); return; } } catch { /* invalid hash */ }
    }
    switchView('overview');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
