/* ==========================================================================
   NEXT PLAYERS — 공개 콘텐츠 렌더러 (content.js)
   HTML에 <div data-render="이름"></div> 를 두면 data/*.json 을 읽어 그려 줍니다.
   콘텐츠 수정은 data 폴더의 JSON만 고치면 됩니다(관리자 > 콘텐츠 관리에서 생성 가능).
   ========================================================================== */
(function () {
  'use strict';
  var NP = window.NP, esc = NP.esc, url = NP.url, CFG = NP.config || {};
  var SHOW_SAMPLE = CFG.SHOW_SAMPLE_CONTENT && CFG.ENV !== 'production';

  function visible(items) { return (items || []).filter(function (it) { return !it.sample || SHOW_SAMPLE; }); }
  function sampleBadge(it) { return it.sample ? ' ' + NP.badge('sample') : ''; }
  function fmtDate(d) { return String(d || '').replace(/-/g, '.'); }
  function fail(el, msg) { el.innerHTML = '<div class="empty"><strong>콘텐츠를 불러오지 못했습니다.</strong>' + esc(msg || '잠시 후 다시 시도해 주세요.') + '</div>'; }
  var PERSON_SVG = NP.icon('person');

  var R = {};

  /* 종목별 진로전환 모델 */
  R['career-models'] = function (el) {
    return NP.loadJSON('data/career-models.json').then(function (d) {
      el.innerHTML = d.models.map(function (m) {
        return '<article class="photo-card reveal is-in" style="--c:' + esc(m.color) + '">' +
          '<div class="photo-card__img"><img src="' + url(m.image) + '" alt="' + esc(m.name) + ' 종목 이미지" loading="lazy" width="245" height="222">' +
          '<h3 class="photo-card__title">' + esc(m.name) + '</h3></div>' +
          '<div class="photo-card__body"><ul>' + m.jobs.map(function (j) { return '<li>' + esc(j) + '</li>'; }).join('') + '</ul></div></article>';
      }).join('');
    });
  };

  /* 메인: 전문가 미리보기 (빈 프로필 템플릿) */
  R['expert-preview'] = function (el) {
    var roles = [['FIELD EXPERT', '현장 전문가', 'network/#experts'], ['INSTRUCTOR', '전문강사진', 'network/#instructors'], ['RESEARCHER', '연구진', 'research/team.html'], ['MENTOR', '멘토', 'network/#mentors']];
    el.innerHTML = roles.map(function (r) {
      return '<a class="profile profile--link" href="' + url(r[2]) + '"><div class="profile__photo">' + PERSON_SVG + '</div>' +
        '<p class="profile__role">' + r[0] + '</p><p class="profile__name">' + r[1] + '</p>' +
        '<p class="profile__aff">프로필 준비 중</p><span class="profile__more">자세히 보기 →</span></a>';
    }).join('');
    return Promise.resolve();
  };

  /* 소식 목록 */
  var CAT = { notice: '공지사항', activity: '활동 소식', press: '언론보도' };
  function newsItem(it) {
    return '<li class="list__item"><span class="list__date">' + esc(fmtDate(it.date)) + '</span>' +
      '<a href="' + url('news/view.html?id=' + encodeURIComponent(it.id)) + '"><p class="list__title">' + esc(it.title) + sampleBadge(it) + '</p>' +
      (it.summary ? '<p class="list__summary">' + esc(it.summary) + '</p>' : '') + '</a>' +
      '<span class="tag">' + esc(CAT[it.category] || it.category) + '</span></li>';
  }
  R['news-preview'] = function (el) {
    return NP.loadJSON('data/news.json').then(function (d) {
      var items = visible(d.items).sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, +(el.getAttribute('data-limit') || 4));
      el.innerHTML = items.length ? items.map(newsItem).join('') : '<li class="empty">등록된 소식이 없습니다.</li>';
    });
  };
  R['news-list'] = function (el) {
    return NP.loadJSON('data/news.json').then(function (d) {
      var all = visible(d.items).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      var cat = NP.qs('cat');
      var tabs = [['', '전체']].concat(Object.keys(CAT).map(function (k) { return [k, CAT[k]]; }));
      var q = '';
      el.innerHTML = '<div class="toolbar"><div class="filter-tabs" role="group" aria-label="소식 분류">' +
        tabs.map(function (t) { return '<button type="button" class="filter-tab" data-cat="' + t[0] + '" aria-pressed="' + (t[0] === cat) + '">' + t[1] + '</button>'; }).join('') +
        '</div><label class="sr-only" for="newsSearch">소식 검색</label><input id="newsSearch" class="field-input" type="search" placeholder="제목·내용 검색" style="margin-left:auto"></div>' +
        '<ul class="list" id="newsList"></ul><p class="small dim mt-2" id="newsCount" aria-live="polite"></p>';
      var list = el.querySelector('#newsList');
      function draw() {
        var rows = all.filter(function (it) {
          return (!cat || it.category === cat) && (!q || (it.title + ' ' + (it.summary || '') + ' ' + (it.body || '')).toLowerCase().indexOf(q) > -1);
        });
        list.innerHTML = rows.length ? rows.map(newsItem).join('') : '<li class="empty"><strong>등록된 게시물이 없습니다.</strong>새 소식이 등록되면 이곳에 표시됩니다.</li>';
        el.querySelector('#newsCount').textContent = '총 ' + rows.length + '건';
        var title = document.getElementById('newsTitle');
        if (title) title.textContent = cat ? CAT[cat] : '전체 소식';
      }
      el.querySelectorAll('.filter-tab').forEach(function (b) {
        b.addEventListener('click', function () {
          cat = b.getAttribute('data-cat');
          el.querySelectorAll('.filter-tab').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          history.replaceState(null, '', cat ? '?cat=' + cat : location.pathname);
          draw();
        });
      });
      el.querySelector('#newsSearch').addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); draw(); });
      draw();
    });
  };
  R['news-view'] = function (el) {
    return NP.loadJSON('data/news.json').then(function (d) {
      var id = NP.qs('id');
      var it = visible(d.items).filter(function (x) { return x.id === id; })[0];
      if (!it) { el.innerHTML = '<div class="empty"><h1 class="h3">게시물을 찾을 수 없습니다.</h1><a class="link-arrow" href="' + url('news/') + '">목록으로</a></div>'; return; }
      document.title = it.title + ' | 소식 | 사단법인 넥스트플레이어스';
      el.innerHTML = '<p class="small"><span class="tag">' + esc(CAT[it.category] || '') + '</span> <span class="list__date" style="margin-left:8px">' + esc(fmtDate(it.date)) + '</span>' + sampleBadge(it) + '</p>' +
        '<h1 class="h2 mt-2">' + esc(it.title) + '</h1><div class="divider mt-3"></div>' +
        (it.image ? '<figure class="photo-frame mt-3"><img src="' + url(it.image) + '" alt="' + esc(it.title) + '" loading="lazy"></figure>' : '') +
        '<div class="prose mt-3"><p>' + esc(it.body || it.summary || '').replace(/\n/g, '<br>') + '</p></div>' +
        '<div class="mt-4"><a class="btn btn-outline" href="' + url('news/?cat=' + it.category) + '">목록으로</a></div>';
    });
  };

  /* 연구 실적 / 학술자료 */
  function safeUrl(u) { u = String(u || ''); return /^(https?:)?\/\//i.test(u) || /^[\w\-./]+$/.test(u) ? u : ''; }
  function researchCard(it) {
    var links = [];
    it = Object.assign({}, it, { pdf: safeUrl(it.pdf), link: safeUrl(it.link) });
    if (it.pdf) links.push('<a class="link-arrow" href="' + esc(it.pdf) + '" target="_blank" rel="noopener">보고서 PDF</a>');
    if (it.link) links.push('<a class="link-arrow" href="' + esc(it.link) + '" target="_blank" rel="noopener">원문 링크</a>');
    if (it.doi) links.push('<a class="link-arrow" href="https://doi.org/' + esc(it.doi) + '" target="_blank" rel="noopener">DOI ' + esc(it.doi) + '</a>');
    (it.attachments || []).forEach(function (a) { links.push('<a class="link-arrow" href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.name) + '</a>'); });
    return '<article class="card archive-card"><div><span class="tag">' + esc(it.category) + '</span> <span class="tag">' + esc(it.field || '') + '</span>' + sampleBadge(it) + '</div>' +
      '<h3 class="card__title" style="margin-top:0">' + esc(it.title) + '</h3>' +
      '<div class="meta"><span><b>연도</b> ' + esc(it.year) + '</span>' + (it.period ? '<span><b>연구기간</b> ' + esc(it.period) + '</span>' : '') +
      (it.researchers && it.researchers.length ? '<span><b>연구진</b> ' + esc(it.researchers.join(', ')) + '</span>' : '') +
      (it.client ? '<span><b>발주기관</b> ' + esc(it.client) + '</span>' : '') + '</div>' +
      (it.summary ? '<p class="card__text" style="margin-top:0">' + esc(it.summary) + '</p>' : '') +
      (links.length ? '<div class="btn-row">' + links.join('') + '</div>' : '') + '</article>';
  }
  R['research-preview'] = function (el) {
    return NP.loadJSON('data/research.json').then(function (d) {
      var items = visible(d.items).sort(function (a, b) { return b.year - a.year; }).slice(0, 4);
      el.innerHTML = items.length ? items.map(function (it) {
        return '<li class="list__item"><span class="list__date">' + esc(it.year) + '</span><a href="' + url('research/archive.html') + '"><p class="list__title">' + esc(it.title) + sampleBadge(it) + '</p></a><span class="tag">' + esc(it.category) + '</span></li>';
      }).join('') : '<li class="empty"><strong>등록된 연구자료가 없습니다.</strong>연구 성과가 축적되면 이곳에 공개됩니다.</li>';
    });
  };
  /* 디자인 제안서 15p: 아이콘 칩 + 이미지형 카드 */
  function arcCard(it, icons, i) {
    var ic = icons[it.category] || 'doc';
    return '<button type="button" class="arc-card" data-ri="' + i + '" aria-haspopup="dialog"><div class="arc-card__visual"><span class="arc-card__ribbon">NEXT PLAYERS R&amp;D</span>' +
      '<p class="arc-card__title">' + esc(it.title) + '</p><span class="arc-card__cat"><i data-icon="' + ic + '"></i>' + esc(it.category) + '</span>' +
      '<span class="big-ic" aria-hidden="true"><i data-icon="' + ic + '"></i></span></div>' +
      '<div class="arc-card__foot"><i data-icon="doc"></i><span>' + esc(it.year) + (it.field ? ' · ' + esc(it.field) : '') + '</span>' + (it.sample ? ' <span class="badge badge--sample">테스트</span>' : '') + '<span class="go" aria-hidden="true">›</span></div></button>';
  }
  function planCard(it, icons) {
    var ic = icons[it.category] || 'doc';
    return '<div class="arc-card arc-plan" role="listitem"><div class="arc-card__visual"><span class="arc-card__ribbon">추진 예정 · 예시</span>' +
      '<p class="arc-card__title">' + esc(it.title) + '</p><span class="arc-card__cat"><i data-icon="' + ic + '"></i>' + esc(it.category) + '</span>' +
      '<span class="big-ic" aria-hidden="true"><i data-icon="' + ic + '"></i></span></div>' +
      '<div class="arc-card__foot"><i data-icon="doc"></i><span>연구 과제 예시 · 완료 후 공개</span></div></div>';
  }
  R['research-archive'] = function (el) {
    return NP.loadJSON('data/research.json').then(function (d) {
      var all = visible(d.items), icons = d.categoryIcons || {};
      var group = NP.qs('group');
      var cats = group === 'library' ? d.libraryCategories : d.categories;
      var years = all.map(function (x) { return x.year; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort().reverse();
      var state = { cat: cats.indexOf(NP.qs('cat')) > -1 ? NP.qs('cat') : '', year: '', q: '', field: '' };
      var plans = (d.plannedTopics || []).filter(function (p) { return group !== 'library' || d.libraryCategories.indexOf(p.category) > -1; });
      el.innerHTML =
        '<div class="chip-tabs" role="group" aria-label="자료 분류">' +
        [''].concat(cats).map(function (c) { return '<button type="button" class="chip-tab" data-cat="' + esc(c) + '" aria-pressed="' + (c === state.cat) + '">' + (c ? '<i data-icon="' + (icons[c] || 'doc') + '"></i>' + esc(c) : '전체') + '</button>'; }).join('') + '</div>' +
        '<div class="toolbar mt-3"><label class="sr-only" for="rSearch">연구자료 검색</label><input id="rSearch" class="field-input" type="search" placeholder="제목·요약·연구진·발주기관 검색">' +
        '<div class="field" style="min-width:140px"><label class="sr-only" for="rYear">연도</label><select id="rYear"><option value="">전체 연도</option>' +
        years.map(function (y) { return '<option>' + y + '</option>'; }).join('') + '</select></div>' +
        '<div class="field" style="min-width:210px"><label class="sr-only" for="rField">연구 분야</label><select id="rField"><option value="">전체 연구 분야</option>' +
        d.fields.map(function (f) { return '<option>' + esc(f) + '</option>'; }).join('') + '</select></div></div>' +
        '<p class="small dim" id="rCount" aria-live="polite"></p><div class="arc-grid" id="rList"></div>' +
        (plans.length ? '<div class="mt-5"><h3 class="h3">추진 예정 연구 과제 <span class="badge badge--plan">예시</span></h3>' +
          '<p class="small dim mt-1">이사회 검토용 디자인 제안서에 제시된 연구 영역 예시입니다. 실제 연구 실적이 아니며, 수행이 완료되면 위 목록에 보고서·원문과 함께 공개합니다.</p>' +
          '<div class="arc-grid" role="list" id="rPlan">' + plans.map(function (p) { return planCard(p, icons); }).join('') + '</div></div>' : '') +
        '<p class="arc-note"><i data-icon="shield"></i>본 페이지의 연구 과제 예시는 연구 영역과 구성 예시입니다. 실제 연구 실적 및 결과물은 수행 완료 후 순차적으로 공개됩니다.</p>';
      var rows = [];
      function draw() {
        rows = all.filter(function (it) {
          var inGroup = group === 'library' ? d.libraryCategories.indexOf(it.category) > -1 : true;
          var hay = (it.title + ' ' + it.summary + ' ' + (it.researchers || []).join(' ') + ' ' + (it.client || '')).toLowerCase();
          return inGroup && (!state.cat || it.category === state.cat) && (!state.year || String(it.year) === state.year) &&
            (!state.field || it.field === state.field) && (!state.q || hay.indexOf(state.q) > -1);
        }).sort(function (a, b) { return b.year - a.year; });
        el.querySelector('#rCount').textContent = '등록된 연구자료 ' + rows.length + '건';
        el.querySelector('#rList').innerHTML = rows.length ? rows.map(function (it, i) { return arcCard(it, icons, i); }).join('') :
          '<div class="empty" style="grid-column:1/-1"><strong>등록된 연구자료가 없습니다.</strong>넥스트플레이어스 연구소의 연구 성과가 축적되면 이곳에 공개됩니다.</div>';
        NP.hydrateIcons(el.querySelector('#rList'));
        var plan = el.querySelector('#rPlan');
        if (plan) [].forEach.call(plan.children, function (card, i) { card.hidden = !!state.cat && plans[i].category !== state.cat; });
      }
      el.querySelectorAll('.chip-tab').forEach(function (b) {
        b.addEventListener('click', function () {
          state.cat = b.getAttribute('data-cat');
          el.querySelectorAll('.chip-tab').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          draw();
        });
      });
      el.querySelector('#rSearch').addEventListener('input', function (e) { state.q = e.target.value.trim().toLowerCase(); draw(); });
      el.querySelector('#rYear').addEventListener('change', function (e) { state.year = e.target.value; draw(); });
      el.querySelector('#rField').addEventListener('change', function (e) { state.field = e.target.value; draw(); });
      el.querySelector('#rList').addEventListener('click', function (e) {
        var b = e.target.closest('[data-ri]'); if (!b) return;
        ensureModal().open('<h2 class="sr-only" id="npModalTitle">연구자료 상세</h2>' + researchCard(rows[+b.getAttribute('data-ri')]), b);
      });
      draw();
    });
  };

  /* 연구진 (연구소장 1 / 책임연구원 3 / 연구위원 8 — 동적 확장) */
  var PROFILE_FIELDS = [
    ['degree', '학위'], ['affiliation', '대학·기관 소속'], ['position', '직위'], ['fields', '전문 연구 분야'],
    ['fieldCareer', '현장 경력'], ['coachingCareer', '스포츠 지도·교육 경력'], ['projectsLed', '직접 수행한 사업·현장 운영 실적'],
    ['papers', '주요 논문 및 저서 (개인 실적)'], ['contracts', '연구용역 수행 실적 (개인 실적)'], ['committees', '학회·위원회 활동']
  ];
  function isPublic(m) { return m && m.consent && m.name; }
  function profileCard(m, tier, idx, large) {
    var pub = isPublic(m);
    return '<button type="button" class="profile' + (large ? ' profile--lg' : '') + '" data-idx="' + idx + '" aria-haspopup="dialog">' +
      '<div class="profile__photo">' + (pub && m.photo ? '<img src="' + url(m.photo) + '" alt="' + esc(m.name) + ' 사진" loading="lazy">' : PERSON_SVG) + '</div>' +
      '<div><p class="profile__role">' + esc(tier.en) + '</p>' +
      '<p class="profile__name' + (pub ? '' : ' is-empty') + '">' + (pub ? esc(m.name) : esc(tier.label)) + '</p>' +
      '<p class="profile__aff">' + (pub ? esc([m.affiliation, m.position].filter(Boolean).join(' · ')) : '프로필 준비 중') + '</p>' +
      (pub && m.fields && m.fields.length ? '<div class="profile__tags">' + m.fields.map(function (f) { return '<span class="tag">' + esc(f) + '</span>'; }).join('') + '</div>' : '') +
      '</div></button>';
  }
  function ensureModal() {
    var m = document.getElementById('npModal');
    if (m) return m;
    m = document.createElement('div');
    m.className = 'modal'; m.id = 'npModal';
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'npModalTitle');
    m.innerHTML = '<div class="modal__panel"><button type="button" class="modal__close" aria-label="닫기">×</button><div id="npModalBody"></div></div>';
    document.body.appendChild(m);
    var last;
    function close() { m.classList.remove('is-open'); document.body.style.overflow = ''; if (last) last.focus(); }
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.modal__close')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('is-open')) close(); });
    m.open = function (html, opener) { last = opener; m.querySelector('#npModalBody').innerHTML = html; m.classList.add('is-open'); document.body.style.overflow = 'hidden'; m.querySelector('.modal__close').focus(); };
    return m;
  }
  /* 학위·현장경력 표시 — 현장 베테랑 × 박사급 연구자의 차별성 */
  function credChips(m, pub) {
    var years = pub && Number(m.fieldYears) > 0 ? Number(m.fieldYears) : 0;
    var phd = pub && /박사|Ph\.?\s?D/i.test(String(m.degree || ''));
    return '<div class="cred-chips"><span class="cred cred--field' + (years ? ' is-on' : '') + '" title="현장 경력">FIELD' + (years ? ' ' + years + 'Y+' : '') + '</span>' +
      '<span class="cred cred--phd' + (phd ? ' is-on' : '') + '" title="박사학위">Ph.D.</span></div>';
  }
  var AREA_ICON = { '스포츠 정책·행정': 'doc', '진로·직업전환': 'cycle', '스포츠 교육·복지': 'grad' };
  function rcard(m, t, i) {
    var pub = isPublic(m);
    var photo = '<div class="rcard__photo">' + (pub && m.photo ? '<img src="' + url(m.photo) + '" alt="' + esc(m.name) + ' 사진" loading="lazy">' : PERSON_SVG) + '</div>';
    var name = pub ? esc(m.name) : esc(t.label);
    var aff = pub ? esc([m.affiliation, m.position].filter(Boolean).join(' · ')) : '프로필 영역 · 준비 중';
    var label = pub ? esc(m.name) + ' ' + esc(t.label) + ' 프로필 보기' : esc(t.label) + ' 프로필(준비 중) 보기';
    if (t.key === 'director') {
      return '<button type="button" class="rcard rcard--director" data-idx="' + i + '" aria-haspopup="dialog" aria-label="' + label + '">' + photo +
        '<div><span class="rcard__en">' + esc(t.en) + '</span><p class="rcard__name">' + (pub ? name : '연구소장') + '</p><p class="rcard__aff">' + aff + '</p>' + credChips(m, pub) + '</div></button>';
    }
    if (t.key === 'principal') {
      return '<button type="button" class="rcard rcard--lead" data-idx="' + i + '" aria-haspopup="dialog" aria-label="' + label + '"><div class="rcard__top">' + photo +
        '<div><span class="rcard__en">' + esc(t.en) + '</span><p class="rcard__name">' + name + '</p><p class="rcard__aff">' + aff + '</p></div></div>' +
        (m.area ? '<div class="rcard__area"><i data-icon="' + (AREA_ICON[m.area] || 'research') + '"></i>' + esc(m.area) + '</div>' : '') + credChips(m, pub) + '</button>';
    }
    return '<button type="button" class="rcard rcard--fellow" data-idx="' + i + '" aria-haspopup="dialog" aria-label="' + label + '">' + photo +
      '<div class="rcard__txt"><p class="rcard__name">' + name + '</p><p class="rcard__aff">' + (pub ? aff : '프로필') + '</p></div></button>';
  }
  R['researchers'] = function (el) {
    return NP.loadJSON('data/researchers.json').then(function (d) {
      var tiers = {}; d.tiers.forEach(function (t) { tiers[t.key] = t; });
      function of(key) { return d.members.map(function (m, i) { return { m: m, i: i }; }).filter(function (x) { return x.m.tier === key; }); }
      var dir = of('director'), lead = of('principal'), fel = of('fellow');
      var tf = tiers.fellow || { en: 'RESEARCH FELLOWS', label: '연구위원' };
      el.innerHTML = '<div class="org-rnd">' +
        '<div class="org-rnd__level org-rnd__level--director">' + dir.map(function (x) { return rcard(x.m, tiers.director, x.i); }).join('') + '</div>' +
        (lead.length ? '<h3 class="sr-only">책임연구원 ' + lead.length + '명</h3><div class="org-rnd__level org-rnd__level--lead" style="--l:' + (lead.length > 1 ? (50 / lead.length) : 50) + '%">' + lead.map(function (x) { return rcard(x.m, tiers.principal, x.i); }).join('') + '</div>' : '') +
        (fel.length ? '<div class="org-rnd__fellow-head"><p class="en">RESEARCH FELLOWS</p><h3>' + esc(tf.label) + ' <span class="tier__count">' + fel.length + '</span></h3></div>' +
          '<div class="org-rnd__level org-rnd__level--fellow" style="--l:' + (fel.length > 1 ? (50 / fel.length) : 50) + '%">' + fel.map(function (x) { return rcard(x.m, tiers.fellow, x.i); }).join('') + '</div>' : '') +
        '</div>' + (d.status === 'proposal' ? '<p class="org-note">연구진 구성 및 인원은 제안 단계이며 추후 확정됩니다</p>' : '');
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-idx]'); if (!b) return;
        var m = d.members[+b.getAttribute('data-idx')], t = tiers[m.tier], pub = isPublic(m);
        var rows = PROFILE_FIELDS.map(function (f) {
          var v = m[f[0]]; if (Array.isArray(v)) v = v.join(', ');
          if (f[0] === 'fieldCareer' && pub && m.fieldYears) v = (v ? v + ' ' : '') + '(현장 경력 ' + m.fieldYears + '년 이상)';
          return '<dt>' + f[1] + '</dt><dd>' + (pub && v ? esc(v) : '<span class="dim">준비 중</span>') + '</dd>';
        }).join('');
        ensureModal().open('<p class="profile__role">' + esc(t.en) + '</p><h2 class="h3 mt-1" id="npModalTitle">' + (pub ? esc(m.name) : esc(t.label) + ' (프로필 준비 중)') + '</h2>' +
          (m.area ? '<p class="mt-1"><span class="tag">담당 연구 영역 · ' + esc(m.area) + '</span></p>' : '') + credChips(m, pub).replace('cred-chips', 'cred-chips" style="justify-content:flex-start') +
          '<p class="small dim mt-2">학문적 경력과 현장 경력을 함께 소개합니다. 개인의 기존 연구 실적은 넥스트플레이어스 연구소의 자체 실적과 구분됩니다.</p>' +
          '<dl class="dl">' + rows + '</dl>', b);
        NP.hydrateIcons(document.getElementById('npModal'));
      });
    });
  };

  /* 전문가 네트워크 그룹 */
  R['expert-groups'] = function (el) {
    return NP.loadJSON('data/experts.json').then(function (d) {
      var key = el.getAttribute('data-group');
      var g = d.groups.filter(function (x) { return x.key === key; })[0];
      if (!g) return;
      el.innerHTML = '<div class="grid grid-4">' + g.members.map(function (m, i) {
        var pub = isPublic(m);
        return '<button type="button" class="profile" data-mi="' + i + '" aria-haspopup="dialog"><div class="profile__photo">' + (pub && m.photo ? '<img src="' + url(m.photo) + '" alt="' + esc(m.name) + '" loading="lazy">' : PERSON_SVG) + '</div>' +
          '<p class="profile__role">' + esc(g.en) + '</p><p class="profile__name' + (pub ? '' : ' is-empty') + '">' + (pub ? esc(m.name) : '프로필 준비 중') + '</p>' +
          '<p class="profile__aff">' + (pub ? esc([m.affiliation, m.position].filter(Boolean).join(' · ')) : '공개 동의 확인 후 게재') + '</p>' +
          (pub && m.fields && m.fields.length ? '<div class="profile__tags">' + m.fields.slice(0, 2).map(function (f) { return '<span class="tag">' + esc(f) + '</span>'; }).join('') + '</div>' : '') +
          '<span class="profile__more">상세 경력 보기</span></button>';
      }).join('') + '</div>';
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-mi]'); if (!b) return;
        var m = g.members[+b.getAttribute('data-mi')] || {}, pub = isPublic(m);
        var rows = [['affiliation', '소속'], ['position', '직책'], ['fields', '전문 분야'], ['career', '주요 경력'], ['certificates', '자격·학위']].map(function (f) {
          var v = m[f[0]]; if (Array.isArray(v)) v = v.join(', ');
          return '<dt>' + f[1] + '</dt><dd>' + (pub && v ? esc(v) : '<span class="dim">준비 중</span>') + '</dd>';
        }).join('');
        ensureModal().open('<p class="profile__role">' + esc(g.en) + '</p><h2 class="h3 mt-1" id="npModalTitle">' + (pub ? esc(m.name) : esc(g.label) + ' (프로필 준비 중)') + '</h2>' +
          '<p class="small dim mt-2">' + esc(g.desc || '') + ' · 공개 동의를 받은 정보만 게재합니다.</p><dl class="dl">' + rows + '</dl>', b);
      });
    });
  };

  /* 협력기관 */
  R['partners'] = function (el) {
    return NP.loadJSON('data/partners.json').then(function (d) {
      var type = el.getAttribute('data-type');
      var items = visible(d.items).filter(function (x) { return !type || x.type === type; });
      el.innerHTML = items.length ? '<div class="grid grid-4">' + items.map(function (p) {
        return '<div class="card center">' + (p.logo ? '<img src="' + url(p.logo) + '" alt="' + esc(p.name) + ' 로고" loading="lazy" style="max-height:56px;margin:0 auto">' : '') +
          '<p class="h4 mt-2">' + esc(p.name) + '</p>' + (p.desc ? '<p class="small muted">' + esc(p.desc) + '</p>' : '') + '</div>';
      }).join('') + '</div>' :
        '<div class="empty"><strong>협약 체결 후 게재합니다.</strong>현재 확정된 ' + (type === 'company' ? '협력기업' : '협력기관') + '이 없습니다. 미확정 기관은 게재하지 않습니다.</div>';
    });
  };

  /* 교육 프로그램 */
  R['programs'] = function (el) {
    return NP.loadJSON('data/programs.json').then(function (d) {
      el.innerHTML = visible(d.items).map(function (p) {
        return '<article class="card"><p class="card__num">' + esc(p.track) + '</p><h3 class="card__title">' + esc(p.title) + '</h3>' +
          '<p class="card__text">' + esc(p.desc) + '</p><dl class="dl" style="grid-template-columns:80px 1fr;margin-top:14px">' +
          '<dt>일정</dt><dd>' + (p.schedule ? esc(p.schedule) : '<span class="dim">확정 후 안내</span>') + '</dd>' +
          '<dt>장소</dt><dd>' + (p.place ? esc(p.place) : '<span class="dim">확정 후 안내</span>') + '</dd></dl>' +
          '<div class="card__foot">' + NP.badge(p.status) + (p.status === 'open' ? '<a class="link-arrow" href="' + url('apply/education.html?program=' + p.id) + '">신청</a>' : '') + '</div></article>';
      }).join('');
    });
  };

  /* 임원 / 연혁 */
  R['officers'] = function (el) {
    return NP.loadJSON('data/organization.json').then(function (d) {
      el.innerHTML = d.officers.map(function (o) {
        return '<div class="profile"><div class="profile__photo">' + (o.photo ? '<img src="' + url(o.photo) + '" alt="' + esc(o.name) + '">' : PERSON_SVG) + '</div>' +
          '<p class="profile__role">' + esc(o.role) + '</p><p class="profile__name">' + esc(o.name) + '</p></div>';
      }).join('');
    });
  };
  R['history'] = function (el) {
    return NP.loadJSON('data/organization.json').then(function (d) {
      el.innerHTML = '<ol class="timeline">' + d.history.map(function (h) {
        return '<li' + (h.plan ? ' class="is-plan"' : '') + '><p class="timeline__date">' + esc(h.date) + (h.plan ? ' <span class="badge badge--plan">진행 예정·확인 필요</span>' : '') + '</p><p class="timeline__title">' + esc(h.title) + '</p></li>';
      }).join('') + '</ol>';
    });
  };

  function run() {
    document.querySelectorAll('[data-render]').forEach(function (el) {
      var fn = R[el.getAttribute('data-render')];
      if (!fn) return;
      Promise.resolve().then(function () { return fn(el); }).then(function () { NP.hydrateIcons(el); })
        .catch(function (err) { fail(el, location.protocol === 'file:' ? '로컬 파일로 열면 데이터를 읽을 수 없습니다. tools/serve.js 로 실행해 주세요.' : String(err.message)); });
    });
  }
  window.NPContent = { renderers: R, run: run };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
