/* =====================================================================
 * 🧭 개선 방안 — 7대 손익 레버 1~3차 목표 · 실행 우선순위 · 방안 라이브러리 40가지
 * 💼 영업 수익화 — 부가수익 · 교차 판매 빈칸 · 영업 기회 파이프라인 · 레퍼런스
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const planOf = no => PF.plan['plan_' + no] || { st: 'todo' };
const planPill = st => { const v = PLAN_ST[st] || PLAN_ST.todo; return `<span class="pill" style="--c:${v[1]}">${v[0]}</span>`; };
const tasksOfPlan = no => Object.values(PF.task).filter(t => t.plan === no && t.st !== 'drop');
/* 목표(레버 1~3차 · 부가수익 상품) — PF.goal.goal_main.main 하나로 공유 서버에 함께 올라감 */
function saveGoal(patch) { putRec('goal', Object.assign({}, PF.goal.goal_main || {}, { id: 'goal_main', sample: false, main: Object.assign({}, GOAL(), patch) })); }

/* 전략 KPI 목표 — 인건비율 · 영업이익률 단계별 + 연간 영업 건수 · 신규 영업 월 목표 (값은 공유 서버 goal_main) */
const CNT_TYPES = { ms: ['addon'], link: ['cross'], joint: ['fm', 'public'] };
function kpiGoalCard(gl, ph, phN) {
  const T = groupPL(curRange(), UI.F || {}).T, kp = gl.kpi || {}, cg = gl.cnt || {}, y = String(new Date().getFullYear());
  const cur = { laborR: T.laborR, opR: T.opR };
  const wonN = k => Object.values(PF.opp).filter(o => o.st === 'won' && CNT_TYPES[k].includes(o.type) && String(o.won || o.at || '').slice(0, 4) >= y).length;
  const kin = (id, v) => `<input type="text" inputmode="decimal" id="${id}" value="${v == null || v === '' ? '' : v}" placeholder="%" style="text-align:right;width:80px">`;
  return `<div class="card" style="--c:#B45309"><h2>📈 전략 KPI 목표 <span class="r">지사 전략자료의 단계별 인건비율 · 이익률 · 영업 건수 목표 — 실적은 위쪽 기간 · 범위 기준</span></h2><div class="body">
    <div class="tblw"><table class="t" style="min-width:760px"><thead><tr><th>지표</th>${PHASES.map(([, n]) => `<th>${n} 목표</th>`).join('')}<th>현재 실적</th><th>${phN} 대비</th></tr></thead><tbody>
    ${KPI_GOAL.map(([k, n, d, low]) => { const t = (kp[k] || {})[ph], c = cur[k], ok = t == null || c == null ? null : (low ? c <= t : c >= t);
      return `<tr><td><b>${esc(n)}</b><span class="mini">${esc(d)}</span></td>${PHASES.map(([pk]) => `<td>${kin(`kg_${k}_${pk}`, (kp[k] || {})[pk])}</td>`).join('')}<td class="n"><b>${c == null ? '-' : pct(c)}</b></td><td class="c">${ok == null ? '<span class="mini">목표 없음</span>' : ok ? '<span class="pill" style="--c:#1B7A34">달성</span>' : `<span class="pill" style="--c:#B3261E">${(Math.abs(c - t)).toFixed(2)}%p ${low ? '초과' : '부족'}</span>`}</td></tr>`; }).join('')}
    </tbody></table></div>
    <div class="tblw" style="margin-top:10px"><table class="t" style="min-width:760px"><thead><tr><th>영업 목표</th><th>목표</th><th>올해 수주(영업 기회 「수주」)</th><th>달성률</th></tr></thead><tbody>
    <tr><td><b>신규 영업(월 계약고)</b><span class="mini">신규 · 추가 수주로 늘릴 월 계약고</span></td><td>${numIn('cg_sales', gl.salesMonth)}</td><td class="n">${man(Object.values(PF.opp).filter(o => o.st === 'won' && String(o.won || o.at || '').slice(0, 4) >= y).reduce((a, o) => a + (+o.amt || 0), 0))}</td><td class="c">-</td></tr>
    ${CNT_GOAL.map(([k, n, u]) => { const t = +cg[k] || 0, w = wonN(k); return `<tr><td><b>${esc(n)}</b><span class="mini">연간 ${u} · 영업 기회 유형 ${CNT_TYPES[k].map(x => OPP_T[x][0]).join(' · ')}</span></td><td>${numIn('cg_' + k, cg[k])}</td><td class="c"><b>${nf(w)}${u}</b></td><td class="c">${t ? pct(w / t * 100) : '-'}</td></tr>`; }).join('')}
    </tbody></table></div>
    <div class="mrow"><button class="btn pri" id="kgSave">💾 전략 KPI 목표 저장</button></div>
    <p class="hint">인건비율은 낮을수록, 이익률은 높을수록 달성입니다. 목표 값은 프로그램에 넣어 두지 않고 지사장이 입력해 공유 서버에 저장합니다.</p>
  </div></div>`;
}

RENDER.plan = function renderPlan() {
  const host = $('#p-plan'), gl = GOAL(), act = leverActual(), V4 = V.plan || (V.plan = { area: '', when: '', st: '', q: '' });
  const ph = gl.phase || 'p1', phN = (PHASES.find(p => p[0] === ph) || PHASES[0])[1];
  const tgt = k => +((gl.lever[k] || {})[ph]) || 0, sumT = LEVERS.reduce((a, l) => a + tgt(l.k), 0), sumR = LEVERS.reduce((a, l) => a + act[l.k].real, 0);
  const cnt = { todo: 0, doing: 0, done: 0, na: 0 }; PLAN_LIB.forEach(p => cnt[planOf(p.no).st || 'todo']++);
  const list = PLAN_LIB.filter(p => (!V4.area || p.area === V4.area) && (!V4.when || p.when === V4.when) && (!V4.st || (planOf(p.no).st || 'todo') === V4.st) && (!V4.q || (p.no + p.n + p.d).includes(V4.q)));
  host.innerHTML = `<div class="kpis">
    <div class="kpi spi"><small>손익개선 ${phN} 목표(월)</small><b>${sumT ? man(sumT) : '목표 입력'}</b><span>7대 레버 합계 · 현재 단계 ${phN}</span></div>
    <div class="kpi" style="--c:#1B7A34"><small>레버 실현액(월)</small><b>${man(sumR)}</b><span>달성률 ${pct(sumT ? sumR / sumT * 100 : null)} · 완료 · 검증 과제 기준</span></div>
    <div class="kpi" style="--c:#0B1F8A"><small>방안 진행(40가지)</small><b>${nf(cnt.done)} · ${nf(cnt.doing)}</b><span>완료 · 진행 / 미착수 ${nf(cnt.todo)} · 해당 없음 ${nf(cnt.na)}</span></div>
    <div class="kpi" style="--c:#E8750A"><small>방안 연결 과제</small><b>${nf(Object.values(PF.task).filter(t => t.plan && t.st !== 'drop').length)}건</b><span>「🎯 과제로」로 만든 개선과제</span></div>
  </div>
  <div class="card" style="--c:#0B1F8A"><h2>🎛 7대 손익 레버 — 단계별 목표 · 실현 <span class="r">목표는 월 금액(원) · 실현은 「🎯 손익개선」 과제(완료 · 효과 검증 + 진행 중 실제 개선액)</span></h2><div class="body">
    <div class="row" style="margin-bottom:8px;gap:6px"><span class="mini">현재 단계</span>${PHASES.map(([k, n]) => `<button class="chip${ph === k ? ' on' : ''}" data-ph="${k}">${n}</button>`).join('')}</div>
    <div class="tblw"><table class="t" style="min-width:980px"><thead><tr><th>레버</th><th>실행 내용</th>${PHASES.map(([, n]) => `<th>${n} 목표</th>`).join('')}<th>과제</th><th>과제 목표</th><th>실현(월)</th><th style="min-width:150px">${phN} 진척</th></tr></thead><tbody>
    ${LEVERS.concat([LEVER_OTHER]).map(l => { const a = act[l.k], t = l.k === 'etc' ? 0 : tgt(l.k), r = t ? Math.min(100, a.real / t * 100) : 0;
      return `<tr><td style="min-width:130px;white-space:nowrap"><b>${l.ic} ${esc(l.n)}</b></td><td class="mini" style="min-width:220px">${esc(l.d)}</td>${PHASES.map(([pk]) => `<td>${l.k === 'etc' ? '-' : numIn(`lv_${l.k}_${pk}`, (gl.lever[l.k] || {})[pk])}</td>`).join('')}
        <td class="c">${nf(a.n)}</td><td class="n">${man(a.target)}</td><td class="n"><b>${man(a.real)}</b></td><td>${l.k === 'etc' ? '<span class="mini">목표 없음</span>' : `<div class="lvbar" style="--c:${l.c}"><i style="width:${r}%"></i></div><span class="mini">${t ? pct(a.real / t * 100) : '목표 없음'}</span>`}</td></tr>`; }).join('')}
    <tr class="tot"><td>합계</td><td></td>${PHASES.map(([pk]) => `<td class="n">${man(LEVERS.reduce((a, l) => a + (+((gl.lever[l.k] || {})[pk]) || 0), 0))}</td>`).join('')}<td class="c">${nf(Object.values(act).reduce((a, x) => a + x.n, 0))}</td><td class="n">${man(Object.values(act).reduce((a, x) => a + x.target, 0))}</td><td class="n">${man(Object.values(act).reduce((a, x) => a + x.real, 0))}</td><td></td></tr>
    </tbody></table></div>
    <div class="mrow"><button class="btn pri" id="lvSave">💾 레버 목표 저장</button></div>
    <p class="hint">과제 분류 → 레버: 계약단가 인상 → ①, 연장 · 대체근무 · 근무조 · 채용·이직 → ②, 계약구조 · 적정인원 → ③, 구매·소모품 → ④, 점검 동선 · 교통비 → ⑤, 퇴직충당금 환입 → ⑥, 정기보수 · 추가근무 청구 → ⑦(이익분만 넣기). 그 밖의 분류는 「부가 · 기타」로 모읍니다. 목표 금액은 지사 전략자료의 1~3차 목표를 넣으세요(공개 프로그램에는 기본값을 넣지 않음).</p>
  </div></div>
  ${kpiGoalCard(gl, ph, phN)}
  <div class="card" style="--c:#2F6FD0"><h2>🗓 실행 우선순위 <span class="r">비용이 들지 않고 지사가 바로 할 수 있는 것부터 · 본사 결정 과제는 상반기 안에 건의</span></h2><div class="body">
    <div class="whencol">${Object.entries(WHEN).map(([w, v]) => { const items = PLAN_CORE.filter(c => c.when === w).map(c => ({ no: c.no, n: c.n, core: true })).concat(PLAN_LIB.filter(p => p.when === w)); const done = items.filter(i => !i.core && ['done', 'na'].includes(planOf(i.no).st)).length, real = items.filter(i => !i.core).length;
      return `<div><h4>${esc(v[0])} <span class="mini">${esc(v[2])} · ${esc(v[3])}</span></h4><div class="lvbar" style="--c:#2F6FD0;margin-bottom:6px"><i style="width:${real ? done / real * 100 : 0}%"></i></div><ul style="padding-left:16px;margin:0">${items.map(i => `<li>${i.core ? '<b>★</b> ' : `${planPill(planOf(i.no).st)} `}<b>${esc(i.no)}</b> ${esc(i.n)}</li>`).join('')}</ul></div>`; }).join('')}</div>
  </div></div>
  <div class="card" style="--c:#1B7A34"><h2>📚 손익개선 방안 라이브러리 <span class="r">${nf(list.length)} / ${PLAN_LIB.length}가지 · 기대효과는 지사 월 계약고 약 6.8억원 기준 추정치(사업장별 손익 집계 후 바꿈)</span></h2><div class="body">
    <div class="filters" style="margin-bottom:8px"><div class="chips"><button class="chip${!V4.area ? ' on' : ''}" data-ar="">전체</button>${Object.entries(PLAN_AREA).map(([k, v]) => `<button class="chip${V4.area === k ? ' on' : ''}" data-ar="${k}">${v[2]} ${esc(v[0])}</button>`).join('')}</div>
      <label>시기<select id="plW"><option value="">전체</option>${Object.entries(WHEN).map(([k, v]) => `<option value="${k}" ${V4.when === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>
      <label>상태<select id="plS"><option value="">전체</option>${Object.entries(PLAN_ST).map(([k, v]) => `<option value="${k}" ${V4.st === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>
      <label>찾기<input id="plQ" value="${esc(V4.q)}" placeholder="방안 · 내용 · 번호"></label></div>
    <div class="tblw"><table class="t plrow" style="min-width:1100px"><thead><tr><th>번호</th><th style="min-width:300px">방안 · 내용</th><th>기대효과(월)</th><th>난이도</th><th>시기</th><th>상태 · 담당 · 기한</th><th>연결 과제</th><th></th></tr></thead><tbody>
    ${list.map(p => { const o = planOf(p.no), tk = tasksOfPlan(p.no), tr = tk.reduce((a, t) => a + (['done', 'verified'].includes(t.st) ? +t.actual || 0 : 0), 0);
      return `<tr><td class="c"><b>${esc(p.no)}</b><span class="mini">${PLAN_AREA[p.area][2]}</span></td><td><b>${esc(p.n)}</b><span class="mini">${esc(p.d)}</span>${o.note ? `<span class="mini" style="color:var(--nv)">📝 ${esc(o.note)}</span>` : ''}</td>
        <td class="n">${p.eff ? man(p.eff) : '<span class="mini">' + esc(p.effT || '사업장별 산정') + '</span>'}${p.eff && p.effT ? `<span class="mini">${esc(p.effT)}</span>` : ''}</td><td class="c">${esc(p.lv)}</td><td class="c mini">${esc(WHEN[p.when][0])}</td>
        <td>${planPill(o.st)}<span class="mini">${esc(o.owner || '')}${o.due ? ' · ' + fmtDs(o.due) : ''}</span></td><td class="c">${tk.length ? `${nf(tk.length)}건<span class="mini">실현 ${man(tr)}</span>` : '-'}</td>
        <td style="white-space:nowrap"><button class="btn sm" data-pe="${p.no}">✏ 상태</button> <button class="btn sm pri" data-pt="${p.no}">🎯 과제로</button></td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">조건에 맞는 방안이 없습니다</td></tr>'}
    </tbody></table></div>
    <p class="hint">「🎯 과제로」는 방안 이름 · 분류 · 기대효과를 채운 개선과제 창을 엽니다. 사업장을 고르고 원인 · 담당 · 기한을 넣어 저장하면 「🎯 손익개선」과 위 레버 실적에 함께 잡힙니다. 근로자의 법적 권리(연장 · 휴일 가산 · 연차 등)는 그대로 두고 운영 방식으로 줄이는 방안만 담았습니다.</p>
  </div></div>
  <div class="card" style="--c:#7A2E8E"><h2>🩺 등급별 처방 <span class="r">사업장 이익률(간접비 배부 후) 기준 — 「⚠ 적자·손실」 카드에도 같은 처방이 나옵니다</span></h2><div class="body"><div class="cards2">
    ${['A', 'B', 'C', 'D', 'loss'].map(k => `<div class="ritem" style="--c:${CLASS[k].c}"><div class="rh"><b>${CLASS[k].n}</b><span class="mini">${gradeRange(k)}</span></div><ul class="hl" style="margin-top:4px">${GRADE_RX[k].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
  </div></div></div>`;
  bindNums(host);
  host.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { saveGoal({ phase: b.dataset.ph }); RENDER.plan(); });
  $('#lvSave').onclick = () => { const lever = {}; LEVERS.forEach(l => { lever[l.k] = {}; PHASES.forEach(([pk]) => lever[l.k][pk] = numV($(`#lv_${l.k}_${pk}`).value)); }); saveGoal({ lever }); toast('레버 목표를 저장했습니다'); RENDER.plan(); };
  $('#kgSave').onclick = () => { const kpi = {}, cnt = {}; KPI_GOAL.forEach(([k]) => { kpi[k] = {}; PHASES.forEach(([pk]) => { const v = $(`#kg_${k}_${pk}`).value.trim(); kpi[k][pk] = v === '' ? null : numV(v); }); }); CNT_GOAL.forEach(([k]) => cnt[k] = numV($('#cg_' + k).value)); const sales = numV($('#cg_sales').value); saveGoal({ kpi, cnt, salesMonth: sales }); toast('전략 KPI 목표를 저장했습니다'); RENDER.plan(); };
  host.querySelectorAll('[data-ar]').forEach(b => b.onclick = () => { V4.area = b.dataset.ar; RENDER.plan(); });
  $('#plW').onchange = e => { V4.when = e.target.value; RENDER.plan(); }; $('#plS').onchange = e => { V4.st = e.target.value; RENDER.plan(); };
  $('#plQ').oninput = e => { V4.q = e.target.value.trim(); clearTimeout(V4.t); V4.t = setTimeout(() => { RENDER.plan(); const i = $('#plQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 350); };
  host.querySelectorAll('[data-pe]').forEach(b => b.onclick = () => openPlanForm(b.dataset.pe));
  host.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { const p = PLAN_BY[b.dataset.pt]; openTaskForm(null, { plan: p.no, cat: p.cat, title: `[${p.no}] ${p.n}`, cause: p.d, target: p.eff || '', site: UI.site && SITE[UI.site] ? UI.site : '' }); });
};
function openPlanForm(no) {
  const p = PLAN_BY[no], o = Object.assign({ st: 'todo' }, planOf(no));
  openModal(`<h2>${esc(p.no)} ${esc(p.n)}</h2><div class="sub">${esc(p.d)}</div>
    <div class="grid2"><div class="field"><label>상태</label><select id="pS">${Object.entries(PLAN_ST).map(([k, v]) => `<option value="${k}" ${o.st === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div><div class="field"><label>주관 · 담당</label><input id="pO" value="${esc(o.owner || WHEN[p.when][2])}"></div></div>
    <div class="grid2"><div class="field"><label>기한</label><input type="date" id="pD" value="${esc(o.due || '')}"></div><div class="field"><label>적용 사업장 수(선택)</label>${numIn('pN', o.sites)}</div></div>
    <div class="field"><label>메모 · 진행 내용 · 본사 건의 결과</label><textarea id="pM" rows="3">${esc(o.note || '')}</textarea></div>
    <p class="hint">기대효과 ${p.eff ? won(p.eff) + '/월(추정)' : esc(p.effT || '사업장별 산정')} · 난이도 ${esc(p.lv)} · 시기 ${esc(WHEN[p.when][0])} · 과제 분류 ${esc(TASK_CAT[p.cat][0])}</p>
    <div class="mrow"><button class="btn" id="mClose">취소</button><button class="btn pri" id="pOk">저장</button></div>`, md => {
    bindNums(md); md.querySelector('#mClose').onclick = closeModal;
    md.querySelector('#pOk').onclick = () => { putRec('plan', Object.assign({}, PF.plan['plan_' + no] || {}, { id: 'plan_' + no, no, st: md.querySelector('#pS').value, owner: md.querySelector('#pO').value.trim(), due: md.querySelector('#pD').value, sites: numV(md.querySelector('#pN').value), note: md.querySelector('#pM').value.trim() })); closeModal(); toast('방안 상태를 저장했습니다'); RENDER.plan(); };
  });
}

/* ---------------- 💼 영업 수익화 ---------------- */
RENDER.sales = function renderSales() {
  const host = $('#p-sales'), F = UI.F || {}, r = curRange(), gl = GOAL(), ad = addonSum(r, F), mon = Math.max(1, ad.months);
  const opps = Object.values(PF.opp).filter(o => !o.site || !SITE[o.site] || siteOk(SITE[o.site], F)).sort((a, b) => (Object.keys(OPP_ST).indexOf(a.st) - Object.keys(OPP_ST).indexOf(b.st)) || (b.amt || 0) - (a.amt || 0));
  const pipe = opps.filter(o => !['won', 'lost'].includes(o.st)), won_ = opps.filter(o => o.st === 'won');
  const sales = Object.values(PF.sale).filter(x => monthsIn(r).includes(x.ym) && (!x.site || !SITE[x.site] || siteOk(SITE[x.site], F))).sort((a, b) => (b.ym || '').localeCompare(a.ym || ''));
  const keys = [...activeSiteKeys()].filter(k => siteOk(SITE[k], F)).map(k => SITE[k]).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  const gapN = keys.reduce((a, s) => a + JOB_ALL.filter(j => !s.jobs.includes(j)).length, 0);
  const ref = { from: addYm(defaultYm(), -2) + '-01', to: periodRange('m', defaultYm() + '-01').to }, aSites = keys.map(s => plRange(s.key, ref)).filter(P => P.cls === 'A');
  const sites = keys;
  host.innerHTML = filterBar(r) + `<div class="kpis">
    <div class="kpi spi"><small>부가수익 (${esc(r.label)})</small><b>${man(ad.tot)}</b><span>월 평균 ${man(ad.tot / mon)}${gl.addonTotal ? ` · 월 목표 ${man(gl.addonTotal)} 대비 ${pct(ad.tot / mon / gl.addonTotal * 100)}` : ' · 월 목표를 넣으세요'}</span></div>
    <div class="kpi" style="--c:#2F6FD0"><small>영업 기회(진행)</small><b>${nf(pipe.length)}건</b><span>예상 월매출 ${man(pipe.reduce((a, o) => a + (+o.amt || 0), 0))}</span></div>
    <div class="kpi" style="--c:#1B7A34"><small>수주</small><b>${nf(won_.length)}건</b><span>월매출 ${man(won_.reduce((a, o) => a + (+o.amt || 0), 0))} · 소개 성과 ${nf(won_.filter(o => o.ref).length)}건</span></div>
    <div class="kpi" style="--c:#E8750A"><small>교차 판매 빈칸</small><b>${nf(gapN)}칸</b><span>관리 사업장 ${nf(keys.length)}곳 × 직종 ${JOB_ALL.length}개 중 미계약</span></div>
  </div>
  <div class="two">
  <div>
    <div class="card" style="--c:#0B1F8A"><h2>💼 부가수익 상품 — 목표 · 실적 <span class="r">${esc(r.label)} · 월 평균 기준</span></h2><div class="body">
      <div class="tblw"><table class="t" style="min-width:640px"><thead><tr><th>상품</th><th>내용</th><th>월 목표</th><th>실적(월 평균)</th><th style="min-width:120px">달성</th></tr></thead><tbody>
      ${ADDON.map(a => { const tg = +gl.addon[a.k] || 0, v = (ad.by[a.k] || 0) / mon; return `<tr><td><b>${a.ic} ${esc(a.n)}</b></td><td class="mini">${esc(a.d)}</td><td>${numIn('ad_' + a.k, gl.addon[a.k])}</td><td class="n">${man(v)}</td><td>${tg ? `<div class="lvbar"><i style="width:${Math.min(100, v / tg * 100)}%"></i></div><span class="mini">${pct(v / tg * 100)}</span>` : '<span class="mini">목표 없음</span>'}</td></tr>`; }).join('')}
      <tr class="tot"><td>합계</td><td></td><td class="n" id="adTot">${man(ADDON.reduce((a, x) => a + (+gl.addon[x.k] || 0), 0))}</td><td class="n">${man(ad.tot / mon)}</td><td></td></tr></tbody></table></div>
      <div class="mrow"><button class="btn pri" id="adSave">💾 상품 목표 저장</button></div>
      <h3 style="font-size:13.5px;margin:10px 0 4px">부가수익 기록</h3>
      <div class="grid"><div class="field"><label>사업장</label><select id="saS"><option value="">공통 · 신규 고객</option>${sites.map(s => `<option value="${s.key}" ${s.key === UI.site ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
        <div class="field"><label>월</label><input type="month" id="saM" value="${defaultYm()}"></div><div class="field"><label>상품</label><select id="saP">${ADDON.map(a => `<option value="${a.k}">${a.ic} ${esc(a.n)}</option>`).join('')}</select></div>
        <div class="field"><label>금액(부가세 제외)</label>${numIn('saA', '')}</div></div>
      <div class="row"><input id="saN" placeholder="내용 — 예: 정비기간 경비 4명 × 5일" style="flex:1"><button class="btn pri" id="saAdd">＋ 기록</button></div>
      ${sales.length ? `<div class="tblw" style="margin-top:8px"><table class="t" style="min-width:600px"><thead><tr><th>월</th><th>사업장</th><th>상품</th><th>내용</th><th>금액</th><th></th></tr></thead><tbody>${sales.slice(0, 40).map(x => `<tr><td class="c">${esc(ymLabel(x.ym))}</td><td>${esc(x.site && SITE[x.site] ? SITE[x.site].name : '공통')}</td><td>${esc((ADDON.find(a => a.k === x.prod) || {}).n || x.prod)}</td><td class="mini">${esc(x.note || '')}</td><td class="n">${won(x.amt)}</td><td><button class="btn sm" data-sdel="${x.id}">지우기</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">이 기간 부가수익 기록이 없습니다</div>'}
      <p class="hint">사업장 매출로도 잡으려면 「🏢 사업장 손익 › 추가인력·추가업무 / 장비·소모품·부가서비스」 칸에 같은 금액을 넣으세요. 이 기록은 상품별 실적 · 목표 관리용입니다.</p>
    </div></div>
    <div class="card" style="--c:#1B7A34"><h2>🏛 레퍼런스 후보 · 소개 성과 <span class="r">6-12 레퍼런스 마케팅 · 6-10 고객 소개 성과 배분</span></h2><div class="body">
      <b style="font-size:13px">A등급 사업장(최근 3개월) — 운영 사례집 · 고객 추천서 후보</b>
      ${aSites.length ? `<ul class="hl">${aSites.map(P => `<li><b>${esc(P.site.name)}</b> — 이익률 ${pct(P.opR)} · ${P.site.jobs.map(j => (JOBS[j] || {}).s || j).join('·')}</li>`).join('')}</ul>` : '<div class="empty">A등급 사업장이 아직 없습니다</div>'}
      <b style="font-size:13px">소개로 수주한 건(성과 배분 대상)</b>
      ${won_.filter(o => o.ref).length ? `<ul class="hl">${won_.filter(o => o.ref).map(o => `<li>${esc(o.name)} — 소개 ${esc(o.ref)} · 월 ${won(o.amt)}</li>`).join('')}</ul>` : '<div class="empty">소개 수주 기록이 없습니다</div>'}
    </div></div>
  </div>
  <div>
    <div class="card" style="--c:#2F6FD0"><h2>🧭 영업 기회 파이프라인 <span class="r">교차 판매 · 통합도급 · 기술 결합 · 안전보건 대행 · 신산업 · 공공 입찰 …</span></h2><div class="body">
      <div class="row" style="margin-bottom:8px;gap:6px;flex-wrap:wrap">${Object.entries(OPP_ST).map(([k, v]) => { const xs = opps.filter(o => o.st === k); return `<span class="pill" style="--c:${v[1]}">${v[0]} ${nf(xs.length)} · ${man(xs.reduce((a, o) => a + (+o.amt || 0), 0))}</span>`; }).join('')}<button class="btn pri sm" id="opNew" style="margin-left:auto">＋ 영업 기회</button></div>
      ${opps.length ? `<div class="tblw"><table class="t" style="min-width:760px"><thead><tr><th>고객 · 기회</th><th>유형</th><th>직종</th><th>예상 월매출</th><th>단계</th><th>담당 · 다음 조치</th></tr></thead><tbody>
      ${opps.map(o => { const st = OPP_ST[o.st] || OPP_ST.find, ty = OPP_T[o.type] || OPP_T.etc, late = o.next && o.next < today() && !['won', 'lost'].includes(o.st);
        return `<tr class="clk" data-op="${o.id}"><td><b>${esc(o.name)}</b><span class="mini">${o.site && SITE[o.site] ? '기존 고객 · ' + esc(SITE[o.site].name) : '신규'}${o.ref ? ' · 소개 ' + esc(o.ref) : ''}</span></td><td class="mini">${esc(ty[1])} ${esc(ty[0])}</td><td class="mini">${(o.jobs || []).map(j => (JOBS[j] || {}).s || j).join('·') || '-'}</td><td class="n">${won(o.amt)}</td><td class="c"><span class="pill" style="--c:${st[1]}">${st[0]}</span></td><td class="mini">${esc(o.owner || '')}${o.next ? ` · <b style="color:${late ? '#C0392B' : 'inherit'}">${fmtDs(o.next)}${late ? ' 지남' : ''}</b>` : ''}${o.act ? '<br>' + esc(o.act) : ''}</td></tr>`; }).join('')}
      </tbody></table></div>` : '<div class="empty">영업 기회가 없습니다 — 아래 빈칸에서 바로 만들 수 있습니다</div>'}
    </div></div>
    <div class="card" style="--c:#E8750A"><h2>🧩 교차 판매 빈칸 찾기 (6-1) <span class="r">● 계약 중 · ＋ 빈칸(누르면 영업 기회)</span></h2><div class="body">
      ${keys.length ? `<div class="tblw" style="max-height:460px"><table class="t" style="min-width:560px"><thead><tr><th>사업장</th>${JOB_ALL.map(j => `<th>${JOBS[j].ic} ${JOBS[j].s}</th>`).join('')}<th>빈칸</th></tr></thead><tbody>
      ${keys.map(s => { const gaps = JOB_ALL.filter(j => !s.jobs.includes(j)); return `<tr><td><b>${esc(s.name)}</b> ${siteBadge(s)}</td>${JOB_ALL.map(j => s.jobs.includes(j) ? '<td class="gapcell has">●</td>' : `<td class="gapcell no" data-gap="${s.key}|${j}" title="${esc(JOBS[j].n)} 제안 기회 만들기">＋</td>`).join('')}<td class="c">${nf(gaps.length)}</td></tr>`; }).join('')}
      </tbody></table></div>` : '<div class="empty">관리 중인 사업장이 없습니다</div>'}
      <p class="hint">보안만 하는 고객사에 미화 · 시설 · 조리 · 방역을, 미화만 하는 곳에 보안을 제안합니다. 여러 직종이 비면 통합도급(FM) 패키지(6-2)로 묶어 제안하세요. 파견과 도급을 함께 제안할 때는 고객사의 직접 지휘 여부에 따라 불법파견 판단이 달라지므로 계약 형태별 업무 지시 체계를 분리합니다.</p>
    </div></div>
  </div></div>`;
  bindFilterBar(host, RENDER.sales); bindNums(host);
  const sumAd = () => { $('#adTot').textContent = man(ADDON.reduce((a, x) => a + numV($('#ad_' + x.k).value), 0)); }; ADDON.forEach(a => $('#ad_' + a.k).addEventListener('input', sumAd));
  $('#adSave').onclick = () => { const addon = {}; ADDON.forEach(a => addon[a.k] = numV($('#ad_' + a.k).value)); saveGoal({ addon, addonTotal: Object.values(addon).reduce((a, b) => a + b, 0) }); toast('부가수익 목표를 저장했습니다'); RENDER.sales(); };
  $('#saAdd').onclick = () => { const amt = numV($('#saA').value); if (!amt) return toast('금액을 넣으세요'); const ym = $('#saM').value || defaultYm(); putRec('sale', { site: $('#saS').value, ym, prod: $('#saP').value, amt, note: $('#saN').value.trim() }); toast('부가수익을 기록했습니다'); RENDER.sales(); };
  host.querySelectorAll('[data-sdel]').forEach(b => b.onclick = () => { if (confirmBox('이 기록을 지웁니다.')) { delRec('sale', b.dataset.sdel); RENDER.sales(); } });
  $('#opNew').onclick = () => openOppForm(null, {});
  host.querySelectorAll('tr[data-op]').forEach(tr => tr.onclick = () => openOppForm(PF.opp[tr.dataset.op]));
  host.querySelectorAll('[data-gap]').forEach(td => td.onclick = () => { const [k, j] = td.dataset.gap.split('|'), s = SITE[k], multi = JOB_ALL.filter(x => !s.jobs.includes(x)).length >= 2; openOppForm(null, { site: k, name: s.name + ' — ' + JOBS[j].n + ' 제안', type: 'cross', jobs: [j], hint: multi ? '빈칸이 여러 개면 통합도급(FM) 패키지로 묶어 제안하는 것도 검토하세요.' : '' }); });
};
function openOppForm(o, pre = {}) {
  const x = Object.assign({ st: 'find', type: 'cross', jobs: [] }, pre, o || {});
  const sites = [...activeSiteKeys()].map(k => SITE[k]).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  openModal(`<h2>🧭 영업 기회 ${o ? '고치기' : '등록'}</h2><div class="sub">기존 고객에게 서비스를 더하는 것이 신규 고객을 찾는 것보다 비용이 훨씬 적습니다.${x.hint ? ' ' + esc(x.hint) : ''}</div>
    <div class="field"><label>고객 · 기회 이름</label><input id="oN" value="${esc(x.name || '')}" placeholder="예: ○○공장 — 미화 제안"></div>
    <div class="grid2"><div class="field"><label>기존 고객 사업장(선택)</label><select id="oS"><option value="">신규 고객</option>${sites.map(s => `<option value="${s.key}" ${s.key === x.site ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
      <div class="field"><label>유형(수익화 방안)</label><select id="oT">${Object.entries(OPP_T).map(([k, v]) => `<option value="${k}" ${k === x.type ? 'selected' : ''}>${v[1] ? v[1] + ' ' : ''}${v[0]}</option>`).join('')}</select></div></div>
    <div class="field"><label>직종</label><div class="chips">${JOB_ALL.map(j => `<label class="chip"><input type="checkbox" data-oj="${j}" ${(x.jobs || []).includes(j) ? 'checked' : ''}> ${JOBS[j].ic} ${JOBS[j].s}</label>`).join('')}</div></div>
    <div class="grid"><div class="field"><label>예상 월매출(부가세 제외)</label>${numIn('oA', x.amt)}</div><div class="field"><label>단계</label><select id="oSt">${Object.entries(OPP_ST).map(([k, v]) => `<option value="${k}" ${k === x.st ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div>
      <div class="field"><label>담당</label><input id="oO" value="${esc(x.owner || whoAmI())}"></div><div class="field"><label>다음 조치일</label><input type="date" id="oNx" value="${esc(x.next || '')}"></div></div>
    <div class="grid2"><div class="field"><label>다음 조치</label><input id="oAc" value="${esc(x.act || '')}" placeholder="예: 시설팀장 면담 · 견적 제출"></div><div class="field"><label>소개한 지사 · 계열사(6-10 성과 배분)</label><input id="oR" value="${esc(x.ref || '')}"></div></div>
    <div class="field"><label>메모(고객 요구 · 경쟁사 · 가격 조건)</label><textarea id="oM" rows="2">${esc(x.memo || '')}</textarea></div>
    <div class="mrow">${o ? '<button class="btn warn" id="oDel">삭제</button>' : ''}<button class="btn" id="mClose">취소</button><button class="btn pri" id="oOk">저장</button></div>`, md => {
    bindNums(md); md.querySelector('#mClose').onclick = closeModal; const v = id => md.querySelector(id).value;
    md.querySelector('#oOk').onclick = () => { const name = v('#oN').trim(); if (!name) return toast('이름을 넣으세요');
      putRec('opp', Object.assign({}, o || {}, { name, site: v('#oS'), type: v('#oT'), jobs: [...md.querySelectorAll('[data-oj]')].filter(i => i.checked).map(i => i.dataset.oj), amt: numV(v('#oA')), st: v('#oSt'), owner: v('#oO').trim(), next: v('#oNx'), act: v('#oAc').trim(), ref: v('#oR').trim(), memo: v('#oM').trim() }));
      closeModal(); toast('영업 기회를 저장했습니다'); RENDER.sales(); };
    const d = md.querySelector('#oDel'); if (d) d.onclick = () => { if (confirmBox('이 영업 기회를 지웁니다.')) { delRec('opp', o.id); closeModal(); RENDER.sales(); } };
  }, true);
}
