/* ==========================================================================
   NEXT PLAYERS — 공통 레이아웃/기능 (site.js)
   - 헤더(메가메뉴)·모바일 메뉴·푸터를 한 곳에서 생성 → 메뉴 수정은 MENU만 고치면 됩니다.
   - 각 페이지 <html data-root="../"> 로 상대경로 기준을 지정합니다.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document;
  var ROOT = doc.documentElement.getAttribute('data-root') || '';
  var CFG = window.NP_CONFIG || {};
  doc.documentElement.classList.remove('no-js');

  /* ---------- 메뉴 구조 (07. 홈페이지 전체 메뉴 구조) ---------- */
  var MENU = [
    { en: 'ABOUT', ko: '법인 소개', href: 'about/', items: [
      ['설립 철학', 'about/#philosophy'], ['인사말', 'about/#greeting'], ['법인 소개', 'about/#overview'],
      ['조직도', 'about/#organization'], ['임원 소개', 'about/#officers'], ['연혁', 'about/#history'] ] },
    { en: 'CAREER', ko: '진로 지원', href: 'career/', items: [
      ['지원 대상', 'career/#target'], ['생애주기별 지원', 'career/#lifecycle'], ['진로상담', 'career/#counseling'],
      ['종목별 진로전환 모델', 'career/#models'], ['사회 정착 지원', 'career/#settlement'] ] },
    { en: 'ACADEMY', ko: '교육', href: 'academy/', items: [
      ['공통교육', 'academy/#common'], ['종목별 전문교육', 'academy/#specialized'], ['자격 취득 지원', 'academy/#certification'],
      ['교육 프로그램', 'academy/#programs'], ['교육 신청', 'apply/education.html'] ] },
    { en: 'CONNECT', ko: '취업·창업', href: 'connect/', items: [
      ['기업 협력', 'connect/#partnership'], ['현장실습', 'connect/#practice'], ['인턴십', 'connect/#internship'],
      ['채용정보', 'connect/#jobs'], ['창업 지원', 'connect/#startup'] ] },
    { en: 'R&D', ko: '연구소', href: 'research/', items: [
      ['연구소 소개', 'research/'], ['연구진 소개', 'research/team.html'], ['연구 분야', 'research/#fields'],
      ['연구 실적', 'research/archive.html'], ['학술자료실', 'research/archive.html?group=library'], ['연구 협력 문의', 'apply/research.html'] ] },
    { en: 'NETWORK', ko: '전문가·협력', href: 'network/', items: [
      ['현장 전문가', 'network/#experts'], ['전문강사진', 'network/#instructors'], ['멘토', 'network/#mentors'],
      ['협력기업', 'network/#companies'], ['협력기관', 'network/#institutions'] ] },
    { en: 'IMPACT', ko: '사회적 가치', href: 'impact/', items: [
      ['체육인 지원', 'impact/#support'], ['체육인지원기금 안내', 'impact/#fund'], ['사회공헌', 'impact/#contribution'],
      ['사업성과', 'impact/#outcomes'], ['정보공개', 'impact/#disclosure'] ] },
    { en: 'NEWS', ko: '소식', href: 'news/', items: [
      ['공지사항', 'news/?cat=notice'], ['활동 소식', 'news/?cat=activity'], ['언론보도', 'news/?cat=press'] ] },
    { en: 'JOIN US', ko: '함께하기', href: 'apply/', items: [
      ['선수 지원 신청', 'apply/athlete.html'], ['교육 신청', 'apply/education.html'], ['진로상담 신청', 'apply/counseling.html'],
      ['회원 가입 안내', 'apply/member.html'], ['기업·기관 협력', 'apply/partner.html'], ['연구 협력 문의', 'apply/research.html'] ] }
  ];

  /* ---------- 아이콘 (의미 있는 곳에만 사용) ---------- */
  var ICONS = {
    runner: '<path d="M13.5 5.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="m7 21 3-6 3 2v5"/><path d="m5 12 3-4 4 1 3 3 3 1"/><path d="m10 15-2-3"/><path d="M2 9h3M1 13h3"/>',
    book: '<path d="M2 5c3-1 6-1 10 1 4-2 7-2 10-1v14c-3-1-6-1-10 1-4-2-7-2-10-1Z"/><path d="M12 6v14"/>',
    whistle: '<circle cx="9" cy="14" r="5"/><path d="M13 10.5 21 7v4l-6.5 2"/><path d="M9 4V2M5 6 4 4.5M13 6l1-1.5"/>',
    idcard: '<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="12" r="2.2"/><path d="M5.5 17c.6-1.6 2-2.4 3.5-2.4s2.9.8 3.5 2.4M14.5 10h4M14.5 13h3M9 5V3h6v2"/><path d="m15 16 1.5 1.5L19 15"/>',
    briefcase: '<rect x="2.5" y="7" width="19" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2.5 12.5h19M10.5 12.5v2h3v-2"/>',
    ai: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><path d="M9.5 14.5 11 9.5h.5l1.5 5M10 13h2.5M15 9.5v5"/>',
    chart: '<path d="M3 21h18"/><path d="M6 17v-4M10 17v-7M14 17v-5M18 17V7"/><path d="m5 9 5-4 4 3 6-5"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.5-3.5 3-5.5 6-5.5s5.5 2 6 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.6c2.6.1 4.5 1.9 5 4.9"/>',
    board: '<rect x="3" y="3" width="18" height="12" rx="1.5"/><path d="M8 21l4-6 4 6M7 8h6M7 11h9"/>',
    cert: '<rect x="3" y="3" width="15" height="18" rx="2"/><path d="M7 8h7M7 11h7M7 14h4"/><circle cx="17.5" cy="16.5" r="3"/><path d="m16 19-1 3 2.5-1 2.5 1-1-3"/>',
    care: '<path d="M12 11.5 9.6 9.2a2.1 2.1 0 0 1 3-3l.4.4.4-.4a2.1 2.1 0 0 1 3 3Z"/><path d="M2 15l4-1 6 3 5-2c1-.4 2 .2 2 1.2 0 .5-.3 1-.8 1.2L12 21l-7-2H2"/>',
    grad: '<path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
    handshake: '<path d="m11 17 2 2a1.5 1.5 0 0 0 2-2"/><path d="m14 14 2.5 2.5a1.5 1.5 0 0 0 2-2l-3.5-3.5"/><path d="m21 3-4 1-5-1-4 4 3 3 3-2 5 5 2-2V3Z"/><path d="M3 3l4 1M3 3v10l2 2M9 15l2 2"/>',
    research: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 6 6"/><path d="M7.5 12.5v-2M10.5 12.5v-4M13.5 12.5v-3"/>',
    building: '<path d="M3 21h18M5 21V5l8-3v19M13 8h6v13"/><path d="M8 7h2M8 11h2M8 15h2M16 12h1M16 16h1"/>',
    seed: '<path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 5-3 7-8 7Z"/><path d="M12 15c0-3-2.5-5.5-7-5.5 0 4 2.5 5.5 7 5.5Z"/>',
    shield: '<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.5 4-7 8-7s7.2 2.5 8 7"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    mail: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    home: '<path d="M3 11 12 3l9 8"/><path d="M5 9.5V21h14V9.5M10 21v-6h4v6"/>',
    cube: '<path d="m12 2 9 5v10l-9 5-9-5V7Z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
    cycle: '<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 2.5v4.2h-4.2M6 21.5v-4.2h4.2"/>',
    policy: '<path d="M3 21h18M4 10h16M12 3 3 8h18Z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function url(p) { return ROOT + p; }

  /* 현재 페이지 섹션 판별 (상단 메뉴 활성화) */
  function currentSection() {
    var path = location.pathname.replace(/\\/g, '/');
    for (var i = 0; i < MENU.length; i++) {
      var seg = '/' + MENU[i].href.replace(/\/$/, '') + '/';
      if (path.indexOf(seg) > -1) return i;
    }
    return -1;
  }

  /* ---------- 헤더 ---------- */
  function renderHeader() {
    var host = doc.getElementById('site-header');
    if (!host) return;
    var cur = currentSection();
    var gnb = MENU.slice(0, 8).map(function (m, i) {
      return '<li class="gnb__item" data-idx="' + i + '"><a class="gnb__link" href="' + url(m.href) + '"' +
        (cur === i ? ' aria-current="page"' : '') + '>' + esc(m.ko) + '</a></li>';
    }).join('');
    var mega = MENU.map(function (m, i) {
      return '<div class="mega__col" data-idx="' + i + '"><span class="mega__en">' + esc(m.en) + '</span>' +
        '<a class="mega__title" href="' + url(m.href) + '">' + esc(m.ko) + '</a><ul>' +
        m.items.map(function (it) { return '<li><a href="' + url(it[1]) + '">' + esc(it[0]) + '</a></li>'; }).join('') +
        '</ul></div>';
    }).join('');
    var drawer = MENU.map(function (m, i) {
      return '<div class="m-drawer__group"><button class="m-drawer__btn" type="button" aria-expanded="false" aria-controls="mdl-' + i + '">' +
        '<span>' + esc(m.ko) + '<small>' + esc(m.en) + '</small></span></button>' +
        '<ul class="m-drawer__list" id="mdl-' + i + '"><li><a href="' + url(m.href) + '">' + esc(m.ko) + ' 전체 보기</a></li>' +
        m.items.map(function (it) { return '<li><a href="' + url(it[1]) + '">' + esc(it[0]) + '</a></li>'; }).join('') +
        '</ul></div>';
    }).join('');

    host.outerHTML =
      '<a class="skip-link" href="#main">본문 바로가기</a>' +
      '<header class="site-header" id="siteHeader">' +
      '<div class="container site-header__inner">' +
      '<a class="site-logo" href="' + url('index.html') + '" aria-label="넥스트플레이어스 홈">' +
      '<img src="' + url('assets/images/logo-nextplayers.png') + '" alt="NEXT PLAYERS 넥스트플레이어스" width="431" height="147"></a>' +
      '<nav class="gnb" aria-label="주 메뉴"><ul class="gnb__list">' + gnb + '</ul></nav>' +
      '<div class="header-cta">' +
      '<a class="btn btn-outline btn-sm" href="' + url('apply/athlete.html') + '">선수 지원 신청</a>' +
      '<a class="btn btn-primary btn-sm" href="' + url('apply/') + '">JOIN US</a>' +
      '<button class="menu-toggle" type="button" aria-label="전체 메뉴 열기" aria-expanded="false" aria-controls="mDrawer"><span></span><span></span><span></span></button>' +
      '</div></div>' +
      '<div class="mega" id="megaMenu"><div class="container mega__grid">' + mega + '</div></div>' +
      '</header>' +
      '<div class="m-drawer" id="mDrawer" aria-label="모바일 메뉴">' + drawer +
      '<div class="m-drawer__cta"><a class="btn btn-primary btn-block" href="' + url('apply/athlete.html') + '">선수 지원 신청</a>' +
      '<a class="btn btn-outline btn-block" href="' + url('apply/partner.html') + '">기업·기관 협력 문의</a></div></div>';

    bindHeader();
  }

  function bindHeader() {
    var header = doc.getElementById('siteHeader');
    var mega = doc.getElementById('megaMenu');
    var closeTimer;
    function setHover(idx) {
      doc.querySelectorAll('.gnb__item,.mega__col').forEach(function (el) {
        el.classList.toggle('is-hover', el.getAttribute('data-idx') === String(idx));
      });
    }
    function open(idx) { clearTimeout(closeTimer); header.classList.add('is-open'); setHover(idx); }
    function close() { closeTimer = setTimeout(function () { header.classList.remove('is-open'); setHover(-1); }, 120); }
    doc.querySelectorAll('.gnb__item').forEach(function (li) {
      li.addEventListener('mouseenter', function () { open(li.getAttribute('data-idx')); });
      li.addEventListener('mouseleave', close);
      li.querySelector('a').addEventListener('focus', function () { open(li.getAttribute('data-idx')); });
    });
    mega.addEventListener('mouseenter', function () { clearTimeout(closeTimer); });
    mega.addEventListener('mouseleave', close);
    mega.querySelectorAll('.mega__col').forEach(function (c) {
      c.addEventListener('mouseenter', function () { setHover(c.getAttribute('data-idx')); });
    });
    header.addEventListener('focusout', function (e) {
      if (!header.contains(e.relatedTarget)) { header.classList.remove('is-open'); setHover(-1); }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { header.classList.remove('is-open'); toggleDrawer(false); }
    });

    var toggle = header.querySelector('.menu-toggle');
    var drawer = doc.getElementById('mDrawer');
    function toggleDrawer(force) {
      var isOpen = typeof force === 'boolean' ? force : !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? '전체 메뉴 닫기' : '전체 메뉴 열기');
      doc.body.classList.toggle('menu-open', isOpen);
      header.classList.toggle('is-scrolled', isOpen || window.scrollY > 10);
    }
    toggle.addEventListener('click', function () { toggleDrawer(); });
    drawer.querySelectorAll('.m-drawer__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var list = doc.getElementById(b.getAttribute('aria-controls'));
        var ex = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', String(!ex));
        list.classList.toggle('is-open', !ex);
      });
    });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) toggleDrawer(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1180) toggleDrawer(false); });

    function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 10 || drawer.classList.contains('is-open')); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 푸터 ---------- */
  function renderFooter() {
    var host = doc.getElementById('site-footer');
    if (!host) return;
    var O = CFG.ORG || {};
    var cols = [MENU[0], MENU[1], MENU[2], MENU[4], MENU[8]].map(function (m) {
      return '<div><h3>' + esc(m.en) + '</h3><ul>' +
        m.items.slice(0, 5).map(function (it) { return '<li><a href="' + url(it[1]) + '">' + esc(it[0]) + '</a></li>'; }).join('') +
        '</ul></div>';
    }).join('');
    function row(label, val) {
      return '<div><dt>' + label + '</dt><dd>' + (val ? esc(val) : '<span class="dim">확정 후 게재</span>') + '</dd></div>';
    }
    host.outerHTML =
      '<footer class="site-footer"><div class="container">' +
      '<div class="footer-top"><div class="footer-brand">' +
      '<img src="' + url('assets/images/logo-nextplayers.png') + '" alt="NEXT PLAYERS" width="431" height="147" loading="lazy">' +
      '<p class="footer-slogan">경기는 끝나도, 도전은 끝나지 않는다.</p>' +
      '<p>' + esc(O.nameKo || '사단법인 넥스트플레이어스') + '는 체육인의 생애주기별 진로와 사회 정착을 돕는 ' + esc(O.type || '비영리 사단법인') + '입니다.</p>' +
      '</div><nav class="footer-nav" aria-label="푸터 메뉴">' + cols + '</nav></div>' +
      '<div class="footer-info"><dl>' +
      row('법인명', O.nameKo) + row('대표자', O.chair) + row('주소', O.address) +
      row('이메일', O.email) + row('전화', O.phone) + row('고유번호', O.bizNo) +
      '</dl><div class="footer-legal">' +
      '<a class="strong" href="' + url('privacy.html') + '">개인정보처리방침</a>' +
      '<a href="' + url('impact/#disclosure') + '">정보공개</a>' +
      '<a href="' + url('apply/partner.html') + '">제휴·협력 문의</a>' +
      '<a href="' + url('admin/') + '" rel="nofollow">관리자</a>' +
      '<span>© ' + new Date().getFullYear() + ' NEXT PLAYERS</span></div></div>' +
      '</div></footer>';
  }

  /* ---------- 테스트 환경 표시 ---------- */
  function renderEnvBanner() {
    if (CFG.ENV === 'production') return;
    var b = doc.createElement('div');
    b.className = 'env-banner';
    b.setAttribute('role', 'note');
    b.innerHTML = '테스트 환경입니다 · 검색엔진 비노출 · 실제 운영 홈페이지가 아닙니다';
    doc.body.appendChild(b);
    doc.body.style.paddingBottom = '34px';
  }

  /* ---------- 서브내비 활성화 (스크롤 위치) ---------- */
  function bindSubnav() {
    var links = doc.querySelectorAll('.subnav__list a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          map[en.target.id].classList.add('is-active');
          var list = map[en.target.id].parentNode.parentNode;
          var a = map[en.target.id];
          if (list.scrollWidth > list.clientWidth) list.scrollLeft = a.offsetLeft - 20;
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { var s = doc.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- 등장 효과 (가볍게, 모션 최소화 설정 존중) ---------- */
  function bindReveal() {
    var els = doc.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (e) { e.classList.add('is-in'); }); return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- 아이콘 자리표시자 치환: <i data-icon="runner"></i> ---------- */
  function hydrateIcons(scope) {
    (scope || doc).querySelectorAll('[data-icon]').forEach(function (el) {
      el.outerHTML = icon(el.getAttribute('data-icon'), el.className);
    });
  }

  /* ---------- 공개 콘텐츠 JSON 로더 ---------- */
  /* 관리자 화면에서 '홈페이지에 게시'한 콘텐츠가 있으면 접수 서버(공개 콘텐츠 전용 응답)에서 읽고,
     없거나 응답이 늦으면(4초) 저장소의 data/*.json 을 그대로 사용합니다. 개인정보는 이 경로로 오지 않습니다. */
  var LIVE_CONTENT = { 'data/news.json': 'news', 'data/research.json': 'research', 'data/researchers.json': 'researchers', 'data/programs.json': 'programs', 'data/experts.json': 'experts' };
  var cache = {};
  function loadStatic(path) {
    return fetch(url(path), { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  function loadLive(file) {
    var base = CFG.APPS_SCRIPT_URL || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '/__mock/apps-script' : '');
    if (!base || CFG.LIVE_CONTENT === false || !window.fetch) return Promise.reject(new Error('off'));
    return Promise.race([
      fetch(base + (base.indexOf('?') > -1 ? '&' : '?') + 'action=content&file=' + file).then(function (r) { return r.json(); })
        .then(function (j) { if (!j || !j.ok || !j.data) throw new Error('none'); return j.data; }),
      new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 4000); })
    ]);
  }
  function loadJSON(path) {
    if (!cache[path]) {
      cache[path] = LIVE_CONTENT[path] ? loadLive(LIVE_CONTENT[path]).catch(function () { return loadStatic(path); }) : loadStatic(path);
    }
    return cache[path];
  }

  /* 상태 배지 */
  var STATUS = {
    live: ['badge--live', '운영 중'], open: ['badge--open', '접수 중'],
    plan: ['badge--plan', '추진 예정'], prep: ['badge--plan', '준비 중'],
    proposal: ['badge--proposal', '제안 단계'], sample: ['badge--sample', '테스트 콘텐츠']
  };
  function badge(key, text) {
    var s = STATUS[key] || STATUS.plan;
    return '<span class="badge ' + s[0] + '">' + esc(text || s[1]) + '</span>';
  }

  function qs(name) {
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
  }

  window.NP = { ROOT: ROOT, MENU: MENU, icon: icon, esc: esc, url: url, loadJSON: loadJSON, badge: badge, qs: qs, hydrateIcons: hydrateIcons, config: CFG };

  /* 모바일 표 → 행 카드: 머리글을 각 칸의 라벨로 복사 (표시는 CSS가 모바일에서만 전환) */
  function labelTables() {
    doc.querySelectorAll('.table-wrap table.table').forEach(function (t) {
      var heads = Array.prototype.map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
      if (!heads.length) return;
      t.classList.add('is-stack');
      t.querySelectorAll('tbody tr').forEach(function (tr) {
        Array.prototype.forEach.call(tr.children, function (c, i) { if (heads[i] && !c.hasAttribute('data-label')) c.setAttribute('data-label', heads[i]); });
      });
    });
  }

  function init() {
    labelTables();
    renderHeader();
    renderFooter();
    renderEnvBanner();
    hydrateIcons();
    bindSubnav();
    bindReveal();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
