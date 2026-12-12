/* =====================================================================
 * S-Tec Profit Management System — 화면 ②
 *  🏢 사업장 손익(월 입력 · 마감) · 👷 인건비·인력 · 📑 계약·매출 · 🧾 비용·간접비
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */

/* =====================================================================
 * 🏢 사업장 손익 — 사업장 × 월 한 장
 * ===================================================================== */
function blankRec(key, ym) { const r = { site: key, ym, st: 'draft', hr: {} }; PL_GROUPS.forEach(g => r[g.k] = {}); return r; }
RENDER.site = function renderSite() {
  const host = $('#p-site'), s = curSite();
  if (!V.ym) V.ym = defaultYm();
  if (!s) { host.innerHTML = ucSeg('site') + siteBarHtml() + needSite('사업장을 고르면 월별 매출 · 인건비 · 법정부담 · 운영비를 입력하고 손익을 바로 봅니다.'); bindUCSeg(host); bindSiteBar(host, RENDER.site); return; }
  const ym = V.ym, cur = PF.m[mid(s.key, ym)], rec = cur ? JSON.parse(JSON.stringify(cur)) : blankRec(s.key, ym), ct = ctOf(s.key), closed = rec.st === 'closed', ro = siteRO(s.key) || (closed && !isAdminUser());
  const months = []; for (let i = 11; i >= 0; i--) months.push(addYm(ym, -i));
  host.innerHTML = ucSeg('site') + siteBarHtml() + `
  <div class="savebar"><div class="st"><b>${esc(s.name)} · ${ymLabel(ym)}</b> ${cur ? (closed ? '<span class="pill" style="--c:#0B1F8A">🔒 마감</span>' : '<span class="pill" style="--c:#D98E04">작성 중</span>') : '<span class="pill" style="--c:#9AA3B2">새로 입력</span>'}${cur ? `<span class="mini"> · ${esc(cur.by || '')} ${cur.at ? cur.at.slice(0, 10) : ''}</span>` : ''}</div>
    <div class="row"><button class="btn sm" data-ym="-1">◀ 전월</button><input type="month" id="sYm" value="${ym}" style="width:150px"><button class="btn sm" data-ym="1">다음 달 ▶</button></div></div>
  <div class="entry rev">
    <div>
      <div class="card" style="--c:#0B1F8A"><h2>✍ 월 손익 입력 <span class="r">금액 단위 원 · 부가세 제외</span></h2><div class="body">
        <div class="row" style="margin-bottom:10px">${ro ? '' : `<button class="btn sm pri" id="fUc">📋 단가표 · 실제원가로 채우기</button><button class="btn sm" id="fEst">📑 계약(견적) 기준 채우기</button><button class="btn sm" id="fPrev">⎘ 지난달 복사</button><button class="btn sm" id="fAuto">🧮 인원·시간으로 인건비 계산</button>`}</div>
        ${PL_GROUPS.map(g => `<div class="qcsec"><h3 style="color:${g.color}">${g.ic} ${g.n} <small id="gs_${g.k}"></small></h3><div class="grid2">${g.items.map(([k, n, d]) => `<div class="field"><label for="v_${g.k}_${k}" title="${esc(d)}">${esc(n)}</label>${numIn(`v_${g.k}_${k}`, (rec[g.k] || {})[k], { ro })}<span class="mini">${esc(d)}</span></div>`).join('')}</div></div>`).join('')}
        <div class="qcsec"><h3 style="color:#0E7C86">👥 인력 · 미수 지표 <small>(인건비·인력 분석 · 경보에 씀)</small></h3><div class="grid">${HR_ITEMS.map(([k, n, u]) => `<div class="field"><label for="h_${k}">${esc(n)} (${u})</label>${numIn('h_' + k, (rec.hr || {})[k], { ro, dg: 1 })}</div>`).join('')}</div></div>
        <div class="field"><label for="sMemo">메모 (특이사항 · 원인 · 조치)</label><textarea id="sMemo" rows="2" ${ro ? 'readonly' : ''}>${esc(rec.memo || '')}</textarea></div>
        <div class="mrow">${cur && !ro && !closed ? '<button class="btn warn" id="sDel">이 달 지우기</button>' : ''}${cur && closed && isAdminUser() ? '<button class="btn" id="sOpen">🔓 재오픈(관리자)</button>' : ''}${!ro && !closed ? '<button class="btn" id="sClose">🔒 저장 후 마감</button><button class="btn pri" id="sSave">💾 저장</button>' : ''}</div>
        ${closed ? '<p class="hint">마감된 달은 고칠 수 없습니다. 고쳐야 하면 제작자·관리자가 「재오픈」하고 사유를 남깁니다(변경 이력에 기록).</p>' : ''}
      </div></div>
    </div>
    <div>
      <div class="card" style="--c:#1B7A34"><h2>📈 ${ymLabel(ym)} 손익 <span class="r" id="sCls"></span></h2><div class="body" id="sSum"></div></div>
      <div class="card" style="--c:#2F6FD0"><h2>🗓 최근 12개월 <span class="r">행을 누르면 그 달로</span></h2><div class="body">
        <div class="chartbox" style="height:200px"><canvas id="cSite"></canvas></div>
        <div class="tblw"><table class="t"><thead><tr><th>월</th><th>매출</th><th>공헌이익</th><th>영업이익</th><th>이익률</th><th>상태</th></tr></thead><tbody>
        ${months.slice().reverse().map(m => { const P = plRange(s.key, periodRange('m', m + '-01')), x = PF.m[mid(s.key, m)]; return `<tr class="clk" data-goym="${m}" ${m === ym ? 'style="outline:2px solid #2F6FD0"' : ''}><td>${ymShort(m)}</td><td class="n">${P.months ? man(P.rev) : '-'}</td><td class="n">${P.months ? man(P.cm) : '-'}</td><td class="n">${P.months ? wonC(P.op) : '-'}</td><td class="n">${P.months ? pctC(P.opR) : '-'}</td><td class="c">${x ? (x.st === 'closed' ? '🔒' : '✎') : ''}</td></tr>`; }).join('')}
        </tbody></table></div>
      </div></div>
      ${ct ? `<div class="card" style="--c:#7A2E8E"><h2>📑 계약 정보</h2><div class="body"><ul class="hl"><li>계약 ${fmtDs(ct.start)} ~ ${fmtDs(ct.end)} · ${esc((CT_ST[ct.st] || CT_ST.active)[0])}</li><li>계약인원 ${nf(ct.heads)}명 · 월 도급비 ${won(ct.fee)}</li><li>견적 직접원가 ${won(ctEstCost(ct))} · 견적 이익률 ${pct(ct.fee ? (ct.fee - ctEstCost(ct)) / ct.fee * 100 : null)}</li><li>인상조항: ${esc(ESC_K[ct.esc] || '-')}</li></ul></div></div>` : `<div class="card"><div class="body empty">이 사업장 계약 정보가 없습니다 — 「📑 계약·매출」에서 넣으면 견적 대비 분석이 됩니다.</div></div>`}
    </div>
  </div>`;
  bindUCSeg(host); bindSiteBar(host, RENDER.site); bindNums(host);
  const read = () => {
    const r = JSON.parse(JSON.stringify(rec)); PL_GROUPS.forEach(g => { r[g.k] = {}; g.items.forEach(([k]) => { const v = numV($(`#v_${g.k}_${k}`).value); if (v) r[g.k][k] = v; }); });
    r.hr = {}; HR_ITEMS.forEach(([k]) => { const v = numV($('#h_' + k).value); if (v) r.hr[k] = v; }); r.memo = $('#sMemo').value.trim(); return r;
  };
  const live = () => {
    const r = read(), tmp = Object.assign({}, PF.m), id = mid(s.key, ym); PF.m[id] = Object.assign({}, r, { id }); CALC.clear();
    const P = plRange(s.key, periodRange('m', ym + '-01')), ca = causes(P), fl = kpiFlags(P);
    PF.m = tmp; CALC.clear();
    PL_GROUPS.forEach(g => { const el = $('#gs_' + g.k); if (el) el.textContent = '합계 ' + won(g.k === 'rev' ? revOf(r) : gsum(r, g.k)); });
    $('#sCls').innerHTML = P.months ? clsPill(P.cls) : '';
    $('#sSum').innerHTML = !P.rev && !P.direct ? '<div class="empty">금액을 넣으면 손익이 바로 계산됩니다</div>' : `
      <div class="tblw"><table class="t"><tbody>
        <tr><td>매출</td><td class="n"><b>${won(P.rev)}</b></td><td class="n mini">${P.fee ? '계약 ' + won(P.fee) : ''}</td></tr>
        <tr><td>− 직접인건비</td><td class="n">${won(P.lab)}</td><td class="n mini">${pct(P.rev ? P.lab / P.rev * 100 : null)}</td></tr>
        <tr><td>− 법정부담·충당</td><td class="n">${won(P.leg)}</td><td class="n mini">${pct(P.rev ? P.leg / P.rev * 100 : null)}</td></tr>
        <tr><td>− 현장 운영비</td><td class="n">${won(P.opx)}</td><td class="n mini">${pct(P.rev ? P.opx / P.rev * 100 : null)}</td></tr>
        <tr><td>− 리스크·손실</td><td class="n">${won(P.risk)}</td><td class="n mini">${pct(P.rev ? P.risk / P.rev * 100 : null)}</td></tr>
        <tr class="tot"><td>= 사업장 공헌이익</td><td class="n">${wonC(P.cm)}</td><td class="n">${pctC(P.cmR)}</td></tr>
        <tr><td>− 간접비 배부${P.ohEst ? ' (추정)' : ''}</td><td class="n">${won(P.oh)}</td><td class="n mini">${pct(P.rev ? P.oh / P.rev * 100 : null)}</td></tr>
        <tr class="tot"><td>= 영업이익</td><td class="n">${wonC(P.op)}</td><td class="n">${pctC(P.opR)}</td></tr>
      </tbody></table></div>
      <div class="row" style="margin:8px 0;flex-wrap:wrap;gap:4px">${flagHtml(fl, 6)}</div>
      ${P.estC ? `<p class="hint" style="margin:4px 0">견적 직접원가 ${won(P.estC)} 대비 실제 ${won(P.direct)} (${P.estDiff > 0 ? '+' : ''}${pct(P.estDiff)}) · 인건비율 ${pct(P.laborR)}${P.estLaborR != null ? ` (견적 ${pct(P.estLaborR)})` : ''}</p>` : ''}
      ${ca.length && CLS_BAD.includes(P.cls) ? `<b style="font-size:12.5px">원인(큰 순서)</b><ul class="hl" style="margin-top:6px">${ca.slice(0, 5).map(c => `<li>${esc(CAUSE_N[c.k])} — ${esc(c.t)}</li>`).join('')}</ul>` : ''}`;
  };
  host.querySelectorAll('[data-num], #sMemo').forEach(el => el.addEventListener('input', () => { clearTimeout(V.lt); V.lt = setTimeout(live, 250); }));
  live();
  const go = n => { V.ym = addYm(ym, n); RENDER.site(); };
  host.querySelectorAll('[data-ym]').forEach(b => b.onclick = () => go(+b.dataset.ym));
  $('#sYm').onchange = e => { if (e.target.value) { V.ym = e.target.value; RENDER.site(); } };
  host.querySelectorAll('[data-goym]').forEach(tr => tr.onclick = () => { V.ym = tr.dataset.goym; RENDER.site(); });
  const save = st => { const r = read(); r.st = st || 'draft'; if (!PL_GROUPS.some(g => Object.keys(r[g.k]).length)) return toast('금액을 하나 이상 넣으세요'); if (putM(r, st === 'closed' ? 'close' : null)) { toast(st === 'closed' ? `${ymLabel(ym)} 손익을 마감했습니다` : '저장했습니다'); renderHeroStats(); RENDER.site(); } };
  if ($('#sSave')) $('#sSave').onclick = () => save('draft');
  if ($('#sClose')) $('#sClose').onclick = () => { if (confirmBox(`${ymLabel(ym)} 손익을 마감합니다. 마감 후에는 관리자만 재오픈할 수 있습니다.`)) save('closed'); };
  if ($('#sOpen')) $('#sOpen').onclick = () => { const why = prompt('재오픈 사유를 적어 주세요(변경 이력에 남습니다)'); if (!why) return; const r = Object.assign({}, cur, { st: 'draft', reopen: (cur.reopen || []).concat([{ at: new Date().toISOString(), by: whoAmI(), why }]) }); putM(r, 'reopen'); toast('재오픈했습니다'); RENDER.site(); };
  if ($('#sDel')) $('#sDel').onclick = () => { if (confirmBox(`${s.name} ${ymLabel(ym)} 손익을 지웁니다.`)) { delRec('m', cur.id); renderHeroStats(); RENDER.site(); } };
  const fill = (src, msg) => { PL_GROUPS.forEach(g => g.items.forEach(([k]) => { const v = src[g.k] && src[g.k][k]; if (v != null) { const el = $(`#v_${g.k}_${k}`); el.value = v ? nf(v, 2) : ''; } })); if (src.hr) HR_ITEMS.forEach(([k]) => { const v = src.hr[k]; if (v != null) $('#h_' + k).value = v ? nf(v, 2) : ''; }); live(); toast(msg); };
  if ($('#fUc')) $('#fUc').onclick = () => { CALC.clear(); const R = siteCost(s.key, ym); if (!R) return toast('이 달에 적용되는 단가표가 없습니다 — 「📋 단가표·원가」에서 불러오세요', 4200); fill(ucToRec(R), `단가표 · 실제원가로 채웠습니다 — 손익개선 ${won(R.improve)} · 저장하면 반영`); };
  if ($('#fEst')) $('#fEst').onclick = () => { if (!ct) return toast('계약 정보가 없습니다 — 「📑 계약·매출」에서 먼저 넣으세요'); fill({ rev: { base: ct.fee }, lab: { wage: ct.estLab }, leg: { ins: ct.estLeg }, opx: { misc: ct.estOpx }, hr: { heads: ct.heads } }, '계약(견적) 기준 금액을 채웠습니다 — 실제 금액으로 고쳐 주세요'); };
  if ($('#fPrev')) $('#fPrev').onclick = () => { const p = PF.m[mid(s.key, addYm(ym, -1))]; if (!p) return toast('지난달 자료가 없습니다'); fill(p, '지난달 금액을 복사했습니다'); };
  if ($('#fAuto')) $('#fAuto').onclick = () => openLaborAuto(s, ym, ct, res => fill(res, '인건비 · 법정부담을 계산해 채웠습니다'));
  window.drawSiteChart = () => { const cv = $('#cSite'); if (!cv || !cv.offsetParent) return; const tr = months.map(m => plRange(s.key, periodRange('m', m + '-01'))); drawBar(cv, { labels: months.map(ymShort), bars: [{ name: '매출', data: tr.map(P => P.rev), color: '#2A44D4' }, { name: '직접원가', data: tr.map(P => P.direct), color: '#9AA3B2' }], line: { name: '영업이익률', data: tr.map(P => P.months ? P.opR : null), color: '#E8750A', unit: '%' } }); };
  drawSiteChart();
};
/* 인원 · 근무형태 · 시급으로 인건비 · 법정부담 계산(근태관리 연동 전 추정) */
function openLaborAuto(s, ym, ct, done) {
  const y = +ym.slice(0, 4), rt = rateOf(y), sp = SETV();
  openModal(`<h2>🧮 인원 · 시간으로 인건비 계산</h2><div class="sub">${esc(s.name)} · ${ymLabel(ym)} — ${y}년 요율(최저임금 ${nf(rt.min)}원 · 4대보험 사업주 ${nf(insPct(rt), 3)}%)로 계산합니다. 근태관리의 실제 근무시간이 있으면 그 값을 넣으세요.</div>
    <div class="grid2"><div class="field"><label>인원(명)</label>${numIn('aN', (ct && ct.heads) || s.total || 1)}</div><div class="field"><label>근무형태</label><select id="aSh">${Object.entries(SHIFT_PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.n)}</option>`).join('')}</select></div></div>
    <div class="grid"><div class="field"><label>시급(원)</label>${numIn('aW', rt.min)}</div><div class="field"><label>월 유급시간(1인)</label>${numIn('aP', sp.hours)}</div><div class="field"><label>월 연장시간</label>${numIn('aO', 0)}</div><div class="field"><label>월 야간시간</label>${numIn('aNi', 0)}</div><div class="field"><label>월 휴일시간</label>${numIn('aH', 0)}</div><div class="field"><label>고정수당(1인·월)</label>${numIn('aA', 0)}</div><div class="field"><label>식대 등 비과세(1인·월)</label>${numIn('aM', 0)}</div><div class="field"><label>상여(기본급의 %)</label>${numIn('aB', 0)}</div></div>
    <label class="row" style="font-size:13px"><input type="checkbox" id="aWt"> 감시적 근로자 승인(연장·휴일 가산 제외, 야간 가산 유지 — 근로기준법 제63조)</label>
    <p class="hint" id="aRes"></p>
    <div class="mrow"><button class="btn" id="mClose">취소</button><button class="btn pri" id="aOk">채우기</button></div>`, md => {
    bindNums(md); md.querySelector('#mClose').onclick = closeModal;
    const q = id => numV(md.querySelector(id).value);
    const setPre = () => { const p = SHIFT_PRESETS[md.querySelector('#aSh').value]; md.querySelector('#aP').value = nf(p.paid); md.querySelector('#aO').value = p.ot ? nf(p.ot) : ''; md.querySelector('#aNi').value = p.night ? nf(p.night) : ''; md.querySelector('#aH').value = p.hol ? nf(p.hol) : ''; md.querySelector('#aWt').checked = p.watch; calc(); };
    const calc = () => { const L = laborCalc({ year: y, heads: q('#aN'), wage: q('#aW'), paid: q('#aP'), ot: q('#aO'), night: q('#aNi'), hol: q('#aH'), allow: q('#aA'), meal: q('#aM'), bonus: q('#aB'), watch: md.querySelector('#aWt').checked });
      md.querySelector('#aRes').innerHTML = `1인 월 급여 ${won(L.per.pay)} (기본 ${won(L.per.base)} · 법정수당 ${won(L.per.legal)}) · 1인 법정부담 ${won(L.per.leg)}<br>인원 합계: 인건비 <b>${won(L.lab)}</b> · 법정부담·충당 <b>${won(L.leg)}</b>`; return L; };
    md.querySelector('#aSh').onchange = setPre; md.querySelectorAll('input').forEach(i => i.addEventListener('input', calc)); calc();
    md.querySelector('#aOk').onclick = () => { const L = calc(), n = L.n; closeModal(); done({ lab: { wage: L.per.base * n, legal: L.per.legal * n, allow: L.per.allow * n, welfare: L.per.welfare * n }, leg: { ins: L.per.ins * n, ind: L.per.ind * n, ret: L.per.ret * n, etcl: L.per.etc * n }, hr: { heads: n } }); };
  }, true);
}

/* =====================================================================
 * 👷 인건비 · 인력운영
 * ===================================================================== */
function laborCell(P, t) { if (P.laborR == null) return '-'; const d = P.estLaborR != null ? P.laborR - P.estLaborR : null, c = d == null ? 'inherit' : d > t.laborCrit ? '#C0392B' : d > t.laborUp ? '#D98E04' : 'inherit'; return `<span style="color:${c};font-weight:${c === 'inherit' ? 400 : 700}">${pct(P.laborR)}</span>${d != null ? `<br><span class="mini">${d > 0 ? '+' : ''}${nf(d, 1)}%p</span>` : ''}`; }
RENDER.labor = function renderLabor() {
  const F = UI.F || {}, r = curRange(), G = groupPL(r, F), T = G.T, t = TH(), host = $('#p-labor');
  const rows = G.rows.filter(P => P.months).sort((a, b) => (b.laborR || 0) - (a.laborR || 0));
  const col = (v, warn, crit, rev) => v == null ? '-' : `<span style="color:${(rev ? v < crit : v > crit) ? '#C0392B' : (rev ? v < warn : v > warn) ? '#D98E04' : 'inherit'};font-weight:${(rev ? v < warn : v > warn) ? 700 : 400}">${pct(v)}</span>`;
  host.innerHTML = filterBar(r) + demoBanner(G) + `
  <div class="kpis">
    <div class="kpi" style="--c:#1B7A34"><small>직접인건비 + 법정부담</small><b>${man(T.lab + T.leg)}</b><span>매출 대비 ${pct(T.laborR)}</span></div>
    <div class="kpi" style="--c:#0B1F8A"><small>계약인원 충족률</small><b>${pct(T.fill)}</b><span>계약 ${nf(T.ctHeads)}명 · 결원 ${nf(T.hr.vac)}일</span></div>
    <div class="kpi" style="--c:#E8750A"><small>대체근무 비용률</small><b>${pct(T.subR)}</b><span>대근 ${won(T.G.lab.sub || 0)} · ${nf(T.hr.subH)}시간</span></div>
    <div class="kpi" style="--c:#7A2E8E"><small>법정수당 비율(연장·야간·휴일·연차)</small><b>${pct(T.otR)}</b><span>연장 ${nf(T.hr.otH)}시간</span></div>
    <div class="kpi" style="--c:#C0392B"><small>입사 3개월 내 퇴사율</small><b>${pct(T.q3R)}</b><span>입사 ${nf(T.hr.join)} · 퇴사 ${nf(T.hr.quit)} · 조기 ${nf(T.hr.quit3)}</span></div>
    <div class="kpi" style="--c:#2F6FD0"><small>채용 중복·교육기간 인건비</small><b>${man(T.G.lab.hire || 0)}</b><span>교육·검진 ${man(T.G.opx.edu || 0)}</span></div>
    <div class="kpi" style="--c:#B3261E"><small>1년 미만 이직률(연 환산 · 4-6)</small><b>${(() => { const hd = rows.reduce((a, P) => a + P.hr.heads, 0), mo = rows.length ? rows.reduce((a, P) => a + P.months, 0) / rows.length : 0; return hd && mo ? pct(T.hr.quit12 / hd * 12 / mo * 100) : '-'; })()}</b><span>목표 ${t.turn12}% · 1년 미만 퇴사 ${nf(T.hr.quit12)}명</span></div>
    <div class="kpi" style="--c:#D98E04"><small>계획 외 연장·휴일(사전승인 없음 · 4-1)</small><b>${nf(T.hr.otNo)}시간</b><span>사업장 월 ${t.otNo}시간 넘으면 경보</span></div>
  </div>
  <div class="card" style="--c:#1B7A34"><h2>👷 사업장별 인건비 · 인력운영 <span class="r">${esc(r.label)} · 인건비율 높은 순 · 주황 주의 · 빨강 경보</span></h2><div class="body">
    ${rows.length ? `<div class="tblw"><table class="t" style="min-width:1180px"><thead><tr><th>사업장</th><th>계약/실투입</th><th>충원율</th><th>결원일</th><th>인건비율</th><th>견적 인건비율</th><th>대근 비용률</th><th>법정수당 비율</th><th>연장(h)</th><th>입사/퇴사</th><th>조기퇴사율</th><th>1인당 공헌이익(월)</th></tr></thead><tbody>
    ${rows.map(P => `<tr class="clk" data-site="${P.key}"><td><b>${esc(P.site.name)}</b> ${siteBadge(P.site)}</td><td class="c">${nf(P.ctHeads)} / ${nf(P.hr.heads, 1)}</td><td class="n">${col(P.fill, t.fill, t.fillCrit, true)}</td><td class="n">${nf(P.hr.vac)}</td>
      <td class="n">${laborCell(P, t)}</td><td class="n">${pct(P.estLaborR)}</td><td class="n">${col(P.subR, t.sub, t.subCrit)}</td><td class="n">${pct(P.otR)}</td><td class="n">${nf(P.hr.otH)}</td><td class="c">${nf(P.hr.join)} / ${nf(P.hr.quit)}</td><td class="n">${P.hr.join >= 2 ? col(P.q3R, t.q3, t.q3Crit) : pct(P.q3R)}</td><td class="n">${won(P.perHead)}</td></tr>`).join('')}
    </tbody></table></div>` : '<div class="empty">이 기간에 손익을 입력한 사업장이 없습니다</div>'}
    <p class="hint">충원율 = 실투입 평균 인원 ÷ 계약인원 · 대근 비용률 = 대근·대체근무 ÷ 직접인건비 · 조기퇴사율 = 입사 3개월 내 퇴사 ÷ 입사. 실투입 · 결원 · 대근 시간은 「🏢 사업장 손익」의 인력 지표에 넣거나, 근태관리 연동 후 자동으로 들어옵니다(근태관리 ams_roster).</p>
  </div></div>
  <div class="two">
    <div class="card" style="--c:#0E7C86"><h2>💡 인건비 구조 개선 체크</h2><div class="body"><ul class="hl">
      <li>연장·휴일근로 사전승인제(4-1) — 계획 외 연장 · 휴일근로는 지사 사전승인 후에만, 「계획 외 연장」 시간을 매월 입력해 초과근로 리포트로</li>
      <li>지사 공용 대체인력 풀(4-2) — 결원 때 동료 연장(가산 1.5배) 대신 사전 등록 단기 대체인력</li>
      <li>근무조 재설계(4-3) — 시간대별 업무량으로 필요 인원 · 교대 방식을 고객사와 함께 조정, 교대제별 비용은 「🧮 계약 시뮬레이션」에서 비교</li>
      <li>감시단속 승인 유효성(4-5) — 승인 요건(휴게 · 수면 · 업무 강도)을 연 1회 점검, 깨지면 연장 · 휴일수당 체불 청구로 이어짐(「📑 계약·매출」 점검일)</li>
      <li>이직률 낮추기(4-6) — 입사 3개월 내 면담 · 현장 반장 멘토 · 근속 인센티브</li>
      <li>고령자 고용지원금 · 통합고용세액공제(4-7 · 4-8) — 대상 여부는 본사 · 재무팀 확인, 받은 금액은 「법정부담 › 고용지원금 · 세액공제 귀속(−)」</li>
      <li>퇴직충당금 환입(4-9) — 1년 미만 퇴사자 충당금은 「퇴직충당 환입(−)」으로 사업장 손익에 반영</li>
      <li>연차 사용촉진(4-4 · 근로기준법 제61조) — 미사용 연차수당 지급 의무가 없어짐, 대체인력 비용과 비교해 사업장별 적용</li>
      <li>대근 비용 — 결원 원인 · 채용 소요기간을 줄이고 지사 예비인력 풀과 비교</li>
      <li>비과세 항목(식대 등)을 한도 안에서 구성했는지 확인 — 보험료 부담에 영향</li>
      <li>조기 퇴사 — 1명당 비용(채용 · 교육 · 피복 · 중복 인건비)을 개선과제로 등록</li></ul></div></div>
    <div class="card" style="--c:#7A2E8E"><h2>📊 인건비 구성 <span class="r">${esc(r.label)}</span></h2><div class="body"><div class="tblw"><table class="t"><thead><tr><th>항목</th><th>금액</th><th>인건비 대비</th></tr></thead><tbody>
      ${PL_GROUPS.find(g => g.k === 'lab').items.concat(PL_GROUPS.find(g => g.k === 'leg').items).map(([k, n]) => { const g = PL_ITEM[k].g, v = T.G[g][k] || 0; return `<tr><td>${esc(n)}</td><td class="n">${won(v)}</td><td class="n">${pct(T.lab ? v / T.lab * 100 : null)}</td></tr>`; }).join('')}
    </tbody></table></div></div></div>
  </div>`;
  bindFilterBar(host, RENDER.labor); bindDemo(host);
  host.querySelectorAll('tr[data-site]').forEach(tr => tr.onclick = () => { UI.site = tr.dataset.site; saveUI(); setTab('site'); });
};

/* =====================================================================
 * 📑 계약 · 매출
 * ===================================================================== */
RENDER.ct = function renderCt() {
  const host = $('#p-ct'), s = curSite(), F = UI.F || {}, c = s ? (ctOf(s.key) || { site: s.key, st: 'active', esc: 'nego' }) : null, ro = s && siteRO(s.key);
  const all = Object.values(PF.ct).filter(x => SITE[x.site] && siteOk(SITE[x.site], { ou: F.ou })).sort((a, b) => (a.end || '9') < (b.end || '9') ? -1 : 1);
  const ref = { from: addYm(defaultYm(), -2) + '-01', to: periodRange('m', defaultYm() + '-01').to };
  host.innerHTML = siteBarHtml() + `<div class="two">
  <div>${s ? `<div class="card" style="--c:#7A2E8E"><h2>📑 계약 정보 — ${esc(s.name)}</h2><div class="body">
    <div class="grid2"><div class="field"><label>계약 상태</label><select id="cSt">${Object.entries(CT_ST).map(([k, v]) => `<option value="${k}" ${c.st === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div><div class="field"><label>계약인원(명)</label>${numIn('cHe', c.heads)}</div></div>
    <div class="grid2"><div class="field"><label>계약 시작일</label><input type="date" id="cS" value="${esc(c.start || '')}"></div><div class="field"><label>계약 종료일</label><input type="date" id="cE" value="${esc(c.end || '')}"></div></div>
    <div class="grid2"><div class="field"><label>월 도급비(부가세 제외)</label>${numIn('cFee', c.fee)}</div><div class="field"><label>수금 소요일(청구 → 입금)</label>${numIn('cPay', c.payDays)}</div></div>
    <h3 style="font-size:13.5px;margin:8px 0 4px">견적(계약 반영) 월 직접원가</h3>
    <div class="grid"><div class="field"><label>인건비</label>${numIn('cEL', c.estLab)}</div><div class="field"><label>법정부담·충당</label>${numIn('cEG', c.estLeg)}</div><div class="field"><label>운영비</label>${numIn('cEO', c.estOpx)}</div><div class="field"><label>관리비율(%)</label>${numIn('cMg', c.mgmt, { dg: 2 })}</div><div class="field"><label>이윤율(%)</label>${numIn('cPr', c.profit, { dg: 2 })}</div></div>
    <div class="grid2"><div class="field"><label>인상 반영 조항</label><select id="cEsc">${Object.entries(ESC_K).map(([k, v]) => `<option value="${k}" ${c.esc === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div><div class="field"><label>최근 계약 인상률(%) · 적용연도</label><div class="row">${numIn('cRa', c.raise, { dg: 2 })}<input type="number" id="cRy" value="${esc(c.raiseYear || kstNow().getFullYear())}" style="width:90px"></div></div></div>
    <div class="grid2"><div class="field"><label>고객사 계약 담당</label><input id="cCl" value="${esc(c.client || '')}"></div><div class="field"><label>견적 근거(견적시스템 번호 등)</label><input id="cQ" value="${esc(c.quote || '')}"></div></div>
    <p class="hint" id="cCalc"></p>
    <h3 style="font-size:13.5px;margin:12px 0 4px">📜 표준 계약 조항 <span class="mini">재계약 · 신규 계약 때 들어갔는지 체크 — ${clauseCov(c).n}/${CLAUSES.length}</span></h3>
    <div class="clgrid">${CLAUSES.map(x => `<label class="clk2" title="${esc(x.d)}"><input type="checkbox" data-cl="${x.k}" ${(c.cl || {})[x.k] ? 'checked' : ''}><span><b>${x.no} ${esc(x.n)}</b><small>${esc(x.d)}</small></span></label>`).join('')}</div>
    <div class="field"><label>업무 범위표(3-3) — 계약 업무 · 범위 밖 업무는 건별 견적</label><textarea id="cScope" rows="2" placeholder="예: 정문 출입통제 · 야간 순찰 2회 / 범위 밖: 행사 지원 · 추가 순찰 · 제설 · 이사 지원">${esc(c.scope || '')}</textarea></div>
    <h3 style="font-size:13.5px;margin:12px 0 4px">🚨 해약 조기경보 · 정례 면담 <span class="mini">신호 ${TH().ew}개 이상이면 지사장 직접 방문</span></h3>
    <div class="clgrid">${EW_SIGNALS.map(([k, n]) => `<label class="clk2 ew"><input type="checkbox" data-ew="${k}" ${(c.ew || {})[k] ? 'checked' : ''}><span><b>${esc(n)}</b></span></label>`).join('')}</div>
    <div class="grid2"><div class="field"><label>조기경보 점검일</label><input type="date" id="cEwD" value="${esc(c.ewChk || '')}"></div><div class="field"><label>고객사 정례 면담일(분기 1회 이상)</label><input type="date" id="cMeet" value="${esc(c.meet || '')}"></div></div>
    <div class="grid2"><label class="clk2"><input type="checkbox" id="cWo" ${c.watchOk ? 'checked' : ''}><span><b>감시적 근로자 승인 사업장</b><small>승인 요건(휴게 · 수면 · 업무 강도) 연 1회 점검(4-5)</small></span></label><div class="field"><label>승인 요건 점검일</label><input type="date" id="cWc" value="${esc(c.watchChk || '')}"></div></div>
    <div class="field"><label>메모(재계약 쟁점 · 해약 사유)</label><textarea id="cMemo" rows="2">${esc(c.memo || '')}</textarea></div>
    <p class="hint" id="cGo"></p>
    <div class="mrow">${ctOf(s.key) && !ro ? '<button class="btn warn" id="cDel">계약 지우기</button>' : ''}${ro ? '' : '<button class="btn pri" id="cSave">💾 계약 저장</button>'}</div>
  </div></div>` : needSite('사업장을 고르면 계약금액 · 기간 · 견적 원가 · 인상 조항을 넣습니다.')}</div>
  <div><div class="card" style="--c:#0B1F8A"><h2>📋 계약 목록 <span class="r">${nf(all.length)}건 · 종료일 빠른 순 · 행을 누르면 그 사업장</span></h2><div class="body">
    ${all.length ? `<div class="tblw"><table class="t" style="min-width:980px"><thead><tr><th>사업장</th><th>상태</th><th>종료일</th><th>월 도급비</th><th>견적 이익률</th><th>최근 3개월 실적</th><th>인상조항</th><th>인상 반영률</th><th>표준 조항</th><th>조기경보</th></tr></thead><tbody>
    ${all.map(x => { const S = SITE[x.site], P = plRange(x.site, ref), left = x.end ? dayDiff(today(), x.end) : null, st = CT_ST[x.st] || CT_ST.active, ef = x.fee ? (x.fee - ctEstCost(x)) / x.fee * 100 : null;
      return `<tr class="clk" data-site="${x.site}"><td><b>${esc(S.name)}</b> ${siteBadge(S)}</td><td class="c"><span class="pill" style="--c:${st[1]}">${st[0]}</span></td><td class="c">${x.end ? fmtDs(x.end) : '-'}${left != null && left <= 120 && x.st !== 'end' ? `<br><b style="color:${left < 0 ? '#C0392B' : '#E8750A'}">${left < 0 ? '만료' : 'D-' + left}</b>` : ''}</td><td class="n">${won(x.fee)}</td><td class="n">${pct(ef)}</td><td class="n">${P.months ? pctC(P.opR) : '-'}</td><td class="c mini">${esc((ESC_K[x.esc] || '-').split('(')[0])}</td><td class="n">${pct(raiseRatio(x))}</td><td class="c">${(() => { const cv = clauseCov(x); return `<span style="color:${cv.n >= 6 ? '#1B7A34' : cv.n >= 3 ? '#D98E04' : '#C0392B'}">${cv.n}/${cv.of}</span>`; })()}</td><td class="c">${ewCount(x) ? `<span class="pill" style="--c:${ewCount(x) >= TH().ew ? '#B3261E' : '#E8590C'}">${ewCount(x)}</span>` : '-'}</td></tr>`; }).join('')}
    </tbody></table></div>` : '<div class="empty">등록한 계약이 없습니다</div>'}
    <p class="hint">견적 이익률 = (월 도급비 − 견적 직접원가) ÷ 월 도급비 · 인상 반영률 = 계약 인상률 ÷ 그해 최저임금 인상률(${kstNow().getFullYear()}년 ${pct(minUp(kstNow().getFullYear()))} · ${kstNow().getFullYear() + 1}년 ${pct(minUp(kstNow().getFullYear() + 1))}).</p>
  </div></div></div></div>`;
  bindSiteBar(host, RENDER.ct); bindNums(host);
  host.querySelectorAll('tr[data-site]').forEach(tr => tr.onclick = () => { UI.site = tr.dataset.site; saveUI(); RENDER.ct(); });
  if (!s) return;
  const calc = () => {
    const fee = numV($('#cFee').value), est = numV($('#cEL').value) + numV($('#cEG').value) + numV($('#cEO').value), t = TH(), mg = $('#cMg').value.trim() === '' ? null : numV($('#cMg').value), pr = $('#cPr').value.trim() === '' ? null : numV($('#cPr').value);
    $('#cCalc').textContent = fee ? `견적 직접원가 ${won(est)} · 견적 이익(관리비+이윤) ${won(fee - est)} · 견적 이익률 ${pct(fee ? (fee - est) / fee * 100 : null)}` : '';
    const opR = pr != null ? pr : fee ? (fee - est) / fee * 100 - SETV().ohRate : null, g = goVerdict(opR), up = minUp(kstNow().getFullYear() + 1);
    $('#cGo').innerHTML = fee ? `<b>수주 심사(3-7)</b> 관리손익 ${pct(opR)}${pr == null ? '(견적 이익률 − 간접비 추정)' : '(이윤율)'} → <span class="pill" style="--c:${g.c}">${g.n}</span> ${esc(g.d)}${mg != null && mg < t.mgmtMin ? `<br><b style="color:#C0392B">관리비율 ${pct(mg)} — 최소 ${t.mgmtMin}% 미만(3-6 원가 내역서 기준)</b>` : ''}<br><b>재계약 목표 인상률</b> ${kstNow().getFullYear() + 1}년 최저임금 인상률 ${pct(up)} + ${t.raisePlus}%p = <b>${pct(up + t.raisePlus)} 이상</b>(B등급 기준)` : '';
  };
  host.querySelectorAll('[data-num]').forEach(i => i.addEventListener('input', calc)); calc();
  if ($('#cSave')) $('#cSave').onclick = () => {
    const x = Object.assign({}, c, { id: 'ct_' + s.key, site: s.key, st: $('#cSt').value, heads: numV($('#cHe').value), start: $('#cS').value, end: $('#cE').value, fee: numV($('#cFee').value), payDays: numV($('#cPay').value),
      estLab: numV($('#cEL').value), estLeg: numV($('#cEG').value), estOpx: numV($('#cEO').value), mgmt: numV($('#cMg').value), profit: numV($('#cPr').value), esc: $('#cEsc').value,
      raise: $('#cRa').value.trim() === '' ? null : numV($('#cRa').value), raiseYear: +$('#cRy').value || kstNow().getFullYear(), client: $('#cCl').value.trim(), quote: $('#cQ').value.trim(), memo: $('#cMemo').value.trim(),
      cl: Object.fromEntries([...host.querySelectorAll('[data-cl]')].map(i => [i.dataset.cl, i.checked])), ew: Object.fromEntries([...host.querySelectorAll('input[data-ew]')].map(i => [i.dataset.ew, i.checked])),
      ewChk: $('#cEwD').value, meet: $('#cMeet').value, watchOk: $('#cWo').checked, watchChk: $('#cWc').value, scope: $('#cScope').value.trim() });
    if (ewCount(x) >= TH().ew && x.st === 'active') x.st = 'risk';
    if (!x.fee) return toast('월 도급비를 넣으세요');
    putRec('ct', x); toast('계약 정보를 저장했습니다'); renderHeroStats(); RENDER.ct();
  };
  if ($('#cDel')) $('#cDel').onclick = () => { if (confirmBox('이 사업장 계약 정보를 지웁니다.')) { delRec('ct', 'ct_' + s.key); RENDER.ct(); } };
};

/* =====================================================================
 * 🧾 비용 · 간접비 — 지사 · 본사 비용을 사업장에 배부
 * ===================================================================== */
RENDER.cost = function renderCost() {
  const host = $('#p-cost'); if (!V.ym) V.ym = defaultYm();
  const ym = V.ym, o = PF.oh['oh_' + ym] || { ym, items: [], basis: SETV().ohBasis }, tmp = V.ohTmp && V.ohTmp.ym === ym ? V.ohTmp : null, items = (tmp ? tmp.list : (o.items || [])).map(x => Object.assign({}, x)), basis = tmp ? tmp.basis : o.basis, A = ohAlloc(ym), S = SETV();
  const recs = Object.values(PF.m).filter(r => r.ym === ym && SITE[r.site]);
  const ouOpt = sel => ouOptions(sel, '조직을 고르세요');
  host.innerHTML = `<div class="savebar"><div class="st"><b>🧾 ${ymLabel(ym)} 간접비</b> ${tmp ? '<span class="pill" style="--c:#D98E04">편집 중 — 저장하세요</span>' : PF.oh['oh_' + ym] ? '<span class="pill" style="--c:#1B7A34">입력함</span>' : `<span class="pill" style="--c:#9AA3B2">미입력 — 매출의 ${nf(S.ohRate, 1)}%로 추정</span>`}</div>
    <div class="row"><button class="btn sm" data-ym="-1">◀ 전월</button><input type="month" id="oYm" value="${ym}" style="width:150px"><button class="btn sm" data-ym="1">다음 달 ▶</button></div></div>
  <div class="two">
    <div class="card" style="--c:#2F6FD0"><h2>🏢 지사 · 본사 간접비 입력 <span class="r">원 · 부가세 제외</span></h2><div class="body">
      <div class="tblw"><table class="t" id="ohT"><thead><tr><th>구분</th><th style="min-width:200px">조직(지사 비용만)</th><th>항목</th><th>금액</th><th></th></tr></thead><tbody>
      ${items.map((it, i) => `<tr data-i="${i}"><td><select data-k="lv"><option value="br" ${it.lv !== 'hq' ? 'selected' : ''}>지사</option><option value="hq" ${it.lv === 'hq' ? 'selected' : ''}>본사 공통</option></select></td><td><select data-k="ou">${ouOpt(it.ou || '')}</select></td><td><input data-k="n" value="${esc(it.n || '')}" placeholder="예: 지사 관리인력 인건비"></td><td>${numIn('oA' + i, it.amt)}</td><td><button class="btn sm warn" data-rm="${i}">✕</button></td></tr>`).join('')}
      </tbody></table></div>
      <div class="row" style="margin:8px 0"><button class="btn sm" id="oAdd">＋ 항목 추가</button><button class="btn sm" id="oStd">📋 표준 항목 넣기</button><button class="btn sm" id="oPrev">⎘ 지난달 복사</button></div>
      <div class="grid2"><div class="field"><label>배부 기준</label><select id="oBasis"><option value="rev" ${basis !== 'heads' ? 'selected' : ''}>매출액 비율</option><option value="heads" ${basis === 'heads' ? 'selected' : ''}>투입 인원 비율</option></select></div><div class="field"><label>합계</label><input readonly id="oSum" value="${won(items.reduce((a, x) => a + (+x.amt || 0), 0))}"></div></div>
      <div class="mrow">${PF.oh['oh_' + ym] ? '<button class="btn warn" id="oDel">이 달 간접비 지우기</button>' : ''}<button class="btn pri" id="oSave">💾 저장 · 배부</button></div>
      <p class="hint">지사 비용은 그 조직 아래 사업장에만, 본사 공통비는 그 달 손익을 입력한 모든 사업장에 나눕니다. 직접 귀속되는 비용(특정 고객사 영업비 등)은 그 사업장의 「현장 운영비」에 넣으세요.</p>
    </div></div>
    <div class="card" style="--c:#0B1F8A"><h2>📐 배부 결과 <span class="r">${ymLabel(ym)} · ${nf(recs.length)}곳</span></h2><div class="body">
      ${recs.length ? `<div class="tblw"><table class="t"><thead><tr><th>사업장</th><th>매출</th><th>인원</th><th>배부 간접비</th><th>매출 대비</th></tr></thead><tbody>
      ${recs.map(r => { const a = A[r.site] || { amt: 0 }, rv = revOf(r); return `<tr><td>${esc(SITE[r.site].name)}</td><td class="n">${man(rv)}</td><td class="n">${nf((r.hr || {}).heads || 0, 1)}</td><td class="n">${won(a.amt)}${a.est ? '<span class="mini"> 추정</span>' : ''}</td><td class="n">${pct(rv ? a.amt / rv * 100 : null)}</td></tr>`; }).join('')}
      <tr class="tot"><td>합계</td><td class="n">${man(recs.reduce((x, r) => x + revOf(r), 0))}</td><td></td><td class="n">${won(Object.values(A).reduce((x, a) => x + a.amt, 0))}</td><td></td></tr></tbody></table></div>` : '<div class="empty">이 달 손익을 입력한 사업장이 없습니다</div>'}
    </div></div>
  </div>`;
  bindNums(host);
  const read = () => [...host.querySelectorAll('#ohT tbody tr')].map(tr => { const i = tr.dataset.i; return { lv: tr.querySelector('[data-k="lv"]').value, ou: tr.querySelector('[data-k="ou"]').value, n: tr.querySelector('[data-k="n"]').value.trim(), amt: numV($('#oA' + i).value) }; });
  host.querySelectorAll('[data-ym]').forEach(b => b.onclick = () => { V.ohTmp = null; V.ym = addYm(ym, +b.dataset.ym); RENDER.cost(); });
  $('#oYm').onchange = e => { if (e.target.value) { V.ohTmp = null; V.ym = e.target.value; RENDER.cost(); } };
  $('#oAdd').onclick = () => { const l = read(); l.push({ lv: 'br', ou: (UI.F || {}).ou || '', n: '', amt: 0 }); tmpRender(l); };
  $('#oStd').onclick = () => { const ou = (UI.F || {}).ou || (UI.manager && UI.manager.ou) || ''; tmpRender(read().concat([['br', '지사 관리인력 인건비'], ['br', '지사 사무실 임차·운영비'], ['br', '지사 차량·출장비'], ['br', '영업·접대비(공통분)'], ['br', '채용 광고비'], ['hq', '본사 관리부서(인사·급여·회계)'], ['hq', '전산·프로그램·라이선스']].map(([lv, n]) => ({ lv, ou: lv === 'br' ? ou : '', n, amt: 0 })))); };
  $('#oPrev').onclick = () => { const p = PF.oh['oh_' + addYm(ym, -1)]; if (!p) return toast('지난달 간접비가 없습니다'); tmpRender((p.items || []).map(x => Object.assign({}, x))); };
  host.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const l = read(); l.splice(+b.dataset.rm, 1); tmpRender(l); });
  function tmpRender(list) { V.ohTmp = { ym, list, basis: $('#oBasis').value }; RENDER.cost(); }
  const saveOh = list => { list = list.filter(x => x.amt || x.n); if (list.some(x => x.lv === 'br' && !x.ou)) return toast('지사 비용은 조직을 골라야 배부됩니다'); putRec('oh', { id: 'oh_' + ym, ym, items: list, basis: $('#oBasis').value }); V.ohTmp = null; toast(`${ymLabel(ym)} 간접비를 저장하고 배부했습니다`); renderHeroStats(); RENDER.cost(); };
  $('#oSave').onclick = () => saveOh(read());
  if ($('#oDel')) $('#oDel').onclick = () => { if (confirmBox(`${ymLabel(ym)} 간접비를 지웁니다(추정 배부로 돌아감).`)) { delRec('oh', 'oh_' + ym); V.ohTmp = null; RENDER.cost(); } };
  host.querySelectorAll('#ohT [data-num]').forEach(i => i.addEventListener('input', () => { $('#oSum').value = won(read().reduce((a, x) => a + x.amt, 0)); }));
};
