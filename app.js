(() => {
  'use strict';

  const PDF_URL = 'assets/17072-ar-alvasit-fi-osolel-feghh-koli.pdf';
  const PDF_PAGE_COUNT = 521;
  const content = window.VASIT_CONTENT || { supplementalGroups: [], topics: {} };
  const volume2 = window.VASIT_VOLUME2 || { groups: [], topics: [] };

  const v1Titles = {
    'definition': 'تعریف علم اصول فقه', 'subject': 'موضوع، مسائل و غایت علم',
    'principle-proof': 'تفاوت مسئلهٔ اصولی و قاعدهٔ فقهی',
    'command-repetition': 'دلالت امر بر تکرار یا مرّه', 'command-immediacy': 'دلالت امر بر فور یا تراخی',
    'amr-definition': 'دلالت صیغهٔ امر بر وجوب', 'amr-obligation': 'مبانی دلالت امر بر وجوب',
    'news-sentence': 'دلالت جملهٔ خبری بر وجوب', 'intent-compliance': 'قصد امتثال در متعلق امر',
    'worship-conventional': 'واجب تعبدی و توصلی', 'command-choice': 'دوران مفاد صیغهٔ امر میان دو قسم',
    'nahy-meaning': 'حقیقت نهی و دلالت آن', 'nahy-corruption': 'اقتضای نهی در عبادات و معاملات',
    'prohibition-continuity': 'دلالت نهی بر دوام و تکرار',
    'concept-definition': 'مفهوم و منطوق', 'condition-concept': 'مفهوم شرط',
    'description-concept': 'مفهوم وصف و لقب', 'exception-concept': 'مفهوم غایت',
    'general-definition': 'عام و خاص', 'general-forms': 'اقسام عام و ابزار عموم',
    'specification': 'تخصیص و مخصص متصل و منفصل', 'conflict-general': 'نسبت عام و خاص و مسئلهٔ تخصیص',
    'absolute-definition': 'مطلق و مقید', 'restriction': 'حمل مطلق بر مقید',
    'ambiguous-clear': 'مجمل و مبین', 'clarification': 'رفع اجمال و بیان مراد'
  };

  const supplemental = (content.supplementalGroups || []).flatMap(group =>
    (group.topics || []).map(topic => ({ ...topic, title: topic.title || topic.arabicTitle || topic.id, groupId: group.id, groupTitle: group.title, volume: 1 }))
  );
  const topicMap1 = new Map(supplemental.map(t => [t.id, t]));
  Object.entries(content.topics || {}).forEach(([id, t]) => topicMap1.set(id, {
    ...t, id, title: v1Titles[id] || t.arabicTitle || id, groupId: 'v1-extra', groupTitle: 'مباحث تکمیلی جلد اول', volume: 1
  }));
  (window.VASIT_VOLUME1_EXTRA || []).forEach(t => topicMap1.set(t.id, { ...t, groupId: 'v1-extra', groupTitle: 'مباحث تکمیلی جلد اول', volume: 1 }));

  const v1GroupSpecs = [
    { id: 'v1-intro', title: 'پیش‌درآمد و مبادی علم اصول', description: 'تاریخ علم اصول، تعریف، موضوع، مسائل، غایت و جایگاه قواعد اصولی', ids: ['history-usul','definition','subject','principle-proof'] },
    { id: 'v1-alfaz', title: 'وضع و مباحث الفاظ', description: 'وضع، اقسام آن، معنای حرفی، نشانه‌های وضع و حقیقت شرعیه', ids: ['wad-definition','wad-types','letter-meaning','wad-signs','sharia-truth'] },
    { id: 'v1-sahih', title: 'صحیح و اعم و مبحث مشتق', description: 'وضع الفاظ عبادات و معاملات و صدق مشتق در فرض انقضای تلبس', ids: ['sahih-amm','sahih-effects','mushtaq'] },
    { id: 'v1-amr', title: 'مقصد اول: اوامر', description: 'دلالت امر، اجزاء، مقدمات واجب و تقسیم‌های واجب', ids: ['command-repetition','command-immediacy','amr-definition','amr-obligation','news-sentence','intent-compliance','worship-conventional','ijza-command','ijza-alternate','ijza-apparent','amare-vs-usul','intro-obligation','intro-conditions','conditional-obligation','suspended-obligation','reward-nonprimary-duty','anti-obligation','command-object','lesser-greater','command-choice'] },
    { id: 'v1-nahy', title: 'مقصد دوم: نواهی', description: 'دلالت نهی و اقتضای فساد در عبادات و معاملات', ids: ['nahy-meaning','prohibition-continuity','union-command-prohibition','nahy-corruption'] },
    { id: 'v1-mafahim', title: 'مقصد سوم: مفاهیم', description: 'مفهوم شرط، وصف، غایت و لقب و تنبیهات آن', ids: ['concept-definition','condition-concept','causes-overlap','negative-universal','description-concept','exception-concept','label-concept'] },
    { id: 'v1-aam-khaas', title: 'مقصد چهارم: عام و خاص', description: 'اقسام عموم، مخصص‌ها، اجمال مخصص و نسبت ادله', ids: ['general-definition','general-forms','specification','custom-ambiguity','mukhasis-masdaq','search-before-specification','pronoun-general','concept-specification','book-single-report','specification-abrogation','oral-address','conflict-general'] },
    { id: 'v1-mutlaq', title: 'مقصد پنجم: مطلق و مقید، مجمل و مبین', description: 'مقدمات حکمت، حمل مطلق بر مقید و راه‌های رفع اجمال', ids: ['absolute-definition','mutlaq-after-restriction','wisdom-prerequisites','restriction','ambiguous-clear','clarification'] }
  ];

  const v1Groups = v1GroupSpecs.map(g => ({
    id: g.id, title: g.title, description: g.description,
    topics: g.ids.map(id => topicMap1.get(id)).filter(Boolean).map(t => ({
      ...t, title: t.title || v1Titles[t.id] || t.arabicTitle || t.id, volume: 1, groupId: g.id, groupTitle: g.title,
      page: Number(t.page || 1), translation: t.translation || '', explanation: t.explanation || '',
      exam: t.exam || t.summary || [], summary: t.summary || t.exam || [], terms: t.terms || []
    }))
  })).filter(g => g.topics.length);

  const v2TopicMap = new Map((volume2.topics || []).map(t => [t.id, { ...t, volume: 2 }]));
  const v2Groups = (volume2.groups || []).map(g => ({
    ...g, topics: (g.topicIds || []).map(id => v2TopicMap.get(id)).filter(Boolean).map(t => ({
      ...t, volume: 2, groupId: g.id, groupTitle: g.title, page: Number(t.page || 1),
      exam: t.exam || t.summary || [], summary: t.summary || t.exam || [], terms: t.terms || []
    }))
  }));

  const allGroups = [...v1Groups, ...v2Groups];
  const allTopics = allGroups.flatMap(g => g.topics);
  const topicById = new Map(allTopics.map(t => [t.id, t]));
  const state = { volume: 1, activeTopicId: allTopics[0]?.id || null, activeView: 'overview', tab: 'explain', searchTerm: '' };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const faNum = n => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch]));
  const getGroups = () => state.volume === 'all' ? allGroups : allGroups.filter(g => g.topics[0]?.volume === Number(state.volume));
  const getTopics = () => getGroups().flatMap(g => g.topics);
  const progressKey = () => `vasit-progress-v${state.volume}`;
  const getDone = () => {
    try { return new Set(JSON.parse(localStorage.getItem(progressKey()) || '[]')); } catch { return new Set(); }
  };
  const setDone = set => { try { localStorage.setItem(progressKey(), JSON.stringify([...set])); } catch {} };
  const activeTopic = () => topicById.get(state.activeTopicId) || getTopics()[0] || allTopics[0];

  function setView(view) {
    state.activeView = view;
    $$('.view-tab').forEach(btn => {
      const active = btn.dataset.view === view;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    $$('[data-panel]').forEach(panel => {
      const active = panel.dataset.panel === view;
      panel.hidden = !active;
      panel.classList.toggle('active', active);
    });
    if (view === 'map') renderMap();
    if (view === 'summary') renderSummary();
    if (view === 'reader') renderTopic();
    updateBreadcrumb();
    window.scrollTo({ top: $('.content-toolbar')?.offsetTop || 0, behavior: 'smooth' });
  }

  function updateBreadcrumb() {
    const topic = activeTopic();
    const volumeText = state.volume === 2 ? 'جلد دوم' : state.volume === 'all' ? 'هر دو جلد' : 'جلد اول';
    const crumb = $('#breadcrumb');
    if (crumb) crumb.innerHTML = `<span>${volumeText}</span><i>›</i><b>${state.activeView === 'reader' && topic ? escapeHTML(topic.title) : ({overview:'نمای کلی',map:'نمودار جامع',summary:'خلاصهٔ کتاب',about:'دربارهٔ پروژه'}[state.activeView] || 'نمای کلی')}</b>`;
  }

  function updateProgress() {
    const topics = getTopics();
    const done = getDone();
    const count = topics.filter(t => done.has(t.id)).length;
    const percent = topics.length ? Math.round(count / topics.length * 100) : 0;
    $('#topic-count').textContent = `${faNum(topics.length)} عنوان`;
    $('#progress-label').textContent = `${faNum(percent)}٪`;
    $('#progress-fill').value = percent;
    $('#progress-detail').textContent = count ? `${faNum(count)} از ${faNum(topics.length)} عنوان مطالعه شده است.` : 'هنوز عنوانی علامت‌گذاری نشده است.';
  }

  function visibleTopics() { return getTopics(); }

  function renderNav() {
    const nav = $('#topic-nav');
    if (!nav) return;
    const done = getDone();
    nav.innerHTML = getGroups().map(group => `
      <section class="nav-group">
        <div class="nav-group-heading"><div><b>${escapeHTML(group.title)}</b><small>${escapeHTML(group.description || '')}</small></div><span class="nav-group-count">${faNum(group.topics.length)} عنوان</span></div>
        <div class="nav-group-items">${group.topics.map(topic => `
          <button type="button" class="nav-topic ${topic.id === state.activeTopicId ? 'active' : ''}" data-topic-id="${escapeHTML(topic.id)}">
            <span class="nav-topic-title">${escapeHTML(topic.title)}</span><span class="nav-topic-page">${faNum(topic.page)}</span>${done.has(topic.id) ? '<span class="nav-done" aria-label="مطالعه شده">✓</span>' : ''}
          </button>`).join('')}
        </div>
      </section>`).join('');
    updateProgress();
  }

  function setPDFPage(page) {
    const n = Math.max(1, Math.min(PDF_PAGE_COUNT, Math.round(Number(page) || 1)));
    const iframe = $('#original-pdf-frame');
    const input = $('#pdf-page-input');
    const label = $('#pdf-current-label');
    const open = $('#pdf-open-original');
    const target = `${PDF_URL}#page=${n}&zoom=page-width`;
    if (iframe) iframe.src = target;
    if (input) input.value = String(n);
    if (label) label.textContent = `صفحهٔ PDF ${faNum(n)} از ${faNum(PDF_PAGE_COUNT)}`;
    if (open) open.href = `${PDF_URL}#page=${n}`;
  }

  function renderTopic() {
    const topic = activeTopic();
    if (!topic) return;
    state.activeTopicId = topic.id;
    $('#topic-group-label').textContent = topic.groupTitle || '';
    $('#topic-title').textContent = topic.title;
    $('#topic-intro').textContent = topic.translation || '';
    $('#topic-page').textContent = `صفحهٔ PDF ${faNum(topic.page)}`;
    const done = getDone();
    const mark = $('#mark-complete');
    mark.textContent = done.has(topic.id) ? '✓ مطالعه شد؛ لغو علامت' : '✓ علامت‌گذاری به‌عنوان مطالعه‌شده';
    renderTopicTab();
    setPDFPage(topic.page);
    renderNav();
    updateBreadcrumb();
  }

  function renderTopicTab() {
    const topic = activeTopic();
    const target = $('#topic-content');
    if (!topic || !target) return;
    $$('.reader-tab').forEach(btn => {
      const active = btn.dataset.topicTab === state.tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    if (state.tab === 'explain') {
      const pars = (topic.explanation || 'برای این عنوان، توضیح تکمیلی هنوز در این نسخه درج نشده است.').split(/\n+/).filter(Boolean).map(p => `<p>${escapeHTML(p)}</p>`).join('');
      target.innerHTML = `<div class="section-kicker">شرح آموزشی مستقل</div><h3>${escapeHTML(topic.title)}</h3><p class="lead">${escapeHTML(topic.translation || '')}</p>${pars}<div class="recap-box"><b>جایگاه در ساختار کتاب</b><p>${escapeHTML(topic.groupTitle || '')} · ارجاع به صفحهٔ ${faNum(topic.page)} در PDF اصلی</p></div><p class="source-note">این شرح، تقریر آموزشی و مستقل است؛ برای عبارت دقیق مؤلف و جزئیات استدلال یا پاورقی به صفحهٔ متناظر در نمایشگر PDF مراجعه کن.</p>`;
    } else if (state.tab === 'exam') {
      const points = topic.exam || topic.summary || [];
      target.innerHTML = `<div class="section-kicker">مرور پیش از امتحان</div><h3>نکات کلیدی: ${escapeHTML(topic.title)}</h3><ol>${points.map(p => `<li>${escapeHTML(p)}</li>`).join('')}</ol><div class="exam-question"><b>پرسش تشریحی پیشنهادی</b><p>«${escapeHTML(topic.title)}» را تعریف کنید، محل نزاع و مبنای اصلی بحث را توضیح دهید و مهم‌ترین اشکال یا قید آن را بیان کنید.</p><b>الگوی پاسخ</b><p>پاسخ را با تعریف و تعیین محل بحث آغاز کن؛ سپس مبنا و دلیل را توضیح بده؛ در پایان قیدها، اشکال‌ها و نتیجه را با تفکیک فروض جمع‌بندی کن.</p></div>`;
    } else if (state.tab === 'terms') {
      const terms = topic.terms || [];
      target.innerHTML = `<div class="section-kicker">واژگان و اصطلاحات</div><h3>اصطلاحات کلیدی این مبحث</h3><div class="term-list">${terms.map(term => `<span class="term-chip">${escapeHTML(term)}</span>`).join('')}</div><div class="recap-box"><b>تمرین اصطلاح‌شناسی</b><p>هر اصطلاح را بدون نگاه به متن تعریف کن و سپس تفاوت آن را با نزدیک‌ترین اصطلاح در همین فصل توضیح بده.</p></div>`;
    } else {
      const siblings = (getGroups().find(g => g.id === topic.groupId)?.topics || []);
      target.innerHTML = `<div class="section-kicker">نقشهٔ موضوعی</div><h3>جایگاه مبحث در کتاب</h3><p>${escapeHTML(topic.groupTitle || '')}</p><div class="topic-map-list">${siblings.map((t,i) => `<button type="button" class="text-button" data-topic-id="${escapeHTML(t.id)}">${faNum(i+1)}. ${escapeHTML(t.title)} · ص ${faNum(t.page)}</button>`).join('')}</div><div class="recap-box"><b>روش اتصال مباحث</b><p>این عنوان را با عنوان پیشین و پسین مقایسه کن: کدام مقدمه را از بحث قبل می‌گیرد و برای کدام بحث بعدی زمینه فراهم می‌کند؟</p></div>`;
    }
  }

  function selectTopic(id, openReader = true) {
    const topic = topicById.get(id);
    if (!topic) return;
    state.volume = topic.volume;
    state.activeTopicId = id;
    state.tab = 'explain';
    syncVolumeButtons();
    renderNav();
    if (openReader) setView('reader'); else renderTopic();
    $('#sidebar')?.classList.remove('open');
  }

  function syncVolumeButtons() {
    $$('[data-volume]').forEach(btn => {
      const active = String(btn.dataset.volume) === String(state.volume);
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('primary', active);
      btn.classList.toggle('subtle', !active);
    });
    const volumeText = state.volume === 2 ? 'نقشهٔ جلد دوم' : state.volume === 'all' ? 'نقشهٔ هر دو جلد' : 'نقشهٔ جلد اول';
    $('#sidebar-book-title').textContent = volumeText;
    $('#breadcrumb-volume').textContent = state.volume === 2 ? 'جلد دوم' : state.volume === 'all' ? 'هر دو جلد' : 'جلد اول';
    renderNav(); renderOverviewMap();
    if (state.activeView === 'summary') renderSummary();
    if (state.activeView === 'map') renderMap();
  }

  function renderOverviewMap() {
    const host = $('#overview-map');
    if (!host) return;
    host.innerHTML = getGroups().map((g, index) => `<button type="button" class="overview-node" data-group-first="${escapeHTML(g.topics[0]?.id || '')}"><span class="map-level">${faNum(index+1)}</span><b>${escapeHTML(g.title)}</b><small>${faNum(g.topics.length)} عنوان · ${escapeHTML(g.description || '')}</small></button>`).join('');
  }

  function renderMap() {
    const host = $('#full-map');
    if (!host) return;
    host.innerHTML = `<div class="map-root"><b>الوسیط فی أصول الفقه</b><small>دو جلد · ${faNum(getTopics().length)} عنوان آموزشی</small></div>` + getGroups().map((g,gi) => `
      <section class="map-level"><h3>${escapeHTML(g.title)}</h3><div class="topic-map-list">${g.topics.map((t,ti) => `<button type="button" class="map-node" data-topic-id="${escapeHTML(t.id)}"><span>${faNum(ti+1)}</span>${escapeHTML(t.title)}<small>ص ${faNum(t.page)}</small></button>`).join('')}</div></section>`).join('');
  }

  function renderSummary() {
    const host = $('#book-summary');
    if (!host) return;
    host.innerHTML = getGroups().map(g => `<article class="summary-item"><div class="section-kicker">${faNum(g.topics.length)} عنوان</div><h3>${escapeHTML(g.title)}</h3><p>${escapeHTML(g.description || '')}</p><div class="summary-pages">${g.topics.map(t => `<button type="button" class="text-button" data-topic-id="${escapeHTML(t.id)}">${escapeHTML(t.title)} · ص ${faNum(t.page)}</button>`).join('')}</div></article>`).join('');
    const checklist = $('#review-checklist');
    if (checklist) checklist.innerHTML = getGroups().map(g => `<label class="check-row"><input type="checkbox"><span>مرور کامل ${escapeHTML(g.title)} و پاسخ‌گویی به پرسش‌های آن</span></label>`).join('');
  }

  function renderSearchResults(query) {
    const box = $('#search-results');
    if (!box) return;
    const normalized = query.trim().toLocaleLowerCase('fa');
    if (!normalized) { box.classList.remove('open'); box.innerHTML=''; return; }
    const matches = allTopics.filter(t => [t.title,t.arabicTitle,t.translation,t.explanation,(t.exam||[]).join(' '),(t.terms||[]).join(' ')].join(' ').toLocaleLowerCase('fa').includes(normalized)).slice(0,14);
    box.innerHTML = matches.length ? matches.map(t => `<button type="button" class="search-result" data-topic-id="${escapeHTML(t.id)}"><span>${escapeHTML(t.title)}<small> · ${t.volume===1?'جلد اول':'جلد دوم'}</small></span><b>ص ${faNum(t.page)}</b></button>`).join('') : '<p class="empty-state">نتیجه‌ای پیدا نشد.</p>';
    box.classList.add('open');
  }

  function exportWord() {
    const rows = getTopics().map(t => `<h2>${escapeHTML(t.title)}</h2><p><b>عنوان عربی:</b> ${escapeHTML(t.arabicTitle || '')}</p><p><b>صفحهٔ PDF:</b> ${t.page}</p><p>${escapeHTML(t.translation || '')}</p><p>${escapeHTML(t.explanation || '')}</p><ul>${(t.exam||[]).map(x=>`<li>${escapeHTML(x)}</li>`).join('')}</ul>`).join('');
    const doc = `<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><body style="font-family:Tahoma;line-height:2"> <h1>الوسیط فی أصول الفقه — درس‌نامهٔ جلد ${state.volume===2?'دوم':state.volume==='all'?'اول و دوم':'اول'}</h1>${rows}<p>مدیریت و تدوین پروژه: امیرعباس اردکانی</p></body></html>`;
    const blob = new Blob(['\ufeff',doc], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='جزوه-آموزشی-الوسیط.doc'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  function markComplete() {
    const topic = activeTopic(); if (!topic) return;
    const done = getDone();
    if (done.has(topic.id)) done.delete(topic.id); else done.add(topic.id);
    setDone(done); renderTopic();
  }

  function copyTopicLink() {
    const topic = activeTopic(); if (!topic) return;
    const url = `${location.href.split('#')[0]}#topic=${encodeURIComponent(topic.id)}`;
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(()=>alert('پیوند مبحث کپی شد.')).catch(()=>prompt('پیوند مبحث:',url));
    else prompt('پیوند مبحث:',url);
  }

  document.addEventListener('click', event => {
    const topicButton = event.target.closest('[data-topic-id]');
    if (topicButton) { selectTopic(topicButton.dataset.topicId); return; }
    const firstButton = event.target.closest('[data-group-first]');
    if (firstButton) { selectTopic(firstButton.dataset.groupFirst); return; }
    const viewButton = event.target.closest('[data-view]');
    if (viewButton) { setView(viewButton.dataset.view); return; }
    const volumeButton = event.target.closest('[data-volume]');
    if (volumeButton) {
      const value = volumeButton.dataset.volume;
      state.volume = value === 'all' ? 'all' : Number(value);
      if (!getTopics().some(t=>t.id===state.activeTopicId)) state.activeTopicId=getTopics()[0]?.id || allTopics[0]?.id;
      syncVolumeButtons();
      if (state.activeView==='reader') renderTopic();
      return;
    }
    const tabButton = event.target.closest('[data-topic-tab]');
    if (tabButton) { state.tab=tabButton.dataset.topicTab; renderTopicTab(); return; }
    const themeButton = event.target.closest('[data-theme-choice]');
    if (themeButton) {
      document.body.dataset.theme=themeButton.dataset.themeChoice;
      $$('.theme-swatch').forEach(b=>b.setAttribute('aria-pressed',String(b===themeButton)));
      return;
    }
  });

  $('#global-search')?.addEventListener('input', event => renderSearchResults(event.target.value));
  $('#global-search')?.addEventListener('focus', event => renderSearchResults(event.target.value));
  document.addEventListener('click', event => { if (!event.target.closest('.search-box') && !event.target.closest('#search-results')) $('#search-results')?.classList.remove('open'); });
  $('#mark-complete')?.addEventListener('click', markComplete);
  $('#copy-topic-link')?.addEventListener('click', copyTopicLink);
  $('#start-study')?.addEventListener('click', () => selectTopic(v1Groups[0]?.topics[0]?.id || allTopics[0]?.id));
  $('#prev-topic')?.addEventListener('click', () => moveTopic(-1));
  $('#next-topic')?.addEventListener('click', () => moveTopic(1));
  function moveTopic(delta) {
    const topics=getTopics(); const index=topics.findIndex(t=>t.id===state.activeTopicId);
    const next=topics[Math.max(0,Math.min(topics.length-1,index+delta))]; if(next) selectTopic(next.id);
  }
  $('#print-pdf')?.addEventListener('click', () => window.print());
  $('#summary-print')?.addEventListener('click', () => { setView('summary'); window.print(); });
  $('#export-word')?.addEventListener('click', exportWord);
  $('#mobile-menu-toggle')?.addEventListener('click', () => $('#sidebar')?.classList.toggle('open'));
  $('#pdf-go')?.addEventListener('click', () => setPDFPage($('#pdf-page-input').value));
  $('#pdf-page-input')?.addEventListener('keydown', e => { if(e.key==='Enter') setPDFPage(e.currentTarget.value); });
  $('#pdf-prev')?.addEventListener('click', () => setPDFPage(Number($('#pdf-page-input').value)-1));
  $('#pdf-next')?.addEventListener('click', () => setPDFPage(Number($('#pdf-page-input').value)+1));

  // Search results are placed under the search box and remain in the local page.
  const searchHost = $('.topbar-actions');
  if (searchHost && !$('#search-results')) { const box=document.createElement('div'); box.id='search-results'; box.className='search-results'; searchHost.appendChild(box); }

  // Restore a topic from a shared local URL fragment.
  const match=location.hash.match(/topic=([^&]+)/);
  if(match) { const id=decodeURIComponent(match[1]); if(topicById.has(id)) { state.activeTopicId=id; state.volume=topicById.get(id).volume; state.activeView='reader'; } }
  const initialTopic=activeTopic();
  syncVolumeButtons();
  renderNav(); renderOverviewMap(); renderSummary();
  if(state.activeView==='reader') setView('reader'); else setView('overview');
})();
