/* =====================================================================
 * 🧪 예시 자료 — 가상 사업장 4곳 · 12개월 손익 · 계약 · 간접비 · 개선과제 · 누수
 *  공개 저장소 원칙: 실제 고객사 손익을 넣지 않음 · 예시 사업장은 공유 서버에 올라가지 않음
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const DEMO = [
  { key: 'xdemo1', name: '예시 가람공장', jobs: ['sec'], heads: 6, shift: 'g24', fee: 0, tm: .095, extra: 300000, sub: .02, otAdd: 0, opx: 75000, risk: 0, pen: 0, esc: 'auto', end: 300, quit: .05 },
  { key: 'xdemo2', name: '예시 나래빌딩', jobs: ['cln'], heads: 9, shift: 'd5', fee: 0, tm: .035, extra: 150000, sub: .045, otAdd: 4, opx: 95000, risk: 120000, pen: 0, esc: 'nego', end: 150, quit: .12 },
  { key: 'xdemo3', name: '예시 다온병원', jobs: ['cln', 'fac'], heads: 14, shift: 'd5ot', fee: 0, tm: -.02, extra: 0, sub: .09, otAdd: 14, opx: 110000, risk: 350000, pen: 300000, esc: 'none', end: 75, quit: .2 },
  { key: 'xdemo4', name: '예시 라온물류', jobs: ['sec', 'prk'], heads: 8, shift: 's3j2', fee: 0, tm: .055, extra: 600000, sub: .035, otAdd: 0, opx: 80000, risk: 60000, pen: 0, esc: 'none', end: 40, quit: .08 }
];
function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function loadDemo() {
  clearDemo(true);
  const ou = 'O02', R = rnd(42), end = addYm(ymOf(today()), -1), now = new Date().toISOString();
  DEMO.forEach((d, si) => {
    PF.usites.push({ key: d.key, name: d.name, org: 'best', orgN: '에스텍베스트', br: '동부', ou, ind: /병원/.test(d.name) ? 'hosp' : /물류/.test(d.name) ? 'logi' : /빌딩/.test(d.name) ? 'office' : 'mfg', jobs: d.jobs, total: d.heads, sample: true });
    PF.cfg[d.key] = { on: true, ou, jobs: d.jobs, sample: true };
    const p = SHIFT_PRESETS[d.shift], y0 = +end.slice(0, 4), base = laborCalc({ year: y0, heads: d.heads, paid: p.paid, ot: p.ot, night: p.night, hol: p.hol, watch: p.watch, allow: 80000, meal: 200000, opx: d.opx, ohR: 3, margin: 8 });
    const recs = [], n0 = d.heads;
    for (let i = 11; i >= 0; i--) {
      const ym = addYm(end, -i), y = +ym.slice(0, 4), L = laborCalc({ year: y, heads: d.heads, paid: p.paid, ot: p.ot + d.otAdd, night: p.night, hol: p.hol, watch: p.watch, allow: 80000, meal: 200000 }), n = d.heads;
      const vac = Math.round(R() * (si === 2 ? 9 : 3)), heads = Math.round((n - vac / 30) * 10) / 10, wob = 1 + (R() - .5) * .03;
      const sub = L.lab * d.sub * (0.7 + R() * .6), quit = R() < d.quit * 1.5 ? 1 + (R() < .3 ? 1 : 0) : 0, join = quit, quit3 = quit && R() < d.quit * 2 ? 1 : 0;
      const rec = { id: mid(d.key, ym), kind: 'm', site: d.key, ym, st: i > 0 ? 'closed' : 'draft', sample: true, at: now, by: '예시',
        rev: { adj: vac, extra: Math.round(d.extra * (R() < .6 ? 1 + R() : 0)), otb: si === 1 && R() < .4 ? 450000 : 0, equip: si === 3 ? 400000 : 0, pen: d.pen && R() < .4 ? d.pen : 0 },
        lab: { wage: Math.round(L.per.base * n * wob), allow: Math.round(L.per.allow * n), legal: Math.round(L.per.legal * n * wob), welfare: Math.round(L.per.welfare * n), sub: Math.round(sub), hire: quit ? Math.round(L.per.pay * .25 * quit) : 0 },
        leg: { ins: Math.round(L.per.ins * n * wob), ind: Math.round(L.per.ind * n), ret: Math.round(L.per.ret * n), etcl: Math.round(L.per.etc * n) },
        opx: { uni: Math.round(d.opx * n * .35 * (0.8 + R() * .5)), eqp: Math.round(d.opx * n * .2), car: si === 3 ? 520000 : si === 0 ? 180000 : 60000, edu: quit ? 120000 * quit : 30000, insur: Math.round(d.fee * .004), out: si === 2 ? 250000 : 0, misc: Math.round(40000 + R() * 60000) },
        risk: { claim: d.risk && R() < .35 ? Math.round(d.risk * (1 + R())) : 0, acc: si === 2 && i === 4 ? 1800000 : 0, dispute: 0, bad: 0 },
        hr: { heads, vac, subH: Math.round(sub / Math.max(1, L.wage)), otH: Math.round((p.ot + d.otAdd) * n), join, quit, quit3, ar: (0.9 + R() * .2) } };
      PF.m[rec.id] = rec; recs.push(rec);
    }
    /* 계약금액 — 12개월 평균 직접원가로 사업장마다 다른 이익률이 나오게 맞춤(가상) */
    const avgD = recs.reduce((a, x) => a + directOf(x), 0) / recs.length; d.fee = Math.round(avgD / (1 - d.tm - .03) / 10000) * 10000;
    recs.forEach(x => { const v = x.rev.adj; x.rev.base = d.fee; x.rev.adj = v ? -Math.round(d.fee / n0 / 30 * v * .5) : 0; x.hr.ar = Math.round(d.fee * 1.1 * ([35, 42, 58, 47][si] / 30) * x.hr.ar); });
    const startD = isoD(addDays(parseD(today()), d.end - 365)), endD = isoD(addDays(parseD(today()), d.end));
    PF.ct['ct_' + d.key] = { id: 'ct_' + d.key, kind: 'ct', site: d.key, st: d.end < 90 ? 'bid' : 'active', heads: d.heads, start: startD, end: endD, fee: d.fee, payDays: [35, 42, 58, 47][si], estLab: Math.round(base.lab), estLeg: Math.round(base.leg), estOpx: Math.round(base.opx), mgmt: 5, profit: 3, esc: d.esc, raise: [3.7, 2.5, 0, 1.5][si], raiseYear: y0, client: '예시 담당', memo: '가상 예시 자료', sample: true, at: now, by: '예시' };

  });
  for (let i = 11; i >= 0; i--) { const ym = addYm(end, -i); if (i > 2) continue; PF.oh['oh_' + ym] = { id: 'oh_' + ym, kind: 'oh', ym, basis: 'rev', sample: true, at: now, items: [{ lv: 'br', ou, n: '지사 관리인력 인건비(예시 배부분)', amt: 2600000 }, { lv: 'br', ou, n: '지사 차량·출장비(예시)', amt: 450000 }, { lv: 'hq', ou: '', n: '본사 공통비(예시)', amt: 1100000 }] }; }
  const T = (site, cat, title, cause, before, target, actual, st, prog, due, owner, proof) => { const id = 'task_xdemo' + uid(); PF.task[id] = { id, kind: 'task', site, cat, title, cause, before, target, actual, st, prog, start: addMonths(today(), -2), due: addMonths(today(), due), owner, dept: '동부지사', proof, sample: true, at: now }; };
  T('xdemo3', 'sub', '대근 비용 축소 — 지사 예비인력 2명 풀 운영', '결원 · 휴가 대체를 연장근로 · 외부 대근으로 메움', -1400000, 1500000, 900000, 'doing', 55, 1, '예시 팀장', '');
  T('xdemo3', 'price', '재계약 단가 인상(최저임금 연동 조항 신설)', '인상조항 없음 · 2년째 단가 동결', -1400000, 2400000, 0, 'plan', 10, 2, '예시 지사장', '');
  T('xdemo2', 'ot', '미화 연장근무 월 36시간 → 12시간', '오후 청소 동선 중복', 600000, 520000, 480000, 'verified', 100, -1, '예시 소장', '근태 11월 연장 12시간 · 급여대장');
  T('xdemo4', 'extra', '주차 정산 보조 추가업무 정식 청구', '계약 외 업무 무상 제공', 1200000, 600000, 600000, 'done', 100, 0, '예시 담당', '고객사 승인 메일 · 청구서');
  T('', 'buy', '피복 · 소모품 지사 통합구매', '사업장별 개별 구매 단가 편차', 0, 300000, 0, 'doing', 40, 1, '예시 총무', '');
  const lk = (site, type, desc, amt, st) => { const id = 'leak_xdemo' + uid(); PF.leak[id] = { id, kind: 'leak', site, type, d: addMonths(today(), -1), desc, amt, st, sample: true, at: now }; };
  lk('xdemo2', 'rev', '행사 지원 2명 × 8시간 청구 누락(예시)', 340000, 'back'); lk('xdemo3', 'lab', '근태와 급여 연장시간 불일치 6시간(예시)', 95000, 'fix'); lk('xdemo3', 'fin', '대금 60일 이상 지연(예시)', 0, 'found');
  savePF(); buildSites(); if (!UI.site) { UI.site = 'xdemo3'; saveUI(); }
}
function clearDemo(quiet) {
  const isS = x => x && (x.sample || /^xdemo/.test(x.site || ''));
  KINDS.forEach(k => Object.keys(PF[k]).forEach(id => { if (isS(PF[k][id]) || /xdemo/.test(id)) delete PF[k][id]; }));
  PF.usites = PF.usites.filter(u => !u.sample); Object.keys(PF.cfg).forEach(k => { if (/^xdemo/.test(k)) delete PF.cfg[k]; });
  if (/^xdemo/.test(UI.site || '')) { UI.site = ''; saveUI(); }
  if (!quiet) { savePF(); buildSites(); }
}
