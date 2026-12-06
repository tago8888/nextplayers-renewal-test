/* ==========================================================================
   NEXT PLAYERS — 신청 폼 엔진 (forms.js)
   <form data-np-form="athlete"></form> → forms-schema.js 정의로 입력 화면 생성
   ✔ 필수·형식 검증  ✔ 개인정보 동의 확인  ✔ 중복 전송 방지(_sid, 버튼 잠금)
   ✔ 로딩 상태  ✔ 서버가 저장을 확인(ok:true + 신청번호)한 경우에만 '접수 완료' 표시
   ========================================================================== */
(function () {
  'use strict';
  var NP = window.NP, esc = NP.esc, CFG = NP.config || {}, SCHEMA = window.NP_FORMS;
  var PHONE_RE = /^(0\d{1,2})-?(\d{3,4})-?(\d{4})$/;
  var EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[A-Za-z]{2,24}$/;
  /* 로컬 테스트 서버(내 PC 또는 같은 와이파이의 내부망 주소)에서만 모의 접수 서버를 사용 */
  var IS_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(location.hostname);

  function endpoint() {
    if (CFG.APPS_SCRIPT_URL) return CFG.APPS_SCRIPT_URL;
    if (IS_LOCAL) return '/__mock/apps-script';
    return '';
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  function condMatch(cond, data) { return !!cond && cond.in.indexOf(String(data[cond.field] || '')) > -1; }

  function fieldHTML(formKey, f) {
    var id = 'f-' + formKey + '-' + f.key;
    var req = f.required ? '<span class="req" aria-hidden="true">*</span>' : '';
    var reqAttr = f.required ? ' required aria-required="true"' : '';
    var help = f.help ? '<p class="field__help" id="' + id + '-help">' + esc(f.help) + '</p>' : '';
    var describedBy = ' aria-describedby="' + id + '-err' + (f.help ? ' ' + id + '-help' : '') + '"';
    var err = '<p class="field__error" id="' + id + '-err" role="alert"></p>';
    var cls = 'field' + (f.full || f.type === 'textarea' || f.type === 'agree' ? ' full' : '');
    var show = f.showIf ? ' data-show-field="' + f.showIf.field + '" data-show-in="' + esc(JSON.stringify(f.showIf.in)) + '" hidden' : '';
    var html;
    switch (f.type) {
      case 'select':
        html = '<label for="' + id + '">' + esc(f.label) + req + '</label><select id="' + id + '" name="' + f.key + '"' + reqAttr + describedBy + '>' +
          '<option value="">선택해 주세요</option>' + f.options.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
        break;
      case 'radio':
      case 'checkbox':
        html = '<fieldset' + describedBy + '><legend>' + esc(f.label) + req + (f.type === 'checkbox' ? ' <span class="dim small">(복수 선택)</span>' : '') + '</legend><div class="choice-group">' +
          f.options.map(function (o, i) {
            return '<label class="choice"><input type="' + f.type + '" name="' + f.key + '" value="' + esc(o) + '"' + (f.type === 'radio' && f.required && i === 0 ? ' required' : '') + '><span>' + esc(o) + '</span></label>';
          }).join('') + '</div></fieldset>';
        break;
      case 'textarea':
        html = '<label for="' + id + '">' + esc(f.label) + req + '</label><textarea id="' + id + '" name="' + f.key + '" maxlength="' + (f.max || 3000) + '"' + reqAttr + describedBy +
          (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') + '></textarea>';
        break;
      case 'agree':
        if (f.consent) {
          html = '<div class="consent"><p class="h4" style="margin-bottom:10px">' + esc(f.label) + req + '</p><div class="consent__box" tabindex="0" aria-label="개인정보 수집·이용 안내">' +
            '<table><tbody><tr><th scope="row">수집 목적</th><td>' + esc(f.consent.purpose) + '</td></tr>' +
            '<tr><th scope="row">수집 항목</th><td>' + esc(f.consent.items) + '</td></tr>' +
            '<tr><th scope="row">보유 기간</th><td>' + esc(f.consent.retention) + '</td></tr></tbody></table>' +
            '<p style="margin-top:8px">귀하는 개인정보 수집·이용에 동의하지 않을 권리가 있으며, 동의하지 않을 경우 신청이 제한됩니다. 수집한 정보는 위 목적 외로 사용하거나 제3자에게 제공하지 않습니다. 자세한 내용은 <a href="' + NP.url('privacy.html') + '" target="_blank" rel="noopener" style="text-decoration:underline">개인정보처리방침</a>을 확인해 주세요.</p></div>' +
            '<label class="check"><input type="checkbox" id="' + id + '" name="' + f.key + '" value="Y"' + reqAttr + describedBy + '> 위 내용을 확인하였으며 개인정보 수집·이용에 동의합니다. (필수)</label></div>';
        } else {
          html = '<label class="check"><input type="checkbox" id="' + id + '" name="' + f.key + '" value="Y"' + describedBy + '> ' + esc(f.label) + '<span class="req" aria-hidden="true">*</span></label>';
        }
        break;
      default:
        var t = f.type === 'tel' ? 'tel' : f.type === 'email' ? 'email' : 'text';
        var list = f.list ? ' list="' + id + '-list"' : '';
        html = '<label for="' + id + '">' + esc(f.label) + req + '</label><input class="field-input" id="' + id + '" name="' + f.key + '" type="' + t + '"' + reqAttr + describedBy + list +
          (f.max ? ' maxlength="' + f.max + '"' : '') + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') +
          (f.autocomplete ? ' autocomplete="' + f.autocomplete + '"' : '') + (t === 'tel' ? ' inputmode="tel"' : '') + '>' +
          (f.list ? '<datalist id="' + id + '-list">' + f.list.map(function (o) { return '<option value="' + esc(o) + '">'; }).join('') + '</datalist>' : '');
    }
    return '<div class="' + cls + '" data-field="' + f.key + '"' + show + '>' + html + help + err + '</div>';
  }

  function collect(form, def) {
    var data = {};
    def.fields.forEach(function (f) {
      if (f.type === 'checkbox') data[f.key] = Array.prototype.map.call(form.querySelectorAll('input[name="' + f.key + '"]:checked'), function (i) { return i.value; });
      else if (f.type === 'radio') { var c = form.querySelector('input[name="' + f.key + '"]:checked'); data[f.key] = c ? c.value : ''; }
      else if (f.type === 'agree') { var a = form.querySelector('[name="' + f.key + '"]'); data[f.key] = !!(a && a.checked); }
      else { var el = form.querySelector('[name="' + f.key + '"]'); data[f.key] = el ? el.value.trim() : ''; }
    });
    return data;
  }

  function validate(def, data) {
    var errors = {};
    def.fields.forEach(function (f) {
      if (f.showIf && !condMatch(f.showIf, data)) return;
      var v = data[f.key], required = f.required || condMatch(f.requiredIf, data);
      if (f.type === 'checkbox') { if (required && !v.length) errors[f.key] = '하나 이상 선택해 주세요.'; return; }
      if (f.type === 'agree') { if (required && !v) errors[f.key] = f.consent ? '개인정보 수집·이용에 동의해야 신청할 수 있습니다.' : '동의가 필요합니다.'; return; }
      if (!v) { if (required) errors[f.key] = (f.type === 'select' || f.type === 'radio') ? '항목을 선택해 주세요.' : '필수 입력 항목입니다.'; return; }
      if (f.max && v.length > f.max) errors[f.key] = f.max + '자 이내로 입력해 주세요.';
      else if (f.type === 'tel' && !PHONE_RE.test(v.replace(/[\s.]/g, ''))) errors[f.key] = '연락처 형식을 확인해 주세요. (예: 010-1234-5678)';
      else if (f.type === 'email' && !EMAIL_RE.test(v)) errors[f.key] = '이메일 형식을 확인해 주세요. (예: name@example.com)';
    });
    return errors;
  }

  function showErrors(form, errors) {
    form.querySelectorAll('.field').forEach(function (fd) {
      var k = fd.getAttribute('data-field'), msg = errors[k];
      fd.classList.toggle('has-error', !!msg);
      var e = fd.querySelector('.field__error'); if (e) e.textContent = msg || '';
      fd.querySelectorAll('input,select,textarea').forEach(function (i) { if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
    });
    var first = Object.keys(errors)[0];
    if (first) {
      var fd = form.querySelector('[data-field="' + first + '"]');
      var input = fd && fd.querySelector('input,select,textarea');
      if (fd) fd.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (input) setTimeout(function () { input.focus({ preventScroll: true }); }, 250);
    }
  }

  function setStatus(box, kind, html) {
    box.className = 'form-status is-show form-status--' + kind;
    box.innerHTML = html;
  }

  function init(form) {
    var key = form.getAttribute('data-np-form');
    var def = SCHEMA && SCHEMA.forms[key];
    if (!def) { form.innerHTML = '<div class="empty">신청 양식을 불러오지 못했습니다.</div>'; return; }
    var renderedAt = Date.now();
    var sid = uuid();
    var sending = false;

    form.setAttribute('novalidate', '');
    var testNotice = CFG.ENV === 'production' ? '' :
      '<div class="notice-box form-test-notice" role="alert"><div><strong>테스트 환경 신청서입니다 — 실제 개인정보를 입력하지 마세요.</strong><br>이름·연락처·이메일 등은 <b>가상 정보</b>(예: 홍길동, 010-0000-0000, test@example.com)만 입력해 주세요. 이 화면에서 제출한 내용은 테스트용 시트에만 저장되며 실제 접수로 처리되지 않습니다.</div></div>';
    form.innerHTML = testNotice +
      '<div class="form-grid">' + def.fields.map(function (f) { return fieldHTML(key, f); }).join('') + '</div>' +
      '<div class="hp-field" aria-hidden="true"><label>웹사이트(입력하지 마세요)<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<div class="form-actions"><button type="submit" class="btn btn-primary btn-lg btn-block">' + esc(def.title) + ' 제출 <span class="arr">→</span></button>' +
      '<div class="form-status" role="status" aria-live="polite"></div>' +
      '<p class="small dim">* 표시는 필수 항목입니다. 접수 후 신청번호가 표시되면 정상 저장된 것입니다.</p></div>';

    var btn = form.querySelector('button[type="submit"]');
    var status = form.querySelector('.form-status');

    // 조건부 항목(만 14세 미만 법정대리인 등)
    function syncConditional() {
      var data = collect(form, def);
      form.querySelectorAll('[data-show-field]').forEach(function (fd) {
        var cond = { field: fd.getAttribute('data-show-field'), in: JSON.parse(fd.getAttribute('data-show-in')) };
        var on = condMatch(cond, data);
        fd.hidden = !on;
        var f = def.fields.filter(function (x) { return x.key === fd.getAttribute('data-field'); })[0];
        var lbl = fd.querySelector('label,legend');
        if (f && f.requiredIf && lbl && !lbl.querySelector('.req') && on) lbl.insertAdjacentHTML('beforeend', '<span class="req" aria-hidden="true">*</span>');
      });
    }
    form.addEventListener('change', function (e) {
      syncConditional();
      var fd = e.target.closest('.field');
      if (fd && fd.classList.contains('has-error')) {
        var errs = validate(def, collect(form, def)); var k = fd.getAttribute('data-field');
        if (!errs[k]) { fd.classList.remove('has-error'); fd.querySelector('.field__error').textContent = ''; }
      }
    });
    // 연락처 자동 하이픈
    form.querySelectorAll('input[type="tel"]').forEach(function (i) {
      i.addEventListener('blur', function () {
        var d = i.value.replace(/\D/g, '');
        if (/^02\d{7,8}$/.test(d)) i.value = d.replace(/^(02)(\d{3,4})(\d{4})$/, '$1-$2-$3');
        else if (/^0\d{9,10}$/.test(d)) i.value = d.replace(/^(0\d{2})(\d{3,4})(\d{4})$/, '$1-$2-$3');
      });
    });
    // 쿼리로 희망 교육 등 미리 선택 (?program=)
    var pre = NP.qs('program');
    if (pre) { var sel = form.querySelector('select[name="program"]'); if (sel) { Array.prototype.forEach.call(sel.options, function (o) { if (o.text.indexOf(pre) > -1) sel.value = o.text; }); } }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (sending) return;                                   // 중복 전송 방지
      var data = collect(form, def);
      var errors = validate(def, data);
      showErrors(form, errors);
      if (Object.keys(errors).length) {
        setStatus(status, 'error', '입력 내용을 확인해 주세요. <small>표시된 항목 ' + Object.keys(errors).length + '개를 수정한 후 다시 제출해 주세요.</small>');
        return;
      }
      var url = endpoint();
      if (!url) {
        setStatus(status, 'error', '현재 온라인 접수 서버가 연결되어 있지 않아 신청이 저장되지 않았습니다.' +
          '<small>번거로우시겠지만 ' + esc((CFG.ORG && CFG.ORG.email) || '법인 이메일') + ' 로 문의해 주세요. (관리자: config.js의 APPS_SCRIPT_URL 설정 필요)</small>');
        return;
      }
      sending = true;
      btn.disabled = true; btn.setAttribute('aria-busy', 'true');
      var label = btn.innerHTML;
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>접수 중입니다…';
      setStatus(status, 'loading', '<span class="spinner" aria-hidden="true"></span>신청 내용을 저장하고 있습니다. 창을 닫지 말고 잠시 기다려 주세요.');

      var payload = { formType: key, siteEnv: (CFG.ENV === 'production' ? 'production' : 'test'), data: data, _sid: sid, _t: Date.now() - renderedAt, website: form.querySelector('[name="website"]').value, page: location.pathname };
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);

      fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (res) {
          if (res && res.ok && res.id) {
            form.querySelector('.form-grid').hidden = true;
            btn.hidden = true;
            setStatus(status, 'success', '<span style="font-size:1.15rem">접수가 완료되었습니다.</span>' +
              '<small>신청번호: <strong style="font-size:1.05rem">' + esc(res.id) + '</strong> — 담당자가 확인 후 연락드리겠습니다. 신청번호를 보관해 주세요.</small>');
            status.setAttribute('tabindex', '-1'); status.focus();
            sid = uuid();
            return;
          }
          if (res && res.fields) showErrors(form, res.fields);
          throw new Error((res && res.message) || '접수 처리에 실패했습니다.');
        })
        .catch(function (err) {
          var msg = err && err.name === 'AbortError' ? '서버 응답이 지연되고 있습니다.' : (err && err.message && !/^HTTP|Failed to fetch|NetworkError|Load failed/.test(err.message) ? err.message : '네트워크 오류가 발생했습니다.');
          setStatus(status, 'error', '신청이 완료되지 않았습니다. ' + esc(msg) + '<small>입력 내용은 그대로 남아 있습니다. 잠시 후 다시 제출해 주세요. 같은 신청이 두 번 저장되지 않도록 보호됩니다.</small>');
        })
        .then(function () {
          clearTimeout(timer);
          sending = false;
          btn.disabled = false; btn.removeAttribute('aria-busy');
          btn.innerHTML = label;
        });
    });
  }

  function run() { document.querySelectorAll('form[data-np-form]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
