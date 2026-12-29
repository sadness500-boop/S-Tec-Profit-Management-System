/* =====================================================================
 * S-Tec Profit Management System — 화면 ⑤
 *  📋 단가표 · 원가 — 단가표 불러오기 · 근무자 명부 · 이 달 수기 입력 · 항목별 계약 단가 vs 실제 적용원가
 *  · 전체 사업장 손익개선 현황 · 회사별 4대보험 요율
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const UCV = { mode: 'site', ym: '', allYm: '' };
const ucYm = () => UCV.ym || (UCV.ym = defaultYm());
const gOpt = sel => Object.entries(UP_G).map(([g, [n]]) => `<optgroup label="${esc(n)}">${Object.entries(UP_T).filter(([, T]) => T.g === g).map(([k, T]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(T.n)}</option>`).join('')}</optgroup>`).join('');
const gPill = g => `<span class="pill" style="--c:${UP_G[g][1]}">${esc(UP_G[g][0].split('(')[0])}</span>`;
const dC = v => v == null ? '-' : `<b style="color:${v > 0.5 ? '#1B7A34' : v < -0.5 ? '#C0392B' : 'inherit'}">${v > 0.5 ? '+' : ''}${won(v)}</b>`;
const evQ = R => -R.ev.filter(e => ['retBack', 'leaveBack', 'settle', 'leaveUse'].includes(e.k)).reduce((a, e) => a + e.amt, 0);
/* 1년(1월 ~ 그 달) 누적 */
function ucYear(key, ym) { const y = ym.slice(0, 4), out = []; let c = { revC: 0, revA: 0, costC: 0, costA: 0, mgmtC: 0, mgmtA: 0, improve: 0 }; const now = ymOf(today()); for (let m = 1; m <= 12; m++) { const k = `${y}-${pad(m)}`, R = k <= now ? siteCost(key, k) : null; if (R) { c = { revC: c.revC + R.revC, revA: c.revA + R.revA, costC: c.costC + R.costC, costA: c.costA + R.costA, mgmtC: c.mgmtC + R.mgmtC, mgmtA: c.mgmtA + R.mgmtA, improve: c.improve + R.improve }; } out.push({ ym: k, R, cum: Object.assign({}, c) }); } return out; }
const cumTo = (key, ym) => { const L = ucYear(key, ym); return (L.filter(x => x.ym <= ym).pop() || {}).cum || null; };
const syncTxt = (key, ym) => { const m = PF.m[mid(key, ym)]; return !m ? '<span class="mini">미반영</span>' : m.st === 'closed' ? '🔒 마감' : m.src === 'uc' ? '<span class="pill" style="--c:#1B7A34">자동 반영</span>' : '<span class="pill" style="--c:#D98E04">직접 입력</span>'; };

RENDER.uc = function renderUC() {
  const host = $('#p-uc');
  const seg = ucSeg('uc');
  const s = curSite();
  if (!s) { host.innerHTML = seg + siteBarHtml() + needSite('사업장을 고르면 단가표(계약 원가)를 불러오고, 근무자 명부 · 이 달 변동만 넣어 실제 적용원가와 손익개선을 자동으로 계산합니다.'); bindUCSeg(host); bindSiteBar(host, RENDER.uc); return; }
  const ym = ucYm(), up = upFor(s.key, ym), L = upList(s.key), R = up ? siteCost(s.key, ym) : null, ro = siteRO(s.key);
  host.innerHTML = seg + siteBarHtml() + `
  <div class="savebar"><div class="st"><b>${esc(s.name)} · ${ymLabel(ym)}</b> ${R ? syncTxt(s.key, ym) : ''}<span class="mini"> · 회사 ${esc(up ? up.co || coNameOf(s) : coNameOf(s))}</span></div>
    <div class="row"><button class="btn sm" data-uym="-1">◀ 전월</button><input type="month" id="uYm" value="${ym}" style="width:150px"><button class="btn sm" data-uym="1">다음 달 ▶</button></div></div>
  ${R ? ucKpis(R) : ''}
  <div class="card" style="--c:#0B1F8A"><h2>📑 단가표(계약 원가) — 1년 단위 <span class="r">2026년 단가표 · 2027년 단가표처럼 해마다 하나 · 그 해 1~12월 손익의 기준</span></h2><div class="body">
    ${ro ? '' : `<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px"><label class="btn pri sm" style="cursor:pointer">📂 단가표 불러오기 (엑셀 · PDF · CSV)<input type="file" id="upFile" accept=".xlsx,.xlsm,.xls,.xlsb,.ods,.csv,.pdf,.json,.txt,.tsv" hidden></label><button class="btn sm" id="upPaste">📋 표 붙여넣기</button><button class="btn sm" id="upManual">✏ ${up && !up._fb ? upYear(up) + '년 단가표 고치기' : '직접 입력'}</button>${up ? `<button class="btn sm" id="upNew">➕ ${up._fb ? ym.slice(0, 4) : upYear(up) + 1}년 단가표(인상 · 재계약)</button>` : ''}<button class="btn sm" id="upTpl">⬇ 단가표 · 명부 양식(엑셀)</button></div>`}
    ${up ? upSummaryHtml(up, L) : `<div class="empty">아직 단가표가 없습니다.<br><span class="hint">견적서 · 원가계산서 · 계약 단가표 파일을 불러오세요. 항목(기본급 · 수당 · 연차 · 퇴직 · 4대보험 · 피복 · 일반관리비 · 이윤 …) × 직종 열 모양이면 인원을 곱해 사업장 월 금액을 만듭니다. 스캔(사진) PDF는 글자가 없어 읽지 못하니 엑셀이나 붙여넣기를 쓰세요.</span></div>`}
  </div></div>
  ${up && R ? ucAdjHtml(s.key, ym, up, R, ro) : ''}
  ${R ? ucCompareHtml(R) : ''}
  ${up ? ucMonthHtml(s.key, ym, R, ro) : ''}
  ${ucRosterHtml(s.key, ym, R, ro)}
  ${wkOf(s.key).length ? ucLeaveHtml(s.key, ym, R, ro) : ''}
  ${up ? ucTrendHtml(s.key, ym) : ''}`;
  bindUCSeg(host); bindSiteBar(host, RENDER.uc); bindNums(host); bindUCSite(host, s, ym, up, R); if (up && R) bindUCAdj(host, s, ym, up); bindUCLeave(host, s, ym);
};
/* 사업장 손익 — 단가표 · 원가(기본) / 월 손익 직접 입력(단가표 없는 사업장) */
function ucSeg(on) { return `<div class="subtabs">${[['uc', '📋 단가표 · 원가 (기본)'], ['site', '✍ 월 손익 직접 입력 (단가표 없는 사업장)']].map(([k, n]) => `<button data-um="${k}" aria-pressed="${on === k}">${n}</button>`).join('')}<button data-um="org">📊 소속 조직 합계 보기</button></div>`; }
function bindUCSeg(host) { host.querySelectorAll('[data-um]').forEach(b => b.onclick = () => { const k = b.dataset.um; if (k === 'org') { const s = curSite(); if (s) { const z = grpList('zone').find(g => (g.sites || []).includes(s.key)); OGV.u = z ? { t: 'grp', id: z.id } : { t: 'ou', id: siteOu(s) }; OGV.lv = 'site'; } setTab('org'); return; } setTab(k); }); }

function ucKpis(R) {
  const C = cumTo(R.key, R.ym) || {};
  return `${R.fb ? `<div class="sbn">⚠ ${R.ym.slice(0, 4)}년 단가표가 없어 ${R.fb}년 단가표로 계산했습니다 — 「➕ ${R.ym.slice(0, 4)}년 단가표」로 새 해 단가표를 넣으세요.</div>` : ''}<div class="kpis">
    <div class="kpi spi"><small>계약 단가(월 매출)</small><b>${man(R.revC)}</b><span>인원 ${nf(R.heads, 1)}명 · 실제 매출 ${man(R.revA)}</span></div>
    <div class="kpi" style="--c:#0B1F8A"><small>계약 관리손익</small><b>${man(R.mgmtC)}</b><span>단가표 기준 ${pct(R.mgmtRC)}</span></div>
    <div class="kpi" style="--c:${R.mgmtA < 0 ? '#C0392B' : '#1B7A34'}"><small>실제 관리손익</small><b>${man(R.mgmtA)}</b><span>실제 적용원가 기준 ${pct(R.mgmtRA)}</span></div>
    <div class="kpi" style="--c:${R.improve < 0 ? '#C0392B' : '#E8750A'}"><small>이 달 원가 차이(손익개선)</small><b>${R.improve > 0 ? '+' : ''}${man(R.improve)}</b><span>요율 ${man(R.rateE)} · 나이 ${man(R.ageE)} · 그 밖 ${man(R.improve - R.rateE - R.ageE)}</span></div>
    <div class="kpi" style="--c:${(C.improve || 0) < 0 ? '#C0392B' : '#7A2E8E'}"><small>${R.ym.slice(0, 4)}년 누적(1월~${+R.ym.slice(5)}월)</small><b>${(C.improve || 0) > 0 ? '+' : ''}${man(C.improve)}</b><span>관리손익 계약 ${man(C.mgmtC)} → 실제 ${man(C.mgmtA)}</span></div>
  </div>`;
}
function upSummaryHtml(up, L) {
  const it = upItems(up), sum = g => it.filter(i => (UP_T[i.t] || {}).g === g).reduce((a, i) => a + (+i.amt || 0), 0), tot = it.reduce((a, i) => a + (+i.amt || 0), 0);
  return `<div class="tblw"><table class="t"><tbody>
    <tr><td style="width:160px">적용 연도</td><td><b>${upYear(up)}년 단가표</b> <span class="mini">(${upYear(up)}.1 ~ ${upYear(up)}.12)</span> <span class="mini">· 단가표 ${L.map(u => `<a href="#" data-upgo="${u.id}">${upYear(u)}년</a>`).join(' · ')}</span></td><td>회사 · 인원</td><td><b>${esc(up.co)}</b> · ${nf(up.heads, 1)}명 · 연차 ${nf(up.leaveDays || 15)}일 기준</td></tr>
    <tr><td>${gPill('dir')}</td><td class="n">${won(sum('dir'))}</td><td>${gPill('ind')}</td><td class="n">${won(sum('ind'))}</td></tr>
    <tr><td>${gPill('mgmt')}</td><td class="n">${won(sum('mgmt'))} <span class="mini">(${pct(tot ? sum('mgmt') / tot * 100 : null)})</span></td><td>월 단가 합계</td><td class="n"><b>${won(up.fee || tot)}</b>${up.fee && Math.abs(up.fee - tot) > 10 ? ` <span class="mini" style="color:#C0392B">항목 합 ${won(tot)} · 차이 ${won(up.fee - tot)}</span>` : ''}</td></tr>
    <tr><td>불러온 파일</td><td colspan="3" class="mini">${esc(up.src || '직접 입력')} · ${esc(up.by || '')} ${up.at ? up.at.slice(0, 10) : ''} · 계약 요율 ${up.rates && Object.keys(up.rates).length ? Object.entries(up.rates).map(([k, v]) => `${INS_N[k]} ${nf(v, 3)}%`).join(' · ') : `단가표에 요율 없음 → ${CO_REF} 기준`}</td></tr>
  </tbody></table></div>`;
}
function ucCompareHtml(R) {
  const row = l => `<tr><td>${esc(l.n)}<span class="mini">${esc((UP_T[l.t] || {}).n || '')}</span></td><td class="n">${won(l.c)}</td><td class="n">${l.g === 'mgmt' ? '-' : won(l.a)}</td><td class="n">${l.g === 'mgmt' ? '-' : dC(l.d)}</td><td class="mini" style="min-width:220px">${esc(l.note || '')}</td></tr>`;
  const evRow = e => `<tr style="background:var(--soft)"><td>↳ ${esc(e.n)}</td><td class="n">-</td><td class="n">${e.amt ? won(e.amt) : '-'}</td><td class="n">${e.amt ? dC(-e.amt) : '-'}</td><td class="mini">${esc(e.note || '')}</td></tr>`;
  const sec = g => { const ls = R.lines.filter(l => l.g === g), es = R.ev.filter(e => e.g === g); if (!ls.length && !es.length) return '';
    return `<tr class="grp"><td colspan="5" style="background:${UP_G[g][1]}14"><b style="color:${UP_G[g][1]}">${esc(UP_G[g][0])}</b></td></tr>${ls.map(row).join('')}${es.map(evRow).join('')}
      ${g !== 'mgmt' ? `<tr class="tot"><td>${esc(UP_G[g][0].split('(')[0])} 계</td><td class="n">${won(R.G[g].c)}</td><td class="n">${won(R.G[g].a)}</td><td class="n">${dC(R.G[g].c - R.G[g].a)}</td><td></td></tr>` : ''}`; };
  return `<div class="card" style="--c:#1B7A34"><h2>📊 ${ymLabel(R.ym)} 항목별 계약 단가 vs 실제 적용원가 <span class="r">차이 + 는 계약보다 덜 든 원가(손익개선) · − 는 더 든 원가</span></h2><div class="body">
    <div class="tblw"><table class="t" style="min-width:900px"><thead><tr><th>항목</th><th>계약 단가(월)</th><th>실제 적용원가</th><th>차이(개선 +)</th><th>근거</th></tr></thead><tbody>
    ${sec('dir')}${sec('ind')}${sec('mgmt')}
    <tr class="tot"><td>매출 (계약 단가${R.bill ? ' + 추가 청구' : ''}${R.revAdj ? ' ± 정산' : ''})</td><td class="n">${won(R.revC)}</td><td class="n">${won(R.revA)}</td><td class="n">${dC(R.revA - R.revC)}</td><td></td></tr>
    <tr class="tot"><td>원가 계 (직접비 + 간접비)</td><td class="n">${won(R.costC)}</td><td class="n">${won(R.costA)}</td><td class="n">${dC(R.costC - R.costA)}</td><td></td></tr>
    <tr class="tot" style="font-size:14px"><td>= 관리손익</td><td class="n">${won(R.mgmtC)} <span class="mini">${pct(R.mgmtRC)}</span></td><td class="n">${wonC(R.mgmtA)} <span class="mini">${pct(R.mgmtRA)}</span></td><td class="n">${dC(R.improve)}</td><td class="mini">요율 차이 ${won(R.rateE)} · 나이(국민연금 · 고용) ${won(R.ageE)}</td></tr>
    </tbody></table></div>
    <p class="hint">4대보험: 단가표 금액 ÷ 계약 요율 = 보험료 산정기준 → 회사 실제 요율(${esc(R.co)} · 「🏦 회사별 4대보험 요율」) × 근무자 나이 적용률로 다시 계산합니다. 연차: 근무자 입사일로 이 달 발생 일수를 계산해 계약 기준(${nf((+R.up.leaveDays || 15) / 12, 2)}일/월)과 비교합니다. 그 밖의 항목은 계약과 같게 두고(실투입 인원 비율 반영), 다르면 아래 「✍ 이 달 수기 입력」에서 고칩니다.</p>
  </div></div>`;
}
function ucMonthHtml(key, ym, R, ro) {
  const ua = uaOf(key, ym) || {}, E = ua.ev || {}, over = ua.over || {}, items = upItems(R ? R.up : null).filter(i => UP_T[i.t] && UP_T[i.t].g !== 'mgmt');
  const ex = (ua.extra || []).concat([{}]), gs = (ua.gains || []).concat([{}]), dis = ro ? 'disabled' : '';
  const autoRb = R ? (R.ev.find(e => e.k === 'retBack') || {}) : {}, autoSt = R ? (R.ev.find(e => e.k === 'settle') || {}) : {};
  return `<div class="card" style="--c:#E8750A"><h2>✍ ${ymLabel(ym)} 수기 입력 <span class="r">넣는 대로 위 비교표와 「🏢 사업장 손익」에 자동 반영</span></h2><div class="body">
    <div class="grid">
      <div class="field"><label>실투입 인원(평균, 명)</label>${numIn('uaHeads', ua.heads != null && ua.heads !== '' ? ua.heads : '', { ro, dg: 1, ph: nf(R ? R.heads : 0, 1) })}<span class="mini">비우면 단가표 인원 — 결원이면 줄여 넣기</span></div>
      <div class="field"><label>매출 정산(±, 원)</label>${numIn('uaRev', ua.revAdj, { ro })}<span class="mini">결원 차감 −, 증원 정산 +</span></div>
      <div class="field"><label>연차 소진(일)</label>${numIn('uaLu', E.leaveUse, { ro, dg: 1 })}<span class="mini">수당 대신 휴가로 쓴 날(대근 없이) → 수당 미지급분 개선</span></div>
      <div class="field"><label>1년 미만 퇴사 퇴직충당 환입(원)</label>${numIn('uaRb', E.retBack, { ro, ph: autoRb.amt ? nf(-autoRb.amt) + '(자동)' : '자동' })}<span class="mini">비우면 명부의 퇴사자로 자동 계산</span></div>
      <div class="field"><label>1년 이상 퇴사자 연차 정산(원)</label>${numIn('uaSt', E.settle, { ro, ph: autoSt.amt ? nf(autoSt.amt) + '(자동)' : '자동' })}<span class="mini">비우면 명부의 미사용 연차 × 1일 통상임금 − 올해 충당</span></div>
      <div class="field"><label>연차 충당 환입(원, 수기)</label>${numIn('uaLb', E.leaveBack, { ro })}<span class="mini">그 밖에 지급하지 않게 된 연차 충당</span></div>
    </div>
    <h3 style="margin:12px 0 6px;font-size:14px">➕ 추가비용 (추가근무 · 대근 · 기타 비용)</h3>
    <div class="tblw"><table class="t" style="min-width:720px"><thead><tr><th>내용</th><th>종류</th><th>비용(원)</th><th>고객 청구(원)</th></tr></thead><tbody>
      ${ex.map((x, i) => `<tr><td><input data-ex="n" data-i="${i}" value="${esc(x.n || '')}" placeholder="예: 정기보수 셧다운 추가근무" ${dis}></td><td><select data-ex="k" data-i="${i}" ${dis}>${[['ot', '추가근무(연장 · 휴일)'], ['sub', '대근 · 대체근무'], ['opx', '기타 비용(장비 · 소모품 등)']].map(([k, n]) => `<option value="${k}" ${x.k === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td><td>${numIn('exA' + i, x.amt, { ro })}</td><td>${numIn('exB' + i, x.bill, { ro })}</td></tr>`).join('')}
    </tbody></table></div>
    <h3 style="margin:12px 0 6px;font-size:14px">💡 기타 손익개선 (원가 절감 · 환입 · 지원금 등)</h3>
    <div class="tblw"><table class="t" style="min-width:720px"><thead><tr><th>내용</th><th>구분</th><th>개선 금액(원)</th></tr></thead><tbody>
      ${gs.map((x, i) => `<tr><td><input data-gn="n" data-i="${i}" value="${esc(x.n || '')}" placeholder="예: 고령자 고용지원금 · 소모품 단가 인하" ${dis}></td><td><select data-gn="g" data-i="${i}" ${dis}><option value="dir" ${x.g !== 'ind' ? 'selected' : ''}>직접비</option><option value="ind" ${x.g === 'ind' ? 'selected' : ''}>간접비</option></select></td><td>${numIn('gnA' + i, x.amt, { ro })}</td></tr>`).join('')}
    </tbody></table></div>
    <details style="margin-top:10px"><summary><b>✏ 항목별 실제 원가 직접 고치기</b> <span class="mini">(비우면 자동 계산 · 단가표의 원가 항목 ${items.length}개)</span></summary>
      <div class="grid" style="margin-top:8px">${items.map(it => { const l = R && R.lines.find(x => x.id === it.id); return `<div class="field"><label>${esc(it.n)}</label>${numIn('ov_' + it.id, over[it.id], { ro, ph: l ? nf(l.auto != null ? l.auto : l.a) + '(자동)' : '' })}</div>`; }).join('')}</div>
    </details>
    <div class="field" style="margin-top:8px"><label>메모</label><input id="uaMemo" value="${esc(ua.memo || '')}" ${dis}></div>
    ${ro ? '' : `<div class="mrow"><span class="mini" id="uaSync">사업장 손익: ${syncTxt(key, ym)}</span>${PF.m[mid(key, ym)] && PF.m[mid(key, ym)].src !== 'uc' && PF.m[mid(key, ym)].st !== 'closed' ? '<button class="btn sm warn" id="uaForce">직접 입력한 달 덮어쓰기</button>' : ''}<button class="btn pri" id="uaSave">💾 저장 · 손익 반영</button></div>`}
  </div></div>`;
}
function ucRosterHtml(key, ym, R, ro) {
  const L = wkOf(key), W = L.map(w => ({ w, m: workerMonth(w, ym) }));
  const me = ymEnd(ym), act = W.filter(x => x.m), n60 = act.filter(x => x.m.age != null && x.m.age >= 60).length, n65 = act.filter(x => x.m.hireAge != null && x.m.hireAge >= 65).length, n1 = act.filter(x => x.m.t < 12).length;
  return `<div class="card" style="--c:#0E7C86"><h2>👥 근무자 명부 <span class="r">생년월일 → 나이별 국민연금 · 고용보험 / 입사일 → 연차 · 퇴사 환입</span></h2><div class="body">
    ${ro ? '' : `<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><label class="btn sm pri" style="cursor:pointer">📂 명부 불러오기 (엑셀 · CSV)<input type="file" id="wkFile" accept=".xlsx,.xlsm,.xls,.ods,.csv,.txt,.tsv" hidden></label><button class="btn sm" id="wkPaste">📋 붙여넣기</button><button class="btn sm xl" id="wkRoster" title="통합관리 콘솔 「👥 인원명부」에 올린 사원명부에서 이 사업장 인원(생년월일 · 입사 · 퇴사)을 가져옵니다">👥 인원명부에서 불러오기</button><button class="btn sm" id="wkAdd">➕ 근무자 추가</button></div>`}
    ${L.length ? `<p class="mini" style="margin:0 0 6px">${ymLabel(ym)} 근무 ${act.length}명 · 만 60세 이상(국민연금 제외) ${n60}명 · 65세 이후 입사(실업급여 제외 대상) ${n65}명 · 입사 1년 미만 ${n1}명</p>
    <div class="tblw"><table class="t" style="min-width:1050px"><thead><tr><th>이름</th><th>직책 · 산재 직종</th><th>생년월일 · 나이</th><th>입사일 · 근속</th><th>퇴사일</th><th>보수월액</th><th>국민연금</th><th>고용(실업급여)</th><th>이 달 연차 발생</th><th></th></tr></thead><tbody>
    ${W.sort((a, b) => (!!b.m - !!a.m) || (a.w.hire || '').localeCompare(b.w.hire || '')).map(({ w, m }) => { const age = w.birth ? ageAt(w.birth, me) : null, hA = w.birth && w.hire ? ageAt(w.birth, w.hire) : null, t = w.hire ? monthsSpan(w.hire, w.quit && w.quit < me ? w.quit : me) : 0;
      return `<tr style="${m ? '' : 'opacity:.55'}"><td><b>${esc(w.name)}</b></td><td class="c">${esc(w.role || '')}<span class="mini">${STD_JOB[roleJob(w.role) || siteJob(SITE[key])]} 요율</span></td><td class="c">${w.birth ? fmtDs(w.birth) : '-'}<span class="mini">${age != null ? '만 ' + age + '세' : ''}</span></td><td class="c">${w.hire ? fmtDs(w.hire) : '-'}<span class="mini">${t ? (t >= 12 ? Math.floor(t / 12) + '년 ' : '') + Math.floor(t % 12) + '개월' : ''}</span></td><td class="c">${w.quit ? fmtDs(w.quit) : ''}</td><td class="n">${w.pay ? won(w.pay) : '<span class="mini">단가표 평균</span>'}</td>
        <td class="c">${m ? (m.pen ? '적용' : '<b style="color:#1B7A34">제외(60세↑)</b>') : '-'}</td>
        <td class="c">${hA != null && hA >= 65 ? `<label class="mini"><input type="checkbox" data-e65="${w.id}" ${m && m.ui ? 'checked' : ''} ${ro ? 'disabled' : ''}> 계속 가입</label>` : m ? '적용' : '-'}</td>
        <td class="c">${m ? nf(m.days, 2) + '일' + (m.y1 ? '<span class="mini">1년 미만 연 11일</span>' : `<span class="mini">연 ${m.annual}일</span>`) : '-'}${m && m.quitIn ? '<span class="pill" style="--c:#C0392B">이 달 퇴사</span>' : ''}</td>
        <td style="white-space:nowrap">${ro ? '' : `<button class="btn sm" data-wke="${w.id}">✏</button> <button class="btn sm" data-wkd="${w.id}">🗑</button>`}</td></tr>`; }).join('')}
    </tbody></table></div>` : '<div class="empty">명부가 없으면 4대보험 · 연차는 단가표 그대로(나이 · 근속 효과 없음)로 계산합니다.<br><span class="hint">엑셀 머리줄에 「성명 · 생년월일 · 입사일」(선택: 퇴사일 · 보수월액 · 직책 · 고용보험 · 미사용연차)이 있으면 됩니다. 주민등록번호를 넣어도 생년월일만 꺼내 쓰고 번호는 저장하지 않습니다.</span></div>'}
    <p class="hint">국민연금은 만 60세부터 사업장 가입 의무가 없어 제외, 고용보험은 65세 이후 새로 고용되면 실업급여분만 제외(고용안정 · 직능개발분은 계속)합니다 — 65세 전부터 일한 사람은 계속 가입이 기본이며 체크로 바꿀 수 있습니다. 연차는 입사 후 1년 동안 매월 1일씩 최대 11일(개정 연차), 1년 이상은 15일(2년마다 1일, 최대 25일)로 계산해 매월 1/12씩 원가에 넣습니다. 1년 이상 근무자가 퇴사하면 미사용 연차 수당 정산액에서 올해 쌓은 충당을 뺀 금액을 그 달 원가에 넣습니다(✏에서 미사용 연차일수 입력).</p>
  </div></div>`;
}
function ucTrendHtml(key, ym) {
  const L = ucYear(key, ym), y = ym.slice(0, 4), has = L.filter(x => x.R), last = has[has.length - 1];
  const bar = (v, mx) => `<div class="lvbar" style="--c:${v < 0 ? '#C0392B' : '#1B7A34'};min-width:80px"><i style="width:${mx ? Math.min(100, Math.abs(v) / mx * 100) : 0}%"></i></div>`;
  const mx = Math.max(1, ...has.map(x => Math.abs(x.cum.improve)));
  return `<div class="card" style="--c:#2F6FD0"><h2>🗓 ${y}년 단가표 대비 월별 원가 · 1년 누적 손익 <span class="r">원가 차이 = 단가표 원가 − 실제 운영 원가(+ 는 손익개선) · 행을 누르면 그 달로</span></h2><div class="body">
    ${last ? `<div class="kpis" style="margin-bottom:10px">
      <div class="kpi spi"><small>${y}년 누적 매출(${has.length}개월)</small><b>${man(last.cum.revA)}</b><span>단가표 ${man(last.cum.revC)}</span></div>
      <div class="kpi" style="--c:#0B1F8A"><small>누적 원가 — 단가표 → 실제</small><b>${man(last.cum.costA)}</b><span>단가표 원가 ${man(last.cum.costC)}</span></div>
      <div class="kpi" style="--c:#1B7A34"><small>누적 관리손익 — 단가표 → 실제</small><b>${man(last.cum.mgmtA)}</b><span>단가표 ${man(last.cum.mgmtC)} · 실제 ${pct(last.cum.revA ? last.cum.mgmtA / last.cum.revA * 100 : null)}</span></div>
      <div class="kpi" style="--c:${last.cum.improve < 0 ? '#C0392B' : '#E8750A'}"><small>누적 원가 차이(손익개선)</small><b>${last.cum.improve > 0 ? '+' : ''}${man(last.cum.improve)}</b><span>월 평균 ${man(last.cum.improve / has.length)}</span></div></div>` : ''}
    <div class="tblw"><table class="t" style="min-width:1180px"><thead><tr><th rowspan="2">월</th><th colspan="3">이 달 원가</th><th colspan="2">이 달 관리손익</th><th colspan="3">1월부터 누적</th><th rowspan="2">누적 손익개선</th><th rowspan="2">사업장 손익</th></tr>
      <tr><th>단가표 원가</th><th>실제 운영 원가</th><th>원가 차이(+개선)</th><th>단가표</th><th>실제</th><th>단가표 관리손익</th><th>실제 관리손익</th><th>손익개선</th></tr></thead><tbody>
    ${L.map(({ ym: m, R, cum }) => R ? `<tr class="clk" data-ucym="${m}" ${m === ym ? 'style="outline:2px solid #2F6FD0"' : ''}><td>${+m.slice(5)}월${R.fb ? '<span class="mini">' + R.fb + '년 표</span>' : ''}</td><td class="n">${man(R.costC)}</td><td class="n">${man(R.costA)}</td><td class="n">${dC(R.costC - R.costA + (R.revA - R.revC))}</td><td class="n">${man(R.mgmtC)} <span class="mini">${pct(R.mgmtRC)}</span></td><td class="n">${manC(R.mgmtA)} <span class="mini">${pct(R.mgmtRA)}</span></td><td class="n">${man(cum.mgmtC)}</td><td class="n">${manC(cum.mgmtA)}</td><td class="n">${dC(cum.improve)}</td><td>${bar(cum.improve, mx)}</td><td class="c">${syncTxt(key, m)}</td></tr>`
      : `<tr style="opacity:.45"><td>${+m.slice(5)}월</td><td colspan="10" class="mini">${m > ymOf(today()) ? '아직 오지 않은 달' : '단가표 없음'}</td></tr>`).join('')}
    ${last ? `<tr class="tot"><td>${y}년 계</td><td class="n">${man(last.cum.costC)}</td><td class="n">${man(last.cum.costA)}</td><td class="n">${dC(last.cum.improve)}</td><td class="n">${man(last.cum.mgmtC)}</td><td class="n">${manC(last.cum.mgmtA)}</td><td></td><td></td><td></td><td></td><td></td></tr>` : ''}
    </tbody></table></div>
    <p class="hint">「원가 차이」는 매출 차이(추가 청구 · 정산)를 더한 관리손익 차이와 같습니다. 해마다 새 단가표(${+y + 1}년 단가표)를 넣으면 그 해 1월부터 새 기준으로 다시 셉니다.</p>
  </div></div>`;
}
/* ---------- 사업장 화면 묶기 ---------- */
function bindUCSite(host, s, ym, up, R) {
  const go = n => { UCV.ym = addYm(ym, n); RENDER.uc(); };
  host.querySelectorAll('[data-uym]').forEach(b => b.onclick = () => go(+b.dataset.uym));
  $('#uYm').onchange = e => { if (e.target.value) { UCV.ym = e.target.value; RENDER.uc(); } };
  host.querySelectorAll('[data-ucym]').forEach(tr => tr.onclick = () => { UCV.ym = tr.dataset.ucym; RENDER.uc(); });
  host.querySelectorAll('[data-upgo]').forEach(a => a.onclick = e => { e.preventDefault(); const u = PF.up[a.dataset.upgo]; if (u) { const y = upYear(u), cur = ymOf(today()); UCV.ym = cur.slice(0, 4) == y ? cur : `${y}-12` < cur ? `${y}-12` : `${y}-01`; RENDER.uc(); } });
  const f = $('#upFile'); if (f) f.onchange = async e => { const file = e.target.files[0]; e.target.value = ''; if (file) upImportFile(s, file); };
  if ($('#upPaste')) $('#upPaste').onclick = () => pasteModal('단가표 붙여넣기', '엑셀에서 단가표(항목 · 직종 · 인원 줄 포함)를 범위로 복사해 붙여 넣으세요.', t => upOpenEditor(s, parseUnitGrid(textToGrid(t)), { src: '붙여넣기' }));
  if ($('#upManual')) $('#upManual').onclick = () => up && !up._fb ? upOpenEditor(s, upToP(up), { edit: up }) : upOpenEditor(s, { cols: [], items: Object.keys(UP_T).map(t => ({ id: 'i' + t, n: UP_T[t].n, t, amt: 0, fix: true, on: true })), rates: {}, fee: 0, heads: SITE[s.key].total || 1 }, { src: '직접 입력' });
  if ($('#upNew')) $('#upNew').onclick = () => { const P = upToP(up); upOpenEditor(s, P, { src: `${upYear(up)}년 단가표 복사 — 인상분을 고쳐 저장`, year: up._fb ? +ym.slice(0, 4) : upYear(up) + 1 }); };
  if ($('#upTpl')) $('#upTpl').onclick = upTemplate;
  const wf = $('#wkFile'); if (wf) wf.onchange = async e => { const file = e.target.files[0]; e.target.value = ''; if (file) wkImportFile(s, file); };
  if ($('#wkPaste')) $('#wkPaste').onclick = () => pasteModal('근무자 명부 붙여넣기', '머리줄(성명 · 생년월일 · 입사일 …)까지 함께 복사해 붙여 넣으세요.', t => wkPreview(s, parseRoster(textToGrid(t)), '붙여넣기'));
  if ($('#wkRoster')) $('#wkRoster').onclick = () => wkFromRoster(s);
  if ($('#wkAdd')) $('#wkAdd').onclick = () => wkEdit(s, null);
  host.querySelectorAll('[data-wke]').forEach(b => b.onclick = () => wkEdit(s, wkOf(s.key).find(w => w.id === b.dataset.wke)));
  host.querySelectorAll('[data-wkd]').forEach(b => b.onclick = () => { const w = wkOf(s.key).find(x => x.id === b.dataset.wkd); if (w && confirmBox(`${w.name} 님을 명부에서 지웁니다.`)) wkSave(s, wkOf(s.key).filter(x => x.id !== w.id)); });
  host.querySelectorAll('[data-e65]').forEach(c => c.onchange = () => { const L = wkOf(s.key).map(w => w.id === c.dataset.e65 ? Object.assign({}, w, { emp65: c.checked }) : w); wkSave(s, L); });
  if ($('#uaSave')) $('#uaSave').onclick = () => uaSave(s, ym, up, false);
  if ($('#uaForce')) $('#uaForce').onclick = () => { if (confirmBox(`${ymLabel(ym)} 사업장 손익을 직접 입력한 값 대신 단가표 · 실제원가 계산값으로 바꿉니다.`)) uaSave(s, ym, up, true); };
}
function uaSave(s, ym, up, force) {
  const v = id => { const el = $('#' + id); if (!el) return ''; const t = el.value.trim(); return t === '' ? '' : numV(t); };
  const over = {}; upItems(up).forEach(it => { const x = v('ov_' + it.id); if (x !== '') over[it.id] = x; });
  const extra = [], gains = [];
  $$('[data-ex="n"]').forEach(el => { const i = el.dataset.i, amt = v('exA' + i), bill = v('exB' + i); if (el.value.trim() || amt) extra.push({ n: el.value.trim(), k: $(`[data-ex="k"][data-i="${i}"]`).value, amt: +amt || 0, bill: +bill || 0 }); });
  $$('[data-gn="n"]').forEach(el => { const i = el.dataset.i, amt = v('gnA' + i); if (el.value.trim() || amt) gains.push({ n: el.value.trim(), g: $(`[data-gn="g"][data-i="${i}"]`).value, amt: +amt || 0 }); });
  const ev = {}; [['leaveUse', 'uaLu'], ['retBack', 'uaRb'], ['leaveBack', 'uaLb'], ['settle', 'uaSt']].forEach(([k, id]) => { const x = v(id); if (x !== '') ev[k] = x; });
  const r = { id: uaId(s.key, ym), site: s.key, ym, heads: v('uaHeads'), revAdj: v('uaRev') || 0, ev, over, extra, gains, memo: ($('#uaMemo') || {}).value || '' };
  if (s.sample) r.sample = true;
  putRec('ua', r); const res = ucSync(s.key, ym, force);
  toast(res === 'ok' ? `저장했습니다 — ${ymLabel(ym)} 사업장 손익에 반영` : res === 'manual' ? '저장했습니다 — 이 달은 직접 입력한 손익이 있어 덮어쓰지 않았습니다' : res === 'closed' ? '저장했습니다 — 마감된 달이라 사업장 손익은 그대로입니다' : '저장했습니다', 3600);
  CALC.clear(); renderHeroStats(); RENDER.uc();
}

/* ---------- 붙여넣기 창 ---------- */
function pasteModal(title, sub, done) {
  openModal(`<h2>📋 ${esc(title)}</h2><div class="sub">${esc(sub)}</div><textarea id="pzT" rows="12" style="width:100%;font-family:monospace;font-size:12px" placeholder="여기에 Ctrl+V"></textarea><div class="mrow"><button class="btn" data-x>닫기</button><button class="btn pri" id="pzOk">읽기</button></div>`, md => {
    md.querySelector('[data-x]').onclick = closeModal;
    md.querySelector('#pzOk').onclick = () => { const t = md.querySelector('#pzT').value; if (!t.trim()) return toast('붙여 넣은 내용이 없습니다'); closeModal(); done(t); };
  }, true);
}

/* ---------- 단가표 불러오기 · 편집 ---------- */
async function upImportFile(s, file) {
  busy(true, '단가표를 읽는 중…');
  try {
    const sh = await fileToSheets(file);
    if (sh[0] && sh[0].json) { const j = sh[0].json, u = j.items ? j : (j.up || null); if (!u) throw new Error('알 수 없는 JSON입니다'); busy(false); return upOpenEditor(s, upToP(u), { src: file.name }); }
    const parsed = sh.map(x => ({ name: x.name, P: parseUnitGrid(x.grid) })).filter(x => x.P.items.length);
    busy(false);
    if (!parsed.length) return toast('항목(기본급 · 수당 · 4대보험 …)과 금액을 찾지 못했습니다 — 붙여넣기나 직접 입력을 쓰세요', 5000);
    parsed.sort((a, b) => b.P.items.length - a.P.items.length);
    upOpenEditor(s, parsed[0].P, { src: file.name + (sh.length > 1 ? ' · ' + parsed[0].name : ''), sheets: parsed, file: file.name });
  } catch (e) { busy(false); toast('읽지 못했습니다: ' + (e.message || e), 5000); }
}
function upToP(u) { return { cols: [], items: (u.items || []).map(i => Object.assign({}, i, { fix: true, vals: {}, on: i.on !== false })), rates: Object.assign({}, u.rates || {}), fee: +u.fee || 0, heads: +u.heads || 1, from: u.from, co: u.co, leaveDays: u.leaveDays }; }
function upOpenEditor(s, P, meta) {
  meta = meta || {}; const ed = meta.edit;
  const y0 = +(meta.year || (ed && upYear(ed)) || (UCV.ym || ymOf(today())).slice(0, 4)), from0 = y0 + '-01', ys = []; for (let y = kstNow().getFullYear() - 3; y <= kstNow().getFullYear() + 2; y++) ys.push(y); if (!ys.includes(y0)) ys.push(y0);
  const co0 = (ed && ed.co) || P.co || coNameOf(s);
  const md = openModal(`<h2>📑 단가표 확인 · ${esc(s.name)}</h2><div class="sub">${esc(meta.src || '')} — 항목 종류(직접비 · 간접비 · 관리손익)와 인원을 확인하고 저장하세요. 금액을 고치면 그 값으로 고정됩니다.</div>
    ${meta.sheets && meta.sheets.length > 1 ? `<div class="field"><label>시트</label><select id="ueSheet">${meta.sheets.map((x, i) => `<option value="${i}">${esc(x.name)} · 항목 ${x.P.items.length}개</option>`).join('')}</select></div>` : ''}
    <div class="grid">
      <div class="field"><label>적용 연도(1~12월)</label><select id="ueFrom">${ys.sort().map(y => `<option value="${y}" ${y === y0 ? 'selected' : ''}>${y}년 단가표${upOfYear(s.key, y) && !(ed && upYear(ed) === y) ? ' (있음 · 바꿈)' : ''}</option>`).join('')}</select></div>
      <div class="field"><label>회사(실제 요율)</label><select id="ueCo">${Object.keys(CO_BASE).map(k => `<option ${k === co0 ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
      <div class="field"><label>계약 인원(명)</label><input id="ueHeads" inputmode="decimal" value="${P.heads || ''}"></div>
      <div class="field"><label>연차 기준(연 일수)</label><input id="ueLeave" inputmode="decimal" value="${(ed && ed.leaveDays) || P.leaveDays || 15}"></div>
      <div class="field"><label>월 단가 총액(원)</label><input id="ueFee" inputmode="decimal" value="${P.fee ? nf(P.fee) : ''}" placeholder="비우면 항목 합계"><span class="mini">${P.feeRow ? '찾은 줄: ' + esc(P.feeRow) : ''}</span></div>
    </div>
    <div id="ueCols"></div>
    <div class="tblw" style="max-height:52vh"><table class="t" style="min-width:760px"><thead><tr><th>✓</th><th>항목</th><th>종류</th><th>구분</th><th id="ueVH">직종별 단가</th><th>월 금액(원)</th><th>실제 원가 기준</th></tr></thead><tbody id="ueBody"></tbody></table></div>
    <div class="row" style="margin-top:6px;gap:6px"><button class="btn sm" id="ueAdd">➕ 항목 추가</button><span class="mini" id="ueSum"></span></div>
    <details style="margin-top:8px"><summary><b>계약 요율(단가표에 적힌 사업주 부담 %)</b> <span class="mini">— 비우면 ${CO_REF} 기준(${y0}년)</span></summary><div class="grid" style="margin-top:6px">${INS_KEYS.map(k => `<div class="field"><label>${INS_N[k]}${k === 'ltc' ? ' (건보료 대비)' : ''}</label><input data-ur="${k}" inputmode="decimal" value="${P.rates && P.rates[k] != null ? P.rates[k] : ''}" placeholder="${nf(insRates(CO_REF, +from0.slice(0, 4))[k], 3)}"></div>`).join('')}</div></details>
    <div class="mrow">${ed ? '<button class="btn warn" id="ueDel">이 단가표 지우기</button>' : ''}<button class="btn" data-x>닫기</button><button class="btn pri" id="ueSave">💾 저장 · 손익 반영</button></div>`, null, 2);
  let cur = P;
  const drawCols = () => { const el = md.querySelector('#ueCols'); el.innerHTML = cur.cols.length ? `<div class="tblw" style="margin-bottom:6px"><table class="t"><thead><tr><th>직종 열</th>${cur.cols.map(x => `<th>${esc(x.label)}</th>`).join('')}${cur.totLabel ? `<th>${esc(cur.totLabel)} <span class="mini">(합계 열)</span></th>` : ''}</tr></thead><tbody><tr><td>인원(명)</td>${cur.cols.map((x, i) => `<td><input data-uh="${i}" inputmode="decimal" value="${x.heads ?? ''}" placeholder="${cur.hasHeads ? '' : '인원'}" style="width:70px;text-align:right"></td>`).join('')}${cur.totLabel ? '<td class="mini c">인원을 넣으면 직종별 × 인원으로 계산</td>' : ''}</tr></tbody></table></div>${!cur.hasHeads ? '<p class="hint" style="margin:0 0 6px">⚠ 인원 줄을 찾지 못했습니다. 직종별 인원을 넣으면 「1인 단가 × 인원」으로 월 금액을 만듭니다(합계 열이 있으면 비워도 됨).</p>' : ''}` : '';
    el.querySelectorAll('[data-uh]').forEach(inp => inp.oninput = () => { cur.cols[+inp.dataset.uh].heads = inp.value.trim() === '' ? null : numV(inp.value); upRecalc(cur); md.querySelector('#ueHeads').value = cur.heads; drawBody(); }); };
  const drawBody = () => {
    md.querySelector('#ueVH').style.display = cur.cols.length ? '' : 'none';
    md.querySelector('#ueBody').innerHTML = cur.items.map((it, i) => { const T = UP_T[it.t] || UP_T.allow; return `<tr style="${it.on === false ? 'opacity:.45' : ''}"><td class="c"><input type="checkbox" data-uo="${i}" ${it.on !== false ? 'checked' : ''}></td><td><input data-un="${i}" value="${esc(it.n)}" style="min-width:150px"></td><td><select data-ut="${i}">${gOpt(it.t)}</select></td><td class="c">${gPill(T.g)}</td>${cur.cols.length ? `<td class="mini">${cur.cols.map(x => it.vals && it.vals[x.c] != null ? nf(it.vals[x.c]) : '·').join(' / ')}</td>` : ''}<td><input data-ua="${i}" inputmode="decimal" value="${it.amt ? nf(it.amt) : ''}" style="width:130px;text-align:right${it.fix && cur.cols.length ? ';background:#FFF7E0' : ''}"></td><td style="white-space:nowrap"><select data-uact="${i}" style="width:auto">${Object.entries(ACT_N).map(([k, n]) => `<option value="${k}" ${(it.act || 'auto') === k ? 'selected' : ''}>${n}</option>`).join('')}</select>${it.act === 'fixed' ? ` <input data-uaa="${i}" inputmode="decimal" value="${it.actAmt ? nf(it.actAmt) : ''}" placeholder="실제 월 금액" style="width:110px;text-align:right">` : ''}</td></tr>`; }).join('');
    const on = cur.items.filter(i => i.on !== false), g = k => on.filter(i => (UP_T[i.t] || {}).g === k).reduce((a, i) => a + (+i.amt || 0), 0), tot = g('dir') + g('ind') + g('mgmt'), fee = numV(md.querySelector('#ueFee').value);
    md.querySelector('#ueSum').innerHTML = `직접비 <b>${won(g('dir'))}</b> · 간접비 <b>${won(g('ind'))}</b> · 관리손익 <b>${won(g('mgmt'))}</b> (${pct(tot ? g('mgmt') / tot * 100 : null)}) · 합계 <b>${won(tot)}</b>${fee && Math.abs(fee - tot) > 10 ? ` <b style="color:#C0392B">총액과 차이 ${won(fee - tot)}</b>` : ''}`;
    md.querySelectorAll('[data-uo]').forEach(c => c.onchange = () => { cur.items[+c.dataset.uo].on = c.checked; drawBody(); });
    md.querySelectorAll('[data-un]').forEach(c => c.oninput = () => { cur.items[+c.dataset.un].n = c.value; });
    md.querySelectorAll('[data-ut]').forEach(c => c.onchange = () => { cur.items[+c.dataset.ut].t = c.value; drawBody(); });
    md.querySelectorAll('[data-uact]').forEach(c => c.onchange = () => { cur.items[+c.dataset.uact].act = c.value; drawBody(); });
    md.querySelectorAll('[data-uaa]').forEach(c => c.onchange = () => { cur.items[+c.dataset.uaa].actAmt = numV(c.value); });
    md.querySelectorAll('[data-ua]').forEach(c => c.onchange = () => { const it = cur.items[+c.dataset.ua]; it.amt = numV(c.value); it.fix = true; drawBody(); });
  };
  drawCols(); drawBody();
  md.querySelector('#ueFee').oninput = () => drawBody();
  md.querySelector('[data-x]').onclick = closeModal;
  if (md.querySelector('#ueSheet')) md.querySelector('#ueSheet').onchange = e => { cur = meta.sheets[+e.target.value].P; md.querySelector('#ueHeads').value = cur.heads || ''; md.querySelector('#ueFee').value = cur.fee ? nf(cur.fee) : ''; drawCols(); drawBody(); };
  md.querySelector('#ueAdd').onclick = () => { cur.items.push({ id: 'i' + uid(), n: '새 항목', t: 'exp', amt: 0, fix: true, on: true, vals: {} }); drawBody(); };
  if (md.querySelector('#ueDel')) md.querySelector('#ueDel').onclick = () => { if (!confirmBox(`${upYear(ed)}년 단가표를 지웁니다. 이 단가표로 자동 반영한 사업장 손익은 그대로 남습니다.`)) return; delRec('up', ed.id); closeModal(); CALC.clear(); RENDER.uc(); };
  md.querySelector('#ueSave').onclick = () => {
    const year = +md.querySelector('#ueFrom').value, from = year + '-01'; if (upOfYear(s.key, year) && !(ed && upYear(ed) === year) && !confirmBox(`${year}년 단가표가 이미 있습니다. 새 단가표로 바꿉니다.`)) return;
    const items = cur.items.filter(i => i.on !== false && i.n.trim() && (+i.amt || 0)).map((i, k) => ({ id: i.id && !/^i\d+$/.test(i.id) ? i.id : 'i' + k + '_' + uid().slice(-4), n: i.n.trim(), t: i.t, amt: Math.round(+i.amt), act: i.act && i.act !== 'auto' ? i.act : undefined, actAmt: i.act === 'fixed' ? Math.round(+i.actAmt || 0) : undefined, ...(ADJ_T.includes(i.t) ? adjUnit(i, cur.cols) : {}) }));
    if (!items.length) return toast('금액이 있는 항목이 없습니다');
    const rates = {}; md.querySelectorAll('[data-ur]').forEach(x => { if (x.value.trim() !== '') rates[x.dataset.ur] = numV(x.value); });
    const old = upOfYear(s.key, year); if (old && (!ed || old.id !== ed.id)) delRec('up', old.id);
    const r = { id: 'up_' + s.key + '_' + year, site: s.key, year, from, co: md.querySelector('#ueCo').value, heads: numV(md.querySelector('#ueHeads').value) || 1, leaveDays: numV(md.querySelector('#ueLeave').value) || 15, fee: numV(md.querySelector('#ueFee').value) || 0, items, rates, src: meta.src || (ed && ed.src) || '' };
    const keepAdj = ((ed && upYear(ed) === year ? ed : old) || {}).adj; if (keepAdj && keepAdj.length) r.adj = keepAdj;
    if (s.sample) r.sample = true;
    if (ed && ed.id !== r.id) delRec('up', ed.id);
    putRec('up', r); CALC.clear();
    const n = ucSyncSite(s.key); closeModal(); if (!UCV.ym || UCV.ym.slice(0, 4) != year) { const cur = ymOf(today()); UCV.ym = cur.slice(0, 4) == year ? cur : `${year}-12` < cur ? `${year}-12` : from; }
    toast(`${year}년 단가표를 저장했습니다 — 사업장 손익 ${n.ok}개월 자동 반영${n.manual ? ` · 직접 입력한 ${n.manual}개월은 그대로` : ''}`, 4200); renderHeroStats(); re();
  };
}

/* ---------- 근무자 명부 ---------- */
async function wkImportFile(s, file) {
  busy(true, '명부를 읽는 중…');
  try { const sh = await fileToSheets(file); busy(false);
    /* v2.3 인사 시스템 「사원명부」 원본(전체 사업장)이면 이 사업장 인원만 골라 씀(소속부서 → 사업장 자동 맞춤) */
    const M = window.StecMaster, rsh = M && M.rosterRead && sh.find(x => M.isRosterSheet(x.grid || []));
    if (rsh) { const all = M.rosterRead(rsh.grid) || [], g = M.rosterBySite(all.live || all, SITE_LIST, 'name').filter(x => x.site === s), rows = g.flatMap(x => x.rows);
      if (!rows.length) return toast(`사원명부 「${file.name}」에서 「${s.name}」 인원을 찾지 못했습니다 — 소속부서 이름을 확인하세요`, 5000);
      const list = rows.map(r => ({ id: uid(), name: r.name, birth: r.birth || '', hire: r.hire || '', quit: r.leave || '', pay: '', role: [r.duty, r.job_kind].filter(Boolean).join(' · ') })).filter(w => w.birth || w.hire);
      return wkPreview(s, { list, map: {} }, file.name + ' (사원명부 원본 · ' + rows.length + '명)'); }
    const res = sh.map(x => parseRoster(x.grid)).sort((a, b) => b.list.length - a.list.length)[0]; wkPreview(s, res || { list: [] }, file.name); }
  catch (e) { busy(false); toast('읽지 못했습니다: ' + (e.message || e), 5000); }
}
/* v2.1 👥 인원명부(통합관리 콘솔에 올린 사원명부) → 이 사업장 근무자 명부 (관리범위 안 인원만) */
async function wkFromRoster(s) {
  const M = window.StecMaster; if (!M || !M.roster) return toast('공통 도구를 불러오지 못했습니다 — 인터넷 연결을 확인하세요');
  let R; try { R = await ezRosterGet(); } catch (e) { return toast('인원명부를 읽지 못했습니다: ' + (e.message || e)); }
  if (!R || !R.ok) return toast('통합 로그인 후 사용할 수 있습니다');
  const g = M.rosterBySite(R.rows, SITE_LIST, 'name').filter(x => x.site === s);
  const rows = g.flatMap(x => x.rows);
  if (!rows.length) return toast('인원명부에 이 사업장 인원이 없습니다 — 통합관리 콘솔 「👥 인원명부」를 확인하세요', 4200);
  const list = rows.map(r => ({ id: uid(), name: r.name, birth: r.birth || '', hire: r.hire || '', quit: r.leave || '', pay: '', role: [r.duty, r.job_kind].filter(Boolean).join(' · ') })).filter(w => w.birth || w.hire);
  wkPreview(s, { list, map: {} }, '👥 인원명부 (' + ((R.meta || []).map(m => m.org + ' ' + String(m.updated_at || '').slice(0, 10)).join(', ')) + ')');
}
function wkPreview(s, res, src) {
  if (!res.list.length) return toast(res.err || '근무자를 찾지 못했습니다 — 머리줄에 성명 · 생년월일 · 입사일이 있어야 합니다', 5000);
  const old = wkOf(s.key);
  openModal(`<h2>👥 명부 확인 · ${esc(s.name)}</h2><div class="sub">${esc(src)} — ${res.list.length}명을 찾았습니다. 생년월일 · 입사일이 맞는지 확인하세요.</div>
    <div class="tblw" style="max-height:50vh"><table class="t"><thead><tr><th>이름</th><th>직책</th><th>생년월일</th><th>입사일</th><th>퇴사일</th><th>보수월액</th><th>고용보험</th></tr></thead><tbody>
    ${res.list.map(w => `<tr><td>${esc(w.name)}</td><td>${esc(w.role)}</td><td class="c">${w.birth ? fmtDs(w.birth) : '<b style="color:#C0392B">없음</b>'}</td><td class="c">${w.hire ? fmtDs(w.hire) : '<b style="color:#C0392B">없음</b>'}</td><td class="c">${w.quit ? fmtDs(w.quit) : ''}</td><td class="n">${w.pay ? won(w.pay) : ''}</td><td class="c">${w.emp65 === true ? '계속 가입' : w.emp65 === false ? '제외' : '자동'}</td></tr>`).join('')}
    </tbody></table></div>
    ${old.length ? `<div class="field" style="margin-top:8px"><label>기존 명부 ${old.length}명</label><select id="wkMode"><option value="merge">이름 · 입사일이 같으면 고치고 새 사람은 추가</option><option value="replace">새 명부로 모두 바꾸기</option></select></div>` : ''}
    <div class="mrow"><button class="btn" data-x>닫기</button><button class="btn pri" id="wkOk">💾 명부 저장 · 손익 반영</button></div>`, md => {
    md.querySelector('[data-x]').onclick = closeModal;
    md.querySelector('#wkOk').onclick = () => {
      const mode = md.querySelector('#wkMode') ? md.querySelector('#wkMode').value : 'replace'; let L = res.list.map(w => { const o = old.find(x => x.name === w.name && (!x.birth || !w.birth || x.birth === w.birth)); return o && o.lu ? Object.assign({}, w, { lu: o.lu }) : w; });
      if (mode === 'merge') { L = old.slice(); res.list.forEach(w => { const i = L.findIndex(x => x.name === w.name && (!x.hire || !w.hire || x.hire === w.hire)); if (i >= 0) L[i] = Object.assign({}, L[i], Object.fromEntries(Object.entries(w).filter(([k, v]) => k !== 'id' && v !== '' && v != null))); else L.push(w); }); }
      closeModal(); wkSave(s, L);
    };
  }, 2);
}
function wkSave(s, list) {
  const r = { id: 'wk_' + s.key, site: s.key, list }; if (s.sample) r.sample = true;
  putRec('wk', r); CALC.clear(); const n = ucSyncSite(s.key);
  toast(`명부 ${list.length}명 저장${upList(s.key).length ? ` — 사업장 손익 ${n.ok}개월 다시 계산` : ' — 단가표를 불러오면 손익에 반영됩니다'}`, 3600); renderHeroStats(); RENDER.uc();
}
/* 직종별 열에서 수당의 1인 금액 · 받는 인원(예: 직책수당 200,000원 × 반장 1명) */
function adjUnit(i, cols) {
  const V = Object.entries(i.vals || {}).filter(([, v]) => +v > 0); if (!V.length || !cols || !cols.length) return {};
  const H = {}; cols.forEach(x => H[x.c] = x.heads === '' || x.heads == null ? null : +x.heads);
  const cnt = V.reduce((a, [c]) => a + (H[c] != null ? H[c] : 0), 0); if (!cnt) return {};
  return { per: Math.round(V.reduce((a, [c, v]) => a + (+v) * (H[c] || 0), 0) / cnt), cnt };
}
/* =====================================================================
 * 💰 수당 조정 — 고정금(기본급 · 야간 · 연차 · 퇴직) 외 직책 · 조정 · 만근수당 · 교통비 · 식대 등을
 *   단가표와 다르게 실제 지급할 때 조정 금액(1인 금액 × 인원)을 넣으면 그 달부터 실제 원가로 반영
 * ===================================================================== */
function ucAdjHtml(key, ym, up, R, ro) {
  const its = upItems(up).filter(i => ADJ_T.includes(i.t)), ex = [...new Set((up.adj || []).filter(x => x.extra).map(x => x.id))];
  const L = id => R.lines.find(l => l.id === id), hist = id => (up.adj || []).filter(x => x.id === id).sort((a, b) => a.from.localeCompare(b.from));
  const row = (id, n, t, c, extra) => { const l = L(id), J = adjOf(up, id, ym), H = hist(id), a = l ? l.a : 0, tax = adjTax(n, t);
    return `<tr><td><b>${esc(n)}</b>${extra ? ' <span class="pill" style="--c:#E8750A">단가표에 없음</span>' : ''}<span class="mini">${esc((UP_T[t] || {}).n || '')}${tax ? '' : ' · 비과세(4대보험 영향 없음)'}</span></td>
      <td class="n">${won(c)}</td><td class="n">${won(a)}</td><td class="n">${dC(c * (R.actHeads / (R.heads || 1)) - a)}</td>
      <td class="mini">${J && !J.none ? `${J.from.replace('-', '.')}부터 ${J.per != null && J.per !== '' ? `1인 ${won(+J.per)} × ${nf(+J.cnt, 1)}명` : `월 ${won(+J.amt)}`}${J.memo ? '<br>' + esc(J.memo) : ''}` : '단가표대로'}${H.length > 1 || (H.length && (!J || J.none)) ? `<br><span class="mini">변경 ${H.length}건</span>` : ''}</td>
      <td style="white-space:nowrap">${ro ? '' : `<button class="btn sm" data-adj="${esc(id)}">✎ 조정</button>`}</td></tr>`; };
  return `<div class="card" style="--c:#E8750A"><h2>💰 수당 조정 — 단가표와 다르게 주는 수당 <span class="r">직책 · 조정 · 만근수당 · 교통비 · 식대 등 · 넣은 달부터 계속 적용</span></h2><div class="body">
    ${its.length || ex.length ? `<div class="tblw"><table class="t" style="min-width:900px"><thead><tr><th>수당</th><th>단가표(월)</th><th>${ymLabel(ym)} 실제 지급</th><th>차이(+ 손익 개선)</th><th>적용 중인 조정</th><th></th></tr></thead><tbody>
      ${its.map(i => row(i.id, i.n, i.t, +i.amt || 0)).join('')}${ex.map(id => { const J = hist(id).pop(); return row(id, J.n, J.t, 0, 1); }).join('')}
    </tbody></table></div>` : '<div class="empty">이 단가표에는 수당 항목(직책 · 조정 · 만근 · 교통비 · 식대)이 없습니다.</div>'}
    ${ro ? '' : '<div class="row" style="margin-top:8px"><button class="btn sm" id="adjNew">➕ 단가표에 없는 수당 추가(실제로만 지급)</button></div>'}
    <p class="hint">예) 단가표 직책수당 20만원인데 실제 15만원 지급 → 「✎ 조정」에서 1인 150,000원 × 1명, 적용 시작월을 넣습니다. 그 달부터 계속 적용되고, 바뀌면 새 시작월로 다시 넣습니다. 과세 수당은 차이만큼 4대보험(국민연금 · 건강 · 장기요양 · 고용 · 산재 · 임금채권 · 석면)과 퇴직충당(1/12)도 함께 바뀌며, 보고서에는 「수당 조정」 원인으로 나옵니다.</p>
  </div></div>`;
}
function bindUCAdj(host, s, ym, up) {
  host.querySelectorAll('[data-adj]').forEach(b => b.onclick = () => adjEdit(s, ym, up, b.dataset.adj));
  const nb = host.querySelector('#adjNew'); if (nb) nb.onclick = () => adjEdit(s, ym, up, null);
}
function adjEdit(s, ym, up, id) {
  if (up._fb) return toast(`${ym.slice(0, 4)}년 단가표가 없어 ${up._fb}년 단가표로 계산 중입니다 — 먼저 ${ym.slice(0, 4)}년 단가표를 넣으세요`, 4200);
  const rec = PF.up[up.id] || up, it = id ? upItems(rec).find(i => i.id === id) : null, H = id ? (rec.adj || []).filter(x => x.id === id).sort((a, b) => a.from.localeCompare(b.from)) : [];
  const last = H[H.length - 1], extra = !it, heads = +rec.heads || 1, c = it ? +it.amt || 0 : 0;
  const per0 = last && !last.none ? (last.per != null && last.per !== '' ? last.per : last.amt) : it ? (it.per || Math.round(c / heads)) : '', cnt0 = last && !last.none && last.cnt != null ? last.cnt : it ? (it.cnt || heads) : 1;
  const y = upYear(rec), from0 = ym.slice(0, 4) === String(y) ? ym : `${y}-01`;
  openModal(`<h2>💰 수당 조정 — ${esc(it ? it.n : last ? last.n : '새 수당')}</h2><div class="sub">${it ? `단가표 월 ${won(c)}${it.per ? ` = 1인 ${won(it.per)} × ${nf(it.cnt, 1)}명` : ` (계약 ${nf(heads, 1)}명 기준 · 1인 평균 ${won(c / heads)})`}` : '단가표에 없지만 실제로 지급하는 수당 — 원가에만 들어갑니다(손익 −)'}</div>
    <div class="grid2">
      ${extra ? `<div class="field"><label>수당 이름</label><input id="aN" value="${esc(last ? last.n : '')}" placeholder="예: 만근수당 · 교통비"></div><div class="field"><label>종류</label><select id="aT">${ADJ_T.map(t => `<option value="${t}" ${(last ? last.t : 'allow') === t ? 'selected' : ''}>${esc(UP_T[t].n)}</option>`).join('')}</select></div>` : ''}
      <div class="field"><label>적용 시작월</label><input type="month" id="aF" value="${from0}" min="${y}-01" max="${y}-12"><span class="mini">이 달부터 ${y}년 12월까지(다시 바꾸기 전까지)</span></div>
      <div class="field"><label>1인 실제 지급액(원/월)</label>${numIn('aP', per0)}</div>
      <div class="field"><label>지급 인원(명)</label><input id="aC" inputmode="decimal" value="${cnt0}"></div>
      <div class="field"><label>월 합계</label><div id="aS" style="font-weight:700;padding:8px 0"></div></div>
      <div class="field" style="grid-column:1/-1"><label>메모(사유)</label><input id="aM" value="" placeholder="예: 반장 교체로 직책수당 15만원 · 고객사 협의로 조정수당 폐지"></div>
    </div>
    ${H.length ? `<div class="tblw" style="margin-top:6px"><table class="t"><thead><tr><th>적용 시작</th><th>내용</th><th>메모</th><th></th></tr></thead><tbody>${H.map(x => `<tr><td class="c">${x.from.replace('-', '.')}</td><td>${x.none ? '단가표대로(조정 해제)' : x.per != null && x.per !== '' ? `1인 ${won(+x.per)} × ${nf(+x.cnt, 1)}명 = ${won(adjAmt(x))}` : won(+x.amt)}</td><td class="mini">${esc(x.memo || '')}</td><td><button class="btn sm" data-ak="${x.k}">🗑</button></td></tr>`).join('')}</tbody></table></div>` : ''}
    <div class="mrow">${it ? '<button class="btn" id="aNone">이 달부터 단가표대로</button>' : ''}<button class="btn" data-x>닫기</button><button class="btn pri" id="aOk">저장 · 다시 계산</button></div>`, md => {
    bindNums(md); md.querySelector('[data-x]').onclick = closeModal;
    const q = x => md.querySelector(x), upd = () => { q('#aS').textContent = won((numV(q('#aP').value) || 0) * (+q('#aC').value || 0)) + (it ? `  (단가표 대비 ${won((numV(q('#aP').value) || 0) * (+q('#aC').value || 0) - c)})` : ''); };
    q('#aP').addEventListener('input', upd); q('#aC').addEventListener('input', upd); upd();
    const save = (L, from) => { const r = Object.assign({}, rec, { adj: L }); delete r._fb; putRec('up', r); CALC.clear();
      const now = ymOf(today()); for (let m = +from.slice(5); m <= 12; m++) { const k = `${y}-${pad(m)}`; if (k > now) break; ucSync(s.key, k); }
      closeModal(); toast('수당 조정을 저장했습니다 — 그 달부터 원가 · 손익을 다시 계산했습니다', 3600); renderHeroStats(); RENDER.uc(); };
    md.querySelectorAll('[data-ak]').forEach(b => b.onclick = () => { const x = (rec.adj || []).find(z => z.k === b.dataset.ak); save((rec.adj || []).filter(z => z.k !== b.dataset.ak), x ? x.from : `${y}-01`); });
    const base = () => { const from = q('#aF').value; if (!from || from.slice(0, 4) !== String(y)) { toast(`적용 시작월은 ${y}년 안에서 고르세요`); return null; }
      const o = { k: uid(), id: id || 'adjx_' + uid(), from, memo: q('#aM').value.trim(), by: (UI.manager || {}).name || '', at: new Date().toISOString() };
      if (extra) { const n = q('#aN').value.trim(); if (!n) { toast('수당 이름을 넣으세요'); return null; } Object.assign(o, { extra: 1, n, t: q('#aT').value }); } return o; };
    if (q('#aNone')) q('#aNone').onclick = () => { const o = base(); if (!o) return; o.none = 1; save((rec.adj || []).filter(z => !(z.id === o.id && z.from === o.from)).concat([o]), o.from); };
    q('#aOk').onclick = () => { const o = base(); if (!o) return; o.per = numV(q('#aP').value) || 0; o.cnt = +q('#aC').value || 0;
      save((rec.adj || []).filter(z => !(z.id === o.id && z.from === o.from)).concat([o]), o.from); };
  });
}
/* =====================================================================
 * 🌴 연차 소진 관리 — 근무자별 연차 사용(날짜 · 일수 · 대근비)을 적으면
 *   1일 통상임금 × 일수만큼 「연차 소진」 손익개선, 대근비는 비용, 1년 이상 퇴사 정산의 미사용 연차도 자동
 * ===================================================================== */
function ucLeaveHtml(key, ym, R, ro) {
  const L = wkOf(key).map(w => ({ w, S: leaveStat(w, ym) })).filter(x => x.S);
  const ev = R ? R.ev.find(e => e.k === 'leaveUse' && /근무자/.test(e.n)) : null, sub = R ? R.ev.find(e => e.n === '연차 대근비(연차 사용자 대체근무)') : null;
  const tot = L.reduce((a, x) => a + luMonth(x.w, ym).reduce((b, y) => b + (+y.n || 0), 0), 0);
  return `<div class="card" style="--c:#1B7A34"><h2>🌴 연차 소진 관리 — ${ymLabel(ym)} <span class="r">근무자별 연차 사용 → 수당 미지급분 손익개선 · 잔여 연차 · 퇴사 정산 자동</span></h2><div class="body">
    <div class="kpis" style="margin-bottom:8px"><div class="kpi" style="--c:#1B7A34"><small>이 달 연차 사용</small><b>${nf(tot, 1)}일</b><span>${L.filter(x => luMonth(x.w, ym).length).length}명</span></div>
      <div class="kpi" style="--c:#E8750A"><small>손익개선(수당 미지급)</small><b>${ev ? '+' + man(-ev.amt) : '0'}</b><span>1일 통상임금 × 일수</span></div>
      <div class="kpi" style="--c:#C0392B"><small>대근비</small><b>${sub ? '−' + man(sub.amt) : '0'}</b><span>대체근무가 있었던 날</span></div></div>
    <div class="tblw"><table class="t" style="min-width:980px"><thead><tr><th>이름</th><th>연차 연도</th><th>발생</th><th>사용(누계)</th><th>잔여</th><th>${+ym.slice(5)}월 사용(일)</th><th>${+ym.slice(5)}월 대근비(원)</th><th></th></tr></thead><tbody>
    ${L.map(({ w, S }) => { const M = luMonth(w, ym), n = M.reduce((a, y) => a + (+y.n || 0), 0), sb = M.reduce((a, y) => a + (+y.sub || 0), 0), dated = M.some(y => y.d);
      return `<tr><td><b>${esc(w.name)}</b><span class="mini">${esc(w.role || '')}</span></td><td class="c mini">${S.st ? S.st.replace(/-/g, '.') + ' ~' : '-'}${S.m.y1 ? '<br>1년 미만(월 1일)' : ''}</td><td class="n">${nf(S.granted, 1)}일</td><td class="n">${nf(S.used, 1)}일</td><td class="n"><b style="color:${S.left < 0 ? '#C0392B' : 'inherit'}">${nf(S.left, 1)}일</b></td>
        <td class="c">${dated || ro ? `${nf(n, 1)}일` : `<input data-lun="${w.id}" inputmode="decimal" value="${n || ''}" placeholder="0" style="width:70px;text-align:right">`}</td>
        <td class="c">${dated || ro ? won(sb) : `<input data-lus="${w.id}" inputmode="decimal" value="${sb ? nf(sb) : ''}" placeholder="0" style="width:100px;text-align:right">`}</td>
        <td style="white-space:nowrap">${ro ? '' : `<button class="btn sm" data-lud="${w.id}">📅 날짜별</button>`}</td></tr>`; }).join('')}
    </tbody></table></div>
    ${ro ? '' : '<div class="mrow"><button class="btn pri" id="luSave">💾 이 달 연차 사용 저장 · 다시 계산</button></div>'}
    <p class="hint">휴가로 쉰 날은 연차수당을 주지 않아도 되므로 1일 통상임금(보수월액 ÷ 209 × 8, 없으면 단가표 기준) × 일수가 손익개선으로 잡힙니다. 그날 대체근무(대근)를 썼다면 대근비를 넣으세요 — 비용으로 빠집니다. 「📅 날짜별」로 사용일을 하나씩 적으면 그 칸은 날짜 기록 합계로 바뀝니다. 1년 이상 근무자가 퇴사하면 미사용 연차 = 발생 − 사용 기록으로 정산이 자동 계산됩니다(명부에 미사용 연차를 적으면 그 값 우선). 여러 사업장을 한 번에 넣으려면 「🗂 조직 설정 › 👥 인원 일괄 업로드」의 「연차사용」 시트를 쓰세요.</p>
  </div></div>`;
}
function bindUCLeave(host, s, ym) {
  const sv = host.querySelector('#luSave');
  if (sv) sv.onclick = () => {
    const L = wkOf(s.key).map(w => { const n = host.querySelector(`[data-lun="${w.id}"]`), b = host.querySelector(`[data-lus="${w.id}"]`); if (!n) return w;
      const nv = numV(n.value), bv = numV(b ? b.value : ''), rest = luOf(w).filter(x => !(x.ym === ym && !x.d));
      return Object.assign({}, w, { lu: nv || bv ? rest.concat([{ k: uid(), ym, n: nv, sub: bv }]) : rest }); });
    wkSave(s, L);
  };
  host.querySelectorAll('[data-lud]').forEach(b => b.onclick = () => luEdit(s, ym, b.dataset.lud));
}
function luEdit(s, ym, wid) {
  const w = wkOf(s.key).find(x => x.id === wid); if (!w) return;
  const H = luOf(w).slice().sort((a, b) => String(b.d || b.ym).localeCompare(String(a.d || a.ym)));
  openModal(`<h2>📅 연차 사용 — ${esc(w.name)}</h2><div class="sub">사용일 · 일수(반차 0.5) · 대근비(대체근무가 있었으면)</div>
    <div class="grid2"><div class="field"><label>사용일</label><input type="date" id="lD" value="${ym}-01"></div><div class="field"><label>일수</label><select id="lN"><option value="1">1일</option><option value="0.5">0.5일(반차)</option><option value="2">2일</option><option value="3">3일</option></select></div>
    <div class="field"><label>대근비(원, 없으면 0)</label>${numIn('lS', '')}</div><div class="field"><label>메모</label><input id="lM" placeholder="예: 여름휴가"></div></div>
    ${H.length ? `<div class="tblw" style="margin-top:6px;max-height:260px;overflow:auto"><table class="t"><thead><tr><th>사용일</th><th>일수</th><th>대근비</th><th>메모</th><th></th></tr></thead><tbody>${H.map(x => `<tr><td class="c">${x.d ? x.d.replace(/-/g, '.') : (x.ym || '').replace('-', '.') + '(월 합계)'}</td><td class="n">${nf(+x.n, 1)}</td><td class="n">${won(+x.sub || 0)}</td><td class="mini">${esc(x.memo || '')}</td><td><button class="btn sm" data-lk="${x.k}">🗑</button></td></tr>`).join('')}</tbody></table></div>` : ''}
    <div class="mrow"><button class="btn" data-x>닫기</button><button class="btn pri" id="lOk">추가 · 다시 계산</button></div>`, md => {
    bindNums(md); md.querySelector('[data-x]').onclick = closeModal;
    const put = lu => { closeModal(); wkSave(s, wkOf(s.key).map(x => x.id === wid ? Object.assign({}, x, { lu }) : x)); };
    md.querySelectorAll('[data-lk]').forEach(b => b.onclick = () => put(luOf(w).filter(x => x.k !== b.dataset.lk)));
    md.querySelector('#lOk').onclick = () => { const d = md.querySelector('#lD').value; if (!d) return toast('사용일을 넣으세요');
      put(luOf(w).filter(x => !(x.ym === d.slice(0, 7) && !x.d)).concat([{ k: uid(), d, ym: d.slice(0, 7), n: +md.querySelector('#lN').value, sub: numV(md.querySelector('#lS').value), memo: md.querySelector('#lM').value.trim() }])); };
  });
}
function wkEdit(s, w) {
  const x = w || { id: uid(), name: '', birth: '', hire: '', quit: '', pay: '', role: '' };
  openModal(`<h2>👤 근무자 ${w ? '고치기' : '추가'}</h2><div class="sub">생년월일 · 입사일만 있어도 나이별 4대보험과 연차가 계산됩니다.</div>
    <div class="grid2"><div class="field"><label>이름</label><input id="wN" value="${esc(x.name)}"></div><div class="field"><label>직책</label><input id="wR" value="${esc(x.role || '')}"></div>
    <div class="field"><label>생년월일</label><input type="date" id="wB" value="${x.birth || ''}"></div><div class="field"><label>입사일</label><input type="date" id="wH" value="${x.hire || ''}"></div>
    <div class="field"><label>퇴사일</label><input type="date" id="wQ" value="${x.quit || ''}"></div><div class="field"><label>보수월액(원, 선택)</label>${numIn('wP', x.pay)}<span class="mini">비우면 단가표 1인 평균</span></div>
    <div class="field"><label>고용보험(65세 이후 입사자)</label><select id="wE"><option value="">자동(65세 전 입사 = 계속 가입)</option><option value="1" ${x.emp65 === true ? 'selected' : ''}>계속 가입</option><option value="0" ${x.emp65 === false ? 'selected' : ''}>실업급여 제외</option></select></div>
    <div class="field"><label>퇴사 시 미사용 연차(일, 1년 이상자)</label><input id="wU" inputmode="decimal" value="${x.unused ?? ''}"></div></div>
    <div class="mrow"><button class="btn" data-x>닫기</button><button class="btn pri" id="wOk">저장</button></div>`, md => {
    bindNums(md); md.querySelector('[data-x]').onclick = closeModal;
    md.querySelector('#wOk').onclick = () => {
      const n = md.querySelector('#wN').value.trim(); if (!n) return toast('이름을 넣으세요'); const e = md.querySelector('#wE').value, u = md.querySelector('#wU').value.trim();
      const y = Object.assign({}, x, { name: n, role: md.querySelector('#wR').value.trim(), birth: md.querySelector('#wB').value, hire: md.querySelector('#wH').value, quit: md.querySelector('#wQ').value, pay: numV(md.querySelector('#wP').value) || '', emp65: e === '' ? null : e === '1', unused: u === '' ? '' : numV(u) });
      if (!y.hire) return toast('입사일을 넣으세요');
      const L = wkOf(s.key).filter(z => z.id !== y.id).concat([y]); closeModal(); wkSave(s, L);
    };
  });
}

/* ---------- 양식(엑셀) ---------- */
async function upTemplate() {
  const wb = new ExcelJS.Workbook(); wb.creator = 'Rat Rae Choi';
  const a = wb.addWorksheet('단가표'); a.columns = [{ width: 26 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 16 }];
  a.addRow(['월 단가표 (1인 월 금액, 원)', '', '', '', '']); a.addRow(['항목', '조장', '대원', '', '합계']); a.addRow(['인원', 1, 5, '', 6]);
  [['기본급', 2156880, 2156880], ['주휴수당', 0, 0], ['야간수당', 250000, 250000], ['직책수당', 100000, 0], ['연차수당', 140000, 135000], ['상여금', 0, 0], ['퇴직충당금', 220000, 210000], ['국민연금', 0, 0], ['건강보험', 0, 0], ['노인장기요양보험', 0, 0], ['고용보험', 0, 0], ['산재보험', 0, 0], ['임금채권부담금', 0, 0], ['석면피해구제분담금', 0, 0], ['피복비', 15000, 15000], ['교육훈련비', 5000, 5000], ['일반관리비', 0, 0], ['이윤', 0, 0], ['월 도급금액', 0, 0]].forEach(([n, x, y]) => a.addRow([n, x, y, '', null]));
  a.getRow(1).font = { bold: true, size: 13 }; a.getRow(2).font = { bold: true }; a.addRow([]); a.addRow(['※ 예시 숫자입니다. 항목 이름 · 직종 열 · 인원 줄만 지키면 다른 모양도 읽습니다. — Designed & Developed by Rat Rae Choi']);
  const b = wb.addWorksheet('근무자 명부'); b.columns = [{ width: 12 }, { width: 10 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }];
  b.addRow(['성명', '직책(경비·미화·주차·관리)', '생년월일', '입사일', '퇴사일', '보수월액', '고용보험(65세 이후 입사자 계속가입)', '미사용연차']); b.getRow(1).font = { bold: true };
  b.addRow(['홍길동', '경비 조장', '1962-04-12', '2021-03-02', '', '', '', '']); b.addRow(['김예시', '미화', '1960-11-03', '2026-02-16', '', '', '계속 가입', '']);
  const buf = await wb.xlsx.writeBuffer(); const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const l = document.createElement('a'); l.href = url; l.download = '단가표_근무자명부_양식.xlsx'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* =====================================================================
 * 📊 전체 사업장 손익개선 현황
 * ===================================================================== */
function ucAllRows(ym) {
  const F = UI.F || {}; const keys = [...new Set(Object.values(PF.up).map(u => u.site))].filter(k => SITE[k] && siteOk(SITE[k], { ou: F.ou }));
  return keys.map(k => siteCost(k, ym)).filter(Boolean).sort((a, b) => a.improve - b.improve);
}
function ucAllHtml() {
  const ym = UCV.allYm || (UCV.allYm = defaultYm()), rows = ucAllRows(ym), T = k => rows.reduce((a, R) => a + (+R[k] || 0), 0);
  const gain = evQ, cum = R => (cumTo(R.key, ym) || {}).improve || 0;
  return `<div class="savebar"><div class="st"><b>단가표를 넣은 사업장 ${rows.length}곳 · ${ymLabel(ym)}</b> <span class="mini">위쪽 회사 · 조직 범위(「🏢 사업장 단가표 · 원가」의 조직 선택)를 따릅니다</span></div><div class="row"><button class="btn sm" data-aym="-1">◀</button><input type="month" id="aYm" value="${ym}" style="width:150px"><button class="btn sm" data-aym="1">▶</button>${rows.length ? '<button class="btn sm pri" id="aSync">🔄 모든 사업장 손익에 반영</button><button class="btn sm" id="aXl">📗 엑셀</button>' : ''}</div></div>
  <div class="kpis">
    <div class="kpi spi"><small>계약 단가 합계(월)</small><b>${man(T('revC'))}</b><span>${rows.length}곳 · 인원 ${nf(T('heads'), 1)}명</span></div>
    <div class="kpi" style="--c:#0B1F8A"><small>계약 관리손익</small><b>${man(T('mgmtC'))}</b><span>${pct(T('revC') ? T('mgmtC') / T('revC') * 100 : null)}</span></div>
    <div class="kpi" style="--c:#1B7A34"><small>실제 관리손익</small><b>${man(T('mgmtA'))}</b><span>${pct(T('revA') ? T('mgmtA') / T('revA') * 100 : null)}</span></div>
    <div class="kpi" style="--c:#E8750A"><small>손익개선 합계</small><b>${T('improve') > 0 ? '+' : ''}${man(T('improve'))}</b><span>요율 ${man(T('rateE'))} · 나이 ${man(T('ageE'))} · 퇴사 · 연차 ${man(rows.reduce((a, R) => a + gain(R), 0))}</span></div>
    <div class="kpi" style="--c:#7A2E8E"><small>${ym.slice(0, 4)}년 누적 손익개선(1~${+ym.slice(5)}월)</small><b>${man(rows.reduce((a, R) => a + cum(R), 0))}</b><span>사업장별 단가표 대비 실제 원가 차이 합</span></div>
  </div>
  <div class="card" style="--c:#0B1F8A"><h2>📊 사업장별 계약 단가 vs 실제 적용원가 <span class="r">개선이 작은(손해) 사업장부터 · 행을 누르면 그 사업장</span></h2><div class="body"><div class="tblw"><table class="t" style="min-width:1100px"><thead><tr><th>사업장</th><th>회사</th><th>인원</th><th>계약 단가</th><th>직접비 차이</th><th>간접비 차이</th><th>계약 관리손익</th><th>실제 관리손익</th><th>이 달 개선</th><th>요율</th><th>나이</th><th>퇴사 · 연차</th><th>올해 누적 개선</th><th>사업장 손익</th></tr></thead><tbody>
  ${rows.map(R => `<tr class="clk" data-asite="${R.key}"><td><b>${esc(SITE[R.key].name)}</b></td><td class="c mini">${esc(R.co)}</td><td class="n">${nf(R.actHeads, 1)}</td><td class="n">${man(R.revC)}</td><td class="n">${dC(R.G.dir.c - R.G.dir.a)}</td><td class="n">${dC(R.G.ind.c - R.G.ind.a)}</td><td class="n">${man(R.mgmtC)} <span class="mini">${pct(R.mgmtRC)}</span></td><td class="n">${manC(R.mgmtA)} <span class="mini">${pct(R.mgmtRA)}</span></td><td class="n">${dC(R.improve)}</td><td class="n">${man(R.rateE)}</td><td class="n">${man(R.ageE)}</td><td class="n">${man(gain(R))}</td><td class="n">${dC(cum(R))}</td><td class="c">${syncTxt(R.key, ym)}</td></tr>`).join('') || '<tr><td colspan="14" class="empty">이 달에 적용되는 단가표가 없습니다 — 「🏢 사업장 단가표 · 원가」에서 단가표를 불러오세요</td></tr>'}
  ${rows.length ? `<tr class="tot"><td>합계</td><td></td><td class="n">${nf(T('actHeads'), 1)}</td><td class="n">${man(T('revC'))}</td><td class="n">${dC(rows.reduce((a, R) => a + R.G.dir.c - R.G.dir.a, 0))}</td><td class="n">${dC(rows.reduce((a, R) => a + R.G.ind.c - R.G.ind.a, 0))}</td><td class="n">${man(T('mgmtC'))}</td><td class="n">${man(T('mgmtA'))}</td><td class="n">${dC(T('improve'))}</td><td class="n">${man(T('rateE'))}</td><td class="n">${man(T('ageE'))}</td><td class="n">${man(rows.reduce((a, R) => a + gain(R), 0))}</td><td class="n">${dC(rows.reduce((a, R) => a + cum(R), 0))}</td><td></td></tr>` : ''}
  </tbody></table></div><p class="hint">「요율」은 계약(${CO_REF} 기준 또는 단가표에 적힌) 4대보험 요율과 회사 실제 요율의 차이, 「나이」는 만 60세 이상 국민연금 · 65세 이후 입사자 실업급여 제외 효과, 「퇴사 · 연차」는 1년 미만 퇴사 퇴직충당 환입 · 미발생 연차 환입 · 연차 소진입니다.</p></div></div>`;
}
function bindUCAll(host) {
  const ym = UCV.allYm;
  host.querySelectorAll('[data-aym]').forEach(b => b.onclick = () => { UCV.allYm = addYm(ym, +b.dataset.aym); RENDER.uc(); });
  $('#aYm').onchange = e => { if (e.target.value) { UCV.allYm = e.target.value; RENDER.uc(); } };
  host.querySelectorAll('[data-asite]').forEach(tr => tr.onclick = () => { UI.site = tr.dataset.asite; saveUI(); UCV.mode = 'site'; UCV.ym = ym; RENDER.uc(); });
  if ($('#aSync')) $('#aSync').onclick = () => { const rows = ucAllRows(ym); let ok = 0, man_ = 0; rows.forEach(R => { const r = ucSync(R.key, ym); if (r === 'ok') ok++; if (r === 'manual') man_++; }); toast(`${ymLabel(ym)} — ${ok}곳 사업장 손익에 반영${man_ ? ` · 직접 입력한 ${man_}곳은 그대로` : ''}`, 4200); renderHeroStats(); RENDER.uc(); };
  if ($('#aXl')) $('#aXl').onclick = () => ucAllXlsx(ym);
}
async function ucAllXlsx(ym) {
  const wb = new ExcelJS.Workbook(); wb.creator = 'Rat Rae Choi'; const ws = wb.addWorksheet('단가 대비 원가');
  ws.addRow([`${ymLabel(ym)} 사업장별 계약 단가 vs 실제 적용원가 — S-Tec Profit Management System`]); ws.getRow(1).font = { bold: true, size: 13 };
  ws.addRow(['사업장', '회사', '인원', '계약 단가', '계약 직접비', '실제 직접비', '계약 간접비', '실제 간접비', '계약 관리손익', '실제 관리손익', '손익개선', '요율 효과', '나이 효과', ym.slice(0, 4) + '년 누적 손익개선']); ws.getRow(2).font = { bold: true };
  ucAllRows(ym).forEach(R => ws.addRow([SITE[R.key].name, R.co, R.actHeads, R.revC, R.G.dir.c, R.G.dir.a, R.G.ind.c, R.G.ind.a, R.mgmtC, R.mgmtA, R.improve, R.rateE, R.ageE, (cumTo(R.key, ym) || {}).improve || 0].map(v => typeof v === 'number' ? Math.round(v * 10) / 10 : v)));
  ws.columns.forEach((c, i) => { c.width = i ? 14 : 24; if (i > 2) c.numFmt = '#,##0'; });
  const d = wb.addWorksheet('항목별'); d.addRow(['사업장', '구분', '항목', '계약 단가', '실제 적용원가', '차이(개선 +)', '근거']); d.getRow(1).font = { bold: true };
  ucAllRows(ym).forEach(R => { R.lines.forEach(l => d.addRow([SITE[R.key].name, UP_G[l.g][0], l.n, Math.round(l.c), l.g === 'mgmt' ? null : Math.round(l.a), l.g === 'mgmt' ? null : Math.round(l.d), l.note || ''])); R.ev.forEach(e => d.addRow([SITE[R.key].name, UP_G[e.g][0], '↳ ' + e.n, null, Math.round(e.amt), Math.round(-e.amt), e.note || ''])); });
  d.columns.forEach((c, i) => { c.width = [22, 18, 26, 14, 14, 14, 50][i]; if (i >= 3 && i <= 5) c.numFmt = '#,##0'; });
  const buf = await wb.xlsx.writeBuffer(); const url = URL.createObjectURL(new Blob([buf])); const l = document.createElement('a'); l.href = url; l.download = `단가대비원가_${ym}.xlsx`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* =====================================================================
 * 🏦 회사별 4대보험 요율
 * ===================================================================== */
function ucRateHtml() {
  const y = +(UCV.rateY || kstNow().getFullYear()), ref = insRates(CO_REF, y), cos = Object.keys(CO_BASE), adm = !window.STPF_AUTH || !STPF_AUTH.profile || isAdminUser();
  return `<div class="card" style="--c:#7A2E8E"><h2>🏦 회사별 4대보험 · 법정부담 요율 <span class="r">계약(견적) 기준 = ${CO_REF} — 견적 프로그램과 같은 요율표 · 사업주 부담 %</span></h2><div class="body">
    <div class="row" style="gap:6px;margin-bottom:8px"><span class="mini">기준 연도</span>${Object.keys(INS_YEAR).map(k => `<button class="chip" data-ry="${k}" aria-pressed="${+k === y}">${k}년</button>`).join('')}</div>
    <div class="tblw"><table class="t" style="min-width:1100px"><thead><tr><th>회사</th><th>고용보험 규모(상시근로자)</th><th>산재 업종요율 %</th><th>장애인 의무고용<br>달성(부담금 0)</th>${INS_KEYS.map(k => `<th>${INS_N[k]}</th>`).join('')}<th>계약 대비</th></tr></thead><tbody>
    ${cos.map(c => { const S = coSet(c), r = insRates(c, y); const diff = INS_KEYS.filter(k => k !== 'ltc').reduce((a, k) => a + (ref[k] - r[k]), 0);
      return `<tr><td><b>${esc(c)}</b>${S.note ? `<span class="mini">${esc(S.note)}</span>` : ''}</td>
        <td><select data-ce="${c}" ${adm ? '' : 'disabled'}>${Object.entries(EMP_SIZE).map(([k, [n, v]]) => `<option value="${k}" ${S.empSize === k ? 'selected' : ''}>${n} (+${v}%)</option>`).join('')}</select></td>
        <td><input data-ci="${c}" inputmode="decimal" value="${S.indBase}" style="width:70px;text-align:right" ${adm ? '' : 'disabled'}></td>
        <td class="c"><input type="checkbox" data-cd="${c}" ${S.disOk ? 'checked' : ''} ${adm ? '' : 'disabled'}></td>
        ${INS_KEYS.map(k => `<td class="n">${['ind', 'wc', 'asb'].includes(k) && coStd(c, y) && Object.keys(coStd(c, y).job).length ? '<b style="color:#1B7A34">직종별</b><span class="mini">아래 기준원가</span>' : nf(r[k], 3) + '%'}${k === 'ltc' ? '<span class="mini">건보 대비</span>' : ''}</td>`).join('')}
        <td class="n">${c === CO_REF ? '-' : `<b style="color:${diff > 0 ? '#1B7A34' : diff < 0 ? '#C0392B' : 'inherit'}">${diff > 0 ? '−' : diff < 0 ? '+' : ''}${nf(Math.abs(diff), 3)}%p</b>`}</td></tr>`; }).join('')}
    </tbody></table></div>
    ${adm ? '<div class="mrow"><button class="btn pri" id="coSave">💾 요율 저장 · 모든 사업장 다시 계산</button></div>' : '<p class="hint">요율은 제작자 · 관리자만 고칠 수 있습니다.</p>'}
    <p class="hint">고용보험 = 실업급여 ${nf(ref.ui, 2)}% + 고용안정 · 직업능력개발(규모별 0.25 · 0.45 · 0.65 · 0.85%). 산재 = 사업종류별 요율 + 출퇴근재해 ${nf(insYear(y).indCom, 2)}%. 계열사 규모는 기본값(150인 이상 1,000인 미만)이니 각 회사 상시근로자 수 · 우선지원대상기업 여부와 산재 개별실적요율을 확인해 고치세요. 「계약 대비」는 ${CO_REF} 요율보다 낮은(−) 만큼이 손익개선입니다. 연도별 법정 요율은 견적 프로그램(S-Tec-Quotation-System)의 표와 같으며, 2027년 고용 · 산재 · 임금채권 · 석면은 고시 전 잠정값입니다.</p>
  </div></div>` + ucStdHtml(y, adm);
}
/* 🧾 회사 기준원가 — 직종별 산재 · 임금채권 · 석면 + 1인 월 원가반영(피복비 · 교육훈련비 · 위험부담금) */
function ucStdHtml(y, adm) {
  const cos = Object.keys(CO_BASE).filter(c => coStd(c, y)); if (!cos.length) return '';
  const inp = (k, v, w) => `<input data-sd="${k}" inputmode="decimal" value="${v == null ? '' : v}" style="width:${w || 70}px;text-align:right" ${adm ? '' : 'disabled'}>`;
  return cos.map(c => { const S = coStd(c, y), R0 = insRates(c, y);
    const tot = j => { const J = S.job[j] || {}; return R0.hea + R0.hea * R0.ltc / 100 + R0.pen + R0.emp + (+J.ind || 0) + (+J.wc || 0) + (+J.asb || 0); };
    return `<div class="card" style="--c:#1B7A34"><h2>🧾 ${esc(c)} 기준원가 — ${y}년 <span class="r">${esc(S.src)}${S.fb ? ` · ${S.y}년 값을 그대로 씀` : ''}</span></h2><div class="body">
    <p class="mini" style="margin:0 0 6px">건강 ${nf(R0.hea, 3)}% · 장기요양 건보의 ${nf(R0.ltc, 2)}%(${nf(R0.hea * R0.ltc / 100, 4)}%) · 국민연금 ${nf(R0.pen, 2)}% · 고용 ${nf(R0.emp, 2)}%(실업급여 ${nf(R0.ui, 2)} + 안정 · 직능 ${nf(R0.stab, 2)}) — 위 표 요율 그대로</p>
    <div class="tblw"><table class="t" style="min-width:760px"><thead><tr><th>직종</th><th>산재(일반 + 출퇴근) %</th><th>임금채권 %</th><th>석면 %</th><th>회사 부담 합계</th></tr></thead><tbody>
    ${Object.entries(STD_JOB).map(([j, n]) => { const J = S.job[j] || {}; return `<tr><td><b>${n}</b></td><td class="c">${inp(`${c}|${y}|job|${j}|ind`, J.ind)}</td><td class="c">${inp(`${c}|${y}|job|${j}|wc`, J.wc)}</td><td class="c">${inp(`${c}|${y}|job|${j}|asb`, J.asb)}</td><td class="n"><b>${nf(tot(j), 2)}%</b></td></tr>`; }).join('')}
    </tbody></table></div>
    <div class="tblw" style="margin-top:8px"><table class="t" style="min-width:560px"><thead><tr><th>1인 월 원가반영</th>${Object.values(STD_HEAD).map(([n]) => `<th>${n}</th>`).join('')}<th>합계</th></tr></thead><tbody><tr><td>원</td>
    ${Object.keys(STD_HEAD).map(k => `<td class="c">${inp(`${c}|${y}|head|${k}`, S.head[k], 90)}</td>`).join('')}<td class="n"><b>${won(Object.values(S.head).reduce((a, v) => a + (+v || 0), 0))}</b></td></tr></tbody></table></div>
    <label class="mini" style="display:block;margin-top:6px"><input type="checkbox" data-sd="${c}|${y}|add" ${S.add ? 'checked' : ''} ${adm ? '' : 'disabled'}> 단가표에 없는 항목도 원가에 넣기(받지 않는데 쓰는 돈 → 손익 −)</label>
    <p class="hint">근무자 명부의 「직책」으로 직종을 나눕니다(경비 · 보안 / 미화 · 청소 / 주차 / 관리 · 시설 · 기전). 직책이 없으면 사업장 업종(🗂 사업장 설정)을 씁니다. 단가표의 피복 · 교육 · 위험부담금 항목은 실제 원가 = 1인 금액 × 실투입 인원으로 바꿔 계산하고, 차이는 보고서의 「회사 기준원가 적용」 원인으로 나옵니다. 산재 · 고용보험 요율이 고시되면 이 표만 고치면 됩니다.</p>
    ${adm ? `<div class="mrow"><button class="btn pri" data-sds="${c}|${y}">💾 기준원가 저장 · 다시 계산</button></div>` : ''}
  </div></div>`; }).join('');
}
function bindUCRate(host, re) {
  re = re || RENDER.uc;
  host.querySelectorAll('[data-ry]').forEach(b => b.onclick = () => { UCV.rateY = +b.dataset.ry; re(); });
  host.querySelectorAll('[data-sds]').forEach(btn => btn.onclick = () => {
    const [c, y] = btn.dataset.sds.split('|'), old = PF.co['co_' + c] || {}, std = Object.assign({}, old.std || {}), o = { job: {}, head: {} };
    host.querySelectorAll(`[data-sd^="${c}|${y}|"]`).forEach(el => { const p = el.dataset.sd.split('|');
      if (p[2] === 'add') o.add = el.checked;
      else { const v = el.value.trim() === '' ? null : numV(el.value); if (p[2] === 'job') { (o.job[p[3]] = o.job[p[3]] || {})[p[4]] = v; } else o.head[p[3]] = v; } });
    Object.values(o.job).forEach(J => Object.keys(J).forEach(k => J[k] == null && delete J[k])); Object.keys(o.head).forEach(k => o.head[k] == null && delete o.head[k]);
    std[y] = o; putRec('co', Object.assign({}, old, { id: 'co_' + c, name: c, empSize: old.empSize || CO_BASE[c].empSize, indBase: old.indBase != null ? old.indBase : CO_BASE[c].indBase, std }));
    CALC.clear(); ucSyncAll(); toast(`${c} ${y}년 기준원가를 저장했습니다 — 단가표가 있는 사업장 손익을 다시 계산했습니다`, 3800); renderHeroStats(); re();
  });
  if ($('#coSave')) $('#coSave').onclick = () => {
    Object.keys(CO_BASE).forEach(c => { const old = PF.co['co_' + c] || {}; const r = Object.assign({}, old, { id: 'co_' + c, name: c, empSize: $(`[data-ce="${c}"]`).value, indBase: numV($(`[data-ci="${c}"]`).value), disOk: $(`[data-cd="${c}"]`).checked });
      const B = CO_BASE[c]; if (old.id || r.empSize !== B.empSize || r.indBase !== B.indBase || !!r.disOk !== !!B.disOk) putRec('co', r); });
    CALC.clear(); ucSyncAll(); toast('요율을 저장했습니다 — 단가표가 있는 사업장 손익을 다시 계산했습니다', 3600); renderHeroStats(); re();
  };
}
