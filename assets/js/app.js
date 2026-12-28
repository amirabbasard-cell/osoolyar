/* اصولیار — راه‌انداز و مسیریاب */
(function () {
  'use strict';
  var C = OS.config, $ = OS.$, el = OS.el, fa = OS.fa;

  var VIEWS = ['home', 'welcome', 'dua', 'questions', 'books', 'read', 'page', 'summary', 'mabahith', 'help', 'library', 'resume', 'search', 'admin'];

  function showView(name) {
    document.body.setAttribute('data-view', name);
    VIEWS.forEach(function (v) {
      var node = $('#view-' + v);
      if (node) node.hidden = (v !== name);
    });
  }


  /* ---------------- خوش‌آمدگوییِ ورودِ اول ---------------- */
  var WELCOME_KEY = 'osolyaar:welcomed';
  function hasSeenWelcome() {
    try { return localStorage.getItem(WELCOME_KEY) === '1'; } catch (e) { return true; }
  }
  function markWelcomeSeen() {
    try { localStorage.setItem(WELCOME_KEY, '1'); } catch (e) {}
  }
  OS.markWelcomeSeen = markWelcomeSeen;
  OS.hasSeenWelcome = hasSeenWelcome;

  /* ---------------- مسیریاب ---------------- */
  function route() {
    var hash = location.hash.replace(/^#/, '');
    var parts = hash.split('?');
    var path = parts[0].replace(/^\/+/, '');
    var query = parts[1] || '';
    var seg = path.split('/').filter(Boolean);

    closeDrawer();
    closeAppearance();

    if (!seg.length) {
      /* صفحهٔ نخست همیشه خوش‌آمدگویی است؛ از آن‌جا با دکمهٔ ویژه به خانه می‌روند */
      location.replace('#/welcome');
      return;
    }

    if (seg[0] === 'p' && seg[1] && seg[2]) {
      var vol = seg[1] === '2' ? 2 : 1;
      var asked = parseInt(seg[2], 10) || 1;
      var page = Math.max(1, asked);
      var max = vol === 1 ? 246 : 250;
      if (vol === 2) page = Math.max(5, page);
      page = Math.min(max, page);
      if (asked !== page && !route._warned) {
        route._warned = true;
        OS.toast('صفحهٔ ' + fa(asked) + ' در جلد ' + fa(vol) + ' نیست؛ صفحهٔ ' + fa(page) + ' نمایش داده شد.', 'err', 3500);
        setTimeout(function () { route._warned = false; }, 1200);
      }
      showView('page');
      OS.views.page(vol, page, seg[3]);
      document.title = 'اصولیار | جلد ' + fa(vol) + ' · صفحهٔ ' + fa(page);
      window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
      return;
    }
    if (seg[0] === 'welcome') {
      showView('welcome'); OS.views.welcome();
      document.title = 'اصولیار | خوش آمدید';
      window.scrollTo({ top: 0 });
      return;
    }
    if (seg[0] === 'read') {
      var rv = /(?:^|&)v=2(?:&|$)/.test(query) ? 2 : 1;
      var rsrc = (query.match(/(?:^|&)src=(dual|translation|sharh|kholase|arabic)/) || [])[1] || 'dual';
      var rp = parseInt((query.match(/(?:^|&)page=(\d+)/) || [])[1], 10) || 0;
      showView('read'); OS.views.read({ vol: rv, src: rsrc, page: rp || null });
      document.title = 'اصولیار | مطالعهٔ پیوسته';
      window.scrollTo({ top: 0 });
      return;
    }
    if (seg[0] === 'books') {
      var bk = (query.match(/(?:^|&)k=([a-z]+)/) || [])[1] || 'mujaz';
      var bv = parseInt((query.match(/(?:^|&)v=(\d+)/) || [])[1], 10) || 0;
      showView('books'); OS.views.books({ k: bk, v: bv });
      document.title = 'اصولیار | الموجز، المبسوط و درسِ خارج';
      window.scrollTo({ top: 0 });
      return;
    }
    if (seg[0] === 'questions') {
      var qv = /(?:^|&)v=2(?:&|$)/.test(query) ? 2 : 1;
      showView('questions'); OS.views.questions({ vol: qv });
      document.title = 'اصولیار | نمونه سؤالات جلد ' + (qv === 1 ? 'اول' : 'دوم');
      window.scrollTo({ top: 0 });
      return;
    }
    if (seg[0] === 'dua') {
      showView('dua'); OS.views.dua();
      document.title = 'اصولیار | دعای مطالعه و دعای حافظه';
      window.scrollTo({ top: 0 });
      return;
    }
    if (seg[0] === 'home') { showView('home'); OS.views.home(); document.title = 'اصولیار | الوسیط فی أصول الفقه'; return; }
    if (seg[0] === 'help') { showView('help'); OS.views.help(); document.title = 'اصولیار | راهنمای استفاده و پرسش‌های متداول'; window.scrollTo({ top: 0 }); return; }
    if (seg[0] === 'mabahith') {
      showView('mabahith');
      if (seg[1] && seg[2]) OS.views.mabahithTopic(+seg[1] === 2 ? 2 : 1, parseInt(seg[2], 10) || 1);
      else OS.views.mabahith(seg[1] ? decodeURIComponent(seg[1]) : null);
      document.title = 'اصولیار | فهرست مباحث — شرح و خلاصه';
      window.scrollTo({ top: 0 });
      return;
    }
    if (seg[0] === 'summary') { showView('summary'); OS.views.summary(seg[1] === '2' ? 2 : 1); document.title = 'اصولیار | خلاصهٔ کتاب'; return; }
    if (seg[0] === 'library') { showView('library'); OS.views.library(); document.title = 'اصولیار | کتابخانه'; return; }
    if (seg[0] === 'resume') { showView('resume'); OS.views.resume(); document.title = 'اصولیار | رزومهٔ سازندهٔ سایت'; window.scrollTo({ top: 0 }); return; }
    if (seg[0] === 'search') {
      showView('search');
      var q = '';
      query.split('&').forEach(function (kv) { var p = kv.split('='); if (p[0] === 'q') q = decodeURIComponent(p[1] || ''); });
      OS.views.search(q);
      document.title = 'اصولیار | جست‌وجو';
      return;
    }
    if (seg[0] === 'admin') {
      showView('admin');
      var av = seg[1] === 'page' && seg[2] ? (+seg[2] === 2 ? 2 : 1) : null;
      var ap = seg[1] === 'page' && seg[3] ? Math.max(1, parseInt(seg[3], 10) || 1) : null;
      OS.admin.render(av, ap);
      document.title = 'اصولیار | پنل استاد';
      return;
    }
    showView('home'); OS.views.home();
  }

  /* ---------------- پوسته و فونت ---------------- */
  /* در موبایل پنل به بدنهٔ صفحه منتقل می‌شود تا از نوارِ بالا (overflow) بیرون بزند */
  var SHEET_MQ = window.matchMedia ? window.matchMedia('(max-width:760px)') : { matches: false };
  function sheetMode() { return !!(SHEET_MQ && SHEET_MQ.matches); }
  function portalPanel() {
    var p = $('#appearance-panel');
    if (!p) return null;
    if (sheetMode()) {
      if (!p._home) {
        var dd = p.closest('.dropdown');
        if (!dd) return p;
        p._home = dd;
        if (!p.querySelector('.sheet-close')) {
          var row = document.createElement('div');
          row.className = 'sheet-close';
          var cl = document.createElement('button');
          cl.type = 'button';
          cl.className = 'btn btn-sm btn-outline';
          cl.textContent = 'بستن ×';
          cl.addEventListener('click', function () { closeAppearance(); });
          row.appendChild(cl);
          p.insertBefore(row, p.firstChild);
        }
        document.body.appendChild(p);
        p.classList.add('panel-sheet');
      }
    } else if (p._home) {
      p._home.appendChild(p);
      p.classList.remove('panel-sheet');
      p._home = null;
    }
    return p;
  }
  function closeAppearance() {
    var p = $('#appearance-panel');
    if (p) p.hidden = true;
    document.body.classList.remove('sheet-open');
    var b = $('#btn-appearance');
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  function toggleAppearance() {
    var p = portalPanel();
    if (!p) return;
    var open = p.hidden;
    p.hidden = !open;
    document.body.classList.toggle('sheet-open', open && p.classList.contains('panel-sheet'));
    $('#btn-appearance').setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { try { p.scrollTop = 0; } catch (e) {} }
  }

  /* ---------------- شیوهٔ خواندن: صفحه‌ای یا اسکرولی ---------------- */
  OS.setReadMode = function (mode) {
    OS.settings.readMode = mode;
    OS.saveSettings();
    OS.$$('.mode-chip').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.mode === mode) ? 'true' : 'false');
    });
  };
  OS.askReadMode = function (cb) {
    var ov = document.createElement('div');
    ov.className = 'mode-modal';
    ov.innerHTML =
      '<div class="mode-card" role="dialog" aria-modal="true" aria-label="شیوهٔ خواندن">' +
      '<h3>چگونه بخوانیم؟</h3>' +
      '<p class="small muted">یک شیوه را انتخاب کن؛ هر وقت خواستی از بالای صفحه عوضش کن.</p>' +
      '<div class="mode-opts">' +
      '<button type="button" class="mode-opt" data-mode="page"><b>📄 صفحه‌ای</b>' +
      '<span>هر صفحه جدا؛ متنِ عربی و ترجمهٔ همان صفحه رو‌به‌رو و همراه.</span></button>' +
      '<button type="button" class="mode-opt" data-mode="scroll"><b>📜 اسکرولی</b>' +
      '<span>صفحه‌ها پشتِ سرِ هم می‌آیند و پیوسته پایین می‌روی.</span></button>' +
      '</div>' +
      '<button type="button" class="btn btn-sm btn-ghost mode-cancel">بستن</button>' +
      '</div>';
    document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('.mode-opt');
      if (b) {
        OS.setReadMode(b.dataset.mode);
        close();
        if (cb) cb(b.dataset.mode);
        return;
      }
      if (e.target === ov || e.target.closest('.mode-cancel')) close();
    });
    var first = ov.querySelector('.mode-opt');
    if (first) first.focus();
  };
  OS.openChapter = function (vol, page) {
    page = Math.max(1, parseInt(page, 10) || 1);
    var mode = OS.settings.readMode;
    if (mode === 'page') { location.hash = '#/p/' + vol + '/' + page + '/dual'; return; }
    if (mode === 'scroll') { location.hash = '#/read?v=' + vol + '&src=dual&page=' + page; return; }
    OS.askReadMode(function (m) { OS.openChapter(vol, page); });
  };

  /* ---------------- کشوی فهرست ---------------- */
  function openDrawer() {
    OS.renderToc();
    $('#toc-drawer').hidden = false;
    $('#scrim').hidden = false;
    $('#btn-menu').setAttribute('aria-expanded', 'true');
  }
  function closeDrawer() {
    var d = $('#toc-drawer');
    if (d) d.hidden = true;
    var s = $('#scrim');
    if (s) s.hidden = true;
    var m = $('#btn-menu');
    if (m) m.setAttribute('aria-expanded', 'false');
  }

  /* ---------------- جست‌وجوی سریع ---------------- */
  function openSearch() { location.hash = '#/search'; setTimeout(function () { var i = $('#view-search input'); if (i) i.focus(); }, 120); }

  /* ---------------- اتصالِ رویدادها ---------------- */
  function wire() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest('#appearance-panel')) return;
      if (!t.closest('.dropdown')) closeAppearance();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') closeAppearance();
    });
    if (SHEET_MQ && SHEET_MQ.addEventListener) {
      SHEET_MQ.addEventListener('change', function () { closeAppearance(); portalPanel(); });
    }
    window.addEventListener('resize', function () {
      var p = $('#appearance-panel');
      if (p && !p.hidden) portalPanel();
      else if (p) { var q = p; q.hidden = true; }
    }, { passive: true });

    $('#btn-appearance').addEventListener('click', toggleAppearance);
    $('#theme-swatches').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-theme]');
      if (b) { OS.setTheme(b.dataset.theme); OS.toast('پوسته: ' + b.getAttribute('aria-label'), 'ok', 1500); }
    });
    $('#font-seg').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-font]');
      if (!b) return;
      OS.setFont(b.dataset.font);
      OS.toast('فونت: ' + b.textContent, 'ok', 1500);
    });
    OS.$$('#appearance-panel button[data-fs]').forEach(function (b) {
      b.addEventListener('click', function () { OS.setFs(b.dataset.fs === '+' ? 1 : -1); });
    });

    $('#btn-menu').addEventListener('click', openDrawer);
    $('#btn-toc').addEventListener('click', openDrawer);
    $('#btn-toc-close').addEventListener('click', closeDrawer);
    $('#scrim').addEventListener('click', closeDrawer);
    $('#btn-search').addEventListener('click', openSearch);

    OS.$$('.vol-switch .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = +b.dataset.vol;
        var last = (OS.settings.lastPage || {})[v] || (v === 1 ? 1 : 5);
        location.hash = '#/p/' + v + '/' + last;
      });
    });

    $('#page-num').addEventListener('change', function () {
      var v = OS.settings.volume || 1;
      var p = Math.max(1, parseInt(this.value, 10) || 1);
      location.hash = '#/p/' + v + '/' + p;
    });
    $('#btn-prev').addEventListener('click', function () { step(-1); });
    $('#btn-next').addEventListener('click', function () { step(1); });

    $('#modal').addEventListener('click', function (e) {
      if (e.target === this) OS.closeDialog();
    });

    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft') { step(1); }
      else if (e.key === 'ArrowRight') { step(-1); }
      else if (e.key === '/') { e.preventDefault(); openSearch(); }
      else if (e.key === 'Escape') { closeDrawer(); closeAppearance(); OS.closeDialog(); }
    });

    window.addEventListener('hashchange', route);

    /* تمدیدِ نشست با فعالیت */
    ['click', 'keydown'].forEach(function (ev) {
      document.addEventListener(ev, function () { if (OS.auth.isLoggedIn()) OS.auth.touch(); }, { passive: true });
    });
  }

  function step(delta) {
    var m = location.hash.match(/^#\/p\/(\d)\/(\d+)/);
    var vol = m ? +m[1] : (OS.settings.volume || 1);
    var page = m ? +m[2] : ((OS.settings.lastPage || {})[vol] || 1);
    page += delta;
    var min = vol === 1 ? 1 : 5, max = vol === 1 ? 246 : 250;
    if (page < min) { if (vol === 2) { vol = 1; page = 246; } else page = min; }
    if (page > max) { if (vol === 1) { vol = 2; page = 5; } else page = max; }
    location.hash = '#/p/' + vol + '/' + page;
  }

  OS.rerender = function () { route(); };

  /* ---------------- شروع ---------------- */
  function boot() {
    OS.applySettings();
    wire();
    /* اگر تبِ دیگری نشست را تصرف کرد، این تب از حالتِ ویرایش بیرون بیاید */
    OS.lock.onTakeover(function () {
      if (!OS.auth.isLoggedIn()) return;
      OS.editMode = false;
      OS.auth.logout();
      OS.toast('نشستِ ویرایش در تبِ دیگری باز شد؛ این تب از حالتِ ویرایش خارج شد.', 'err', 6000);
      route();
    });
    /* تنظیماتِ انتشار (یک‌کلیکی) — اگر فایل باشد، مخزن/توکن از آن خوانده می‌شود */
    fetch(C.dataRoot + 'publish.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.repo) OS.publishCfg = j; })
      .catch(function () {});
    /* نسخهٔ منتشرشدهٔ ویرایش‌ها (اگر در مخزن باشد) */
    fetch(C.dataRoot + 'edits.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (j && j.pages && typeof j.pages === 'object') {
          OS.publishedEdits = j;
          if (!OS.publishedEdits.questions) OS.publishedEdits.questions = {};
        }
      })
      .catch(function () { /* نبودِ فایل اشکال ندارد */ })
      .then(function () {
        route();
        checkLotusc();
      });
  }

  /* بررسیِ وجودِ فونتِ ایران لوتوس — اگر فایل نبود، بی‌صدا وزیرمتن می‌ماند */
  function checkLotusc() {
    if (!document.fonts || !document.fonts.load) return;
    var hint = $('#lotusc-hint');
    document.fonts.load('16px IRANLotusc').then(function (faces) {
      if (hint && (!faces || faces.length === 0)) hint.hidden = false;
    }).catch(function () { if (hint) hint.hidden = false; });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
