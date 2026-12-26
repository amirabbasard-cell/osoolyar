/* اصول‌یار — کتاب‌های همراه: الموجز، المبسوط و درسِ خارج (المحصول)
   هر مدخل: عنوانِ عربی، بازهٔ صفحات، توضیحِ فارسی و لینکِ دقیقِ هر صفحه در کتابخانهٔ مدرسهٔ فقاهت */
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
  var cache = {};
  var TABS = [
    { key: 'mujaz', label: 'الموجز', file: 'data/books/mujaz.json' },
    { key: 'mabsut', label: 'المبسوط', file: 'data/books/mabsut.json' },
    { key: 'kharej', label: 'درسِ خارج', file: 'data/books/kharej.json' }
  ];
  var state = { key: 'mujaz' };
  function num(n) { return fa(String(n)); }

  function load(key) {
    if (cache[key]) return Promise.resolve(cache[key]);
    var t = TABS.filter(function (x) { return x.key === key; })[0] || TABS[0];
    return fetch(C.dataRoot + 'books/' + key + '.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { cache[key] = j; return j; })
      .catch(function () { var e = { key: key, title: t.label, sections: [] }; cache[key] = e; return e; });
  }

  OS.views.books = function (opts) {
    opts = opts || {};
    var key = opts.k && TABS.some(function (t) { return t.key === opts.k; }) ? opts.k : state.key;
    state.key = key;
    var wantVol = +opts.v || 0;
    var root = OS.clear($('#view-books'));
    root.hidden = false;

    root.appendChild(el('div', { class: 'page-head' }, [
      el('div', {}, [
        el('div', { class: 'kicker', text: 'کتاب‌های همراه' }),
        el('h2', { text: 'الموجز، المبسوط و درسِ خارج' }),
        el('p', { class: 'small muted', text: 'سه اثرِ آیت‌الله سبحانی: متنِ درسیِ الموجز، شرحِ مفصلِ المبسوط، و تقریراتِ درسِ خارج. برای هر موضوع، توضیحِ فارسی و لینکِ دقیقِ همان صفحه در کتابخانهٔ مدرسهٔ فقاهت (lib.eshia.ir).' })
      ])
    ]));

    var tabs = el('div', { class: 'tabs-bar' });
    TABS.forEach(function (t) {
      tabs.appendChild(el('button', {
        type: 'button', class: 'chip' + (t.key === key ? ' chip-on' : ''), text: t.label,
        onclick: function () { location.hash = '#/books?k=' + t.key; }
      }));
    });
    root.appendChild(tabs);

    var body = el('div', {}, [el('p', { class: 'small muted', text: 'در حال بارگذاری…' })]);
    root.appendChild(body);

    load(key).then(function (doc) {
      OS.clear(body);
      var secs = doc.sections || [];
      var pagesCovered = secs.reduce(function (a, s) { return a + (s.p2 - s.p + 1); }, 0);

      var head = el('div', { class: 'book-head' }, [
        el('div', { class: 'book-head-top' }, [
          el('div', {}, [
            el('h3', { text: doc.title || '' }),
            el('p', { class: 'small muted', text: doc.author || '' })
          ]),
          el('div', { class: 'book-badges' }, [
            el('span', { class: 'badge', text: num(secs.length) + ' مدخل' }),
            doc.volumes ? el('span', { class: 'badge', text: num(doc.volumes) + ' جلد' }) : null,
            el('span', { class: 'badge badge-ghost', text: 'حدودِ ' + num(pagesCovered) + ' صفحه پوشش' })
          ].filter(Boolean))
        ]),
        doc.note ? el('p', { class: 'small', text: doc.note }) : null,
        el('div', { class: 'book-actions' }, [
          el('a', { class: 'btn btn-sm', href: 'https://lib.eshia.ir/' + (doc.bookId || ''), target: '_blank', rel: 'noopener noreferrer', text: 'متنِ کامل در فقاهت ↗' }),
          key === 'mujaz' ? el('a', { class: 'btn btn-sm', href: 'assets/pdf/mujaz.pdf', download: '', text: 'PDF الموجز' }) : null,
          key === 'mabsut' ? el('a', { class: 'btn btn-sm', href: 'assets/pdf/mabsut.pdf', download: '', text: 'PDF المبسوط' }) : null,
          el('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: 'چاپ صفحه', onclick: function () { window.print(); } })
        ].filter(Boolean))
      ].filter(Boolean));
      body.appendChild(head);

      var volChips = el('div', { class: 'tabs-bar vol-filter' });
      var hasVols = secs.some(function (s) { return s.v; });
      if (hasVols) {
        var vols = [];
        secs.forEach(function (s) { if (s.v && vols.indexOf(s.v) < 0) vols.push(s.v); });
        vols.sort(function (a, b) { return a - b; });
        [{ v: 0, label: 'همهٔ جلدها' }].concat(vols.map(function (v) { return { v: v, label: 'جلد ' + num(v) }; }))
          .forEach(function (o) {
            volChips.appendChild(el('button', {
              type: 'button',
              class: 'chip' + ((wantVol === o.v) ? ' chip-on' : ''),
              'data-v': String(o.v),
              text: o.label,
              onclick: function () {
                Array.prototype.forEach.call(volChips.children, function (b) { b.classList.remove('chip-on'); });
                this.classList.add('chip-on');
                applyFilter(this.getAttribute('data-v'));
                location.hash = '#/books?k=' + key + (this.getAttribute('data-v') === '0' ? '' : '&v=' + this.getAttribute('data-v'));
              }
            }));
          });
        body.appendChild(volChips);
      }

      var search = el('input', { class: 'input', type: 'search', placeholder: 'جست‌وجو در عنوان‌ها و توضیح‌ها…' });
      body.appendChild(el('div', { class: 'book-search' }, [search]));

      var list = el('div', { class: 'book-list' });
      if (!secs.length) {
        list.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'برای این کتاب هنوز مدخلی ثبت نشده است.' })]));
      }
      secs.forEach(function (s) {
        var item = el('article', { class: 'book-item', id: 'bs-' + doc.key + '-' + s.n, 'data-v': String(s.v || 1) });
        var headRow = el('div', { class: 'book-item-head' }, [
          el('span', { class: 'q-num', text: num(s.n) }),
          el('div', { class: 'book-item-title' }, [
            el('div', { class: 'ar', text: s.t }),
            el('div', { class: 'small muted', text: 'ص ' + num(s.p) + (s.p2 > s.p ? '–' + num(s.p2) : '') + (s.v ? ' · جلد ' + num(s.v) : '') })
          ]),
          el('a', { class: 'btn btn-sm btn-ghost', href: s.u, target: '_blank', rel: 'noopener noreferrer', text: 'منبع ↗' })
        ]);
        var bodyBox = el('div', { class: 'book-item-body' }, [
          el('p', { text: s.fa }),
          el('div', { class: 'book-pages' }, [
            el('span', { class: 'small muted', text: 'لینکِ صفحه‌به‌صفحه: ' })
          ].concat(s.pages.slice(0, 40).map(function (pg) {
            return el('a', { href: pg.u, target: '_blank', rel: 'noopener noreferrer', text: num(pg.p) });
          })).concat(s.pages.length > 40 ? [el('span', { class: 'small muted', text: '…' })] : []))
        ]);
        item.appendChild(headRow);
        item.appendChild(bodyBox);
        list.appendChild(item);
      });
      body.appendChild(list);

      function applyFilter(v) {
        var term = search.value.trim();
        Array.prototype.forEach.call(list.querySelectorAll('.book-item'), function (it) {
          var volOk = !v || v === '0' || it.getAttribute('data-v') === v;
          var termOk = !term || it.textContent.indexOf(term) >= 0;
          it.hidden = !(volOk && termOk);
        });
      }
      search.addEventListener('input', function () {
        var on = volChips.querySelector('.chip-on');
        applyFilter(on ? on.getAttribute('data-v') : '0');
      });
      applyFilter(wantVol ? String(wantVol) : '0');
    });
  };
})();
