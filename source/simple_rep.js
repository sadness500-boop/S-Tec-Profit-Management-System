/* =====================================================================
 * 📊 간편 손익 — 사업장별 손익 한눈에 · 손익 구성 · 손익보고서(PDF · Word · PPT · 엑셀)
 *  관리손익 = ① 계약상 손익(견적 − 계약 직접원가: 일반관리비 · 이윤 · 절사)
 *           + ② 계약단가 vs 운영원가 차이(계약 직접원가 − 실제 직접원가)
 *           + ③ 연차 소진(쓴 연차만큼 받아온 연차비용을 지급하지 않음)
 *           + ④ 퇴사 연차 정산(연차 산정기간 366일 미달 → 받아온 연차비용 전환)
 *           + ⑤ 1년(366일) 미만 퇴사 퇴직충당금 환입
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const EZB_K = [['con', '① 계약상 손익', '견적금액 − 계약 직접원가(일반관리비 · 이윤 · 절사)'], ['dif', '② 계약단가 vs 운영원가 차이', '계약 직접원가 − 실제 직접원가(국민연금 · 고용보험 · 요율 · 수당 · 경비 기준원가)'], ['lu', '③ 연차 소진', '쓴 연차일수 × 1일 통상임금 — 받아온 연차비용을 지급하지 않음'], ['lvs', '④ 퇴사 연차 정산', '연차 산정기간 1년(366일) 미달 퇴사 — 받아온 연차비용이 손익으로 전환'], ['ret', '⑤ 퇴직충당금 환입', '입사 1년(366일) 미만 퇴사 — 받아온 퇴직충당금 회사로 환입']];
const ezB = M => ({ rev: M.rev, cc: M.cc, cost: M.cost, con: M.rev - M.cc, dif: M.cc - M.cost, lu: M.lu, lvs: M.lvs, ret: M.ret, prof: M.prof, rate: M.rate, luD: M.luD || 0 });
/* 항목별 연간 차이(계약 − 운영) */
function ezItemYear(R) {
  const out = []; ezViews(R).forEach(V => { const acc = new Map();
    R.months.forEach(M => ezViewTable(R, V, M.ym).rows.forEach(z => { const k = z.r.label, o = acc.get(k) || { part: V.name, sec: z.r.sec, label: k, c: 0, o: 0, why: '' }; o.c += z.cT; o.o += z.oT; if (!o.why) o.why = ezWhy(R, V, z); acc.set(k, o); }));
    acc.forEach(o => out.push(o)); });
  return out;
}
/* 사업장 목록(내 조직) — 단가표 · 명부 */
function ezSitesAll(y) {
  const pool = uSites(myUnit()).filter(s => !s.closed), all = pool.length ? pool : Object.values(SITE).filter(s => !s.closed);
  return all.map(s => { const R = ezTabs(s.key, y).length ? ezCalc(s.key, y) : null; return { s, R, P: ezPeople(s.key).length, B: R ? ezB(R.Y) : null }; })
    .sort((a, b) => (b.R ? 1 : 0) - (a.R ? 1 : 0) || (a.B && b.B ? a.B.rate - b.B.rate : 0) || b.P - a.P || a.s.name.localeCompare(b.s.name, 'ko'));
}
const ezSum = L => { const t = { rev: 0, cc: 0, cost: 0, con: 0, dif: 0, lu: 0, lvs: 0, ret: 0, prof: 0, luD: 0 }; L.forEach(x => Object.keys(t).forEach(k => t[k] += (x[k] || 0))); t.rate = t.rev ? t.prof / t.rev * 100 : 0; return t; };

/* ---------- 화면 — 📊 전체 사업장 손익 ---------- */
function ezAllHtml(y) {
  const LA = ezSitesAll(y), L = UI.ezAllE ? LA : LA.filter(x => x.R || x.P), sel = ezSel(LA), nOn = LA.filter(x => x.R).length, hid = LA.length - L.length, on = L.filter(x => x.R), T = ezSum(on.map(x => x.B)), op = !!UI.ezAll;
  const cell = v => `<td class="n">${v ? wonC(v) : '-'}</td>`;
  return `<details class="card" id="ezAllBox" style="--c:#0B1F8A" ${op ? 'open' : ''}><summary style="cursor:pointer;padding:12px 16px;font-weight:800;font-size:15px">📊 사업장별 손익 한눈에 — ${y}년 · 단가표 ${on.length}곳 / ${LA.length}곳 <span class="mini" style="display:inline;font-weight:600">관리손익 ${man(T.prof)}(${pct(T.rate)}) · 연차 소진 ${man(T.lu)} · 퇴사 연차 ${man(T.lvs)} · 퇴직충당 환입 ${man(T.ret)}</span></summary><div class="body">
    <div class="row" style="gap:6px;margin-bottom:8px;flex-wrap:wrap"><b>📑 전체 사업장 손익보고서</b><button class="btn sm pri" data-eza="pdf">PDF</button><button class="btn sm pri" data-eza="docx">Word</button><button class="btn sm pri" data-eza="pptx">PPT</button><button class="btn sm" data-eza="xlsx">📗 엑셀</button><button class="btn sm" data-ezq0="1" style="border-color:#C0392B;color:#C0392B">👤 1년 미만 퇴직자 현황</button></div>
    <div class="row" style="gap:6px;margin-bottom:8px;flex-wrap:wrap;padding:6px 10px;border:1px dashed #0B1F8A;border-radius:8px"><b>☑ 선택한 사업장 손익보고서</b><span class="mini" id="ezSelN" style="display:inline">${sel.length ? `${sel.length}곳 선택 — ${sel.length === 1 ? '사업장 손익보고서' : '여러 사업장을 한 파일로(요약 + 사업장별)'}` : '왼쪽 칸을 체크하세요(단가표가 있는 사업장)'}</span><button class="btn sm pri" data-ezs="pdf" ${sel.length ? '' : 'disabled'}>PDF</button><button class="btn sm pri" data-ezs="docx" ${sel.length ? '' : 'disabled'}>Word</button><button class="btn sm pri" data-ezs="pptx" ${sel.length ? '' : 'disabled'}>PPT</button><button class="btn sm" data-ezx="s" ${sel.length ? '' : 'disabled'}>📗 엑셀(간소화)</button><button class="btn sm" data-ezx="d" ${sel.length ? '' : 'disabled'}>📗 엑셀(요율반영 상세)</button><button class="btn sm" data-ezs="clr" ${sel.length ? '' : 'disabled'}>선택 지우기</button><label class="mini" style="margin-left:auto"><input type="checkbox" id="ezAllE" ${UI.ezAllE ? 'checked' : ''}> 단가표 · 명부 없는 사업장${hid ? ` ${hid}곳` : ''}도 보기</label><span class="mini">· 줄을 누르면 그 사업장으로 갑니다</span></div>
    <div class="tblw" style="max-height:520px"><table class="t" style="min-width:1250px"><thead><tr><th style="width:34px"><input type="checkbox" id="ezSelAll" title="단가표가 있는 사업장 모두 선택" ${nOn && sel.length === nOn ? 'checked' : ''} ${nOn ? '' : 'disabled'}></th><th>사업장</th><th>단가표 · 명부</th><th>견적금액(연)</th><th>실제 직접원가(연)</th><th>① 계약상 손익</th><th>② 단가 vs 원가 차이</th><th>③ 연차 소진</th><th>④ 퇴사 연차</th><th>⑤ 퇴직충당 환입</th><th>관리손익(연)</th><th>손익률</th><th>이 사업장 손익보고서</th></tr></thead><tbody>
      ${L.map(x => `<tr data-ezgo="${x.s.key}" style="cursor:pointer${x.s.key === EZ.key ? ';background:var(--soft)' : ''}"><td class="c" data-ezck="1">${x.R ? `<input type="checkbox" data-ezsel="${x.s.key}" ${sel.includes(x.s.key) ? 'checked' : ''}>` : ''}</td><td><b>${esc(x.s.name)}</b> <span class="mini" style="display:inline">${esc(brOf(x.s))}</span></td><td class="c mini">${x.R ? `✅ 단가표 · ${x.P}명` : x.P ? `<span style="color:#E8750A">단가표 없음 · ${x.P}명</span>` : '<span style="color:#8A8A8A">없음</span>'}</td>
        ${x.B ? `<td class="n">${won(x.B.rev)}</td><td class="n">${won(x.B.cost - x.B.lu - x.B.lvs - x.B.ret)}</td>${cell(x.B.con)}${cell(x.B.dif)}${cell(x.B.lu)}${cell(x.B.lvs)}${cell(x.B.ret)}<td class="n"><b>${wonC(x.B.prof)}</b></td><td class="n">${pctC(x.B.rate)}</td><td class="c" style="white-space:nowrap">${['pdf', 'docx', 'pptx'].map(f => `<button class="btn sm pri" style="padding:2px 7px;font-size:11px" data-ezrs="${x.s.key}|${f}">${{ pdf: 'PDF', docx: 'Word', pptx: 'PPT' }[f]}</button>`).join(' ')}</td>` : '<td colspan="10" class="mini c">단가표를 올리면 계산됩니다</td>'}</tr>`).join('')}
      <tr class="tot"><td></td><td>합계(${on.length}곳)</td><td></td><td class="n">${won(T.rev)}</td><td class="n">${won(T.cost - T.lu - T.lvs - T.ret)}</td>${cell(T.con)}${cell(T.dif)}${cell(T.lu)}${cell(T.lvs)}${cell(T.ret)}<td class="n"><b>${wonC(T.prof)}</b></td><td class="n">${pctC(T.rate)}</td><td></td></tr>
    </tbody></table></div>
    <p class="hint">관리손익 = ① 계약상 손익 + ② 계약단가 vs 운영원가 차이 + ③ 연차 소진 + ④ 퇴사 연차 정산 + ⑤ 퇴직충당금 환입. 실제 직접원가는 ③ ~ ⑤를 뺀 금액입니다.</p>
  </div></details>`;
}
/* 사업장 손익 구성(연 · 기준 월) */
function ezCompHtml(R) {
  const Y = ezB(R.Y), M = ezB(R.months.find(m => m.ym === EZ.ym) || R.months[0]);
  const bar = v => { const mx = Math.max(1, ...EZB_K.map(([k]) => Math.abs(Y[k]))); return `<div style="height:10px;width:${Math.round(Math.abs(v) / mx * 100)}%;background:${v >= 0 ? '#1B7A34' : '#C0392B'};border-radius:5px;min-width:${v ? 2 : 0}px"></div>`; };
  return `<h3 style="margin:10px 0 6px">🧮 관리손익 구성 — 어디서 손익이 났나</h3>
  <div class="tblw"><table class="t" style="min-width:860px"><thead><tr><th>구성</th><th>설명</th><th>${+EZ.ym.slice(5)}월</th><th>연간</th><th style="width:200px">크기</th></tr></thead><tbody>
    ${EZB_K.map(([k, n, d]) => `<tr><td><b>${n}</b></td><td class="mini">${d}</td><td class="n">${wonC(M[k])}</td><td class="n"><b>${wonC(Y[k])}</b></td><td>${bar(Y[k])}</td></tr>`).join('')}
    <tr class="tot"><td>관리손익</td><td class="mini">① ~ ⑤ 합계 = 견적금액 − 실제 직접원가</td><td class="n"><b>${wonC(M.prof)}</b></td><td class="n"><b>${wonC(Y.prof)}</b></td><td>${pct(Y.rate)}</td></tr>
  </tbody></table></div>
  <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><b>📑 이 사업장 손익보고서</b><button class="btn sm pri" data-ezr="pdf">PDF</button><button class="btn sm pri" data-ezr="docx">Word</button><button class="btn sm pri" data-ezr="pptx">PPT</button><button class="btn sm" data-ezq1="1" style="border-color:#C0392B;color:#C0392B">👤 이 사업장 1년 미만 퇴직자</button></div>`;
}
function bindEzAll(host) {
  const ae = host.querySelector('#ezAllE'); if (ae) ae.onchange = () => { UI.ezAllE = ae.checked; saveUI(); RENDER.easy(); };
  const box = host.querySelector('#ezAllBox'); if (box) box.ontoggle = () => { UI.ezAll = box.open; saveUI(); };
  host.querySelectorAll('[data-ezrs]').forEach(b => b.onclick = e => { e.stopPropagation(); const [k, f] = b.dataset.ezrs.split('|'); ezSiteReport(k, EZ.y, f); });
  host.querySelectorAll('[data-ezsel]').forEach(c => c.onchange = () => { const S = new Set(UI.ezSel || []); c.checked ? S.add(c.dataset.ezsel) : S.delete(c.dataset.ezsel); UI.ezSel = [...S]; saveUI(); RENDER.easy(); });
  host.querySelectorAll('[data-ezck]').forEach(td => td.onclick = e => e.stopPropagation());
  const sa = host.querySelector('#ezSelAll'); if (sa) sa.onchange = () => { UI.ezSel = sa.checked ? ezSitesAll(EZ.y).filter(x => x.R).map(x => x.s.key) : []; saveUI(); RENDER.easy(); };
  host.querySelectorAll('[data-ezx]').forEach(b => b.onclick = () => ezSelXlsx(EZ.y, ezSel(ezSitesAll(EZ.y)), b.dataset.ezx));
  host.querySelectorAll('[data-ezs]').forEach(b => b.onclick = () => { if (b.dataset.ezs === 'clr') { UI.ezSel = []; saveUI(); return RENDER.easy(); } ezSelReport(EZ.y, ezSel(ezSitesAll(EZ.y)), b.dataset.ezs); });
  host.querySelectorAll('[data-ezgo]').forEach(tr => tr.onclick = () => { EZ.key = tr.dataset.ezgo; UI.ezSite = EZ.key; saveUI(); RENDER.easy(); });
  host.querySelectorAll('[data-eza]').forEach(b => b.onclick = () => b.dataset.eza === 'xlsx' ? ezAllXlsx(EZ.y) : ezAllReport(EZ.y, b.dataset.eza));
  const q0 = host.querySelector('[data-ezq0]'); if (q0) q0.onclick = () => ezRetOpen(EZ.y);
  const q1 = host.querySelector('[data-ezq1]'); if (q1) q1.onclick = () => ezRetOpen(EZ.y, EZ.key);
  host.querySelectorAll('[data-ezr]').forEach(b => b.onclick = () => ezSiteReport(EZ.key, EZ.y, b.dataset.ezr));
}

/* ---------- 보고서 — 사업장 ---------- */
const ezW = v => (v < 0 ? '−' : '') + nf(Math.round(Math.abs(v || 0)));
const ezWs = v => (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.round(Math.abs(v || 0)));
function ezSiteData(key, y) {
  const R = ezCalc(key, y); if (!R) return null;
  const Y = ezB(R.Y), items = ezItemYear(R).filter(o => Math.abs(o.c - o.o) >= 1).sort((a, b) => Math.abs(b.c - b.o) - Math.abs(a.c - a.o));
  const ev = R.months.flatMap(m => m.ev.map(e => Object.assign({ m: +m.ym.slice(5) }, e)));
  const co = (ezUp(key, y) || {}).co || coNameOf(SITE[key]), STD = coStd(co, y);
  return { R, Y, items, ev, co, STD, s: SITE[key] };
}
function ezCompRows(Y) { return EZB_K.map(([k, n, d]) => [n, d, ezWs(Y[k]), Y.rev ? pct(Y[k] / Y.rev * 100) : '-']).concat([{ tot: 1, cells: ['관리손익', '①부터 ⑤까지 합계', ezWs(Y.prof), pct(Y.rate)] }]); }
function ezSiteBlocks(D) {
  const { R, Y, items, ev, s } = D, y = R.y;
  const B = [{ k: 'title', t: '사업장 손익보고서', approval: APPROVAL.slice(0, 3), sub: `${s.name} · ${brOf(s)} · ${y}년 운영원가 기준 관리손익` },
    { k: 'info', rows: [['사업장', s.name, '소속', brOf(s)], ['단가표', R.T.map(t => `${t.name} ${t.cols.reduce((a, c) => a + (+c.heads || 0), 0)}명`).join(' · '), '명부', `${ezPeople(R.key).length}명`], ['원가 기준', D.STD && D.STD.src ? D.STD.src : `${D.co} 회사 요율`, '작성', `${whoAmI() || '-'} · ${fmtDs(kstNow())}`]] },
    { k: 'h', t: '1. 관리손익 요약' },
    { k: 'box', title: `${y}년 관리손익 ${ezWs(Y.prof)}원 (손익률 ${pct(Y.rate)})`, items: [`견적금액 ${won(Y.rev)} · 실제 직접원가 ${won(Y.cost - Y.lu - Y.lvs - Y.ret)}`, `계약단가 vs 운영원가 차이 ${ezWs(Y.dif)}원 · 연차 소진 ${ezWs(Y.lu)}원(${nf(Y.luD, 1)}일) · 퇴사 연차 정산 ${ezWs(Y.lvs)}원 · 퇴직충당금 환입 ${ezWs(Y.ret)}원`] },
    { k: 'h', t: '2. 관리손익 구성(연간)' },
    { k: 'table', head: ['구성', '설명', '금액(원)', '견적 대비'], rows: ezCompRows(Y), w: [1.8, 3.4, 1.2, .8], align: ['', '', 'r', 'r'], size: 16 },
    { k: 'h', t: '3. 월별 관리손익(만원)' },
    { k: 'table', head: ['월', '견적금액', '계약 직접원가', '실제 직접원가', '② 차이', '③ 연차 소진', '④ 퇴사 연차', '⑤ 퇴직충당', '관리손익', '손익률'], w: [.5, 1.05, 1.05, 1.05, .95, .9, .9, .9, 1, .7], align: ['c', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r'], size: 14,
      rows: R.months.map(m => { const b = ezB(m); return [`${+m.ym.slice(5)}월`, mn(b.rev), mn(b.cc), mn(b.cost - b.lu - b.lvs - b.ret), mn(b.dif), b.lu ? mn(b.lu) : '-', b.lvs ? mn(b.lvs) : '-', b.ret ? mn(b.ret) : '-', mn(b.prof), pct(b.rate)]; }).concat([{ tot: 1, cells: ['연간', mn(Y.rev), mn(Y.cc), mn(Y.cost - Y.lu - Y.lvs - Y.ret), mn(Y.dif), mn(Y.lu), mn(Y.lvs), mn(Y.ret), mn(Y.prof), pct(Y.rate)] }]) },
    { k: 'h', t: '4. 계약단가 vs 운영원가 — 항목별 차이(연간)' },
    items.length ? { k: 'table', head: ['직종', '항목', '계약(연)', '운영(연)', '차이(계약 − 운영)', '사유'], w: [.7, 1.5, 1.1, 1.1, 1.1, 2.6], align: ['c', '', 'r', 'r', 'r', ''], size: 14, rows: items.slice(0, 30).map(o => [o.part, o.label, ezW(o.c), ezW(o.o), ezWs(o.c - o.o), o.why || '']) } : { k: 'p', t: '계약과 다른 항목이 없습니다.' },
    { k: 'h', t: '5. 연차 소진 · 퇴사 정산 내역' }];
  const evs = ev.filter(e => ['lu', 'lvs', 'ret'].includes(e.k));
  B.push(evs.length ? { k: 'table', head: ['월', '구분', '내용', '손익(원)'], w: [.5, 1.1, 4.6, 1], align: ['c', 'c', '', 'r'], size: 14, rows: evs.map(e => [`${e.m}월`, { lu: '③ 연차 소진', lvs: '④ 퇴사 연차', ret: '⑤ 퇴직충당 환입' }[e.k], e.n, ezWs(e.a)]) } : { k: 'p', t: '연차 사용 · 퇴사 내역이 없습니다(명부의 월별 연차 · 퇴사일을 넣으면 나옵니다).' });
  B.push({ k: 'h', t: '6. 기준' }, { k: 'bullets', items: ['국민연금: 그 달 만 60세 이상 제외 · 고용보험: 65세 이후 입사자 실업급여 제외(승계 반영한 사람은 계속가입)', '연차: 입사 1년(366일) 미만 — 만근 1개월마다 1일(최대 11일), 1년(366일째 근무) 이후 15일(2년마다 1일 가산, 최대 25일)', '퇴사 연차 정산: 1년 미만은 받아온 연차비용 − 생긴 월차, 1년 이상은 마지막 연차 산정기간이 366일 미달이면 그 기간 연차비용 전부', '퇴직충당금 환입: 입사 후 366일째 근무 전 퇴사 — 퇴직금이 생기지 않아 받아온 충당금 전부', '연차 소진: 쓴 날 × 1일 통상임금(통상시급 × 8시간)을 지급하지 않은 연차비용으로 봄'] });
  return B;
}
function ezSiteSlides(D) {
  const { R, Y, items, ev, s } = D, y = R.y, S = []; let no = 1;
  S.push([Rc(0, 0, SLW, SLH, '0C2350'), Rc(.7, 1.3, .14, 1.5, C.green), T(1.0, 1.15, 9, .5, `${APP.org} · ${brOf(s)}`, { size: 15, color: 'B9C3EC' }), T(1.0, 1.65, 11, 1.5, `${s.name}\n${y}년 사업장 손익보고`, { size: 28, bold: true, color: 'FFFFFF' }), T(1.0, 3.45, 9, .5, `계약단가 vs 운영원가 · 연차 소진 · 퇴사 정산`, { size: 14, color: 'D7DEFF' }), Im(1.0, 5.4, 1.15, 1.15, ASSET.icon), T(2.3, 5.5, 6, .5, APP.name, { size: 14, bold: true, color: 'FFFFFF' }), T(2.3, 5.9, 8, .5, 'Designed & Developed by Rat Rae Choi', { size: 11, color: 'B9C3EC' })]);
  const kp = [['관리손익(연)', man(Y.prof), `손익률 ${pct(Y.rate)}`, C.navy], ['② 단가 vs 원가', man(Y.dif), '계약 − 실제 직접원가', '2A44D4'], ['③ 연차 소진', man(Y.lu), `${nf(Y.luD, 1)}일`, C.green], ['④ 퇴사 연차', man(Y.lvs), '366일 미달 전환', '7A2E8E'], ['⑤ 퇴직충당 환입', man(Y.ret), '1년 미만 퇴사', 'C0392B']];
  const s2 = slideBase('1. 관리손익 요약 · 구성', ++no, `${s.name} · ${y}년`);
  kp.forEach((k, i) => { const x = .45 + i * 2.5; s2.push(Rc(x, 1.15, 2.35, 1.35, i ? 'FFFFFF' : k[3], { line: i ? 'DCE3F3' : undefined, r: .12 }), T(x + .15, 1.2, 2.1, .35, k[0], { size: 11, color: i ? C.gray : 'D7DEFF', bold: true }), T(x + .15, 1.5, 2.1, .6, k[1], { size: 21, bold: true, color: i ? k[3] : 'FFFFFF' }), T(x + .15, 2.08, 2.1, .35, k[2], { size: 10, color: i ? C.gray : 'D7DEFF' })); });
  s2.push(Tb(.45, 2.75, 12.45, tblRows(['구성', '설명', '금액(원)', '견적 대비'], ezCompRows(Y), { align: ['', '', 'r', 'r'] }), [3, 6.45, 1.8, 1.2], { size: 11 }));
  S.push(s2);
  S.push(slideBase('2. 월별 관리손익', ++no, `${s.name} · ${y}년`).concat([Tb(.45, 1.1, 12.45, tblRows(['월', '견적금액', '실제 직접원가', '② 차이', '③ 연차', '④ 퇴사 연차', '⑤ 퇴직충당', '관리손익', '손익률'], R.months.map(m => { const b = ezB(m); return [`${+m.ym.slice(5)}월`, mn(b.rev), mn(b.cost - b.lu - b.lvs - b.ret), mn(b.dif), b.lu ? mn(b.lu) : '-', b.lvs ? mn(b.lvs) : '-', b.ret ? mn(b.ret) : '-', mn(b.prof), pct(b.rate)]; }).concat([{ tot: 1, cells: ['연간', mn(Y.rev), mn(Y.cost - Y.lu - Y.lvs - Y.ret), mn(Y.dif), mn(Y.lu), mn(Y.lvs), mn(Y.ret), mn(Y.prof), pct(Y.rate)] }]), { align: ['c', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r'] }), [.8, 1.6, 1.7, 1.4, 1.3, 1.4, 1.4, 1.6, 1.25], { size: 9.5 })]));
  const top = items.slice(0, 14);
  S.push(slideBase('3. 계약단가 vs 운영원가 — 항목별 차이(연간)', ++no, `${s.name} · ${y}년`).concat([top.length ? Tb(.45, 1.1, 12.45, tblRows(['직종', '항목', '계약(만원)', '운영(만원)', '차이(만원)', '사유'], top.map(o => [o.part, o.label, mn(o.c), mn(o.o), mn(o.c - o.o), o.why || '']), { align: ['c', '', 'r', 'r', 'r', ''] }), [.9, 2.2, 1.4, 1.4, 1.4, 5.15], { size: 9.5 }) : T(.45, 1.3, 12, .6, '계약과 다른 항목이 없습니다', { size: 14, color: C.gray })]));
  const luM = {}; ev.filter(e => e.k === 'lu').forEach(e => { const o = luM[e.m] = luM[e.m] || { m: e.m, k: 'lu', a: 0, n: 0, who: new Set() }; o.a += e.a; o.who.add(e.who); });
  const evs = Object.values(luM).map(o => ({ m: o.m, k: 'lu', a: o.a, n: `${o.who.size}명 연차 사용 — ${[...o.who].slice(0, 6).join(' · ')}${o.who.size > 6 ? ' 외' : ''}` })).concat(ev.filter(e => e.k === 'lvs' || e.k === 'ret')).sort((a, b) => a.m - b.m).slice(0, 14);
  S.push(slideBase('4. 연차 소진 · 퇴사 정산', ++no, `${s.name} · ${y}년`).concat([evs.length ? Tb(.45, 1.1, 12.45, tblRows(['월', '구분', '내용', '손익(원)'], evs.map(e => [`${e.m}월`, { lu: '③ 연차 소진', lvs: '④ 퇴사 연차', ret: '⑤ 퇴직충당 환입' }[e.k], e.n, ezWs(e.a)]), { align: ['c', 'c', '', 'r'] }), [.8, 1.7, 8.25, 1.7], { size: 9.5 }) : T(.45, 1.3, 12, .6, '연차 사용 · 퇴사 내역이 없습니다', { size: 14, color: C.gray }),
    T(.45, 6.3, 12.4, .7, '④ 1년 미만: 받아온 연차비용 − 생긴 월차 · 1년 이상: 마지막 연차 산정기간 366일 미달분 전부   ⑤ 입사 후 366일째 근무 전 퇴사 — 퇴직충당금 전부 환입', { size: 10, color: C.gray })]));
  return S;
}
function ezSiteReport(key, y, fm) {
  const D = ezSiteData(key, y); if (!D) { toast('이 사업장은 단가표가 없어 보고서를 만들 수 없습니다'); return; }
  const name = `${fileStamp()}_${safeName(D.s.name)}_${String(y).slice(2)}년_사업장손익보고서`;
  if (fm === 'pptx') return outSlides(ezSiteSlides(D), name, 'pptx');
  return outBlocks(ezSiteBlocks(D), name, fm);
}

/* ---------- 보고서 — 전체 사업장 ---------- */
function ezAllData(y) { const L = ezSitesAll(y), on = L.filter(x => x.R); return { y, L, on, T: ezSum(on.map(x => x.B)), off: L.filter(x => !x.R) }; }
function ezAllBlocks(D) {
  const { y, on, T, off } = D, org = ouLabel(myUnit()) || APP.org;
  const B = [{ k: 'title', t: '사업장별 손익보고서', approval: APPROVAL, sub: `${org} · ${y}년 · 단가표 ${on.length}곳 운영원가 기준 관리손익` },
    { k: 'h', t: '1. 요약' },
    { k: 'box', title: `관리손익 ${ezWs(T.prof)}원 (손익률 ${pct(T.rate)}) — ${on.length}곳`, items: [`견적금액 ${won(T.rev)} · 실제 직접원가 ${won(T.cost - T.lu - T.lvs - T.ret)}`, `계약단가 vs 운영원가 차이 ${ezWs(T.dif)}원 · 연차 소진 ${ezWs(T.lu)}원 · 퇴사 연차 정산 ${ezWs(T.lvs)}원 · 퇴직충당금 환입 ${ezWs(T.ret)}원`, `적자 사업장 ${on.filter(x => x.B.prof < 0).length}곳 · 손익률 3% 미만 ${on.filter(x => x.B.rate < 3).length}곳`] },
    { k: 'h', t: '2. 관리손익 구성(전체)' },
    { k: 'table', head: ['구성', '설명', '금액(원)', '견적 대비'], rows: ezCompRows(T), w: [1.8, 3.4, 1.2, .8], align: ['', '', 'r', 'r'], size: 16 },
    { k: 'h', t: '3. 사업장별 관리손익(손익률 낮은 순)' },
    { k: 'table', head: ['사업장', '견적금액', '① 계약상', '② 단가 vs 원가', '③ 연차 소진', '④ 퇴사 연차', '⑤ 퇴직충당', '관리손익', '손익률'], w: [1.9, 1.1, .95, 1, .85, .85, .85, 1, .65], align: ['', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r'], size: 14, rows: on.map(x => [x.s.name, mn(x.B.rev), mn(x.B.con), mn(x.B.dif), x.B.lu ? mn(x.B.lu) : '-', x.B.lvs ? mn(x.B.lvs) : '-', x.B.ret ? mn(x.B.ret) : '-', mn(x.B.prof), pct(x.B.rate)]).concat([{ tot: 1, cells: ['합계', mn(T.rev), mn(T.con), mn(T.dif), mn(T.lu), mn(T.lvs), mn(T.ret), mn(T.prof), pct(T.rate)] }]) },
    { k: 'p', t: '금액 단위: 만원(1~4번 표 기준 · 견적 대비 비율은 견적금액 대비).', color: C.gray }];
  const evs = on.flatMap(x => x.R.months.flatMap(m => m.ev.filter(e => e.k !== 'lu').map(e => [x.s.name, `${+m.ym.slice(5)}월`, { lvs: '④ 퇴사 연차', ret: '⑤ 퇴직충당 환입' }[e.k], e.n, ezWs(e.a)])));
  B.push({ k: 'h', t: '4. 퇴사 정산 내역(④ · ⑤)' }, evs.length ? { k: 'table', head: ['사업장', '월', '구분', '내용', '손익(원)'], w: [1.3, .5, 1, 3.6, .9], align: ['', 'c', 'c', '', 'r'], size: 13, rows: evs } : { k: 'p', t: '퇴사 정산 내역이 없습니다.' });
  if (off.length) B.push({ k: 'h', t: '5. 단가표가 없는 사업장' }, { k: 'p', t: off.map(x => `${x.s.name}${x.P ? `(명부 ${x.P}명)` : ''}`).join(' · ') + ' — 단가표를 올리면 명부와 맞춰 바로 계산됩니다.', color: C.gray });
  return B;
}
function ezAllSlides(D) {
  const { y, on } = D, TT = D.T, org = ouLabel(myUnit()) || APP.org, S = []; let no = 1;
  S.push([Rc(0, 0, SLW, SLH, '0C2350'), Im(SLW * .5, .4, SLW * .47, SLH - .8, ASSET.hero, { contain: true }), Rc(.7, 1.3, .14, 1.5, C.green), T(1.0, 1.15, 6.4, .5, `${APP.org} · ${org}`, { size: 15, color: 'B9C3EC' }), T(1.0, 1.65, 6.0, 1.5, `${y}년\n사업장별 손익보고`, { size: 28, bold: true, color: 'FFFFFF' }), T(1.0, 3.35, 6.2, .5, `단가표 ${on.length}곳 · 운영원가 기준`, { size: 14, color: 'D7DEFF' }), Im(1.0, 5.4, 1.15, 1.15, ASSET.icon), T(2.3, 5.5, 5, .5, APP.name, { size: 14, bold: true, color: 'FFFFFF' }), T(2.3, 5.9, 5.2, .5, 'Designed & Developed by Rat Rae Choi', { size: 11, color: 'B9C3EC' })]);
  const kp = [['관리손익(연)', man(TT.prof), `손익률 ${pct(TT.rate)}`, C.navy], ['② 단가 vs 원가', man(TT.dif), '계약 − 실제', '2A44D4'], ['③ 연차 소진', man(TT.lu), `${nf(TT.luD, 1)}일`, C.green], ['④ 퇴사 연차', man(TT.lvs), '366일 미달', '7A2E8E'], ['⑤ 퇴직충당 환입', man(TT.ret), '1년 미만 퇴사', 'C0392B']];
  const s2 = slideBase('1. 관리손익 요약 · 구성', ++no, `${org} · ${y}년`);
  kp.forEach((k, i) => { const x = .45 + i * 2.5; s2.push(Rc(x, 1.15, 2.35, 1.35, i ? 'FFFFFF' : k[3], { line: i ? 'DCE3F3' : undefined, r: .12 }), T(x + .15, 1.2, 2.1, .35, k[0], { size: 11, color: i ? C.gray : 'D7DEFF', bold: true }), T(x + .15, 1.5, 2.1, .6, k[1], { size: 21, bold: true, color: i ? k[3] : 'FFFFFF' }), T(x + .15, 2.08, 2.1, .35, k[2], { size: 10, color: i ? C.gray : 'D7DEFF' })); });
  s2.push(Tb(.45, 2.75, 12.45, tblRows(['구성', '설명', '금액(원)', '견적 대비'], ezCompRows(TT), { align: ['', '', 'r', 'r'] }), [3, 6.45, 1.8, 1.2], { size: 11 }));
  S.push(s2);
  for (let i = 0; i < Math.max(1, on.length); i += 14) S.push(slideBase(`2. 사업장별 관리손익${on.length > 14 ? ` (${i / 14 + 1})` : ''}`, ++no, `${org} · ${y}년`).concat([Tb(.45, 1.1, 12.45, tblRows(['사업장', '견적(만원)', '① 계약상', '② 단가 vs 원가', '③ 연차', '④ 퇴사 연차', '⑤ 퇴직충당', '관리손익', '손익률'], on.slice(i, i + 14).map(x => [x.s.name, mn(x.B.rev), mn(x.B.con), mn(x.B.dif), x.B.lu ? mn(x.B.lu) : '-', x.B.lvs ? mn(x.B.lvs) : '-', x.B.ret ? mn(x.B.ret) : '-', mn(x.B.prof), pct(x.B.rate)]).concat(i + 14 >= on.length ? [{ tot: 1, cells: ['합계', mn(TT.rev), mn(TT.con), mn(TT.dif), mn(TT.lu), mn(TT.lvs), mn(TT.ret), mn(TT.prof), pct(TT.rate)] }] : []), { align: ['', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r'] }), [3, 1.35, 1.2, 1.4, 1.1, 1.1, 1.1, 1.3, .9], { size: 9.5 })]));
  return S;
}
function ezAllReport(y, fm) {
  const D = ezAllData(y); if (!D.on.length) { toast('단가표가 있는 사업장이 없습니다 — 사업장마다 ① 계약단가표를 먼저 올리세요', 4000); return; }
  const name = `${fileStamp()}_${safeName(ouLabel(myUnit()) || '전체')}_${String(y).slice(2)}년_사업장별손익보고서`;
  if (fm === 'pptx') return outSlides(ezAllSlides(D), name, 'pptx');
  return outBlocks(ezAllBlocks(D), name, fm);
}
async function ezAllXlsx(y) {
  const D = ezAllData(y); busy(true, '엑셀 만드는 중…');
  try {
    const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('사업장별 손익');
    ezxTitle(ws, `${y}년 사업장별 관리손익`, '관리손익 = ① 계약상 손익 + ② 계약단가 vs 운영원가 차이 + ③ 연차 소진 + ④ 퇴사 연차 정산 + ⑤ 퇴직충당금 환입', 13);
    ezxHead(ws, 4, ['사업장', '소속', '단가표', '명부(명)', '견적금액(연)', '실제 직접원가(연)', '① 계약상 손익', '② 단가 vs 원가 차이', '③ 연차 소진', '④ 퇴사 연차 정산', '⑤ 퇴직충당 환입', '관리손익(연)', '손익률'], 'FF1F3864');
    let r = 5; D.L.forEach(x => { const b = x.B; const row = ezxRow(ws, r++, [x.s.name, brOf(x.s), x.R ? '있음' : '없음', x.P, ...(b ? [ezxR(b.rev), ezxR(b.cost - b.lu - b.lvs - b.ret), ezxR(b.con), ezxR(b.dif), ezxR(b.lu), ezxR(b.lvs), ezxR(b.ret), ezxR(b.prof), b.rate / 100] : ['', '', '', '', '', '', '', '', ''])]); row.getCell(13).numFmt = '0.0%'; for (let k = 1; k <= 13; k++) ezxBox(row.getCell(k)); if (b) { [8, 9, 10, 11].forEach(k => ezxDiff(row.getCell(k))); const p = row.getCell(12); ezxFont(p, { bold: true, color: { argb: b.prof < 0 ? EZC.minus : EZC.plus } }); ezxFill(p, EZC.prof); } else ezxFont(row.getCell(3), { color: { argb: EZC.minus } }); });
    const T = D.T, tr = ezxRow(ws, r++, ['합계', '', `${D.on.length}곳`, '', ezxR(T.rev), ezxR(T.cost - T.lu - T.lvs - T.ret), ezxR(T.con), ezxR(T.dif), ezxR(T.lu), ezxR(T.lvs), ezxR(T.ret), ezxR(T.prof), T.rate / 100], { bold: true, fill: EZC.tot }); tr.getCell(13).numFmt = '0.0%';
    [26, 12, 8, 9, 15, 15, 14, 15, 13, 13, 13, 15, 9].forEach((w, i) => ws.getColumn(i + 1).width = w); ws.views = [{ state: 'frozen', ySplit: 4, xSplit: 1, showGridLines: false }]; ezxStyle(ws);
    const w2 = wb.addWorksheet('퇴사 · 연차 내역'); ezxTitle(w2, `${y}년 연차 소진 · 퇴사 정산 내역`, '③ 연차 소진 · ④ 퇴사 연차 정산(366일 미달) · ⑤ 1년 미만 퇴직충당금 환입', 5);
    ezxHead(w2, 4, ['사업장', '월', '구분', '내용', '손익(원)'], 'FF1F3864'); let r2 = 5;
    D.on.forEach(x => x.R.months.forEach(m => m.ev.forEach(e => { const row = ezxRow(w2, r2++, [x.s.name, `${+m.ym.slice(5)}월`, { lu: '③ 연차 소진', lvs: '④ 퇴사 연차', ret: '⑤ 퇴직충당 환입' }[e.k] || e.k, e.n, ezxR(e.a)], { wrap: [3] }); ezxDiff(row.getCell(5)); })));
    [24, 6, 14, 80, 14].forEach((w, i) => w2.getColumn(i + 1).width = w); ezxStyle(w2);
    await xlSave(wb, `${fileStamp()}_${safeName(ouLabel(myUnit()) || '전체')}_${String(y).slice(2)}년_사업장별손익.xlsx`);
  } catch (e) { console.error(e); toast('엑셀을 만들지 못했습니다: ' + e.message); } finally { busy(false); }
}

/* ---------- 👤 1년(366일) 미만 퇴직자 현황 — 퇴직충당금 환입 · 연차 정산 ---------- */
function ezRetList(y, only) {
  const rows = [];
  ezSitesAll(y).filter(x => !only || x.s.key === only).forEach(x => {
    const T = x.R ? x.R.T : ezTabs(x.s.key, y);
    ezPeople(x.s.key).filter(p => p.hire && p.quit && p.quit.slice(0, 4) === String(y) && ezYears(p.hire, p.quit) === 0 && !p.moved).forEach(p => {
      const tb = T.find(t => t.id === p.tb), col = tb && tb.cols.find(c => c.c === p.col), ym = p.quit.slice(0, 7);
      const M = x.R && x.R.months.find(m => m.ym === ym), ev = M ? M.ev.filter(e => e.who === p.name) : [];
      const ret = ev.filter(e => e.k === 'ret').reduce((a, e) => a + e.a, 0), lvs = ev.filter(e => e.k === 'lvs').reduce((a, e) => a + e.a, 0);
      rows.push({ site: x.s.name, key: x.s.key, part: col ? col.part : (p.part || ''), work: col ? col.label : (p.work || p.role || ''), name: p.name, hire: p.hire, quit: p.quit, days: Math.round((parseD(p.quit) - parseD(p.hire)) / 864e5) + 1, mon: monthsSpan(p.hire, p.quit), ret, lvs, ok: !!(x.R && col) });
    });
  });
  return rows.sort((a, b) => a.quit.localeCompare(b.quit) || a.site.localeCompare(b.site, 'ko'));
}
function ezRetOpen(y, only) {
  const L = ezRetList(y, only), tot = L.reduce((a, r) => ({ ret: a.ret + r.ret, lvs: a.lvs + r.lvs }), { ret: 0, lvs: 0 }), sites = new Set(L.map(r => r.site)).size;
  openModal(`<h3>👤 ${y}년 1년(366일) 미만 퇴직자 현황${only ? ` — ${esc(SITE[only].name)}` : ''}</h3>
    <div class="kpis" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">${[['퇴직자', `${L.length}명`, `${sites}개 사업장`, '#0B1F8A'], ['⑤ 퇴직충당금 환입', man(tot.ret), '회사로 환입(손익 전환)', '#C0392B'], ['④ 연차 정산', man(tot.lvs), '받아온 연차비용 − 월차', '#7A2E8E'], ['합계', man(tot.ret + tot.lvs), '손익 전환 합계', '#1B7A34']].map(([t, v, s, c]) => `<div class="kpi" style="--c:${c}"><small>${t}</small><b>${v}</b><span>${s}</span></div>`).join('')}</div>
    <div class="row" style="gap:6px;margin:8px 0;flex-wrap:wrap"><b>내려받기</b><button class="btn sm" data-ezq="xlsx">📗 엑셀</button><button class="btn sm pri" data-ezq="pdf">PDF</button><button class="btn sm pri" data-ezq="docx">Word</button><button class="btn sm pri" data-ezq="pptx">PPT</button></div>
    ${L.length ? `<div class="tblw" style="max-height:440px"><table class="t" style="min-width:1000px"><thead><tr><th>퇴사월</th><th>사업장</th><th>직종 · 근무지</th><th>성명</th><th>입사일</th><th>퇴사일</th><th>근무일수</th><th>⑤ 퇴직충당 환입</th><th>④ 연차 정산</th><th>합계</th></tr></thead><tbody>
      ${L.map(r => `<tr data-ezgo2="${r.key}" style="cursor:pointer"><td class="c">${+r.quit.slice(5, 7)}월</td><td><b>${esc(r.site)}</b></td><td class="mini">${esc([r.part, r.work].filter(Boolean).join(' · '))}</td><td class="c"><b>${esc(r.name)}</b></td><td class="c">${fmtDs(r.hire)}</td><td class="c">${fmtDs(r.quit)}</td><td class="n">${nf(r.days)}일 <span class="mini" style="display:inline">(${nf(r.mon, 1)}개월)</span></td>${r.ok ? `<td class="n">${dC(r.ret)}</td><td class="n">${dC(r.lvs)}</td><td class="n"><b>${dC(r.ret + r.lvs)}</b></td>` : '<td colspan="3" class="c mini" style="color:#E8750A">단가표 · 근무지가 없어 금액 계산 전</td>'}</tr>`).join('')}
      <tr class="tot"><td colspan="7">합계 ${L.length}명</td><td class="n">${dC(tot.ret)}</td><td class="n">${dC(tot.lvs)}</td><td class="n"><b>${dC(tot.ret + tot.lvs)}</b></td></tr></tbody></table></div>` : `<div class="empty" style="padding:18px">${y}년에 입사 1년(366일) 미만으로 퇴사한 사람이 없습니다. 사원명부(퇴사일 포함)를 올리면 여기에 나옵니다.</div>`}
    <p class="hint">기준: 입사일부터 1년 되는 날(366일째)까지 근무하지 못하고 퇴사 → 퇴직금이 생기지 않아 받아온 퇴직충당금 전부를 회사로 환입. 연차는 받아온 연차비용에서 생긴 월차(만근 1개월마다 1일, 최대 11일)를 뺀 금액. 줄을 누르면 그 사업장으로 갑니다.</p>
    <div class="mrow"><button class="btn" id="ezqNo">닫기</button></div>`, md => {
    md.querySelector('#ezqNo').onclick = closeModal;
    md.querySelectorAll('[data-ezgo2]').forEach(tr => tr.onclick = () => { closeModal(); EZ.key = tr.dataset.ezgo2; UI.ezSite = EZ.key; saveUI(); RENDER.easy(); });
    md.querySelectorAll('[data-ezq]').forEach(b => b.onclick = () => ezRetOut(y, b.dataset.ezq, only));
  }, 2);
}
function ezRetOut(y, fm, only) {
  const L = ezRetList(y, only), org = only ? SITE[only].name : (ouLabel(myUnit()) || APP.org), tot = L.reduce((a, r) => ({ ret: a.ret + r.ret, lvs: a.lvs + r.lvs }), { ret: 0, lvs: 0 });
  const name = `${fileStamp()}_${safeName(org)}_${String(y).slice(2)}년_1년미만퇴직자현황`;
  const head = ['퇴사월', '사업장', '직종 · 근무지', '성명', '입사일', '퇴사일', '근무일수', '⑤ 퇴직충당 환입', '④ 연차 정산', '합계'];
  const sd = d => d.slice(2).replace(/-/g, '.'), row = r => [`${+r.quit.slice(5, 7)}월`, r.site, [r.part, r.work].filter(Boolean).join(' · '), r.name, sd(r.hire), sd(r.quit), `${nf(r.days)}일`, r.ok ? ezWs(r.ret) : '계산 전', r.ok ? ezWs(r.lvs) : '-', r.ok ? ezWs(r.ret + r.lvs) : '-'];
  const totRow = { tot: 1, cells: [`합계`, `${L.length}명`, '', '', '', '', '', ezWs(tot.ret), ezWs(tot.lvs), ezWs(tot.ret + tot.lvs)] };
  if (fm === 'xlsx') return (async () => { busy(true, '엑셀 만드는 중…'); try {
    const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('1년 미만 퇴직자');
    ezxTitle(ws, `${y}년 1년(366일) 미만 퇴직자 현황 — ${org}`, '입사 후 366일째 근무 전 퇴사 → 퇴직충당금 전부 회사로 환입 · 연차는 받아온 연차비용 − 생긴 월차', 10);
    ezxHead(ws, 4, head, 'FF1F3864'); let r = 5;
    L.forEach(x => { const rw = ezxRow(ws, r++, [`${+x.quit.slice(5, 7)}월`, x.site, [x.part, x.work].filter(Boolean).join(' · '), x.name, x.hire, x.quit, x.days, x.ok ? ezxR(x.ret) : '계산 전', x.ok ? ezxR(x.lvs) : '', x.ok ? ezxR(x.ret + x.lvs) : '']); for (let k = 1; k <= 10; k++) ezxBox(rw.getCell(k)); [8, 9, 10].forEach(k => ezxDiff(rw.getCell(k))); });
    const tr = ezxRow(ws, r++, ['합계', `${L.length}명`, '', '', '', '', '', ezxR(tot.ret), ezxR(tot.lvs), ezxR(tot.ret + tot.lvs)], { bold: true, fill: EZC.tot }); for (let k = 1; k <= 10; k++) ezxBox(tr.getCell(k));
    [7, 24, 22, 10, 12, 12, 9, 16, 14, 16].forEach((w, i) => ws.getColumn(i + 1).width = w); ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: false }]; ezxStyle(ws);
    await xlSave(wb, name + '.xlsx'); } catch (e) { console.error(e); toast('엑셀을 만들지 못했습니다: ' + e.message); } finally { busy(false); } })();
  if (fm === 'pptx') { const S = [];
    for (let i = 0; i < Math.max(1, L.length); i += 13) S.push(slideBase(`1년(366일) 미만 퇴직자 현황${L.length > 13 ? ` (${i / 13 + 1})` : ''}`, S.length + 1, `${org} · ${y}년 · ${L.length}명 · 환입 ${man(tot.ret)} · 연차 ${man(tot.lvs)}`).concat([Tb(.45, 1.1, 12.45, tblRows(head, L.slice(i, i + 13).map(row).concat(i + 13 >= L.length ? [totRow] : []), { align: ['c', '', '', 'c', 'c', 'c', 'r', 'r', 'r', 'r'] }), [.75, 2.1, 1.9, .95, 1.05, 1.05, .85, 1.35, 1.2, 1.25], { size: 9.5 }), T(.45, 6.45, 12.4, .5, '입사 후 366일째 근무 전 퇴사 → 퇴직금이 생기지 않아 받아온 퇴직충당금 전부 회사로 환입 · 연차는 받아온 연차비용 − 생긴 월차(최대 11일)', { size: 10, color: C.gray })]));
    return outSlides(S, name, 'pptx'); }
  return outBlocks([{ k: 'title', t: '1년 미만 퇴직자 현황', approval: APPROVAL.slice(0, 3), sub: `${org} · ${y}년 · 퇴직충당금 환입 · 연차 정산(손익 전환)` },
    { k: 'box', title: `${L.length}명 · 손익 전환 ${ezWs(tot.ret + tot.lvs)}원`, items: [`⑤ 퇴직충당금 환입 ${ezWs(tot.ret)}원 · ④ 연차 정산 ${ezWs(tot.lvs)}원`, '기준: 입사일부터 1년 되는 날(366일째)까지 근무하지 못하고 퇴사 — 퇴직금 · 연차 15일이 생기지 않음'] },
    L.length ? { k: 'table', head: ['퇴사월', '사업장 · 직종 · 근무지', '성명', '입사일 → 퇴사일', '근무일수', '⑤ 퇴직충당 환입', '④ 연차 정산', '합계'], rows: L.map(r => [`${+r.quit.slice(5, 7)}월`, `${r.site}\n${[r.part, r.work].filter(Boolean).join(' · ')}`, r.name, `${sd(r.hire)} → ${sd(r.quit)}`, `${nf(r.days)}일`, r.ok ? ezWs(r.ret) : '계산 전', r.ok ? ezWs(r.lvs) : '-', r.ok ? ezWs(r.ret + r.lvs) : '-']).concat([{ tot: 1, cells: ['합계', `${L.length}명`, '', '', '', ezWs(tot.ret), ezWs(tot.lvs), ezWs(tot.ret + tot.lvs)] }]), w: [.5, 2.1, .7, 1.45, .65, 1.1, 1, 1.1], align: ['c', '', 'c', 'c', 'r', 'r', 'r', 'r'] } : { k: 'p', t: '해당하는 퇴직자가 없습니다.' }], name, fm);
}

/* ---------- ☑ 선택한 사업장 손익보고서 — 1곳은 사업장 보고서, 여러 곳은 한 파일(요약 + 사업장별) ---------- */
function ezSel(LA) { const ok = new Set(LA.filter(x => x.R).map(x => x.s.key)); return (UI.ezSel || []).filter(k => ok.has(k)); }
function ezSelReport(y, keys, fm) {
  if (!keys.length) return toast('보고서에 넣을 사업장을 체크하세요');
  if (keys.length === 1) return ezSiteReport(keys[0], y, fm);
  const A = ezAllData(y), on = A.on.filter(x => keys.includes(x.s.key)), D = { y, L: on, on, off: [], T: ezSum(on.map(x => x.B)) };
  const name = `${fileStamp()}_선택${on.length}곳_${String(y).slice(2)}년_사업장손익보고서`;
  const sites = on.map(x => ezSiteData(x.s.key, y)).filter(Boolean);
  if (fm === 'pptx') { const S0 = ezAllSlides(D); S0[0] = S0[0].map(e => e && e.t === 'text' && /사업장별 손익보고/.test(e.text || '') ? Object.assign({}, e, { text: `${y}년\n선택 사업장 손익보고` }) : e);
    return outSlides(S0.concat(...sites.map(d => ezSiteSlides(d))), name, 'pptx'); }
  const B = ezAllBlocks(D); B[0] = Object.assign({}, B[0], { t: '선택 사업장 손익보고서', sub: `${on.map(x => x.s.name).join(' · ')} · ${y}년 운영원가 기준 관리손익` });
  sites.forEach(d => { B.push({ k: 'pb' }); ezSiteBlocks(d).forEach(b => B.push(b.k === 'title' ? { k: 'h', t: `■ ${d.s.name} — 사업장 손익보고` } : b)); });
  return outBlocks(B, name, fm);
}
