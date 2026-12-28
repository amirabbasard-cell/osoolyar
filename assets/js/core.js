/* اصولیار — هسته: تنظیمات، ذخیره‌سازی، داده، ابزارهای ایمن */
(function () {
  'use strict';
  var C = OS.config;

  /* ---------------- ابزارهای عمومی ---------------- */
  OS.$ = function (sel, root) { return (root || document).querySelector(sel); };
  OS.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var FA = '۰۱۲۳۴۵۶۷۸۹';
  OS.fa = function (n) {
    return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return FA[+d]; });
  };
  OS.faNum = OS.fa;

  /* ساختِ گره — همیشه با textContent (ضد XSS) */
  OS.el = function (tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'text') e.textContent = v;
        else if (k === 'class') e.className = v;
        else if (k === 'html') { /* استفاده نمی‌شود */ }
        else if (k.indexOf('on') === 0) { /* رویدادها فقط با addEventListener */ }
        else e.setAttribute(k, v === true ? '' : v);
      });
    }
    (children || []).forEach(function (c) {
      if (c == null) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  };

  OS.clear = function (node) { while (node && node.firstChild) node.removeChild(node.firstChild); return node; };

  /* اعلان کوتاه */
  OS.toast = function (msg, kind, ms) {
    var wrap = OS.$('#toast-wrap');
    if (!wrap) return;
    var t = OS.el('div', { class: 'toast ' + (kind || ''), text: msg });
    wrap.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 260);
    }, ms || 2600);
  };

  /* پنجرهٔ گفت‌وگو */
  OS.dialog = function (opts) {
    var modal = OS.$('#modal');
    OS.$('#modal-title').textContent = opts.title || '';
    var body = OS.clear(OS.$('#modal-body'));
    if (typeof opts.body === 'string') body.appendChild(OS.el('p', { text: opts.body }));
    else if (opts.body) body.appendChild(opts.body);
    var actions = OS.clear(OS.$('#modal-actions'));
    (opts.actions || [{ label: 'بستن' }]).forEach(function (a) {
      var b = OS.el('button', { type: 'button', class: 'btn ' + (a.kind || '') }, [a.label]);
      b.addEventListener('click', function () {
        if (typeof a.onClick === 'function' && a.onClick() === false) return;
        if (a.keepOpen !== true) OS.closeDialog();
      });
      actions.appendChild(b);
    });
    modal.hidden = false;
    var first = modal.querySelector('input,textarea,button');
    if (first) setTimeout(function () { first.focus(); }, 30);
  };
  OS.closeDialog = function () { OS.$('#modal').hidden = true; };

  /* ---------------- ذخیره‌سازیِ امن ---------------- */
  OS.safeGet = function (key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return (v && typeof v === 'object') ? v : fallback;
    } catch (e) { return fallback; }
  };
  OS.safeSet = function (key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { OS.toast('حافظهٔ مرورگر پر است؛ پشتیبان بگیرید و بخشی از رسانه‌ها را حذف کنید.', 'err', 5000); return false; }
  };

  /* ---------------- تنظیماتِ کاربر ---------------- */
  var defaults = { theme: 'white', font: 'vazir', fs: 3, volume: 1, page: 1, lastPage: { 1: 1, 2: 5 } };
  OS.settings = Object.assign({}, defaults, OS.safeGet(C.storage.settings, {}));

  function applySettings() {
    var h = document.documentElement;
    h.setAttribute('data-theme', OS.settings.theme);
    h.setAttribute('data-font', OS.settings.font);
    h.setAttribute('data-fs', String(OS.settings.fs));
    var out = OS.$('#fs-out');
    if (out) out.textContent = OS.fa(Math.round(os_fsPercent())) + '٪';
    OS.$$('#theme-swatches button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.theme === OS.settings.theme ? 'true' : 'false');
    });
    OS.$$('#font-seg button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.font === OS.settings.font ? 'true' : 'false');
    });
    var metaTheme = OS.$('meta[name="theme-color"]');
    if (metaTheme) {
      var cs = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
      if (cs) metaTheme.setAttribute('content', cs);
    }
  }
  function os_fsPercent() {
    var map = { 1: 86, 2: 94, 3: 100, 4: 108, 5: 118, 6: 130, 7: 144 };
    return map[OS.settings.fs] || 100;
  }
  OS.applySettings = applySettings;
  OS.saveSettings = function () {
    try { localStorage.setItem(C.storage.settings, JSON.stringify(OS.settings)); } catch (e) {}
  };
  OS.setTheme = function (t) { OS.settings.theme = t; OS.saveSettings(); applySettings(); };
  OS.setFont = function (f) { OS.settings.font = f; OS.saveSettings(); applySettings(); };
  OS.setFs = function (delta) {
    var v = Math.max(1, Math.min(7, OS.settings.fs + delta));
    OS.settings.fs = v; OS.saveSettings(); applySettings();
  };

  /* ---------------- ویرایش‌ها (نکات استاد و متن‌ها) ---------------- */
  var edits = OS.safeGet(C.storage.edits, { pages: {}, updatedAt: null });
  if (!edits.pages || typeof edits.pages !== 'object') edits.pages = {};
  OS.edits = edits;
  if (!edits.questions || typeof edits.questions !== 'object') edits.questions = {};
  OS.publishedEdits = { pages: {}, questions: {} };

  OS.pageKey = function (vol, page) { return vol + '-' + page; };

  OS.getEdits = function (vol, page) {
    var k = OS.pageKey(vol, page);
    var local = (edits.pages && edits.pages[k]) || {};
    var pub = (OS.publishedEdits.pages && OS.publishedEdits.pages[k]) || {};
    var out = {
      notes: local.notes !== undefined ? local.notes : (pub.notes || []),
      ar: local.ar !== undefined ? local.ar : pub.ar,
      tr: local.tr !== undefined ? local.tr : pub.tr,
      sh: local.sh !== undefined ? local.sh : pub.sh,
      kh: local.kh !== undefined ? local.kh : pub.kh,
      updatedAt: local.updatedAt || pub.updatedAt || null,
      source: local.updatedAt ? 'local' : (pub.updatedAt ? 'published' : null)
    };
    return out;
  };
  OS.setEdits = function (vol, page, patch) {
    var k = OS.pageKey(vol, page);
    var cur = edits.pages[k] || {};
    Object.keys(patch).forEach(function (p) { cur[p] = patch[p]; });
    cur.updatedAt = new Date().toISOString();
    edits.pages[k] = cur;
    edits.updatedAt = cur.updatedAt;
    return OS.safeSet(C.storage.edits, edits);
  };
  OS.revertEdits = function (vol, page, field) {
    var k = OS.pageKey(vol, page);
    if (!edits.pages[k]) return;
    if (field) delete edits.pages[k][field];
    else delete edits.pages[k];
    OS.safeSet(C.storage.edits, edits);
  };
  OS.hasLocalEdits = function () {
    return edits.pages && Object.keys(edits.pages).length > 0;
  };
  OS.editsCount = function () {
    return edits.pages ? Object.keys(edits.pages).length : 0;
  };

  /* ---------------- نشانه‌گذاریِ صفحه‌ها ---------------- */
  var marks = OS.safeGet(C.storage.marks, { done: {}, star: {} });
  OS.marks = {
    isDone: function (v, p) { return !!(marks.done[v + '-' + p]); },
    toggleDone: function (v, p) {
      var k = v + '-' + p;
      marks.done[k] = !marks.done[k];
      OS.safeSet(C.storage.marks, marks);
      return marks.done[k];
    },
    isStar: function (v, p) { return !!(marks.star[v + '-' + p]); },
    toggleStar: function (v, p) {
      var k = v + '-' + p;
      marks.star[k] = !marks.star[k];
      OS.safeSet(C.storage.marks, marks);
      return marks.star[k];
    },
    counts: function () {
      return { done: Object.keys(marks.done).filter(function (k) { return marks.done[k]; }).length };
    }
  };

  /* ---------------- بارگذاریِ داده ---------------- */
  var cache = { index: null, toc: null, tocTree: null, terms: null, kholase: null, chunks: {}, sections: {} };

  OS.data = {
    index: function () {
      if (cache.index) return Promise.resolve(cache.index);
      return fetch(C.dataRoot + 'index.json').then(function (r) {
        if (!r.ok) throw new Error('index');
        return r.json();
      }).then(function (j) { cache.index = j; return j; });
    },
    toc: function () {
      if (cache.toc) return Promise.resolve(cache.toc);
      return fetch(C.dataRoot + 'toc.json').then(function (r) { return r.json(); })
        .then(function (j) { cache.toc = j; return j; });
    },
    /* فهرستِ مطابقِ کتاب (سطح‌بندی‌شده) */
    tocTree: function () {
      if (cache.tocTree) return Promise.resolve(cache.tocTree);
      return fetch(C.dataRoot + 'toc2.json').then(function (r) {
        if (!r.ok) throw new Error('toc2');
        return r.json();
      }).then(function (j) { cache.tocTree = j; return j; })
        .catch(function () {
          return fetch(C.dataRoot + 'toc.json').then(function (r) { return r.json(); })
            .then(function (toc) {
              var out = toc.map(function (s, i) {
                return { id: 's' + i, vol: s.vol, page: s.start, level: 1, title: s.title, parent: null, sec: s.id };
              });
              cache.tocTree = out; return out;
            });
        });
    },
    terms: function () {
      if (cache.terms) return Promise.resolve(cache.terms);
      return fetch(C.dataRoot + 'terms.json').then(function (r) { return r.json(); })
        .then(function (j) {
          cache.terms = {}; j.forEach(function (t) { cache.terms[t.id] = t; });
          cache.termsList = j;
          return cache.terms;
        });
    },
    termsList: function () {
      return OS.data.terms().then(function () { return cache.termsList || []; });
    },
    kholase: function () {
      if (cache.kholase) return Promise.resolve(cache.kholase);
      return fetch(C.dataRoot + 'kholase.json').then(function (r) { return r.json(); })
        .then(function (j) { cache.kholase = j; return j; });
    },
    section: function (id) {
      if (cache.sections[id]) return Promise.resolve(cache.sections[id]);
      return fetch(C.dataRoot + 'sections/' + encodeURIComponent(id) + '.json')
        .then(function (r) { return r.json(); })
        .then(function (j) { cache.sections[id] = j; return j; });
    },
    chunk: function (vol, page) {
      var i = (page - 1) / 25;
      for (var c = Math.floor(i); c <= Math.ceil(i) + 0; c++) { /* noop */ }
      var ci = Math.floor((page - 1) / 25) + 1;
      var name = 'v' + vol + '-' + ('00' + ci).slice(-3) + '.json';
      if (cache.chunks[name]) return Promise.resolve(cache.chunks[name]);
      return fetch(C.dataRoot + 'chunks/' + name).then(function (r) {
        if (!r.ok) throw new Error('chunk');
        return r.json();
      }).then(function (j) { cache.chunks[name] = j; return j; });
    },
    /* هر صفحه فایلِ سبکِ خودش را دارد (≈۷KB)؛ اگر نبود، از فایلِ ۲۵صفحه‌ای خوانده می‌شود.
       برای خواندنِ پیوسته، bulk=true تا فایلِ دسته‌ای (۲۵ صفحه) یک‌بار بیاید. */
    pageCache: {},
    page: function (vol, page, bulk) {
      var key = vol + '-' + page;
      if (OS.data.pageCache[key]) return Promise.resolve(OS.data.pageCache[key]);
      var finish = function (pg) { OS.data.pageCache[key] = pg; return pg; };
      if (bulk) {
        return OS.data.chunk(vol, page).then(function (arr) {
          if (arr) arr.forEach(function (x) { OS.data.pageCache[vol + '-' + x.p] = x; });
          return finish(OS.data.pageCache[key] || null);
        });
      }
      return fetch(C.dataRoot + 'pages/v' + vol + '-' + ('00' + page).slice(-3) + '.json')
        .then(function (r) { if (!r.ok) throw new Error('nopage'); return r.json(); })
        .then(finish)
        .catch(function () {
          return OS.data.chunk(vol, page).then(function (arr) {
            for (var i = 0; i < arr.length; i++) if (arr[i].p === page) return finish(arr[i]);
            return null;
          });
        });
    },
    allChunks: function (onProgress) {
      return OS.data.index().then(function (idx) {
        var list = [];
        ['v1', 'v2'].forEach(function (v) {
          (idx.chunks[v] || []).forEach(function (c) { list.push({ vol: v === 'v1' ? 1 : 2, file: c.file }); });
        });
        var out = [], done = 0;
        return new Promise(function (resolve) {
          var next = 0, active = 0;
          function pump() {
            if (next >= list.length && active === 0) return resolve(out);
            while (active < 4 && next < list.length) {
              (function (item) {
                active++; next++;
                if (cache.chunks[item.file]) {
                  out.push({ vol: item.vol, pages: cache.chunks[item.file] });
                  active--; done++; if (onProgress) onProgress(done, list.length);
                  pump(); return;
                }
                fetch(C.dataRoot + 'chunks/' + item.file).then(function (r) { return r.json(); })
                  .then(function (j) {
                    cache.chunks[item.file] = j;
                    out.push({ vol: item.vol, pages: j });
                  })
                  .catch(function () {})
                  .then(function () {
                    active--; done++;
                    if (onProgress) onProgress(done, list.length);
                    pump();
                  });
              })(list[next]);
            }
          }
          pump();
        });
      });
    }
  };

  /* ---------------- نشست و احرازِ هویت ---------------- */
  var mem = null;
  OS.auth = {
    config: null,
    load: function () {
      if (OS.auth.config) return Promise.resolve(OS.auth.config);
      return fetch(C.dataRoot + 'auth.json', { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('auth'); return r.json(); })
        .then(function (j) { OS.auth.config = j; return j; });
    },
    pbkdf2: function (password, saltHex, iterations) {
      var enc = new TextEncoder();
      var salt = hexToBytes(saltHex);
      return crypto.subtle.importKey('raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveBits'])
        .then(function (key) {
          return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: iterations, hash: 'SHA-256' }, key, 256);
        })
        .then(function (bits) { return bytesToHex(new Uint8Array(bits)); });
    },
    /* چند حساب: ساختارِ تازه «users» است؛ ساختارِ قدیمیِ تک‌کاربره هم پشتیبانی می‌شود. */
    users: function (cfg) {
      if (cfg && cfg.users && cfg.users.length) return cfg.users;
      if (cfg && cfg.user) return [{ user: cfg.user, key: 'hasanali', name: 'استاد حسنعلی تفتی',
        salt: cfg.salt, iterations: cfg.iterations, hash: cfg.hash }];
      return [];
    },
    login: function (user, password) {
      return OS.auth.load().then(function (cfg) {
        var one = OS.auth.users(cfg).filter(function (u) { return String(user) === u.user; })[0];
        if (!one) return Promise.reject(new Error('bad'));
        return OS.auth.pbkdf2(password, one.salt, one.iterations).then(function (h) {
          if (timingSafeEqual(h, one.hash)) {
            OS.auth.startSession(one.user, one.key || one.user, one.name || null);
            return true;
          }
          throw new Error('bad');
        });
      });
    },
    /* نشست فقط در حافظهٔ همین صفحه نگه داشته می‌شود (نه در localStorage/sessionStorage)؛
       پس با رفرش یا بستنِ صفحه، رمز دوباره لازم است و کسی نمی‌تواند نشست را جعل کند. */
    startSession: function (user, key, name) {
      mem = { user: user, key: key || user, name: name || null, at: Date.now() };
      try { sessionStorage.removeItem(C.storage.session); } catch (e) {}
    },
    session: function () {
      if (!mem) return null;
      if (Date.now() - mem.at > C.sessionMinutes * 60000) { mem = null; return null; }
      return mem;
    },
    isLoggedIn: function () { return !!OS.auth.session(); },
    /* کیست که وارد شده؟ برای جدا کردنِ نکاتِ هر استاد */
    me: function () {
      var s = OS.auth.session();
      return s ? { key: s.key || s.user, name: s.name || '', user: s.user } : null;
    },
    myKey: function () { var m = OS.auth.me(); return m ? m.key : null; },
    touch: function () { if (mem) mem.at = Date.now(); },
    logout: function () {
      mem = null;
      try { sessionStorage.removeItem(C.storage.session); } catch (e) {}
    }
  };

  function hexToBytes(hex) {
    var out = new Uint8Array(hex.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }
  function bytesToHex(bytes) {
    return Array.prototype.map.call(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function timingSafeEqual(a, b) {
    if (a.length !== b.length) return false;
    var diff = 0;
    for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }

  /* ---------------- حالتِ ویرایش و قفلِ انحصاریِ نشست ----------------
     هدف: وقتی استاد وارد پنل شده، تب یا پنجرهٔ دیگری از همین مرورگر نتواند
     هم‌زمان وارد بخشِ ویرایش شود. (بینِ دستگاه‌های مختلف، بدونِ سرور، قابلِ تضمین نیست.) */
  OS.editMode = false;
  OS.isEditing = function () { return !!OS.editMode && OS.auth.isLoggedIn(); };

  OS.lock = (function () {
    var KEY = C.storage.lock;
    var TAB = 't' + Math.random().toString(36).slice(2, 9);
    var beatTimer = null, ch = null;
    try { ch = ('BroadcastChannel' in window) ? new BroadcastChannel('osolyaar-editor') : null; } catch (e) { ch = null; }

    function read() {
      try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return (v && v.at) ? v : null; } catch (e) { return null; }
    }
    function fresh(s) { return !!s && (Date.now() - s.at) < 12000; }
    function write(user) {
      try { localStorage.setItem(KEY, JSON.stringify({ user: user, tab: TAB, at: Date.now() })); } catch (e) {}
    }
    function startBeat(user) {
      stopBeat();
      beatTimer = setInterval(function () { write(user); }, 4000);
    }
    function stopBeat() { if (beatTimer) { clearInterval(beatTimer); beatTimer = null; } }

    var api = {
      tabId: TAB,
      /* صاحبِ زندهٔ قفل، اگر تبِ دیگری باشد */
      other: function () { var s = read(); return (fresh(s) && s.tab !== TAB) ? s : null; },
      /* تلاش برای گرفتنِ قفل: {ok:true} یا {ok:false, holder:{...}} */
      claim: function (user, force) {
        var o = api.other();
        if (o && !force) return { ok: false, holder: o };
        write(user);
        startBeat(user);
        if (ch) { try { ch.postMessage({ type: 'claim', tab: TAB, force: !!force }); } catch (e) {} }
        return { ok: true };
      },
      release: function () {
        stopBeat();
        var s = read();
        if (s && s.tab === TAB) { try { localStorage.removeItem(KEY); } catch (e) {} }
        if (ch) { try { ch.postMessage({ type: 'release', tab: TAB }); } catch (e) {} }
      },
      /* اگر تبِ دیگری قفل را تصرف کرد، این تب باید نشستش را ببندد */
      onTakeover: function (cb) {
        if (!ch) return;
        ch.onmessage = function (ev) {
          var d = ev && ev.data;
          if (!d || d.tab === TAB) return;
          if (d.type === 'claim' || d.type === 'release') {
            if (d.type === 'claim' && OS.auth.isLoggedIn()) cb();
          }
        };
      }
    };
    window.addEventListener('pagehide', function () { api.release(); });
    window.addEventListener('beforeunload', function () { api.release(); });
    return api;
  })();

  /* محدودیتِ تلاشِ ورود */
  OS.guard = {
    state: function () { return OS.safeGet(C.storage.attempts, { n: 0, until: 0 }); },
    blocked: function () { var s = OS.guard.state(); return s.until && s.until > Date.now(); },
    fail: function () {
      var s = OS.guard.state();
      s.n = (s.n || 0) + 1;
      if (s.n >= C.maxAttempts) { s.until = Date.now() + C.lockSeconds * 1000; s.n = 0; }
      OS.safeSet(C.storage.attempts, s);
      return s;
    },
    reset: function () { OS.safeSet(C.storage.attempts, { n: 0, until: 0 }); }
  };

  /* ---------------- رسانه (IndexedDB) ---------------- */
  var dbPromise = null;
  function db() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      var req = indexedDB.open('osolyaar', 1);
      req.onupgradeneeded = function () {
        var d = req.result;
        if (!d.objectStoreNames.contains('media')) d.createObjectStore('media', { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbPromise;
  }
  OS.media = {
    put: function (id, blob, type) {
      return db().then(function (d) {
        return new Promise(function (res, rej) {
          var tx = d.transaction('media', 'readwrite');
          tx.objectStore('media').put({ id: id, blob: blob, type: type, at: Date.now() });
          tx.oncomplete = function () { res(id); };
          tx.onerror = function () { rej(tx.error); };
        });
      });
    },
    get: function (id) {
      return db().then(function (d) {
        return new Promise(function (res, rej) {
          var tx = d.transaction('media', 'readonly');
          var rq = tx.objectStore('media').get(id);
          rq.onsuccess = function () { res(rq.result || null); };
          rq.onerror = function () { rej(rq.error); };
        });
      });
    },
    all: function () {
      return db().then(function (d) {
        return new Promise(function (res) {
          var tx = d.transaction('media', 'readonly');
          var rq = tx.objectStore('media').getAll();
          rq.onsuccess = function () { res(rq.result || []); };
          rq.onerror = function () { res([]); };
        });
      });
    },
    del: function (id) {
      return db().then(function (d) {
        return new Promise(function (res) {
          var tx = d.transaction('media', 'readwrite');
          tx.objectStore('media').delete(id);
          tx.oncomplete = function () { res(); };
          tx.onerror = function () { res(); };
        });
      });
    }
  };

  /* تبدیلِ فایل به DataURL برای پشتیبان */
  OS.fileToDataUrl = function (file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(fr.result); };
      fr.onerror = rej;
      fr.readAsDataURL(file);
    });
  };
  OS.dataUrlToBlob = function (dataUrl) {
    var parts = String(dataUrl).split(',');
    var mime = (parts[0].match(/data:([^;]+)/) || [])[1] || 'application/octet-stream';
    var bin = atob(parts[1] || '');
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  };

  /* فشرده‌سازیِ عکس پیش از ذخیره */
  OS.compressImage = function (file, maxW, quality) {
    maxW = maxW || 1400; quality = quality || 0.82;
    if (!/^image\//.test(file.type)) return Promise.resolve(file);
    return new Promise(function (res) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxW / img.width);
        var w = Math.round(img.width * scale), h = Math.round(img.height * scale);
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        cv.toBlob(function (blob) { res(blob || file); }, 'image/jpeg', quality);
      };
      img.onerror = function () { URL.revokeObjectURL(url); res(file); };
      img.src = url;
    });
  };

  /* دانلودِ فایل */
  OS.download = function (filename, content, mime) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: mime || 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  };

  /* تاریخِ فارسی */
  OS.faDate = function (iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso);
      return d.toLocaleString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  };
})();
