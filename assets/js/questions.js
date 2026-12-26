/* اصولیار — نمونه سؤالات: ۲۲۰ تشریحی + ۵۰ تستی برای هر جلد، مخصوصِ هر موضوع
   ویرایشِ درون‌صفحه در حالتِ ویرایشِ استاد + انتشارِ یک‌کلیکی */
(function () {
  'use strict';
  var C = OS.config, $ = OS.$, fa = OS.fa;
  /* پوششِ OS.el: کلیدهای on* را به addEventListener تبدیل می‌کند (CSP: بدونِ کدِ درون‌خطی) */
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

  var bank = { 1: null, 2: null };        /* دادهٔ پایه، تنبل بار می‌شود */
  var state = {};                          /* وضعیتِ نمایش: {vol, open} */
  var loading = {};

  /* ---------------- داده ---------------- */
  function load(vol) {
    if (bank[vol]) return Promise.resolve(bank[vol]);
    if (loading[vol]) return loading[vol];
    loading[vol] = fetch(C.dataRoot + 'questions/v' + vol + '.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        (j.topics || []).forEach(function (t) {
          t.desc.forEach(function (q, i) { q.id = t.id + '-d' + (i + 1); });
          t.mcq.forEach(function (q, i) { q.id = t.id + '-m' + (i + 1); });
        });
        bank[vol] = j;
        return j;
      })
      .catch(function () { bank[vol] = { vol: vol, topics: [] }; return bank[vol]; });
    return loading[vol];
  }
  OS.qbankLoad = load;

  function qedits() {
    if (!OS.edits.questions) OS.edits.questions = {};
    return OS.edits.questions;
  }
  function saveEdits() {
    OS.edits.updatedAt = new Date().toISOString();
    OS.safeSet(C.storage.edits, OS.edits);
  }

  /* ادغامِ پایه + منتشرشده + محلی */
  function effTopic(t) {
    var tid = t.id;
    var loc = qedits()[tid] || {};
    var pub = (OS.publishedEdits.questions && OS.publishedEdits.questions[tid]) || {};
    function pick(kind) {
      var out = [];
      var base = t[kind] || [];
      var deleted = {};
      [pub, loc].forEach(function (e) {
        ((e[kind === 'desc' ? 'ddel' : 'mdel']) || []).forEach(function (id) { deleted[id] = 1; });
      });
      base.forEach(function (q) {
        if (deleted[q.id]) return;
        var merged = Object.assign({}, q);
        [pub, loc].forEach(function (e) {
          var ch = (e[kind === 'desc' ? 'dchg' : 'mchg'] || {})[q.id];
          if (ch) Object.assign(merged, ch);
        });
        out.push(merged);
      });
      var added = {};
      [pub, loc].forEach(function (e) {
        ((e[kind === 'desc' ? 'dadd' : 'madd']) || []).forEach(function (q) {
          if (deleted[q.id]) return;
          added[q.id] = Object.assign({}, q, added[q.id] || {});
        });
      });
      Object.keys(added).forEach(function (k) { out.push(added[k]); });
      return out;
    }
    return { id: tid, title: t.title, arTitle: t.arTitle, start: t.start, end: t.end,
      desc: pick('desc'), mcq: pick('mcq'), base: t };
  }

  /* ---------------- کمک‌ها ---------------- */
  function topicAnchor(id) { return 'qt-' + id; }
  function persianNum(n) { return fa(String(n)); }

  function setQ(tid, kind, id, patch) {
    var e = qedits()[tid] || (qedits()[tid] = {});
    if (kind === 'desc') { e.dchg = e.dchg || {}; e.dchg[id] = Object.assign({}, e.dchg[id] || {}, patch); }
    else { e.mchg = e.mchg || {}; e.mchg[id] = Object.assign({}, e.mchg[id] || {}, patch); }
    saveEdits();
  }
  function addQ(tid, kind) {
    var e = qedits()[tid] || (qedits()[tid] = {});
    var id = tid + (kind === 'desc' ? '-x' : '-y') + Date.now().toString(36);
    if (kind === 'desc') {
      e.dadd = e.dadd || [];
      e.dadd.push({ id: id, q: 'سؤالِ تازه — متنِ سؤال را بنویسید', a: 'پاسخِ سؤال را اینجا بنویسید…' });
    } else {
      e.madd = e.madd || [];
      e.madd.push({ id: id, q: 'سؤالِ تستیِ تازه', o: ['گزینهٔ ۱', 'گزینهٔ ۲', 'گزینهٔ ۳', 'گزینهٔ ۴'], k: 0, why: 'توضیحِ پاسخ…' });
    }
    saveEdits();
    return id;
  }
  function delQ(tid, kind, id) {
    var e = qedits()[tid] || (qedits()[tid] = {});
    var key = kind === 'desc' ? 'ddel' : 'mdel';
    e[key] = e[key] || [];
    if (e[key].indexOf(id) < 0) e[key].push(id);
    saveEdits();
  }

  /* ---------------- ویرایشگرِ درون‌صفحه ---------------- */
  function editor(host, item, kind, tid, onDone) {
    OS.clear(host);
    var qIn = el('textarea', { class: 'input q-edit', rows: 2 });
    qIn.value = item.q || '';
    var parts = [el('label', { class: 'small muted', text: 'متنِ سؤال' }), qIn];
    var aIn, opts = [], kSel, whyIn;
    if (kind === 'desc') {
      aIn = el('textarea', { class: 'input q-edit', rows: 6 });
      aIn.value = item.a || '';
      parts.push(el('label', { class: 'small muted', text: 'پاسخ' }), aIn);
    } else {
      (item.o || ['', '', '', '']).forEach(function (o, i) {
        var inp = el('input', { class: 'input', value: o });
        opts.push(inp);
        parts.push(el('div', { class: 'q-opt-edit' }, [el('span', { class: 'q-opt-n', text: persianNum(i + 1) }), inp]));
      });
      kSel = el('select', { class: 'input' });
      [0, 1, 2, 3].forEach(function (i) { kSel.appendChild(el('option', { value: i, text: 'گزینهٔ ' + persianNum(i + 1) })); });
      kSel.value = String(item.k || 0);
      whyIn = el('input', { class: 'input', value: item.why || '' });
      parts.push(el('label', { class: 'small muted', text: 'گزینهٔ درست' }), kSel,
        el('label', { class: 'small muted', text: 'توضیحِ کوتاهِ پاسخ' }), whyIn);
    }
    var bar = el('div', { class: 'q-edit-bar' }, [
      el('button', { class: 'btn btn-sm btn-primary', type: 'button', text: 'ذخیره', onclick: function () {
        var patch = { q: qIn.value.trim() };
        if (kind === 'desc') patch.a = aIn.value.trim();
        else { patch.o = opts.map(function (x) { return x.value.trim(); }); patch.k = +kSel.value; patch.why = whyIn.value.trim(); }
        setQ(tid, kind, item.id, patch);
        OS.toast('ذخیره شد (پس از «انتشار» برای همه دیده می‌شود).', 'ok');
        onDone();
      } }),
      el('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: 'انصراف', onclick: onDone })
    ]);
    parts.forEach(function (p) { host.appendChild(p); });
    host.appendChild(bar);
  }

  /* ---------------- کارت‌های سؤال ---------------- */
  function descCard(item, n, tid, redraw) {
    var card = el('div', { class: 'q-item', 'data-qid': item.id });
    var head = el('div', { class: 'q-line' }, [
      el('span', { class: 'q-num', text: persianNum(n) }),
      el('span', { class: 'q-text', text: item.q })
    ]);
    card.appendChild(head);
    var ans = el('div', { class: 'q-answer', hidden: true }, [el('p', { text: item.a || '' })]);
    var tgl = el('button', { class: 'btn btn-sm btn-ghost q-toggle', type: 'button', text: 'نمایش پاسخ', onclick: function () {
      ans.hidden = !ans.hidden;
      tgl.textContent = ans.hidden ? 'نمایش پاسخ' : 'بستنِ پاسخ';
    } });
    var bar = el('div', { class: 'q-bar' }, [tgl]);
    if (OS.editMode) {
      var ed = el('div', { class: 'q-editor' });
      bar.appendChild(el('button', { class: 'btn btn-sm', type: 'button', text: 'ویرایش', onclick: function () {
        ed.hidden = false; ans.hidden = false;
        editor(ed, item, 'desc', tid, function () { redraw(); });
      } }));
      bar.appendChild(el('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: 'حذف', onclick: function () {
        if (!window.confirm('این سؤال حذف شود؟')) return;
        delQ(tid, 'desc', item.id);
        OS.toast('سؤال حذف شد.', 'ok');
        redraw();
      } }));
      card.appendChild(ed);
      ed.hidden = true;
    }
    card.appendChild(ans);
    card.appendChild(bar);
    return card;
  }

  function mcqCard(item, n, tid, redraw) {
    var card = el('div', { class: 'q-item q-mcq', 'data-qid': item.id });
    card.appendChild(el('div', { class: 'q-line' }, [
      el('span', { class: 'q-num', text: persianNum(n) }),
      el('span', { class: 'q-text', text: item.q })
    ]));
    var list = el('ol', { class: 'q-options' });
    var optEls = (item.o || []).map(function (o, i) {
      var li = el('li', { class: 'q-option', 'data-i': i }, [el('span', { class: 'q-opt-n', text: persianNum(i + 1) }), el('span', { text: o })]);
      li.addEventListener('click', function () {
        if (card.getAttribute('data-answered')) return;
        card.setAttribute('data-answered', '1');
        showAnswer();
        li.classList.add(+item.k === i ? 'ok' : 'bad');
      });
      list.appendChild(li);
      return li;
    });
    card.appendChild(list);
    var ans = el('div', { class: 'q-answer', hidden: true }, [
      el('p', {}, [el('b', { text: 'پاسخ: گزینهٔ ' + persianNum((item.k || 0) + 1) + ' — ' }), el('span', { text: (item.o || [])[item.k] || '' })]),
      item.why ? el('p', { class: 'small muted', text: item.why }) : null
    ].filter(Boolean));
    function showAnswer() {
      ans.hidden = false;
      if (optEls[item.k]) optEls[item.k].classList.add('ok');
    }
    var tgl = el('button', { class: 'btn btn-sm btn-ghost q-toggle', type: 'button', text: 'نمایش پاسخ', onclick: function () {
      if (ans.hidden) { ans.hidden = false; showAnswer(); tgl.textContent = 'بستنِ پاسخ'; }
      else { ans.hidden = true; tgl.textContent = 'نمایش پاسخ'; }
    } });
    var bar = el('div', { class: 'q-bar' }, [tgl]);
    if (OS.editMode) {
      var ed = el('div', { class: 'q-editor', hidden: true });
      bar.appendChild(el('button', { class: 'btn btn-sm', type: 'button', text: 'ویرایش', onclick: function () {
        ed.hidden = false; ans.hidden = false;
        editor(ed, item, 'mcq', tid, function () { redraw(); });
      } }));
      bar.appendChild(el('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: 'حذف', onclick: function () {
        if (!window.confirm('این سؤال حذف شود؟')) return;
        delQ(tid, 'mcq', item.id);
        OS.toast('سؤال حذف شد.', 'ok');
        redraw();
      } }));
      card.appendChild(ed);
    }
    card.appendChild(ans);
    card.appendChild(bar);
    return card;
  }

  /* ---------------- صفحهٔ نمونه سؤالات ---------------- */
  OS.views.questions = function (opts) {
    opts = opts || {};
    var vol = +(opts.vol || state.vol || 1);
    state.vol = vol;
    var root = OS.clear($('#view-questions'));
    root.hidden = false;
    var head = el('div', { class: 'page-head' }, [
      el('div', {}, [
        el('div', { class: 'kicker', text: 'نمونه سؤالات' }),
        el('h2', { text: 'سؤال‌های مخصوصِ هر موضوع' }),
        el('p', { class: 'small muted', text: 'هر موضوع، سؤال‌های تشریحی و تستیِ خودش را دارد. ۲۲۰ سؤالِ تشریحی با پاسخ و ۵۰ تستی در هر جلد.' })
      ])
    ]);
    root.appendChild(head);

    var bar = el('div', { class: 'q-toolbar' });
    [1, 2].forEach(function (v) {
      bar.appendChild(el('button', {
        class: 'btn btn-sm' + (v === vol ? ' btn-primary' : ''),
        type: 'button', text: 'جلدِ ' + (v === 1 ? 'اول' : 'دوم'),
        onclick: function () { location.hash = '#/questions' + (v === 2 ? '?v=2' : ''); }
      }));
    });
    var search = el('input', { class: 'input q-search', type: 'search', placeholder: 'جست‌وجو در سؤال‌ها…' });
    bar.appendChild(search);
    var openAll = el('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: 'همهٔ پاسخ‌ها', onclick: function () {
      var anyHidden = root.querySelector('.q-answer[hidden]');
      Array.prototype.forEach.call(root.querySelectorAll('.q-answer'), function (a) { a.hidden = !anyHidden; });
      Array.prototype.forEach.call(root.querySelectorAll('.q-toggle'), function (b) { b.textContent = anyHidden ? 'بستنِ پاسخ' : 'نمایش پاسخ'; });
      openAll.textContent = anyHidden ? 'بستنِ همه' : 'همهٔ پاسخ‌ها';
    } });
    bar.appendChild(openAll);
    bar.appendChild(el('a', { class: 'btn btn-sm', href: 'assets/pdf/questions-v' + vol + '.pdf', download: '', text: 'PDF' }));
    if (OS.editMode) {
      bar.appendChild(el('button', { class: 'btn btn-sm btn-primary', type: 'button', text: '🚀 انتشار', onclick: function () {
        OS.toast('در حال انتشار…', '', 3000);
        (OS.admin.publishNow ? OS.admin.publishNow() : Promise.reject(new Error('منتشر نشد')))
          .then(function () { OS.toast('منتشر شد ✅', 'ok', 6000); })
          .catch(function (e) {
            OS.toast('انتشار ناموفق: ' + (e.message || '') + ' — توکن را در پنجرهٔ انتشار یک‌بار ثبت کنید.', 'err', 7000);
            if (OS.admin.publishDialog) OS.admin.publishDialog();
          });
      } }));
    }
    root.appendChild(bar);

    var body = el('div', { class: 'q-body' }, [el('p', { class: 'small muted', text: 'در حال بارگذاری…' })]);
    root.appendChild(body);

    load(vol).then(function (doc) {
      OS.clear(body);
      if (!doc.topics.length) {
        body.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'سؤالی برای این جلد پیدا نشد' })]));
        return;
      }
      var nav = el('nav', { class: 'q-nav' });
      var main = el('div', { class: 'q-main' });
      var td = 0, tm = 0;
      doc.topics.forEach(function (base, idx) {
        var t = effTopic(base);
        td += t.desc.length; tm += t.mcq.length;
        var sec = el('section', { class: 'q-topic', id: topicAnchor(t.id) });
        var secHead = el('div', { class: 'q-topic-head' }, [
          el('h3', { text: persianNum(idx + 1) + '. ' + t.title }),
          el('span', { class: 'q-badges' }, [
            el('span', { class: 'badge', text: persianNum(t.desc.length) + ' تشریحی' }),
            el('span', { class: 'badge', text: persianNum(t.mcq.length) + ' تستی' }),
            el('span', { class: 'badge badge-ghost', text: 'ص ' + persianNum(t.start) + '–' + persianNum(t.end) })
          ])
        ]);
        sec.appendChild(secHead);
        if (t.arTitle && t.arTitle.replace(/[—–\-\s]/g, '')) sec.appendChild(el('p', { class: 'q-artitle', text: t.arTitle }));

        function redraw() { OS.views.questions({ vol: vol }); }

        t.desc.forEach(function (q, i) { sec.appendChild(descCard(q, i + 1, t.id, redraw)); });
        if (t.mcq.length) {
          sec.appendChild(el('h4', { class: 'q-sub', text: 'سؤال‌های تستی' }));
          t.mcq.forEach(function (q, i) { sec.appendChild(mcqCard(q, i + 1, t.id, redraw)); });
        }
        if (OS.editMode) {
          sec.appendChild(el('div', { class: 'q-addbar' }, [
            el('button', { class: 'btn btn-sm', type: 'button', text: '+ سؤالِ تشریحی', onclick: function () { addQ(t.id, 'desc'); redraw(); } }),
            el('button', { class: 'btn btn-sm', type: 'button', text: '+ سؤالِ تستی', onclick: function () { addQ(t.id, 'mcq'); redraw(); } })
          ]));
        }
        main.appendChild(sec);
        nav.appendChild(el('a', { href: '#' + topicAnchor(t.id), class: 'q-nav-i' }, [
          el('span', { text: t.title }),
          el('i', { text: persianNum(t.desc.length) + '/' + persianNum(t.mcq.length) })
        ]));
      });
      head.querySelector('.small.muted').textContent =
        'جلدِ ' + (vol === 1 ? 'اول' : 'دوم') + ' · ' + persianNum(doc.topics.length) + ' موضوع · ' +
        persianNum(td) + ' سؤالِ تشریحی با پاسخ · ' + persianNum(tm) + ' سؤالِ تستی';

      var layout = el('div', { class: 'q-layout' }, [nav, main]);
      body.appendChild(layout);

      search.addEventListener('input', function () {
        var term = search.value.trim();
        var n = 0;
        Array.prototype.forEach.call(main.querySelectorAll('.q-topic'), function (sec) {
          var hits = 0;
          Array.prototype.forEach.call(sec.querySelectorAll('.q-item'), function (it) {
            var txt = it.textContent;
            var show = !term || txt.indexOf(term) >= 0;
            it.hidden = !show;
            if (show && term) hits++;
          });
          sec.hidden = !!term && hits === 0;
          if (hits) n += hits;
        });
        Array.prototype.forEach.call(nav.querySelectorAll('.q-nav-i'), function (a) {
          var sec = $( '#' + a.getAttribute('href').slice(1));
          a.hidden = !!(sec && sec.hidden);
        });
      });
    });
  };
})();
