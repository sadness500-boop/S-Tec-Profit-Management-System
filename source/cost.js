/* =====================================================================
 * S-Tec Profit Management System — 📋 단가표 · 실제 적용원가 계산
 *  · 단가표(계약 원가) 불러오기 — 엑셀(xlsx · xls · csv) · PDF · 붙여넣기 · JSON
 *  · 근무자 명부(생년월일 · 입사일 · 퇴사일) → 나이별 4대보험 적용 · 연차 발생(개정 연차) · 퇴사 환입
 *  · 회사별 실제 요율(규모별 고용보험 · 산재) vs 계약 요율(에스텍시스템 기준)
 *  · 항목별 「계약 단가 − 실제 적용원가 = 손익개선」 → 사업장 월 손익에 자동 반영
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */

/* ---------- 날짜 ---------- */
function toIsoDate(v) {
  if (v == null || v === '') return '';
  if (v instanceof Date && !isNaN(v)) return isoD(new Date(v.getTime() + 12 * 3600000));
  if (typeof v === 'number') { if (v > 20000 && v < 80000) { const d = new Date(Date.UTC(1899, 11, 30) + v * 86400000); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; } if (v > 19000101 && v < 21001231) v = String(v); else return ''; }
  let s = String(v).trim(); if (!s) return '';
  let m = /^(\d{6})\s*-\s*(\d)/.exec(s);                                    // 주민등록번호 앞자리 + 성별 자리 → 생년월일만 씀(번호는 저장하지 않음)
  if (m) { const g = +m[2], c = g === 1 || g === 2 || g === 5 || g === 6 ? 19 : g === 9 || g === 0 ? 18 : 20; return `${c}${m[1].slice(0, 2)}-${m[1].slice(2, 4)}-${m[1].slice(4, 6)}`; }
  m = /^(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/.exec(s); if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  m = /^(\d{2})\s*[-./]\s*(\d{1,2})\s*[-./]\s*(\d{1,2})$/.exec(s); if (m) { const y = +m[1]; return `${y > 40 ? 19 : 20}${m[1]}-${pad(+m[2])}-${pad(+m[3])}`; }
  m = /^(\d{4})(\d{2})(\d{2})$/.exec(s); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{2})(\d{2})(\d{2})$/.exec(s); if (m) { const y = +m[1]; return `${y > 40 ? 19 : 20}${m[1]}-${m[2]}-${m[3]}`; }
  return '';
}
function ageAt(birth, on) { const b = parseD(birth), d = parseD(on); if (!b || !d) return null; let a = d.getFullYear() - b.getFullYear(); if (d.getMonth() < b.getMonth() || (d.getMonth() === b.getMonth() && d.getDate() < b.getDate())) a--; return a; }
function monthsSpan(a, b) { const x = parseD(a), y = parseD(b); if (!x || !y) return 0; let m = (y.getFullYear() - x.getFullYear()) * 12 + (y.getMonth() - x.getMonth()); const dd = y.getDate() - x.getDate() + 1; m += dd / new Date(y.getFullYear(), y.getMonth() + 1, 0).getDate(); return Math.max(0, m); }
const ymEnd = ym => { const [y, m] = ym.split('-').map(Number); return `${ym}-${pad(new Date(y, m, 0).getDate())}`; };

/* ---------- 회사 · 요율 ---------- */
function coNameOf(s) {
  if (!s) return '에스텍베스트';
  if (ORG_CO[s.org]) return ORG_CO[s.org];
  const c = typeof ouCompany === 'function' ? ouCompany(siteOu(s)) : null, n = c && c.name || s.orgN || '';
  return Object.keys(CO_BASE).find(k => n.includes(k.replace('에스텍', ''))) || '에스텍베스트';
}
const coSet = name => Object.assign({}, CO_BASE[name] || CO_BASE['에스텍베스트'], (PF.co['co_' + name] || {}));
function insYear(year) { const ys = Object.keys(INS_YEAR).map(Number).sort(); return INS_YEAR[year] || INS_YEAR[ys.filter(y => y <= year).pop() || ys[0]]; }
const r4 = v => Math.round(v * 10000) / 10000;
function insRates(name, year) {
  const R = insYear(+year), S = coSet(name), stab = (EMP_SIZE[S.empSize] || EMP_SIZE.m1000)[1];
  const o = { pen: R.pension, hea: R.health, ltc: R.ltc, ui: R.ui, stab, emp: r4(R.ui + stab), ind: r4((+S.indBase || 0) + R.indCom), wc: R.wageClaim, asb: R.asb };
  const ov = (S.over || {})[year] || {}; Object.keys(ov).forEach(k => { if (ov[k] !== '' && ov[k] != null) o[k] = +ov[k]; });
  if (ov.emp == null || ov.emp === '') o.emp = r4(o.ui + o.stab);
  return o;
}

/* 회사 기준원가(연도) — 기본값 + 관리자가 고친 값. 그 해가 없으면 바로 앞 해 */
function coStd(name, year) {
  const B = (CO_BASE[name] || {}).std || {}, O = ((PF.co['co_' + name] || {}).std) || {};
  const ys = [...new Set([...Object.keys(B), ...Object.keys(O)].map(Number))].filter(y => y <= year).sort((a, b) => a - b), y = ys.pop(); if (!y) return null;
  const b = B[y] || {}, o = O[y] || {}, job = {};
  Object.keys(STD_JOB).forEach(j => { const v = Object.assign({}, (b.job || {})[j] || {}, (o.job || {})[j] || {}); if (Object.keys(v).length) job[j] = v; });
  return { y, src: o.src || b.src || '', job, head: Object.assign({}, b.head || {}, o.head || {}), add: o.add != null ? !!o.add : b.add !== false, fb: y !== year };
}
/* 수당 조정 — 단가표(그 해)의 adj 목록에서 그 달에 맞는 마지막 조정(적용 시작월 ≤ 그 달) */
function adjOf(up, id, ym) { return ((up && up.adj) || []).filter(x => x.id === id && x.from <= ym).sort((a, b) => a.from.localeCompare(b.from) || String(a.at || '').localeCompare(String(b.at || ''))).pop() || null; }
const adjAmt = J => J ? (J.none ? null : J.per != null && J.per !== '' ? (+J.per || 0) * (+J.cnt || 0) : +J.amt || 0) : null;
const adjTax = (n, t) => t !== 'meal' && !ADJ_NOTAX.test(String(n || '').replace(/\s/g, ''));
const roleJob = role => { const r = String(role || '').replace(/\s/g, ''); const f = r && STD_JOB_RE.find(([, re]) => re.test(r)); return f ? f[0] : ''; };
const siteJob = s => ((s && s.jobs) || []).find(j => STD_JOB[j]) || 'sec';

/* ---------- 기록 찾기 ---------- */
/* 단가표는 1년 단위(2026년 단가표 · 2027년 단가표) — 그 해 1~12월에 적용 */
const upYear = u => +(u && (u.year || String(u.from || '').slice(0, 4))) || 0;
function upList(key) { return Object.values(PF.up).filter(u => u.site === key).sort((a, b) => upYear(a) - upYear(b)); }
function upOfYear(key, y) { return upList(key).find(u => upYear(u) === +y) || null; }
/* 그 해 단가표가 없으면 바로 앞 해 단가표로 계산(fb 표시) */
function upFor(key, ym) { const y = +ym.slice(0, 4), L = upList(key); const ex = L.find(u => upYear(u) === y); if (ex) return ex; const pv = L.filter(u => upYear(u) < y).pop(); return pv ? Object.assign({ _fb: upYear(pv) }, pv) : null; }
const wkOf = key => ((PF.wk['wk_' + key] || {}).list) || [];
const uaId = (key, ym) => 'ua_' + key + '_' + ym;
const uaOf = (key, ym) => PF.ua[uaId(key, ym)] || null;
const upItems = up => (up && up.items || []).filter(i => i.on !== false);

/* ---------- 근무자 1명의 그 달 상태 ---------- */
function workerMonth(w, ym) {
  const ms = ym + '-01', me = ymEnd(ym), hire = w.hire || '', quit = w.quit || '';
  if (!hire || hire > me || (quit && quit < ms)) return null;
  const a = hire > ms ? hire : ms, b = quit && quit < me ? quit : me, dim = +me.slice(8), frac = Math.max(0, Math.min(1, (dayDiff(a, b) + 1) / dim));
  const age = w.birth ? ageAt(w.birth, ms) : null, hireAge = w.birth ? ageAt(w.birth, hire) : null;
  const pen = age == null ? 1 : age < 60 ? 1 : 0;
  const ui = hireAge == null ? 1 : w.emp65 === true ? 1 : w.emp65 === false && hireAge >= 65 ? 0 : hireAge < 65 ? 1 : 0;
  /* 연차(개정) — 입사 후 1년 동안 매월 1일씩 최대 11일(1년 미만 연 11일) · 1년 이상은 15일 + 2년마다 1일(최대 25일) */
  const t = monthsSpan(hire, b), y1 = t <= 12;
  let days, annual = 11;
  if (y1) days = 11 / 12 * frac;
  else { const Y = Math.floor(t / 12); annual = Math.min(25, 15 + Math.floor((Y - 1) / 2)); days = annual / 12 * frac; }
  return { w, frac, age, hireAge, pen, ui, t, days, annual, y1, quitIn: !!(quit && quit >= ms && quit <= me), hireIn: hire >= ms && hire <= me };
}

/* 연차 사용 기록(명부 근무자별 lu: [{k, ym, d?, n, sub, memo}]) */
const luOf = w => (w && w.lu) || [];
const luMonth = (w, ym) => luOf(w).filter(x => (x.ym || String(x.d || '').slice(0, 7)) === ym);
/* 연차 연도(입사기념일 ~ 다음 기념일 전) — 그 달 기준 시작일 */
function leaveYearStart(hire, ym) { const h = parseD(hire); if (!h) return null; const me = parseD(ymEnd(ym)); let y = me.getFullYear(); let st = new Date(y, h.getMonth(), h.getDate()); if (st > me) st = new Date(y - 1, h.getMonth(), h.getDate()); if (st < h) st = h; return isoD(st); }
/* 근무자 연차 현황 — 발생 · 사용 · 잔여(그 달 말 기준) */
function leaveStat(w, ym) {
  const m = workerMonth(w, ym); if (!m) return null;
  const st = leaveYearStart(w.hire, ym), me = ymEnd(ym), used = luOf(w).filter(x => { const d = x.d || ((x.ym || '') + '-15'); return d >= st && d <= me; }).reduce((a, x) => a + (+x.n || 0), 0);
  const granted = m.y1 ? Math.min(11, Math.floor(monthsSpan(w.hire, me))) : m.annual;
  return { m, st, granted, used, left: granted - used };
}

/* ---------- 사업장 × 월 — 계약 단가 vs 실제 적용원가 ---------- */
function siteCost(key, ym) {
  const ck = 'uc|' + key + '|' + ym; if (CALC.has(ck)) return CALC.get(ck);
  const up = upFor(key, ym); if (!up) { CALC.set(ck, null); return null; }
  const s = SITE[key], year = +ym.slice(0, 4), co = up.co || coNameOf(s), CS = coSet(co);
  const RA = insRates(co, year), RC = Object.assign(insRates(CO_REF, year), up.rates || {}), ua = uaOf(key, ym) || {};
  const items = upItems(up), heads = +up.heads || 1, actHeads = ua.heads != null && ua.heads !== '' ? +ua.heads : heads, hr = heads ? actHeads / heads : 1;
  const cOf = t => items.filter(i => i.t === t).reduce((a, i) => a + (+i.amt || 0), 0);
  const dirBasis = items.filter(i => UP_T[i.t] && UP_T[i.t].g === 'dir' && !['ret', 'meal'].includes(i.t)).reduce((a, i) => a + (+i.amt || 0), 0);
  const perHead = dirBasis / heads, leaveC = cOf('leave'), wageH = (cOf('wage') + cOf('allow')) / heads;
  /* 1일 통상임금 — 단가표 연차수당에서 거꾸로(연차수당 ÷ 연차일수) · 없으면 (기본급 + 수당) ÷ 209시간 × 8 */
  const cDaily = leaveC ? leaveC / heads / ((+up.leaveDays || 15) / 12) : Math.max(rateOf(year).min, wageH / 209) * 8;
  const W = wkOf(key).map(w => workerMonth(w, ym)).filter(Boolean);
  const baseOf = x => +x.w.pay || perHead;
  const sF = W.reduce((a, x) => a + x.frac, 0), sB = W.reduce((a, x) => a + baseOf(x) * x.frac, 0);
  const eligPen = sB ? W.reduce((a, x) => a + baseOf(x) * x.frac * x.pen, 0) / sB : 1, eligUI = sB ? W.reduce((a, x) => a + baseOf(x) * x.frac * x.ui, 0) / sB : 1;
  const dayOf = x => +x.w.pay ? +x.w.pay / 209 * 8 : cDaily;
  const avgDays = sF ? W.reduce((a, x) => a + x.days, 0) / sF : null, avgDaily = sF ? W.reduce((a, x) => a + dayOf(x) * x.frac, 0) / sF : cDaily;
  const leavePH = (+up.leaveDays || 15) / 12;
  /* 회사 기준원가 — 직종별 산재 · 임금채권 · 석면(근무자 직책으로 직종 판별, 없으면 사업장 업종) */
  const STD = coStd(co, year), jobOf = x => roleJob(x.w.role) || siteJob(s), jobMix = {};
  if (STD && Object.keys(STD.job).length) {
    const sj = siteJob(s);
    ['ind', 'wc', 'asb'].forEach(k => {
      if (W.length && sB) { let num = 0; W.forEach(x => { const j = jobOf(x), r = (STD.job[j] || {})[k], b = baseOf(x) * x.frac; num += b * (r != null ? +r : RA[k]); if (k === 'ind') jobMix[j] = (jobMix[j] || 0) + x.frac; }); RA[k] = r4(num / sB); }
      else if (STD.job[sj] && STD.job[sj][k] != null) { RA[k] = +STD.job[sj][k]; if (k === 'ind') jobMix[sj] = actHeads; }
    });
  }
  const jobTxt = Object.entries(jobMix).map(([j, n]) => `${STD_JOB[j]} ${nf(n, 1)}명`).join(' · ');
  const stdUsed = new Set();
  const lines = [], note = {};
  let heaA = null;
  /* 수당 조정 — 미리 계산(4대보험 · 퇴직충당에 영향이 가므로) */
  const ADJ = {}; let dTax = 0, dAll = 0;
  items.forEach(it => { if (!ADJ_T.includes(it.t)) return; const J = adjOf(up, it.id, ym), v = adjAmt(J); if (v == null) return; const c = +it.amt || 0, d = v - c * hr; ADJ[it.id] = { a: v, J }; dAll += d; if (adjTax(it.n, it.t)) dTax += d; });
  const adjX = []; [...new Set(((up.adj) || []).filter(x => x.extra).map(x => x.id))].forEach(id => { const J = adjOf(up, id, ym), v = adjAmt(J); if (!v) return; adjX.push({ J, a: v }); dAll += v; if (adjTax(J.n, J.t)) dTax += v; });
  let heaX = 0;
  const insA = (t, c) => {
    const k = t, rc = +RC[k] || 0, ra = +RA[k] || 0; if (!rc) return { a: c * hr, n: '' };
    const B = c / rc * 100 * hr; let eff = ra, ageE = 0;
    if (t === 'pen') { eff = ra * eligPen; ageE = B * ra * (1 - eligPen) / 100; }
    if (t === 'emp') { eff = RA.ui * eligUI + RA.stab; ageE = B * RA.ui * (1 - eligUI) / 100; }
    const x = dTax * eff / 100; if (t === 'hea') heaX = x;
    const a = B * eff / 100 + x, rateE = B * (rc - ra) / 100;
    return { a, rateE, ageE, adjE: -x, n: `계약 ${nf(rc, 3)}% → 실제 ${nf(ra, 3)}%${t === 'pen' && eligPen < 1 ? ` · 만 60세 이상 제외(적용 ${pct(eligPen * 100)})` : ''}${t === 'emp' && eligUI < 1 ? ` · 65세 이후 입사 실업급여 제외(적용 ${pct(eligUI * 100)})` : ''}` };
  };
  items.forEach(it => {
    const T = UP_T[it.t] || UP_T.allow, c = +it.amt || 0;
    if (T.g === 'mgmt') { lines.push({ id: it.id, n: it.n, t: it.t, g: 'mgmt', c, a: null, d: null, note: '' }); return; }
    let a = T.fixed ? c : c * hr, n = hr !== 1 && !T.fixed ? `실투입 ${nf(actHeads, 1)}명 / 계약 ${nf(heads, 1)}명` : '', rateE = 0, ageE = 0;
    let adjE0 = 0;
    if (T.ins && it.t !== 'ltc') { const r = insA(it.t, c); a = r.a; adjE0 = r.adjE || 0; n = r.n; rateE = r.rateE || 0; ageE = r.ageE || 0; if (it.t === 'hea') heaA = (heaA || 0) + a; if (['ind', 'wc', 'asb'].includes(it.t) && jobTxt) n += ` · ${co} 직종별 요율(${jobTxt})`; }
    let stdA = null, adjA = null;
    if (ADJ[it.id]) { a = adjA = ADJ[it.id].a; const J = ADJ[it.id].J; n = `✎ 수당 조정 ${J.from.replace('-', '.')}부터 — ${J.per != null && J.per !== '' ? `1인 ${won(+J.per)} × ${nf(+J.cnt, 1)}명` : `월 ${won(+J.amt)}`}${J.memo ? ' · ' + J.memo : ''}`; }
    if (STD && STD.head && (it.t === 'wel' || it.t === 'risk')) { const nm = String(it.n || '').replace(/\s/g, ''), ks = Object.keys(STD_HEAD).filter(k => STD.head[k] != null && STD.head[k] !== '' && STD_HEAD[k][1].test(nm)); if (ks.length) { ks.forEach(k => stdUsed.add(k)); a = stdA = ks.reduce((x, k) => x + (+STD.head[k] || 0), 0) * actHeads; n = `${co} 기준원가 ${ks.map(k => `${STD_HEAD[k][0]} ${won(+STD.head[k])}`).join(' + ')} × ${nf(actHeads, 1)}명`; } }
    if (it.t === 'leave' && W.length) {
      const k = avgDays / leavePH, pr = +W.some(x => +x.w.pay) ? avgDaily / (cDaily || avgDaily) : 1;
      a = c ? c * hr * k * pr : avgDays * avgDaily * actHeads;
      n = `1인 월 발생 ${nf(avgDays, 2)}일(계약 ${nf(leavePH, 2)}일)${W.some(x => x.y1) ? ` · 입사 1년 미만 ${W.filter(x => x.y1).length}명은 연 11일(월 0.92일)` : ''}`;
    }
    const why = { heads: T.fixed ? 0 : c * (1 - hr) };
    if (T.ins && it.t !== 'ltc') { why.rate = rateE; why.age = ageE; }
    if (stdA != null) why.std = c * hr - stdA;
    if (adjA != null) why.adj = c * hr - adjA;
    if (adjE0) why.adj = adjE0;
    if (it.t === 'ret' && dAll) { a += dAll / 12; why.adj = -dAll / 12; n = (n ? n + ' · ' : '') + `수당 조정 반영 ${won(dAll / 12)}`; }
    lines.push({ id: it.id, n: it.n, t: it.t, g: T.g, c, a, rateE, ageE, note: n, why, act: it.act || 'auto', actAmt: +it.actAmt || 0 });
  });
  /* 단가표에 없는 수당(조정으로 새로 지급) */
  adjX.forEach(({ J, a }) => lines.push({ id: J.id, n: `${J.n}(단가표에 없음)`, t: J.t || 'allow', g: 'dir', c: 0, a, rateE: 0, ageE: 0, note: `✎ 수당 조정 ${J.from.replace('-', '.')}부터 — ${J.per != null && J.per !== '' ? `1인 ${won(+J.per)} × ${nf(+J.cnt, 1)}명` : `월 ${won(+J.amt)}`}${J.memo ? ' · ' + J.memo : ''}`, why: { adj: -a }, act: 'auto', actAmt: 0, adjX: 1 }));
  /* 단가표에 없는 기준원가(피복 · 교육훈련비 · 위험부담금) — 회사가 실제로 쓰는 돈이라 원가에 넣음(손익 −) */
  if (STD && STD.head && STD.add) Object.keys(STD_HEAD).filter(k => !stdUsed.has(k) && +STD.head[k] > 0).forEach(k => {
    const a = +STD.head[k] * actHeads;
    lines.push({ id: 'std_' + k, n: `${STD_HEAD[k][0]}(단가표에 없음)`, t: k === 'risk' ? 'risk' : 'wel', g: 'ind', c: 0, a, rateE: 0, ageE: 0, note: `${co} 기준원가 ${won(+STD.head[k])} × ${nf(actHeads, 1)}명 — 단가표에 없는 비용`, why: { std: -a }, act: 'auto', actAmt: 0, std: 1 });
  });
  /* 장기요양 — 실제 건강보험료 × 요율 */
  lines.filter(l => l.t === 'ltc').forEach(l => { const rc = +RC.ltc || 0, ra = +RA.ltc || 0; const hc = cOf('hea'); l.a = heaA != null && hc ? heaA * ra / 100 * (l.c / (hc * rc / 100 || l.c)) : l.c * hr * (rc ? ra / rc : 1); l.rateE = l.c * hr * (rc - ra) / (rc || 1); l.note = `건강보험료의 ${nf(rc, 2)}% → ${nf(ra, 2)}%`; });
  /* 연차 · 장기요양 — 인원 몫을 뺀 나머지 차이가 각각 연차 발생 · 요율 차이 */
  lines.forEach(l => { if (l.g === 'mgmt') return; if (l.t === 'leave' && W.length) l.why.leave = (l.c - l.a) - l.why.heads; if (l.t === 'ltc') { const x = heaX * (+RA.ltc || 0) / 100; if (x) l.why.adj = -x; l.why.rate = (l.c - l.a) - l.why.heads + x; } });
  /* 면제 · 고정 금액 — 단가표 항목 설정 · 회사 설정(장애인 의무고용 달성) */
  lines.forEach(l => {
    if (l.g === 'mgmt') return;
    if (l.act === 'zero' || (l.t === 'dis' && CS.disOk)) { l.a = 0; l.why = { exempt: l.c }; l.note = l.t === 'dis' && CS.disOk && l.act !== 'zero' ? `${co} 장애인 의무고용 달성 — 부담금 없음(받는 금액 전부 손익)` : '실제 0원(면제) 항목'; }
    else if (l.act === 'fixed') { l.a = l.actAmt; l.why = { fixed: l.c - l.actAmt }; l.note = `실제 고정 ${won(l.actAmt)}`; }
  });
  /* 수기 고침 */
  const over = ua.over || {};
  lines.forEach(l => { if (l.g !== 'mgmt' && over[l.id] != null && over[l.id] !== '') { l.auto = l.a; l.a = +over[l.id]; l.note = '✍ 수기 입력' + (l.note ? ' (자동 ' + won(l.auto) + ')' : ''); l.manual = true; l.why = { manual: l.c - l.a }; } l.d = l.g === 'mgmt' ? null : l.c - l.a; });
  /* 이 달 손익 변동 — 근무자 퇴사 · 연차 소진 · 수기 개선 · 추가비용 */
  const ev = [], E = ua.ev || {}, retPH = heads ? cOf('ret') / heads : 0;
  const quitters = W.filter(x => x.quitIn);
  let retBack = 0, settle = 0, setN = [];
  quitters.forEach(x => {
    const dl = dayOf(x);
    if (x.t < 12) retBack += retPH * x.t;
    else {   /* 1년 이상 퇴사 — 미사용 연차를 수당으로 받고 퇴사: 정산액 − 올해(마지막 입사기념일 이후) 쌓은 연차 충당 */
      const p = x.t - 12 * Math.floor(x.t / 12), granted = x.annual;
      const LS = luOf(x.w).length ? leaveStat(x.w, ym) : null, un = x.w.unused !== '' && x.w.unused != null ? +x.w.unused : LS ? Math.max(0, granted - LS.used) : granted, acc = x.annual / 12 * p;
      settle += (un - acc) * dl; setN.push(`${x.w.name} 미사용 ${nf(un, 1)}일${x.w.unused === '' || x.w.unused == null ? (LS ? `(사용 기록 ${nf(LS.used, 1)}일 반영)` : '(미입력 → 부여 ' + granted + '일 전부)') : ''} − 충당 ${nf(acc, 1)}일`);
    }
  });
  const pick = (k, auto) => E[k] != null && E[k] !== '' ? { v: +E[k], m: true } : { v: auto, m: false };
  const rb = pick('retBack', retBack), lb = pick('leaveBack', 0), st = pick('settle', settle);
  if (rb.v) ev.push({ k: 'retBack', g: 'dir', n: '1년 미만 퇴사자 퇴직충당금 환입', amt: -rb.v, note: rb.m ? '✍ 수기' : `퇴사 ${quitters.filter(x => x.t < 12).length}명 · 근속개월 × 월 충당`, m: ['leg', 'retBack'], gain: 1 });
  if (lb.v) ev.push({ k: 'leaveBack', g: 'dir', n: '연차 충당 환입', amt: -lb.v, note: '✍ 수기', m: ['lab', 'legal'], gain: 1 });
  if (st.v) ev.push({ k: 'settle', g: 'dir', n: '1년 이상 퇴사자 연차 정산(수당 지급 − 쌓은 충당)', amt: st.v, note: st.m ? '✍ 수기' : setN.join(' · '), m: ['lab', 'legal'], gain: st.v < 0 ? 1 : 0 });
  /* 연차 소진 — 명부 근무자별 사용 기록(1일 통상임금 × 일수, 대근비는 비용) */
  { let d = 0, amt = 0, sub = 0; const who = []; W.forEach(x => { const L = luMonth(x.w, ym); if (!L.length) return; const n = L.reduce((a, y) => a + (+y.n || 0), 0), sb = L.reduce((a, y) => a + (+y.sub || 0), 0); d += n; amt += n * dayOf(x); sub += sb; who.push(`${x.w.name} ${nf(n, 1)}일`); });
    if (d) ev.push({ k: 'leaveUse', g: 'dir', n: `연차 소진 ${nf(d, 1)}일(근무자 ${who.length}명 · 수당 미지급)`, amt: -amt, note: who.slice(0, 6).join(' · ') + (who.length > 6 ? ` 외 ${who.length - 6}명` : '') + ' · 1일 통상임금 기준', m: ['lab', 'legal'], gain: 1 });
    if (sub) ev.push({ k: 'extra', g: 'dir', n: '연차 대근비(연차 사용자 대체근무)', amt: sub, note: '연차 소진 기록의 대근비', m: ['lab', 'sub'] }); }
  const lu = +E.leaveUse || 0; if (lu) ev.push({ k: 'leaveUse', g: 'dir', n: `연차 소진 ${nf(lu, 1)}일(수당 미지급)`, amt: -lu * avgDaily, note: `1일 ${won(avgDaily)} 기준`, m: ['lab', 'legal'], gain: 1 });
  (ua.gains || []).forEach(x => { if (+x.amt) ev.push({ k: 'gain', g: x.g || 'dir', n: x.n || '기타 손익개선', amt: -Math.abs(+x.amt), note: '✍ 수기', m: ['leg', 'subsidy'], gain: 1, neg: true }); });
  (ua.extra || []).forEach(x => { if (+x.amt) ev.push({ k: 'extra', g: x.k === 'opx' ? 'ind' : 'dir', n: x.n || (x.k === 'sub' ? '대근 · 대체근무' : x.k === 'opx' ? '기타 비용' : '추가근무'), amt: +x.amt, note: (+x.bill ? `고객 청구 ${won(x.bill)}` : '청구 없음') + ' · ✍ 수기', m: x.k === 'sub' ? ['lab', 'sub'] : x.k === 'opx' ? ['opx', 'misc'] : ['lab', 'legal'], bill: +x.bill || 0 }); });
  /* 합계 */
  const G = { dir: { c: 0, a: 0 }, ind: { c: 0, a: 0 }, mgmt: { c: 0, a: 0 } };
  lines.forEach(l => { G[l.g].c += l.c; if (l.g !== 'mgmt') G[l.g].a += l.a; });
  ev.forEach(e => { G[e.g].a += e.amt; });
  const feeItems = lines.reduce((a, l) => a + l.c, 0), fee = +up.fee || feeItems, bill = ev.reduce((a, e) => a + (e.bill || 0), 0), revAdj = +ua.revAdj || 0;
  const revC = fee, revA = fee + bill + revAdj, costC = G.dir.c + G.ind.c, costA = G.dir.a + G.ind.a;
  G.mgmt.c = revC - costC; G.mgmt.a = revA - costA;
  /* 원인별 손익개선(+) — 항목 차이 + 이 달 변동 + 매출 */
  const why = {}; const addW = (k, v) => { if (v) why[k] = (why[k] || 0) + v; };
  lines.forEach(l => { if (l.g !== 'mgmt') Object.entries(l.why || {}).forEach(([k, v]) => addW(k, v)); });
  ev.forEach(e => { addW(e.k === 'payout' ? 'settle' : e.k, -e.amt); if (e.bill) addW('bill', e.bill); });
  addW('revAdj', revAdj);
  { const rest = (G.mgmt.a - G.mgmt.c) - Object.values(why).reduce((x, v) => x + v, 0); if (Math.abs(rest) >= 1) addW('etc', rest); }
  const R = { key, ym, up, fb: up._fb || null, co, why, STD, year, RA, RC, heads, actHeads, W, quitters, lines, ev, G, fee, feeItems, bill, revAdj, revC, revA, costC, costA,
    mgmtC: G.mgmt.c, mgmtA: G.mgmt.a, improve: G.mgmt.a - G.mgmt.c, mgmtRC: revC ? G.mgmt.c / revC * 100 : null, mgmtRA: revA ? G.mgmt.a / revA * 100 : null,
    rateE: why.rate || 0, ageE: why.age || 0, eligPen, eligUI, avgDays, avgDaily, perHead, ua };
  CALC.set(ck, R); return R;
}

/* ---------- 사업장 월 손익(입력표)에 자동 반영 ---------- */
function ucToRec(R) {
  const rec = blankRec(R.key, R.ym), add = (g, k, v) => { if (!v) return; rec[g][k] = Math.round((+rec[g][k] || 0) + v); };
  rec.rev.base = Math.round(R.fee); if (R.bill) rec.rev.otb = Math.round(R.bill); if (R.revAdj) rec.rev.adj = Math.round(R.revAdj);
  R.lines.forEach(l => { const T = UP_T[l.t]; if (T && T.m && l.a) add(T.m[0], T.m[1], l.a); });
  R.ev.forEach(e => { if (!e.m || !e.amt) return; if (e.m[1] === 'retBack' || e.m[1] === 'subsidy') add(e.m[0], e.m[1], -e.amt); else add(e.m[0], e.m[1], e.amt); });
  rec.hr = { heads: R.actHeads };
  const j = R.W.filter(x => x.hireIn).length, q = R.quitters.length, q12 = R.quitters.filter(x => x.t < 12).length, q3 = R.quitters.filter(x => x.t < 3).length;
  if (j) rec.hr.join = j; if (q) rec.hr.quit = q; if (q12) rec.hr.quit12 = q12; if (q3) rec.hr.quit3 = q3;
  const old = PF.m[mid(R.key, R.ym)]; if (old && old.hr) ['vac', 'subH', 'otH', 'ar', 'otNo', 'ar30', 'ar60'].forEach(k => { if (old.hr[k]) rec.hr[k] = old.hr[k]; });
  rec.src = 'uc'; rec.memo = `📋 단가표 · 실제원가에서 자동 반영 — 손익개선 ${won(R.improve)} (계약 관리손익 ${won(R.mgmtC)} → 실제 ${won(R.mgmtA)})`;
  return rec;
}
/* force = 직접 입력한 달도 덮어씀 · 마감 달은 건드리지 않음 */
function ucSync(key, ym, force) {
  CALC.clear(); const R = siteCost(key, ym); if (!R) return 'none';
  const old = PF.m[mid(key, ym)];
  if (old && old.st === 'closed') return 'closed';
  if (old && old.src !== 'uc' && !force) return 'manual';
  if (siteRO(key)) return 'ro';
  const rec = ucToRec(R); if (SITE[key] && SITE[key].sample) rec.sample = true;
  putM(rec, old ? 'uc' : 'uc-new'); CALC.clear(); return 'ok';
}
/* 단가표 적용 시작월 ~ 이번 달(최대 24개월) */
function ucSyncSite(key, force) {
  const L = upList(key), n = { ok: 0, manual: 0, closed: 0 }; if (!L.length) return n;
  const cur = ymOf(today());
  L.forEach(u => { const y = upYear(u); for (let m = 1; m <= 12; m++) { const ym = `${y}-${pad(m)}`; if (ym > cur) break; const r = ucSync(key, ym, force); if (n[r] != null) n[r]++; } });
  return n;
}
function ucSyncAll() { const keys = [...new Set(Object.values(PF.up).map(u => u.site))]; keys.forEach(k => ucSyncSite(k)); }

/* =====================================================================
 * 불러오기 — 파일 → 표(행 × 열)
 * ===================================================================== */
const XLS_RE = /\.(xlsx|xlsm|xls|xlsb|ods|csv)$/i;
function readAB(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsArrayBuffer(file); }); }
async function fileToSheets(file) {
  const nm = file.name || '';
  if (/\.pdf$/i.test(nm)) return [{ name: 'PDF', grid: await pdfToGrid(await readAB(file)) }];
  if (/\.json$/i.test(nm)) { const j = JSON.parse(new TextDecoder().decode(await readAB(file))); return [{ name: 'JSON', json: j, grid: [] }]; }
  if (/\.(txt|tsv)$/i.test(nm)) return [{ name: nm, grid: textToGrid(new TextDecoder().decode(await readAB(file))) }];
  if (!window.XLSX) throw new Error('엑셀 읽기 모듈이 없습니다');
  const wb = XLSX.read(new Uint8Array(await readAB(file)), { type: 'array', cellDates: true });
  return wb.SheetNames.map(n => ({ name: n, grid: XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null, blankrows: false }) })).filter(s => s.grid.length);
}
function textToGrid(t) {
  return String(t || '').split(/\r?\n/).filter(l => l.trim()).map(l => (l.includes('\t') ? l.split('\t') : l.split(/\s{2,}|,(?=\S)/)).map(c => { const v = c.trim(); const n = numOf(v); return n != null && !/%/.test(v) && !/^\d{4}[-.]\d/.test(v) ? n : v || null; }));
}
function numOf(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  if (v == null) return null; let s = String(v).trim(); if (!s) return null;
  const neg = /^\(.*\)$/.test(s) || /^[-−△▲]/.test(s); s = s.replace(/[(),\s원₩]|^[-−△▲]/g, '');
  if (!/^\d+(\.\d+)?$/.test(s)) return null; const n = +s; return neg ? -n : n;
}
/* PDF — 글자 위치로 줄 · 열을 다시 만듦(표 모양 PDF용). 스캔(그림) PDF는 글자가 없어 읽지 못함 */
let PDFJS_READY = null;
function pdfjsLoad() {
  if (PDFJS_READY) return PDFJS_READY;
  PDFJS_READY = (async () => {
    if (!window.pdfjsLib) throw new Error('PDF 읽기 모듈이 없습니다');
    if (window.PDFJS_WORKER_B64) { const u = URL.createObjectURL(new Blob([b64ToU8(window.PDFJS_WORKER_B64)], { type: 'text/javascript' })); pdfjsLib.GlobalWorkerOptions.workerSrc = u; }
    return window.pdfjsLib;
  })(); return PDFJS_READY;
}
async function pdfToGrid(ab) {
  const lib = await pdfjsLoad(); const doc = await lib.getDocument({ data: new Uint8Array(ab), isEvalSupported: false }).promise;
  const rows = [];
  for (let p = 1; p <= Math.min(doc.numPages, 20); p++) {
    const pg = await doc.getPage(p), tc = await pg.getTextContent(), its = [];
    tc.items.forEach(i => { const str = String(i.str || ''), L = str.length || 1, w = i.width || 0, h = Math.abs(i.height || i.transform[3] || 10); const re = /\S+/g; let m; while ((m = re.exec(str))) its.push({ s: m[0], x: i.transform[4] + w * m.index / L, y: i.transform[5], w: w * m[0].length / L, h }); });
    its.sort((a, b) => b.y - a.y || a.x - b.x);
    let cur = null; its.forEach(i => { if (!cur || Math.abs(cur.y - i.y) > 3) { cur = { y: i.y, t: [] }; rows.push(cur); } cur.t.push(i); });
  }
  rows.forEach(r => r.t.sort((a, b) => a.x - b.x));
  /* 숫자 열 위치(오른쪽 끝) 모으기 */
  const xs = []; rows.forEach(r => r.t.forEach(t => { if (numOf(t.s) != null || /%$/.test(t.s)) xs.push(t.x + t.w); }));
  xs.sort((a, b) => a - b); const cols = []; xs.forEach(x => { const c = cols[cols.length - 1]; if (c && x - c.max < 14) { c.max = x; c.n++; } else cols.push({ min: x, max: x, n: 1 }); });
  const C = cols.filter(c => c.n >= 2).map(c => (c.min + c.max) / 2);
  return rows.map(r => {
    const out = new Array(C.length + 1).fill(null); const lab = [];
    let prev = null;
    r.t.forEach(t => { const n = numOf(t.s); if ((n != null || /%$/.test(t.s)) && C.length) { let k = 0, best = 1e9; C.forEach((cx, i) => { const d = Math.abs(t.x + t.w - cx); if (d < best) { best = d; k = i; } }); out[k + 1] = n != null ? n : t.s; prev = null; }
      else { const gap = prev ? t.x - (prev.x + prev.w) : 99; if (prev && gap < t.h * 0.45 && lab.length) lab[lab.length - 1] += t.s; else lab.push(t.s); prev = t; } });
    out[0] = lab.join(' ') || null; return out;
  }).filter(r => r.some(v => v != null));
}

/* =====================================================================
 * 단가표 해석 — 항목(행) × 직종(열) 원가계산서 · 월 금액표 모두
 * ===================================================================== */
function parseUnitGrid(grid) {
  const G = (grid || []).map(r => (r || []).map(v => v instanceof Date ? isoD(v) : v));
  const C = Math.max(0, ...G.map(r => r.length));
  const clean = s => String(s || '').replace(/^\s*(\(?\d{1,2}[.)]|[①-⑳]|[가-하][.)]|[ⅰ-ⅻⅠ-Ⅻ]+[.)]?|[-·•▶◆■□○●※*])\s*/, '').replace(/\s+/g, ' ').trim();
  const rows = G.map((r, ri) => {
    let lab = [], first = -1, nums = {}, pcts = {}, spct = null;
    r.forEach((v, c) => {
      if (v == null || v === '') return;
      const n = numOf(v);
      if (typeof v === 'string' && /%\s*$/.test(v.trim())) { const m = numOf(v.replace('%', '')); if (m != null) pcts[c] = m; return; }
      if (n != null && !(typeof v === 'string' && /[가-힣]/.test(v))) { if (first < 0) first = c; nums[c] = n; return; }
      if (typeof v === 'string' && spct == null) { const m = /(\d+(?:\.\d+)?)\s*%/.exec(v); if (m && first >= 0) spct = +m[1]; }
      if (first < 0 && typeof v === 'string') lab.push(v);
    });
    const CAT = /^(직접|간접)?(인건비|노무비|경비|제비용|복리후생비?|직접비|간접비|일반관리비및이윤|구분|비목)$/;
    let L2 = lab.map(x => String(x).trim()).filter(Boolean); if (L2.length > 1) { const k = L2.filter(x => !CAT.test(x.replace(/\s/g, ''))); L2 = k.length ? [k[k.length - 1]] : [L2[L2.length - 1]]; }
    else if (L2.length === 1) { const w = L2[0].split(/\s+/); if (w.length > 1 && CAT.test(w[0])) L2 = [w.slice(1).join(' ')]; }
    return { ri, label: clean(L2.join(' ')), nums, pcts, first, spct };
  });
  /* 금액 열 = 1,000 이상 값이 3줄 이상인 열 */
  const cnt = {}; rows.forEach(r => Object.entries(r.nums).forEach(([c, v]) => { if (Math.abs(v) >= 1000) cnt[c] = (cnt[c] || 0) + 1; }));
  let amtCols = Object.keys(cnt).filter(c => cnt[c] >= 3).map(Number).sort((a, b) => a - b);
  if (!amtCols.length) amtCols = Object.keys(cnt).map(Number).sort((a, b) => a - b);
  const firstAmtRow = rows.findIndex(r => amtCols.some(c => r.nums[c] != null && Math.abs(r.nums[c]) >= 1000));
  /* 열 이름(첫 금액 줄 위쪽 글자) — 평균단가 · 연간계 · 산출내역 열은 빼고, 월간총액은 합계 열 */
  const colLab = {}; amtCols.forEach(c => { const t = []; for (let i = 0; i < Math.max(0, firstAmtRow); i++) { const v = G[i][c]; if (typeof v === 'string' && v.trim() && numOf(v) == null && !/^\d+(\.\d+)?\s*(h|시간|명)$/i.test(v.trim())) t.push(v.trim()); } colLab[c] = t.slice(-2).join(' ') || `열 ${c + 1}`; });
  /* 병합된 위 칸(예: 본사)은 왼쪽 열 이름을 이어 씀 */
  amtCols.forEach((c, i) => { if (i && colLab[c] && !colLab[c].includes(' ')) { const up = []; for (let k = 0; k < Math.max(0, firstAmtRow); k++) { const row = G[k] || []; if ((row[c] == null || row[c] === '') && typeof row[c - 1] === 'string' && /[가-힣]/.test(row[c - 1]) && colLab[c - 1] && colLab[c - 1].startsWith(row[c - 1].trim())) up.push(row[c - 1].trim()); } if (up.length) colLab[c] = up[up.length - 1] + ' ' + colLab[c]; } });
  amtCols = amtCols.filter(c => !/평균|년간|연간|12\s*개월|산출|비고|요율/.test((colLab[c] || '').replace(/\s/g, '')));
  /* 인원 줄 */
  const headRow = rows.find(r => UP_HEAD_RE.test(r.label.replace(/\s/g, '')) && amtCols.some(c => r.nums[c] != null && r.nums[c] > 0 && r.nums[c] <= 2000));
  const heads = {}; amtCols.forEach(c => heads[c] = headRow && headRow.nums[c] != null && headRow.nums[c] <= 2000 ? headRow.nums[c] : null);
  /* 합계 열 — 이름에 합계 · 계, 또는 다른 열 합(× 인원)과 같은 마지막 열 */
  let totCol = amtCols.find(c => /합계|총계|월\s*계|^계$|금액\s*계|총액|월간\s*계/.test(colLab[c] || ''));
  if (totCol == null && amtCols.length >= 3) {
    const last = amtCols[amtCols.length - 1], others = amtCols.slice(0, -1); let ok = 0, n = 0;
    rows.forEach(r => { const v = r.nums[last]; if (v == null || Math.abs(v) < 1000) return; n++; const s = others.reduce((a, c) => a + (r.nums[c] || 0) * (heads[c] || 1), 0); if (Math.abs(s - v) <= Math.max(10, Math.abs(v) * 0.002)) ok++; });
    if (n >= 3 && ok / n >= 0.6) totCol = last;
  }
  const roleCols = amtCols.filter(c => c !== totCol);
  const skipLab = /환산시간|근로시간|할증시간|시급|시간$|근무시간|일수|횟수|요율|비율|^\s*%|인원|^구분$|^항목$|^비목$|^내역$|근무형태|직종|비고|산출근거/;
  const items = [], rateFound = {}; let fee = 0, feeRow = null, feePri = 0;
  rows.forEach((r, i) => {
    if (r === headRow || !r.label) return;
    const vals = {}; roleCols.forEach(c => { if (r.nums[c] != null) vals[c] = r.nums[c]; });
    const tot = totCol != null && r.nums[totCol] != null ? r.nums[totCol] : null;
    const has = Object.values(vals).some(v => Math.abs(v) >= 1) || tot != null;
    const L = r.label.replace(/\s/g, '');
    /* 요율(%) 찾기 */
    const t0 = upTypeOf(L);
    if (UP_T[t0] && UP_T[t0].ins) { let rv = null; const pv = Object.values(r.pcts)[0]; if (pv != null) rv = pv; else if (r.spct != null && r.spct > 0) rv = r.spct; else { Object.entries(r.nums).forEach(([c, v]) => { if (rv == null && !roleCols.includes(+c) && +c !== totCol && v > 0 && v < 0.2) rv = v * 100; }); } if (rv != null && rateFound[t0] == null) rateFound[t0] = rv; }
    if (!has) return;
    const Lt = L.replace(/[①-⑳]|\(\d+\)|\d+$/g, '');
    if (UP_FEE_RE.test(L) || UP_TOTAL_RE.test(Lt) || /직접원가|원가소계|원가총계|^계$/.test(Lt)) {
      const v = siteAmt(vals, tot, heads, roleCols), pri = /견적|계약|도급|청구/.test(L) ? 2 : 1; if (UP_FEE_RE.test(L) && (pri > feePri || (pri === feePri && v > fee))) { fee = v; feeRow = r.label; feePri = pri; } return;
    }
    if (skipLab.test(L)) return;
    if (Object.values(vals).every(v => Math.abs(v) < 100) && (tot == null || Math.abs(tot) < 100)) return;
    items.push({ id: 'i' + i, n: r.label.slice(0, 30), t: t0, vals, tot, on: true });
  });
  /* 요율 정리 — 근로자+사업주 합계로 적힌 것은 절반 */
  const rates = {};
  const hea = rateFound.hea != null ? (rateFound.hea > 5 ? rateFound.hea / 2 : rateFound.hea) : null;
  if (hea != null) rates.hea = r4(hea);
  if (rateFound.pen != null) rates.pen = r4(rateFound.pen > 7 ? rateFound.pen / 2 : rateFound.pen);
  if (rateFound.ltc != null) { const v = rateFound.ltc, h = hea || 3.595; rates.ltc = r4(v >= 5 ? v : v >= 0.6 ? v / 2 / h * 100 : v / h * 100); }
  ['emp', 'ind', 'wc', 'asb'].forEach(k => { if (rateFound[k] != null) rates[k] = r4(rateFound[k]); });
  const out = { cols: roleCols.map(c => ({ c, label: colLab[c], heads: heads[c] })), totCol, totLabel: totCol != null ? colLab[totCol] : '', items, rates, fee, feeRow, hasHeads: !!headRow };
  upRecalc(out); return out;
}
function siteAmt(vals, tot, heads, roleCols) {
  if (tot != null && !Object.keys(vals).length) return tot;
  const hasH = roleCols.some(c => heads[c] != null);
  if (hasH) return roleCols.reduce((a, c) => a + (vals[c] || 0) * (heads[c] != null ? heads[c] : 0), 0);
  if (tot != null) return tot;
  return roleCols.reduce((a, c) => a + (vals[c] || 0), 0);
}
/* 인원을 고치면 항목 월 금액 다시 계산 */
function upRecalc(P) {
  const heads = {}; P.cols.forEach(x => heads[x.c] = x.heads === '' || x.heads == null ? null : +x.heads);
  const rc = P.cols.map(x => x.c);
  P.items.forEach(it => { if (it.fix) return; it.amt = Math.round(siteAmt(it.vals || {}, it.tot, heads, rc)); });
  P.heads = P.cols.some(x => x.heads != null && x.heads !== '') ? P.cols.reduce((a, x) => a + (+x.heads || 0), 0) : (P.heads || P.cols.length || 1);
  if (P.fee && P.cols.some(x => x.heads != null)) { /* 총계 줄도 인원 반영 */ }
  return P;
}

/* ---------- 근무자 명부 해석 — 머리줄(이름 · 생년월일 · 입사일 · 퇴사일 · 보수월액 · 직책 · 고용보험) ---------- */
const WK_COLS = [['name', /성명|이름|근무자|사원명/], ['birth', /생년월일|생일|출생|주민/], ['hire', /입사|채용|배치일|근무시작/], ['quit', /퇴사|퇴직|종료/], ['pay', /보수|월급|급여|임금|기준소득|월액/], ['role', /직책|직위|직종|직급|구분/], ['emp65', /고용보험|실업급여/], ['unused', /미사용|잔여연차|연차잔여/]];
function parseRoster(grid) {
  const G = (grid || []).map(r => r || []);
  let hr = -1, map = {};
  for (let i = 0; i < Math.min(G.length, 15); i++) {
    const m = {}; G[i].forEach((v, c) => { if (typeof v !== 'string') return; const s = v.replace(/\s/g, ''); WK_COLS.forEach(([k, re]) => { if (m[k] == null && re.test(s)) m[k] = c; }); });
    if (m.name != null && (m.birth != null || m.hire != null)) { hr = i; map = m; break; }
  }
  if (hr < 0) return { list: [], err: '머리줄(성명 · 생년월일 · 입사일)을 찾지 못했습니다' };
  const list = [];
  for (let i = hr + 1; i < G.length; i++) {
    const r = G[i], name = String(r[map.name] ?? '').trim(); if (!name || /합계|소계|계$/.test(name)) continue;
    const w = { id: uid(), name, birth: map.birth != null ? toIsoDate(r[map.birth]) : '', hire: map.hire != null ? toIsoDate(r[map.hire]) : '', quit: map.quit != null ? toIsoDate(r[map.quit]) : '', pay: map.pay != null ? numOf(r[map.pay]) || '' : '', role: map.role != null ? String(r[map.role] ?? '').trim() : '' };
    if (map.emp65 != null) { const v = String(r[map.emp65] ?? '').trim(); if (/^(x|n|no|아니오?|미가입|비가입|0|false|제외|해당\s*없음)$|미가입|비가입|제외|상실/i.test(v)) w.emp65 = false; else if (/^(o|y|yes|예|1|true|●|○|v|✓|✔)$|계속|가입|승계|유지/i.test(v)) w.emp65 = true; }
    if (map.unused != null) { const v = numOf(r[map.unused]); if (v != null) w.unused = v; }
    if (!w.hire && !w.birth) continue; list.push(w);
  }
  return { list, map };
}
