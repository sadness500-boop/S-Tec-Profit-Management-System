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
  const bad = rows.filter(P => ['loss', 'D'].includes(P.cls));
  const tk = Object.values(PF.task).filter(t => t.st !== 'drop' && (!t.site || siteOk(SITE[t.site], F))), TS = taskSum(tk);
  return { G, T: G.T, rows, bad, tk, TS, al: ctAlerts(F, 120), end: r.to.slice(0, 7) };
}
function monthlyBlocks(r, F) {
  const D = monthlyData(r, F), T = D.T, t = TH();
  const B = [{ k: 'title', t: `${r.label} 경영 손익보고서`, approval: APPROVAL, sub: `${scopeName(F)} · 사업장별 · 고객사별 · 계약별 수익성 관리 (금액 단위 원 · 부가세 제외)` },
    { k: 'info', rows: [['보고 범위', scopeName(F), '기간', `${fmtDs(r.from)} ~ ${fmtDs(r.to)}`], ['손익 입력 사업장', `${nf(T.live)}곳 / 관리 ${nf(T.n)}곳`, '작성', `${whoAmI() || '-'} · ${fmtDs(kstNow())}`]] },
    { k: 'h', t: '1. 핵심 손익지표' },
    { k: 'table', head: ['구분', '금액(원)', '매출 대비'], rows: plTableRows(T), w: [2.2, 1.6, 1], align: ['', 'r', 'r'] },
    { k: 'box', title: '요약', items: [`영업이익률 ${pct(T.opR)} · 공헌이익률 ${pct(T.cmR)} · 인건비율(인건비+법정부담) ${pct(T.laborR)}`, `적자 ${T.cnt.loss}곳 · D등급 ${T.cnt.D}곳 · C등급 ${T.cnt.C}곳 · B등급 ${T.cnt.B}곳 · A등급 ${T.cnt.A}곳`, `견적 대비 원가 ${T.estDiff == null ? '-' : (T.estDiff > 0 ? '+' : '') + pct(T.estDiff)} · 충원율 ${pct(T.fill)} · 대근 비용률 ${pct(T.subR)}`, `손익개선 실현 월 ${won(TS_ac(D))} (목표 ${won(D.TS.tg)}, 달성 ${pct(D.TS.rate)})`] },
    { k: 'img', src: trendPng(F, D.end), wIn: 6.6, ratio: .4 },
    { k: 'h', t: '2. 사업장별 손익 (이익률 낮은 순)' },
    { k: 'table', head: ['사업장', '분류', '매출', '직접원가', '공헌이익', '간접비', '영업이익', '이익률'], w: [2.1, .8, 1.1, 1.1, 1.1, .9, 1.1, .8], align: ['', 'c', 'r', 'r', 'r', 'r', 'r', 'r'], size: 15,
      rows: D.rows.map(P => [P.site.name, CLASS[P.cls].n, mn(P.rev), mn(P.direct), mn(P.cm), mn(P.oh), mn(P.op), pct(P.opR)]).concat([{ tot: true, cells: ['합계', '', mn(T.rev), mn(T.direct), mn(T.cm), mn(T.oh), mn(T.op), pct(T.opR)] }]) },
    { k: 'p', t: '금액 단위: 만원. 등급 — 적자: 영업이익 0 미만 · D: 이익률 ' + t.gD + '% 미만 · C: ' + t.gD + '~' + t.gC + '% · B: ' + t.gC + '~' + t.gB + '% · A: ' + t.gB + '% 이상', size: 16, color: C.gray },
    { k: 'h', t: '3. 위험 사업장 원인 분석' }];
  if (D.bad.length) D.bad.forEach(P => { const ca = causes(P); B.push({ k: 'h2', t: `${P.site.name} — ${CLASS[P.cls].n} (영업이익 ${won(P.op)}, ${pct(P.opR)})` }); B.push({ k: 'bullets', items: (ca.length ? ca.slice(0, 5).map(c => `${CAUSE_N[c.k]}: ${c.t}`) : ['계약(견적) 정보 입력 후 항목별 원인 분석 가능']).concat([`조치: ${CLASS[P.cls].act}`]) }); });
  else B.push({ k: 'p', t: '적자 · D등급 사업장이 없습니다.' });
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
  if (D.bad.length) out.push(`적자 · D등급 ${D.bad.length}곳 — 업무량 기준 재산정 → 단가 재협상 → 인원 재배치, 안 되면 대체 수주 후 단계적 정리`);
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
    const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('위험 사업장'), G = groupPL(r, F), bad = G.rows.filter(P => CLS_BAD.includes(P.cls)).sort((a, b) => a.opR - b.opR);
    xlTitle(ws, `${r.label} 위험 사업장`, scopeName(F), 8); xlHead(ws, 4, ['사업장', '등급', '매출', '영업이익', '이익률(%)', '경보', '원인', '처방']);
    bad.forEach((P, i) => xlRow(ws, 5 + i, [P.site.name, CLASS[P.cls].n, Math.round(P.rev), Math.round(P.op), Math.round(P.opR * 10) / 10, kpiFlags(P).map(f => `${f.n} ${f.v}`).join(' / '), causes(P).slice(0, 4).map(c => `${CAUSE_N[c.k]}: ${c.t}`).join('\n'), GRADE_RX[P.cls].join(' → ')]));
    ws.columns.forEach((c, i) => c.width = [26, 10, 14, 14, 10, 34, 60, 30][i]);
    const w2 = wb.addWorksheet('누수 기록'); xlTitle(w2, '매출 · 비용 누수 기록', scopeName(F), 6); xlHead(w2, 4, ['일자', '사업장', '유형', '내용', '금액', '상태']);
    Object.values(PF.leak).filter(x => !x.site || siteOk(SITE[x.site], F)).forEach((x, i) => xlRow(w2, 5 + i, [x.d, (SITE[x.site] || {}).name || '공통', (LEAK_K[x.type] || [''])[0], x.desc, +x.amt || 0, { found: '발견', fix: '조치', back: '회수·청구' }[x.st] || '']));
    w2.columns.forEach((c, i) => c.width = [12, 24, 12, 50, 14, 10][i]);
    const w3 = wb.addWorksheet('해약 조기경보'); xlTitle(w3, '해약 조기경보 · 정례 면담', scopeName(F), 6); xlHead(w3, 4, ['사업장', '신호 수', '신호', '지사장 방문', '마지막 면담', '표준 조항']);
    ewAlerts(F).forEach((a, i) => xlRow(w3, 5 + i, [a.s.name, a.n, a.sig.join(' · '), a.visit ? '대상' : '', a.c.meet || '기록 없음', `${clauseCov(a.c).n}/${CLAUSES.length}`]));
    w3.columns.forEach((c, i) => c.width = [26, 9, 50, 11, 13, 10][i]);
    await xlSave(wb, `${fileStamp()}_${safeName(r.label)}_위험사업장_누수.xlsx`); toast('엑셀을 만들었습니다');
  } catch (e) { console.error(e); toast('만들지 못했습니다: ' + (e.message || e)); } finally { busy(false); }
}

/* =====================================================================
 * 4) 손익개선 실행계획 보고서 — 등급 분포 · 7대 레버 목표/실적 · 실행 우선순위 · 방안 진행 · 해약 조기경보 · 부가수익 · 영업 기회
 * ===================================================================== */
function planData(r, F) {
  const G = groupPL(r, F), T = G.T, gl = GOAL(), act = leverActual(), ph = gl.phase || 'p1', phN = (PHASES.find(p => p[0] === ph) || PHASES[0])[1];
  const tgt = k => +((gl.lever[k] || {})[ph]) || 0, ad = addonSum(r, F), ew = ewAlerts(F), opps = Object.values(PF.opp).filter(o => !o.site || !SITE[o.site] || siteOk(SITE[o.site], F));
  const cnt = { todo: 0, doing: 0, done: 0, na: 0 }; PLAN_LIB.forEach(p => cnt[planOf(p.no).st || 'todo']++);
  const bad = G.rows.filter(P => CLS_BAD.includes(P.cls)).sort((a, b) => (a.opR ?? 0) - (b.opR ?? 0));
  return { G, T, gl, act, ph, phN, tgt, ad, ew, opps, cnt, bad, sumT: LEVERS.reduce((a, l) => a + tgt(l.k), 0), sumR: LEVERS.reduce((a, l) => a + act[l.k].real, 0) };
}
function planBlocks(r, F) {
  const D = planData(r, F), T = D.T, mon = Math.max(1, D.ad.months);
  const B = [{ k: 'title', t: `${r.label} 손익개선 실행계획`, approval: APPROVAL, sub: `${scopeName(F)} · 사업장 등급 · 7대 손익 레버 · 실행 우선순위 · 손실 예방 · 영업 수익화` },
    { k: 'info', rows: [['보고 범위', scopeName(F), '기간', `${fmtDs(r.from)} ~ ${fmtDs(r.to)}`], ['현재 단계', `손익 개선 ${D.phN}`, '작성', `${whoAmI() || '-'} · ${fmtDs(kstNow())}`]] },
    { k: 'box', title: '요약', items: [`영업이익률 ${pct(T.opR)} · 인건비율 ${pct(T.laborR)} · 손익 입력 ${nf(T.live)}곳`, `등급 — A ${T.cnt.A} · B ${T.cnt.B} · C ${T.cnt.C} · D ${T.cnt.D} · 적자 ${T.cnt.loss}곳`, `7대 레버 ${D.phN} 목표 월 ${won(D.sumT)} · 실현 월 ${won(D.sumR)} (${pct(D.sumT ? D.sumR / D.sumT * 100 : null)})`, `방안 40가지 — 완료 ${D.cnt.done} · 진행 ${D.cnt.doing} · 미착수 ${D.cnt.todo}`, `해약 조기경보 방문 대상 ${D.ew.filter(a => a.visit).length}곳 · 부가수익 월 평균 ${won(D.ad.tot / mon)}${D.gl.addonTotal ? ` (목표 ${won(D.gl.addonTotal)})` : ''}`] },
    { k: 'h', t: '1. 사업장 등급과 처방' },
    { k: 'table', head: ['등급', '기준', '사업장 수', '처방'], rows: ['A', 'B', 'C', 'D', 'loss'].map(k => [CLASS[k].n, gradeRange(k), `${T.cnt[k]}곳`, GRADE_RX[k].join(' → ')]), w: [.8, 1.2, .8, 4] },
    { k: 'h', t: '2. 적자 · D · C등급 사업장' },
    D.bad.length ? { k: 'table', head: ['사업장', '등급', '이익률', '주요 원인', '조기경보 · 조항'], rows: D.bad.slice(0, 20).map(P => { const ct = ctOf(P.key), cv = ct ? clauseCov(ct) : null; return [P.site.name, CLASS[P.cls].n, pct(P.opR), causes(P).slice(0, 2).map(c => CAUSE_N[c.k]).join(' · ') || '-', ct ? `신호 ${ewCount(ct)} · 조항 ${cv.n}/${cv.of}` : '계약 미등록']; }), w: [1.7, .7, .7, 2.2, 1.4] } : { k: 'p', t: '해당 사업장이 없습니다.' },
    { k: 'h', t: `3. 7대 손익 레버 — 목표 · 실현 (현재 ${D.phN})` },
    ...((D.gl.kpi && Object.keys(D.gl.kpi).length) ? [{ k: 'table', head: ['전략 KPI', '1차', '2차', '3차', '현재 실적'], rows: KPI_GOAL.map(([k, n]) => [n].concat(PHASES.map(([pk]) => { const v = (D.gl.kpi[k] || {})[pk]; return v == null ? '-' : v + '%'; }), [pct(D.T[k])])), w: [1.4, .8, .8, .8, .9] }] : []),
    { k: 'table', head: ['레버', '실행 내용', '1차', '2차', '3차', '과제', '실현(월)'], rows: LEVERS.map(l => [l.n, l.d].concat(PHASES.map(([pk]) => won(+((D.gl.lever[l.k] || {})[pk]) || 0)), [`${D.act[l.k].n}건`, won(D.act[l.k].real)])).concat([[LEVER_OTHER.n, LEVER_OTHER.d, '-', '-', '-', `${D.act.etc.n}건`, won(D.act.etc.real)]]), w: [1.1, 2.2, .7, .7, .7, .5, .8] },
    { k: 'h', t: '4. 실행 우선순위' },
    { k: 'table', head: ['시기', '주관', '목표', '과제(상태)'], rows: Object.entries(WHEN).map(([w, v]) => [v[0], v[2], v[3], PLAN_CORE.filter(c => c.when === w).map(c => '★ ' + c.n).concat(PLAN_LIB.filter(p => p.when === w).map(p => `${p.no} ${p.n}(${PLAN_ST[planOf(p.no).st || 'todo'][0]})`)).join(', ')]), w: [.8, 1.1, 1.1, 4] },
    { k: 'h', t: '5. 방안 진행 현황 (진행 · 완료)' },
    (() => { const xs = PLAN_LIB.filter(p => ['doing', 'done'].includes(planOf(p.no).st)); return xs.length ? { k: 'table', head: ['번호', '방안', '상태', '담당 · 기한', '메모'], rows: xs.map(p => { const o = planOf(p.no); return [p.no, p.n, PLAN_ST[o.st][0], `${o.owner || ''}${o.due ? ' · ' + fmtDs(o.due) : ''}`, o.note || '']; }), w: [.5, 2, .6, 1.4, 2.5] } : { k: 'p', t: '진행 중인 방안이 아직 없습니다 — 「🧭 개선 방안」에서 상태를 바꿉니다.' }; })(),
    { k: 'h', t: '6. 해약 조기경보 · 정례 면담' },
    D.ew.length ? { k: 'table', head: ['사업장', '신호', '내용', '마지막 면담'], rows: D.ew.slice(0, 20).map(a => [a.s.name, `${a.n}개${a.visit ? ' — 지사장 방문' : ''}`, a.sig.join(' · ') || '-', a.meet == null ? '기록 없음' : `${a.meet}일 전`]), w: [1.6, 1.2, 2.6, 1.1] } : { k: 'p', t: '조기경보 대상이 없습니다.' },
    { k: 'h', t: '7. 부가수익 · 영업 기회' },
    { k: 'table', head: ['상품', '월 목표', '실적(월 평균)', '달성률'], rows: ADDON.map(a => { const tg = +D.gl.addon[a.k] || 0, v = (D.ad.by[a.k] || 0) / mon; return [a.n, won(tg), won(v), tg ? pct(v / tg * 100) : '-']; }), w: [2, 1.4, 1.4, 1] },
    D.opps.length ? { k: 'table', head: ['기회', '유형', '단계', '예상 월매출', '다음 조치'], rows: D.opps.slice(0, 20).map(o => [o.name, (OPP_T[o.type] || OPP_T.etc)[0], (OPP_ST[o.st] || OPP_ST.find)[0], won(o.amt), `${o.next ? fmtDs(o.next) + ' ' : ''}${o.act || ''}`]), w: [2, 1.3, .7, 1, 1.8] } : { k: 'p', t: '등록한 영업 기회가 없습니다.' },
    { k: 'p', t: '금액은 원(부가세 제외). 방안 기대효과는 지사 월 계약고 기준 추정치이며 사업장별 손익 집계 후 바꿉니다. 근로자의 법적 권리는 그대로 두고 운영 방식으로 줄이는 방안만 포함했습니다.', size: 16, color: C.gray }];
  return B;
}
function planSlides(r, F) {
  const D = planData(r, F), TT = D.T, S = []; let no = 1, mon = Math.max(1, D.ad.months);
  S.push([Rc(0, 0, SLW, SLH, '0C2350'), Im(SLW * .5, .4, SLW * .47, SLH - .8, ASSET.hero, { contain: true }), Rc(.7, 1.3, .14, 1.5, C.green), T(1.0, 1.15, 6.4, .5, `${APP.org} · ${scopeName(F)}`, { size: 15, color: 'B9C3EC' }),
    T(1.0, 1.65, 6.0, 1.5, `${r.label}\n손익개선 실행계획`, { size: 28, bold: true, color: 'FFFFFF' }), T(1.0, 3.35, 6.2, .5, `현재 단계: 손익 개선 ${D.phN}`, { size: 14, color: 'D7DEFF' }),
    Im(1.0, 5.4, 1.15, 1.15, ASSET.icon), T(2.3, 5.5, 5, .5, APP.name, { size: 14, bold: true, color: 'FFFFFF' }), T(2.3, 5.9, 5.2, .5, '등급 · 레버 · 우선순위 · 손실 예방 · 영업 수익화', { size: 12, color: 'B9C3EC' })]);
  const kp = [['영업이익률', pct(TT.opR), `인건비율 ${pct(TT.laborR)}`, C.navy], [`${D.phN} 목표(월)`, mn(D.sumT), '7대 레버 합계', '2A44D4'], ['실현(월)', mn(D.sumR), `달성 ${pct(D.sumT ? D.sumR / D.sumT * 100 : null)}`, C.green], ['방안 완료 · 진행', `${D.cnt.done} · ${D.cnt.doing}`, `40가지 중`, '7A2E8E'], ['조기경보 방문', `${D.ew.filter(a => a.visit).length}곳`, `부가수익 월 ${mn(D.ad.tot / mon)}`, 'B3261E']];
  const s2 = slideBase('1. 요약 · 사업장 등급', ++no, r.label);
  kp.forEach((k, i) => { const x = .45 + i * 2.5; s2.push(Rc(x, 1.15, 2.35, 1.35, i ? 'FFFFFF' : k[3], { line: i ? 'DCE3F3' : undefined, r: .12 }), T(x + .15, 1.2, 2.1, .35, k[0], { size: 11, color: i ? C.gray : 'D7DEFF', bold: true }), T(x + .15, 1.55, 2.1, .5, k[1], { size: 20, bold: true, color: i ? (k[3].length === 6 ? k[3] : C.navy) : 'FFFFFF' }), T(x + .15, 2.05, 2.1, .35, k[2], { size: 10, color: i ? C.gray : 'D7DEFF' })); });
  s2.push(Tb(.45, 2.75, 12.45, tblRows(['등급', '기준', '사업장', '처방'], ['A', 'B', 'C', 'D', 'loss'].map(k => [CLASS[k].n, gradeRange(k), `${TT.cnt[k]}곳`, GRADE_RX[k].join(' → ')])), [1.2, 1.8, 1, 8.45], { size: 10.5 }));
  S.push(s2);
  S.push(slideBase(`2. 7대 손익 레버 — 목표 · 실현 (${D.phN})`, ++no, r.label).concat([Tb(.45, 1.15, 12.45, tblRows(['레버', '실행 내용', '1차', '2차', '3차', '과제', '실현(월)'], LEVERS.map(l => [l.n, l.d].concat(PHASES.map(([pk]) => mn(+((D.gl.lever[l.k] || {})[pk]) || 0)), [`${D.act[l.k].n}건`, mn(D.act[l.k].real)]))), [2, 5.05, 1, 1, 1, .9, 1.5], { size: 11 })]));
  S.push(slideBase('3. 실행 우선순위', ++no, r.label).concat([Tb(.45, 1.15, 12.45, tblRows(['시기', '주관 · 목표', '과제(상태)'], Object.entries(WHEN).map(([w, v]) => [v[0], `${v[2]}\n${v[3]}`, PLAN_CORE.filter(c => c.when === w).map(c => '★ ' + c.n).concat(PLAN_LIB.filter(p => p.when === w).map(p => `${p.no} ${p.n}(${PLAN_ST[planOf(p.no).st || 'todo'][0]})`)).join(' · ')])), [1.2, 2.4, 8.85], { size: 9.5 })]));
  const bad = D.bad.slice(0, 10);
  S.push(slideBase('4. 적자 · D · C등급 사업장과 해약 조기경보', ++no, r.label).concat([
    bad.length ? Tb(.45, 1.15, 7.4, tblRows(['사업장', '등급', '이익률', '주요 원인'], bad.map(P => [P.site.name, CLASS[P.cls].n, pct(P.opR), causes(P).slice(0, 2).map(c => CAUSE_N[c.k]).join(' · ') || '-'])), [2.6, .9, 1, 2.9], { size: 10 }) : T(.45, 1.2, 7, .4, '해당 사업장 없음', { size: 12, color: C.gray }),
    D.ew.length ? Tb(8.05, 1.15, 4.85, tblRows(['사업장', '신호', '면담'], D.ew.slice(0, 10).map(a => [a.s.name, `${a.n}${a.visit ? ' 방문' : ''}`, a.meet == null ? '없음' : a.meet + '일'])), [2.5, 1.15, 1.2], { size: 10 }) : T(8.05, 1.2, 4.8, .4, '조기경보 대상 없음', { size: 12, color: C.gray })]));
  S.push(slideBase('5. 부가수익 · 영업 기회', ++no, r.label).concat([
    Tb(.45, 1.15, 6.1, tblRows(['상품', '월 목표', '실적', '달성'], ADDON.map(a => { const tg = +D.gl.addon[a.k] || 0, v = (D.ad.by[a.k] || 0) / mon; return [a.n, mn(tg), mn(v), tg ? pct(v / tg * 100) : '-']; })), [2.4, 1.2, 1.2, 1.3], { size: 10.5 }),
    D.opps.length ? Tb(6.75, 1.15, 6.15, tblRows(['기회', '단계', '월매출'], D.opps.slice(0, 10).map(o => [o.name, (OPP_ST[o.st] || OPP_ST.find)[0], mn(o.amt)])), [3.6, 1.1, 1.45], { size: 10 }) : T(6.75, 1.2, 6, .4, '등록한 영업 기회 없음', { size: 12, color: C.gray })]));
  return S;
}
function outPlan(r, F, fm) { const name = `${fileStamp()}_${safeName(scopeName(F))}_${safeName(r.label)}_손익개선_실행계획`; if (fm === 'pptx') return outSlides(planSlides(r, F), name, 'pptx'); return outBlocks(planBlocks(r, F), name, fm); }
async function outPlanXlsx(r, F) {
  busy(true, '엑셀 만드는 중…');
  try {
    const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('방안 진행');
    const head = ['번호', '영역', '방안', '내용', '기대효과(월)', '효과 메모', '난이도', '시기', '상태', '담당', '기한', '연결 과제', '실현(월)', '메모'];
    xlTitle(ws, '손익개선 방안 40가지 — 진행 현황', `${scopeName(F)} · ${fmtDs(kstNow())}`, head.length); xlHead(ws, 4, head);
    PLAN_LIB.forEach((p, i) => { const o = planOf(p.no), tk = tasksOfPlan(p.no); xlRow(ws, 5 + i, [p.no, PLAN_AREA[p.area][0], p.n, p.d, p.eff || '', p.effT || '', p.lv, WHEN[p.when][0], PLAN_ST[o.st || 'todo'][0], o.owner || '', o.due || '', tk.length, tk.reduce((a, t) => a + (['done', 'verified'].includes(t.st) ? +t.actual || 0 : 0), 0), o.note || '']); });
    ws.columns.forEach((c, i) => c.width = [7, 16, 26, 60, 12, 26, 7, 10, 9, 14, 11, 9, 12, 30][i]);
    const w2 = wb.addWorksheet('레버 목표'); xlTitle(w2, '7대 손익 레버 — 단계별 목표 · 실현', scopeName(F), 7); xlHead(w2, 4, ['레버', '실행 내용', '1차 목표', '2차 목표', '3차 목표', '과제 수', '실현(월)']);
    const gl = GOAL(), act = leverActual(); LEVERS.concat([LEVER_OTHER]).forEach((l, i) => xlRow(w2, 5 + i, [l.n, l.d].concat(PHASES.map(([pk]) => +((gl.lever[l.k] || {})[pk]) || 0), [act[l.k].n, act[l.k].real])));
    w2.columns.forEach((c, i) => c.width = [18, 50, 13, 13, 13, 9, 13][i]);
    const w3 = wb.addWorksheet('부가수익'); xlTitle(w3, `${r.label} 부가수익 기록`, scopeName(F), 5); xlHead(w3, 4, ['월', '사업장', '상품', '내용', '금액']);
    Object.values(PF.sale).filter(x => monthsIn(r).includes(x.ym)).forEach((x, i) => xlRow(w3, 5 + i, [x.ym, (SITE[x.site] || {}).name || '공통', (ADDON.find(a => a.k === x.prod) || {}).n || x.prod, x.note || '', +x.amt || 0]));
    w3.columns.forEach((c, i) => c.width = [10, 26, 16, 40, 14][i]);
    const w4 = wb.addWorksheet('영업 기회'); xlTitle(w4, '영업 기회 파이프라인', scopeName(F), 9); xlHead(w4, 4, ['기회', '기존 고객', '유형', '직종', '예상 월매출', '단계', '담당', '다음 조치일', '소개처']);
    Object.values(PF.opp).forEach((o, i) => xlRow(w4, 5 + i, [o.name, (SITE[o.site] || {}).name || '신규', (OPP_T[o.type] || OPP_T.etc)[0], (o.jobs || []).map(j => (JOBS[j] || {}).s || j).join('·'), +o.amt || 0, (OPP_ST[o.st] || OPP_ST.find)[0], o.owner || '', o.next || '', o.ref || '']));
    w4.columns.forEach((c, i) => c.width = [30, 22, 18, 12, 14, 10, 12, 12, 16][i]);
    await xlSave(wb, `${fileStamp()}_손익개선_방안_영업수익화.xlsx`); toast('엑셀을 만들었습니다');
  } catch (e) { console.error(e); toast('만들지 못했습니다: ' + (e.message || e)); } finally { busy(false); }
}
