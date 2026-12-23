/* =====================================================================
 * 🧪 예시 자료 — 가상 사업장 4곳 · 12개월 손익 · 계약 · 간접비 · 개선과제 · 누수
 *  공개 저장소 원칙: 실제 고객사 손익을 넣지 않음 · 예시 사업장은 공유 서버에 올라가지 않음
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const DEMO = [
  { key: 'xdemo1', name: '예시 가람공장', jobs: ['sec'], heads: 6, shift: 'g24', fee: 0, tm: .115, extra: 300000, sub: .02, otAdd: 0, opx: 75000, risk: 0, pen: 0, esc: 'auto', end: 300, quit: .05 },
  { key: 'xdemo2', name: '예시 나래빌딩', jobs: ['cln'], heads: 9, shift: 'd5', fee: 0, tm: .045, extra: 150000, sub: .045, otAdd: 4, opx: 95000, risk: 120000, pen: 0, esc: 'nego', end: 150, quit: .12 },
  { key: 'xdemo3', name: '예시 다온병원', jobs: ['cln', 'fac'], heads: 14, shift: 'd5ot', fee: 0, tm: -.02, extra: 0, sub: .09, otAdd: 14, opx: 110000, risk: 350000, pen: 300000, esc: 'none', end: 75, quit: .2 },
  { key: 'xdemo4', name: '예시 라온물류', jobs: ['sec', 'prk'], heads: 8, shift: 's3j2', fee: 0, tm: .075, extra: 600000, sub: .035, otAdd: 0, opx: 80000, risk: 60000, pen: 0, esc: 'none', end: 40, quit: .08 }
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
        leg: { ins: Math.round(L.per.ins * n * wob), ind: Math.round(L.per.ind * n), ret: Math.round(L.per.ret * n), etcl: Math.round(L.per.etc * n), retBack: quit && R() < .6 ? Math.round(L.per.ret * 5) : 0, subsidy: si === 0 && i % 3 === 0 ? 270000 : 0 },
        opx: { uni: Math.round(d.opx * n * .35 * (0.8 + R() * .5)), eqp: Math.round(d.opx * n * .2), car: si === 3 ? 520000 : si === 0 ? 180000 : 60000, edu: quit ? 120000 * quit : 30000, insur: Math.round(d.fee * .004), out: si === 2 ? 250000 : 0, misc: Math.round(40000 + R() * 60000) },
        risk: { claim: d.risk && R() < .35 ? Math.round(d.risk * (1 + R())) : 0, acc: si === 2 && i === 4 ? 1800000 : 0, dispute: 0, bad: 0 },
        hr: { heads, vac, subH: Math.round(sub / Math.max(1, L.wage)), otH: Math.round((p.ot + d.otAdd) * n), join, quit, quit3, ar: (0.9 + R() * .2), otNo: [0, 6, 22, 2][si] + Math.round(R() * 4), quit12: quit && R() < .7 ? quit : 0, ar30: si === 2 ? 4200000 : 0, ar60: si === 2 && i === 0 ? 3800000 : 0 } };
      PF.m[rec.id] = rec; recs.push(rec);
    }
    /* 계약금액 — 12개월 평균 직접원가로 사업장마다 다른 이익률이 나오게 맞춤(가상) */
    const avgD = recs.reduce((a, x) => a + directOf(x), 0) / recs.length; d.fee = Math.round(avgD / (1 - d.tm - .03) / 10000) * 10000;
    recs.forEach(x => { const v = x.rev.adj; x.rev.base = d.fee; x.rev.adj = v ? -Math.round(d.fee / n0 / 30 * v * .5) : 0; x.hr.ar = Math.round(d.fee * 1.1 * ([35, 42, 58, 47][si] / 30) * x.hr.ar); });
    const startD = isoD(addDays(parseD(today()), d.end - 365)), endD = isoD(addDays(parseD(today()), d.end));
    PF.ct['ct_' + d.key] = { id: 'ct_' + d.key, kind: 'ct', site: d.key, st: d.end < 90 ? 'bid' : 'active', heads: d.heads, start: startD, end: endD, fee: d.fee, payDays: [35, 42, 58, 47][si], estLab: Math.round(base.lab), estLeg: Math.round(base.leg), estOpx: Math.round(base.opx), mgmt: 5, profit: 3, esc: d.esc, raise: [3.7, 2.5, 0, 1.5][si], raiseYear: y0, client: '예시 담당', memo: '가상 예시 자료',
      cl: [{ esc: 1, headAdj: 1, scope: 1, vacRule: 1, multi: 1, costSheet: 1, holiday: 1 }, { scope: 1, costSheet: 1, holiday: 1 }, { holiday: 1 }, { esc: 1, scope: 1, vacRule: 1, costSheet: 1, liab: 1 }][si],
      ew: [{}, { quiet: 1 }, { cmp: 1, cut: 1, quiet: 1 }, {}][si], ewChk: addMonths(today(), -1), meet: [addMonths(today(), -1), addMonths(today(), -2), addMonths(today(), -5), ''][si],
      watchOk: p.watch, watchChk: p.watch ? [addMonths(today(), -4), '', '', addMonths(today(), -14)][si] : '', scope: ['정문 출입통제 · 야간 순찰 2회 / 범위 밖: 행사 지원 · 제설', '', '', '주차 유도 · 정산 보조'][si], sample: true, at: now, by: '예시' };

  });
  for (let i = 11; i >= 0; i--) { const ym = addYm(end, -i); if (i > 2) continue; PF.oh['oh_' + ym] = { id: 'oh_' + ym, kind: 'oh', ym, basis: 'rev', sample: true, at: now, items: [{ lv: 'br', ou, n: '지사 관리인력 인건비(예시 배부분)', amt: 2600000 }, { lv: 'br', ou, n: '지사 차량·출장비(예시)', amt: 450000 }, { lv: 'hq', ou: '', n: '본사 공통비(예시)', amt: 1100000 }] }; }
  const T = (site, cat, title, cause, before, target, actual, st, prog, due, owner, proof) => { const id = 'task_xdemo' + uid(); PF.task[id] = { id, kind: 'task', site, cat, title, cause, before, target, actual, st, prog, start: addMonths(today(), -2), due: addMonths(today(), due), owner, dept: '동부지사', proof, sample: true, at: now }; };
  const Tp = (plan, ...a) => { T(...a); const last = Object.values(PF.task).filter(x => /xdemo/.test(x.id)).pop(); if (last) last.plan = plan; };
  Tp('4-2', 'xdemo3', 'sub', '[4-2] 대근 비용 축소 — 지사 공용 대체인력 2명 풀 운영', '결원 · 휴가 대체를 연장근로 · 외부 대근으로 메움', -1400000, 1500000, 900000, 'doing', 55, 1, '예시 팀장', '');
  T('xdemo3', 'price', '재계약 단가 인상(최저임금 연동 조항 신설)', '인상조항 없음 · 2년째 단가 동결', -1400000, 2400000, 0, 'plan', 10, 2, '예시 지사장', '');
  Tp('4-1', 'xdemo2', 'ot', '[4-1] 미화 연장근무 월 36시간 → 12시간(사전승인제)', '오후 청소 동선 중복', 600000, 520000, 480000, 'verified', 100, -1, '예시 소장', '근태 11월 연장 12시간 · 급여대장');
  Tp('3-3', 'xdemo4', 'extra', '[3-3] 주차 정산 보조 추가업무 정식 청구', '계약 외 업무 무상 제공', 1200000, 600000, 600000, 'done', 100, 0, '예시 담당', '고객사 승인 메일 · 청구서');
  Tp('5-1', '', 'buy', '[5-1] 피복 · 소모품 지사 통합구매', '사업장별 개별 구매 단가 편차', 0, 300000, 0, 'doing', 40, 1, '예시 총무', '');
  Tp('5-3', '', 'route', '[5-3] 안정 사업장 사진 보고 · 점검 동선 재편', '같은 권역 반복 방문', 0, 250000, 180000, 'doing', 60, 1, '예시 팀장', '');
  Tp('3-7', 'xdemo3', 'struct', '[D등급] 업무량 기준 재산정 → 적정 인원 재제안', '견적 대비 인원 · 범위 초과', -1400000, 1200000, 0, 'plan', 5, 3, '예시 지사장', '');
  [['4-1', 'doing', '예시 지사장'], ['3-3', 'done', '예시 팀장'], ['3-4', 'doing', '예시 팀장'], ['4-2', 'doing', '예시 팀장'], ['5-1', 'doing', '예시 총무'], ['5-3', 'doing', '예시 팀장'], ['3-1', 'doing', '본사 결재'], ['4-8', 'na', '재무팀']].forEach(([no, st, owner]) => PF.plan['plan_' + no] = { id: 'plan_' + no, kind: 'plan', no, st, owner, due: addMonths(today(), 2), note: '예시', sample: true, at: now });
  [['xdemo1', 'spot', 3200000, '정비기간 경비 4명 × 5일(예시)'], ['xdemo4', 'rent', 450000, '무전기 · 차단기 대여(예시)'], ['xdemo2', 'clean', 1800000, '고소 유리창 · 특수청소(예시)'], ['xdemo1', 'svc', 300000, '월간 리포트 유료 옵션(예시)']].forEach(([site, prod, amt, note], k) => [0, 1, 2].forEach(m => { if (k > 1 && m) return; const id = 'sale_xdemo' + uid(); PF.sale[id] = { id, kind: 'sale', site, ym: addYm(end, -m), prod, amt: Math.round(amt * (1 - m * .1)), note, sample: true, at: now }; }));
  [['예시 가람공장 — 미화 제안', 'xdemo1', 'cross', ['cln'], 9500000, 'prop', '시설팀장 면담 · 견적 제출', ''], ['예시 라온물류 — 통합도급(보안 · 미화 · 시설)', 'xdemo4', 'fm', ['cln', 'fac'], 21000000, 'find', '업체 단일화 계획 확인', ''], ['예시 신규 수소공장 — 착공 단계 경비', '', 'newind', ['sec'], 14000000, 'nego', '현장소장 미팅', '에스텍시스템(예시)']].forEach(([name, site, type, jobs, amt, st, act, ref]) => { const id = 'opp_xdemo' + uid(); PF.opp[id] = { id, kind: 'opp', name, site, type, jobs, amt, st, act, ref, owner: '예시 지사장', next: addMonths(today(), 1), sample: true, at: now }; });
  /* 📋 단가표 · 근무자 명부 · 이 달 수기 입력(예시) — 가람공장(보안 6명) · 라온물류(보안 · 주차 8명) */
  const demoUp = (key, heads, roles, from) => {
    const y = +from.slice(0, 4), RC = insRates(CO_REF, y), items = [], add = (n, t, per) => { const amt = Math.round(roles.reduce((a, r) => a + per(r) * r.h, 0)); if (amt) items.push({ id: 'd' + t + items.length, n, t, amt }); };
    const P = r => { const w = rateOf(y).min, wage = w * r.paid, ot = w * .5 * r.night, leave = w * 8 * 15 / 12, basis = wage + ot + r.allow + leave; return { wage, ot, allow: r.allow, leave, basis, ret: basis / 12, meal: 200000 }; };
    add('기본급(주휴 포함)', 'wage', r => P(r).wage); add('야간수당', 'ot', r => P(r).ot); add('직책수당', 'allow', r => P(r).allow); add('연차수당', 'leave', r => P(r).leave); add('식대', 'meal', r => P(r).meal); add('퇴직충당금', 'ret', r => P(r).ret);
    add('국민연금', 'pen', r => P(r).basis * RC.pen / 100); add('건강보험', 'hea', r => P(r).basis * RC.hea / 100); add('노인장기요양보험', 'ltc', r => P(r).basis * RC.hea / 100 * RC.ltc / 100); add('고용보험', 'emp', r => P(r).basis * RC.emp / 100); add('산재보험', 'ind', r => P(r).basis * RC.ind / 100); add('임금채권부담금', 'wc', r => P(r).basis * RC.wc / 100); add('석면피해구제분담금', 'asb', r => P(r).basis * RC.asb / 100);
    add('피복 · 교육훈련비', 'wel', () => 25000); add('소모품 · 장비', 'exp', () => 12000);
    add('장애인고용부담금', 'dis', () => 38000);
    const cost = items.reduce((a, i) => a + i.amt, 0), ga = Math.round(cost * .05), pr = Math.round((cost + ga) * .045);
    items.push({ id: 'dga', n: '일반관리비', t: 'ga', amt: ga }, { id: 'dpr', n: '이윤', t: 'profit', amt: pr });
    PF.up['up_' + key + '_' + y] = { id: 'up_' + key + '_' + y, kind: 'up', site: key, year: y, from: y + '-01', co: '에스텍베스트', heads, leaveDays: 15, fee: 0, items, rates: {}, src: '예시 단가표', sample: true, at: now, by: '예시' };
  };
  const f0 = end.slice(0, 4) + '-01';
  demoUp('xdemo1', 6, [{ h: 1, paid: 244, night: 120, allow: 150000 }, { h: 5, paid: 244, night: 120, allow: 0 }], f0);
  demoUp('xdemo4', 8, [{ h: 2, paid: 226, night: 80, allow: 100000 }, { h: 6, paid: 226, night: 80, allow: 0 }], f0);
  const ago = (y, m) => isoD(new Date(parseD(today()).getFullYear() - y, parseD(today()).getMonth() - m, 3));
  const wk = (key, L) => { PF.wk['wk_' + key] = { id: 'wk_' + key, kind: 'wk', site: key, sample: true, at: now, list: L.map(([name, role, birth, hire, quit, emp65]) => ({ id: uid(), name, role, birth, hire, quit: quit || '', pay: '', emp65: emp65 == null ? null : emp65 })) }; };
  const endD = ymEnd(end);
  wk('xdemo1', [['예시 김조장', '조장', ago(63, 2), ago(6, 1)], ['예시 이대원', '대원', ago(58, 5), ago(3, 4)], ['예시 박대원', '대원', ago(67, 1), ago(1, 3)], ['예시 최대원', '대원', ago(61, 8), ago(2, 0)], ['예시 정대원', '대원', ago(45, 3), ago(0, 7), endD.slice(0, 8) + '20'], ['예시 한대원', '대원', ago(52, 9), ago(0, 3)]]);
  wk('xdemo4', [['예시 오반장', '반장', ago(64, 0), ago(8, 2)], ['예시 유반장', '반장', ago(59, 6), ago(4, 6)], ['예시 강요원', '요원', ago(66, 4), ago(0, 10)], ['예시 조요원', '요원', ago(62, 7), ago(5, 0)], ['예시 윤요원', '요원', ago(48, 2), ago(1, 9)], ['예시 장요원', '요원', ago(57, 11), ago(2, 6)], ['예시 임요원', '요원', ago(66, 0), ago(0, 5), null, true], ['예시 신요원', '요원', ago(39, 1), ago(0, 2)]]);
  /* 예시 연차 사용 기록 */
  { const W = PF.wk.wk_xdemo1 && PF.wk.wk_xdemo1.list; if (W && W.length) { const y = end.slice(0, 4); W[0].lu = [{ k: uid(), d: `${y}-05-12`, ym: `${y}-05`, n: 1, sub: 0, memo: '개인 휴가' }, { k: uid(), d: `${end}-07`, ym: end, n: 1, sub: 0, memo: '예시' }]; if (W[1]) W[1].lu = [{ k: uid(), ym: end, n: 1.5, sub: 95000, memo: '예시 · 대근 1일' }]; } }
  PF.ua[uaId('xdemo1', end)] = { id: uaId('xdemo1', end), kind: 'ua', site: 'xdemo1', ym: end, heads: '', revAdj: 0, ev: { leaveUse: 2 }, over: {}, extra: [{ n: '정기보수 셧다운 추가근무(예시)', k: 'ot', amt: 320000, bill: 480000 }], gains: [{ n: '고령자 고용지원금 귀속(예시)', g: 'dir', amt: 90000 }], memo: '예시', sample: true, at: now };
  /* 🗂 권역 · 기타 지정(예시) */
  PF.grp.grp_xdemo_z = { id: 'grp_xdemo_z', kind: 'grp', type: 'zone', name: '예시 울산 권역', parent: ou, sites: ['xdemo1', 'xdemo4'], sample: true, at: now };
  PF.grp.grp_xdemo_e = { id: 'grp_xdemo_e', kind: 'grp', type: 'etc', name: '예시 2027 재계약 대상', parent: '', sites: ['xdemo2', 'xdemo3'], sample: true, at: now };
  if (!PF.goal.goal_main) PF.goal.goal_main = { id: 'goal_main', kind: 'goal', sample: true, at: now, main: { phase: 'p1', lever: { price: { p1: 400000, p2: 600000, p3: 800000 }, labor: { p1: 500000, p2: 1000000, p3: 1500000 }, struct: { p1: 300000, p2: 600000, p3: 1000000 }, cost: { p1: 150000, p2: 300000, p3: 400000 }, route: { p1: 150000, p2: 150000, p3: 200000 } }, addon: { spot: 3000000, clean: 2000000, rent: 1000000, svc: 1000000, safety: 500000, etc: 0 }, addonTotal: 7500000 } };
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
