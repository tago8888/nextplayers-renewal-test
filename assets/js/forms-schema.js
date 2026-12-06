/* ==========================================================================
   NEXT PLAYERS — 신청 폼 정의 (forms-schema.js)
   ★ 웹사이트(입력 화면·브라우저 검증)와 Apps Script(서버 검증·시트 저장)가
     이 파일 하나를 함께 사용합니다. 수정 후 `node tools/sync-apps-script.js`로
     apps-script/FormsSchema.gs 를 갱신하십시오.
   ※ 주민등록번호·상세주소 등 불필요한 민감정보는 수집하지 않습니다.
   ========================================================================== */
var NP_FORMS = (function () {
  var REGIONS = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주', '해외'];
  var AGE = ['만 14세 미만', '만 14~18세', '19~29세', '30대', '40대', '50대 이상'];
  var ATHLETE_STATUS = ['학생선수', '현역 선수', '은퇴 준비', '운동 중단', '은퇴 체육인'];
  var SPORTS = ['수영', '축구', '태권도', '유도', '복싱', '레슬링', '농구', '배구', '야구', '핸드볼', '육상', '체조', '배드민턴', '탁구', '씨름', '사이클', '빙상', '스키'];
  var MINOR_UNDER14 = { field: 'ageGroup', in: ['만 14세 미만'] };
  var CONSENT_VERSION = 'v0.9-draft-2026-12-03';

  function privacy(purpose, items) {
    return { key: 'privacyAgree', label: '개인정보 수집·이용 동의', type: 'agree', required: true,
      consent: { purpose: purpose, items: items, retention: '신청일로부터 3년 또는 동의 철회 시까지 (보유기간은 법인 개인정보 처리방침 확정 시 최종 결정)' } };
  }
  var guardian = [
    { key: 'guardianName', label: '법정대리인(보호자) 성명', type: 'text', max: 40, requiredIf: MINOR_UNDER14, showIf: MINOR_UNDER14 },
    { key: 'guardianPhone', label: '법정대리인 연락처', type: 'tel', requiredIf: MINOR_UNDER14, showIf: MINOR_UNDER14 },
    { key: 'guardianAgree', label: '만 14세 미만 아동의 개인정보 수집·이용에 대하여 법정대리인이 동의합니다.', col: '법정대리인 동의', type: 'agree', requiredIf: MINOR_UNDER14, showIf: MINOR_UNDER14 }
  ];

  return {
    CONSENT_VERSION: CONSENT_VERSION,
    STATUS_LIST: ['신규 접수', '확인 완료', '상담 진행', '처리 완료'],
    forms: {
      athlete: {
        title: '선수 지원 신청', sheet: '선수지원신청', prefix: 'ATH',
        desc: '진로·교육·취업·사회 정착 지원이 필요한 학생선수, 현역 선수, 은퇴 준비·운동 중단 선수, 은퇴 체육인',
        fields: [
          { key: 'name', label: '성명', type: 'text', required: true, max: 40, autocomplete: 'name' },
          { key: 'phone', label: '연락처', type: 'tel', required: true, placeholder: '010-0000-0000', autocomplete: 'tel' },
          { key: 'email', label: '이메일', type: 'email', placeholder: 'example@email.com', autocomplete: 'email' },
          { key: 'ageGroup', label: '연령대', type: 'select', required: true, options: AGE },
          { key: 'region', label: '거주 지역(시·도)', type: 'select', required: true, options: REGIONS, help: '상세 주소는 수집하지 않습니다.' },
          { key: 'sport', label: '운동 종목', type: 'text', required: true, max: 40, list: SPORTS, placeholder: '예: 수영' },
          { key: 'status', label: '현재 상태', type: 'radio', required: true, options: ATHLETE_STATUS, full: true },
          { key: 'careerYears', label: '선수 경력', type: 'select', required: true, options: ['3년 미만', '3~5년', '5~10년', '10년 이상'] },
          { key: 'careerDetail', label: '주요 경력 (소속·대회 등)', type: 'text', max: 300, placeholder: '예: 실업팀 ○년, 전국체전 출전' },
          { key: 'interests', label: '관심 지원 분야', type: 'checkbox', required: true, full: true,
            options: ['진로상담', '공통교육(AI·마케팅·서비스 등)', '종목별 전문교육', '자격 취득', '현장실습·인턴십', '취업 연계', '창업 지원', '심리·사회 적응'] },
          { key: 'hopeCareer', label: '희망 진로', type: 'text', max: 200, full: true, placeholder: '예: 유소년 코치, 체육시설 운영, 기업 취업 등' },
          { key: 'message', label: '상담 희망 내용', type: 'textarea', max: 2000, full: true, placeholder: '현재 상황과 도움이 필요한 내용을 자유롭게 적어 주세요.' }
        ].concat(guardian).concat([
          privacy('선수 지원 신청 접수, 상담 및 지원 프로그램 안내', '성명, 연락처, 이메일, 연령대, 거주 지역(시·도), 운동 종목, 선수 경력, 현재 상태, 관심 분야, 희망 진로, 상담 내용 (만 14세 미만: 법정대리인 성명·연락처)')
        ])
      },
      education: {
        title: '교육 신청', sheet: '교육신청', prefix: 'EDU',
        desc: '공통교육·종목별 전문교육·자격 과정 참여를 희망하는 체육인',
        fields: [
          { key: 'name', label: '성명', type: 'text', required: true, max: 40, autocomplete: 'name' },
          { key: 'phone', label: '연락처', type: 'tel', required: true, placeholder: '010-0000-0000', autocomplete: 'tel' },
          { key: 'email', label: '이메일', type: 'email', required: true, autocomplete: 'email' },
          { key: 'ageGroup', label: '연령대', type: 'select', required: true, options: AGE },
          { key: 'status', label: '현재 상태', type: 'select', required: true, options: ATHLETE_STATUS.concat(['체육 분야 종사자', '기타']) },
          { key: 'sport', label: '운동 종목', type: 'text', max: 40, list: SPORTS },
          { key: 'program', label: '희망 교육', type: 'select', required: true, full: true,
            options: ['AI 활용 기초', '마케팅·브랜딩 기초', '서비스·커뮤니케이션', '종목별 지도법·강습법', '자격 과정 안내·준비 지원', '현장실습·사업 실무', '아직 정하지 않음(안내 희망)'] },
          { key: 'mode', label: '희망 수강 방식', type: 'radio', required: true, options: ['온라인', '오프라인', '무관'] },
          { key: 'region', label: '거주 지역(시·도)', type: 'select', required: true, options: REGIONS },
          { key: 'message', label: '문의·요청 사항', type: 'textarea', max: 2000, full: true }
        ].concat(guardian).concat([
          privacy('교육 신청 접수 및 교육 일정·운영 안내', '성명, 연락처, 이메일, 연령대, 현재 상태, 종목, 희망 교육, 수강 방식, 거주 지역(시·도), 문의 내용')
        ])
      },
      counseling: {
        title: '진로상담 신청', sheet: '진로상담', prefix: 'CNS',
        desc: '진로 탐색, 교육·자격, 취업·창업, 사회 적응에 대한 1:1 상담',
        fields: [
          { key: 'name', label: '성명', type: 'text', required: true, max: 40, autocomplete: 'name' },
          { key: 'phone', label: '연락처', type: 'tel', required: true, placeholder: '010-0000-0000', autocomplete: 'tel' },
          { key: 'email', label: '이메일', type: 'email', autocomplete: 'email' },
          { key: 'ageGroup', label: '연령대', type: 'select', required: true, options: AGE },
          { key: 'status', label: '현재 상태', type: 'radio', required: true, options: ATHLETE_STATUS, full: true },
          { key: 'sport', label: '운동 종목', type: 'text', required: true, max: 40, list: SPORTS },
          { key: 'topics', label: '상담 주제', type: 'checkbox', required: true, full: true, options: ['진로 탐색', '교육·자격', '취업', '창업', '심리·사회 적응', '기타'] },
          { key: 'method', label: '희망 상담 방식', type: 'radio', required: true, options: ['전화', '화상', '방문'] },
          { key: 'preferredTime', label: '희망 연락 시간', type: 'text', max: 100, placeholder: '예: 평일 오후 2~5시' },
          { key: 'message', label: '상담 희망 내용', type: 'textarea', required: true, max: 2000, full: true }
        ].concat(guardian).concat([
          privacy('진로상담 신청 접수 및 상담 진행', '성명, 연락처, 이메일, 연령대, 현재 상태, 종목, 상담 주제·방식·희망 시간, 상담 내용 (만 14세 미만: 법정대리인 성명·연락처)')
        ])
      },
      partner: {
        title: '기업·기관 협력 신청', sheet: '기업기관협력', prefix: 'PTN',
        desc: '현장실습·인턴십·채용 연계, 교육 협력, 사회공헌 협력을 제안하는 기업·기관',
        fields: [
          { key: 'orgName', label: '기관명', type: 'text', required: true, max: 80, autocomplete: 'organization' },
          { key: 'orgType', label: '기관 유형', type: 'select', required: true, options: ['기업', '공공기관·지자체', '대학', '체육단체', '체육시설', '기타'] },
          { key: 'contactName', label: '담당자', type: 'text', required: true, max: 40, autocomplete: 'name' },
          { key: 'contactTitle', label: '부서·직위', type: 'text', max: 60 },
          { key: 'phone', label: '연락처', type: 'tel', required: true, placeholder: '02-000-0000', autocomplete: 'tel' },
          { key: 'email', label: '이메일', type: 'email', required: true, autocomplete: 'email' },
          { key: 'fields', label: '협력 희망 분야', type: 'checkbox', required: true, full: true, options: ['현장실습', '인턴십', '채용 연계', '교육 협력', '시설·장소 협력', '후원·사회공헌', '기타'] },
          { key: 'proposal', label: '협력 제안 내용', type: 'textarea', required: true, max: 3000, full: true }
        ].concat([
          privacy('협력 문의 접수 및 회신', '기관명, 기관 유형, 담당자 성명, 부서·직위, 연락처, 이메일, 협력 희망 분야, 제안 내용')
        ])
      },
      research: {
        title: '연구 협력 문의', sheet: '연구협력', prefix: 'RSC',
        desc: '정부·지자체·공공기관·대학·학회·체육단체의 위탁연구, 정책연구, 공동연구, 교육모델 개발 문의',
        fields: [
          { key: 'orgName', label: '기관명', type: 'text', required: true, max: 80, autocomplete: 'organization' },
          { key: 'orgType', label: '기관 유형', type: 'select', required: true, options: ['정부·공공기관', '지자체', '대학', '학회', '체육단체', '기업', '기타'] },
          { key: 'contactName', label: '담당자', type: 'text', required: true, max: 40, autocomplete: 'name' },
          { key: 'phone', label: '연락처', type: 'tel', required: true, autocomplete: 'tel' },
          { key: 'email', label: '이메일', type: 'email', required: true, autocomplete: 'email' },
          { key: 'researchType', label: '협력 유형', type: 'select', required: true, options: ['위탁연구', '정책연구', '공동연구', '교육모델 개발', '기타'] },
          { key: 'researchField', label: '연구 분야', type: 'select', required: true, full: true,
            options: ['체육인 실태조사', '생애주기별 지원 연구', '은퇴 및 직업전환 연구', '스포츠 정책·행정 연구', '체육인 복지 및 사회 적응 연구', '종목별 전문교육 모델 연구', '교육 R&D', '정책 제언 및 성과 분석', '기타'] },
          { key: 'purpose', label: '연구 목적', type: 'textarea', required: true, max: 2000, full: true },
          { key: 'schedule', label: '희망 연구 일정', type: 'text', max: 100, placeholder: '예: 2027년 3월 ~ 8월' },
          { key: 'message', label: '문의 내용', type: 'textarea', max: 3000, full: true }
        ].concat([
          privacy('연구 협력 문의 접수 및 회신', '기관명, 기관 유형, 담당자 성명, 연락처, 이메일, 협력 유형, 연구 분야·목적·일정, 문의 내용')
        ])
      },
      member: {
        title: '회원 가입 신청', sheet: '회원가입', prefix: 'MEM',
        desc: '넥스트플레이어스의 설립 취지에 공감하여 함께하고자 하는 개인·단체 (선수 지원 신청과 별개입니다)',
        fields: [
          { key: 'name', label: '성명(단체명)', type: 'text', required: true, max: 60, autocomplete: 'name' },
          { key: 'phone', label: '연락처', type: 'tel', required: true, autocomplete: 'tel' },
          { key: 'email', label: '이메일', type: 'email', required: true, autocomplete: 'email' },
          { key: 'memberType', label: '가입 구분', type: 'radio', required: true, options: ['개인 회원 가입 희망', '단체 회원 가입 희망', '회원 제도 안내만 희망'], full: true },
          { key: 'affiliation', label: '해당 분야', type: 'select', required: true, options: ['체육인(선수·은퇴 체육인)', '지도자', '연구자', '기업·기관 관계자', '일반'] },
          { key: 'sport', label: '관련 종목', type: 'text', max: 40, list: SPORTS },
          { key: 'motivation', label: '가입 동기', type: 'textarea', max: 1500, full: true }
        ].concat([
          privacy('회원 가입 신청 접수 및 회원 제도 안내', '성명(단체명), 연락처, 이메일, 가입 구분, 해당 분야, 관련 종목, 가입 동기')
        ])
      }
    },
    /* 기존 운영 시트(읽기 전용) — 열 구조를 절대 변경하지 않습니다. */
    legacy: {
      legacy_athlete: { title: '[기존] 선수 사전등록', sheet: '선수등록', columns: ['제출시각', '성함', '연락처', '이메일', '종목', '선수경력', '관심트랙', '메시지'] },
      legacy_partner: { title: '[기존] 파트너 문의', sheet: '파트너문의', columns: ['제출시각', '담당자', '직책', '회사명', '이메일', '연락처', '파트너십유형', '문의내용'] }
    }
  };
})();
if (typeof window !== 'undefined') window.NP_FORMS = NP_FORMS;
