/* =====================================================================
 * 간편 손익 — 엑셀 2종
 *  · 간소화: 직종 시트(계약단가 | 운영원가 | 차이 · 사유) + 관리손익 요약 + 월별 손익
 *  · 요율반영 상세: 관리손익 총괄 · 월별 · 항목별차이 · 계약/운영원가표 · 인원별 원가 · 적용기준
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const EZX = { navy: 'FF0B1F8A', green: 'FF1B7A34', soft: 'FFF3F5F9', yel: 'FFFFF7D6', red: 'FFC0392B', org: 'FFE8750A', gray: 'FF6B7280' };
function ezxStyle(ws) { ws.eachRow((r, ri) => r.eachCell(c => { if (!c.font || !c.font.name) c.font = Object.assign({ name: W_FONT, size: 10 }, c.font || {}); if (ri > 3 && c.value != null && c.value !== '') { if (!c.border || !c.border.top) ezxBox(c); if (typeof c.value === 'number' && c.value < 0 && !(c.font.color && c.font.color.argb && c.font.color.argb !== 'FF000000')) ezxFont(c, { color: { argb: EZC.minus } }); } })); ws.pageSetup = { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 } }; ws.views = (ws.views && ws.views.length ? ws.views : [{}]).map(v => Object.assign({}, v, { showGridLines: false })); ws.headerFooter = { oddFooter: '&L&8S-Tec Profit Management System&R&8Designed & Developed by Rat Rae Choi · &P / &N' }; }
function ezxHead(ws, r, vals, fill) { const row = ws.getRow(r); vals.forEach((v, i) => { const c = row.getCell(i + 1); c.value = v; c.font = { name: W_FONT, size: 10, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fill || EZX.navy } }; c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; c.border = { top: { style: 'thin', color: { argb: 'FFD0D5E0' } }, bottom: { style: 'thin', color: { argb: 'FFD0D5E0' } }, left: { style: 'thin', color: { argb: 'FFD0D5E0' } }, right: { style: 'thin', color: { argb: 'FFD0D5E0' } } }; }); row.height = 32; return row; }
function ezxRow(ws, r, vals, o = {}) { const row = ws.getRow(r); vals.forEach((v, i) => { const c = row.getCell(i + 1); c.value = v === '' ? null : v; c.font = { name: W_FONT, size: 10, bold: !!o.bold, color: o.color ? { argb: o.color } : undefined }; if (typeof v === 'number') c.numFmt = o.pct && o.pct.includes(i) ? '0.0%' : '#,##0;[Red]-#,##0'; if (o.fill) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: o.fill } }; c.border = { bottom: { style: 'hair', color: { argb: 'FFD0D5E0' } } }; if (o.wrap && o.wrap.includes(i)) c.alignment = { wrapText: true, vertical: 'top' }; }); return row; }
function ezxTitle(ws, t, sub, span) { ws.getCell(1, 1).value = t; ws.getCell(1, 1).font = { name: W_FONT, size: 15, bold: true, color: { argb: EZX.navy } }; ws.getCell(2, 1).value = sub; ws.getCell(2, 1).font = { name: W_FONT, size: 9, color: { argb: EZX.gray } }; if (span > 1) { ws.mergeCells(1, 1, 1, span); ws.mergeCells(2, 1, 2, span); } ws.getRow(1).height = 26; }
const ezxR = v => Math.round(+v || 0);
/* 관리손익 전환 항목(계약 − 운영) — 직종별 */
function ezBreak(R, V, t) {
  const g = { pen: 0, pay: 0, std: 0, ins: 0, oth: 0 }, co = (ezUp(R.key, R.y) || {}).co || coNameOf(SITE[R.key]), STD = coStd(co, R.y);
  t.rows.forEach(z => { const d = z.cT - z.oT, r = z.r; if (r.kind === 'pen') g.pen += d; else if (r.sec === 'dir') g.pay += d; else if (r.sec === 'ind') g.ins += d; else if (r.sec === 'exp' && /피복|교육|위험/.test(r.label)) g.std += d; else g.oth += d; });
  return g;
}
function ezSummary(R) {
  return ezViews(R).map(v => { const t = ezViewTable(R, v, EZ.ym || `${R.y}-01`), fee = t.cc.reduce((a, x) => a + (+x.col.fee || 0) * x.h, 0), cT = t.rows.reduce((a, z) => a + z.cT, 0), oT = t.rows.reduce((a, z) => a + z.oT, 0), heads = t.cc.reduce((a, x) => a + x.h, 0);
    const ga = (v.tb.gaRate || 0) / 100 * oT; return { v, t, fee, cT, oT, heads, prof: fee - oT, ga, br: ezBreak(R, v, t) }; });
}
/* 직종 시트 — 계약단가 | 운영원가 | 차이 · 사유 */
/* 시인성 — 색 · 글씨 */
const EZC = { hdrC: 'FF1F3864', hdrO: 'FF2E75B6', hdrD: 'FF44546A', hdrW: 'FF595959', blue: 'FF0000FF', chg: 'FFFFFF99', sub: 'FFF2F2F2', tot: 'FFD9E1F2', prof: 'FFE2EFDA', grp: 'FFDDEBF7', plus: 'FF1B7A34', plusF: 'FFE2EFDA', minus: 'FFC00000', minusF: 'FFFCE4D6', gray: 'FF595959', name: 'FFFFF2CC', line: 'FFBFC7D5' };
const ezxFill = (c, argb) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } }; };
const ezxFont = (c, o) => { c.font = Object.assign({ name: W_FONT, size: 10 }, c.font || {}, o); };
const ezxBox = c => { const t = { style: 'thin', color: { argb: EZC.line } }; c.border = { top: t, bottom: t, left: t, right: t }; };
/* 차이 칸 — + 초록 · − 빨강 */
function ezxDiff(c) { const v = +c.value || 0; if (Math.abs(v) < 1) { ezxFont(c, { color: { argb: 'FF9AA3B8' } }); return; } if (v > 0) { ezxFont(c, { color: { argb: EZC.plus }, bold: true }); ezxFill(c, EZC.plusF); } else { ezxFont(c, { color: { argb: EZC.minus }, bold: true }); ezxFill(c, EZC.minusF); } }
/* 근무자 이름 — 그 달 근무한 사람(중간 입퇴사는 날짜) */
function ezNames(R, tb, col, ym) {
  const s = `${ym}-01`, e = ymEnd(ym), L = ezPeople(R.key).filter(p => p.tb === tb.id && p.col === col.c && ezFrac(p, ym) > 0).sort((a, b) => String(a.hire || '').localeCompare(String(b.hire || '')));
  const nm = L.map(p => { const h = [p.hire || '', p.from || ''].sort().pop(); return p.name + (h && h > s ? `(${+h.slice(5, 7)}.${+h.slice(8)}~)` : '') + (p.quit && p.quit < e ? `(~${+p.quit.slice(5, 7)}.${+p.quit.slice(8)})` : ''); });
  const M = R.months.find(m => m.ym === ym), S = M && M.cols[tb.id + '|' + col.c], vc = S ? S.vc : 0;
  if (vc > 0.05) nm.push(`결원 ${nf(vc, vc % 1 ? 1 : 0)}`);
  return nm;
}
/* 직종 시트 — 계약단가 | 운영원가 | 차이 · 사유 */
function ezxCompareSheet(ws, R, V, t, startRow) {
  const cc = t.cc, n = cc.length, W = 3 + n + 1 + 1 + n + 1 + 2, oc0 = 3 + n + 1; let r = startRow;
  const cA = i => 4 + i, cAT = 4 + n, oB = oc0 + 1, oA = i => oc0 + 2 + i, oAT = oc0 + 2 + n, cD = oAT + 1, cW = cD + 1;
  /* 근무자 이름 줄 */
  const names = cc.map(x => ezNames(R, V.tb, x.col, t.M.ym)), mx = Math.max(1, ...names.map(x => x.length));
  const nr = ws.getRow(r); nr.getCell(2).value = `근무자(${+t.M.ym.slice(5)}월)`; nr.getCell(3).value = '성명'; nr.getCell(oB).value = '성명';
  cc.forEach((x, i) => { [cA(i), oA(i)].forEach(k => { const c = nr.getCell(k); c.value = names[i].join('\n') || '(명부 없음)'; c.alignment = { wrapText: true, horizontal: 'center', vertical: 'middle' }; ezxFill(c, EZC.name); ezxFont(c, { bold: true, color: { argb: 'FF1F3864' }, size: 9 }); ezxBox(c); }); });
  [2, 3, oB].forEach(k => { const c = nr.getCell(k); ezxFill(c, EZC.hdrC); ezxFont(c, { bold: true, color: { argb: 'FFFFFFFF' } }); c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; });
  nr.height = Math.min(160, 16 + mx * 13); r++;
  /* 머리줄 — 계약(남색) · 운영(파랑) · 차이(회청) */
  const h1 = ['구분', '항목', '계약단가\n기준', ...cc.map(x => `${x.col.label}\n(${nf(x.h)}명)`), '월 합계', '운영원가\n기준', ...cc.map(x => `${x.col.label}\n(1인 평균)`), '월 합계', '차이(월)\n계약 − 운영', '차이 사유 / 기준'];
  const hr = ezxHead(ws, r++, h1, EZC.hdrC); for (let k = oB; k <= oAT; k++) ezxFill(hr.getCell(k), EZC.hdrO); ezxFill(hr.getCell(cD), EZC.hdrD); ezxFill(hr.getCell(cW), EZC.hdrW); hr.height = 36;
  const co = (ezUp(R.key, R.y) || {}).co || coNameOf(SITE[R.key]), RA = insRates(co, R.y);
  const paint = (row, z) => { /* 계약 숫자 파랑, 다른 운영 칸 노랑 */
    for (let i = 0; i < n; i++) { const a = row.getCell(cA(i)); if (typeof a.value === 'number' && a.value) ezxFont(a, { color: { argb: EZC.blue } }); const o = row.getCell(oA(i)); if (z && Math.abs((z.c[i] || 0) - (z.o[i] || 0)) >= 1) { ezxFill(o, EZC.chg); ezxFont(o, { color: { argb: EZC.blue }, bold: true }); } }
    const tC = row.getCell(cAT), tO = row.getCell(oAT); ezxFont(tC, { bold: true }); ezxFont(tO, { bold: true }); if (z && Math.abs(z.cT - z.oT) >= 1) ezxFill(tO, EZC.chg);
    ezxDiff(row.getCell(cD)); const w = row.getCell(cW); ezxFont(w, { color: { argb: EZC.gray }, size: 9 }); w.alignment = { wrapText: true, vertical: 'middle' };
    for (let k = 1; k <= W; k++) ezxBox(row.getCell(k)); };
  const basic = [['인원(명)', cc.map(x => x.h), cc.map(x => +(x.S.n + x.S.vc).toFixed(2))], ['월 근로시간', cc.map(x => +x.col.hrs || ''), cc.map(x => +x.col.hrs || '')], ['통상시급', cc.map(x => ezxR(x.col.tong) || ''), cc.map(x => ezxR(x.S.tong || ezPersonCost(R.key, R.y, V.tb, x.col, null, t.M.ym).tong))]];
  basic.forEach(([lab, a, b], i) => { const row = ezxRow(ws, r++, [i ? '' : '기본', lab, '', ...a, i ? '' : cc.reduce((s, x) => s + x.h, 0), '', ...b, i ? '' : +cc.reduce((s, x) => s + x.S.n + x.S.vc, 0).toFixed(2), '', i === 2 ? '운영 = 수당 조정 반영 평균' : '']); paint(row, { c: a.map(v => +v || 0), o: b.map(v => +v || 0), cT: 0, oT: 0 }); row.getCell(cD).value = null; });
  const secN = { dir: '급여', ind: '보험', exp: '경비' }, rateTxt = z => z.r.rate ? z.r.rate / 100 : '';
  const opRate = z => ({ hea: RA.hea, ltc: RA.ltc, pen: RA.pen, emp: RA.emp })[z.r.kind];
  ['dir', 'ind', 'exp'].forEach(sc => { const L = t.rows.filter(z => z.r.sec === sc); if (!L.length) return;
    L.forEach((z, i) => { const row = ezxRow(ws, r++, [i ? '' : secN[sc], z.r.label, rateTxt(z), ...z.c.map(ezxR), ezxR(z.cT), opRate(z) != null ? opRate(z) / 100 : '', ...z.o.map(ezxR), ezxR(z.oT), ezxR(z.cT - z.oT), ezWhy(R, V, z)]);
      [3, oB].forEach(k => { const c = row.getCell(k); if (typeof c.value === 'number' && c.value < 1) { c.numFmt = '0.000%'; ezxFont(c, { color: { argb: EZC.blue } }); } });
      const rc = row.getCell(3).value, ro = row.getCell(oB).value; if (typeof rc === 'number' && typeof ro === 'number' && Math.abs(rc - ro) > 1e-7) { ezxFill(row.getCell(oB), EZC.chg); ezxFont(row.getCell(oB), { bold: true, color: { argb: EZC.blue } }); }
      paint(row, z); ezxFont(row.getCell(1), { bold: true, color: { argb: 'FF1F3864' } }); });
    const sumC = cc.map((x, i) => ezxR(L.reduce((a, z) => a + z.c[i], 0))), sumO = cc.map((x, i) => ezxR(L.reduce((a, z) => a + z.o[i], 0)));
    const row = ezxRow(ws, r++, ['', `${secN[sc]} 소계`, '', ...sumC, ezxR(L.reduce((a, z) => a + z.cT, 0)), '', ...sumO, ezxR(L.reduce((a, z) => a + z.oT, 0)), ezxR(L.reduce((a, z) => a + z.cT - z.oT, 0)), ''], { bold: true, fill: EZC.sub });
    for (let k = 1; k <= W; k++) ezxBox(row.getCell(k)); ezxDiff(row.getCell(cD)); });
  const dc = cc.map((x, i) => t.rows.reduce((a, z) => a + z.c[i], 0)), dop = cc.map((x, i) => t.rows.reduce((a, z) => a + z.o[i], 0)), cT = t.rows.reduce((a, z) => a + z.cT, 0), oT = t.rows.reduce((a, z) => a + z.oT, 0), fee = cc.reduce((a, x) => a + x.col.fee * x.h, 0), ga = (V.tb.gaRate || 0) / 100;
  const fin = (vals, fill, o = {}) => { const row = ezxRow(ws, r++, vals, { bold: o.bold !== false, fill }); for (let k = 1; k <= W; k++) ezxBox(row.getCell(k)); const w = row.getCell(cW); ezxFont(w, { color: { argb: EZC.gray }, size: 9, bold: false }); return row; };
  let row = fin(['손익', '직접원가 합계', '', ...dc.map(ezxR), ezxR(cT), '', ...dop.map(ezxR), ezxR(oT), ezxR(cT - oT), '계약 − 운영 = 손익으로 바뀐 금액'], EZC.tot); ezxDiff(row.getCell(cD));
  row = fin(['', '일반관리비', ga || '', ...dc.map(v => ezxR(v * ga)), ezxR(cT * ga), ga || '', ...dop.map(v => ezxR(v * ga)), ezxR(oT * ga), '', '관리손익에 포함'], null, { bold: false }); row.getCell(3).numFmt = '0.0%'; row.getCell(oB).numFmt = '0.0%';
  fin(['', '견적금액', '', ...cc.map(x => x.col.fee), fee, '', ...cc.map(x => x.col.fee), fee, '', '천원 미만 절사'], EZC.tot);
  row = fin(['', '관리손익', '', ...cc.map((x, i) => ezxR(x.col.fee - dc[i])), ezxR(fee - cT), '', ...cc.map((x, i) => ezxR(x.col.fee - dop[i])), ezxR(fee - oT), ezxR((fee - oT) - (fee - cT)), '견적금액 − 직접원가'], EZC.prof);
  for (let k = 4; k <= oAT; k++) { const c = row.getCell(k); if (typeof c.value === 'number' && c.value < 0) ezxFont(c, { color: { argb: EZC.minus } }); } ezxFont(row.getCell(oAT), { size: 11 }); ezxDiff(row.getCell(cD));
  const pr = fin(['', '관리손익률', '', ...cc.map((x, i) => (x.col.fee - dc[i]) / (x.col.fee || 1)), (fee - cT) / (fee || 1), '', ...cc.map((x, i) => (x.col.fee - dop[i]) / (x.col.fee || 1)), (fee - oT) / (fee || 1), '', ''], EZC.prof);
  pr.eachCell(c => { if (typeof c.value === 'number') { c.numFmt = '0.0%'; if (c.value < 0) ezxFont(c, { color: { argb: EZC.minus } }); } });
  ws.getColumn(1).width = 7; ws.getColumn(2).width = 18; ws.getColumn(3).width = 10; for (let k = 4; k <= W; k++) ws.getColumn(k).width = 13; ws.getColumn(oB).width = 10; ws.getColumn(cD).width = 14; ws.getColumn(W).width = 40;
  return r;
}
/* 소계 줄 — 다음 틱에 차이 색(행 값이 써진 뒤) */
function ezxSubDiff(ws, r, NC) { (ws._ezSub = ws._ezSub || []).push([r, NC]); }
function ezxSubPaint(ws) { (ws._ezSub || []).forEach(([r, NC]) => { const row = ws.getRow(r); for (let k = 1; k <= NC; k++) ezxBox(row.getCell(k)); [5, 6].forEach(k => ezxDiff(row.getCell(k))); for (let k = 8; k < NC; k++) ezxDiff(row.getCell(k)); }); }
/* 월별 근무자 명단 — 근무지 × 1~12월 */
function ezxNamesSheet(wb, R) {
  const ws = wb.addWorksheet('월별 근무자'); ezxTitle(ws, `${R.y}년 ${SITE[R.key].name} 월별 근무자`, '인원양식의 입사일 · 퇴사일 기준 — 바뀐 달은 노란색, (6.16~) 입사 · (~6.15) 퇴사, 결원은 빨간 글씨', 14);
  const hr = ezxHead(ws, 4, ['직종 · 근무지 · 직무', '단가표 인원', ...R.months.map(m => `${+m.ym.slice(5)}월`)], EZC.hdrC); hr.height = 24;
  let r = 5; R.T.forEach(tb => tb.cols.forEach(col => { const row = ws.getRow(r++); row.getCell(1).value = `${col.part} · ${col.label}`; row.getCell(2).value = +col.heads; let prev = null, mx = 1;
    R.months.forEach((m, i) => { const nm = ezNames(R, tb, col, m.ym), c = row.getCell(3 + i), key = nm.join('|'); c.value = nm.join('\n') || '-'; c.alignment = { wrapText: true, vertical: 'top', horizontal: 'center' }; ezxFont(c, { size: 9, color: { argb: nm.some(x => /결원/.test(x)) ? EZC.minus : 'FF1F3864' } }); if (prev !== null && key !== prev) ezxFill(c, EZC.chg); prev = key; mx = Math.max(mx, nm.length); ezxBox(c); });
    [1, 2].forEach(k => { ezxBox(row.getCell(k)); ezxFont(row.getCell(k), { bold: k === 1 }); row.getCell(k).alignment = { vertical: 'middle', horizontal: k === 1 ? 'left' : 'center' }; }); row.height = Math.min(160, 6 + mx * 13); }));
  ws.getColumn(1).width = 30; ws.getColumn(2).width = 9; for (let k = 3; k <= 14; k++) ws.getColumn(k).width = 13; ws.views = [{ state: 'frozen', showGridLines: false, xSplit: 2, ySplit: 4, showGridLines: false }]; ezxStyle(ws);
}
function ezxMonthly(ws, R, start) {
  let r = start; ezxHead(ws, r++, ['월', '견적금액', '계약 직접원가', '실제 직접원가', '연차 소진(+)', '퇴직충당 미지급(+)', '퇴사 연차 정산', '관리손익', '관리손익률', '비고'], EZX.green);
  R.months.forEach(m => { const row = ezxRow(ws, r++, [`${+m.ym.slice(5)}월`, ezxR(m.rev), ezxR(m.cc), ezxR(m.cost), ezxR(m.lu), ezxR(m.ret), ezxR(m.lvs), ezxR(m.prof), m.rate / 100, m.ev.map(e => e.n).join(' / ')], { pct: [8], wrap: [9] }); for (let k = 1; k <= 10; k++) ezxBox(row.getCell(k)); [5, 6, 7].forEach(k => ezxDiff(row.getCell(k))); const pc = row.getCell(8); ezxFont(pc, { bold: true, color: { argb: m.prof < 0 ? EZC.minus : EZC.plus } }); ezxFill(pc, EZC.prof); ezxFont(row.getCell(10), { size: 9, color: { argb: EZC.gray } }); if (m.ev.length) ezxFill(row.getCell(1), EZC.chg); });
  const Y = R.Y; ezxRow(ws, r++, ['연간', ezxR(Y.rev), ezxR(Y.cc), ezxR(Y.cost), ezxR(Y.lu), ezxR(Y.ret), ezxR(Y.lvs), ezxR(Y.prof), Y.rate / 100, ''], { bold: true, fill: EZX.yel, pct: [8] });
  [8, 16, 16, 16, 14, 16, 16, 16, 11, 60].forEach((w, i) => ws.getColumn(i + 1).width = Math.max(ws.getColumn(i + 1).width || 0, w));
  return r;
}
/* ---------- 간소화 ---------- */
async function ezXlsSimple(key, y, ctx) {
  const R = ezCalc(key, y); if (!R) return ctx ? null : toast('단가표를 먼저 올리세요');
  if (!ctx) busy(true, '간소화 엑셀 만드는 중…');
  try {
    const wb = ctx ? ezxWrap(ctx, SITE[key]) : new ExcelJS.Workbook(), s = SITE[key], S = ezSummary(R), ym = EZ.ym || `${y}-01`, M = R.months.find(m => m.ym === ym) || R.months[0];
    S.forEach((x, k) => {
      const ws = wb.addWorksheet(x.v.name.slice(0, 28)); ezxTitle(ws, `${y}년 ${s.name} ${x.v.name} 운영원가 및 관리손익`, `단위: 원, 월 기준(${+ym.slice(5)}월 인원 · 1인 평균). 운영원가 = 인원별 생년월일(국민연금 · 고용보험) · 수당 조정 · 회사 요율 · 운영 기준 반영. 만든 날 ${today()}`, 12);
      let r = 4;
      if (k === 0) { /* 관리손익 요약 — 모든 직종 */
        ezxHead(ws, r++, ['관리손익 요약', '', ...S.map(z => z.v.name), '합계', '', '손익으로 전환되는 부분', '', '월 합계', '비중']);
        const tot = f => S.reduce((a, z) => a + f(z), 0), br = { pen: tot(z => z.br.pen), pay: tot(z => z.br.pay), std: tot(z => z.br.std), ins: tot(z => z.br.ins), oth: tot(z => z.br.oth) }, prof = tot(z => z.prof), contract = tot(z => z.fee - z.cT);
        const brL = [['국민연금 미가입(만 60세 이상)', br.pen], ['급여 · 수당 차이', br.pay], ['피복비 · 교육훈련비 · 위험부담금', br.std], ['건강 · 장기요양 · 고용 · 산재', br.ins], ['기타 경비 · 계약 관리비 · 이윤', br.oth + contract]];
        const L = [['견적금액', z => z.fee], ['실제 직접원가', z => z.oT], ['관리손익(월)', z => z.prof], ['관리손익률', z => z.prof / (z.fee || 1)], ['관리손익(연)', null]];
        L.forEach(([lab, f], i) => { const vals = lab === '관리손익(연)' ? [...S.map(z => ''), ezxR(R.Y.prof)] : [...S.map(z => f(z)), i === 3 ? prof / (tot(z => z.fee) || 1) : tot(f)].map(v => i === 3 ? v : ezxR(v));
          const b = brL[i] || ['합계', prof]; const row = ezxRow(ws, r++, [lab, '', ...vals, '', b[0], '', ezxR(b[1]), b[1] / (prof || 1)], { bold: i === 2 || i === 4 });
          row.eachCell((c, ci) => { if (i === 3 && ci >= 3 && ci <= 3 + S.length) c.numFmt = '0.0%'; }); row.getCell(8 + S.length).numFmt = '0.0%'; });
        ezxRow(ws, r++, ['', '', ...S.map(() => ''), '', '', '합계', '', ezxR(prof), 1], { bold: true }).getCell(8 + S.length).numFmt = '0%';
        r++; }
      r = ezxCompareSheet(ws, R, x.v, x.t, r); ezxStyle(ws); ws.views = [{ state: 'frozen', showGridLines: false, ySplit: k === 0 ? 0 : 4 }];
      ws.pageSetup = { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
    });
    ezxNamesSheet(wb, R);
    const wm = wb.addWorksheet('월별 손익'); ezxTitle(wm, `${y}년 ${s.name} 월별 · 연간 관리손익`, '관리손익 = 견적금액 − 실제 직접원가 + 연차 소진 + 퇴사 정산(1년 미만 퇴직충당금 미지급 · 연차 정산)', 10); ezxMonthly(wm, R, 4); ezxStyle(wm);
    if (!ctx) await xlSave(wb, `${fileStamp()}_${safeName(s.name)}_${String(y).slice(2)}년_운영원가_관리손익_간소화.xlsx`);
  } catch (e) { console.error(e); if (ctx) throw e; toast('엑셀을 만들지 못했습니다: ' + e.message); } finally { if (!ctx) busy(false); }
}
/* ---------- 요율반영 상세 ---------- */
async function ezXlsDetail(key, y, ctx) {
  const R = ezCalc(key, y); if (!R) return ctx ? null : toast('단가표를 먼저 올리세요');
  if (!ctx) busy(true, '요율반영 상세 엑셀 만드는 중…');
  try {
    const wb = ctx ? ezxWrap(ctx, SITE[key]) : new ExcelJS.Workbook(), s = SITE[key], S = ezSummary(R), ym = EZ.ym || `${y}-01`, co = (ezUp(key, y) || {}).co || coNameOf(s), RA = insRates(co, y), STD = coStd(co, y), P = ezPeople(key);
    /* 1. 관리손익 총괄 */
    const w1 = wb.addWorksheet('관리손익 총괄'); ezxTitle(w1, `${y}년 ${s.name} 관리손익 총괄`, `관리손익 = 견적금액 − 실제 직접원가(일반관리비 · 기업이윤 · 항목별 손익 전환분 포함). 단위: 원, 월 기준(${+ym.slice(5)}월). 만든 날 ${today()}`, 8);
    let r = 4; w1.getCell(r++, 1).value = '1. 관리손익'; w1.getCell(r - 1, 1).font = { name: W_FONT, bold: true, size: 12 };
    ezxHead(w1, r++, ['구분', ...S.map(z => z.v.name), '합계', '합계(연)']);
    const tot = f => S.reduce((a, z) => a + f(z), 0);
    [['인원', z => z.heads], ['견적금액(도급액)', z => z.fee], ['계약단가 직접원가', z => z.cT], ['실제 직접원가(운영원가)', z => z.oT], ['관리손익', z => z.prof], ['관리손익률', null], ['  일반관리비', z => z.ga], ['  일반관리비 차감 후 기업이윤', z => z.prof - z.ga]].forEach(([lab, f]) => {
      if (!f) { const row = ezxRow(w1, r++, [lab, ...S.map(z => z.prof / (z.fee || 1)), tot(z => z.prof) / (tot(z => z.fee) || 1), '']); row.eachCell(c => { if (typeof c.value === 'number') c.numFmt = '0.0%'; }); return; }
      ezxRow(w1, r++, [lab, ...S.map(z => ezxR(f(z))), ezxR(tot(f)), lab === '인원' ? '' : ezxR(tot(f) * 12)], { bold: lab === '관리손익' || lab.includes('견적'), fill: lab === '관리손익' ? EZC.prof : lab.includes('실제') ? EZC.chg : lab.includes('견적') ? EZC.tot : undefined }); });
    r++; w1.getCell(r++, 1).value = '2. 관리손익은 어디서 나오는가'; w1.getCell(r - 1, 1).font = { name: W_FONT, bold: true, size: 12 };
    ezxHead(w1, r++, ['전환 항목', ...S.map(z => z.v.name), '합계', '합계(연)', '비중']);
    const prof = tot(z => z.prof);
    [['국민연금 미가입(만 60세 이상)', z => z.br.pen], ['급여 · 수당(연차 · 퇴직 포함)', z => z.br.pay], ['피복비 · 교육훈련비 · 위험부담금', z => z.br.std], ['건강 · 장기요양 · 고용 · 산재', z => z.br.ins], ['기타 경비', z => z.br.oth], ['계약상 관리비 · 이윤(절사 후)', z => z.fee - z.cT]].forEach(([lab, f]) => { const v = tot(f); ezxRow(w1, r++, [lab, ...S.map(z => ezxR(f(z))), ezxR(v), ezxR(v * 12), v / (prof || 1)], { pct: [S.length + 3] }); });
    ezxRow(w1, r++, ['관리손익 합계', ...S.map(z => ezxR(z.prof)), ezxR(prof), ezxR(prof * 12), 1], { bold: true, fill: EZX.yel, pct: [S.length + 3] });
    r++; w1.getCell(r++, 1).value = `3. ${y}년 월별 관리손익(입사 · 퇴사 · 연차 반영)`; w1.getCell(r - 1, 1).font = { name: W_FONT, bold: true, size: 12 };
    r = ezxMonthly(w1, R, r);
    r++; w1.getCell(r++, 1).value = '4. 근무지별 1인 손익과 국민연금 가입 시 영향'; w1.getCell(r - 1, 1).font = { name: W_FONT, bold: true, size: 12 };
    ezxHead(w1, r++, ['근무지 · 직무', '인원', '견적단가', '실제 직접원가(1인)', '1인 관리손익', '관리손익률', '월 관리손익', '전원 국민연금 가입 시 월 관리손익']);
    S.forEach(z => z.t.cc.forEach((x, i) => { const o = z.t.rows.reduce((a, q) => a + q.o[i], 0), pRow = z.t.rows.find(q => q.r.kind === 'pen'), penAll = pRow ? (pRow.c[i] * (RA.pen / (pRow.r.rate || RA.pen))) : 0, penNow = pRow ? pRow.o[i] : 0;
      ezxRow(w1, r++, [`${z.v.name} · ${x.col.label}`, x.h, x.col.fee, ezxR(o), ezxR(x.col.fee - o), (x.col.fee - o) / (x.col.fee || 1), ezxR((x.col.fee - o) * x.h), ezxR((x.col.fee - o - (penAll - penNow)) * x.h)], { pct: [5] }); }));
    r++; w1.getCell(r++, 1).value = '5. 확인할 사항'; w1.getCell(r - 1, 1).font = { name: W_FONT, bold: true, size: 12 };
    ['• 국민연금: 생년월일 기준 만 60세 이상은 제외했습니다. 명부가 없는 근무지는 계약 인원으로 채워 가입 기준으로 계산합니다.', '• 국민연금 정산: 계약서에 보험료 실비정산 조항이 있으면 미발생 국민연금은 손익이 아니라 환급 대상이 될 수 있습니다.', `• 고용보험 ${nf(RA.emp, 2)}%(실업 ${nf(RA.ui, 2)} + 안정 · 직능 ${nf(RA.stab, 2)}) — 65세 이후 입사자는 실업급여 제외(계속가입 표시자 제외).`, '• 산재 · 임금채권 · 석면: ' + (STD && Object.keys(STD.job || {}).length ? '회사 기준원가 직종별 요율.' : '계약단가표 요율 그대로(회사 기준원가 미입력).'), '• 퇴사자: 1년 미만 퇴사는 퇴직충당금을 지급하지 않으므로 그 해 쌓은 금액을 손익으로, 연차는 쌓은 연차수당 − 지급할 미사용 연차를 손익으로 봅니다.'].forEach(t => { w1.getCell(r, 1).value = t; w1.getCell(r, 1).font = { name: W_FONT, size: 10 }; w1.mergeCells(r, 1, r, 8); r++; });
    [30, 15, 15, 16, 15, 15, 15, 18].forEach((w, i) => w1.getColumn(i + 1).width = Math.max(w1.getColumn(i + 1).width || 0, w)); ezxStyle(w1);
    /* 2. 항목별차이 */
    S.forEach(z => { const ws = wb.addWorksheet(`항목별차이(${z.v.name})`.slice(0, 31)); ezxTitle(ws, `${s.name} ${z.v.name} 항목별 차이와 손익 전환`, '차이 = 계약단가 − 운영원가. 플러스는 손익으로 전환되는 금액, 마이너스(빨강)는 계약보다 더 드는 원가. 단위: 원', 8 + z.t.cc.length);
      let rr = 4; ezxHead(ws, rr++, ['구분', '항목', '계약단가\n월 총액', '운영원가\n월 총액', '차이(월)', '차이(연)', '손익 구분', ...z.t.cc.map(x => `${x.col.label}\n1인 차이`), '차이 사유']);
      const sec = { dir: '직접인건비', ind: '간접인건비', exp: '경비' };
      ['dir', 'ind', 'exp'].forEach(sc => { const L = z.t.rows.filter(q => q.r.sec === sc); L.forEach(q => { const d = q.cT - q.oT, row = ezxRow(ws, rr++, [sec[sc], q.r.label, ezxR(q.cT), ezxR(q.oT), ezxR(d), ezxR(d * 12), Math.abs(d) < 1 ? '변동 없음' : d > 0 ? '손익 전환' : '원가 초과', ...z.t.cc.map((x, i) => ezxR(q.c[i] - q.o[i])), ezWhy(R, z.v, q)]); const NC = 8 + z.t.cc.length; for (let k = 1; k <= NC; k++) ezxBox(row.getCell(k)); ezxFont(row.getCell(3), { color: { argb: EZC.blue } }); if (Math.abs(d) >= 1) { ezxFill(row.getCell(4), EZC.chg); ezxFont(row.getCell(4), { bold: true, color: { argb: EZC.blue } }); } [5, 6].forEach(k => ezxDiff(row.getCell(k))); for (let k = 8; k < NC; k++) ezxDiff(row.getCell(k)); const g = row.getCell(7); ezxFont(g, { bold: Math.abs(d) >= 1, color: { argb: Math.abs(d) < 1 ? 'FF9AA3B8' : d > 0 ? EZC.plus : EZC.minus } }); ezxFont(row.getCell(NC), { size: 9, color: { argb: EZC.gray } }); });
        const dS = L.reduce((a, q) => a + q.cT - q.oT, 0); ezxSubDiff(ws, rr, 8 + z.t.cc.length); ezxRow(ws, rr++, [`${sec[sc]} 소계`, '', ezxR(L.reduce((a, q) => a + q.cT, 0)), ezxR(L.reduce((a, q) => a + q.oT, 0)), ezxR(dS), ezxR(dS * 12), '', ...z.t.cc.map((x, i) => ezxR(L.reduce((a, q) => a + q.c[i] - q.o[i], 0))), ''], { bold: true, fill: EZX.soft }); });
      const dT = z.cT - z.oT; ezxSubDiff(ws, rr, 8 + z.t.cc.length); ezxRow(ws, rr++, ['직접원가 합계', '', ezxR(z.cT), ezxR(z.oT), ezxR(dT), ezxR(dT * 12), '손익 전환', ...z.t.cc.map((x, i) => ezxR(z.t.rows.reduce((a, q) => a + q.c[i] - q.o[i], 0))), ''], { bold: true, fill: EZX.yel });
      ezxRow(ws, rr++, ['계약상 손익', '견적금액 − 계약 직접원가', '', '', ezxR(z.fee - z.cT), ezxR((z.fee - z.cT) * 12), '', ...z.t.cc.map((x, i) => ezxR(x.col.fee - z.t.rows.reduce((a, q) => a + q.c[i], 0))), '계약 일반관리비 · 이윤 · 절사']);
      ezxRow(ws, rr++, ['관리손익 합계', '', '', '', ezxR(z.prof), ezxR(z.prof * 12), '', ...z.t.cc.map((x, i) => ezxR(x.col.fee - z.t.rows.reduce((a, q) => a + q.o[i], 0))), '직접원가 차이 + 계약상 손익'], { bold: true, fill: EZX.yel });
      [12, 18, 15, 15, 14, 15, 11, ...z.t.cc.map(() => 13), 44].forEach((w, i) => ws.getColumn(i + 1).width = w); ws.getColumn(8 + z.t.cc.length).alignment = { wrapText: true }; ezxSubPaint(ws); ws.views = [{ state: 'frozen', showGridLines: false, ySplit: 4, xSplit: 2 }]; ezxStyle(ws); });
    /* 3. 계약단가 · 운영원가표 */
    S.forEach(z => { const ws = wb.addWorksheet(`${z.v.name}(계약·운영)`.slice(0, 31)); ezxTitle(ws, `${y}년 ${s.name} ${z.v.name} 계약단가표 · 운영원가표`, '왼쪽 = 올린 계약단가표, 오른쪽 = 같은 모양으로 계산한 실제 운영원가(1인 평균 · 월간총액 · 년간계)', 6);
      const cc = z.t.cc, n = cc.length; let rr = 4; { const h = ezxHead(ws, rr++, ['항목', ...cc.map(x => x.col.label), '월간총액', '년간계', '', '항목', ...cc.map(x => x.col.label), '월간총액', '년간계', '산출 기준'], EZC.hdrC); for (let k = n + 5; k <= 2 * n + 7; k++) ezxFill(h.getCell(k), EZC.hdrO); ezxFill(h.getCell(2 * n + 8), EZC.hdrW); const g = h.getCell(n + 4); g.fill = undefined; g.value = null; }
      { const nmr = ws.getRow(rr++); nmr.getCell(1).value = `근무자(${+ym.slice(5)}월)`; nmr.getCell(n + 5).value = `근무자(${+ym.slice(5)}월)`; let mx = 1; cc.forEach((x, i) => { const nm = ezNames(R, z.v.tb, x.col, ym); mx = Math.max(mx, nm.length); [2 + i, n + 6 + i].forEach(k => { const c = nmr.getCell(k); c.value = nm.join('\n') || '(명부 없음)'; c.alignment = { wrapText: true, horizontal: 'center', vertical: 'middle' }; ezxFill(c, EZC.name); ezxFont(c, { bold: true, size: 9, color: { argb: 'FF1F3864' } }); ezxBox(c); }); }); [1, n + 5].forEach(k => { ezxFill(nmr.getCell(k), EZC.hdrC); ezxFont(nmr.getCell(k), { bold: true, color: { argb: 'FFFFFFFF' } }); nmr.getCell(k).alignment = { vertical: 'middle', horizontal: 'center' }; }); nmr.height = Math.min(160, 16 + mx * 13); }
      ezxRow(ws, rr++, ['인원', ...cc.map(x => x.h), cc.reduce((a, x) => a + x.h, 0), '', '', '인원', ...cc.map(x => +(x.S.n + x.S.vc).toFixed(2)), +cc.reduce((a, x) => a + x.S.n + x.S.vc, 0).toFixed(2), '', '']);
      z.t.rows.forEach(q => { const row = ezxRow(ws, rr++, [q.r.label, ...q.c.map(ezxR), ezxR(q.cT), ezxR(q.cT * 12), '', q.r.label, ...q.o.map(ezxR), ezxR(q.oT), ezxR(q.oT * 12), ezWhy(R, z.v, q)]); for (let k = 1; k <= 2 * n + 8; k++) if (k !== n + 4) ezxBox(row.getCell(k)); for (let i = 0; i < n; i++) { const a = row.getCell(2 + i); if (a.value) ezxFont(a, { color: { argb: EZC.blue } }); if (Math.abs(q.c[i] - q.o[i]) >= 1) { const o = row.getCell(n + 6 + i); ezxFill(o, EZC.chg); ezxFont(o, { bold: true, color: { argb: EZC.blue } }); } } ezxFont(row.getCell(2 * n + 8), { size: 9, color: { argb: EZC.gray } }); });
      const dc = cc.map((x, i) => z.t.rows.reduce((a, q) => a + q.c[i], 0)), dop = cc.map((x, i) => z.t.rows.reduce((a, q) => a + q.o[i], 0));
      ezxRow(ws, rr++, ['1. 직접원가', ...dc.map(ezxR), ezxR(z.cT), ezxR(z.cT * 12), '', '1. 직접원가', ...dop.map(ezxR), ezxR(z.oT), ezxR(z.oT * 12), ''], { bold: true, fill: EZX.soft });
      ezxRow(ws, rr++, ['견적금액', ...cc.map(x => x.col.fee), ezxR(z.fee), ezxR(z.fee * 12), '', '견적금액', ...cc.map(x => x.col.fee), ezxR(z.fee), ezxR(z.fee * 12), '천단위 미만 절삭']);
      ezxRow(ws, rr++, ['관리손익', ...cc.map((x, i) => ezxR(x.col.fee - dc[i])), ezxR(z.fee - z.cT), ezxR((z.fee - z.cT) * 12), '', '관리손익', ...cc.map((x, i) => ezxR(x.col.fee - dop[i])), ezxR(z.prof), ezxR(z.prof * 12), '견적금액 − 직접원가'], { bold: true, fill: EZX.yel });
      [18, ...cc.map(() => 13), 15, 16, 3, 18, ...cc.map(() => 13), 15, 16, 40].forEach((w, i) => ws.getColumn(i + 1).width = w); ws.views = [{ state: 'frozen', showGridLines: false, ySplit: 4 }]; ezxStyle(ws); });
    ezxNamesSheet(wb, R);
    /* 4. 인원별 원가 */
    const w4 = wb.addWorksheet('인원별 원가'); ezxTitle(w4, `${s.name} 인원별 원가(${y}년)`, '생년월일 · 입사일 · 퇴사일 · 수당 조정 · 연차 사용을 반영한 개인별 월 원가(한 달 꽉 근무 기준)와 연간 원가', 14);
    ezxHead(w4, 4, ['직종', '근무지 · 직무', '이름', '직책', '생년월일', '나이', '입사일', '퇴사일', '국민연금', '고용보험(실업급여)', '수당 조정(월)', '연차 사용(일)', '월 원가', '연간 원가(근무 기간)']);
    let r4 = 5; R.T.forEach(tb => tb.cols.forEach(col => P.filter(p => p.tb === tb.id && p.col === col.c).forEach(p => { const pc = ezPersonCost(key, y, tb, col, p, ym), age = pc.age, ex = pc.hireAge != null && pc.hireAge >= 65 && !p.emp65;
      const adj = tb.rows.filter(rw => rw.kind === 'allow').reduce((a, rw) => a + ((p.allow || {})[rw.id] != null ? +p.allow[rw.id] - (+rw.vals[col.c] || 0) : 0), 0) + (p.extra || []).reduce((a, x) => a + (+x.amt || 0), 0);
      const yr = R.months.reduce((a, m) => a + ezPersonCost(key, y, tb, col, p, m.ym).direct * ezFrac(p, m.ym), 0);
      ezxRow(w4, r4++, [col.part, col.label, p.name, p.role || '', p.birth || '', age ?? '', p.hire || '', p.quit || '', age != null && age >= 60 ? '제외(60세 이상)' : '가입', ex ? '제외(65세 이후 입사)' : '적용', ezxR(adj), Object.values(p.lv || {}).reduce((a, v) => a + (+v || 0), 0), ezxR(pc.direct), ezxR(yr)]); })));
    if (r4 === 5) ezxRow(w4, 5, ['명부가 없습니다 — 단가표 인원(계약 기준)으로 계산했습니다.']);
    [8, 24, 10, 10, 12, 6, 12, 12, 14, 16, 13, 11, 14, 16].forEach((w, i) => w4.getColumn(i + 1).width = w); w4.views = [{ state: 'frozen', showGridLines: false, ySplit: 4 }]; ezxStyle(w4);
    /* 5. 적용기준 */
    const w5 = wb.addWorksheet('적용기준'); ezxTitle(w5, `${y}년 운영원가 적용기준`, `${co} · 회사별 요율과 사업장 운영 기준`, 6);
    let r5 = 4; w5.getCell(r5++, 1).value = '1. 4대보험 회사 부담 요율'; w5.getCell(r5 - 1, 1).font = { name: W_FONT, bold: true, size: 12 };
    ezxHead(w5, r5++, ['항목', '계약단가 적용(첫 표)', '운영원가 적용', '차이', '근거']);
    const t0 = R.T[0], rc = k => { const rw = t0.rows.find(q => q.kind === k); return rw && rw.rate ? rw.rate : ''; };
    [['건강보험', 'hea', RA.hea, ''], ['장기요양(건강보험료 대비)', 'ltc', RA.ltc, ''], ['국민연금', 'pen', RA.pen, '만 60세 이상 제외(생년월일)'], ['고용보험', 'emp', RA.emp, `실업 ${nf(RA.ui, 2)}%(65세 이후 입사자 제외) + 안정 · 직능 ${nf(RA.stab, 2)}%`], ['산재보험', 'ind', STD && STD.job && STD.job.sec ? +STD.job.sec.ind : rc('ind'), STD && Object.keys(STD.job || {}).length ? '회사 기준원가 직종별' : '계약 요율 그대로']].forEach(([n, k, v, why]) => { const c = rc(k); const row = ezxRow(w5, r5++, [n, c === '' ? '' : c / 100, v === '' ? '' : v / 100, c !== '' && v !== '' ? (v - c) / 100 : '', why]); [2, 3, 4].forEach(i => row.getCell(i).numFmt = '0.000%'); });
    if (STD) { w5.getCell(r5++, 1).value = `근거: ${STD.src || '회사 기준원가'}${STD.fb ? ` (${STD.y}년 값)` : ''}`; ezxFont(w5.getCell(r5 - 1, 1), { color: { argb: EZC.minus }, size: 9 }); }
    r5++; w5.getCell(r5++, 1).value = '1-2. 직종별 산재 · 회사 부담 합계(회사 기준원가)'; w5.getCell(r5 - 1, 1).font = { name: W_FONT, bold: true, size: 12 };
    ezxHead(w5, r5++, ['직종', '산재(일반 + 출퇴근)', '임금채권', '석면', '회사 부담 합계']);
    Object.entries(STD_JOB).forEach(([j, n]) => { const J = (STD && STD.job[j]) || {}, has = J.ind != null; const row = ezxRow(w5, r5++, [n, has ? J.ind / 100 : '계약대로', has && J.wc != null ? J.wc / 100 : '', has ? (+J.asb ? J.asb / 100 : '미적용') : '', has ? (RA.hea + RA.hea * RA.ltc / 100 + RA.pen + RA.emp + (+J.ind || 0) + (+J.wc || 0) + (+J.asb || 0)) / 100 : '']); [2, 3, 4, 5].forEach(i => { const c = row.getCell(i); if (typeof c.value === 'number') { c.numFmt = '0.000%'; ezxFont(c, { color: { argb: EZC.blue } }); } }); row.getCell(5).numFmt = '0.00%'; ezxFont(row.getCell(5), { bold: true }); });
    r5++; w5.getCell(r5++, 1).value = '1-3. 1인 월 원가반영(회사 기준원가)'; w5.getCell(r5 - 1, 1).font = { name: W_FONT, bold: true, size: 12 };
    ezxHead(w5, r5++, ['항목', '1인 월 금액', '', '', '적용']);
    Object.entries(STD_HEAD).forEach(([k, [n, re]]) => { const v = STD && STD.head[k]; const inC = R.T.some(tb => tb.rows.some(q => q.sec === 'exp' && re.test(q.label.replace(/\s/g, '')))); ezxRow(w5, r5++, [n, v != null ? +v : '계약대로', '', '', v == null ? '' : inC ? '단가표 항목을 이 금액으로 바꿔 계산' : STD.add ? '단가표에 없음 → 원가에 추가(손익 −)' : '단가표에 없음 → 넣지 않음']); });
    r5++; w5.getCell(r5++, 1).value = '2. 경비 — 1인 월 운영 기준'; w5.getCell(r5 - 1, 1).font = { name: W_FONT, bold: true, size: 12 };
    ezxHead(w5, r5++, ['항목', '계약(1인 평균)', '운영 적용(1인)', '', '근거']);
    const cfg = ezCfg(key, y); [...new Map(R.T.flatMap(tb => tb.rows.filter(q => q.sec === 'exp').map(q => [q.label, { q, tb }]))).values()].forEach(({ q, tb }) => { const h = tb.cols.reduce((a, c) => a + (+c.heads || 0), 0) || 1, cv = tb.cols.reduce((a, c) => a + (+q.vals[c.c] || 0) * (+c.heads || 0), 0) / h; const pc = ezPersonCost(key, y, tb, tb.cols[0], null, ym), ov = pc.rows[q.id]; ezxRow(w5, r5++, [q.label, ezxR(cv), ezxR(ov), '', cfg.exp[q.label] != null ? '사업장 운영 기준' : Math.abs(ov - (+q.vals[tb.cols[0].c] || 0)) > 0.5 ? '회사 기준원가' : '계약대로']); });
    r5++; w5.getCell(r5++, 1).value = '3. 연령에 따른 보험 적용 인원'; w5.getCell(r5 - 1, 1).font = { name: W_FONT, bold: true, size: 12 };
    ezxHead(w5, r5++, ['근무지 · 직무', '단가표 인원', '명부 인원', '국민연금 가입(만 60세 미만)', '실업급여 제외(65세 이후 입사)']);
    R.T.forEach(tb => tb.cols.forEach(col => { const ps = P.filter(p => p.tb === tb.id && p.col === col.c && (!p.quit || p.quit >= `${y}-01-01`)); ezxRow(w5, r5++, [`${col.part} · ${col.label}`, +col.heads, ps.length, ps.filter(p => !p.birth || ageAt(p.birth, `${y}-01-31`) < 60).length, ps.filter(p => p.birth && p.hire && ageAt(p.birth, p.hire) >= 65 && !p.emp65).length]); }));
    [30, 16, 16, 18, 50].forEach((w, i) => w5.getColumn(i + 1).width = w); ezxStyle(w5);
    if (!ctx) await xlSave(wb, `${fileStamp()}_${safeName(s.name)}_${String(y).slice(2)}년_운영원가표_요율반영_관리손익.xlsx`);
  } catch (e) { console.error(e); if (ctx) throw e; toast('엑셀을 만들지 못했습니다: ' + e.message); } finally { if (!ctx) busy(false); }
}

/* ---------- ☑ 선택한 사업장 — 한 엑셀에 여러 사업장(간소화 · 요율반영 상세) ---------- */
function ezxWrap(ctx, site) {
  const pre = String(site.name).replace(/[\[\]:*?\/\\]/g, '').replace(/주식회사|㈜|\(주\)/g, '').trim().slice(0, 12);
  return { addWorksheet: n => { let nm = `${pre} ${n}`.replace(/[\[\]:*?\/\\]/g, '').slice(0, 31), i = 2; while (ctx.used.has(nm)) nm = `${pre} ${n}`.slice(0, 28) + `(${i++})`; ctx.used.add(nm); return ctx.wb.addWorksheet(nm); } };
}
async function ezSelXlsx(y, keys, kind) {
  if (!keys.length) return toast('엑셀에 넣을 사업장을 체크하세요');
  if (keys.length === 1) return kind === 'd' ? ezXlsDetail(keys[0], y) : ezXlsSimple(keys[0], y);
  busy(true, `선택 ${keys.length}곳 ${kind === 'd' ? '요율반영 상세' : '간소화'} 엑셀 만드는 중…`);
  try {
    const wb = new ExcelJS.Workbook(), ctx = { wb, used: new Set() }, A = ezAllData(y), on = A.on.filter(x => keys.includes(x.s.key)), T = ezSum(on.map(x => x.B));
    const ws = wb.addWorksheet('선택 사업장 관리손익'); ctx.used.add('선택 사업장 관리손익');
    ezxTitle(ws, `${y}년 선택 사업장 관리손익 현황 — ${on.length}곳`, '관리손익 = ① 계약상 손익 + ② 계약단가 vs 운영원가 차이 + ③ 연차 소진 + ④ 퇴사 연차 정산 + ⑤ 퇴직충당금 환입 · 뒤쪽 시트는 사업장별(사업장 이름으로 시작)', 12);
    ezxHead(ws, 4, ['사업장', '소속', '명부(명)', '견적금액(연)', '실제 직접원가(연)', '① 계약상 손익', '② 단가 vs 원가 차이', '③ 연차 소진', '④ 퇴사 연차 정산', '⑤ 퇴직충당 환입', '관리손익(연)', '손익률'], 'FF1F3864');
    let r = 5; on.forEach(x => { const b = x.B, row = ezxRow(ws, r++, [x.s.name, brOf(x.s), x.P, ezxR(b.rev), ezxR(b.cost - b.lu - b.lvs - b.ret), ezxR(b.con), ezxR(b.dif), ezxR(b.lu), ezxR(b.lvs), ezxR(b.ret), ezxR(b.prof), b.rate / 100]); row.getCell(12).numFmt = '0.0%'; for (let k = 1; k <= 12; k++) ezxBox(row.getCell(k)); [7, 8, 9, 10].forEach(k => ezxDiff(row.getCell(k))); const p = row.getCell(11); ezxFont(p, { bold: true, color: { argb: b.prof < 0 ? EZC.minus : EZC.plus } }); ezxFill(p, EZC.prof); });
    const tr = ezxRow(ws, r++, ['합계', `${on.length}곳`, on.reduce((a, x) => a + x.P, 0), ezxR(T.rev), ezxR(T.cost - T.lu - T.lvs - T.ret), ezxR(T.con), ezxR(T.dif), ezxR(T.lu), ezxR(T.lvs), ezxR(T.ret), ezxR(T.prof), T.rate / 100], { bold: true, fill: EZC.tot }); tr.getCell(12).numFmt = '0.0%'; for (let k = 1; k <= 12; k++) ezxBox(tr.getCell(k));
    [26, 12, 9, 15, 15, 14, 15, 13, 13, 13, 15, 9].forEach((w, i) => ws.getColumn(i + 1).width = w); ws.views = [{ state: 'frozen', ySplit: 4, xSplit: 1, showGridLines: false }]; ezxStyle(ws);
    for (const x of on) await (kind === 'd' ? ezXlsDetail(x.s.key, y, ctx) : ezXlsSimple(x.s.key, y, ctx));
    await xlSave(wb, `${fileStamp()}_선택${on.length}곳_${String(y).slice(2)}년_${kind === 'd' ? '운영원가표_요율반영_관리손익' : '운영원가_관리손익_간소화'}.xlsx`);
  } catch (e) { console.error(e); toast('엑셀을 만들지 못했습니다: ' + e.message); } finally { busy(false); }
}
