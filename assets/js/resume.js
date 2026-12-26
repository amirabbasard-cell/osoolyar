/* اصول‌یار — صفحهٔ رزومه و پروفایل (داده‌ها از data/profile.json) */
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
  var cache = null;

  function load() {
    if (cache) return Promise.resolve(cache);
    return fetch(C.dataRoot + 'profile.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { cache = j; return j; })
      .catch(function () { return null; });
  }

  /* عکس: اگر profile.jpg نبود، جانشینِ SVG؛ اگر آن هم نبود، حرفِ اول */
  function photoBox(p) {
    var box = el('div', { class: 'resume-photo' });
    var img = el('img', {
      src: p.photo || 'assets/img/profile.jpg',
      alt: 'عکسِ ' + (p.name || ''),
      loading: 'lazy',
      decoding: 'async',
      width: '184', height: '184'
    });
    img.addEventListener('error', function () {
      if (img.getAttribute('data-fallback') === '1') {
        box.classList.add('resume-photo-empty');
        img.remove();
        box.appendChild(el('span', { class: 'resume-initials', text: p.initials || '—' }));
        return;
      }
      img.setAttribute('data-fallback', '1');
      img.src = p.photoFallback || 'assets/img/profile.svg';
    });
    box.appendChild(img);
    return box;
  }

  function chipRow(items, cls) {
    var row = el('div', { class: 'resume-chips' + (cls ? ' ' + cls : '') });
    (items || []).forEach(function (t) { row.appendChild(el('span', { class: 'chip-static', text: t })); });
    return row;
  }

  OS.views.resume = function () {
    var root = OS.clear($('#view-resume'));
    root.hidden = false;
    root.appendChild(el('p', { class: 'small muted', text: 'در حال بارگذاری…' }));

    load().then(function (p) {
      OS.clear(root);
      if (!p) {
        root.appendChild(el('div', { class: 'empty' }, [el('b', { text: 'فایلِ رزومه (data/profile.json) یافت نشد.' })]));
        return;
      }

      /* سرصفحه */
      var head = el('div', { class: 'resume-head card' }, [
        photoBox(p),
        el('div', { class: 'resume-id' }, [
          el('div', { class: 'kicker', text: 'رزومه و پروفایل' }),
          el('h2', { text: p.name || '' }),
          el('div', { class: 'small muted', text: p.nameEn || '' }),
          el('p', { class: 'resume-tagline', text: p.tagline || '' }),
          el('div', { class: 'resume-contact' }, [
            p.contact.phone ? el('a', { class: 'btn btn-sm', href: 'tel:' + (p.contact.phoneRaw || ''), text: '☎ ' + p.contact.phone }) : null,
            p.contact.email ? el('a', { class: 'btn btn-sm', href: 'mailto:' + p.contact.email, text: '✉ ' + p.contact.email }) : null,
            p.contact.github ? el('a', { class: 'btn btn-sm btn-ghost', href: p.contact.github, target: '_blank', rel: 'noopener noreferrer', text: 'GitHub ↗' }) : null,
            p.contact.site ? el('a', { class: 'btn btn-sm btn-ghost', href: p.contact.site, target: '_blank', rel: 'noopener noreferrer', text: 'این سایت ↗' }) : null
          ].filter(Boolean)),
          el('div', { class: 'resume-actions' }, [
            el('button', { class: 'btn btn-sm', type: 'button', text: 'چاپ / PDF', onclick: function () { window.print(); } }),
            el('a', { class: 'btn btn-sm btn-ghost', href: '#/welcome', text: 'دربارهٔ این پروژه' })
          ])
        ])
      ]);
      root.appendChild(head);

      /* معرفی */
      if (p.summary) {
        root.appendChild(el('section', { class: 'card resume-block' }, [
          el('h3', { text: 'در یک نگاه' }),
          el('p', { text: p.summary })
        ]));
      }

      /* نقش‌ها */
      if (p.roles && p.roles.length) {
        var roles = el('div', { class: 'resume-grid' });
        p.roles.forEach(function (r) {
          roles.appendChild(el('div', { class: 'resume-role card' }, [
            el('strong', { text: r.title }),
            el('p', { class: 'small muted', text: r.note || '' })
          ]));
        });
        root.appendChild(el('section', { class: 'resume-block' }, [
          el('h3', { text: 'تخصص‌ها' }), roles
        ]));
      }

      /* مهارت‌ها */
      if (p.skills && p.skills.length) {
        var sk = el('div', { class: 'resume-skills' });
        p.skills.forEach(function (g) {
          sk.appendChild(el('div', { class: 'resume-skill card' }, [
            el('div', { class: 'kicker', text: g.group }),
            chipRow(g.items)
          ]));
        });
        root.appendChild(el('section', { class: 'resume-block' }, [
          el('h3', { text: 'مهارت‌ها' }), sk
        ]));
      }

      /* مسیر */
      if (p.timeline && p.timeline.length) {
        var tl = el('ol', { class: 'resume-timeline' });
        p.timeline.forEach(function (t) {
          tl.appendChild(el('li', {}, [
            el('span', { class: 'resume-when', text: t.when || '' }),
            el('div', {}, [
              el('strong', { text: t.what || '' }),
              t.note ? el('p', { class: 'small muted', text: t.note }) : null
            ].filter(Boolean))
          ]));
        });
        root.appendChild(el('section', { class: 'resume-block' }, [
          el('h3', { text: 'مسیر و تجربه' }), tl
        ]));
      }

      /* نمونه‌کارها */
      if (p.projects && p.projects.length) {
        var pj = el('div', { class: 'resume-grid' });
        pj.appendChild(el('div', { class: 'resume-project card' }, [
          p.projects[0].logo ? el('img', { class: 'proj-logo', src: p.projects[0].logo, alt: 'نشانِ اصولیار', loading: 'lazy', decoding: 'async' }) : null,
          el('strong', { text: p.projects[0].title }),
          el('div', { class: 'small muted', text: p.projects[0].role || '' }),
          el('p', { text: p.projects[0].desc || '' }),
          chipRow(p.projects[0].tags),
          el('div', { class: 'resume-actions' }, [
            el('a', {
              class: 'btn btn-sm', href: p.projects[0].url || '#',
              target: /^https?:/.test(p.projects[0].url || '') ? '_blank' : null,
              rel: 'noopener noreferrer', text: 'دیدنِ نمونه‌کار ↗'
            })
          ])
        ]));
        p.projects.slice(1).forEach(function (pr) {
          pj.appendChild(el('div', { class: 'resume-project card' }, [
            el('strong', { text: pr.title }),
            el('div', { class: 'small muted', text: pr.role || '' }),
            el('p', { text: pr.desc || '' }),
            chipRow(pr.tags),
            el('div', { class: 'resume-actions' }, [
              el('a', { class: 'btn btn-sm btn-ghost', href: pr.url || '#', text: 'دیدن ↗' })
            ])
          ]));
        });
        root.appendChild(el('section', { class: 'resume-block' }, [
          el('h3', { text: 'نمونه‌کارها' }), pj
        ]));
      }

      root.appendChild(el('p', { class: 'small muted resume-foot', text: p.note || '' }));
    });
  };
})();
