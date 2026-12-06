/* =====================================================================
 * 출력물 — 경영 손익보고서(Word·PDF·PPT) · 사업장 손익 명세서 · 재계약 협상 자료(Word·PDF)
 *          사업장별 손익표 · 손익개선 실적 · 위험 사업장·누수 목록(엑셀)
 *  Word는 에스텍 표준 머리글(「The Best Choice」) · 바닥글(쪽번호 · 제작자 서명)을 씁니다.
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const APPROVAL = ['담 당', '팀 장', '지사장', '대표이사'];
async function outBlocks(blocks, name, kind) {
  busy(true, kind === 'pdf' ? 'PDF 만드는 중…' : 'Word 만드는 중…');
  try {
    if (kind === 'pdf') await download(await blocksToPdf(blocks, name), name + '.pdf');
    else await download(await packDocx(blocksToDocx(blocks), name), name + '.docx');
    toast(kind === 'pdf' ? 'PDF를 만들었습니다' : 'Word 문서를 만들었습니다');
  } catch (e) { console.error(e); toast('만들지 못했습니다: ' + (e.message || e), 4500); }
  finally { busy(false); }
}
async function outSlides(S, name, kind) {
  busy(true, '발표자료 만드는 중…');
  try { if (kind === 'pdf') await download(await slidesToPdf(S, name), name + '.pdf'); else await download(await slidesToPptx(S, name), name + '.pptx'); toast('발표자료를 만들었습니다'); }
  catch (e) { console.error(e); toast('만들지 못했습니다: ' + (e.message || e), 4500); }
  finally { busy(false); }
}
const wn = v => won(v).replace('원', ''), mn = v => man(v);
const scopeName = F => F.ou ? (ouLabel(F.ou) || '선택 조직') : '에스텍 그룹 전체';
function trendPng(F, end, n = 12, w = 1000, h = 400) {
  const tr = trend(F, n, end);
  return chartPng('bar', { title: `최근 ${n}개월 매출 · 직접원가(원) · 영업이익률(%)`, labels: tr.map(x => ymShort(x.ym)), bars: [{ name: '매출', data: tr.map(x => x.rev), color: '#2A44D4' }, { name: '직접원가', data: tr.map(x => x.direct), color: '#9AA3B2' }], line: { name: '영업이익률', data: tr.map(x => x.live ? x.opR : null), color: '#E8750A', unit: '%' } }, w, h);
}
function plTableRows(P) {
  const row = (n, v, base) => [n, wn(v), pct(base ? v / base * 100 : null)];
  return [row('매출', P.rev, P.rev), row('직접인건비', P.lab, P.rev), row('법정부담·충당', P.leg, P.rev), row('현장 운영비', P.opx, P.rev), row('리스크·손실', P.risk, P.rev),
    { tot: true, cells: row('사업장 공헌이익', P.cm, P.rev) }, row('간접비 배부' + (P.ohEst ? '(일부 추정)' : ''), P.oh, P.rev), { tot: true, cells: row('영업이익', P.op, P.rev) }];
}

/* ---------- 1) 경영 손익보고서 ---------- */
function monthlyData(r, F) {
  const G = groupPL(r, F), rows = G.rows.filter(P => P.months).sort((a, b) => (a.opR ?? 999) - (b.opR ?? 999));
  const bad = rows.filter(P => ['loss', 'focus'].includes(P.cls));
  const tk = Object.values(PF.task).filter(t => t.st !== 'drop' && (!t.site || siteOk(SITE[t.site], F))), TS = taskSum(tk);
  return { G, T: G.T, rows, bad, tk, TS, al: ctAlerts(F, 120), end: r.to.slice(0, 7) };
}
function monthlyBlocks(r, F) {
  const D = monthlyData(r, F), T = D.T, t = TH();
  const B = [{ k: 'title', t: `${r.label} 경영 손익보고서`, approval: APPROVAL, sub: `${scopeName(F)} · 사업장별 · 고객사별 · 계약별 수익성 관리 (금액 단위 원 · 부가세 제외)` },
    { k: 'info', rows: [['보고 범위', scopeName(F), '기간', `${fmtDs(r.from)} ~ ${fmtDs(r.to)}`], ['손익 입력 사업장', `${nf(T.live)}곳 / 관리 ${nf(T.n)}곳`, '작성', `${whoAmI() || '-'} · ${fmtDs(kstNow())}`]] },
    { k: 'h', t: '1. 핵심 손익지표' },
    { k: 'table', head: ['구분', '금액(원)', '매출 대비'], rows: plTableRows(T), w: [2.2, 1.6, 1], align: ['', 'r', 'r'] },
    { k: 'box', title: '요약', items: [`영업이익률 ${pct(T.opR)} · 공헌이익률 ${pct(T.cmR)} · 인건비율(인건비+법정부담) ${pct(T.laborR)}`, `적자 ${T.cnt.loss}곳 · 집중관리 ${T.cnt.focus}곳 · 개선관리 ${T.cnt.improve}곳 · 정상 ${T.cnt.normal}곳`, `견적 대비 원가 ${T.estDiff == null ? '-' : (T.estDiff > 0 ? '+' : '') + pct(T.estDiff)} · 충원율 ${pct(T.fill)} · 대근 비용률 ${pct(T.subR)}`, `손익개선 실현 월 ${won(TS_ac(D))} (목표 ${won(D.TS.tg)}, 달성 ${pct(D.TS.rate)})`] },
    { k: 'img', src: trendPng(F, D.end), wIn: 6.6, ratio: .4 },
    { k: 'h', t: '2. 사업장별 손익 (이익률 낮은 순)' },
    { k: 'table', head: ['사업장', '분류', '매출', '직접원가', '공헌이익', '간접비', '영업이익', '이익률'], w: [2.1, .8, 1.1, 1.1, 1.1, .9, 1.1, .8], align: ['', 'c', 'r', 'r', 'r', 'r', 'r', 'r'], size: 15,
      rows: D.rows.map(P => [P.site.name, CLASS[P.cls].n, mn(P.rev), mn(P.direct), mn(P.cm), mn(P.oh), mn(P.op), pct(P.opR)]).concat([{ tot: true, cells: ['합계', '', mn(T.rev), mn(T.direct), mn(T.cm), mn(T.oh), mn(T.op), pct(T.opR)] }]) },
    { k: 'p', t: '금액 단위: 만원. 분류 — 적자: 영업이익 0 미만 · 집중관리: 이익률 ' + t.focus + '% 미만 · 개선관리: ' + t.focus + '~' + t.improve + '% · 정상: ' + t.improve + '% 이상', size: 16, color: C.gray },
    { k: 'h', t: '3. 위험 사업장 원인 분석' }];
  if (D.bad.length) D.bad.forEach(P => { const ca = causes(P); B.push({ k: 'h2', t: `${P.site.name} — ${CLASS[P.cls].n} (영업이익 ${won(P.op)}, ${pct(P.opR)})` }); B.push({ k: 'bullets', items: (ca.length ? ca.slice(0, 5).map(c => `${CAUSE_N[c.k]}: ${c.t}`) : ['계약(견적) 정보 입력 후 항목별 원인 분석 가능']).concat([`조치: ${CLASS[P.cls].act}`]) }); });
  else B.push({ k: 'p', t: '적자 · 집중관리 사업장이 없습니다.' });
  B.push({ k: 'h', t: '4. 인건비 · 인력운영' },
    { k: 'table', head: ['지표', '값', '기준'], w: [2.2, 1.2, 2.4], align: ['', 'r', ''], rows: [['인건비율(인건비+법정부담 ÷ 매출)', pct(T.laborR), '견적 인건비율 +' + t.laborUp + '%p 주의'], ['계약인원 충족률', pct(T.fill), t.fill + '% 미만 주의'], ['대체근무 비용률', pct(T.subR), t.sub + '% 초과 주의'], ['법정수당 비율', pct(T.otR), '연장·야간·휴일·연차'], ['입사 3개월 내 퇴사율', pct(T.q3R), t.q3 + '% 초과 주의'], ['결원 일수 · 대근 시간', `${nf(T.hr.vac)}일 · ${nf(T.hr.subH)}시간`, '']] },
    { k: 'h', t: '5. 손익개선 과제' },
    D.tk.length ? { k: 'table', head: ['과제', '사업장', '담당', '기한', '상태', '목표(월)', '실제(월)'], w: [2.4, 1.3, .9, .9, .7, 1, 1], align: ['', '', 'c', 'c', 'c', 'r', 'r'], size: 15, rows: D.tk.slice(0, 20).map(x => [x.title, (SITE[x.site] || {}).name || '공통', x.owner || '-', x.due ? fmtDs(x.due).slice(2) : '-', (TASK_ST[x.st] || [''])[0], wn(x.target), x.actual ? wn(x.actual) : '-']) } : { k: 'p', t: '등록한 개선과제가 없습니다.' },
    { k: 'h', t: '6. 계약 만료 · 재계약 (120일 이내)' },
    D.al.length ? { k: 'table', head: ['사업장', '만료일', '남은 일', '월 도급비', '인상조항'], w: [2.2, 1, .8, 1.2, 1.6], align: ['', 'c', 'c', 'r', ''], rows: D.al.map(a => [a.s.name, fmtDs(a.c.end), a.left < 0 ? '만료' : 'D-' + a.left, wn(a.c.fee), (ESC_K[a.c.esc] || '-').split('(')[0]]) } : { k: 'p', t: '120일 안에 끝나는 계약이 없습니다.' },
    { k: 'h', t: '7. 차기 중점 과제' },
    { k: 'bullets', items: nextActions(D) });
  return B;
}
const TS_ac = D => D.TS.ac;
function nextActions(D) {
  const out = [], T = D.T, t = TH();
  if (D.bad.length) out.push(`적자·집중관리 ${D.bad.length}곳 — 원인별 개선계획 등록, 개선이 어려우면 계약조건 재협상 · 운영방식 재검토`);
  if (D.al.length) out.push(`재계약 ${D.al.length}건 — 최저임금 ${pct(minUp(kstNow().getFullYear() + 1))} 인상분과 요율 변화를 반영한 적정 인상률 제시`);
  if (T.subR != null && T.subR > t.sub) out.push(`대체근무 비용률 ${pct(T.subR)} — 결원 원인 · 채용 소요기간 단축, 예비인력 풀 검토`);
  if (T.q3R != null && T.q3R > t.q3) out.push(`입사 3개월 내 퇴사율 ${pct(T.q3R)} — 신규 입사자 정착관리 · 교육 강화`);
  if (T.estDiff != null && T.estDiff > t.estUp) out.push(`견적 대비 원가 +${pct(T.estDiff)} — 견적 기준(인원 · 시간 · 요율)과 실제 운영 차이 점검`);
  if (T.ohEst) out.push('간접비 일부가 추정 배부 — 지사 · 본사 간접비를 「🧾 비용·간접비」에 입력해 정확도 확보');
  if (!out.length) out.push('수익성 유지 · 우수 사업장 운영 방식 공유 · 추가매출(부가서비스) 발굴');
  return out;
}
function monthlySlides(r, F) {
  const D = monthlyData(r, F), TT = D.T, S = []; let no = 1;
  S.push([Rc(0, 0, SLW, SLH, '0C2350'), Im(SLW * .5, .4, SLW * .47, SLH - .8, ASSET.hero, { contain: true }), Rc(.7, 1.3, .14, 1.5, C.green), T(1.0, 1.15, 6.4, .5, `${APP.org} · ${scopeName(F)}`, { size: 15, color: 'B9C3EC' }),
    T(1.0, 1.65, 6.0, 1.5, `${r.label}\n경영 손익보고`, { size: 28, bold: true, color: 'FFFFFF' }), T(1.0, 3.35, 6.2, .5, `( ${fmtDs(r.from)} ~ ${fmtDs(r.to)} )`, { size: 14, color: 'D7DEFF' }),
    Im(1.0, 5.4, 1.15, 1.15, ASSET.icon), T(2.3, 5.5, 5, .5, APP.name, { size: 14, bold: true, color: 'FFFFFF' }), T(2.3, 5.9, 5.2, .5, '사업장별 · 고객사별 · 계약별 수익성 관리', { size: 12, color: 'B9C3EC' })]);
  const kp = [['영업이익률', pct(TT.opR), `영업이익 ${mn(TT.op)}`, C.navy], ['총매출', mn(TT.rev), `${TT.live}곳`, '2A44D4'], ['공헌이익', mn(TT.cm), `공헌이익률 ${pct(TT.cmR)}`, C.green], ['인건비율', pct(TT.laborR), `견적 대비 ${TT.estDiff == null ? '-' : pct(TT.estDiff)}`, '7A2E8E'], ['적자·집중', `${TT.cnt.loss}·${TT.cnt.focus}`, `개선관리 ${TT.cnt.improve}`, 'C0392B']];
  const s2 = slideBase('1. 핵심 손익지표', ++no, r.label);
  kp.forEach((k, i) => { const x = .45 + i * 2.5; s2.push(Rc(x, 1.15, 2.35, 1.35, i ? 'FFFFFF' : k[3], { line: i ? 'DCE3F3' : undefined, r: .12 }), T(x + .15, 1.2, 2.1, .35, k[0], { size: 11, color: i ? C.gray : 'D7DEFF', bold: true }), T(x + .15, 1.5, 2.1, .6, k[1], { size: 22, bold: true, color: i ? k[3] : 'FFFFFF' }), T(x + .15, 2.08, 2.1, .35, k[2], { size: 10, color: i ? C.gray : 'D7DEFF' })); });
  s2.push(Im(.45, 2.7, 7.6, 3.05, trendPng(F, D.end, 12, 1000, 400)), Tb(8.3, 2.7, 4.6, tblRows(['구분', '금액(만원)', '비율'], plTableRows(TT).map(x => (x.tot ? x.cells : x)).map(x => [x[0], mn(+String(x[1]).replace(/[^0-9\-−]/g, '').replace('−', '-')), x[2]]), { align: ['', 'r', 'r'] }), [2.0, 1.4, 1.2], { size: 10 }));
  S.push(s2);
  const top = D.rows.slice(0, 14);
  S.push(slideBase('2. 사업장별 손익 (이익률 낮은 순)', ++no, r.label).concat([Tb(.45, 1.1, 12.45, tblRows(['사업장', '분류', '매출', '직접원가', '공헌이익', '간접비', '영업이익', '이익률'], top.map(P => [P.site.name, CLASS[P.cls].n, mn(P.rev), mn(P.direct), mn(P.cm), mn(P.oh), mn(P.op), pct(P.opR)]), { align: ['', 'c', 'r', 'r', 'r', 'r', 'r', 'r'] }), [3.2, 1, 1.4, 1.4, 1.4, 1.2, 1.4, 1.05], { size: 10 })]));
  const bad = D.bad.slice(0, 4);
  S.push(slideBase('3. 위험 사업장 원인 · 조치', ++no, r.label).concat(bad.length ? bad.flatMap((P, i) => { const x = .45 + (i % 2) * 6.3, y = 1.1 + Math.floor(i / 2) * 2.85, ca = causes(P).slice(0, 4); return [Rc(x, y, 6.1, 2.7, 'FFFFFF', { line: 'DCE3F3', r: .1 }), Rc(x, y, .1, 2.7, CLASS[P.cls].c.replace('#', '')), T(x + .25, y + .08, 5.7, .4, `${P.site.name} — ${CLASS[P.cls].n} (${pct(P.opR)})`, { size: 13, bold: true, color: C.navy }), T(x + .25, y + .5, 5.7, 2.1, ca.map(c => `• ${CAUSE_N[c.k]}: ${c.t}`).concat([`▶ ${CLASS[P.cls].act}`]).join('\n'), { size: 10.5, color: C.ink })]; }) : [T(.45, 1.3, 12, .6, '✔ 적자 · 집중관리 사업장이 없습니다', { size: 16, color: C.green, bold: true })]));
  S.push(slideBase('4. 손익개선 과제 · 재계약', ++no, r.label).concat([
    T(.45, 1.05, 6.2, .4, `■ 개선과제 ${D.TS.n}건 · 실현 월 ${mn(D.TS.ac)} / 목표 ${mn(D.TS.tg)} (${pct(D.TS.rate)})`, { size: 12.5, bold: true, color: C.greenD }),
    D.tk.length ? Tb(.45, 1.45, 6.3, tblRows(['과제', '상태', '목표', '실제'], D.tk.slice(0, 9).map(x => [x.title, (TASK_ST[x.st] || [''])[0], mn(x.target), x.actual ? mn(x.actual) : '-']), { align: ['', 'c', 'r', 'r'] }), [3.6, .8, .95, .95], { size: 9.5 }) : T(.45, 1.5, 6, .4, '등록한 과제 없음', { size: 11, color: C.gray }),
    T(6.95, 1.05, 6, .4, `■ 계약 만료 · 재계약 ${D.al.length}건(120일)`, { size: 12.5, bold: true, color: C.greenD }),
    D.al.length ? Tb(6.95, 1.45, 5.95, tblRows(['사업장', '만료', '월 도급비'], D.al.slice(0, 9).map(a => [a.s.name, a.left < 0 ? '만료' : 'D-' + a.left, mn(a.c.fee)]), { align: ['', 'c', 'r'] }), [3.3, 1.1, 1.55], { size: 9.5 }) : T(6.95, 1.5, 5, .4, '해당 없음', { size: 11, color: C.gray }),
    T(.45, 5.55, 12.4, 1.2, nextActions(D).slice(0, 3).map(x => '▶ ' + x).join('\n'), { size: 11, color: C.ink })]));
  return S;
}
function outMonthly(r, F, fm) { const name = `${fileStamp()}_${safeName(scopeName(F))}_${safeName(r.label)}_경영손익보고서`; if (fm === 'pptx') return outSlides(monthlySlides(r, F), name, 'pptx'); return outBlocks(monthlyBlocks(r, F), name, fm); }

/* ---------- 2) 사업장 손익 명세서 ---------- */
function sitePlBlocks(key, r) {
  const s = SITE[key], P = plRange(key, r), ct = ctOf(key), ca = causes(P), fl = kpiFlags(P), ms = monthsIn(r);
  const B = [{ k: 'title', t: `사업장 손익 명세서`, approval: APPROVAL.slice(0, 3), sub: `${s.name} · ${siteOrgLabel(s)} · ${r.label}` },
    { k: 'info', rows: [['사업장', s.name, '소속', siteOrgLabel(s)], ['업종', s.jobs.map(j => (JOBS[j] || {}).n || j).join(' · '), '기간', `${fmtDs(r.from)} ~ ${fmtDs(r.to)} (${P.months}개월 입력)`], ['계약', ct ? `${fmtDs(ct.start)} ~ ${fmtDs(ct.end)} · ${nf(ct.heads)}명` : '미등록', '월 도급비', ct ? won(ct.fee) : '-'], ['분류', CLASS[P.cls].n, '작성', `${whoAmI() || '-'} · ${fmtDs(kstNow())}`]] },
    { k: 'h', t: '1. 손익 요약' }, { k: 'table', head: ['구분', '금액(원)', '매출 대비'], rows: plTableRows(P), w: [2.2, 1.6, 1], align: ['', 'r', 'r'] },
    P.estC ? { k: 'box', title: '계약(견적) 대비', items: [`견적 직접원가 ${won(P.estC)} → 실제 ${won(P.direct)} (${P.estDiff > 0 ? '+' : ''}${pct(P.estDiff)})`, `인건비율 실제 ${pct(P.laborR)} · 견적 ${pct(P.estLaborR)}`] } : { k: 'p', t: '계약(견적) 정보가 없어 견적 대비 분석을 하지 않았습니다.', color: C.gray },
    { k: 'h', t: '2. 항목별 내역' },
    { k: 'table', head: ['구분', '항목', '금액(원)', '매출 대비'], w: [1.2, 2.6, 1.4, 1], align: ['', '', 'r', 'r'], size: 16, rows: PL_GROUPS.flatMap(g => [{ cat: `${g.n} 합계 ${won(g.k === 'rev' ? P.rev : P[g.k])}` }].concat(g.items.map(([k, n]) => [g.n, n, wn(P.G[g.k][k] || 0), pct(P.rev ? (P.G[g.k][k] || 0) / P.rev * 100 : null)]))) },
    { k: 'h', t: '3. 월별 추이' },
    { k: 'table', head: ['월', '매출', '직접원가', '공헌이익', '간접비', '영업이익', '이익률', '상태'], w: [.8, 1.1, 1.1, 1.1, .9, 1.1, .8, .7], align: ['c', 'r', 'r', 'r', 'r', 'r', 'r', 'c'], size: 16, rows: ms.map(m => { const Q = plRange(key, periodRange('m', m + '-01')), x = PF.m[mid(key, m)]; return Q.months ? [ymShort(m), mn(Q.rev), mn(Q.direct), mn(Q.cm), mn(Q.oh), mn(Q.op), pct(Q.opR), x.st === 'closed' ? '마감' : '작성'] : [ymShort(m), '-', '-', '-', '-', '-', '-', '-']; }) },
    { k: 'h', t: '4. 경보 · 원인' },
    { k: 'bullets', items: (fl.length ? fl.map(f => `[${f.lv > 1 ? '경보' : '주의'}] ${f.n} ${f.v}`) : ['경보 없음']).concat(ca.slice(0, 5).map(c => `${CAUSE_N[c.k]}: ${c.t}`)) },
    { k: 'h', t: '5. 인력 지표' },
    { k: 'table', head: ['실투입(평균)', '충원율', '결원일', '대근(h)', '연장(h)', '입사', '퇴사', '조기퇴사'], w: [1, 1, .8, .8, .8, .7, .7, .8], align: ['r', 'r', 'r', 'r', 'r', 'r', 'r', 'r'], rows: [[nf(P.hr.heads, 1), pct(P.fill), nf(P.hr.vac), nf(P.hr.subH), nf(P.hr.otH), nf(P.hr.join), nf(P.hr.quit), nf(P.hr.quit3)]] }];
  const memo = ms.map(m => PF.m[mid(key, m)]).filter(x => x && x.memo).map(x => `${ymShort(x.ym)} ${x.memo}`);
  if (memo.length) B.push({ k: 'h', t: '6. 메모' }, { k: 'bullets', items: memo });
  return B;
}
function outSitePl(key, r, fm) { return outBlocks(sitePlBlocks(key, r), `${fileStamp()}_${safeName(SITE[key].name)}_${safeName(r.label)}_사업장손익명세서`, fm); }

/* ---------- 3) 재계약 협상 자료 ---------- */
function negoBlocks(key, hide) {
  const s = SITE[key], ct = ctOf(key) || {}, y = kstNow().getFullYear() + 1, R = raiseCalc(key, { year: y, link: 85, opxUp: 2.5, margin: TH().targetMargin }), r0 = rateOf(y - 1), r1 = rateOf(y);
  const B = [{ k: 'title', t: `${y}년 용역계약 단가 조정 요청`, sub: `${s.name} 귀중 · ${UI.manager && UI.manager.org ? UI.manager.org : APP.branch}` },
    { k: 'info', rows: [['계약 사업장', s.name, '현 계약기간', ct.start ? `${fmtDs(ct.start)} ~ ${fmtDs(ct.end)}` : '-'], ['계약 인원', ct.heads ? nf(ct.heads) + '명' : '-', '현 월 계약금액', ct.fee ? won(ct.fee) + '(VAT 별도)' : '-']] },
    { k: 'h', t: '1. 단가 조정이 필요한 이유' },
    { k: 'bullets', items: [`${y}년 최저임금이 시간급 ${nf(r0.min)}원에서 ${nf(r1.min)}원으로 ${pct(minUp(y))} 인상됩니다(고용노동부 고시).`, `사업주 부담 법정 요율(국민연금 · 건강 · 장기요양 · 고용 · 산재 · 퇴직충당)이 ${nf(legPct(r0), 2)}%에서 ${nf(legPct(r1), 2)}%로 바뀝니다.`, '용역 원가의 대부분이 최저임금에 연동된 인건비와 법정부담금이어서, 인상분을 반영하지 않으면 동일한 인원 · 근무 품질을 유지하기 어렵습니다.'] },
    { k: 'h', t: '2. 법정 요율 비교(사업주 부담)' },
    { k: 'table', head: ['항목', `${y - 1}년`, `${y}년`], w: [2.4, 1.2, 1.2], align: ['', 'r', 'r'], rows: Object.entries(RATE_N).map(([k, [n, u]]) => [n, k === 'min' ? nf(r0[k]) + '원' : nf(r0[k], 3) + '%', k === 'min' ? nf(r1[k]) + '원' : nf(r1[k], 3) + '%']) }];
  if (R) {
    B.push({ k: 'h', t: '3. 월 원가 변동(최근 3개월 평균 기준)' },
      { k: 'table', head: ['구분', '현재', `${y}년 예상`, '증감'], w: [2.2, 1.3, 1.3, 1.2], align: ['', 'r', 'r', 'r'], rows: [['인건비', wn(R.P.lab / R.m), wn(R.lab1), wn(R.lab1 - R.P.lab / R.m)], ['법정부담 · 퇴직충당', wn(R.P.leg / R.m), wn(R.leg1), wn(R.leg1 - R.P.leg / R.m)], ['운영비(피복 · 장비 · 소모품 등)', wn(R.P.opx / R.m), wn(R.opx1), wn(R.opx1 - R.P.opx / R.m)], { tot: true, cells: ['원가 증가 합계', '', '', wn(R.lab1 + R.leg1 + R.opx1 - (R.P.lab + R.P.leg + R.P.opx) / R.m)] }] },
      { k: 'h', t: '4. 요청 단가' },
      { k: 'box', title: '단가 조정 요청', items: hide ? [`월 계약금액 ${won(R.cur)} → ${won(R.cur * (1 + Math.max(R.keep || 0, 0) / 100))} (원가 증가분 반영, +${pct(Math.max(R.keep || 0, 0))})`, '인원 · 근무형태 · 업무범위는 현행 유지 기준이며, 변경 시 별도 협의합니다.'] : [`원가 증가분만 반영: +${pct(R.keep)} (월 ${won(R.cur * (1 + (R.keep || 0) / 100))})`, `적정 이익률(${nf(TH().targetMargin, 1)}%) 확보: +${pct(R.up)} (월 ${won(R.need)})`, `현재 영업이익률 ${pct(R.curOpR)}`] });
  } else B.push({ k: 'p', t: '최근 3개월 손익 자료가 없어 원가 변동 계산을 생략했습니다. 「🏢 사업장 손익」 입력 후 다시 만드세요.', color: C.gray });
  B.push({ k: 'h', t: '5. 협의 사항' }, { k: 'bullets', items: [`인상 반영 방식: ${ESC_K[ct.esc] || '협의'} — 다음 계약부터 최저임금 · 법정요율 연동 조항 반영 제안`, '추가 업무(행사 · 특별근무 · 대청소 등)는 사전 승인 후 별도 정산', '대금 지급일은 급여 지급일 이전으로 조정 요청'] });
  return B;
}
function outNego(key, fm, hide) { return outBlocks(negoBlocks(key, hide), `${fileStamp()}_${safeName(SITE[key].name)}_재계약_단가조정_요청`, fm); }

/* ---------- 4) 엑셀 ---------- */
async function outPlXlsx(r, F) {
  busy(true, '엑셀 만드는 중…');
  try {
    const wb = new ExcelJS.Workbook(), G = groupPL(r, F), rows = G.rows.filter(P => P.months).sort((a, b) => (a.opR ?? 999) - (b.opR ?? 999));
    const ws = wb.addWorksheet('사업장별 손익'); const items = PL_GROUPS.flatMap(g => g.items.map(([k, n]) => [g.k, k, n]));
    const head = ['사업장', '조직', '분류', '입력 월수'].concat(items.map(x => x[2]), ['매출', '직접원가', '공헌이익', '간접비', '영업이익', '공헌이익률(%)', '영업이익률(%)', '인건비율(%)', '견적 대비 원가(%)', '충원율(%)', '대근 비용률(%)', '조기퇴사율(%)']);
    xlTitle(ws, `${r.label} 사업장별 손익표`, `${scopeName(F)} · ${APP.name} · 원 · 부가세 제외 · ${fmtDs(kstNow())}`, head.length); xlHead(ws, 4, head);
    const r1 = v => v == null ? '' : Math.round(v * 10) / 10;
    rows.forEach((P, i) => xlRow(ws, 5 + i, [P.site.name, siteOrgLabel(P.site), CLASS[P.cls].n, P.months].concat(items.map(([g, k]) => Math.round(P.G[g][k] || 0)), [Math.round(P.rev), Math.round(P.direct), Math.round(P.cm), Math.round(P.oh), Math.round(P.op), r1(P.cmR), r1(P.opR), r1(P.laborR), r1(P.estDiff), r1(P.fill), r1(P.subR), r1(P.q3R)]), { center: [2, 3] }));
    const T = G.T; xlRow(ws, 5 + rows.length, ['합계', '', '', ''].concat(items.map(([g, k]) => Math.round(T.G[g][k] || 0)), [Math.round(T.rev), Math.round(T.direct), Math.round(T.cm), Math.round(T.oh), Math.round(T.op), r1(T.cmR), r1(T.opR), r1(T.laborR), r1(T.estDiff), r1(T.fill), r1(T.subR), r1(T.q3R)]), { bold: true, fill: XL.tot });
    ws.columns.forEach((c, i) => c.width = i === 0 ? 26 : i === 1 ? 22 : 13); ws.views = [{ state: 'frozen', xSplit: 1, ySplit: 4 }];
    const w2 = wb.addWorksheet('월별 추이'), tr = trend(F, 12, r.to.slice(0, 7)); xlTitle(w2, '최근 12개월 손익 추이', scopeName(F), 9);
    xlHead(w2, 4, ['월', '사업장 수', '매출', '직접원가', '공헌이익', '간접비', '영업이익', '영업이익률(%)', '적자 사업장']);
    tr.forEach((x, i) => xlRow(w2, 5 + i, [ymLabel(x.ym), x.live, Math.round(x.rev), Math.round(x.direct), Math.round(x.cm), Math.round(x.oh), Math.round(x.op), r1(x.opR), x.cnt.loss], { center: [0] })); w2.columns.forEach(c => c.width = 15);
    const w3 = wb.addWorksheet('계약'); xlTitle(w3, '계약 목록', scopeName(F), 10); xlHead(w3, 4, ['사업장', '상태', '시작', '종료', '계약인원', '월 도급비', '견적 직접원가', '견적 이익률(%)', '인상조항', '최근 인상률(%)']);
    Object.values(PF.ct).filter(c => SITE[c.site] && siteOk(SITE[c.site], F)).forEach((c, i) => xlRow(w3, 5 + i, [SITE[c.site].name, (CT_ST[c.st] || CT_ST.active)[0], c.start || '', c.end || '', +c.heads || 0, +c.fee || 0, ctEstCost(c), c.fee ? r1((c.fee - ctEstCost(c)) / c.fee * 100) : '', ESC_K[c.esc] || '', c.raise == null ? '' : +c.raise])); w3.columns.forEach((c, i) => c.width = i ? 14 : 26);
    await xlSave(wb, `${fileStamp()}_${safeName(scopeName(F))}_${safeName(r.label)}_사업장별손익표.xlsx`); toast('엑셀을 만들었습니다');
  } catch (e) { console.error(e); toast('만들지 못했습니다: ' + (e.message || e)); } finally { busy(false); }
}
async function outTaskXlsx(F) {
  busy(true, '엑셀 만드는 중…');
  try {
    const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('손익개선 실적'), list = Object.values(PF.task).filter(t => !t.site || siteOk(SITE[t.site], { ou: F.ou }));
    const head = ['과제', '사업장', '분류', '효과 구분', '원인', '개선 전 월 이익', '목표(월)', '실제(월)', '달성률(%)', '연간 환산', '담당', '실행 부서', '시작', '완료 예정', '상태', '진행률(%)', '지연 사유', '증빙'];
    xlTitle(ws, '손익개선 과제 실적', `${scopeName(F)} · ${fmtDs(kstNow())}`, head.length); xlHead(ws, 4, head);
    list.forEach((t, i) => { const c = TASK_CAT[t.cat] || ['기타', 'cost']; xlRow(ws, 5 + i, [t.title, (SITE[t.site] || {}).name || '공통', c[0], c[1] === 'rev' ? '추가매출' : c[1] === 'cash' ? '현금흐름' : '비용 감소', t.cause || '', +t.before || 0, +t.target || 0, +t.actual || 0, t.target && t.actual ? Math.round(t.actual / t.target * 1000) / 10 : '', t.st === 'verified' ? (+t.actual || 0) * (t.once ? 1 : 12) : '', t.owner || '', t.dept || '', t.start || '', t.due || '', (TASK_ST[t.st] || [''])[0], +t.prog || 0, t.delay || '', t.proof || '']); });
    const S = taskSum(list); xlRow(ws, 6 + list.length, ['합계', '', '', '', '', '', S.tg, S.ac, S.rate == null ? '' : Math.round(S.rate * 10) / 10, S.yr], { bold: true, fill: XL.tot });
    ws.columns.forEach((c, i) => c.width = i === 0 ? 34 : i === 4 || i === 17 ? 30 : 13);
    await xlSave(wb, `${fileStamp()}_손익개선_과제실적.xlsx`); toast('엑셀을 만들었습니다');
  } catch (e) { console.error(e); toast('만들지 못했습니다: ' + (e.message || e)); } finally { busy(false); }
}
async function outRiskXlsx(r, F) {
  busy(true, '엑셀 만드는 중…');
  try {
    const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('위험 사업장'), G = groupPL(r, F), bad = G.rows.filter(P => ['loss', 'focus', 'improve'].includes(P.cls)).sort((a, b) => a.opR - b.opR);
    xlTitle(ws, `${r.label} 위험 사업장`, scopeName(F), 8); xlHead(ws, 4, ['사업장', '분류', '매출', '영업이익', '이익률(%)', '경보', '원인', '조치']);
    bad.forEach((P, i) => xlRow(ws, 5 + i, [P.site.name, CLASS[P.cls].n, Math.round(P.rev), Math.round(P.op), Math.round(P.opR * 10) / 10, kpiFlags(P).map(f => `${f.n} ${f.v}`).join(' / '), causes(P).slice(0, 4).map(c => `${CAUSE_N[c.k]}: ${c.t}`).join('\n'), CLASS[P.cls].act]));
    ws.columns.forEach((c, i) => c.width = [26, 10, 14, 14, 10, 34, 60, 30][i]);
    const w2 = wb.addWorksheet('누수 기록'); xlTitle(w2, '매출 · 비용 누수 기록', scopeName(F), 6); xlHead(w2, 4, ['일자', '사업장', '유형', '내용', '금액', '상태']);
    Object.values(PF.leak).filter(x => !x.site || siteOk(SITE[x.site], F)).forEach((x, i) => xlRow(w2, 5 + i, [x.d, (SITE[x.site] || {}).name || '공통', (LEAK_K[x.type] || [''])[0], x.desc, +x.amt || 0, { found: '발견', fix: '조치', back: '회수·청구' }[x.st] || '']));
    w2.columns.forEach((c, i) => c.width = [12, 24, 12, 50, 14, 10][i]);
    await xlSave(wb, `${fileStamp()}_${safeName(r.label)}_위험사업장_누수.xlsx`); toast('엑셀을 만들었습니다');
  } catch (e) { console.error(e); toast('만들지 못했습니다: ' + (e.message || e)); } finally { busy(false); }
}
