/* اصول‌یار — پیوندِ هر صفحهٔ الوسیط با الموجز، المبسوط و درسِ خارج (المحصول)
   + «مطالعهٔ پیوسته»: خواندنِ پشتِ‌سرِهمِ ترجمه، شرح، متن یا خلاصه */
(function () {
  'use strict';
  var C = OS.config, $ = OS.$, fa = OS.fa;
  var el = function (tag, attrs, kids) {
    var h = {}, clean = {};
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') h[k.slice(2)] = attrs[k];
      else clean[k] = attrs[k];
    });
    var node = OS.el(tag, clean, kids);
    Object.keys(h).forEach(function (ev) { node.addEventListener(ev, h[ev]); });
    return node;
  };
  function n(x) { return fa(String(x)); }
  var cache = {};
  function getJSON(path) {
    if (cache[path]) return Promise.resolve(cache[path]);
    return fetch(C.dataRoot + path, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { cache[path] = j; return j; });
  }
  OS.booksData = getJSON;

  /* ---------- کارتِ یک مدخلِ کتاب ---------- */
  function entryCard(bookTitle, s, extra) {
    var box = el('div', { class: 'xref-card' });
    box.appendChild(el('div', { class: 'xref-head' }, [
      el('div', {}, [
        el('div', { class: 'kicker', text: bookTitle }),
        el('div', { class: 'xref-title', text: s.t })
      ]),
      el('a', { class: 'btn btn-sm btn-ghost', href: s.u, target: '_blank', rel: 'noopener noreferrer', text: 'متنِ منبع ↗' })
    ]));
    box.appendChild(el('p', { class: 'xref-fa', text: s.fa }));
    box.appendChild(el('div', { class: 'book-pages' }, [
      el('span', { class: 'small muted', text: 'ص ' + n(s.p) + (s.p2 > s.p ? '–' + n(s.p2) : '') + ' · لینکِ صفحه‌به‌صفحه: ' })
    ].concat(s.pages.slice(0, 24).map(function (pg) {
      return el('a', { href: pg.u, target: '_blank', rel: 'noopener noreferrer', text: n(pg.p) });
    }))));
    if (extra) box.appendChild(extra);
    return box;
  }

  /* ---------- تبِ «الموجز» (و المبسوط کنارِ آن) ---------- */
  OS.renderMujazTab = function (panel, sec, vol, page) {
    panel.appendChild(el('div', { class: 'small muted', text: 'در حال بارگذاریِ الموجز و المبسوط…' }));
    Promise.all([getJSON('books/map.json'), getJSON('books/mujaz.json'), getJSON('books/mabsut.json')])
      .then(function (res) {
        var map = res[0], mj = res[1], mb = res[2];
        var m = map[sec.id] || { mujaz: [], mabsut: [] };
        OS.clear(panel);
        panel.appendChild(el('div', { class: 'panel-head' }, [
          el('h3', { text: 'همین مبحث در الموجز و المبسوط' }),
          el('span', { class: 'small muted', text: 'صفحهٔ ' + n(page) + ' · ' + (sec.title || '') })
        ]));
        var mjSecs = (m.mujaz || []).map(function (k) { return mj.sections[k - 1]; }).filter(Boolean);
        var mbSecs = (m.mabsut || []).map(function (k) { return mb.sections[k - 1]; }).filter(Boolean);
        if (!mjSecs.length && !mbSecs.length) {
          panel.appendChild(el('div', { class: 'empty' }, [
            el('b', { text: 'برای این مبحث مدخلی در الموجز/المبسوط ثبت نشده است' }),
            el('span', { text: 'می‌توانید از صفحهٔ «کتاب‌های همراه» همهٔ مدخل‌ها را ببینید.' }),
            el('a', { class: 'btn btn-sm', href: '#/books', text: 'کتاب‌های همراه' })
          ]));
          return;
        }
        mjSecs.forEach(function (s) { panel.appendChild(entryCard('الموجز فی أصول الفقه', s)); });
        mbSecs.forEach(function (s) { panel.appendChild(entryCard('المبسوط فی أصول الفقه (شرحِ مفصل)', s)); });
        panel.appendChild(el('div', { class: 'xref-links' }, [
          el('a', { class: 'btn btn-sm btn-ghost', href: '#/books?k=mujaz', text: 'همهٔ مدخل‌های الموجز' }),
          el('a', { class: 'btn btn-sm btn-ghost', href: '#/books?k=mabsut', text: 'همهٔ مدخل‌های المبسوط' })
        ]));
      });
  };

  /* ---------- تبِ «المحصول» (درسِ خارج) ---------- */
  var KH_VOL = {
    v1: { vol: 1, label: 'جلدِ یکم', what: 'مقدمات و مبادی؛ موضوعِ علم، وضع، حقیقت و مجاز، صحیح و اعم، مشتق، و مقصدِ اول (اوامر) تا مقدمهٔ واجب' },
    v2: { vol: 2, label: 'جلدِ دوم', what: 'اوامر و نواهی در سطحِ خارج: ضدّ، ترتب، تخییری و کفائی، اجتماعِ امر و نهی، مفاهیم، عام و خاص، مطلق و مقید' },
    v3: { vol: 3, label: 'جلدِ سوم', what: 'حجج و امارات: قطع، تجری، ظن، ظواهر، خبر واحد، انسداد؛ و اصولِ عملیه: برائت، تخییر، احتیاط، شبههٔ محصوره' },
    v4: { vol: 4, label: 'جلدِ چهارم', what: 'استصحاب با شانزده تنبیه و خاتمهٔ شرائط، چهار قاعدهٔ ید/تجاوز/صحت/قرعه، و مقصدِ هشتم: تعارضِ ادله' }
  };
  OS.renderKharejTab = function (panel, sec, vol, page) {
    panel.appendChild(el('div', { class: 'small muted', text: 'در حال بارگذاریِ درسِ خارج…' }));
    Promise.all([getJSON('books/map.json'), getJSON('books/kharej.json')]).then(function (res) {
      var map = res[0], kh = res[1];
      var m = map[sec.id] || {};
      var vk = m.kharej || 'v1';
      var info = KH_VOL[vk] || KH_VOL.v1;
      var base = kh.bookId || '26574';
      OS.clear(panel);
      panel.appendChild(el('div', { class: 'panel-head' }, [
        el('h3', { text: 'همین مبحث در درسِ خارجِ آیت‌الله سبحانی' }),
        el('span', { class: 'small muted', text: info.label })
      ]));
      panel.appendChild(el('p', { class: 'small', text: 'متنِ کاملِ درسِ خارج با عنوانِ «المحصول فی علم الأصول» (تقریرِ سید محمود جلالی مازندرانی، ۴ جلد، ۲٬۵۰۳ صفحه) منتشر شده است. این مبحث در ' + info.label + ' جای می‌گیرد: ' + info.what + '.' }));
      var all = (kh.sections || []).filter(function (s) { return s.v === info.vol; });
      var first = all[0];
      if (first) panel.appendChild(entryCard('المحصول — ' + info.label + ' · مدخلِ گشایش', first));
      if (all.length > 1) {
        panel.appendChild(el('div', { class: 'panel-head' }, [
          el('h3', { text: 'همهٔ مدخل‌های ' + info.label + ' در درسِ خارج' }),
          el('span', { class: 'small muted', text: n(all.length) + ' مدخل' })
        ]));
        var list = el('div', { class: 'kh-list' });
        all.forEach(function (s) {
          list.appendChild(el('div', { class: 'kh-row' }, [
            el('span', { class: 'q-num', text: n(s.n) }),
            el('a', { class: 'kh-title', href: s.u, target: '_blank', rel: 'noopener noreferrer', text: s.t }),
            el('span', { class: 'small muted kh-pages', text: 'ص ' + n(s.p) + (s.p2 > s.p ? '–' + n(s.p2) : '') })
          ]));
        });
        panel.appendChild(list);
      }
      panel.appendChild(el('div', { class: 'xref-links' }, [
        el('a', { class: 'btn btn-sm', href: 'https://lib.eshia.ir/' + base + '/' + info.vol + '/1', target: '_blank', rel: 'noopener noreferrer', text: 'آغازِ ' + info.label + ' در فقاهت ↗' }),
        el('a', { class: 'btn btn-sm btn-ghost', href: 'https://lib.eshia.ir/' + base + '/' + info.vol + '/0', target: '_blank', rel: 'noopener noreferrer', text: 'شناسنامه و فهرست ↗' }),
        el('a', { class: 'btn btn-sm btn-ghost', href: '#/books?k=kharej', text: 'صفحهٔ درسِ خارج' })
      ]));
      panel.appendChild(el('p', { class: 'small muted', text: 'تفاوتِ سطح: در الوسیط و الموجز، مطلبِ سطحِ «آموزشی» آمده؛ در درسِ خارج (و در المبسوط) همان مسئله با نقلِ اقوالِ محقّقان و نقدِ آن‌ها و بررسیِ ثمرهٔ فقهی دنبال می‌شود.' }));
    });
  };

  /* ======================= مطالعهٔ پیوسته ======================= */
  var SOURCES = [
    { id: 'dual', label: 'متن + ترجمه', field: null },
    { id: 'translation', label: 'ترجمه', field: 'tr' },
    { id: 'sharh', label: 'شرح', field: 'sh' },
    { id: 'kholase', label: 'خلاصه', field: 'kh' },
    { id: 'arabic', label: 'متنِ عربی', field: 'ar' }
  ];
  var state = { vol: 1, src: 'translation', page: 1, loading: false, done: false };

  var LBL = {
    dual: { h: 'پیوسته بخوان — متن و ترجمهٔ همان صفحه با هم', p: 'صفحه‌ها پشتِ سرِ هم می‌آیند؛ هر صفحه اول متنِ عربی و بی‌درنگ ترجمهٔ همان صفحه.' },
    translation: { h: 'ترجمهٔ پیوستهٔ صفحه‌ها', p: 'ترجمهٔ صفحه‌ها به ترتیب، پشتِ سرِ هم.' },
    sharh: { h: 'شرحِ پیوسته — مبحث‌به‌مبحث', p: 'شرحِ هر صفحه به ترتیب می‌آید تا مبحث، پیوسته خوانده شود.' },
    kholase: { h: 'خلاصهٔ پیوسته', p: 'خلاصهٔ صفحه‌ها به ترتیبِ کتاب می‌آید.' },
    arabic: { h: 'متنِ عربیِ پیوسته', p: 'متنِ عربیِ صفحه‌ها بی‌ترجمه، به ترتیب.' }
  };

  OS.views.read = function (opts) {
    opts = opts || {};
    var root = OS.clear($('#view-read'));
    root.hidden = false;
    var vol = +(opts.vol || OS.settings.volume || 1);
    var src = opts.src || OS.safeGet('osolyaar:readpos', {})[vol + ':' + 'src'] || 'dual';
    if (!SOURCES.some(function (s) { return s.id === src; })) src = 'dual';
    var startPage = +(opts.page || 1);
    var saved = OS.safeGet('osolyaar:readpos', {});
    if (!opts.page && saved['p' + vol]) startPage = saved['p' + vol];
    state = { vol: vol, src: src, page: startPage, loading: false, done: false };

    var maxPage = vol === 1 ? 246 : 250;
    startPage = Math.min(Math.max(startPage, vol === 2 ? 5 : 1), maxPage);

    root.appendChild(el('div', { class: 'page-head' }, [
      el('div', {}, [
        el('div', { class: 'kicker', text: 'شیوهٔ اسکرولی' }),
        el('h2', { text: LBL[src].h }),
        el('p', { class: 'small muted', text: LBL[src].p })
      ])
    ]));

    var bar = el('div', { class: 'read-bar' });
    var srcBox = el('div', { class: 'read-src' });
    SOURCES.forEach(function (s) {
      srcBox.appendChild(el('button', {
        type: 'button', class: 'chip' + (s.id === state.src ? ' chip-on' : ''), text: s.label,
        onclick: function () { location.hash = '#/read?v=' + vol + '&src=' + s.id + '&page=' + state.page; }
      }));
    });
    var volBox = el('div', { class: 'read-src' });
    [1, 2].forEach(function (v) {
      volBox.appendChild(el('button', {
        type: 'button', class: 'chip' + (v === vol ? ' chip-on' : ''), text: 'جلد ' + n(v),
        onclick: function () { location.hash = '#/read?v=' + v + '&src=' + state.src + '&page=1'; }
      }));
    });
    bar.appendChild(srcBox); bar.appendChild(volBox);
    var modeBox = el('div', { class: 'read-src' });
    modeBox.appendChild(el('button', {
      type: 'button', class: 'chip mode-chip', 'data-mode': 'page', 'aria-pressed': 'false', text: 'صفحه‌ای',
      onclick: function () { OS.setReadMode('page'); location.hash = '#/p/' + vol + '/' + state.page + '/dual'; }
    }));
    modeBox.appendChild(el('button', {
      type: 'button', class: 'chip mode-chip chip-on', 'data-mode': 'scroll', 'aria-pressed': 'true', text: 'اسکرولی'
    }));
    bar.appendChild(modeBox);
    bar.appendChild(el('a', { class: 'btn btn-sm btn-ghost', href: '#/p/' + vol + '/' + startPage + '/dual', text: 'صفحهٔ کاملِ اینجا' }));
    root.appendChild(bar);

    var status = el('p', { class: 'small muted read-status', text: '' });
    root.appendChild(status);
    var feed = el('div', { class: 'read-feed' });
    root.appendChild(feed);
    var sentinel = el('div', { class: 'read-sentinel' });
    root.appendChild(sentinel);

    var field = (SOURCES.filter(function (s) { return s.id === state.src; })[0] || SOURCES[0]).field;

    function pageBlock(vol2, page, pg, secTitle, isNewSection) {
      var b = el('section', { class: 'read-page', id: 'rp-' + vol2 + '-' + page });
      var head = el('div', { class: 'read-page-head' }, [
        isNewSection && secTitle ? el('div', { class: 'read-sec', text: secTitle }) : null,
        el('div', { class: 'read-page-no' }, [
          el('span', { text: 'صفحهٔ ' + n(page) }),
          el('a', { href: '#/p/' + vol2 + '/' + page + '/' + (state.src === 'arabic' ? 'arabic' : (state.src === 'dual' ? 'dual' : state.src)), text: 'صفحهٔ کامل ←' })
        ].filter(Boolean))
      ].filter(Boolean));
      b.appendChild(head);
      if (state.src === 'dual' && pg) {
        var d = el('div', { class: 'dual dual-inline' });
        var ca = el('div', { class: 'dual-col dual-ar' }, [
          el('div', { class: 'dual-head', text: 'متنِ عربی' }),
          el('div', { class: 'dual-body reading arabic-text' })
        ]);
        var ct = el('div', { class: 'dual-col dual-tr' }, [
          el('div', { class: 'dual-head', text: 'ترجمهٔ فارسی' }),
          el('div', { class: 'dual-body reading' })
        ]);
        OS.renderParagraphs(ca.lastChild, OS.arToParas ? OS.arToParas(pg.ar || '') : [], { emptyTitle: 'متنِ عربی ندارد' });
        var tseg = (pg.authored && (pg.tr2 || []).length) ? pg.tr2 : pg.tr;
        if ((tseg || []).length) OS.renderParagraphs(ct.lastChild, tseg);
        else ct.lastChild.appendChild(el('p', { class: 'small muted', text: 'برای این صفحه ترجمه‌ای ثبت نشده است.' }));
        d.appendChild(ca); d.appendChild(ct);
        b.appendChild(d);
        return b;
      }
      var content = el('div', { class: 'reading read-cont' });
      var raw = pg ? pg[field] : null;
      var paras;
      if (field === 'ar') paras = OS.arToParas ? OS.arToParas(raw) : [];
      else paras = Array.isArray(raw) ? raw : (raw ? [String(raw)] : []);
      if (!paras.length) content.appendChild(el('p', { class: 'small muted', text: 'برای این صفحه در این منبع متنی ثبت نشده است.' }));
      else OS.renderParagraphs(content, paras);
      b.appendChild(content);
      return b;
    }

    var tocCache = null;
    function loadNext() {
      if (state.loading || state.done) return;
      state.loading = true;
      status.textContent = 'در حال بارگذاریِ صفحهٔ ' + n(state.page) + '…';
      Promise.all([OS.data.toc(), OS.data.page(vol, state.page, true)]).then(function (res) {
        tocCache = res[0];
        return appendPage(res[1]);
      }).catch(function () {
        state.done = true;
        status.textContent = 'بارگذاریِ این صفحه ممکن نشد؛ صفحهٔ دیگری را امتحان کنید یا دوباره تلاش کنید.';
      });
    }

    function appendPage(pg) {
      if (!pg) { state.done = true; status.textContent = 'به پایانِ این جلد رسیدیم.'; return; }
      var sec = (tocCache || []).filter(function (s) { return s.id === pg.sec; })[0] || {};
      var prevSec = state.lastSec;
      var isNew = sec.id && sec.id !== prevSec;
      state.lastSec = sec.id;
      feed.appendChild(pageBlock(vol, state.page, pg, sec.title, isNew));
      saved['p' + vol] = state.page;
      OS.safeSet('osolyaar:readpos', saved);
      state.page += 1;
      if (state.page > maxPage) { state.done = true; status.textContent = 'پایانِ جلدِ ' + n(vol) + '. جلدِ دیگر را انتخاب کنید.'; return; }
      state.loading = false;
      status.textContent = 'تا صفحهٔ ' + n(state.page - 1) + ' از ' + n(maxPage) + ' بارگذاری شد.';
      maybeFill();
    }

    /* تا وقتی صفحه پر نشده، ادامه بده */
    function maybeFill() {
      if (state.done || state.loading) return;
      var needMore = document.documentElement.scrollHeight < window.innerHeight * (state.src === 'dual' ? 3.4 : 1.6);
      if (needMore) loadNext();
    }

    loadNext();

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) loadNext(); });
      }, { rootMargin: '1800px' });
      io.observe(sentinel);
    } else {
      window.addEventListener('scroll', function () {
        if (window.innerHeight + window.scrollY > document.body.offsetHeight - 700) loadNext();
      });
    }

    /* دکمهٔ «ادامه» برای اطمینان */
    root.appendChild(el('div', { class: 'read-more' }, [
      el('button', { class: 'btn btn-sm', type: 'button', text: 'صفحه‌های بیشتر', onclick: function () { state.done = false; loadNext(); } })
    ]));
  };
})();
