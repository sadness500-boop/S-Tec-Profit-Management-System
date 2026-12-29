/* =====================================================================
 * S-Tec Profit Management System — 👥 인원 일괄 업로드(전 사업장)
 *  · 「인원」 시트: 사업장 · 성명 · 직책 · 생년월일 · 입사일 · 퇴사일 · 보수월액 · 고용보험(65세 이후 입사자 계속가입) · 미사용연차
 *  · 「연차사용」 시트: 사업장 · 성명 · (생년월일) · 사용일 · 일수 · 대근비 · 메모
 *  → 사업장 이름으로 찾아 각 사업장 근무자 명부에 넣고 손익 다시 계산
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const BK_SITE_RE = /사업장|현장|근무지|배치처|고객사|사업소/;
const bkNorm = s => String(s || '').replace(/\s|\(주\)|㈜|주식회사|\(유\)|[·.\-_]/g, '').toLowerCase();
function bkPool() { return Object.values(SITE).filter(s => !siteRO(s.key)); }
function bkSiteOf(name, pool) {
  const n = bkNorm(name); if (!n) return null;
  let f = pool.filter(s => bkNorm(s.name) === n); if (f.length === 1) return f[0];
  f = pool.filter(s => { const m = bkNorm(s.name); return m.includes(n) || n.includes(m); }); return f.length === 1 ? f[0] : null;
}
/* 머리줄 찾기 — 정규식 목록 [키, 정규식], 필수 키 */
function bkHead(G, cols, need) {
  for (let i = 0; i < Math.min(G.length, 15); i++) {
    const m = {}; (G[i] || []).forEach((v, c) => { if (typeof v !== 'string') return; const s = v.replace(/\s/g, ''); cols.some(([k, re]) => { if (m[k] == null && re.test(s)) { m[k] = c; return true; } return false; }); });
    if (need.every(k => m[k] != null)) return { hr: i, map: m };
  }
  return null;
}
function bkParseRoster(grid) {
  const G = (grid || []).map(r => r || []), H = bkHead(G, [['site', BK_SITE_RE]].concat(WK_COLS), ['site', 'name']);
  if (!H || (H.map.birth == null && H.map.hire == null)) return null;
  const { hr, map } = H, rows = [];
  for (let i = hr + 1; i < G.length; i++) {
    const r = G[i], name = String(r[map.name] ?? '').trim(), site = String(r[map.site] ?? '').trim(); if (!name || /합계|소계|^예\)/.test(name)) continue;
    const w = { id: uid(), name, birth: map.birth != null ? toIsoDate(r[map.birth]) : '', hire: map.hire != null ? toIsoDate(r[map.hire]) : '', quit: map.quit != null ? toIsoDate(r[map.quit]) : '', pay: map.pay != null ? numOf(r[map.pay]) || '' : '', role: map.role != null ? String(r[map.role] ?? '').trim() : '' };
    if (map.emp65 != null) { const v = String(r[map.emp65] ?? '').trim(); if (/^(x|n|no|아니오?|미가입|비가입|0|false|제외|해당\s*없음)$|미가입|비가입|제외|상실/i.test(v)) w.emp65 = false; else if (/^(o|y|yes|예|1|true|●|○|v|✓|✔)$|계속|가입|승계|유지/i.test(v)) w.emp65 = true; }
    if (map.unused != null) { const v = numOf(r[map.unused]); if (v != null) w.unused = v; }
    if (!w.hire && !w.birth) continue;
    rows.push({ row: i + 1, site, w });
  }
  return rows;
}
function bkParseLeave(grid) {
  const G = (grid || []).map(r => r || []);
  const H = bkHead(G, [['site', BK_SITE_RE], ['name', /성명|이름|근무자/], ['birth', /생년월일|생일/], ['n', /일수|사용량/], ['d', /사용일|사용일자|휴가일|일자|날짜|사용월/], ['sub', /대근|대체근무/], ['memo', /메모|비고|사유/]], ['site', 'name', 'd']);
  if (!H || H.map.n == null) return null; const { hr, map } = H, rows = [];
  for (let i = hr + 1; i < G.length; i++) {
    const r = G[i], name = String(r[map.name] ?? '').trim(), site = String(r[map.site] ?? '').trim(); if (!name || /^예\)/.test(name)) continue;
    const raw = r[map.d]; let d = toIsoDate(raw), ym = d ? d.slice(0, 7) : ''; if (!d) { const m = /^(\d{4})\s*[-./년]\s*(\d{1,2})/.exec(String(raw ?? '')); if (m) ym = `${m[1]}-${pad(+m[2])}`; }
    if (!ym) continue;
    const n = map.n != null ? numOf(r[map.n]) : 1;
    rows.push({ row: i + 1, site, name, birth: map.birth != null ? toIsoDate(r[map.birth]) : '', e: { k: uid(), d: d || undefined, ym, n: n == null ? 1 : n, sub: map.sub != null ? numOf(r[map.sub]) || 0 : 0, memo: map.memo != null ? String(r[map.memo] ?? '').trim() : '' } });
  }
  return rows;
}
async function bkUpload(file, done) {
  busy(true, '인원 파일 읽는 중…');
  let sh; try { sh = await fileToSheets(file); } catch (e) { busy(false); return toast('파일을 읽지 못했습니다: ' + e.message, 5000); } busy(false);
  /* v2.3 인사 시스템 「사원명부」 원본(번호·사번·성명·상위부서·소속부서 …)이면 그대로 사원명부 올리기로 — 소속부서별로 사업장에 나눠 넣음 */
  if (window.StecMaster && StecMaster.isRosterSheet && sh.some(x => StecMaster.isRosterSheet(x.grid || []))) { toast('사원명부 원본입니다 — 소속부서별로 사업장에 나눠 넣습니다', 3500); return ezRosterUpload(file); }
  let R = [], L = []; sh.forEach(x => { const b = bkParseLeave(x.grid); if (b && b.length) { L = L.concat(b); return; } const a = bkParseRoster(x.grid); if (a && a.length) R = R.concat(a); });
  if (!R.length && !L.length) return toast('「사업장 · 성명 · 생년월일 · 입사일」 머리줄이 있는 시트를 찾지 못했습니다 — 「📥 업로드 양식 받기」 양식을 쓰세요', 6000);
  const pool = bkPool(), by = {}, miss = [];
  R.forEach(x => { const s = bkSiteOf(x.site, pool); if (!s) return miss.push(`${x.row}행 ${x.site || '(사업장 없음)'} · ${x.w.name}`); (by[s.key] = by[s.key] || { s, ws: [], lv: [] }).ws.push(x.w); });
  L.forEach(x => { const s = bkSiteOf(x.site, pool); if (!s) return miss.push(`연차 ${x.row}행 ${x.site || '(사업장 없음)'} · ${x.name}`); (by[s.key] = by[s.key] || { s, ws: [], lv: [] }).lv.push(x); });
  const P = Object.values(by).sort((a, b) => a.s.name.localeCompare(b.s.name, 'ko'));
  openModal(`<h2>👥 인원 일괄 업로드 확인</h2><div class="sub">${esc(file.name)} — 인원 ${R.length}명 · 연차 사용 ${L.length}건 · 사업장 ${P.length}곳</div>
    <div class="tblw" style="max-height:46vh"><table class="t"><thead><tr><th>사업장</th><th>기존 명부</th><th>올린 인원</th><th>그중 새 사람</th><th>연차 사용</th><th>단가표</th></tr></thead><tbody>
    ${P.map(x => { const old = wkOf(x.s.key), nw = x.ws.filter(w => !old.some(o => o.name === w.name && (!o.birth || !w.birth || o.birth === w.birth))).length;
      return `<tr><td><b>${esc(x.s.name)}</b></td><td class="n">${old.length}명</td><td class="n">${x.ws.length}명</td><td class="n">${nw}명</td><td class="n">${x.lv.length}건</td><td class="c">${upList(x.s.key).length ? '있음' : '<span class="mini">없음(손익은 단가표를 넣은 뒤)</span>'}</td></tr>`; }).join('')}
    </tbody></table></div>
    ${miss.length ? `<div class="sbn" style="margin-top:8px">⚠ 사업장 이름을 찾지 못한 ${miss.length}줄은 건너뜁니다(사업장 이름을 「사업장 목록」 시트와 똑같이 적으세요)<br><span class="mini">${esc(miss.slice(0, 12).join(' · '))}${miss.length > 12 ? ` 외 ${miss.length - 12}줄` : ''}</span></div>` : ''}
    <div class="field" style="margin-top:8px"><label>기존 명부 처리</label><select id="bkMode"><option value="merge">합치기 — 같은 사람(이름 + 생년월일)은 고치고 새 사람은 추가(올리지 않은 사람은 그대로)</option><option value="replace">바꾸기 — 올린 사업장은 올린 명단으로 교체(연차 사용 기록은 이어받음)</option></select></div>
    <div class="mrow"><button class="btn" data-x>닫기</button><button class="btn pri" id="bkOk" ${P.length ? '' : 'disabled'}>💾 ${P.length}개 사업장에 반영 · 손익 다시 계산</button></div>`, md => {
    md.querySelector('[data-x]').onclick = closeModal;
    md.querySelector('#bkOk').onclick = () => {
      const mode = md.querySelector('#bkMode').value; let nW = 0, nL = 0, nS = 0, noW = 0;
      busy(true, '사업장 명부 반영 중…');
      P.forEach(({ s, ws, lv }) => {
        const old = wkOf(s.key), same = (a, b) => a.name === b.name && (!a.birth || !b.birth || a.birth === b.birth);
        let list;
        if (!ws.length) list = old.slice();
        else if (mode === 'replace') list = ws.map(w => { const o = old.find(x => same(x, w)); return o ? Object.assign({}, w, { id: o.id, lu: o.lu }) : w; });
        else { list = old.slice(); ws.forEach(w => { const i = list.findIndex(x => same(x, w)); if (i >= 0) list[i] = Object.assign({}, list[i], Object.fromEntries(Object.entries(w).filter(([k, v]) => k !== 'id' && v !== '' && v != null))); else list.push(w); }); }
        nW += ws.length;
        lv.forEach(x => { const i = list.findIndex(w => same(w, { name: x.name, birth: x.birth })); if (i < 0) { noW++; return; }
          const lu = (list[i].lu || []).filter(y => !(x.e.d ? y.d === x.e.d : (y.ym === x.e.ym && !y.d)) && !(x.e.d && y.ym === x.e.ym && !y.d)); list[i] = Object.assign({}, list[i], { lu: lu.concat([x.e]) }); nL++; });
        const r = { id: 'wk_' + s.key, site: s.key, list }; if (s.sample) r.sample = true; putRec('wk', r); nS++;
      });
      CALC.clear(); P.forEach(({ s }) => ucSyncSite(s.key)); busy(false); closeModal();
      toast(`${nS}개 사업장 명부 반영 — 인원 ${nW}명 · 연차 사용 ${nL}건${noW ? ` · 명부에 없는 사람의 연차 ${noW}건 건너뜀` : ''}`, 5200); renderHeroStats(); if (done) done();
    };
  }, true);
}
/* 업로드 양식 — 작성 방법 · 인원 · 연차사용 · 사업장 목록(드롭다운) / 현재 명부로 채우기 */
async function bkTemplate(fill) {
  busy(true, '업로드 양식 만드는 중…');
  try {
    const wb = new ExcelJS.Workbook(), sites = bkPool().sort((a, b) => a.name.localeCompare(b.name, 'ko')), F = { name: W_FONT, size: 10 };
    const head = (ws, H, W, fillc) => { const r = ws.getRow(1); H.forEach((h, i) => { const c = r.getCell(i + 1); c.value = h; c.font = { name: W_FONT, size: 10, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillc } }; c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }; ws.getColumn(i + 1).width = W[i]; }); r.height = 34; ws.views = [{ state: 'frozen', ySplit: 1 }]; };
    const g = wb.addWorksheet('작성 방법'); g.getColumn(1).width = 110;
    [['👥 인원 일괄 업로드 양식 — S-Tec Profit Management System', 14, true], [`만든 날 ${today()} · 사업장 ${sites.length}곳`, 10],
     ['', 10], ['1. 「인원」 시트에 한 줄에 한 사람씩 적습니다. 사업장 칸은 목록에서 고르거나 「사업장 목록」 시트의 이름과 똑같이 적습니다.', 10],
     ['2. 필수: 사업장 · 성명 · 생년월일 · 입사일. 날짜는 2027-01-02 처럼(엑셀 날짜 · 1965.03.04 · 650304 도 됩니다).', 10],
     ['3. 직책에 경비 · 미화 · 주차 · 관리(시설 · 기전)를 넣으면 직종별 산재요율이 적용됩니다. 비우면 사업장 업종을 씁니다.', 10],
     ['4. 생년월일로 만 60세 이상 국민연금 제외, 65세 이후 입사자 실업급여 제외를 자동 계산합니다. 65세 전부터 일하던 사람(고용승계)이 계속 가입하면 「고용보험」 칸에 「계속가입」(또는 O)을 적습니다.', 10],
     ['5. 보수월액은 선택 — 비우면 단가표 1인 평균으로 1일 통상임금을 계산합니다. 미사용연차는 1년 이상 근무 후 퇴사한 사람만(비우면 연차 사용 기록으로 계산).', 10],
     ['6. 「연차사용」 시트: 연차를 쓴 날마다 한 줄(사용일 · 일수 0.5/1 · 대근비). 날짜를 모르면 사용일에 2027-03 처럼 월만 적고 일수에 그 달 합계를 적습니다.', 10],
     ['7. 프로그램 「🗂 조직 설정 › 👥 인원 일괄 업로드 › 📤 인원 파일 올리기」로 올리면 확인 창에서 사업장별 인원을 보고 반영합니다(합치기 / 바꾸기 선택).', 10],
     ['', 10], ['※ 주민등록번호 · 계좌번호 등은 적지 마세요(생년월일만 필요). 이 파일은 회사 내부 자료입니다.', 10]].forEach(([t, sz, b], i) => { const c = g.getCell(i + 1, 1); c.value = t; c.font = { name: W_FONT, size: sz, bold: !!b }; c.alignment = { wrapText: true, vertical: 'top' }; });
    const w1 = wb.addWorksheet('인원'); head(w1, ['사업장', '성명', '직책(경비·미화·주차·관리)', '생년월일', '입사일', '퇴사일', '보수월액(선택)', '고용보험(65세 이후 입사자 계속가입)', '미사용연차(1년 이상 퇴사자)'], [26, 12, 16, 13, 13, 13, 14, 20, 16], 'FF0B1F8A');
    const w2 = wb.addWorksheet('연차사용'); head(w2, ['사업장', '성명', '생년월일(동명이인일 때)', '사용일', '일수', '대근비(원)', '메모'], [26, 12, 16, 13, 8, 14, 30], 'FF1B7A34');
    const w3 = wb.addWorksheet('사업장 목록'); head(w3, ['사업장', '소속', '현재 명부'], [30, 24, 12], 'FF0E7C86');
    sites.forEach((s, i) => { const r = w3.getRow(i + 2); r.values = [s.name, brOf(s), wkOf(s.key).length]; r.font = F; });
    let r1 = 2, r2 = 2; const dcell = (ws, r, cols) => cols.forEach(c => { ws.getCell(r, c).numFmt = 'yyyy-mm-dd'; });
    const dt = s => { const d = parseD(s); return d ? new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) : null; };
    if (fill) sites.forEach(s => wkOf(s.key).forEach(w => { w1.getRow(r1).values = [s.name, w.name, w.role || '', dt(w.birth), dt(w.hire), dt(w.quit), +w.pay || null, w.emp65 === true ? '계속가입' : w.emp65 === false ? '미가입' : '', w.unused ?? null]; dcell(w1, r1, [4, 5, 6]); r1++;
      luOf(w).forEach(x => { w2.getRow(r2).values = [s.name, w.name, dt(w.birth), x.d ? dt(x.d) : x.ym, +x.n, +x.sub || null, x.memo || '']; if (x.d) dcell(w2, r2, [3, 4]); else dcell(w2, r2, [3]); r2++; }); }));
    if (r1 === 2) { const ex = sites[0] ? sites[0].name : '예시 사업장'; [[ex, '예)홍길동', '경비 반장', dt('1962-04-12'), dt('2019-03-01'), null, null, '', null], [ex, '예)김미화', '미화', dt('1960-11-03'), dt('2026-02-01'), null, null, '', null], [ex, '예)박주차', '주차', dt('1959-07-20'), dt('2025-06-01'), null, null, '계속가입', null]].forEach(v => { w1.getRow(r1).values = v; w1.getRow(r1).font = { name: W_FONT, size: 10, italic: true, color: { argb: 'FF8A8A8A' } }; dcell(w1, r1, [4, 5, 6]); r1++; }); }
    if (r2 === 2) { const ex = sites[0] ? sites[0].name : '예시 사업장'; [[ex, '예)홍길동', null, dt('2027-03-15'), 1, 0, '개인 휴가'], [ex, '예)김미화', null, dt('2027-03-20'), 0.5, 0, '반차'], [ex, '예)박주차', null, '2027-04', 2, 120000, '4월 합계 · 대근 1일']].forEach(v => { w2.getRow(r2).values = v; w2.getRow(r2).font = { name: W_FONT, size: 10, italic: true, color: { argb: 'FF8A8A8A' } }; dcell(w2, r2, [3]); if (v[3] instanceof Date) dcell(w2, r2, [4]); r2++; }); }
    const N = Math.max(2, sites.length + 1), dv = { type: 'list', allowBlank: true, formulae: [`'사업장 목록'!$A$2:$A$${N}`], showErrorMessage: false };
    for (let i = 2; i <= 1500; i++) { w1.getCell(i, 1).dataValidation = dv; w2.getCell(i, 1).dataValidation = dv; w1.getCell(i, 8).dataValidation = { type: 'list', allowBlank: true, formulae: ['"계속가입,미가입"'] }; }
    [w1, w2].forEach(ws => ws.eachRow((row, i) => { if (i > 1) row.eachCell(c => { if (!c.font || !c.font.italic) c.font = F; }); }));
    await xlSave(wb, `${fileStamp()}_인원업로드양식${fill ? '_현재명부' : ''}.xlsx`);
  } catch (e) { console.error(e); toast('양식을 만들지 못했습니다: ' + e.message); } finally { busy(false); }
}
function bkCardHtml() {
  const S = Object.values(SITE), n = S.reduce((a, s) => a + wkOf(s.key).length, 0), has = S.filter(s => wkOf(s.key).length).length;
  return `<div class="card" style="--c:#0E7C86"><h2>👥 인원 일괄 업로드 — 전 사업장 <span class="r">사업장 · 성명 · 직책 · 생년월일 · 입사일 … 한 파일로 모든 사업장 명부 · 연차 사용 반영</span></h2><div class="body">
    <p class="mini" style="margin:0 0 8px">지금 명부 ${n}명 · ${has}/${S.length}개 사업장</p>
    <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" id="bkT">📥 업로드 양식 받기(빈 양식)</button><button class="btn sm" id="bkTF">📥 현재 명부로 채운 양식 받기</button><label class="btn sm pri" style="cursor:pointer">📤 인원 파일 올리기<input type="file" id="bkF" accept=".xlsx,.xlsm,.xls,.ods,.csv" hidden></label></div>
    <p class="hint">양식의 「인원」 시트는 사업장별 근무자 명부(4대보험 나이 · 직종별 산재 · 연차 · 퇴사 환입), 「연차사용」 시트는 근무자별 연차 사용일(연차 소진 손익개선 · 대근비)입니다. 올리면 사업장별 인원을 확인한 뒤 「합치기」 또는 「바꾸기」로 반영하고, 단가표가 있는 사업장은 손익을 바로 다시 계산합니다.</p>
  </div></div>`;
}
function bindBK(host, re) {
  const q = x => host.querySelector(x);
  if (q('#bkT')) q('#bkT').onclick = () => bkTemplate(false);
  if (q('#bkTF')) q('#bkTF').onclick = () => bkTemplate(true);
  if (q('#bkF')) q('#bkF').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) bkUpload(f, re); };
}
