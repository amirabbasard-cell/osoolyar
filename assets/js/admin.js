/* اصولیار — پنل استاد: ورود، ویرایشِ نکات و متن‌ها، ذخیره، پشتیبان، انتشار */
(function () {
  'use strict';
  var C = OS.config, $ = OS.$, el = OS.el, fa = OS.fa;
  OS.admin = {};

  var state = { vol: 1, page: null, dirty: false };

  /* ======================= ورود ======================= */
  function loginView(root) {
    var user = el('input', { class: 'input', type: 'text', id: 'login-user', autocomplete: 'username', placeholder: 'نام کاربری' });
    var pass = el('input', { class: 'input', type: 'password', id: 'login-pass', autocomplete: 'current-password', placeholder: 'رمز عبور' });
    var msg = el('p', { class: 'small', style: 'color:var(--danger);min-height:1.2em' });
    var submit = el('button', { class: 'btn btn-primary btn-block', type: 'submit', text: 'ورود به پنل' });

    var form = el('form', { class: 'login-card', novalidate: '' }, [
      el('div', { class: 'kicker', text: 'پنل استاد' }),
      el('h2', { text: 'ورودِ مدیرِ محتوا' }),
      el('p', { class: 'small muted', text: 'این بخش مخصوصِ استادانِ درس است: استاد علی‌اکبر دهقانی اشکذری و استاد امیرحسین حسنعلی تفتی. هر استاد با حسابِ خودش وارد می‌شود و نکاتش در تبِ خودش ذخیره می‌شود. برای امنیت، با هر بار رفرش یا بستنِ صفحه باید دوباره رمز بزنید.' }),
      el('div', { class: 'form-row' }, [el('label', { for: 'login-user', text: 'نام کاربری' }), user]),
      el('div', { class: 'form-row' }, [el('label', { for: 'login-pass', text: 'رمز عبور' }), pass]),
      msg, submit,
      el('p', { class: 'small muted', style: 'margin-top:.6rem' })
    ]);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (OS.guard.blocked()) {
        var s = OS.guard.state();
        msg.textContent = 'تلاش‌های ناموفق زیاد بود؛ ' + fa(Math.ceil((s.until - Date.now()) / 1000)) + ' ثانیه صبر کنید.';
        return;
      }
      submit.disabled = true;
      msg.textContent = '';
      OS.auth.login(user.value.trim(), pass.value).then(function () {
        OS.guard.reset();
        return afterLogin();
      }).catch(function (e) {
        if (e && e.message === 'locked') return;
        var s = OS.guard.fail();
        msg.textContent = s.until
          ? 'ورود قفل شد؛ ' + fa(C.lockSeconds) + ' ثانیه صبر کنید.'
          : 'نام کاربری یا رمز درست نیست. (' + fa(C.maxAttempts - (s.n || 0)) + ' تلاشِ باقی‌مانده)';
        pass.value = '';
      }).then(function () { submit.disabled = false; });
    });
    root.appendChild(form);
  }


  /* پس از ورود: گرفتنِ قفلِ انحصاری و رفتن به صفحهٔ ویرایش */
  function afterLogin() {
    var u = (OS.auth.session() || {}).user || 'استاد';
    var res = OS.lock.claim(u, false);
    if (!res.ok) {
      var secs = Math.max(0, Math.round((Date.now() - res.holder.at) / 1000));
      OS.dialog({
        title: 'استاد در حالِ ویرایش است',
        body: el('div', {}, [
          el('p', { text: 'همین حالا یک نشستِ بازِ دیگر در این مرورگر در بخشِ ویرایش است (آخرین فعالیت: ' + fa(secs) + ' ثانیه پیش).' }),
          el('p', { class: 'small muted', text: 'برای اینکه نوشته‌های دو نشست روی هم نیفتد، یکی از این دو کار را بکنید: در آن تب «خروج» را بزنید، یا اگر مطمئنید که آن تب بسته شده، دکمهٔ «تصرفِ نشست» را بزنید.' })
        ]),
        actions: [
          { label: 'بستن', kind: 'btn-ghost', onClick: function () { OS.auth.logout(); OS.admin.render(); } },
          { label: 'تصرفِ نشست', kind: 'btn-primary', onClick: function () {
            OS.lock.claim(u, true);
            OS.toast('نشست در اختیارِ شماست.', 'ok');
            startEditing();
          } }
        ]
      });
      return;
    }
    startEditing();
  }

  function startEditing() {
    OS.editMode = true;
    OS.toast('خوش آمدید استاد؛ حالتِ ویرایش فعال شد.', 'ok');
    var v = state.vol || OS.settings.volume || 1;
    var p = state.page || (OS.settings.lastPage && OS.settings.lastPage[v]) || 1;
    location.hash = '#/p/' + v + '/' + p + '/translation';
    OS.admin.render();
  }
  OS.admin.startEditing = startEditing;

  /* خروجِ کامل */
  OS.admin.logout = function () {
    OS.lock.release();
    OS.editMode = false;
    OS.auth.logout();
    OS.toast('از حالتِ ویرایش خارج شدید.');
    location.hash = '#/';
  };

  /* ======================= داشبورد ======================= */
  OS.admin.render = function (routeVol, routePage) {
    var root = OS.clear($('#view-admin'));
    root.hidden = false;
    if (!OS.auth.isLoggedIn()) { loginView(root); return; }
    OS.auth.touch();
    if (routeVol) state.vol = routeVol;
    if (routePage) state.page = routePage;

    var wrap = el('div', { class: 'admin-wrap' });

    /* نوارِ ابزارِ بالا */
    wrap.appendChild(el('div', { class: 'admin-toolbar' }, [
      el('div', {}, [
        el('div', { class: 'kicker', text: 'پنل استاد' }),
        el('b', { text: 'سلام استاد ' + (OS.config.credits.teacher.replace('استاد ', '')) }),
        el('div', { class: 'small', style: 'color:var(--accent-strong)', text: OS.lock.other() ? '⚠ نشستِ بازِ دیگری هم در همین مرورگر هست.' : '✓ این نشست در اختیارِ شماست و کسِ دیگری در این مرورگر نمی‌تواند وارد بخشِ ویرایش شود.' }),
        el('div', { class: 'small muted', text: 'ویرایش‌ها: ' + fa(OS.editsCount()) + ' صفحه · آخرین ذخیره: ' + (OS.edits.updatedAt ? OS.faDate(OS.edits.updatedAt) : 'هنوز ذخیره‌ای نیست') })
      ]),
      el('div', { class: 'page-tools', style: 'display:flex;gap:.35rem;flex-wrap:wrap' }, [
        btn('💾 ذخیره', 'btn-primary', save),
        btn('⬇ پشتیبان', '', backup),
        btn('⬆ بازگردانی', '', restore),
        btn('🚀 انتشار', '', publishDialog),
        btn('پایانِ ویرایش', 'btn-ghost', function () {
          OS.admin.logout();
        })
      ])
    ]));

    /* راهنما */
    var guide = el('details', { class: 'notice' });
    guide.appendChild(el('summary', { text: 'راهنمای چهار مرحله‌ای (یک‌بار بخوانید)' }));
    var ol = el('ol', { class: 'steps', style: 'margin-top:.5rem' });
    [
      'جلد و شمارهٔ صفحه را انتخاب کنید و «باز کردنِ صفحه» را بزنید.',
      'همان صفحهٔ کتاب با همهٔ نُه تب باز می‌شود؛ بالای صفحه نوارِ «حالتِ ویرایش» می‌آید.',
      'در هر تب، متنِ همان صفحه را همان‌جا (داخلِ صفحه) می‌بینید و می‌توانید ویرایش کنید؛ تبِ «نکات استاد» هم ادیتورِ کامل دارد.',
      'دکمهٔ «💾 ذخیره» را بزنید؛ برای دیدنِ همه، «🚀 انتشار» را بزنید و فایل را در مخزن گیت‌هاب جای‌گذاری کنید.'
    ].forEach(function (t) { ol.appendChild(el('li', { text: t })); });
    guide.appendChild(ol);
    wrap.appendChild(guide);

    /* انتخابِ صفحه */
    var volSel = el('select', { class: 'select', style: 'max-width:9rem' }, [
      el('option', { value: '1', text: 'جلد یکم', selected: routeVol === 2 ? false : true }),
      el('option', { value: '2', text: 'جلد دوم', selected: routeVol === 2 ? true : false })
    ]);
    var pageInp = el('input', { class: 'input', type: 'number', min: '1', max: '250', value: state.page || 1, style: 'max-width:8rem' });
    var goBtn = btn('باز کردنِ صفحه برای ویرایش', 'btn-primary btn-lg', function () {
      var v = +(volSel.value || 1), p = Math.max(1, Math.min(250, +(pageInp.value || 1)));
      state.vol = v; state.page = p;
      OS.editMode = true;
      location.hash = '#/p/' + v + '/' + p + '/translation';
    });
    wrap.appendChild(el('div', { class: 'panel', style: 'margin-bottom:.8rem' }, [
      el('div', { class: 'panel-head' }, [el('h3', { text: 'انتخابِ صفحه برای ویرایش' }),
      el('a', { class: 'btn btn-sm', href: '#/p/1/1/translation', text: 'رفتن به کتاب' })]),
      el('div', { style: 'display:flex;gap:.5rem;flex-wrap:wrap;align-items:flex-end' }, [
        el('div', { class: 'form-row', style: 'margin:0' }, [el('label', { text: 'جلد' }), volSel]),
        el('div', { class: 'form-row', style: 'margin:0' }, [el('label', { text: 'شمارهٔ صفحه' }), pageInp]),
        goBtn
      ])
    ]));

    if (!state.page) {
      wrap.appendChild(el('div', { class: 'empty' }, [
        el('b', { text: 'یک صفحه انتخاب کنید' }),
        el('span', { text: 'بعد از انتخاب، کادرهای ویرایش زیر می‌آید.' })
      ]));
      root.appendChild(wrap);
      return;
    }

    /* ویرایشِ صفحه */
    var ed = OS.getEdits(state.vol, state.page);
    var pagePanel = el('div', { class: 'panel', style: 'margin-bottom:.8rem' });
    pagePanel.appendChild(el('div', { class: 'panel-head' }, [
      el('h3', { text: '۲) نکات تکمیلی و متن‌های صفحهٔ ' + fa(state.page) + ' (جلد ' + fa(state.vol) + ')' }),
      el('div', { class: 'panel-tools' }, [
        el('a', { class: 'btn btn-sm', href: '#/p/' + state.vol + '/' + state.page, text: 'دیدنِ صفحه در سایت' })
      ])
    ]));
    var notesHost = el('div', {});
    pagePanel.appendChild(notesHost);
    renderNotesEditor(notesHost, state.vol, state.page, ed.notes || []);
    wrap.appendChild(pagePanel);

    /* ویرایشِ متن‌ها */
    var textPanel = el('div', { class: 'panel' });
    textPanel.appendChild(el('div', { class: 'panel-head' }, [el('h3', { text: '۳) ویرایشِ متن‌های همین صفحه (اختیاری)' })]));
    textPanel.appendChild(el('p', { class: 'small muted', text: 'اگر لازم شد متنِ ترجمه، شرح یا خلاصهٔ این صفحه را اصلاح کنید، اینجا بنویسید. خالی گذاشتن یعنی «همان متنِ اصلی».' }));
    [['tr', 'ترجمه'], ['sh', 'شرح'], ['kh', 'خلاصه']].forEach(function (pair) {
      var key = pair[0], label = pair[1];
      var ta = el('textarea', { class: 'textarea', rows: '6', placeholder: 'متنِ ' + label + '…' });
      ta.value = ed[key] || '';
      ta.addEventListener('input', function () { state.dirty = true; });
      var row = el('div', { class: 'form-row' }, [
        el('label', { text: label }),
        ta,
        el('div', { style: 'display:flex;gap:.35rem;margin-top:.3rem' }, [
          btn('بازگرداندن به متنِ اصلی', 'btn-sm', function () {
            if (!confirm('متنِ ' + label + ' به نسخهٔ اصلی برگردد؟')) return;
            OS.revertEdits(state.vol, state.page, key);
            ta.value = '';
            OS.toast('به نسخهٔ اصلی برگشت.', 'ok');
          }),
          btn('ذخیرهٔ این فیلد', 'btn-sm btn-primary', function () {
            var v = ta.value.trim();
            if (!v) { OS.revertEdits(state.vol, state.page, key); OS.toast('خالی شد؛ متنِ اصلی نمایش داده می‌شود.', 'ok'); return; }
            OS.setEdits(state.vol, state.page, { tr: ed.tr, sh: ed.sh, kh: ed.kh, [key]: v, notes: collectNotes(notesHost) });
            OS.toast('ذخیره شد.', 'ok');
            OS.admin.render(state.vol, state.page);
          })
        ])
      ]);
      textPanel.appendChild(row);
    });
    wrap.appendChild(textPanel);
    root.appendChild(wrap);

    /* پاک‌سازیِ هشدارِ خروج */
    state.dirty = false;
  };

  /* ---------------- ویرایشگرِ نکات ---------------- */
  var blocks = [];
  OS.admin.notesEditor = renderNotesEditor;
  function renderNotesEditor(host, vol, page, notes, authorKey) {
    blocks = JSON.parse(JSON.stringify(notes || []));
    var me = OS.auth.me();
    var author = authorKey || (me && me.key) || 'hasanali';
    var authorName = author === 'dehghani' ? 'استاد علی‌اکبر دهقانی اشکذری' : 'استاد امیرحسین حسنعلی تفتی';
    OS.clear(host);
    host.appendChild(el('p', { class: 'small muted', text: 'نکاتِ ' + authorName + ' (جدا از نکاتِ استادِ دیگر). هر نکته می‌تواند متن، عکس، صوت یا ویدیو باشد.' }));

    var list = el('div', { class: 'blocks' });
    blocks.forEach(function (b, i) { list.appendChild(blockCard(b, i, list, vol, page)); });
    if (!blocks.length) {
      list.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'هنوز نکته‌ای اضافه نشده' })]));
    }
    host.appendChild(list);

    var add = el('div', { style: 'display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.6rem' }, [
      btn('＋ متن', '', function () { blocks.push({ type: 'text', text: '', title: '', author: author }); renderNotesEditor(host, vol, page, blocks, author); }),
      btn('＋ عکس', '', function () { blocks.push({ type: 'image', title: '', mediaId: '', author: author }); renderNotesEditor(host, vol, page, blocks, author); }),
      btn('＋ صوت', '', function () { blocks.push({ type: 'audio', title: '', mediaId: '', author: author }); renderNotesEditor(host, vol, page, blocks, author); }),
      btn('＋ ویدیو', '', function () { blocks.push({ type: 'video', title: '', url: '', mediaId: '', author: author }); renderNotesEditor(host, vol, page, blocks, author); })
    ]);
    host.appendChild(add);

    var saveRow = el('div', { style: 'display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.7rem' }, [
      el('button', { class: 'btn btn-primary', type: 'button', text: '💾 ذخیرهٔ نکاتِ این صفحه' })
    ]);
    saveRow.firstChild.addEventListener('click', function () {
      var mine = collectNotes(host);
      mine.forEach(function (b) { b.author = author; });
      /* نکاتِ استادِ دیگر دست‌نخورده می‌ماند */
      var others = (OS.getEdits(vol, page).notes || [])
        .filter(function (b) { return (b.author || 'hasanali') !== author; });
      OS.setEdits(vol, page, { notes: others.concat(mine) });
      OS.toast('نکاتِ ' + authorName + ' ذخیره شد.', 'ok');
    });
    host.appendChild(saveRow);
  }

  OS.admin.collectNotes = collectNotes;
  function collectNotes(host) {
    /* از کادرهای روی صفحه جمع می‌کند (تا تغییرهای نانوشته هم ذخیره شوند) */
    var out = [];
    OS.$$('.block', host).forEach(function (card) {
      var type = card.getAttribute('data-type');
      var b = { type: type };
      var title = card.querySelector('[data-f="title"]');
      if (title) b.title = title.value.trim();
      if (type === 'text') {
        var ta = card.querySelector('[data-f="text"]');
        b.text = ta ? ta.value : '';
      } else if (type === 'video') {
        var u = card.querySelector('[data-f="url"]');
        b.url = u ? u.value.trim() : '';
        b.mediaId = card.getAttribute('data-media') || '';
      } else {
        b.mediaId = card.getAttribute('data-media') || '';
      }
      if ((type === 'text' && b.text) || b.mediaId || b.url) out.push(b);
    });
    return out;
  }

  function blockCard(b, i, list, vol, page) {
    var card = el('div', { class: 'block', 'data-type': b.type, 'data-media': b.mediaId || '' });
    var names = { text: 'متن', image: 'عکس', audio: 'صوت', video: 'ویدیو' };
    card.appendChild(el('div', { class: 'block-head' }, [
      el('b', { text: names[b.type] || b.type }),
      el('div', { style: 'display:flex;gap:.25rem' }, [
        btn('↑', 'btn-sm', function () { move(i, -1); }),
        btn('↓', 'btn-sm', function () { move(i, 1); }),
        btn('حذف', 'btn-sm btn-danger', function () {
          if (b.mediaId) OS.media.del(b.mediaId);
          blocks.splice(i, 1);
          renderNotesEditor(list.parentNode, vol, page, blocks);
        })
      ])
    ]));

    var titleInp = el('input', { class: 'input', 'data-f': 'title', placeholder: 'عنوانِ کوتاه (اختیاری)', value: b.title || '' });
    card.appendChild(el('div', { class: 'form-row', style: 'margin:.3rem 0' }, [titleInp]));

    if (b.type === 'text') {
      var ta = el('textarea', { class: 'textarea', 'data-f': 'text', rows: '5', placeholder: 'متنِ نکته…' });
      ta.value = b.text || '';
      card.appendChild(ta);
    }

    if (b.type === 'image' || b.type === 'audio' || b.type === 'video') {
      var file = el('input', { type: 'file', accept: b.type === 'image' ? 'image/*' : (b.type === 'audio' ? 'audio/*' : 'video/*') });
      file.addEventListener('change', function () {
        var f = file.files && file.files[0];
        if (!f) return;
        var limit = b.type === 'image' ? 12 * 1024 * 1024 : 40 * 1024 * 1024;
        if (f.size > limit) { OS.toast('فایل بزرگ است (حداکثر ' + Math.round(limit / 1048576) + ' مگابایت).', 'err'); return; }
        var prep = b.type === 'image' ? OS.compressImage(f, 1400, 0.82) : Promise.resolve(f);
        prep.then(function (blob) {
          var id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
          return OS.media.put(id, blob, blob.type).then(function () {
            card.setAttribute('data-media', id);
            b.mediaId = id;
            OS.toast('رسانه اضافه شد؛ یادتان نرود «ذخیرهٔ نکات» را بزنید.', 'ok');
            preview(holder, id, b.type);
          });
        }).catch(function () { OS.toast('افزودنِ رسانه ناموفق بود.', 'err'); });
      });
      card.appendChild(el('div', { class: 'form-row' }, [el('label', { text: 'انتخابِ فایل از دستگاه' }), file]));

      if (b.type === 'video') {
        var urlInp = el('input', { class: 'input', 'data-f': 'url', placeholder: 'یا نشانیِ ویدیو (آپارات/یوتیوب — با https)', value: b.url || '' });
        card.appendChild(el('div', { class: 'form-row' }, [el('label', { text: 'نشانیِ ویدیو' }), urlInp]));
      }
      var holder = el('div', {});
      card.appendChild(holder);
      if (b.mediaId) preview(holder, b.mediaId, b.type);
    }

    if (b.type === 'video' || b.type === 'audio') {
      card.appendChild(el('p', { class: 'tooltip', text: 'برای صوت و ویدیوی حجیم، بهتر است از نشانیِ اینترنتی استفاده کنید تا سایت سبک بماند.' }));
    }
    return card;

    function move(from, delta) {
      var to = from + delta;
      if (to < 0 || to >= blocks.length) return;
      var t = blocks[from]; blocks[from] = blocks[to]; blocks[to] = t;
      renderNotesEditor(list.parentNode, vol, page, blocks);
    }
  }

  function preview(holder, mediaId, type) {
    OS.media.get(mediaId).then(function (rec) {
      OS.clear(holder);
      if (!rec || !rec.blob) { holder.appendChild(el('p', { class: 'small muted', text: 'فایل یافت نشد.' })); return; }
      var url = URL.createObjectURL(rec.blob);
      if (type === 'image') holder.appendChild(el('img', { class: 'media-preview', src: url, alt: 'پیش‌نمایش' }));
      else if (type === 'audio') holder.appendChild(el('audio', { class: 'media-audio', src: url, controls: true }));
      else holder.appendChild(el('video', { class: 'media-preview', src: url, controls: true }));
    });
  }

  /* ---------------- ذخیره، پشتیبان، بازگردانی ---------------- */
  function save() {
    var ok = OS.safeSet(C.storage.edits, OS.edits);
    if (ok) OS.toast('ذخیره شد. (' + fa(OS.editsCount()) + ' صفحه ویرایش‌شده)', 'ok');
    if (location.hash.indexOf('#/admin') !== 0 && OS.rerender) OS.rerender();
    else OS.admin.render(state.vol, state.page);
  }
  OS.admin.save = save;

  OS.admin.backup = backup;
  function backup() {
    OS.media.all().then(function (recs) {
      var media = [];
      var jobs = recs.map(function (r) {
        return OS.fileToDataUrl(r.blob).then(function (d) {
          media.push({ id: r.id, type: r.type, dataUrl: d });
        });
      });
      return Promise.all(jobs).then(function () {
        var payload = {
          schema: 'osolyaar-backup/1',
          exportedAt: new Date().toISOString(),
          pages: OS.edits.pages,
          media: media
        };
        var name = 'osolyaar-backup-' + new Date().toISOString().slice(0, 10) + '.json';
        OS.download(name, JSON.stringify(payload), 'application/json');
        OS.toast('پشتیبان ساخته شد: ' + name, 'ok', 4000);
      });
    });
  }

  function restore() {
    var input = el('input', { type: 'file', accept: 'application/json,.json' });
    OS.dialog({
      title: 'بازگردانی از پشتیبان',
      body: el('div', {}, [
        el('p', { class: 'small muted', text: 'فایلِ پشتیبانِ قبلی (osolyaar-backup-…json) را انتخاب کنید. اطلاعاتِ فعلی با آن ادغام می‌شود.' }),
        input
      ]),
      actions: [
        { label: 'انصراف', kind: 'btn-ghost' },
        {
          label: 'بازگردانی', kind: 'btn-primary', onClick: function () {
            var f = input.files && input.files[0];
            if (!f) { OS.toast('فایلی انتخاب نشد.', 'err'); return false; }
            var fr = new FileReader();
            fr.onload = function () {
              try {
                var data = JSON.parse(fr.result);
                if (!data || data.schema !== 'osolyaar-backup/1' || typeof data.pages !== 'object') throw new Error('bad');
                var mediaJobs = (data.media || []).map(function (m) {
                  if (!m || !m.id || !m.dataUrl) return Promise.resolve();
                  return OS.media.put(m.id, OS.dataUrlToBlob(m.dataUrl), m.type || 'application/octet-stream');
                });
                Promise.all(mediaJobs).then(function () {
                  Object.keys(data.pages).forEach(function (k) {
                    OS.edits.pages[k] = data.pages[k];
                  });
                  OS.edits.updatedAt = new Date().toISOString();
                  OS.safeSet(C.storage.edits, OS.edits);
                  OS.toast('پشتیبان بازگردانده شد.', 'ok');
                  OS.admin.render(state.vol, state.page);
                });
              } catch (e) { OS.toast('فایلِ پشتیبان معتبر نیست.', 'err'); }
            };
            fr.readAsText(f);
            return true;
          }
        }
      ]
    });
  }

  /* ---------------- انتشارِ یک‌کلیکی ---------------- */
  OS.admin.publishDialog = publishDialog;

  /* مخزن و توکن: اول از فایلِ data/publish.json، بعد از همین مرورگر، بعد از آدرسِ سایت */
  function pubCfg() {
    var saved = OS.safeGet(C.storage.github, {});
    var file = OS.publishCfg || {};
    var repo = saved.repo || file.repo || '';
    if (!repo) {
      var host = location.hostname;                       /* user.github.io/repo */
      var seg = location.pathname.split('/').filter(Boolean)[0] || '';
      if (/\.github\.io$/.test(host) && seg) repo = host.replace(/\.github\.io$/, '') + '/' + seg;
    }
    return {
      repo: repo,
      branch: saved.branch || file.branch || (C.publish && C.publish.branch) || 'main',
      token: saved.token || file.token || (C.publish && C.publish.token) || ''
    };
  }
  OS.admin.pubCfg = pubCfg;

  /* یک تابعِ واحد برای انتشار: همهٔ دکمه‌های انتشار همین را صدا می‌زنند */
  /* ادغام با نسخهٔ منتشرشدهٔ موجود: نکاتِ استادِ دیگر حفظ می‌شود، فقط نکاتِ خودم جای‌گزین می‌شود */
  function mergeWithRemote(remote, out) {
    var me = (OS.auth.me() && OS.auth.me().key) || 'hasanali';
    var rp = (remote && remote.pages) || {};
    var pages = JSON.parse(JSON.stringify(rp));
    Object.keys(out.pages || {}).forEach(function (k) {
      var mine = out.pages[k] || {};
      var theirs = pages[k] || {};
      var merged = Object.assign({}, theirs, mine);
      var keepOthers = (theirs.notes || []).filter(function (b) { return (b.author || 'hasanali') !== me; });
      var mineNotes = (mine.notes || []).filter(function (b) { return (b.author || 'hasanali') === me; });
      merged.notes = keepOthers.concat(mineNotes);
      pages[k] = merged;
    });
    out.pages = pages;
    return out;
  }

  function fetchRemoteEdits(repo, branch, token) {
    var api = 'https://api.github.com/repos/' + repo + '/contents/data/edits.json?ref=' + encodeURIComponent(branch);
    var headers = { 'Accept': 'application/vnd.github+json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    return fetch(api, { headers: headers })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.content) return null;
        try { return JSON.parse(decodeURIComponent(escape(atob(j.content.replace(/\s/g, ''))))); } catch (e) { return null; }
      })
      .catch(function () { return null; });
  }

  function publishNow() {
    var c = pubCfg();
    if (!c.repo || !/^[\w.-]+\/[\w.-]+$/.test(c.repo)) return Promise.reject(new Error('نامِ مخزن پیدا نشد.'));
    if (!c.token) return Promise.reject(new Error('توکن ذخیره نشده است.'));
    return Promise.all([buildPublished(), fetchRemoteEdits(c.repo, c.branch, c.token)])
      .then(function (r) {
        var out = mergeWithRemote(r[1], r[0]);
        return ghPublish(c.repo, c.branch, c.token, out);
      });
  }
  OS.admin.publishNow = publishNow;

  function publishDialog() {
    var c = pubCfg();
    var busy = false;
    var status = el('p', { class: 'small muted' });
    var token = el('input', { class: 'input', type: 'password', placeholder: 'توکنِ گیت‌هاب (یک‌بار)', value: c.token || '' });
    var tokRow = el('div', { class: 'form-row', hidden: !!c.token }, [el('label', { text: 'توکن' }), token]);
    var repoLine = el('p', { class: 'small muted', text: c.repo ? 'مقصد: ' + c.repo + ' · شاخهٔ ' + c.branch : 'مقصد: نامشخص (نامِ مخزن پیدا نشد)' });

    var body = el('div', {}, [
      el('p', { class: 'small', text: 'همهٔ تغییرهای شما — نکته‌های خودتان، متن‌ها، ادعیه و سؤال‌ها — با یک کلیک در مخزن منتشر می‌شوند. نکاتِ استادِ دیگر حفظ می‌شود.' }),
      repoLine,
      tokRow,
      el('p', { class: 'small muted', text: 'توکن فقط در همین مرورگر می‌ماند؛ یک‌بار که ذخیره شود، دفعهٔ بعد فقط یک کلیک لازم است. برای بی‌نیازشدن از این مرحله، همان توکن را در فایلِ data/publish.json بگذارید.' }),
      status
    ]);

    OS.dialog({
      title: 'انتشارِ یک‌کلیکی',
      body: body,
      actions: [
        { label: 'بستن', kind: 'btn-ghost' },
        { label: 'پاک‌کردنِ توکن', kind: 'btn-ghost', keepOpen: true, onClick: function () {
            var s = OS.safeGet(C.storage.github, {}); s.token = ''; OS.safeSet(C.storage.github, s);
            token.value = ''; tokRow.hidden = false;
            status.textContent = 'توکن پاک شد.'; OS.toast('توکن پاک شد.', 'ok');
          } },
        { label: '🚀 انتشار', kind: 'btn-primary', keepOpen: true, onClick: function () {
            if (busy) return false;
            var t = (token.value || '').trim();
            if (t) { var s = OS.safeGet(C.storage.github, {}); s.repo = c.repo || s.repo || ''; s.branch = c.branch || 'main'; s.token = t; OS.safeSet(C.storage.github, s); }
            busy = true; status.textContent = 'در حال انتشار…';
            publishNow().then(function () {
              busy = false;
              status.textContent = 'منتشر شد ✅ — حدودِ یک دقیقه بعد نسخهٔ تازه در سایت دیده می‌شود.';
              OS.toast('در گیت‌هاب منتشر شد.', 'ok', 6000);
            }).catch(function (e) {
              busy = false;
              status.textContent = 'انتشار ناموفق: ' + (e && e.message ? e.message : 'خطای نامشخص');
              if (!(e && e.message === 'توکن ذخیره نشده است.')) tokRow.hidden = false;
            });
            return false;
          } },
        { label: 'دانلود نسخهٔ پشتیبان', kind: 'btn-ghost', keepOpen: true, onClick: function () {
            status.textContent = 'در حال ساخت فایل…';
            buildPublished().then(function (out) {
              OS.download('edits.json', JSON.stringify(out, null, 1), 'application/json');
              status.textContent = 'فایل ساخته شد.';
            });
            return false;
          } }
      ]
    });
  }

  function buildPublished() {
    /* رسانه‌ها به‌صورتِ dataUrl در خروجی گذاشته می‌شوند تا نسخهٔ منتشرشده هم رسانه داشته باشد */
    var pages = JSON.parse(JSON.stringify(OS.edits.pages || {}));
    var jobs = [];
    Object.keys(pages).forEach(function (k) {
      var notes = pages[k].notes || [];
      notes.forEach(function (b) {
        if (!b || !b.mediaId || b.dataUrl) return;
        jobs.push(OS.media.get(b.mediaId).then(function (rec) {
          if (!rec || !rec.blob) { delete b.mediaId; return; }
          return OS.fileToDataUrl(rec.blob).then(function (d) {
            b.dataUrl = d;
            delete b.mediaId;
          });
        }));
      });
    });
    return Promise.all(jobs).then(function () {
      return { schema: 'osolyaar-published/1', publishedAt: new Date().toISOString(), pages: pages, questions: OS.edits.questions || {} };
    });
  }

  function ghPublish(repo, branch, token, payload) {
    var path = 'data/edits.json';
    var api = 'https://api.github.com/repos/' + repo + '/contents/' + path;
    var headers = { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + token };
    var b64;
    try { b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload, null, 1)))); }
    catch (e) { return Promise.reject(new Error('رمزگذاریِ محتوا ناموفق')); }

    return fetch(api + '?ref=' + encodeURIComponent(branch), { headers: headers })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (existing) {
        return fetch(api, {
          method: 'PUT',
          headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
          body: JSON.stringify({
            message: 'به‌روزرسانیِ نکات استاد — اصولیار',
            content: b64,
            branch: branch,
            sha: existing && existing.sha ? existing.sha : undefined
          })
        });
      })
      .then(function (r) {
        if (!r.ok) return r.json().then(function (j) { throw new Error(j.message || ('HTTP ' + r.status)); });
        return true;
      });
  }

  function btn(label, cls, onClick) {
    var b = el('button', { type: 'button', class: 'btn ' + (cls || ''), text: label });
    b.addEventListener('click', function (e) { onClick(e, b); });
    return b;
  }
})();
