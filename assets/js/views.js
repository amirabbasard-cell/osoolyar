/* اصولیار — نمایش‌ها: خانه، صفحهٔ کتاب (۹ تب)، خلاصه، کتابخانه، جست‌وجو، فهرست */
(function () {
  'use strict';
  var C = OS.config, $ = OS.$, el = OS.el, fa = OS.fa;
  OS.views = {};
  OS._openEditor = null;   /* کلیدِ تبی که ادیتورِ درجایش باز است */
  var mediaUrls = {};

  /* ======================= ابزارهای نمایشِ متن ======================= */
  function classify(p) {
    if (p.indexOf('◆') === 0) return { cls: 'h', text: p.replace(/^◆\s*/, '') };
    var m = p.match(/^(مثال|نکته|پرسش|پاسخ|تمرین|هشدار)\s*:\s*([\s\S]*)$/);
    if (m) return { cls: 'box box-' + boxType(m[1]), label: m[1], text: m[2] };
    return { cls: '', text: p };
  }
  function boxType(label) {
    if (label === 'مثال' || label === 'تمرین') return 'example';
    if (label === 'نکته' || label === 'هشدار') return 'note';
    if (label === 'پرسش') return 'q';
    if (label === 'پاسخ') return 'a';
    return 'note';
  }

  OS.arToParas = function (raw) { return arToParas(raw); };

  OS.renderParagraphs = function (container, paras, opts) {
    opts = opts || {};
    OS.clear(container);
    if (opts.prepend) container.appendChild(opts.prepend);
    if (!paras || !paras.length) {
      container.appendChild(el('div', { class: 'empty' }, [
        el('b', { text: opts.emptyTitle || 'در این صفحه متنی از این بخش ثبت نشده است' }),
        el('span', { text: opts.emptyNote || 'صفحهٔ دیگری را امتحان کنید یا «کل بخش» را ببینید.' })
      ]));
      return;
    }
    paras.forEach(function (p) {
      var c = classify(p);
      if (c.cls === 'h') {
        container.appendChild(el('p', { class: 'h', text: c.text }));
      } else if (c.cls) {
        var box = el('div', { class: 'reading-box ' + c.cls });
        box.appendChild(el('span', { class: 'label', text: c.label }));
        splitText(c.text).forEach(function (t) { box.appendChild(el('p', { text: t })); });
        container.appendChild(box);
      } else {
        splitText(c.text).forEach(function (t) { container.appendChild(el('p', { text: t })); });
      }
    });
  };
  function splitText(t) {
    return String(t).split(/\n+/).filter(function (x) { return x.trim(); });
  }
  function wordCount(paras) {
    return (paras || []).reduce(function (s, p) { return s + String(p).trim().split(/\s+/).length; }, 0);
  }
  OS.wordCount = wordCount;

  /* ======================= خانه ======================= */

  /* متنِ عربیِ استخراج‌شده سطر‌به‌سطر است؛ سطرها را به پاراگراف‌های پیوسته تبدیل می‌کنیم
     و شماره‌های لاتین را به ارقامِ عربی می‌بریم تا یکدست دیده شود. */
  function arToParas(raw) {
    var txt = String(raw || '')
      .replace(/\r/g, '\n')
      .split('\n').map(function (l) { return l.trim(); }).filter(Boolean).join(' ')
      .replace(/([0-9])/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; })
      .replace(/\s+/g, ' ').trim();
    if (!txt) return [];
    var parts = txt.split(/(?=\s[٠-٩]{1,2}\.\s)/);
    return parts.map(function (p) { return p.trim(); }).filter(Boolean);
  }

  OS.views.home = function () {
    var root = OS.clear($('#view-home'));
    root.hidden = false;

    var hero = el('section', { class: 'hero' }, [
      el('div', { class: 'kicker', text: 'درگاه مطالعهٔ صفحه‌به‌صفحه' }),
      el('h1', { text: 'اصولیار' }),
      el('p', { class: 'lead', text: 'کتاب «الوسیط فی أصول الفقه» آیت‌الله جعفر سبحانی — هر صفحه با نُه تب: متن عربی، صفحهٔ PDF اصل، صفحهٔ PDF شرح، نکات تکمیلی استاد، شرح کامل، خلاصه، ترجمه، اصطلاحات کلیدی و نمودار.' })
    ]);

    root.appendChild(el('section', { class: 'teacher-card card' }, [
      el('div', { class: 'kicker', text: 'استادانِ درس' }),
      el('h3', { text: 'استاد علی‌اکبر دهقانی اشکذری · استاد امیرحسین حسنعلی تفتی' }),
      el('p', { class: 'small', text: 'این مجموعه، حاصلِ تدریسِ این دو بزرگوار بر کتابِ «الوسیط فی أصول الفقه» است. نکته‌های تکمیلیِ هر کدام، جداگانه در تبِ خودش در صفحهٔ کتاب ثبت می‌شود: «استاد دهقانی» و «استاد حسنعلی». دستِ هر دو درد نکند؛ خداوند بر عمر و دانششان بیفزاید. 🤲' }),
      el('a', { class: 'btn btn-sm btn-ghost', href: '#/welcome', text: 'متنِ کاملِ سپاسگزاری' })
    ]));

    var last = OS.settings.lastPage || { 1: 1, 2: 5 };
    var lastVol = OS.settings.volume || 1;
    var quick = el('div', { class: 'quick' }, [
      quickCard('#/p/' + lastVol + '/' + (last[lastVol] || 1), 'ادامهٔ مطالعه', 'آخرین صفحه‌ای که خواندید: جلد ' + fa(lastVol) + '، صفحهٔ ' + fa(last[lastVol] || 1)),
      quickCard('#/p/1/1', 'از آغازِ کتاب', 'جلد یکم، از صفحهٔ نخست'),
      quickCard('#/mabahith', 'فهرست مباحث', 'شرح و خلاصه، مبحث‌به‌مبحث و پیوسته'),
      quickCard('#/summary', 'خلاصهٔ دو جلد', 'متنِ کاملِ خلاصه + دانلودِ فایل'),
      quickCard('#/library', 'کتابخانه', 'فایل‌های PDF و DOCX برای دانلود'),
      quickCard('#/search', 'جست‌وجو در کتاب', 'در ترجمه، شرح، خلاصه و اصطلاحات'),
      quickCard('#/books', 'کتاب‌های همراه', 'الموجز، المبسوط و درسِ خارج — با لینکِ هر صفحه'),
      quickCard('#/questions', 'نمونه سؤالات', '۲۲۰ تشریحی + ۵۰ تستی برای هر جلد، مخصوصِ هر موضوع'),
      quickCard('#/dua', 'ادعیهٔ مطالعه', 'دعای مطالعه و دعای حافظه، هر یک جدا'),
      quickCard('#/welcome', 'خوش آمدید', 'چند خطی برای طلاب و دانشجویان + سه صلوات'),
      quickCard('#/admin', 'پنل استاد', 'ثبتِ نکات تکمیلی و ویرایشِ متن‌ها')
    ]);

    var stats = el('div', { class: 'stats' }, [
      stat('۴۹۲', 'صفحهٔ توضیح‌داده‌شده'),
      stat('۹', 'تب برای هر صفحه'),
      stat('۵۴', 'نمودار'),
      stat('۵۴۰', 'سؤال و تست'),
      stat('۱۳۱ هزار', 'واژهٔ شرح'),
      stat('۱۱۷ هزار', 'واژهٔ ترجمه')
    ]);

    var zoom = el('div', { class: 'card', style: '' }, []);
    zoom.appendChild(el('div', { class: 'panel' }, [
      el('div', { class: 'panel-head' }, [el('h3', { text: 'از کجا شروع کنم؟' })]),
      el('ol', { class: 'steps' }, [
        el('li', { text: 'صفحه را از نوارِ بالا انتخاب کنید (یا از فهرست، مبحث را پیدا کنید).' }),
        el('li', { text: 'تبِ «ترجمه» را بخوانید، بعد «شرح کامل» را برای فهمِ عمیق‌تر.' }),
        el('li', { text: 'برای مرورِ سریع، تبِ «خلاصهٔ کامل» و «نمودار» کافی است.' }),
        el('li', { text: 'نکاتِ استاد در همان صفحه، زیرِ تبِ «نکات تکمیلی استاد» می‌آید.' })
      ])
    ]));

    var grid = el('div', { class: 'hero-grid' }, [
      el('div', {}, [quick, stats]),
      el('div', {}, [zoom])
    ]);
    hero.appendChild(grid);
    root.appendChild(hero);

    root.appendChild(verseSection());
    root.appendChild(el('div', { style: 'height:.8rem' }));

    var vol2 = el('div', { class: 'card' }, []);
    var v2panel = el('div', { class: 'panel' });
    v2panel.appendChild(el('div', { class: 'panel-head' }, [
      el('h3', { text: 'فهرستِ کتاب — مقصدها و فصل‌ها' }),
      el('a', { class: 'btn btn-sm', href: '#/summary', text: 'خلاصهٔ کامل' })
    ]));
    var cols = el('div', { class: 'toc2' });
    v2panel.appendChild(cols);
    vol2.appendChild(v2panel);
    root.appendChild(el('div', { style: 'height:.8rem' }));
    root.appendChild(vol2);

    OS.data.tocTree().then(function (tree) {
      [1, 2].forEach(function (v) {
        var col = el('div', { class: 'toc2-col' }, [
          el('h4', { text: 'جلد ' + fa(v) + ' · فهرستِ کتاب تا صفحهٔ ' + fa(v === 1 ? 246 : 250) })
        ]);
        tree.filter(function (t) { return t.vol === v && t.level === 1; }).forEach(function (s) {
          var a = el('a', { class: 'toc2-item', href: '#/p/' + v + '/' + s.page + '/dual' }, [
            el('b', { text: s.title }),
            el('span', { text: 'ص ' + fa(s.page) })
          ]);
          a.addEventListener('click', function (e) { e.preventDefault(); OS.openChapter(v, s.page); });
          col.appendChild(a);
        });
        cols.appendChild(col);
      });
    });
  };
  function quickCard(href, title, note) {
    return el('a', { class: 'quick-card', href: href }, [el('b', { text: title }), el('span', { text: note })]);
  }
  function stat(b, s) {
    return el('div', { class: 'stat' }, [el('b', { text: b }), el('span', { text: s })]);
  }


  /* ---------------- نوارِ حالتِ ویرایش (فقط استاد) ---------------- */
  function editBar(vol, page) {
    return el('div', { class: 'edit-bar' }, [
      el('span', { class: 'edit-dot', 'aria-hidden': 'true' }),
      el('div', { class: 'edit-bar-text' }, [
        el('b', { text: 'حالتِ ویرایشِ استاد' }),
        el('span', { class: 'small muted', text: 'همین صفحه با همهٔ تب‌ها باز است؛ متنِ هر تب را همان‌جا ویرایش و ذخیره کنید.' })
      ]),
      el('div', { class: 'edit-bar-tools' }, [
        btn('💾 ذخیره', 'btn-sm btn-primary', function () { if (OS.admin && OS.admin.save) OS.admin.save(); }),
        btn('نکات استاد', 'btn-sm', function () { location.hash = '#/p/' + vol + '/' + page + '/notes'; }),
        btn('⬇ پشتیبان', 'btn-sm', function () { if (OS.admin && OS.admin.backup) OS.admin.backup(); }),
        btn('🚀 انتشار', 'btn-sm', function () { if (OS.admin && OS.admin.publishDialog) OS.admin.publishDialog(); }),
        btn('پنل', 'btn-sm', function () { location.hash = '#/admin'; }),
        btn('پایانِ ویرایش', 'btn-sm btn-ghost', function () { if (OS.admin && OS.admin.logout) OS.admin.logout(); })
      ])
    ]);
  }

  /* ---------------- پانویس: لینکِ همان صفحه در کتابخانهٔ فقاهت ---------------- */
  function eshiaFoot(vol, page) {
    var max = vol === 1 ? 246 : 250;
    var base = C.eshia.base;
    return el('div', { class: 'eshia-foot' }, [
      el('div', { class: 'eshia-foot-title' }, [
        el('b', { text: 'متنِ این صفحه در کتابخانهٔ مدرسهٔ فقاهت' }),
        el('span', { class: 'small muted', text: 'جلد ' + fa(vol) + '، صفحهٔ ' + fa(page) + ' — همین صفحه، همان‌جا هم در دسترس است.' })
      ]),
      el('div', { class: 'eshia-foot-links' }, [
        el('a', {
          class: 'eshia-url', target: '_blank', rel: 'noopener noreferrer',
          href: base + '/' + vol + '/' + page,
          text: 'lib.eshia.ir/' + C.eshia.bookId + '/' + fa(vol) + '/' + fa(page)
        }),
        linkBtn(base + '/' + vol + '/' + page, 'باز کردنِ صفحه در فقاهت', 'btn-sm btn-primary'),
        linkBtn(base + '/' + vol + '/0', 'شناسنامهٔ کتاب', 'btn-sm'),
        linkBtn(base + '/' + vol + '/' + (max + 1), 'فهرستِ جلد ' + fa(vol), 'btn-sm')
      ])
    ]);
  }

  /* ---------------- ویرایشگرِ درجای متن (برای استاد) ---------------- */
  function inlineEditor(panel, body, vol, page, key, label, text, hasOverride, opts) {
    opts = opts || {};
    var ta = el('textarea', { class: 'textarea edit-textarea', rows: String(opts.rows || 16), spellcheck: 'false' });
    ta.value = text || '';
    var preview = el('div', { class: 'reading' + (opts.arabic ? ' arabic-text' : ''), style: 'display:none' });
    var taWrap = el('div', {}, [ta]);

    function renderPreview() {
      var paras = opts.arabic ? arToParas(ta.value) : String(ta.value).split('\n').filter(function (x) { return x.trim(); });
      OS.renderParagraphs(preview, paras, { emptyTitle: 'متنی نوشته نشده است' });
    }

    var btnView = btn('دیدنِ متن', 'btn-sm', function () {
      if (taWrap.hidden) { taWrap.hidden = false; preview.hidden = true; btnView.textContent = 'دیدنِ متن'; }
      else { renderPreview(); taWrap.hidden = true; preview.hidden = false; btnView.textContent = 'برگشت به ویرایش'; }
    });

    body.appendChild(el('p', { class: 'small muted', text: opts.hint ||
      'هر پاراگراف را در یک خطِ جدا بنویسید. خطِ خالی لازم نیست. برای کادرِ مثال/نکته/پرسش، خط را با «مثال:»، «نکته:»، «پرسش:» یا «پاسخ:» شروع کنید؛ عنوانِ پاراگراف را با «◆» بیاورید.' }));
    body.appendChild(taWrap);
    body.appendChild(preview);
    body.appendChild(el('div', { class: 'edit-actions' }, [
      btn('💾 ذخیره', 'btn-primary', function () {
        var v = String(ta.value).replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
        if (!v) {
          OS.revertEdits(vol, page, key);
          OS.toast('خالی شد؛ متنِ اصلی نمایش داده می‌شود.', 'ok');
        } else {
          var patch = {};
          patch[key] = v;
          OS.setEdits(vol, page, patch);
          OS.toast('متنِ ' + label + ' ذخیره شد.', 'ok');
        }
        OS._openEditor = null;
        OS.rerender();
      }),
      btnView,
      btn('بازگشت به متنِ اصلی', 'btn-sm', function () {
        if (!confirm('متنِ ' + label + ' به نسخهٔ اصلی برگردد؟ (ویرایشِ شما پاک می‌شود)')) return;
        OS.revertEdits(vol, page, key);
        OS.toast('به متنِ اصلی برگشت.', 'ok');
        OS._openEditor = null;
        OS.rerender();
      }),
      btn('لغو', 'btn-sm btn-ghost', function () { OS._openEditor = null; OS.rerender(); }),
      hasOverride ? badge('ویرایش‌شده توسط استاد', 'badge-admin') : null
    ]));
    panel.appendChild(body);
  }


  /* ============================ صفحهٔ خوش‌آمدگویی ============================ */
  OS.views.welcome = function () {
    var root = OS.clear($('#view-welcome'));
    root.hidden = false;

    root.appendChild(el('section', { class: 'welcome-hero' }, [
      el('div', { class: 'kicker', text: 'خوش آمدید' }),
      el('h1', { text: 'به اصول‌یار خوش آمدید' }),
      el('p', { class: 'lead', text: 'این صفحه را برای شما نوشته‌ایم: طلابِ عزیز، دانشجویانِ گرامی و هر کسی که دلش می‌خواهد پای درسِ «اصول» بنشیند.' })
    ]));

    /* ---- دکمهٔ ورود به کتاب ---- */
    var goHome = function (e) {
      if (e) e.preventDefault();
      if (OS.markWelcomeSeen) OS.markWelcomeSeen();
      location.hash = '#/home';
    };
    var enterBtn = el('a', { class: 'btn btn-primary btn-enter', href: '#/home', text: 'ورود به صفحهٔ خانه ←' });
    enterBtn.addEventListener('click', goHome);
    var libBtn = el('a', { class: 'btn btn-enter-ghost', href: '#/questions', text: 'نمونه سؤالات' });
    var duaBtn = el('a', { class: 'btn btn-enter-ghost', href: '#/dua', text: 'ادعیهٔ مطالعه' });
    root.appendChild(el('div', { class: 'welcome-cta' }, [
      el('div', { class: 'enter-row' }, [enterBtn, libBtn, duaBtn]),
      el('span', { class: 'small muted', text: 'از هر دستگاهی که وارد شوید، نخست این صفحه می‌آید؛ با دکمهٔ بالا مستقیم به کتاب می‌روید.' })
    ]));

    /* ---- هدیه به امام زمان (عج) ---- */
    var gift = el('section', { class: 'imam-gift' });
    gift.appendChild(el('div', { class: 'kicker', text: 'هدیه' }));
    gift.appendChild(el('h2', { text: 'این کار، هدیه‌ای است به مولای ما، امام زمان (عجل‌الله تعالی فرجه)' }));
    gift.appendChild(el('p', { class: 'gift-ar', dir: 'rtl', text: 'اللَّهُمَّ عَجِّلْ لِوَلِيِّكَ الْفَرَجَ وَ الْعَافِيَةَ وَ النَّصْرَ' }));
    gift.appendChild(el('p', { text: 'هر چه در این سایت هست — ترجمه، شرح، خلاصه، سؤال، دعا و کتاب‌های همراه — پیش از آن‌که برای ما باشد، برای ایشان است. نه به این معنا که کاری کرده‌ایم، بلکه به این معنا که می‌خواهیم همین کارِ کوچک، نامه‌ای باشد به آستانِ مولایی که صاحبِ حقیقیِ علم و عدل است.' }));
    gift.appendChild(el('p', { text: 'ما در روزگاری زندگی می‌کنیم که امامِ خود را نمی‌بینیم؛ اما دستِ کم می‌توانیم درسِ خود را به نامِ او بخوانیم. هر صفحه‌ای که باز می‌کنید و هر سؤالی که می‌اندیشید، می‌تواند یک قدم در همان راه باشد: راهِ دانستن، راهِ انصاف، راهِ روشن‌کردنِ یک ابهام برای کسی که بعد از شما می‌آید. این‌گونه است که کارِ علمی، از «نمره» و «امتحان» بیرون می‌آید و رنگِ خدمت می‌گیرد.' }));
    gift.appendChild(el('p', { text: 'از شما یک خواهش داریم: هر بار که این کتاب را باز کردید، پیش از خواندن، یک صلوات برای سلامتی و فرجِ ایشان بفرستید؛ و ثوابِ همان صفحه‌ای که می‌خوانید را به روحِ مطهّرِ حضرت حجت (عج) هدیه کنید. اگر این کار با دعای شما همراه شود، همین چند صفحهٔ ساده، ارزشی دیگر پیدا می‌کند.' }));
    gift.appendChild(el("p", { class: "gift-note", text: "«اللَّهُمَّ کُنْ لِوَلِيِّكَ الْحُجَّةِ بْنِ الْحَسَنِ صَلَوَاتُكَ عَلَيْهِ وَ عَلَى آبَائِهِ فِي هَذِهِ السَّاعَةِ وَ فِي كُلِّ سَاعَةٍ وَلِيّاً وَ حَافِظاً وَ قَائِداً وَ نَاصِراً وَ دَلِيلاً وَ عَيْناً حَتَّى تُسْكِنَهُ أَرْضَكَ طَوْعاً وَ تُمَتِّعَهُ فِيهَا طَوِيلاً»" }));
    var giftBtn = el('button', { class: 'btn btn-primary', type: 'button', text: 'این هدیه را از من بپذیر 🤍' });
    var giftDone = el('p', { class: 'gift-thanks', hidden: 'hidden', text: 'قبول باشد، ان‌شاءالله. خداوند این نیت را در دفترِ خوبان ثبت کند.' });
    giftBtn.addEventListener('click', function () {
      giftBtn.disabled = true;
      giftBtn.textContent = 'ان‌شاءالله قبول باشد';
      giftDone.hidden = false;
    });
    gift.appendChild(el('div', { class: 'gift-act' }, [giftBtn, giftDone, el('a', { class: 'btn btn-ghost', href: '#/dua', text: 'دعای مطالعه و حافظه' })]));
    root.appendChild(gift);

    /* ---- سلام ---- */
    root.appendChild(card([
      el('h3', { text: 'سلام و درود' }),
      el('p', { text: 'سلام و درود بر شما که برای آموختن آمده‌اید. «اصول فقه» دانشی است که کلیدِ فهمِ احکامِ دین است؛ اگر با آن آشنا شوید، دیگر جمله‌های فقهی و استدلال‌های مجتهد برایتان پراکنده و پیچیده به نظر نمی‌رسد. اما این دانش، مثلِ هر دانشِ دیگری، اولش کمی سنگین است — و دقیقاً همین‌جاست که همراهی و ترتیب لازم است.' }),
      el('p', { text: 'این سایت را ساختیم تا این مسیر برای شما هموارتر شود: کتابِ «الوسیط فی أصول الفقه» اثرِ حضرت آیت‌الله جعفر سبحانی، صفحه‌به‌صفحه، با ترجمهٔ روان، شرحِ ساده، خلاصه، اصطلاحاتِ کلیدی و نمودار. نه لازم است چیزی را دانلود کنید، نه دنبالِ فایل بگردید؛ هر صفحه، خودش یک صفحهٔ کاملِ مطالعه است.' }),
      el('p', { text: 'چه طلبه باشید که تازه با اصطلاحات آشنا می‌شوید، چه دانشجوی حقوق یا فقه، و چه کسی که فقط کنجکاو است — این‌جا جای شماست. با هر اندازه از دانش که بیایید، همین‌جا می‌توانید شروع کنید: از صفحهٔ اول، یا از فهرستِ مباحث، یا حتی از «جست‌وجو». نیاز نیست از قبل چیزی بدانید.' })
    ]));

    /* ---- چطور استفاده کنیم ---- */
    root.appendChild(card([
      el('h3', { text: 'چطور از این سایت استفاده کنیم؟' }),
      el('p', { class: 'small muted', text: 'سه راهِ ساده که تجربه‌اش را برای شما بهتر می‌کند:' }),
      el('ol', { class: 'welcome-steps' }, [
        el('li', { text: 'اول «ترجمه» را بخوانید تا بفهمید مطلب چیست؛ بعد «شرح» را بخوانید تا عمیق شود. اگر وقت کم دارید، «خلاصه» و «نمودار» کافی است.' }),
        el('li', { text: 'اگر واژه‌ای غریبه بود، همان صفحه را رها نکنید؛ تبِ «اصطلاحات» همان صفحه را ببینید. اصطلاح‌شناخت، نیمی از راه است.' }),
        el('li', { text: 'متنِ عربی را هم یک‌بار ببینید؛ کم‌کم چشمِ شما با زبانِ کتاب آشنا می‌شود و این ارزشمندترین سرمایهٔ درسِ اصول است.' })
      ]),
      el('p', { class: 'small muted', text: 'از دکمهٔ «Aa» می‌توانید اندازهٔ فونت و رنگِ صفحه را به سلیقهٔ خودتان تغییر دهید؛ مثلاً برای مطالعهٔ شبانه، پوستهٔ «شب» بسیار چشم‌راحت‌تر است.' })
    ]));

    /* ---- صلوات ---- */
    var sal = el('section', { class: 'salawat-block' });
    sal.appendChild(el('div', { class: 'kicker', text: 'یک درخواستِ کوچک' }));
    sal.appendChild(el('h2', { text: 'سه صلوات، هدیهٔ شما به این کار' }));
    sal.appendChild(el('p', { text: 'هر کاری که در راهِ علم انجام می‌شود، اگر با یادِ اهل‌بیت (علیهم‌السلام) همراه شود، برکت می‌گیرد. از شما خواهش می‌کنیم پیش از اینکه درس را شروع کنید — یا بعد از اینکه یک صفحه را خواندید — سه صلوات بفرستید: یکی برای سلامتیِ وجودِ شریفِ حضرت حجت (ارواحنا فداه)، یکی برای سلامتی و توفیقِ استادِ درس، و یکی برای همهٔ کسانی که در این راه زحمت کشیده‌اند؛ و ثوابش را به هر کس که در دل دارید هدیه کنید.' }));
    var threeSalawat = ['اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَ آلِ مُحَمَّدٍ',
     'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَ آلِ مُحَمَّدٍ وَ عَجِّلْ فَرَجَهُمْ',
     'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَ آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَ آلِ إِبْرَاهِيمَ'];
    threeSalawat.forEach(function (t, i) {
      sal.appendChild(el('div', { class: 'salawat-card' }, [
        el('span', { class: 'salawat-no', text: fa(i + 1) }),
        el('p', { class: 'salawat-text', dir: 'rtl', text: t })
      ]));
    });
    var thanks = el('p', { class: 'salawat-thanks', hidden: 'hidden', text: 'خدا خیرتان بدهد 🤍 خواندید و هدیه کردید — ان‌شاءالله که برکتش در همین درس دیده شود.' });
    var btnSal = el('button', { class: 'btn btn-primary', type: 'button', text: 'خواندم و هدیه کردم 🤍' });
    btnSal.addEventListener('click', function () {
      btnSal.disabled = true;
      btnSal.textContent = 'ان‌شاءالله قبول باشد';
      thanks.hidden = false;
    });
    sal.appendChild(el('div', { class: 'gift-act' }, [btnSal, thanks]));
    root.appendChild(sal);

    /* ---- تشکر از استادانِ درس (هر دو بزرگوار) ---- */
    root.appendChild(card([
      el('div', { class: 'kicker', text: 'سپاسگزاری' }),
      el('h3', { text: 'با سپاسِ مفصل از استادانِ درس' }),
      el('p', { class: 'small muted', text: 'این مجموعه، پیش از هر چیز، حاصلِ زحمتِ دو استادِ گرامیِ این درس است. هر دو بزرگوار، هم تدریس کرده‌اند و هم نکته‌های تکمیلیِ خود را در همین سایت می‌نویسند؛ برای هر کدام یک دفترِ جداگانه در صفحهٔ کتاب ساخته شده است: تبِ «استاد دهقانی» و تبِ «استاد حسنعلی».' })
    ]));

    root.appendChild(card([
      el('div', { class: 'kicker', text: 'استادِ نخست' }),
      el('h3', { text: 'استاد علی‌اکبر دهقانی اشکذری' }),
      el('p', { class: 'thank-name', text: 'مدرّسِ درسِ اصول فقه' }),
      el('p', { text: 'این مجموعه، بخشی از برکتِ کلاسِ ایشان است. متنِ کتاب را نه به‌صورتِ گزارشی از اقوال، بلکه با دقتِ در عبارت و در «جهتِ» استدلال تدریس کرده‌اند؛ همان‌جاکه یک واژه (مانندِ معنای حرفی و اسمی، یا نسبتِ اطلاق و تقیید) کلِ مسئله را جابه‌جا می‌کند. حوصلهٔ ایشان در پاسخ به پرسش‌های تکراریِ شاگردان و صبرشان در روشن‌کردنِ مبهماتِ متن، چیزی است که ما را از حالتِ «خواندن» به حالتِ «فهمیدن» رساند.' }),
      el('p', { text: 'دستِ ایشان درد نکند که کلاسشان تنها جای انتقالِ معلومات نبود؛ جای «متد» بود. آنچه از ایشان آموخته شده، فهرستِ قاعده نیست، بلکه روشِ «دیدنِ مسئله» است — و این چیزی است که ادامه می‌یابد، حتی وقتی جلسه تمام شود.' })
    ]));

    root.appendChild(card([
      el('div', { class: 'kicker', text: 'استادِ دوم' }),
      el('h3', { text: 'استاد امیرحسین حسنعلی تفتی' }),
      el('p', { class: 'thank-name', text: 'مدرّسِ درسِ اصول فقه' }),
      el('p', { text: 'سپاسِ ما از ایشان نیز جداگانه است: زحمتِ تدریسِ متن، توضیحِ گام‌به‌گامِ مسائل، و آنچه در سال‌ها برای ما مبهم بود — تفاوتِ معنای حرفی و اسمی، رازِ وضعِ حروف، حقیقتِ اطلاق و تقیید، و راهِ رسیدن از ظاهرِ خطاب به بناءِ عقلا — با بیانی روشن از ایشان پی گرفته شد. آنچه در این سایت می‌بینید، در فهمِ مطلب، وام‌دارِ دقتِ ایشان است.' }),
      el('p', { text: 'همچنین از ایشان به‌خاطرِ همراهی در بازبینی و پالایشِ متن‌ها سپاسگزاریم؛ کاستی‌های این مجموعه از ما است و هر آنچه در آن درست است، از برکتِ آموخته‌های این دو بزرگوار.' })
    ]));

    root.appendChild(card([
      el('div', { class: 'kicker', text: 'دعا' }),
      el('p', { text: 'خدایا، دستانِ هر دو استاد را پر از خیر بگردان و هر دوست‌دارِ علمی را که چراغِ این راه شد، از دعای خیرِ طُلابِ خودش بهره‌مند کن. 🤲' })
    ]));

    /* ---- تقدیم ---- */
    var ded = el('section', { class: 'dedic-block' });
    ded.appendChild(el('div', { class: 'kicker', text: 'تقدیم‌نامه' }));
    ded.appendChild(el('h2', { text: 'ثوابِ این کار را تقدیم می‌کنیم' }));
    ded.appendChild(el('p', { text: 'کارِ علمی، وقتی بویِ دل می‌گیرد که برای کسی باشد. این مجموعه، هیچ ارزشی پیش از این ندارد؛ امیدِ ما این است که با نیتِ خالص و دعای شما، رنگ بگیرد و به نامِ کسانی بنشیند که خودشان دلی از دریا دارند.' }));
    [
      { t: 'به پیشگاهِ نورانیِ حضرت حجت (ارواحُنا فداه) — صاحبِ این کار', d: 'این مجموعه، نامه‌ای است به آستانِ مولای ما؛ به نیّتِ اینکه هر صفحه‌ای که خوانده می‌شود، قدمی در راهِ همان علمِ نافع و همان ظهور باشد. اللهم عجّل لولیک الفرج.' },
      { t: 'به محضرِ مقامِ معظمِ رهبری، حضرت آیت‌الله خامنه‌ای', d: 'که عمرشان، پناهِ غیبت و دست‌گیرِ خداخواهان این سرزمین است؛ و کلامشان هنوز هشدار می‌دهد که «علم، یا ابزارِ قدرتِ درونی است یا آلتِ بازیِ دیگران».' },
      { t: 'به ارواحِ همهٔ شهدا', d: 'آن‌ها که با خونِ خود، جای نشستن و اندیشیدن را باز کردند؛ علمِ امروزِ ما، محصولِ خاموشی‌های آن‌هاست.' },
      { t: 'به پدر و مادرِ عزیزم', d: 'که نخستین معلّمانِ من بودند؛ آن‌ها که دعای صبح و شبشان، چیزی است که هیچ دانشگاهی تدریس نمی‌کند. اگر بضاعتی دارم، از دامنِ آن‌هاست.' }
    ].forEach(function (x) {
      ded.appendChild(el('div', { class: 'dedic-item' }, [
        el('b', { text: x.t }),
        el('p', { text: x.d })
      ]));
    });
    ded.appendChild(el('p', { class: 'small muted', text: 'اگر شما هم دعایی برای این نیت‌ها کردید، همان برای ما کافی است. 🙏' }));
    root.appendChild(ded);

    root.appendChild(el('div', { class: 'welcome-actions' }, [
      el('a', { class: 'btn btn-primary', href: '#/p/1/1/translation', text: 'شروعِ مطالعه از صفحهٔ اول' }),
      el('a', { class: 'btn', href: '#/', text: 'ورود به خانه' }),
      el('a', { class: 'btn btn-ghost', href: '#/search', text: 'جست‌وجو در کتاب' })
    ]));
  };

  function card(children) {
    return el('div', { class: 'card welcome-card' }, [el('div', { class: 'panel' }, children)]);
  }

  /* ---------------- آیه و روایت (صفحهٔ خانه) ---------------- */
  function verseSection() {
    var wrap = el('section', { class: 'verse-block' });
    wrap.appendChild(el('div', { class: 'panel' }, [
      el('div', { class: 'verse-head' }, [
        el('span', { class: 'verse-badge', text: 'آیهٔ قرآن' }),
        el('span', { class: 'small muted', text: 'سورهٔ طه، آیهٔ ۱۱۴' })
      ]),
      el('p', { class: 'verse-ar', dir: 'rtl', text: '﴿ وَقُل رَّبِّ زِدْنِي عِلْمًا ﴾' }),
      el('p', { class: 'verse-tr', text: '«و بگو: پروردگارا! بر دانشِ من بیفزا.»' }),
      el('p', { text: 'این آیه کوتاه است، اما تمامِ برنامهٔ درس‌خواندن در آن خوابیده است. خداوند به پیامبرِ آخرالزمان — که معلمِ وحی است — می‌آموزد باز هم از او «افزایشِ علم» بخواه. نکتهٔ ظریفش این است که نفرمود «علم را به من بیاموز»، بلکه فرمود «زِدنی»؛ یعنی افزون کن. آدمی باید ظرفِ ذهنش را وسعت بدهد تا افزودن معنا بگیرد. و «علم» را نکره آورد تا هر دانشی را که به کارِ انسان و دینِ او بیاید در بر بگیرد: از نحو و صرف تا اصول و فقه، تا اخلاق و طبیعت‌شناسی.' }),
      el('p', { class: 'small muted', text: 'پس اگر در خواندنِ یک صفحه احساسِ کندی کردید، نگران نباشید؛ آیه خودش هم برای پیامبر خدا، «افزایش» می‌خواهد — یعنی هیچ‌کس در نقطهٔ پایان نیست.' })
    ]));

    wrap.appendChild(el('div', { class: 'panel' }, [
      el('div', { class: 'verse-head' }, [
        el('span', { class: 'verse-badge verse-badge-2', text: 'روایت' }),
        el('span', { class: 'small muted', text: 'پیامبر اکرم ﷺ' })
      ]),
      el('p', { class: 'verse-ar', dir: 'rtl', text: '«طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ»' }),
      el('p', { class: 'verse-tr', text: '«دانش‌جویی، بر هر مسلمانی واجب است.»' }),
      el('p', { text: 'این جمله سه کلید دارد. «طَلَب» یعنی جستن؛ پس علم با نشستنِ تنها در کلاس نمی‌آید، با دنبالِ آن رفتن می‌آید — پرسیدن، نوشتنِ نکته، جست‌وجو در دو کتاب، پی‌گیریِ یک اصطلاح. «فَريضَة» یعنی واجب، نه تفریح؛ یعنی اگر کسی راهِ فرض را نمی‌داند، نمی‌تواند نمازش را هم درست بفهمد. و «كُلِّ مُسْلِم» یعنی این وظیفه تنها به طلاب یا دانش‌جویانِ توصیه نمی‌شود؛ همه‌ایم مخاطب.' }),
      el('p', { text: 'و امام صادق (علیه‌السلام) در جمله‌ای تکان‌دهنده فرموده‌اند: «لَو عَلِمَ النّاسُ ما في فَضلِ العِلمِ لَطَلَبوهُ وَ لَو بِسَفكِ المُهَجِ وَ خَوضِ اللُّجَجِ» — اگر مردم می‌دانستند در فضیلتِ دانش چه نهفته است، آن را می‌جستند، هرچند با ریختنِ خون و فرو رفتن در دلِ دریاها.' }),
      el('p', { class: 'small muted', text: 'این‌که الان پشتِ میز یا با گوشی، می‌توانید به ترجمه و شرحِ همان صفحهٔ کتاب دسترسی داشته باشید، نعمتی است که خیلی‌ها برایش زحمت کشیده‌اند. یک صفحه بیشتر خواندن، قدردانی از همین فرصت است.' })
    ]));
    return wrap;
  }


  /* ============================ ادعیهٔ مطالعه و حافظه ============================ */
  OS.views.dua = function () {
    var root = OS.clear($('#view-dua'));
    root.hidden = false;

    var printBtn = el('button', { class: 'btn btn-sm', type: 'button', text: 'چاپ صفحه' });
    printBtn.title = 'چاپ یا ذخیرهٔ PDF از همین صفحه';
    printBtn.addEventListener('click', function () { window.print(); });
    root.appendChild(el('div', { class: 'page-head' }, [
      el('div', {}, [
        el('div', { class: 'kicker', text: 'ادعیه' }),
        el('h2', { text: 'دعای مطالعه و دعای حافظه' }),
        el('p', { class: 'small muted', text: 'دو دعا، هر یک جداگانه، با متنِ عربی، ترجمه و نشانیِ منبع؛ برای خواندن پیش و پس از درس.' })
      ]),
      printBtn
    ]));

    var duas = [
      {
        kicker: 'دعای مطالعه · پیش از درس',
        title: 'دعای مطالعه',
        ar: 'اللَّهُمَّ أَخْرِجْنِي مِنْ ظُلُمَاتِ الْوَهْمِ وَ أَكْرِمْنِي بِنُورِ الْفَهْمِ، اللَّهُمَّ افْتَحْ عَلَيْنَا أَبْوَابَ رَحْمَتِكَ وَ انْشُرْ عَلَيْنَا خَزَائِنَ عُلُومِكَ، بِرَحْمَتِكَ يَا أَرْحَمَ الرَّاحِمِينَ.',
        tr: '«خدایا! مرا از تاریکی‌های وهم بیرون آور و به نورِ فهم گرامی‌ام بدار. خدایا! درهای رحمتت را بر ما بگشا و گنجینه‌های دانشت را بر ما بگستران؛ به مهربانی‌ات، ای مهربان‌ترینِ مهربانان.»',
        src: 'مفاتیح‌الجنان، شیخ عباس قمی — بابِ «فیما یُستحبُّ قولُه عند المطالعة و الدراسة» (به نقل از خلاصة الأذکار)',
        note: 'کلیدِ این دعا یک تقابل است: «ظلماتِ وهم» در برابرِ «نورِ فهم». وهم آن است که چیزی را بر خلافِ واقعش بپنداریم؛ و درس‌خواندن، دقیقاً بیرون‌آمدن از همین تاریکی است. جملهٔ «افتح علینا» هم جمع است، نه مفرد: یعنی خواندن، تنها کارِ من نیست؛ با هم و برای هم می‌خوانیم.',
        when: 'هنگامِ شروعِ مطالعه، پیش از باز کردنِ کتاب.'
      },
      {
        kicker: 'دعای حافظه · پیش از حفظ و مرور',
        title: 'دعای حافظه',
        ar: 'اللَّهُمَّ ارْزُقْنِي فَهْمَ النَّبِيِّينَ وَ حِفْظَ الْمُرْسَلِينَ وَ إِلْهَامَ الْمَلَائِكَةِ الْمُقَرَّبِينَ، آمِينَ يَا رَبَّ الْعَالَمِينَ.',
        tr: '«خدایا! فهمِ پیامبران، نگه‌داشتِ فرستادگان و الهامِ فرشتگانِ مقرب را روزیِ من کن؛ آمین، ای پروردگارِ جهانیان.»',
        src: 'مرحوم شیخ بهایی در «تهذیب» برای زیادیِ حافظه؛ در کتاب‌های دعا و از جمله مفاتیح‌الجنان نقل شده است',
        note: 'این دعا سه چیز می‌خواهد و ترتیبشان بی‌حکمت نیست: اول «فهم» (درست فهمیدن)، بعد «حفظ» (نگه‌داشتن)، بعد «الهام» (راهِ تازه به ذهن رسیدن). یعنی حافظه‌ای که فهم ندارد، انبارِ بی‌کلید است.',
        when: 'پیش از حفظ‌کردن، و در شروعِ مرورِ مطالبِ پیشین.'
      }
    ];

    duas.forEach(function (d) {
      var card = el('section', { class: 'dua-card' });
      card.appendChild(el('div', { class: 'kicker', text: d.kicker }));
      card.appendChild(el('h3', { text: d.title }));
      card.appendChild(el('p', { class: 'dua-ar', dir: 'rtl', lang: 'ar', text: d.ar }));
      card.appendChild(el('p', { class: 'dua-tr', text: d.tr }));
      card.appendChild(el('p', { class: 'dua-when small muted', text: '🕰 ' + d.when }));
      card.appendChild(el('p', { class: 'dua-note', text: d.note }));
      card.appendChild(el('p', { class: 'dua-src small muted', text: '📖 منبع: ' + d.src }));

      var copyBtn = el('button', { class: 'btn btn-sm btn-primary', type: 'button', text: 'رونوشتِ متنِ عربی' });
      copyBtn.addEventListener('click', function () {
        var done = function () { OS.toast('متنِ عربی رونوشت شد.', 'ok', 2200); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(d.ar).then(done, function () { OS.toast('رونوشت ممکن نشد؛ دستی انتخاب کنید.', 'err', 2600); });
        } else {
          OS.toast('مرورگر رونوشت را پشتیبانی نمی‌کند.', 'err', 2400);
        }
      });
      card.appendChild(el('div', { class: 'dua-actions' }, [copyBtn]));
      root.appendChild(card);
    });

    /* ---- اذکارِ کمکیِ حافظه ---- */
    var extra = el('section', { class: 'panel' });
    extra.appendChild(el('div', { class: 'panel-head' }, [el('h3', { text: 'اذکارِ کمکی برای حافظه' })]));
    extra.appendChild(el('p', { class: 'small muted', text: 'این‌ها در کتاب‌های دعا در کنارِ دعای حافظه آمده‌اند؛ کوتاه‌اند و در فاصله‌های کوتاهِ روز خواندنی:' }));
    [
      { ar: 'سُبْحَانَ مَنْ لَا يَعْتَدِي عَلَى أَهْلِ مَمْلَكَتِهِ، سُبْحَانَ مَنْ لَا يَأْخُذُ أَهْلَ الْأَرْضِ بِأَلْوَانِ الْعَذَابِ، سُبْحَانَ الرَّءُوفِ الرَّحِيمِ، اللَّهُمَّ اجْعَلْ لِي فِي قَلْبِي نُورًا وَ بَصَرًا وَ فَهْمًا وَ عِلْمًا، إِنَّكَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', note: 'دعایی که پیامبر (ص) برای حافظه به امیرالمؤمنین (ع) آموخت — مفاتیح‌الجنان' },
      { ar: 'يَا حَيُّ يَا قَيُّومُ، لَا يَفُوتُ شَيْءٌ عِلْمُهُ وَ لَا يَئُودُهُ.', note: 'هر صبح پیش از سخن‌گفتن با کسی — به نقلِ مصباحِ کفعمی' },
      { ar: 'فَفَهَّمْنَاهَا سُلَيْمَانَ وَ كُلًّا آتَيْنَا حُكْمًا وَ عِلْمًا.', note: 'آیهٔ ۷۹ سورهٔ انبیاء؛ خواندنِ روزانهٔ آن برای فهم توصیه شده است' }
    ].forEach(function (x) {
      extra.appendChild(el('div', { class: 'dhikr' }, [
        el('p', { class: 'dhikr-ar', dir: 'rtl', lang: 'ar', text: x.ar }),
        el('p', { class: 'small muted', text: x.note })
      ]));
    });
    root.appendChild(extra);

    root.appendChild(el('p', { class: 'small muted dua-fine', text: 'این متن‌ها از کتاب‌های دعای معتبر (مفاتیح‌الجنان و نقل‌های آن) گرفته شده‌اند؛ برای اطمینانِ کامل، با نسخهٔ چاپی مقابله کنید. دعا جای تلاش را نمی‌گیرد: برنامهٔ مطالعه، تکرار و مرور، کارِ اصلیِ ماست.' }));

    root.appendChild(el('div', { class: 'dua-foot' }, [
      el('a', { class: 'btn', href: '#/welcome', text: 'خوش آمدید و سه صلوات' }),
      el('a', { class: 'btn', href: '#/home', text: 'خانه' }),
      el('a', { class: 'btn btn-ghost', href: '#/p/1/1/translation', text: 'شروعِ مطالعه' })
    ]));
  };

  /* ======================= صفحهٔ کتاب ======================= */
  OS.views.page = function (vol, page, tabId) {
    var root = OS.clear($('#view-page'));
    root.hidden = false;
    var tabs = C.tabs;
    tabId = tabId || OS.settings.pageTab || 'dual';
    if (tabs.every(function (t) { return t.id !== tabId; })) tabId = 'dual';
    if (tabs.every(function (t) { return t.id !== tabId; })) tabId = tabs[0].id;

    root.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'در حال بارگذاری…' })]));

    Promise.all([OS.data.page(vol, page), OS.data.toc(), OS.data.terms()]).then(function (res) {
      var pg = res[0], toc = res[1];
      OS.clear(root);
      if (!pg) {
        root.appendChild(el('div', { class: 'empty' }, [
          el('b', { text: 'این صفحه در داده‌ها نیست' }),
          el('span', { text: 'شمارهٔ صفحه را بررسی کنید (جلد ' + fa(vol) + ' تا صفحهٔ ' + fa(vol === 1 ? 246 : 250) + ').' })
        ]));
        return;
      }
      var sec = toc.filter(function (s) { return s.id === pg.sec; })[0] || {};
      var ed = OS.getEdits(vol, page);

      /* --- سرصفحه --- */
      var head = el('div', { class: 'page-head' });
      var left = el('div', {}, [
        el('div', { class: 'kicker', text: 'جلد ' + fa(vol) + ' · صفحهٔ ' + fa(page) + ' · صفحهٔ PDF ' + fa(pg.pdf) }),
        el('h2', { text: sec.title || 'بدون عنوان' }),
        el('div', { class: 'ar', text: sec.arTitle || '' }),
        el('div', { class: 'badges' }, [
          badge('بخش: ' + (sec.start ? fa(sec.start) + '–' + fa(sec.end) : '—')),
          badge('PDF اصل: ص ' + fa(pg.pdf)),
          ed.notes && ed.notes.length ? badge('نکات استاد: ' + fa(ed.notes.length), 'badge-admin') : null,
          OS.marks.isDone(vol, page) ? badge('خوانده‌شده', 'badge-ok') : null,
          OS.marks.isStar(vol, page) ? badge('نشان‌شده') : null
        ])
      ]);
      var actions = el('div', { class: 'page-actions' }, [
        linkBtn('https://lib.eshia.ir/' + C.eshia.bookId + '/' + vol + '/' + page, 'متن در سایت فقاهت', 'btn-sm'),
        btn('نشان‌کردن', 'btn-sm', function (e) {
          OS.marks.toggleStar(vol, page);
          OS.views.page(vol, page, tabId);
          e.target.textContent = OS.marks.isStar(vol, page) ? 'نشان‌شده ✓' : 'نشان‌کردن';
        }),
        btn(OS.marks.isDone(vol, page) ? 'خوانده شد ✓' : 'خوانده شد', 'btn-sm', function () {
          OS.marks.toggleDone(vol, page);
          OS.views.page(vol, page, tabId);
        }),
        OS.isEditing()
          ? btn('ویرایشگرِ کامل', 'btn-sm', function () { location.hash = '#/admin/page/' + vol + '/' + page; })
          : (OS.auth.isLoggedIn() ? btn('ویرایش این صفحه', 'btn-sm btn-primary', function () { location.hash = '#/admin/page/' + vol + '/' + page; }) : null)
      ]);
      head.appendChild(left);
      head.appendChild(actions);
      root.appendChild(head);

      if (OS.isEditing()) {
        root.appendChild(editBar(vol, page));
      }

      /* --- تب‌ها --- */
      var tabsBar = el('div', { class: 'tabs' }, [el('div', { class: 'tabs-scroll', role: 'tablist' })]);
      var scroll = tabsBar.querySelector('.tabs-scroll');
      tabs.forEach(function (t) {
        var count = '';
        if (t.id === 'notes' && ed.notes) count = fa(ed.notes.length);
        if (t.id === 'translation') count = fa(wordCount((pg.authored && (pg.tr2 || []).length) ? pg.tr2 : pg.tr));
        if (t.id === 'sharh') count = fa(wordCount(pg.sh));
        if (t.id === 'kholase') count = fa(wordCount(pg.kh));
        if (t.id === 'terms') count = fa((pg.terms || []).length);
        var b = el('button', {
          type: 'button', class: 'tab', role: 'tab',
          'aria-selected': t.id === tabId ? 'true' : 'false',
          'data-tab': t.id, title: t.title
        }, [t.short || t.title, count ? el('span', { class: 'n', text: count }) : null]);
        b.addEventListener('click', function () {
          location.hash = '#/p/' + vol + '/' + page + '/' + t.id;
        });
        scroll.appendChild(b);
      });
      root.appendChild(tabsBar);

      /* --- پنل --- */
      var panel = el('div', { class: 'panel', id: 'tab-panel' });
      root.appendChild(panel);

      /* --- پیمایشِ پایین --- */
      var foot = el('div', { class: 'panel-tools', style: 'margin-top:.8rem;justify-content:space-between' }, [
        btn('→ صفحهٔ قبل', 'btn-sm', function () { go(vol, page - 1); }),
        btn('صفحهٔ بعد ←', 'btn-sm btn-primary', function () { go(vol, page + 1); })
      ]);
      root.appendChild(foot);
      root.appendChild(eshiaFoot(vol, page));

      /* اگر استاد به صفحه/تبِ دیگری رفت، ادیتورِ باز به‌طورِ خودکار بسته شود */
      var target = vol + '-' + page + '-' + tabId;
      if (OS._editTarget !== target) { OS._openEditor = null; OS._editTarget = target; }

      renderTab(panel, tabId, vol, page, pg, sec, ed);
      OS.settings.volume = vol;
      OS.settings.lastPage = OS.settings.lastPage || {};
      OS.settings.lastPage[vol] = page;
      OS.saveSettings();
      syncPagebar(vol, page);
      markTocActive(pg.sec);
    }).catch(function (e) {
      OS.clear(root);
      root.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'خطا در بارگذاریِ داده' }), el('span', { text: 'اتصال یا فایل‌های data را بررسی کنید.' })]));
    });
  };

  function go(vol, page) {
    var max = vol === 1 ? 246 : 250;
    var min = vol === 1 ? 1 : 5;
    if (page < min) { vol = vol === 1 ? 1 : 1; page = vol === 1 ? 246 : 1; }
    if (page > max) { if (vol === 1) { vol = 2; page = 5; } else { page = max; } }
    location.hash = '#/p/' + vol + '/' + page;
  }

  function renderTab(panel, tabId, vol, page, pg, sec, ed) {
    OS.clear(panel);
    var headRow, body;
    function withHead(title, tools) {
      headRow = el('div', { class: 'panel-head' }, [
        el('h3', { text: title }),
        el('div', { class: 'panel-tools' }, tools || [])
      ]);
      panel.appendChild(headRow);
      body = el('div', {});
      panel.appendChild(body);
      return body;
    }

    if (tabId === 'arabic') {
      var arText = ed.ar != null ? String(ed.ar) : (pg.ar || '');
      if (OS.isEditing() && OS._openEditor === 'ar') {
        withHead('ویرایشِ متنِ عربی — صفحهٔ ' + fa(page), [badge('حالتِ ویرایش', 'badge-admin')]);
        inlineEditor(panel, body, vol, page, 'ar', 'متنِ عربی', arToParas(arText).join('\n\n'), ed.ar != null, { arabic: true, rows: 16 });
        return;
      }
      withHead('متنِ کاملِ عربی — صفحهٔ ' + fa(page), [
        btn('کپی', 'btn-sm', function () { copyText(arText); }),
        linkBtn(C.eshia.base + '/' + vol + '/' + page, 'متنِ تمیز در فقاهت', 'btn-sm'),
        btn('PDF این صفحه', 'btn-sm', function () { location.hash = '#/p/' + vol + '/' + page + '/pdf'; }),
        ed.ar != null ? badge('ویرایش‌شده توسط استاد', 'badge-admin') : null,
        OS.isEditing() ? btn('✎ ویرایشِ متنِ عربی', 'btn-sm btn-primary', function () { OS._openEditor = 'ar'; OS.rerender(); }) : null
      ]);
      body.className = 'reading arabic-text';
      var arParas = arToParas(arText);
      OS.renderParagraphs(body, arParas, { emptyTitle: 'متنِ عربیِ این صفحه استخراج نشده است' });
      body.appendChild(el('p', { class: 'small muted', text: 'این متن به‌صورتِ خودکار از PDF استخراج شده است؛ برای اطمینانِ کامل، تبِ «صفحه در PDF اصل» را ببینید.' }));
      return;
    }

    if (tabId === 'dual') {
      var arText = ed.ar != null ? String(ed.ar) : (pg.ar || '');
      var trParas = (ed.tr != null && Array.isArray(ed.tr)) ? ed.tr : ((pg.authored && (pg.tr2 || []).length) ? pg.tr2 : (pg.tr || []));
      withHead('صفحهٔ ' + fa(page) + ' — متنِ عربی و ترجمهٔ همان صفحه', [
        btn('نمایشِ اسکرولی', 'btn-sm btn-ghost', function () { OS.setReadMode('scroll'); location.hash = '#/read?v=' + vol + '&page=' + page + '&src=dual'; }),
        linkBtn(C.eshia.base + '/' + vol + '/' + page, 'متن در فقاهت', 'btn-sm'),
        OS.isEditing() ? btn('✎ ویرایشِ ترجمه', 'btn-sm btn-primary', function () { OS._openEditor = 'tr'; OS.rerender(); }) : null
      ]);
      if (OS.isEditing() && OS._openEditor === 'tr') {
        inlineEditor(panel, body, vol, page, 'tr', 'ترجمهٔ فارسی', trParas.join('\n\n'), ed.tr != null, { rows: 16 });
        return;
      }
      var dual = el('div', { class: 'dual' });
      var colAr = el('div', { class: 'dual-col dual-ar' }, [
        el('div', { class: 'dual-head', text: 'متنِ عربیِ صفحهٔ ' + fa(page) }),
        el('div', { class: 'dual-body reading arabic-text', dir: 'rtl' })
      ]);
      var colTr = el('div', { class: 'dual-col dual-tr' }, [
        el('div', { class: 'dual-head', text: 'ترجمهٔ فارسیِ همین صفحه' }),
        el('div', { class: 'dual-body reading', dir: 'rtl' })
      ]);
      OS.renderParagraphs(colAr.lastChild, arToParas(arText), { emptyTitle: 'متنِ عربیِ این صفحه استخراج نشده است' });
      if (trParas.length) OS.renderParagraphs(colTr.lastChild, trParas);
      else colTr.lastChild.appendChild(el('p', { class: 'small muted', text: 'برای این صفحه ترجمه‌ای ثبت نشده است.' }));
      dual.appendChild(colAr);
      dual.appendChild(colTr);
      body.appendChild(dual);
      var nav = el('div', { class: 'panel-tools', style: 'margin-top:.9rem;justify-content:space-between' }, [
        btn('→ صفحهٔ قبل', 'btn-sm', function () { go(vol, page - 1); }),
        el('span', { class: 'small muted', text: 'ترجمه با همین صفحه هم‌تراز شده است.' }),
        btn('صفحهٔ بعد ←', 'btn-sm btn-primary', function () { go(vol, page + 1); })
      ]);
      body.appendChild(nav);
      return;
    }

    if (tabId === 'pdf' || tabId === 'pdfsharh') {
      var isOrig = tabId === 'pdf';
      var src = isOrig ? C.pdf.original : C.pdf.sharh;
      var pageNo = isOrig ? pg.pdf : sharhPage(pg);
      var fb = pdfNeedsFallback();
      withHead(isOrig ? 'صفحهٔ ' + fa(page) + ' در PDFِ اصل' : 'PDFِ شرحِ فارسی (صفحهٔ تقریبی ' + fa(pageNo) + ')', fb ? [
        btn('بستنِ نمایش', 'btn-sm btn-ghost', function () { OS.clear(body); })
      ] : [
        linkBtn(src + '#page=' + pageNo, 'باز کردن در پنجرهٔ تازه', 'btn-sm btn-primary'),
        el('a', { class: 'btn btn-sm', href: src, download: '', text: 'دانلودِ PDF' }),
        btn('بستنِ نمایش', 'btn-sm', function () { OS.clear(body); })
      ]);
      body.appendChild(el('div', { class: 'pdf-note' }, [
        el('span', { class: 'small muted', text: isOrig
          ? 'صفحهٔ ' + fa(pageNo) + ' از فایلِ اصلیِ عربی (۵۲۱ صفحه) — نگاشتِ دقیق با متنِ همین صفحه.'
          : 'صفحهٔ ' + fa(pageNo) + ' از فایلِ PDFِ شرحِ فارسی (۴۹۰ صفحه). این فایل کتابی جداگانه است و شمارهٔ صفحهٔ آن با متنِ الوسیط دقیقاً یکی نیست؛ شمارهٔ تقریبی نشان داده می‌شود و می‌توانید صفحه را جابه‌جا کنید.' })
      ]));
      var frameSrc = src + '#page=' + pageNo + '&zoom=page-width&view=FitH';
      function mountFrame() {
        OS.clear(body);
        body.appendChild(el('div', { class: 'pdf-note' }, [el('span', { class: 'small muted', text: 'اگر کادرِ زیر خالی ماند، از دکمهٔ «باز کردن در پنجرهٔ تازه» استفاده کنید.' })]));
        body.appendChild(el('iframe', { class: 'pdf-frame', src: frameSrc, title: 'نمایش PDF', loading: 'lazy' }));
      }
      if (fb) {
        body.appendChild(el('div', { class: 'pdf-fallback' }, [
          el('h4', { text: isOrig ? 'صفحهٔ ' + fa(pageNo) + ' از PDFِ اصل' : 'صفحهٔ ' + fa(pageNo) + ' از PDFِ شرح' }),
          el('p', { class: 'small muted', text: 'صفحه درونِ همین برنامه (موتورِ PDF.js) نمایش داده می‌شود؛ اگر تصویر نیامد، از دکمه‌های زیر استفاده کنید.' }),
          el('div', { class: 'panel-tools' }, [
            el('a', { class: 'btn btn-sm btn-primary', href: frameSrc, target: '_blank', rel: 'noopener noreferrer', text: '📖 باز کردن در نمایشگرِ PDF' }),
            el('a', { class: 'btn btn-sm', href: src, download: '', text: '⬇ دانلودِ PDF' }),
            btn('نمایشِ ساده (iframe)', 'btn-sm', function () { mountFrame(); })
          ])
        ]));
        var holder = el('div', { class: 'pdf-viewer' });
        body.appendChild(holder);
        mountCanvas(holder, src, pageNo, isOrig);
        return;
      }
      mountFrame();
      return;
    }

    if (tabId === 'notes' || tabId === 'notesdeh') {
      var who = tabId === 'notesdeh' ? 'dehghani' : 'hasanali';
      var whoName = who === 'dehghani' ? 'استاد علی‌اکبر دهقانی اشکذری' : 'استاد امیرحسین حسنعلی تفتی';
      var allNotes = ed.notes || [];
      var mineOnly = allNotes.filter(function (b) { return (b.author || 'hasanali') === who; });
      var me = OS.auth.me();
      var canEdit = OS.isEditing() && me && me.key === who;
      withHead('نکاتِ ' + whoName, [
        canEdit ? badge('در حالِ ویرایش', 'badge-admin')
          : (OS.isEditing() && me && me.key !== who
            ? el('span', { class: 'small muted', text: 'این نکته‌ها را ' + whoName + ' می‌نویسد؛ شما نکاتِ خودتان را در تبِ خویش بنویسید.' })
            : (OS.auth.isLoggedIn()
              ? btn('ویرایشِ نکات', 'btn-sm btn-primary', function () { OS.editMode = true; OS.views.page(vol, page, tabId); })
              : el('span', { class: 'small muted', text: 'این بخش فقط از پنلِ استاد قابلِ ویرایش است.' })))
      ]);
      if (canEdit && OS.admin && OS.admin.notesEditor) {
        body.className = 'notes-edit-body';
        OS.admin.notesEditor(body, vol, page, mineOnly, who);
        return;
      }
      body.className = 'notes-body';
      renderNotes(body, vol, page, mineOnly);
      return;
    }

    if (tabId === 'chart') {
      withHead('نمودارِ این بخش', [
        sec.chart ? linkBtn(C.chartsRoot + sec.chart + '.webp', 'باز کردنِ تصویر', 'btn-sm') : null
      ]);
      body.className = 'chart-wrap';
      if (sec.chart) {
        var img = el('img', {
          src: C.chartsRoot + sec.chart + '.webp', alt: 'نمودار ' + (sec.title || ''),
          loading: 'lazy', width: '1000', height: '620'
        });
        body.appendChild(img);
        body.appendChild(el('p', { class: 'small muted', text: 'نمودار مربوط به بخشِ «' + (sec.title || '') + '» است و برای همهٔ صفحه‌های همین بخش نمایش داده می‌شود.' }));
      } else {
        body.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'برای این بخش نمودار ثبت نشده است' })]));
      }
      return;
    }

    if (tabId === 'mujaz' || tabId === 'kharej') {
      withHead(tabId === 'mujaz' ? 'این مبحث در الموجز و المبسوط' : 'این مبحث در درسِ خارج (المحصول)', [
        el('a', { class: 'btn btn-sm btn-ghost', href: '#/books' + (tabId === 'mujaz' ? '?k=mujaz' : '?k=kharej'), text: 'همهٔ مدخل‌ها' }),
        el('a', { class: 'btn btn-sm btn-ghost', href: '#/read?v=' + vol + '&src=translation&page=' + page, text: 'مطالعهٔ پیوسته' })
      ]);
      body.className = 'xref-body';
      if (tabId === 'mujaz' && OS.renderMujazTab) OS.renderMujazTab(body, sec, vol, page);
      else if (tabId === 'kharej' && OS.renderKharejTab) OS.renderKharejTab(body, sec, vol, page);
      else body.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'در حال بارگذاری…' })]));
      return;
    }

    if (tabId === 'terms') {
      withHead('لغات و اصطلاحاتِ کلیدیِ این صفحه', []);
      return OS.data.termsList().then(function (list) {
        var map = {};
        list.forEach(function (t) { map[t.id] = t; });
        var items = (pg.terms || []).map(function (id) { return map[id]; }).filter(Boolean);
        if (!items.length) {
          body.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'اصطلاحِ شاخصی در این صفحه یافت نشد' })]));
          return;
        }
        var wrap = el('div', { class: 'terms' });
        items.forEach(function (t) {
          wrap.appendChild(el('div', { class: 'term' }, [
            el('b', { text: t.term }),
            el('p', { text: t.def })
          ]));
        });
        body.appendChild(wrap);
        body.appendChild(el('p', { class: 'small muted', text: 'اصطلاحات از واژه‌نامهٔ کتاب و متنِ همین صفحه استخراج شده‌اند.' }));
      });
    }

    /* تب‌های متنی: ترجمه / شرح / خلاصه */
    var conf = {
      translation: { key: 'tr', title: 'ترجمهٔ فارسیِ این صفحه', over: ed.tr, props: ['translation'], key2: 'tr2' },
      sharh: { key: 'sh', title: 'شرحِ کاملِ این صفحه', over: ed.sh, props: ['sharh'], key2: 'sh2' },
      kholase: { key: 'kh', title: 'خلاصهٔ این صفحه', over: ed.kh, props: ['kholase'], key2: 'kh2' }
    }[tabId];
    var authored = !conf.over && pg.authored && (pg[conf.key2] || []).length;

    var paras = conf.over ? String(conf.over).split('\n').filter(function (x) { return x.trim(); })
      : (authored ? pg[conf.key2] : pg[conf.key]);

    if (OS.isEditing() && OS._openEditor === conf.key) {
      withHead('ویرایشِ ' + conf.title, [badge('حالتِ ویرایش', 'badge-admin')]);
      inlineEditor(panel, body, vol, page, conf.key, conf.title,
        (paras || []).join('\n\n'), !!conf.over, { rows: 18 });
      return;
    }

    var tools = [
      btn('کپی', 'btn-sm', function () { copyText((paras || []).join('\n')); }),
      btn('کلِ بخش', 'btn-sm', function () { showFullSection(panel, tabId, sec, vol, page); }),
      conf.over ? badge('ویرایش‌شده توسط استاد', 'badge-admin') : null,
      OS.isEditing() ? btn('✎ ویرایشِ این متن', 'btn-sm btn-primary', function () { OS._openEditor = conf.key; OS.rerender(); }) : null
    ];
    withHead(conf.title, tools);
    body.className = 'reading';
    var alignNote = el('div', { class: 'callout small' }, [
      el('b', { text: 'هم‌تراز با متنِ عربیِ صفحهٔ ' + fa(page) + ': ' }),
      el('span', { text: authored
        ? (tabId === 'translation' ? 'ترجمهٔ ساده و تحت‌اللفظیِ همین صفحه؛ از همان واژه‌ای آغاز می‌شود که متنِ عربی آغاز شده است. '
          : tabId === 'sharh' ? 'شرحِ مبحث‌به‌مبحثِ همین صفحه؛ از همان مبحثی آغاز می‌شود که صفحه با آن آغاز شده است. '
          : 'خلاصهٔ همین صفحه، از همان آغازِ صفحه تا پایانِ آن. ')
        : (tabId === 'kholase'
          ? 'بخشی از خلاصهٔ فصلِ «' + (sec.title || '') + '» که به محتوای همین صفحه مربوط است. '
          : (tabId === 'sharh' ? 'شرحِ همین صفحه از متنِ عربیِ صفحهٔ ' + fa(page) + '. ' : 'ترجمهٔ همین صفحه از متنِ عربیِ صفحهٔ ' + fa(page) + '. ')) }),
      el('a', { href: '#/p/' + vol + '/' + page + '/dual', text: 'دیدنِ رو‌به‌رو با متنِ عربی' })
    ]);
    if (tabId === 'kholase' && (!paras || !paras.length)) {
      body.appendChild(alignNote);
      if (true) {
        body.appendChild(el('div', { class: 'empty' }, [
          el('b', { text: 'خلاصهٔ این صفحه جداگانه نوشته نشده است' }),
          el('span', { text: 'خلاصه در این کتاب فصل‌به‌فصل نوشته شده؛ همین صفحه در خلاصهٔ فصلِ «' + (sec.title || '') + '» آمده است.' })
        ]));
        return;
      }
    }
    OS.renderParagraphs(body, paras, {
      prepend: alignNote,
      emptyTitle: 'برای این صفحه متنی از این بخش نمانده است',
      emptyNote: 'دکمهٔ «کلِ بخش» را بزنید تا متنِ کاملِ بخش را ببینید.'
    });
    body.appendChild(el('p', { class: 'small muted', text: 'تقسیمِ متن بر صفحه‌ها بر پایهٔ مرزهای بخش‌ها در فهرستِ رسمیِ کتاب انجام شده است؛ ممکن است یک پاراگراف در صفحهٔ پیش یا پس باشد. متنِ کاملِ بخش با دکمهٔ «کلِ بخش» در دسترس است.' }));
  }

  var _pdfjs = null;
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (_pdfjs) return _pdfjs;
    _pdfjs = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'assets/pdfjs/pdf.min.js';
      s.async = true;
      s.onload = function () {
        try {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.min.js';
        } catch (e) {}
        resolve(window.pdfjsLib);
      };
      s.onerror = function () { reject(new Error('pdfjs')); };
      document.head.appendChild(s);
    });
    return _pdfjs;
  }

  function mountCanvas(holder, src, pageNo, isOrig) {
    OS.clear(holder);
    var status = el('div', { class: 'pdf-status small muted', text: 'در حالِ آماده‌سازیِ نمایشِ صفحه…' });
    var canvas = el('canvas', { class: 'pdf-canvas', role: 'img', 'aria-label': 'صفحهٔ PDF' });
    var nav = el('div', { class: 'panel-tools pdf-nav' });
    holder.appendChild(status);
    holder.appendChild(canvas);
    holder.appendChild(nav);

    var doc = null, cur = Math.max(1, parseInt(pageNo, 10) || 1), total = 0, busy = false;

    function fail(msg) {
      OS.clear(holder);
      holder.appendChild(el('div', { class: 'pdf-fallback' }, [
        el('p', { class: 'small muted', text: msg }),
        el('a', { class: 'btn btn-primary pdf-big', href: src + '#page=' + cur, target: '_blank', rel: 'noopener noreferrer', text: '📖 باز کردنِ فایلِ PDF' }),
        el('a', { class: 'btn btn-outline pdf-big', href: src, download: '', text: '⬇ دانلودِ فایل' })
      ]));
    }

    function draw() {
      if (!doc || busy) return;
      busy = true;
      canvas.hidden = false;
      status.hidden = false;
      status.textContent = 'در حالِ نمایشِ صفحهٔ ' + fa(cur) + ' از ' + fa(total) + '…';
      doc.getPage(cur).then(function (page) {
        var base = page.getViewport({ scale: 1 });
        var avail = Math.max(260, holder.clientWidth || 320) - 2;
        var scale = avail / base.width;
        var vp = page.getViewport({ scale: scale });
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.floor(vp.width * dpr);
        canvas.height = Math.floor(vp.height * dpr);
        canvas.style.width = '100%';
        canvas.style.height = 'auto';
        var ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return page.render({ canvasContext: ctx, viewport: vp }).promise;
      }).then(function () {
        status.hidden = true;
        busy = false;
        buildNav();
      }).catch(function () {
        busy = false;
        fail('نمایشِ این صفحه ممکن نشد. از دکمه‌های زیر استفاده کنید.');
      });
    }

    function buildNav() {
      OS.clear(nav);
      nav.appendChild(el('span', { class: 'small muted', text: 'صفحهٔ ' + fa(cur) + ' از ' + fa(total) }));
      nav.appendChild(btn('→ صفحهٔ قبل', 'btn-sm', function () {
        if (cur > 1) { cur--; draw(); }
      }));
      nav.appendChild(btn('صفحهٔ بعد ←', 'btn-sm btn-primary', function () {
        if (cur < total) { cur++; draw(); }
      }));
      nav.appendChild(el('a', { class: 'btn btn-sm btn-ghost', href: src + '#page=' + cur, target: '_blank', rel: 'noopener noreferrer', text: 'باز کردنِ فایل' }));
    }

    loadPdfJs().then(function (pdfjs) {
      return pdfjs.getDocument({ url: src }).promise;
    }).then(function (d) {
      doc = d;
      total = d.numPages;
      if (cur > total) cur = total;
      draw();
    }).catch(function () {
      fail('موتورِ نمایشِ PDF بارگذاری نشد (اتصال یا محدودیتِ مرورگر). فایل را با دکمه‌های زیر باز کنید.');
    });
  }

  function pdfNeedsFallback() {
    /* iframeِ PDF در مرورگرهای موبایل/اندروید رندر نمی‌شود → مسیرِ جایگزین */
    var ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|Mobile|Silk|Opera Mini|Windows Phone/i.test(ua)) return true;
    if (window.matchMedia && window.matchMedia('(pointer:coarse)').matches && window.innerWidth < 900) return true;
    return false;
  }

  function sharhPage(pg) {
    /* نگاشتِ تقریبیِ صفحهٔ چاپی → صفحهٔ PDFِ شرح (آن کتاب شماره‌گذاریِ مستقل دارد) */
    var total = pg.vol === 1 ? 246 : 250;
    var ratio = 472 / 496;
    return Math.max(18, Math.min(490, Math.round(18 + (pg.vol === 1 ? pg.p : 246 + pg.p) * ratio)));
  }

  function showFullSection(panel, tabId, sec, vol, page) {
    var body = el('div', { class: 'reading' });
    OS.clear(panel);
    panel.appendChild(el('div', { class: 'panel-head' }, [
      el('h3', { text: 'متنِ کاملِ بخش: ' + (sec.title || '') }),
      el('div', { class: 'panel-tools' }, [
        btn('بازگشت به صفحه', 'btn-sm', function () { OS.views.page(vol, page, tabId); })
      ])
    ]));
    panel.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'در حال بارگذاری…' })]));
    OS.data.section(sec.id).then(function (s) {
      OS.clear(panel);
      panel.appendChild(el('div', { class: 'panel-head' }, [
        el('h3', { text: 'متنِ کاملِ بخش: ' + (s.title || '') }),
        el('div', { class: 'panel-tools' }, [
          btn('بازگشت به صفحه', 'btn-sm', function () { OS.views.page(vol, page, tabId); })
        ])
      ]));
      var paras = tabId === 'translation' ? s.translation : (tabId === 'sharh' ? s.sharh : []);
      if (tabId === 'kholase') {
        panel.appendChild(el('div', { class: 'empty' }, [
          el('b', { text: 'خلاصه به‌صورتِ فصل‌به‌فصل است' }),
          el('span', { text: 'برای دیدنِ خلاصهٔ کامل، بخشِ «خلاصهٔ کتاب» را باز کنید.' })
        ]));
        return;
      }
      panel.appendChild(body);
      OS.renderParagraphs(body, paras);
    });
  }

  /* ---------------- نکاتِ استاد ---------------- */
  function renderNotes(container, vol, page, blocks) {
    if (!blocks.length) {
      container.appendChild(el('div', { class: 'empty' }, [
        el('b', { text: 'هنوز نکته‌ای برای این صفحه ثبت نشده است' }),
        el('span', { text: 'استاد می‌تواند از پنلِ استاد، متن، عکس، صوت یا ویدیو اضافه کند؛ نکاتِ هر استاد جدا نگه داشته می‌شود.' })
      ]));
      return;
    }
    blocks.forEach(function (b) {
      var box = el('div', { class: 'reading-box box box-note', style: 'margin-bottom:.7rem' });
      if (b.title) box.appendChild(el('span', { class: 'label', text: b.title }));
      if (b.type === 'text') {
        String(b.text || '').split(/\n+/).forEach(function (t) { if (t.trim()) box.appendChild(el('p', { text: t })); });
      } else if (b.type === 'image') {
        box.appendChild(mediaNode(b, 'image'));
      } else if (b.type === 'audio') {
        box.appendChild(mediaNode(b, 'audio'));
      } else if (b.type === 'video') {
        box.appendChild(mediaNode(b, 'video'));
      }
      container.appendChild(box);
    });
  }

  function mediaNode(b, kind) {
    var wrap = el('div', {});
    if (kind === 'video' && b.url) {
      var url = String(b.url);
      if (/^https?:\/\//i.test(url)) {
        var iframe = el('iframe', {
          src: url, class: 'pdf-frame', style: 'height:320px', loading: 'lazy',
          sandbox: 'allow-scripts allow-same-origin allow-presentation allow-popups',
          referrerpolicy: 'no-referrer', title: 'ویدیو'
        });
        wrap.appendChild(iframe);
        wrap.appendChild(el('p', { class: 'small muted' }, [
          el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', text: 'باز کردنِ ویدیو در پنجرهٔ تازه' })
        ]));
        return wrap;
      }
    }
    if (b.url && kind !== 'video') {
      wrap.appendChild(el('a', { href: b.url, target: '_blank', rel: 'noopener noreferrer', text: 'باز کردنِ فایل' }));
      return wrap;
    }
    var ph = el('p', { class: 'small muted', text: 'در حال بارگذاری رسانه…' });
    wrap.appendChild(ph);
    if (b.dataUrl) {
      var nodeD = kind === 'image' ? el('img', { src: b.dataUrl, class: 'media-preview', alt: b.title || 'تصویر نکته', loading: 'lazy' })
        : (kind === 'audio' ? el('audio', { src: b.dataUrl, class: 'media-audio', controls: true, preload: 'none' })
          : el('video', { src: b.dataUrl, class: 'media-preview', controls: true, preload: 'none' }));
      wrap.replaceChild(nodeD, ph);
      return wrap;
    }
    if (!b.mediaId) { ph.textContent = 'رسانه‌ای برای این نکته ثبت نشده است.'; return wrap; }
    OS.media.get(b.mediaId).then(function (rec) {
      if (!rec || !rec.blob) { ph.textContent = 'فایلِ رسانه در این مرورگر موجود نیست (از پشتیبان بازگردانید).'; return; }
      var url = mediaUrls[b.mediaId] || (mediaUrls[b.mediaId] = URL.createObjectURL(rec.blob));
      var node;
      if (kind === 'image') node = el('img', { src: url, class: 'media-preview', alt: b.title || 'تصویر نکته', loading: 'lazy' });
      else if (kind === 'audio') node = el('audio', { src: url, class: 'media-audio', controls: true, preload: 'none' });
      else node = el('video', { src: url, class: 'media-preview', controls: true, preload: 'none' });
      wrap.replaceChild(node, ph);
    });
    return wrap;
  }


  /* ======================= راهنمای استفاده و پرسش‌های متداول ======================= */
  OS.views.help = function () {
    var root = OS.clear($('#view-help'));
    root.hidden = false;

    root.appendChild(el('div', { class: 'page-head' }, [
      el('div', {}, [
        el('div', { class: 'kicker', text: 'از کجا شروع کنم؟' }),
        el('h2', { text: 'راهنمای استفاده از اصولیار' }),
        el('p', { class: 'small muted', text: 'این صفحه، همهٔ بخش‌های سایت را قدم‌به‌قدم توضیح می‌دهد و به پرسش‌های پرتکرار جواب می‌دهد. هر تیتر را باز کنید.' })
      ])
    ]));

    var GUIDE = [
      { t: '۱) صفحهٔ خانه و شروعِ مطالعه', d: [
        'در «صفحهٔ خانه»، کارتِ «ادامهٔ مطالعه» شما را به آخرین صفحه‌ای می‌برد که خوانده‌اید؛ «از آغازِ کتاب» از صفحهٔ اول شروع می‌کند.',
        'دو شیوهٔ خواندن دارید: «صفحه‌ای» (هر صفحه جدا، با تب‌های خودش) و «اسکرولی / مطالعهٔ پیوسته» (صفحه‌ها پشتِ سرِ هم می‌آیند). انتخابِ شما ذخیره می‌شود.',
        'برای عوض‌کردنِ شیوه، از چیپ‌های بالای صفحه یا از دکمهٔ «مطالعهٔ پیوسته» در نوارِ بالا استفاده کنید.'
      ] },
      { t: '۲) صفحهٔ کتاب و تب‌هایش', d: [
        'هر صفحهٔ کتاب چند تب دارد: «متن + ترجمه» (رو‌به‌رو)، «متن عربی»، «ترجمه»، «PDF اصل»، «PDF شرح»، «اصطلاحات»، «نمودار»، «الموجز» (همان مبحث در کتاب‌های الموجز و المبسوط)، «المحصول» (درسِ خارج)، و دو تبِ نکات: «استاد حسنعلی» و «استاد دهقانی».',
        'شرح و خلاصه در صفحهٔ کتاب نیست؛ این دو در «فهرست مباحث» و در «مطالعهٔ پیوسته» خوانده می‌شوند (توضیحِ بندِ ۳).',
        'پانویسِ هر صفحه، لینکِ همان صفحه در کتابخانهٔ فقاهت (lib.eshia.ir) و شمارهٔ صفحهٔ PDF را دارد.',
        'با دکمه‌های «‹» و «›» (یا کلیدهای جهت‌دار) صفحه‌ها را ورق بزنید.'
      ] },
      { t: '۳) فهرست مباحث: شرح و خلاصه، مبحث‌به‌مبحث', d: [
        'از نوارِ بالا «فهرست مباحث» را بزنید: فهرستِ موضوعیِ هر دو جلد، با بازهٔ صفحهٔ هر مبحث.',
        'روی عنوانِ هر مبحث بزنید تا صفحهٔ آن مبحث باز شود: شرحِ همان مبحث، خلاصهٔ همان مبحث، سؤالاتِ همان مبحث، و نکاتِ هر دو استاد دربارهٔ صفحه‌های آن مبحث.',
        'دکمه‌های «شرح» و «خلاصه» در هر ردیف، شما را به مطالعهٔ پیوسته از آغازِ همان مبحث می‌برند.'
      ] },
      { t: '۴) نمونه سؤالات', d: [
        'در بخشِ «نمونه سؤالات»، برای هر مبحث سؤالِ تشریحی (با پاسخ) و تستِ چهارگزینه‌ای (با کلید و توضیح) هست.',
        'برای مرورِ قبل از درس یا آزمون، از همان‌جا شروع کنید؛ هر سؤال به مبحثِ خودش بسته است.'
      ] },
      { t: '۵) ادعیه، کتابخانه و رزومه', d: [
        '«ادعیه»: دعای مطالعه و دعای حافظه، جدا و کامل.',
        '«کتابخانه»: فایل‌های PDF و Word کتاب‌ها برای دانلود.',
        '«رزومه»: معرفیِ سازندهٔ سایت.'
      ] },
      { t: '۶) پنل استاد و نوشتنِ نکته', d: [
        'دو استادِ درس، هر کدام حسابِ جدا دارند. از «پنل استاد» وارد شوید؛ پس از ورود، صفحهٔ کتاب با نوارِ ویرایش باز می‌شود.',
        'نکاتِ هر استاد در تبِ خودش ذخیره می‌شود: «استاد حسنعلی» و «استاد دهقانی». نکته می‌تواند متن، عکس، صوت یا ویدیو باشد.',
        'برای اینکه نکات در سایت برای همه دیده شود، از پنل دکمهٔ «انتشار» را بزنید؛ انتشار، نکاتِ استادِ دیگر را پاک نمی‌کند.'
      ] },
      { t: '۷) ظاهر و خوانایی', d: [
        'از دکمهٔ «Aa» اندازهٔ فونت را عوض کنید؛ از پنلِ ظاهر، فونت (وزیرمتن، لوتوس، تاهوما) و پوستهٔ رنگی (سفید، کاغذی، سبز، آبی، بنفش، شب) را انتخاب کنید.',
        'تنظیم‌ها در همین مرورگر ذخیره می‌شوند و بارِ بعد هم می‌مانند.'
      ] }
    ];

    var g = el('section', { class: 'card help-card' }, [el('div', { class: 'panel-head' }, [el('h3', { text: 'آموزشِ استفاده — بخش‌به‌بخش' })])]);
    GUIDE.forEach(function (s) {
      var det = el('details', { class: 'help-item' }, [el('summary', {}, [el('b', { text: s.t })])]);
      s.d.forEach(function (p) { det.appendChild(el('p', { text: p })); });
      g.appendChild(det);
    });
    root.appendChild(g);

    var FAQ = [
      ['چرا شرح و خلاصه در صفحهٔ کتاب نیست؟', 'چون شرح و خلاصه متنِ پیوسته‌اند و با بریدن در هر صفحه، معنا ناقص می‌شود. این دو در «فهرست مباحث» و «مطالعهٔ پیوسته» مبحث‌به‌مبحث خوانده می‌شوند؛ خودِ صفحه، متنِ عربی و ترجمهٔ همان صفحه را دارد.'],
      ['ترجمه از کدام صفحه است؟', 'ترجمهٔ هر صفحه، ترجمهٔ همان صفحهٔ عربی است؛ عنوانِ بالای صفحه شمارهٔ صفحهٔ چاپی و شمارهٔ صفحهٔ PDF را نشان می‌دهد.'],
      ['چطور بفهمم ترجمه و متن با هم می‌خوانند؟', 'تبِ «متن + ترجمه» را باز کنید: ستونِ عربی و ستونِ فارسی رو‌به‌روی هم‌اند. همچنین در تب‌های ترجمه/شرح/خلاصه، نوارِ «هم‌تراز با متنِ عربیِ صفحهٔ N» را می‌بینید.'],
      ['نکته‌های استادان را چطور ببینم؟', 'در هر صفحه دو تبِ جدا هست: «استاد حسنعلی» و «استاد دهقانی». در «فهرست مباحث» هم برای هر مبحث، نکاتِ هر دو استاد یک‌جا نشان داده می‌شود.'],
      ['اگر رمزِ پنل را فراموش کنم؟', 'رمزها را مدیرِ سایت می‌سازد و می‌تواند بازنشانی کند؛ رمزِ خام در سایت ذخیره نمی‌شود (فقط هش).'],
      ['چرا با هر رفرش از پنل خارج می‌شوم؟', 'برای امنیت، نشست فقط در حافظهٔ همان صفحه نگه داشته می‌شود؛ با رفرش یا بستنِ صفحه، ورودِ دوباره لازم است.'],
      ['نکته‌ای که نوشتم را دیگران می‌بینند؟', 'نکته ابتدا در مرورگرِ خودتان ذخیره می‌شود؛ با دکمهٔ «انتشار» در پنل، در سایت برای همه منتشر می‌شود.'],
      ['فایلِ PDF یا Word کتاب را از کجا بگیرم؟', 'از «کتابخانه». ضمناً هر صفحه تبِ «PDF اصل» و «PDF شرح» دارد که همان صفحه را نشان می‌دهد.'],
      ['حروف یا اعدادِ صفحه بد نمایش داده می‌شود؟', 'اگر متنِ صفحه به‌هم‌ریخته دیدید، از دکمهٔ «Aa» و پنلِ ظاهر، فونت را عوض کنید (وزیرمتن/لوتوس). چنانچه باز هم مشکل بود، شمارهٔ صفحه را گزارش کنید تا اصلاح شود.'],
      ['سؤالی از خودِ کتاب دارم، کجا بپرسم؟', 'در بخشِ «نمونه سؤالات» پاسخِ تشریحیِ هر مبحث آمده است؛ برای پرسشِ شخصی، از پنلِ استاد یا تماس با سازندهٔ سایت (صفحهٔ رزومه) استفاده کنید.']
    ];
    var f = el('section', { class: 'card help-card' }, [el('div', { class: 'panel-head' }, [el('h3', { text: 'پرسش‌های متداول' }), el('span', { class: 'small muted', text: fa(FAQ.length) + ' پرسش' })])]);
    FAQ.forEach(function (qa) {
      var det = el('details', { class: 'help-item' }, [el('summary', {}, [el('b', { text: qa[0] })])]);
      det.appendChild(el('p', { text: qa[1] }));
      f.appendChild(det);
    });
    root.appendChild(f);

    root.appendChild(el('div', { class: 'quick' }, [
      quickCard('#/mabahith', 'فهرست مباحث', 'شرح، خلاصه، سؤالات و نکاتِ هر مبحث'),
      quickCard('#/p/1/1/dual', 'شروع از صفحهٔ نخست', 'جلد یکم، صفحهٔ ۱'),
      quickCard('#/read?v=1&src=sharh&page=16', 'شرحِ پیوسته', 'از آغازِ مبحثِ «دورهٔ رشد و شکوفایی»'),
      quickCard('#/questions', 'نمونه سؤالات', 'تشریحی + تستی برای هر مبحث')
    ]));
  };

  /* ======================= فهرست مباحث (شرح و خلاصه) ======================= */
  OS.views.mabahith = function (secId) {
    var root = OS.clear($('#view-mabahith'));
    root.hidden = false;
    root.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'در حال بارگذاریِ فهرستِ مباحث…' })]));

    Promise.all([OS.data.tocTree(), OS.data.toc()]).then(function (res) {
      var tree = res[0] || [], flat = res[1] || [];
      var titleById = {};
      tree.forEach(function (n) { if (n && n.id) titleById[n.id] = n.title; });
      /* درختِ فهرست (toc2) ساختارِ کتاب را دارد؛ اگر نبود، فهرستِ بخش‌ها */
      var toc = (tree.length ? tree : flat.map(function (s) {
        return { vol: s.vol, page: s.start, level: 1, title: s.title, start: s.start, end: s.end, sec: s.id };
      }));
      OS.clear(root);

      var head = el('div', { class: 'page-head' }, [
        el('div', {}, [
          el('div', { class: 'kicker', text: 'مطالعهٔ موضوعی' }),
          el('h2', { text: 'فهرست مباحث — شرح و خلاصه' }),
          el('p', { class: 'small muted', text: 'شرح و خلاصهٔ کتاب، صفحه‌به‌صفحه در «متن و ترجمه» نیست؛ اینجا مبحث‌به‌مبحث و پیوسته خوانده می‌شود. روی «شرح» یا «خلاصه» بزنید تا از آغازِ همان مبحث باز شود.' })
        ])
      ]);
      root.appendChild(head);

      [1, 2].forEach(function (vol) {
        var items = toc.filter(function (t) { return t.vol === vol && (t.start || t.page) && (t.level || 1) <= 2; })
          .sort(function (a, b) { return (a.start || a.page) - (b.start || b.page); })
          .map(function (t) { t = Object.assign({}, t); t.start = t.start || t.page; return t; });
        items.forEach(function (t, i) {
          var next = items[i + 1];
          t.end = next ? Math.max(t.start, next.start - 1) : (vol === 1 ? 246 : 250);
        });
        if (!items.length) return;
        var box = el('section', { class: 'card mab-card' }, [
          el('div', { class: 'panel-head' }, [
            el('h3', { text: 'جلد ' + fa(vol) }),
            el('span', { class: 'small muted', text: fa(items.length) + ' مبحث' })
          ])
        ]);
        var listEl = el('div', { class: 'mab-list' });
        items.forEach(function (t) {
          var row = el('div', { class: 'mab-row' }, [
            el('div', { class: 'mab-title' }, [
              (t.level === 2 && t.parent && titleById[t.parent])
                ? el('span', { class: 'small muted', text: titleById[t.parent] + ' ←' }) : null,
              el('a', { href: '#/mabahith/' + vol + '/' + t.start, text: t.title || 'بدون عنوان' }),
              el('span', { class: 'small muted', text: 'ص ' + fa(t.start) + (t.end && t.end !== t.start ? '–' + fa(t.end) : '') })
            ]),
            el('div', { class: 'mab-acts' }, [
              el('a', { class: 'btn btn-sm', href: '#/read?v=' + vol + '&src=sharh&page=' + t.start, text: 'شرح' }),
              el('a', { class: 'btn btn-sm btn-ghost', href: '#/read?v=' + vol + '&src=kholase&page=' + t.start, text: 'خلاصه' }),
              el('a', { class: 'btn btn-sm btn-ghost', href: '#/p/' + vol + '/' + t.start + '/dual', text: 'متن + ترجمه' })
            ])
          ]);
          listEl.appendChild(row);
        });
        box.appendChild(listEl);
        root.appendChild(box);
      });

      root.appendChild(el('p', { class: 'small muted', text: 'شرح و خلاصه در حالتِ اسکرولی پیوسته می‌آید؛ برای صفحه‌به‌صفحه، از «متن + ترجمه» استفاده کنید.' }));
    });
  };


  /* ======================= صفحهٔ یک مبحث: شرح، خلاصه، سؤالات، نکاتِ هر دو استاد ======================= */
  OS.views.mabahithTopic = function (vol, start) {
    var root = OS.clear($('#view-mabahith'));
    root.hidden = false;
    root.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'در حال بارگذاریِ مبحث…' })]));

    Promise.all([OS.data.tocTree(), fetch(OS.config.dataRoot + 'questions/idx-v' + vol + '.json').then(function (r) { return r.ok ? r.json() : { topics: [] }; }).catch(function () { return { topics: [] }; })]).then(function (res) {
      var tree = res[0] || [], qs = res[1] || null;
      var items = tree.filter(function (t) { return t && t.vol === vol && (t.level || 1) <= 2 && (t.page || 0) <= start; })
        .sort(function (a, b) { return (a.page || 0) - (b.page || 0); });
      var node = items[items.length - 1];
      if (!node) { OS.clear(root); root.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'این مبحث پیدا نشد.' })])); return; }
      var next = tree.filter(function (t) { return t && t.vol === vol && (t.level || 1) <= 2 && (t.page || 0) > (node.page || 0); })
        .sort(function (a, b) { return (a.page || 0) - (b.page || 0); })[0];
      var a = node.page || start, b = (next ? next.page : (vol === 1 ? 246 : 250)) - 1;
      var idxTopic = (qs && (qs.topics || []).filter(function (t) { return t.id === node.sec; })[0])
        || (qs && (qs.topics || []).filter(function (t) { return t.start <= a && a <= (t.end || t.start); })[0]) || null;
      var topic = null;
      var topicReady = idxTopic
        ? fetch(OS.config.dataRoot + 'questions/t' + vol + '/' + encodeURIComponent(idxTopic.id) + '.json')
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (j) { topic = j; }).catch(function () {})
        : Promise.resolve();

      OS.clear(root);
      root.appendChild(el('div', { class: 'page-head' }, [
        el('div', {}, [
          el('div', { class: 'kicker', text: 'مبحث — جلد ' + fa(vol) + ' · ص ' + fa(a) + (b > a ? '–' + fa(b) : '') }),
          el('h2', { text: node.title || 'بدون عنوان' }),
          el('p', { class: 'small muted', text: 'شرح، خلاصه، سؤالات و نکاتِ هر دو استاد، همه در همین صفحه دربارهٔ همین مبحث.' })
        ]),
        el('div', { class: 'page-actions' }, [
          el('a', { class: 'btn btn-sm', href: '#/p/' + vol + '/' + a + '/dual', text: 'متن + ترجمه' }),
          el('a', { class: 'btn btn-sm btn-ghost', href: '#/read?v=' + vol + '&src=sharh&page=' + a, text: 'شرحِ پیوسته' }),
          el('a', { class: 'btn btn-sm btn-ghost', href: '#/mabahith', text: 'بازگشت به فهرست' })
        ])
      ]));

      function cardBlock(title, tools) {
        var body = el('div', { class: 'reading' });
        var c = el('section', { class: 'card mab-topic' }, [
          el('div', { class: 'panel-head' }, [el('h3', { text: title })].concat(tools || []))
        ]);
        c.appendChild(body);
        return { card: c, body: body };
      }

      /* ---- شرح (از فایلِ بخش؛ اگر نبود، از شرحِ صفحه‌های همان مبحث) ---- */
      var sh = cardBlock('شرحِ این مبحث');
      root.appendChild(sh.card);
      sh.body.appendChild(el('div', { class: 'empty' }, [el('span', { text: 'در حال بارگذاری…' })]));
      var shFilled = false;
      if (node.sec) {
        OS.data.section(node.sec).then(function (sec) {
          var paras = (sec && sec.sharh) || [];
          if (paras.length) { shFilled = true; OS.renderParagraphs(sh.body, paras); }
        }).catch(function () {});
      }

      /* ---- خلاصه و نکاتِ صفحه‌های این مبحث ---- */
      (function () {
        var pages = [];
        for (var p = a; p <= b; p++) pages.push(p);
        return Promise.all(pages.map(function (p) { return OS.data.page(vol, p); })).then(function (arr) {
          arr = arr.filter(Boolean);

          if (!shFilled) {
            var shParas = [];
            arr.forEach(function (pg) { shParas = shParas.concat(pg.sh || []); });
            if (shParas.length) { shFilled = true; OS.renderParagraphs(sh.body, shParas); }
            else OS.renderParagraphs(sh.body, null, { emptyTitle: 'شرحِ این مبحث در دسترس نیست', emptyNote: 'از «شرحِ پیوسته» استفاده کنید.' });
          }

          var kh = cardBlock('خلاصهٔ این مبحث');
          root.appendChild(kh.card);
          var khParas = [];
          arr.forEach(function (pg) { khParas = khParas.concat(pg.kh || []); });
          if (khParas.length) OS.renderParagraphs(kh.body, khParas);
          else kh.body.appendChild(el('div', { class: 'empty' }, [el('span', { text: 'خلاصهٔ این مبحث در خلاصهٔ فصل آمده است؛ از «خلاصهٔ پیوسته» ببینید.' })]));

          ['dehghani', 'hasanali'].forEach(function (key) {
            var name = key === 'dehghani' ? 'استاد علی‌اکبر دهقانی اشکذری' : 'استاد امیرحسین حسنعلی تفتی';
            var box = cardBlock('نکاتِ ' + name);
            root.appendChild(box.card);
            var found = 0;
            arr.forEach(function (pg) {
              var ed = OS.getEdits(vol, pg.p);
              (ed.notes || []).filter(function (nb) { return (nb.author || 'hasanali') === key; })
                .forEach(function (nb) {
                  found++;
                  var wrap = el('div', { class: 'reading-box box box-note' });
                  wrap.appendChild(el('span', { class: 'label', text: 'صفحهٔ ' + fa(pg.p) + (nb.title ? ' — ' + nb.title : '') }));
                  if (nb.type === 'text') {
                    String(nb.text || '').split(/\n+/).forEach(function (t) { if (t.trim()) wrap.appendChild(el('p', { text: t })); });
                  } else if (nb.url) {
                    wrap.appendChild(el('a', { href: nb.url, target: '_blank', rel: 'noopener noreferrer', text: 'پیوستِ ' + (nb.type || '') }));
                  } else {
                    wrap.appendChild(el('p', { class: 'small muted', text: 'پیوستِ ' + (nb.type || 'رسانه') + ' (در تبِ نکاتِ همان صفحه ببینید)' }));
                  }
                  box.body.appendChild(wrap);
                });
            });
            if (!found) box.body.appendChild(el('div', { class: 'empty' }, [el('span', { text: 'برای این مبحث هنوز نکته‌ای از ایشان ثبت نشده است.' })]));
          });

          /* ---- سؤالاتِ این مبحث ---- */
          return topicReady.then(function () {
          var q = cardBlock('سؤالاتِ این مبحث', [
            el('a', { class: 'btn btn-sm btn-ghost', href: '#/questions?v=' + vol, text: 'همهٔ نمونه سؤالات' })
          ]);
          root.appendChild(q.card);
          if (!topic) {
            q.body.appendChild(el('div', { class: 'empty' }, [el('span', { text: 'برای این مبحث سؤالی ثبت نشده است.' })]));
          } else {
            (topic.desc || []).forEach(function (d, i) {
              var box = el('div', { class: 'reading-box box' }, [
                el('span', { class: 'label', text: 'پرسش ' + fa(i + 1) }),
                el('p', { class: 'q', text: d.q }),
                el('p', { text: d.a })
              ]);
              q.body.appendChild(box);
            });
            (topic.mcq || []).forEach(function (m, i) {
              var box = el('div', { class: 'reading-box box box-quiz' }, [
                el('span', { class: 'label', text: 'تست ' + fa(i + 1) }),
                el('p', { class: 'q', text: m.q })
              ]);
              (m.o || []).forEach(function (o, j) {
                box.appendChild(el('p', { class: 'small' + (j === m.k ? ' ok' : ''), text: (j === m.k ? '✔ ' : '• ') + o }));
              });
              if (m.why) box.appendChild(el('p', { class: 'small muted', text: 'چرا: ' + m.why }));
              q.body.appendChild(box);
            });
          }
          });
        });
      })();
    });
  };

  /* ======================= خلاصه ======================= */
  OS.views.summary = function (vol) {
    var root = OS.clear($('#view-summary'));
    root.hidden = false;
    root.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'در حال بارگذاریِ خلاصه…' })]));
    OS.data.kholase().then(function (k) {
      OS.clear(root);
      var v = vol === 2 ? 'j2' : 'j1';
      var chapters = (k[v] || []).filter(function (c) { return c.paras && c.paras.length; });

      var head = el('div', { class: 'page-head' }, [
        el('div', {}, [
          el('div', { class: 'kicker', text: 'خلاصهٔ کامل — جلد ' + fa(v === 'j1' ? 1 : 2) }),
          el('h2', { text: v === 'j1' ? 'خلاصهٔ الوسیط — جلد یکم' : 'خلاصهٔ الوسیط — جلد دوم' }),
          el('div', { class: 'badges' }, [
            badge('فصل‌ها: ' + fa(chapters.length)),
            badge('واژه: ' + fa(wordCount(chapters.reduce(function (a, c) { return a.concat(c.paras); }, []))))
          ])
        ]),
        el('div', { class: 'page-actions' }, [
          linkBtn(v === 'j1' ? 'assets/pdf/kholase-j1.docx' : 'assets/pdf/kholase-j2.docx', 'دانلود فایل خلاصه', 'btn-sm btn-primary'),
          btn(v === 'j1' ? 'جلد دوم' : 'جلد یکم', 'btn-sm', function () { location.hash = '#/summary/' + (v === 'j1' ? 2 : 1); }),
          btn('کپی متن', 'btn-sm', function () {
            copyText(chapters.map(function (c) { return c.title + '\n' + c.paras.join('\n'); }).join('\n\n'));
          })
        ])
      ]);
      root.appendChild(head);

      var nav = el('div', { class: 'summary-nav card' });
      var navInner = el('div', { style: 'padding:.6rem' });
      nav.appendChild(navInner);
      var content = el('div', {});

      navInner.appendChild(el('div', { class: 'field-label', text: 'فصل‌ها' }));
      chapters.forEach(function (c, i) {
        var a = el('a', { href: '#chap-' + v + '-' + i, class: 'small', text: c.title, style: 'display:block;padding:.2rem .3rem;color:inherit' });
        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          var target = document.getElementById('chap-' + v + '-' + i);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        navInner.appendChild(a);
      });

      chapters.forEach(function (c, i) {
        var block = el('div', { class: 'chapter card', id: 'chap-' + v + '-' + i });
        var inner = el('div', { style: 'padding:1rem' });
        inner.appendChild(el('h3', { text: c.title }));
        var reading = el('div', { class: 'reading' });
        OS.renderParagraphs(reading, c.paras);
        inner.appendChild(reading);
        block.appendChild(inner);
        content.appendChild(block);
        content.appendChild(el('div', { style: 'height:.6rem' }));
      });

      root.appendChild(el('div', { class: 'summary-layout' }, [nav, content]));
    });
  };

  /* ======================= کتابخانه ======================= */
  OS.views.library = function () {
    var root = OS.clear($('#view-library'));
    root.hidden = false;
    root.appendChild(el('div', { class: 'page-head' }, [
      el('div', {}, [
        el('div', { class: 'kicker', text: 'کتابخانه' }),
        el('h2', { text: 'فایل‌ها و نسخه‌های قابلِ دانلود' }),
        el('p', { class: 'small muted', text: 'همهٔ فایل‌ها محلی‌اند و بدونِ اینترنت هم باز می‌شوند.' })
      ])
    ]));
    var grid = el('div', { class: 'lib-grid' });
    C.downloads.forEach(function (d) {
      grid.appendChild(el('div', { class: 'lib-card' }, [
        el('b', { text: d.title }),
        el('span', { text: d.note }),
        el('a', { class: 'btn btn-sm btn-primary', href: d.file, download: '', text: 'دانلود' })
      ]));
    });
    root.appendChild(grid);
    root.appendChild(el('div', { style: 'height:.8rem' }));
    root.appendChild(el('div', { class: 'panel' }, [
      el('div', { class: 'panel-head' }, [el('h3', { text: 'ارجاع به اصلِ کتاب' })]),
      el('p', { class: 'small', text: 'متنِ عربیِ هر صفحه در کتابخانهٔ مدرسهٔ فقاهت (lib.eshia.ir) با شمارهٔ جلد و صفحه در دسترس است؛ لینکِ هر صفحه در بالای همان صفحه آمده است.' }),
      el('p', { class: 'small muted', text: 'نمونه: الوسیط، ج۱، ص۴۹ → lib.eshia.ir/13080/1/49' }),
      el('a', { class: 'btn btn-sm', href: C.eshia.base, target: '_blank', rel: 'noopener noreferrer', text: 'رفتن به کتاب در فقاهت' })
    ]));
  };

  /* ======================= جست‌وجو ======================= */
  OS.views.search = function (q) {
    var root = OS.clear($('#view-search'));
    root.hidden = false;
    var input = el('input', { type: 'search', placeholder: 'واژه یا عبارت… (مثلاً: استصحاب، مفهوم شرط، برائت)', value: q || '' });
    var go = el('button', { class: 'btn btn-primary', type: 'button', text: 'جست‌وجو' });
    var box = el('div', { class: 'search-box' }, [input, go]);
    var info = el('p', { class: 'small muted', text: 'جست‌وجو در ترجمه، شرح، خلاصه، متنِ عربی و اصطلاحاتِ همهٔ ۴۹۲ صفحه انجام می‌شود.' });
    var results = el('div', {});
    root.appendChild(el('div', { class: 'page-head' }, [
      el('div', {}, [el('div', { class: 'kicker', text: 'جست‌وجو' }), el('h2', { text: 'در کتاب بگرد' }), info])
    ]));
    root.appendChild(box);
    root.appendChild(results);

    function run() {
      var term = input.value.trim();
      if (term.length < 2) { OS.toast('دست‌کم دو حرف بنویسید.', 'err'); return; }
      location.hash = '#/search?q=' + encodeURIComponent(term);
      OS.clear(results);
      var prog = el('div', { class: 'progress' }, [el('i')]);
      results.appendChild(el('div', { class: 'panel' }, [
        el('div', { class: 'panel-head' }, [el('h3', { text: 'در حال جست‌وجو…' }), el('span', { class: 'small muted', id: 'search-count' })]),
        prog
      ]));
      var needle = norm(term);
      OS.data.allChunks(function (d, t) {
        var c = $('#search-count');
        if (c) c.textContent = fa(Math.round(d / t * 100)) + '٪';
        prog.firstChild.style.width = Math.round(d / t * 100) + '%';
      }).then(function (all) {
        var hits = [];
        all.forEach(function (chunk) {
          chunk.pages.forEach(function (pg) {
            var fields = [
              { k: 'ترجمه', v: pg.tr }, { k: 'شرح', v: pg.sh }, { k: 'خلاصه', v: pg.kh }, { k: 'متنِ عربی', v: [pg.ar] }
            ];
            fields.forEach(function (f) {
              var arr = f.v || [];
              arr.forEach(function (para) {
                if (!para) return;
                var n = norm(para);
                var at = n.indexOf(needle);
                if (at >= 0) {
                  hits.push({ vol: pg.vol, page: pg.p, field: f.k, text: para, at: at });
                }
              });
            });
          });
        });
        OS.clear(results);
        if (!hits.length) {
          results.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'چیزی پیدا نشد' }), el('span', { text: 'واژهٔ کوتاه‌تری امتحان کنید.' })]));
          return;
        }
        var byPage = {};
        hits.forEach(function (h) {
          var k = h.vol + '-' + h.page;
          byPage[k] = byPage[k] || { vol: h.vol, page: h.page, items: [] };
          byPage[k].items.push(h);
        });
        var keys = Object.keys(byPage);
        results.appendChild(el('p', { class: 'small muted', text: fa(hits.length) + ' نتیجه در ' + fa(keys.length) + ' صفحه' }));
        keys.slice(0, 300).forEach(function (k) {
          var g = byPage[k];
          var card = el('div', { class: 'result' });
          card.appendChild(el('a', { href: '#/p/' + g.vol + '/' + g.page, text: 'جلد ' + fa(g.vol) + ' · صفحهٔ ' + fa(g.page) }));
          g.items.slice(0, 2).forEach(function (h) {
            card.appendChild(el('p', { class: 'small' }, [
              el('b', { text: h.field + ': ' }),
              excerpt(h.text, needle)
            ]));
          });
          results.appendChild(card);
        });
      });
    }
    go.addEventListener('click', run);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    if (q) setTimeout(run, 60);
  };
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[يى]/g, 'ی').replace(/[ك]/g, 'ک')
      .replace(/[\u064B-\u065F\u0670\u200c\u200f]/g, '')
      .replace(/\s+/g, ' ');
  }
  function excerpt(text, needle) {
    var n = norm(text);
    var at = n.indexOf(needle);
    var s = Math.max(0, at - 60);
    var frag = String(text).slice(s, at + needle.length + 90);
    return (s > 0 ? '… ' : '') + frag + ' …';
  }

  /* ======================= فهرستِ کنار ======================= */
  OS.renderToc = function () {
    var body = OS.clear($('#toc-body'));
    body.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'در حال بارگذاری…' })]));
    OS.data.tocTree().then(function (tree) {
      OS.clear(body);
      var modeBar = el('div', { class: 'mode-bar' }, [
        el('span', { class: 'small muted', text: 'شیوهٔ خواندن:' }),
        modeChip('page', 'صفحه‌ای'),
        modeChip('scroll', 'اسکرولی')
      ]);
      body.appendChild(modeBar);
      [1, 2].forEach(function (v) {
        var list = tree.filter(function (t) { return t.vol === v && t.level === 1; });
        var det = el('details', { class: 'toc-vol', open: v === (OS.settings.volume || 1) });
        det.appendChild(el('summary', {}, [el('span', { text: 'جلد ' + fa(v) }), el('span', { class: 'small muted', text: fa(tree.filter(function (t) { return t.vol === v; }).length) + ' عنوان' })]));
        var ul = el('ul', { class: 'toc-list' });
        list.forEach(function (s) {
          ul.appendChild(tocNode(tree, s, 1));
        });
        det.appendChild(ul);
        body.appendChild(det);
      });
    }).catch(function () { OS.clear(body); body.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'فهرست بارگذاری نشد.' })])); });
  };

  function modeChip(mode, label) {
    var b = el('button', {
      type: 'button', class: 'chip mode-chip', text: label,
      'data-mode': mode,
      'aria-pressed': String(OS.settings.readMode === mode) ? 'true' : 'false'
    });
    b.addEventListener('click', function () {
      OS.setReadMode(mode);
      OS.toast('شیوهٔ خواندن: ' + label, 'ok', 1400);
    });
    return b;
  }
  OS.modeChip = modeChip;

  function tocNode(tree, node, depth) {
    var kids = tree.filter(function (t) { return t.parent === node.id; });
    var li = el('li', { class: 'toc-item toc-l' + depth });
    var a = el('a', {
      href: '#/p/' + node.vol + '/' + node.page + '/dual',
      'data-sec': node.sec, 'data-page': node.page
    }, [
      el('span', { text: node.title }),
      el('span', { class: 'p', text: 'ص ' + fa(node.page) })
    ]);
    a.addEventListener('click', function (e) {
      e.preventDefault();
      OS.openChapter(node.vol, node.page);
    });
    if (kids.length) {
      var wrap = el('div', { class: 'toc-branch' });
      wrap.appendChild(a);
      var det = el('details', { class: 'toc-kids' });
      det.appendChild(el('summary', { 'aria-label': 'زیرعنوان‌ها' }));
      var ul = el('ul', { class: 'toc-list' });
      kids.forEach(function (k) { ul.appendChild(tocNode(tree, k, depth + 1)); });
      det.appendChild(ul);
      wrap.appendChild(det);
      li.appendChild(wrap);
    } else {
      li.appendChild(a);
    }
    return li;
  }
  function markTocActive(secId) {
    OS.$$('#toc-body a[data-sec]').forEach(function (a) {
      if (a.getAttribute('data-sec') === secId) a.classList.add('active');
      else a.classList.remove('active');
    });
  }

  /* ======================= ابزارهای کوچک ======================= */
  function btn(label, cls, onClick) {
    var b = el('button', { type: 'button', class: 'btn ' + (cls || ''), text: label });
    b.addEventListener('click', function (e) { onClick(e, b); });
    return b;
  }
  function linkBtn(href, label, cls) {
    return el('a', { class: 'btn ' + (cls || ''), href: href, target: '_blank', rel: 'noopener noreferrer', text: label });
  }
  function badge(text, cls) { return el('span', { class: 'badge ' + (cls || ''), text: text }); }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { OS.toast('کپی شد.', 'ok'); })
        .catch(function () { OS.toast('کپی نشد.', 'err'); });
    } else {
      OS.toast('مرورگر شما از کپی پشتیبانی نمی‌کند.', 'err');
    }
  }
  OS.btn = btn;
  OS.badge = badge;

  function syncPagebar(vol, page) {
    OS.$$('.vol-switch .chip').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.vol) === String(vol) ? 'true' : 'false');
    });
    var inp = $('#page-num');
    if (inp) inp.value = page;
    var tot = $('#page-total');
    if (tot) tot.textContent = '/ ' + fa(vol === 1 ? 246 : 250);
  }
  OS.syncPagebar = syncPagebar;
})();
