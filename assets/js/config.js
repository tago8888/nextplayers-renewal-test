/* ==========================================================================
   NEXT PLAYERS — 환경 설정 (config.js)
   ※ 비밀번호·인증키·토큰 등 비밀정보는 절대 이 파일에 넣지 않습니다.
      (이 파일은 공개 저장소에 그대로 노출됩니다)
   ========================================================================== */
window.NP_CONFIG = {
  /* 'test' = 테스트 환경 (검색 차단, 테스트 배너·테스트 콘텐츠 표시)
     'production' = 운영 환경 (사용자 최종 승인 후 전환) */
  ENV: 'test',

  /* Google Apps Script 주소 — 환경별로 완전히 분리합니다.
     intake : 공개 접수용 배포(실행=나, 액세스=모든 사용자) URL
     admin  : 관리자용 배포(실행=웹 앱에 액세스하는 사용자, 액세스=Google 계정) URL
     - test       : '[TEST] 넥스트플레이어스 신청관리' 스프레드시트에 연결된 테스트 전용 스크립트
     - production : 운영 스프레드시트에 연결된 신규 스크립트 (운영 배포 승인 후 입력)
     - 비워 두면: 내 PC·내부망 테스트 서버에서는 로컬 모의 서버를, 그 외에는 '접수 서버 미연결' 오류를 표시(가짜 완료 금지)
     - 기존 운영 Apps Script(AKfycbyl…) 주소는 어느 칸에도 넣지 마십시오.
     ※ 서버도 ENV를 확인하므로 테스트 사이트가 운영 DB에 기록하는 일은 이중으로 차단됩니다. */
  ENDPOINTS: {
    test:       { intake: 'https://script.google.com/macros/s/AKfycbztPucLkkQZpva-sepED7AjTeut5RbgZhUW6jEZJWoXy0gZx269yxhiby9ZvFDwcW3J/exec', admin: 'https://script.google.com/macros/s/AKfycbwvxwk0aR064OjhgqSxMQOBXCZ2QzuSnIsZvj4yiodqJ7WJ6olHnmllkykB_j3aclOE/exec' },
    production: { intake: '', admin: '' }
  },

  /* 관리자 화면에서 '홈페이지에 게시'한 콘텐츠(공지·연구·연구진·교육 일정)를 접수 서버에서 읽을지 여부.
     false 이면 저장소의 data/*.json 만 사용합니다. 서버 응답이 없을 때도 자동으로 data/*.json 을 사용합니다. */
  LIVE_CONTENT: true,

  /* 테스트 콘텐츠(샘플 연구자료 등) 표시 여부 — 운영 전환 시 false */
  SHOW_SAMPLE_CONTENT: true,

  /* 운영 도메인 (canonical·OG 기준) */
  SITE_URL: 'https://www.xn--b60bq4k1zjba330b16c0z3aiie.com',

  /* 법인 공개 정보 — 확인된 정보만 입력합니다. 빈 값은 화면에 '확정 후 게재'로 표시됩니다. */
  ORG: {
    nameKo: '사단법인 넥스트플레이어스',
    nameEn: 'NEXT PLAYERS',
    type: '비영리 사단법인',
    chair: '이창섭',              /* 기존 홈페이지 게재 정보 */
    address: '대전광역시 유성구 대학로 28, 홍인오피스텔 1517호', /* 기존 홈페이지 게재 정보 */
    email: 'next0345@naver.com',  /* 기존 홈페이지 게재 정보 */
    phone: '',                    /* 미확정 — 확정 후 입력 */
    bizNo: '',                    /* 고유번호 — 법인 등록 후 입력 */
    authority: '대전광역시',       /* 주무관청 — 기존 홈페이지 게재 정보 */
    privacyOfficer: ''            /* 개인정보 보호책임자 — 지정 후 입력 */
  }
};

/* 현재 환경의 주소를 선택 (다른 환경의 주소는 사용하지 않음) */
(function (C) {
  var e = (C.ENDPOINTS && C.ENDPOINTS[C.ENV === 'production' ? 'production' : 'test']) || {};
  C.APPS_SCRIPT_URL = e.intake || '';
  C.ADMIN_APP_URL = e.admin || '';
})(window.NP_CONFIG);
