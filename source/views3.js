/* =====================================================================
 * S-Tec Profit Management System — 화면 ③
 *  ⚠ 적자·손실 · 🎯 손익개선 · 🧮 계약 시뮬레이션 · 🔮 손익예측 · 🖨 보고서 · ⚙ 사업장·설정
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */

/* =====================================================================
 * ⚠ 적자 · 손실관리 — 원인 분석 · 누수 기록
 * ===================================================================== */
RENDER.loss = function renderLoss() {
  const F = UI.F || {}, r = curRange(), G = groupPL(r, F), host = $('#p-loss');
  const bad = G.rows.filter(P => CLS_BAD.includes(P.cls)).sort((a, b) => (a.opR ?? 0) - (b.opR ?? 0));
  const leaks = Object.values(PF.leak).filter(x => !x.site || siteOk(SITE[x.site], F)).sort((a, b) => (a.d < b.d ? 1 : -1));
  const lsum = {}; leaks.forEach(x => lsum[x.type] = (lsum[x.type] || 0) + (+x.amt || 0));
  host.innerHTML = filterBar(r) + demoBanner(G) + `
  <div class="card" style="--c:#C0392B"><h2>⚠ 적자 · D · C등급 사업장 — 원인 · 처방 <span class="r">${esc(r.label)} · ${nf(bad.length)}곳 · 계약(견적) 대비 항목별 차이 · 등급별 처방</span></h2><div class="body">
    ${bad.length ? `<div class="cards2">${bad.map(P => { const ca = causes(P); return `<div class="ritem" style="--c:${CLASS[P.cls].c}"><div class="rh"><b>${esc(P.site.name)}</b>${clsPill(P.cls)}</div>
      <div class="mini">매출 ${won(P.rev)} · 영업이익 ${won(P.op)} (${pct(P.opR)}) · 공헌이익률 ${pct(P.cmR)}${P.estDiff != null ? ` · 견적 대비 원가 ${P.estDiff > 0 ? '+' : ''}${pct(P.estDiff)}` : ''}</div>
      ${ca.length ? `<ul class="hl" style="margin:6px 0">${ca.slice(0, 5).map(c => `<li>${esc(CAUSE_N[c.k])} — ${esc(c.t)}</li>`).join('')}</ul>` : '<p class="hint">계약(견적) 정보를 넣으면 항목별 원인이 나옵니다.</p>'}
      <div class="mini"><b>처방(${esc(CLASS[P.cls].n)})</b></div><ol class="mini" style="margin:2px 0 4px;padding-left:18px">${GRADE_RX[P.cls].map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${(() => { const ct = ctOf(P.key), ew = ewCount(ct), cv = ct ? clauseCov(ct) : null; return ct ? `<div class="mini">해약 조기경보 ${ew ? `<b style="color:#B3261E">${ew}개 신호</b>` : '없음'} · 표준 조항 ${cv.n}/${cv.of}${cv.miss.length ? ` — 빠진 조항: ${esc(cv.miss.slice(0, 3).map(x => x.no + ' ' + x.n).join(', '))}${cv.miss.length > 3 ? ' 외' : ''}` : ''}</div>` : ''; })()}
      <div class="row" style="margin-top:6px"><button class="btn sm" data-task="${P.key}">🎯 개선과제 등록</button><button class="btn sm" data-sim="${P.key}">🧮 인상률 역산</button><button class="btn sm" data-site="${P.key}">🏢 손익 보기</button></div></div>`; }).join('')}</div>` : '<div class="empty">✔ 이 기간 적자 · D · C등급 사업장이 없습니다</div>'}
    <p class="hint">D등급은 업무량 기준 재산정 → 단가 재협상(원가 내역서 제시) → 인원 재배치 순서로 개선하고, 개선할 수 없으면 대체 수주를 확보한 뒤 단계적으로 정리합니다. 손실은 한 번에 여러 달 치 이익을 없애므로 해약 1건을 가장 큰 손실로 보고 손익 개선과 같은 무게로 관리합니다. 해약 · 이탈 사업장은 계약 메모에 원인(단가 · 품질 · 관계)을 남겨 다음 영업에 반영하세요.</p>
  </div></div>
  <div class="two">
    <div class="card" style="--c:#D98E04"><h2>🩹 매출 · 비용 누수 기록 <span class="r">${nf(leaks.length)}건 · ${won(leaks.reduce((a, x) => a + (+x.amt || 0), 0))}</span></h2><div class="body">
      <div class="grid2"><div class="field"><label>사업장</label><select id="lkS"><option value="">(사업장 공통)</option>${[...activeSiteKeys()].map(k => SITE[k]).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'ko')).map(s => `<option value="${s.key}" ${s.key === UI.site ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
      <div class="field"><label>유형</label><select id="lkT">${Object.entries(LEAK_K).map(([k, v]) => `<option value="${k}">${v[0]} — ${esc(v[1])}</option>`).join('')}</select></div></div>
      <div class="grid2"><div class="field"><label>발견일</label><input type="date" id="lkD" value="${today()}"></div><div class="field"><label>금액(원, 추정 포함)</label>${numIn('lkA', 0)}</div></div>
      <div class="field"><label>내용</label><input id="lkX" placeholder="예: 11월 행사 지원 2명 × 8시간 청구 누락"></div>
      <div class="mrow"><button class="btn pri" id="lkAdd">＋ 누수 기록</button></div>
      ${leaks.length ? `<div class="tblw"><table class="t"><thead><tr><th>일자</th><th>사업장</th><th>유형</th><th>내용</th><th>금액</th><th>상태</th><th></th></tr></thead><tbody>
      ${leaks.slice(0, 40).map(x => `<tr><td>${fmtDs(x.d).slice(2)}</td><td>${esc((SITE[x.site] || {}).name || '공통')}</td><td>${esc((LEAK_K[x.type] || ['-'])[0])}</td><td>${esc(x.desc)}</td><td class="n">${won(x.amt)}</td><td class="c"><select data-lkst="${x.id}">${[['found', '발견'], ['fix', '조치'], ['back', '회수·청구']].map(([k, n]) => `<option value="${k}" ${x.st === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td><td><button class="btn sm warn" data-lkdel="${x.id}">✕</button></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">기록한 누수가 없습니다</div>'}
    </div></div>
    <div class="card" style="--c:#7A2E8E"><h2>📊 누수 유형별 합계</h2><div class="body"><div class="tblw"><table class="t"><thead><tr><th>유형</th><th>찾는 방법</th><th>금액</th></tr></thead><tbody>
      ${Object.entries(LEAK_K).map(([k, v]) => `<tr><td><b>${v[0]}</b></td><td class="mini">${esc({ rev: '근태의 고객 요청 근무 ↔ 청구 내역 대사', lab: '근태 ↔ 급여 자동 대사(2% 초과 차이)', opx: '사업장별 소모품 사용량 표준 대비', mgmt: '업무 자동화 대상 선정', fin: '채권 연령(30·60·90일) 분석' }[k])}</td><td class="n">${won(lsum[k] || 0)}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="hint">누수를 찾으면 「회수·청구」까지 추적하고, 반복되면 개선과제(「매출·비용 누수 차단」)로 등록합니다.</p></div></div>
  </div>`;
  bindFilterBar(host, RENDER.loss); bindDemo(host); bindNums(host);
  host.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { const P = plRange(b.dataset.task, r), ca = causes(P)[0]; openTaskForm(null, { site: b.dataset.task, cat: ca ? ({ rev: 'price', lab: 'ot', leg: 'shift', opx: 'buy', risk: 'risk', oh: 'mgmt' }[ca.k] || 'etc') : 'etc', title: ca ? `${CAUSE_N[ca.k]} 개선` : '', cause: ca ? ca.t : '', before: P.months ? P.op / P.months : 0 }); });
  host.querySelectorAll('[data-sim]').forEach(b => b.onclick = () => { UI.site = b.dataset.sim; saveUI(); setTab('sim'); });
  host.querySelectorAll('[data-site]').forEach(b => b.onclick = () => { UI.site = b.dataset.site; saveUI(); setTab('site'); });
  $('#lkAdd').onclick = () => { const desc = $('#lkX').value.trim(); if (!desc) return toast('내용을 넣으세요'); putRec('leak', { site: $('#lkS').value, type: $('#lkT').value, d: $('#lkD').value || today(), amt: numV($('#lkA').value), desc, st: 'found' }); toast('누수를 기록했습니다'); RENDER.loss(); };
  host.querySelectorAll('[data-lkst]').forEach(sl => sl.onchange = () => { const x = PF.leak[sl.dataset.lkst]; x.st = sl.value; putRec('leak', x, 'status'); });
  host.querySelectorAll('[data-lkdel]').forEach(b => b.onclick = () => { if (confirmBox('이 누수 기록을 지웁니다.')) { delRec('leak', b.dataset.lkdel); RENDER.loss(); } });
};

/* =====================================================================
 * 🎯 손익개선 과제 — 등록 → 담당·일정 → 진행 → 효과 검증(금액)
 * ===================================================================== */
function taskSum(list) {
  const live = list.filter(t => t.st !== 'drop'), done = live.filter(t => ['done', 'verified'].includes(t.st));
  const tg = live.reduce((a, t) => a + (+t.target || 0), 0), ac = done.reduce((a, t) => a + (+t.actual || 0), 0);
  const yr = live.filter(t => t.st === 'verified' && !t.once).reduce((a, t) => a + (+t.actual || 0) * 12, 0) + live.filter(t => t.st === 'verified' && t.once).reduce((a, t) => a + (+t.actual || 0), 0);
  return { n: live.length, done: done.length, tg, ac, rate: tg ? ac / tg * 100 : null, yr, rev: done.filter(t => (TASK_CAT[t.cat] || [])[1] === 'rev').reduce((a, t) => a + (+t.actual || 0), 0), cost: done.filter(t => (TASK_CAT[t.cat] || [])[1] !== 'rev').reduce((a, t) => a + (+t.actual || 0), 0) };
}
RENDER.improve = function renderImprove() {
  const host = $('#p-improve'), F = UI.F || {}, td = today();
  const list = Object.values(PF.task).filter(t => !t.site || siteOk(SITE[t.site], { ou: F.ou })).filter(t => !V.taskF || t.st === V.taskF).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1);
  const S = taskSum(Object.values(PF.task).filter(t => !t.site || siteOk(SITE[t.site], { ou: F.ou })));
  const byCat = {}; Object.values(PF.task).filter(t => t.st !== 'drop').forEach(t => { const c = byCat[t.cat] = byCat[t.cat] || { n: 0, tg: 0, ac: 0 }; c.n++; c.tg += +t.target || 0; if (['done', 'verified'].includes(t.st)) c.ac += +t.actual || 0; });
  host.innerHTML = `<div class="filters"><label style="flex:3 1 280px">회사 · 조직<select data-f="ou" data-outree>${ouOptions(F.ou || '')}</select></label>
    <label class="per">상태<div class="chips"><button class="chip" data-tf="" aria-pressed="${!V.taskF}">전체</button>${Object.entries(TASK_ST).map(([k, v]) => `<button class="chip" data-tf="${k}" aria-pressed="${V.taskF === k}">${v[0]}</button>`).join('')}</div></label>
    <label><span>&nbsp;</span><button class="btn pri" id="tNew">＋ 개선과제 등록</button></label></div>
  <div class="kpis">
    <div class="kpi spi"><small>손익개선 실현액(월)</small><b>${man(S.ac)}</b><span>목표 ${man(S.tg)} · 달성률 ${pct(S.rate)}</span></div>
    <div class="kpi" style="--c:#0B1F8A"><small>과제</small><b>${nf(S.n)}</b><span>완료·검증 ${nf(S.done)}건</span></div>
    <div class="kpi" style="--c:#1B7A34"><small>추가매출 효과(월)</small><b>${man(S.rev)}</b><span>단가 인상 · 추가업무 · 누수 회수</span></div>
    <div class="kpi" style="--c:#E8750A"><small>비용 감소 효과(월)</small><b>${man(S.cost)}</b><span>연장 · 대근 · 구매 · 이직비용</span></div>
    <div class="kpi" style="--c:#7A2E8E"><small>연간 환산(효과 검증분)</small><b>${man(S.yr)}</b><span>일회성은 1회만 합산</span></div>
  </div>
  <div class="two">
    <div class="card" style="--c:#E8750A"><h2>🎯 개선과제 <span class="r">${nf(list.length)}건 · 완료 예정일 순</span></h2><div class="body">
      ${list.length ? `<div class="tblw"><table class="t" style="min-width:980px"><thead><tr><th>과제</th><th>사업장</th><th>분류</th><th>담당 · 기한</th><th>상태</th><th>진행</th><th>목표(월)</th><th>실제(월)</th><th>달성</th><th></th></tr></thead><tbody>
      ${list.map(t => { const st = TASK_ST[t.st] || TASK_ST.plan, over = !['done', 'verified', 'drop'].includes(t.st) && t.due && t.due < td; return `<tr class="${over ? 'od' : ''}"><td style="min-width:200px"><b>${esc(t.title)}</b>${t.cause ? `<br><span class="mini">원인: ${esc(t.cause)}</span>` : ''}${t.delay ? `<br><span class="mini" style="color:#C0392B">지연: ${esc(t.delay)}</span>` : ''}</td>
        <td>${esc((SITE[t.site] || {}).name || '전사·공통')}</td><td>${esc((TASK_CAT[t.cat] || ['기타', '', '📌'])[2] + ' ' + (TASK_CAT[t.cat] || ['기타'])[0])}</td><td>${esc(t.owner || '-')}<br><span class="mini">${t.due ? fmtDs(t.due) : '기한 미정'}${over ? ' · 지남' : ''}</span></td>
        <td class="c"><span class="pill" style="--c:${st[1]}">${st[0]}</span></td><td style="min-width:90px">${rateBar(+t.prog || (['done', 'verified'].includes(t.st) ? 100 : 0))}</td><td class="n">${won(t.target)}</td><td class="n">${t.actual ? won(t.actual) : '-'}</td><td class="n">${pct(t.target && t.actual ? t.actual / t.target * 100 : null)}</td>
        <td><button class="btn sm" data-tedit="${t.id}">✎</button></td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">등록한 개선과제가 없습니다 — 「⚠ 적자·손실」에서 원인을 보고 바로 등록할 수 있습니다</div>'}
      <p class="hint">성과는 활동 건수가 아니라 증빙으로 확인한 금액으로 검증합니다. 단가 인상은 추가매출, 연장 · 대근 · 구매 절감은 비용 감소로 구분하고, 같은 효과가 여러 과제에 중복 집계되지 않도록 대상 항목을 하나만 고릅니다.</p>
    </div></div>
    <div class="card" style="--c:#0B1F8A"><h2>📦 분류별 실적</h2><div class="body"><div class="tblw"><table class="t"><thead><tr><th>분류</th><th>건</th><th>목표(월)</th><th>실현(월)</th></tr></thead><tbody>
      ${Object.entries(TASK_CAT).map(([k, v]) => { const c = byCat[k]; return c ? `<tr><td>${v[2]} ${esc(v[0])}</td><td class="n">${c.n}</td><td class="n">${man(c.tg)}</td><td class="n">${man(c.ac)}</td></tr>` : ''; }).join('') || '<tr><td colspan="4" class="empty">-</td></tr>'}
    </tbody></table></div>
    <p class="hint">적자 사업장 개선 순서: ① 매출·인건비·운영비·간접비로 원인 분해 ② 개선 가능 금액 산출 ③ 책임자·기한 등록 ④ 개선 후 월별 손익 비교 ⑤ 어려우면 재협상 · 운영방식 재검토.</p></div></div>
  </div>`;
  host.querySelectorAll('[data-f]').forEach(el => el.onchange = () => { UI.F = Object.assign({}, UI.F, { ou: el.value }); saveUI(); RENDER.improve(); });
  host.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { V.taskF = b.dataset.tf; RENDER.improve(); });
  $('#tNew').onclick = () => openTaskForm(null, { site: UI.site || '' });
  host.querySelectorAll('[data-tedit]').forEach(b => b.onclick = () => openTaskForm(PF.task[b.dataset.tedit]));
};
function openTaskForm(t, pre = {}) {
  const x = Object.assign({ st: 'plan', cat: 'etc', prog: 0, start: today() }, pre, t || {});
  const sites = [...activeSiteKeys()].map(k => SITE[k]).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  openModal(`<h2>🎯 손익개선 과제 ${t ? '고치기' : '등록'}</h2><div class="sub">개선 전 손익 → 목표 → 실행 → 실제 개선액(증빙)까지 한 장에 남깁니다.${x.plan && PLAN_BY[x.plan] ? ` · 방안 <b>${esc(x.plan)} ${esc(PLAN_BY[x.plan].n)}</b> · 레버 ${esc((LEVERS.find(l => l.k === leverOf(x.cat)) || LEVER_OTHER).n)}` : ''}</div>
    <div class="grid2"><div class="field"><label>사업장</label><select id="tS"><option value="">전사 · 공통</option>${sites.map(s => `<option value="${s.key}" ${s.key === x.site ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
    <div class="field"><label>분류</label><select id="tC">${Object.entries(TASK_CAT).map(([k, v]) => `<option value="${k}" ${k === x.cat ? 'selected' : ''}>${v[2]} ${v[0]} (${v[1] === 'rev' ? '추가매출' : v[1] === 'cash' ? '현금흐름' : '비용 감소'})</option>`).join('')}</select></div></div>
    <div class="field"><label>과제명</label><input id="tT" value="${esc(x.title || '')}" placeholder="예: 정문 야간 연장근무 월 60시간 → 20시간"></div>
    <div class="field"><label>원인(무엇이 손익을 깎나)</label><input id="tCa" value="${esc(x.cause || '')}"></div>
    <div class="grid"><div class="field"><label>개선 전 월 영업이익</label>${numIn('tB', x.before)}</div><div class="field"><label>목표 개선액(월)</label>${numIn('tG', x.target)}</div><div class="field"><label>실제 개선액(월, 증빙)</label>${numIn('tA', x.actual)}</div><div class="field"><label>진행률(%)</label>${numIn('tP', x.prog)}</div></div>
    <div class="grid"><div class="field"><label>담당자</label><input id="tO" value="${esc(x.owner || whoAmI())}"></div><div class="field"><label>실행 부서</label><input id="tD" value="${esc(x.dept || '')}" placeholder="본사 · 지사 · 사업장"></div><div class="field"><label>시작일</label><input type="date" id="tSd" value="${esc(x.start || '')}"></div><div class="field"><label>완료 예정일</label><input type="date" id="tDu" value="${esc(x.due || '')}"></div></div>
    <div class="grid2"><div class="field"><label>상태</label><select id="tSt">${Object.entries(TASK_ST).map(([k, v]) => `<option value="${k}" ${k === x.st ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div><div class="field"><label>점검일</label><input type="date" id="tCk" value="${esc(x.check || '')}"></div></div>
    <label class="row" style="font-size:13px"><input type="checkbox" id="tOnce" ${x.once ? 'checked' : ''}> 일회성 효과(연간 환산에 12배 하지 않음)</label>
    <div class="field"><label>지연 사유</label><input id="tDl" value="${esc(x.delay || '')}"></div>
    <div class="field"><label>증빙(계약서 · 급여자료 · 근태자료 · 구매내역 등)</label><textarea id="tE" rows="2">${esc(x.proof || '')}</textarea></div>
    <div class="mrow">${t ? '<button class="btn warn" id="tDel">삭제</button>' : ''}<button class="btn" id="mClose">취소</button><button class="btn pri" id="tOk">저장</button></div>`, md => {
    bindNums(md); md.querySelector('#mClose').onclick = closeModal;
    md.querySelector('#tOk').onclick = () => {
      const v = id => md.querySelector(id).value, title = v('#tT').trim(); if (!title) return toast('과제명을 넣으세요');
      const r = Object.assign({}, t || (x.plan ? { plan: x.plan } : {}), { site: v('#tS'), cat: v('#tC'), title, cause: v('#tCa').trim(), before: numV(v('#tB')), target: numV(v('#tG')), actual: numV(v('#tA')), prog: Math.min(100, numV(v('#tP'))), owner: v('#tO').trim(), dept: v('#tD').trim(), start: v('#tSd'), due: v('#tDu'), st: v('#tSt'), check: v('#tCk'), once: md.querySelector('#tOnce').checked, delay: v('#tDl').trim(), proof: v('#tE').trim() });
      if (r.st === 'verified' && !r.actual) return toast('효과 검증은 실제 개선액(증빙)을 넣어야 합니다');
      if (r.st === 'verified' && !r.proof) return toast('효과 검증은 증빙 내용을 적어야 합니다');
      putRec('task', r); closeModal(); toast('개선과제를 저장했습니다'); renderHeroStats(); if (UI.tab === 'improve' || UI.tab === 'plan') RENDER[UI.tab](); else setTab('improve');
    };
    const del = md.querySelector('#tDel'); if (del) del.onclick = () => { if (confirmBox('이 과제를 지웁니다.')) { delRec('task', t.id); closeModal(); RENDER.improve(); } };
  }, true);
}

/* =====================================================================
 * 🧮 계약 시뮬레이션 — 신규계약 적정 계약금액 · 재계약 인상률 역산
 * ===================================================================== */
RENDER.sim = function renderSim() {
  const host = $('#p-sim'), y = kstNow().getFullYear() + (kstNow().getMonth() >= 9 ? 1 : 0), A = V.simA || { year: y, heads: 4, shift: 'g24', wage: rateOf(y).min, paid: SHIFT_PRESETS.g24.paid, ot: 0, night: SHIFT_PRESETS.g24.night, hol: 0, watch: true, allow: 100000, meal: 200000, bonus: 0, annualH: 0, opx: 60000, ohR: 3, margin: TH().targetMargin, offer: 0 };
  V.simA = A; const sites = [...activeSiteKeys()].map(k => SITE[k]).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  const B = V.simB || { site: UI.site && activeSiteKeys().has(UI.site) ? UI.site : (sites[0] || {}).key || '', year: y, link: 85, opxUp: 2.5, margin: TH().targetMargin }; V.simB = B;
  const f = (k, n, o = {}) => `<div class="field"><label>${n}</label>${numIn('a_' + k, A[k], o)}</div>`;
  host.innerHTML = `<div class="two">
  <div class="card" style="--c:#0B1F8A"><h2>🆕 신규계약 적정 계약금액 <span class="r">견적시스템과 같은 요율 마스터</span></h2><div class="body">
    <div class="grid"><div class="field"><label>적용 연도</label><select id="a_year">${Object.keys(Object.assign({}, RATE_BASE, PF.rate)).map(v => `<option ${+v === +A.year ? 'selected' : ''}>${v}</option>`).join('')}</select></div>${f('heads', '인원(명)')}<div class="field"><label>근무형태</label><select id="a_shift">${Object.entries(SHIFT_PRESETS).map(([k, p]) => `<option value="${k}" ${k === A.shift ? 'selected' : ''}>${esc(p.n)}</option>`).join('')}</select></div>${f('wage', '시급(원)')}</div>
    <div class="grid">${f('paid', '월 유급시간(1인)')}${f('ot', '월 연장시간')}${f('night', '월 야간시간')}${f('hol', '월 휴일시간')}</div>
    <label class="row" style="font-size:13px;margin:2px 0 8px"><input type="checkbox" id="a_watch" ${A.watch ? 'checked' : ''}> 감시적 근로자 승인(연장·휴일 가산 제외, 야간 가산 유지)</label>
    <div class="grid">${f('allow', '고정수당(1인·월)')}${f('meal', '식대 등 비과세(1인·월)')}${f('bonus', '상여(기본급의 %)', { dg: 2 })}${f('annualH', '연차수당 환산(시간·월)', { dg: 1 })}</div>
    <div class="grid">${f('opx', '현장 운영비(1인·월)')}${f('ohR', '간접비율(직접원가 대비 %)', { dg: 2 })}${f('margin', '목표 영업이익률(%)', { dg: 2 })}${f('offer', '제시(입찰) 금액(월, 선택)')}</div>
    <div id="simAres"></div>
  </div></div>
  <div class="card" style="--c:#1B7A34"><h2>🔁 재계약 인상률 역산 <span class="r">최근 3개월 실적 기준</span></h2><div class="body">
    ${sites.length ? `<div class="grid2"><div class="field"><label>사업장</label><select id="b_site">${sites.map(s => `<option value="${s.key}" ${s.key === B.site ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div><div class="field"><label>재계약 적용 연도</label><input type="number" id="b_year" value="${B.year}"></div></div>
    <div class="grid"><div class="field"><label>최저임금 인상률(%)</label>${numIn('b_wage', B.wageUp != null ? B.wageUp : minUp(B.year), { dg: 2 })}</div><div class="field"><label>인건비 중 최저임금 연동 비율(%)</label>${numIn('b_link', B.link, { dg: 0 })}</div><div class="field"><label>운영비 물가 인상(%)</label>${numIn('b_opx', B.opxUp, { dg: 2 })}</div><div class="field"><label>목표 영업이익률(%)</label>${numIn('b_margin', B.margin, { dg: 2 })}</div></div>
    <div id="simBres"></div>` : '<div class="empty">손익 자료가 있는 사업장이 없습니다</div>'}
  </div></div></div>
  <div class="card" style="--c:#7A2E8E"><h2>📐 계산 방식</h2><div class="body"><ul class="hl">
    <li><b>적정 계약금액 = 총예상원가 ÷ (1 − 목표이익률)</b> — 계약금액 대비 이익률 기준. 원가에 8%를 더하는 방식(원가 × 1.08)은 실제 이익률이 약 7.4%에 그칩니다.</li>
    <li>예: 월 예상원가 4,500만원 · 목표 8% → 4,500만원 ÷ 0.92 = 약 4,891만원 이상</li>
    <li>인건비 = 시급 × (유급시간 + 연장·휴일 × 1.5(감시단속 1.0) + 야간 × 0.5) + 수당 · 상여 · 식대 / 법정부담 = 과세급여 × (국민연금 + 건강 + 장기요양 + 고용 + 산재 + 기타) + 퇴직충당(1/12)</li>
    <li>재계약 인상률 = (인상 후 월 원가 ÷ (1 − 목표이익률)) ÷ 현재 월 매출 − 1. 법정부담은 요율 마스터의 연도별 차이를 반영합니다.</li>
    <li>요율 · 최저임금은 「⚙ 사업장·설정 › 요율 마스터」에서 고칩니다. 부가세는 제외하고 계산합니다.</li></ul></div></div>`;
  bindNums(host);
  const calcA = () => {
    ['heads', 'wage', 'paid', 'ot', 'night', 'hol', 'allow', 'meal', 'bonus', 'annualH', 'opx', 'ohR', 'margin', 'offer'].forEach(k => A[k] = numV($('#a_' + k).value)); A.year = +$('#a_year').value; A.shift = $('#a_shift').value; A.watch = $('#a_watch').checked;
    const L = laborCalc(A);
    $('#simAres').innerHTML = `<div class="tblw"><table class="t"><tbody>
      <tr><td>1인 월 급여 (기본 ${won(L.per.base)} · 법정수당 ${won(L.per.legal)} · 수당·상여 ${won(L.per.allow)} · 식대 ${won(L.per.welfare)})</td><td class="n">${won(L.per.pay)}</td></tr>
      <tr><td>1인 법정부담·충당 (4대보험 ${won(L.per.ins)} · 산재 ${won(L.per.ind)} · 퇴직 ${won(L.per.ret)})</td><td class="n">${won(L.per.leg)}</td></tr>
      <tr><td>직접인건비 × ${nf(L.n)}명</td><td class="n">${won(L.lab)}</td></tr><tr><td>법정부담·충당</td><td class="n">${won(L.leg)}</td></tr><tr><td>현장 운영비</td><td class="n">${won(L.opx)}</td></tr><tr><td>간접비(${nf(A.ohR, 1)}%)</td><td class="n">${won(L.oh)}</td></tr>
      <tr class="tot"><td>총예상원가(월)</td><td class="n">${won(L.cost)}</td></tr>
      <tr class="tot"><td>적정 계약금액(월) — 목표 ${nf(A.margin, 1)}%</td><td class="n" style="font-size:16px;color:#0B1F8A">${won(L.price)}</td></tr>
      <tr><td>1인당 · 시간당 단가</td><td class="n">${won(L.perHead)} · ${won(L.perHour)}</td></tr>
      ${A.offer ? `<tr><td>제시 금액 ${won(A.offer)}의 예상 이익률</td><td class="n">${pctC(L.offerMargin)}${L.offerMargin < TH().goMin ? ' <span class="pill" style="--c:#C0392B">최소 마진 미달</span>' : ''}</td></tr>` : ''}
      ${(() => { const g = goVerdict(A.offer ? L.offerMargin : A.margin); return `<tr><td><b>수주 심사(Go/No-Go · 3-7)</b> — ${A.offer ? '제시 금액' : '목표 이익률'} 기준 관리손익 ${pct(A.offer ? L.offerMargin : A.margin)}<br><span class="mini">${esc(g.d)}</span></td><td class="n"><span class="pill" style="--c:${g.c}">${esc(g.n)}</span></td></tr>`; })()}
    </tbody></table></div><p class="hint">${A.year}년 최저임금 ${nf(L.rt.min)}원 · 4대보험 사업주 ${nf(insPct(L.rt), 3)}% · 산재 ${nf(L.rt.ind, 2)}% · 퇴직충당 ${nf(L.rt.ret, 2)}%${L.wage < L.rt.min ? ' — ⚠ 시급이 최저임금보다 낮습니다' : ''}</p>`;
  };
  host.querySelectorAll('[id^="a_"]').forEach(el => el.addEventListener(el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input', () => {
    if (el.id === 'a_shift') { const p = SHIFT_PRESETS[el.value]; $('#a_paid').value = nf(p.paid); $('#a_ot').value = p.ot ? nf(p.ot) : ''; $('#a_night').value = p.night ? nf(p.night) : ''; $('#a_hol').value = p.hol ? nf(p.hol) : ''; $('#a_watch').checked = p.watch; }
    if (el.id === 'a_year') $('#a_wage').value = nf(rateOf(+el.value).min);
    calcA();
  }));
  calcA();
  if (!sites.length) return;
  const calcB = () => {
    B.site = $('#b_site').value; B.year = +$('#b_year').value; B.wageUp = numV($('#b_wage').value); B.link = numV($('#b_link').value); B.opxUp = numV($('#b_opx').value); B.margin = numV($('#b_margin').value);
    const R = raiseCalc(B.site, { year: B.year, wageUp: B.wageUp, link: B.link, opxUp: B.opxUp, margin: B.margin }), ct = ctOf(B.site);
    $('#simBres').innerHTML = !R ? '<div class="empty">이 사업장은 최근 3개월 손익 자료가 없습니다</div>' : `<div class="tblw"><table class="t"><thead><tr><th>월 평균</th><th>현재(${R.m}개월)</th><th>${R.y}년 예상</th></tr></thead><tbody>
      <tr><td>매출(계약금액)</td><td class="n">${won(R.cur)}</td><td class="n"><b>${won(R.need)}</b></td></tr>
      <tr><td>직접인건비</td><td class="n">${won(R.P.lab / R.m)}</td><td class="n">${won(R.lab1)}</td></tr>
      <tr><td>법정부담·충당 (요율 ${nf(legPct(R.r0), 2)}% → ${nf(legPct(R.r1), 2)}%)</td><td class="n">${won(R.P.leg / R.m)}</td><td class="n">${won(R.leg1)}</td></tr>
      <tr><td>운영비 · 리스크 · 간접비</td><td class="n">${won((R.P.opx + R.P.risk + R.P.oh) / R.m)}</td><td class="n">${won(R.opx1 + R.risk1 + R.oh1)}</td></tr>
      <tr><td>영업이익(률)</td><td class="n">${wonC(R.curOp)} (${pct(R.curOpR)})</td><td class="n">목표 ${nf(B.margin, 1)}%</td></tr>
      <tr class="tot"><td>필요 인상률 — 목표이익률 확보</td><td colspan="2" class="n" style="font-size:16px;color:${R.up > 0 ? '#C0392B' : '#1B7A34'}">${R.up == null ? '-' : (R.up > 0 ? '+' : '') + pct(R.up)}</td></tr>
      <tr><td>최소 인상률 — 지금 이익 금액 유지</td><td colspan="2" class="n">${R.keep == null ? '-' : (R.keep > 0 ? '+' : '') + pct(R.keep)}</td></tr>
    </tbody></table></div><p class="hint">최저임금 ${R.y - 1}년 ${nf(R.r0.min)}원 → ${R.y}년 ${nf(R.r1.min)}원 (${pct(minUp(R.y))}) · 인상조항 ${esc(ESC_K[(ct || {}).esc] || '미등록')}. 협상 자료는 「🖨 보고서 › 재계약 협상 자료」로 만듭니다.</p>`;
  };
  host.querySelectorAll('[id^="b_"]').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { if (el.id === 'b_year') $('#b_wage').value = nf(minUp(+el.value), 2); calcB(); }));
  calcB();
};

/* =====================================================================
 * 🔮 손익예측 — 최저임금 · 단가 · 운영비 변화로 내년 손익 · 적자 전환 예측
 * ===================================================================== */
RENDER.fc = function renderFc() {
  const host = $('#p-fc'), F = UI.F || {}, y = kstNow().getFullYear() + 1, O = V.fc || { year: y, wageUp: +minUp(y).toFixed(2), link: 85, price: 'esc', priceUp: 0, opxUp: 2.5, turn: 0 }; V.fc = O;
  const ref = { from: addYm(defaultYm(), -2) + '-01', to: periodRange('m', defaultYm() + '-01').to };
  const keys = [...activeSiteKeys()].filter(k => siteOk(SITE[k], F));
  const r0 = rateOf(O.year - 1), r1 = rateOf(O.year), legK = legPct(r1) / Math.max(.01, legPct(r0));
  const rows = keys.map(k => { const P = plRange(k, ref); if (!P.months) return null; const m = P.months, ct = ctOf(k);
    const pUp = O.price === 'all' ? O.priceUp : O.price === 'esc' ? (ct && ct.esc === 'auto' ? O.wageUp * O.link / 100 : 0) : 0;
    const rev = P.rev / m * (1 + pUp / 100), lab = P.lab / m * (1 + O.wageUp / 100 * O.link / 100) * (1 + O.turn / 100 * .1), leg = P.leg / m * (lab / Math.max(1, P.lab / m)) * legK, opx = P.opx / m * (1 + O.opxUp / 100), risk = P.risk / m, oh = P.oh / m;
    const op = rev - lab - leg - opx - risk - oh; return { P, k, pUp, rev, op, opR: rev ? op / rev * 100 : null, cur: P.op / m, curR: P.opR, turned: P.op >= 0 && op < 0 }; }).filter(Boolean).sort((a, b) => (a.opR ?? 0) - (b.opR ?? 0));
  const sum = (f) => rows.reduce((a, x) => a + f(x), 0), curRev = sum(x => x.P.rev / x.P.months), curOp = sum(x => x.cur), nRev = sum(x => x.rev), nOp = sum(x => x.op);
  const turned = rows.filter(x => x.turned), lossN = rows.filter(x => x.op < 0).length;
  host.innerHTML = `<div class="filters"><label style="flex:3 1 260px">회사 · 조직<select data-f="ou" data-outree>${ouOptions(F.ou || '')}</select></label>
    <label>예측 연도<input type="number" id="f_year" value="${O.year}" style="width:90px"></label>
    <label>최저임금 인상률(%)${numIn('f_wage', O.wageUp, { dg: 2 })}</label><label>인건비 연동 비율(%)${numIn('f_link', O.link)}</label><label>운영비 물가(%)${numIn('f_opx', O.opxUp, { dg: 2 })}</label>
    <label>계약단가 반영<select id="f_price"><option value="esc" ${O.price === 'esc' ? 'selected' : ''}>자동 반영 조항 계약만</option><option value="all" ${O.price === 'all' ? 'selected' : ''}>모든 계약 같은 비율</option><option value="none" ${O.price === 'none' ? 'selected' : ''}>단가 동결(최악)</option></select></label>
    <label>단가 인상률(%)${numIn('f_pup', O.priceUp, { dg: 2 })}</label><label>이직률 증가(%p)${numIn('f_turn', O.turn, { dg: 1 })}</label></div>
  <div class="kpis">
    <div class="kpi spi"><small>${O.year}년 예상 영업이익률</small><b>${pct(nRev ? nOp / nRev * 100 : null)}</b><span>현재 ${pct(curRev ? curOp / curRev * 100 : null)} (최근 3개월 월 평균)</span></div>
    <div class="kpi" style="--c:#0B1F8A"><small>월 매출</small><b>${man(nRev)}</b><span>현재 ${man(curRev)}</span></div>
    <div class="kpi" style="--c:#1B7A34"><small>월 영업이익</small><b>${man(nOp)}</b><span>변화 ${man(nOp - curOp)}</span></div>
    <div class="kpi" style="--c:#C0392B"><small>적자 전환 사업장</small><b>${nf(turned.length)}</b><span>예상 적자 ${nf(lossN)}곳 / ${nf(rows.length)}곳</span></div>
    <div class="kpi" style="--c:#7A2E8E"><small>법정부담 요율</small><b>${nf(legPct(r1), 2)}%</b><span>${O.year - 1}년 ${nf(legPct(r0), 2)}% · 최저임금 ${nf(r1.min)}원</span></div>
  </div>
  <div class="card" style="--c:#C0392B"><h2>🔮 사업장별 ${O.year}년 예상 손익 <span class="r">이익률 낮은 순 · 빨간 행 = 적자 전환</span></h2><div class="body">
    ${rows.length ? `<div class="chartbox" style="height:230px"><canvas id="cFc"></canvas></div><div class="tblw"><table class="t" style="min-width:860px"><thead><tr><th>사업장</th><th>인상조항</th><th>단가 반영</th><th>현재 월 이익</th><th>현재 이익률</th><th>예상 월 이익</th><th>예상 이익률</th><th>필요 인상률(목표 ${nf(TH().targetMargin, 1)}%)</th></tr></thead><tbody>
    ${rows.map(x => { const R = raiseCalc(x.k, { year: O.year, wageUp: O.wageUp, link: O.link, opxUp: O.opxUp, margin: TH().targetMargin }); return `<tr class="clk${x.turned ? ' od' : ''}" data-site="${x.k}"><td><b>${esc(x.P.site.name)}</b>${x.turned ? ' <span class="pill" style="--c:#C0392B">적자 전환</span>' : ''}</td><td class="c mini">${esc(((ESC_K[(ctOf(x.k) || {}).esc] || '-').split('(')[0]))}</td><td class="n">${pct(x.pUp)}</td><td class="n">${wonC(x.cur)}</td><td class="n">${pctC(x.curR)}</td><td class="n">${wonC(x.op)}</td><td class="n">${pctC(x.opR)}</td><td class="n">${R && R.up != null ? (R.up > 0 ? '+' : '') + pct(R.up) : '-'}</td></tr>`; }).join('')}
    </tbody></table></div>` : '<div class="empty">최근 3개월 손익 자료가 있는 사업장이 없습니다</div>'}
    <p class="hint">기준: 최근 3개월(${ymShort(ref.from.slice(0, 7))} ~ ${ymShort(ref.to.slice(0, 7))}) 월 평균. 인건비는 최저임금 인상률 × 연동 비율만큼, 법정부담은 인건비 증가 + 요율 변화만큼, 운영비는 물가만큼 오른다고 보고 계산합니다. 적자 전환 사업장은 「🧮 계약 시뮬레이션 › 재계약 인상률 역산」과 「🎯 손익개선」으로 넘깁니다.</p>
  </div></div>`;
  bindNums(host); host.querySelectorAll('select[data-outree]').forEach(ouTreeMount);
  host.querySelector('[data-f="ou"]').onchange = e => { UI.F = Object.assign({}, UI.F, { ou: e.target.value }); saveUI(); RENDER.fc(); };
  const upd = () => { O.year = +$('#f_year').value || y; O.wageUp = numV($('#f_wage').value); O.link = numV($('#f_link').value); O.opxUp = numV($('#f_opx').value); O.price = $('#f_price').value; O.priceUp = numV($('#f_pup').value); O.turn = numV($('#f_turn').value); RENDER.fc(); };
  ['#f_wage', '#f_link', '#f_opx', '#f_pup', '#f_turn'].forEach(s => $(s).addEventListener('change', upd));
  $('#f_year').onchange = () => { O.year = +$('#f_year').value || y; O.wageUp = +minUp(O.year).toFixed(2); RENDER.fc(); }; $('#f_price').onchange = upd;
  host.querySelectorAll('tr[data-site]').forEach(tr => tr.onclick = () => { UI.site = tr.dataset.site; saveUI(); V.simB = null; setTab('sim'); });
  const cv = $('#cFc'); if (cv) drawBar(cv, { title: '현재 vs 예상 월 영업이익(원)', labels: rows.map(x => x.P.site.name.slice(0, 6)), bars: [{ name: '현재', data: rows.map(x => Math.max(0, x.cur)), color: '#9AA3B2' }, { name: `${O.year}년 예상`, data: rows.map(x => Math.max(0, x.op)), color: '#2A44D4' }], line: { name: '예상 이익률', data: rows.map(x => x.opR), color: '#C0392B', unit: '%' } });
};

/* =====================================================================
 * 🖨 보고서 출력
 * ===================================================================== */
RENDER.report = function renderReport() {
  const F = UI.F || {}, r = curRange(), host = $('#p-report'), s = curSite(), G = groupPL(r, F);
  const card = (ic, t, d, btns) => `<div class="rcard"><h3>${ic} ${t}</h3><p class="hint">${d}</p><div class="row">${btns}</div></div>`;
  host.innerHTML = filterBar(r) + `<div class="sitebar"><label class="wide">사업장(사업장별 출력물)<select id="rpS"><option value="">사업장을 고르세요</option>${[...activeSiteKeys()].map(k => SITE[k]).filter(x => x && siteOk(x, F)).sort((a, b) => a.name.localeCompare(b.name, 'ko')).map(x => `<option value="${x.key}" ${s && s.key === x.key ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label></div>
  <div class="rgrid">
    ${card('📘', '경영 손익보고서', `${esc(r.label)} · ${esc(F.ou ? ouLabel(F.ou) : '에스텍 그룹 전체')} — 핵심 손익지표 · 사업장별 손익 · 위험 사업장 · 원인 · 개선 현황 · 계약 만료 · 차기 과제 (대표이사 · 지사장 보고용)`, '<button class="btn bw" data-o="mon:docx">Word</button><button class="btn bf" data-o="mon:pdf">PDF</button><button class="btn bp" data-o="mon:pptx">PPT</button>')}
    ${card('🧭', '손익개선 실행계획', `${esc(r.label)} — 사업장 등급 · 처방 · 7대 레버 목표/실현 · 실행 우선순위 · 방안 진행 · 해약 조기경보 · 부가수익 · 영업 기회`, '<button class="btn bw" data-o="plan:docx">Word</button><button class="btn bf" data-o="plan:pdf">PDF</button><button class="btn bp" data-o="plan:pptx">PPT</button>')}
    ${card('🏢', '사업장 손익 명세서', '선택한 사업장의 기간 손익 · 견적 대비 · 항목별 내역 · 월별 추이 · 경보 · 원인', '<button class="btn bw" data-o="site:docx">Word</button><button class="btn bf" data-o="site:pdf">PDF</button>')}
    ${card('🤝', '재계약 협상 자료', '선택한 사업장의 원가 변동(최저임금 · 4대보험 요율) · 필요 인상률 · 근거 — 고객사 협의용(내부 이익률은 숨김 선택)', '<button class="btn bw" data-o="neg:docx">Word</button><button class="btn bf" data-o="neg:pdf">PDF</button><label class="row" style="font-size:12.5px"><input type="checkbox" id="rpHide" checked> 내부 이익률 숨김</label>')}
    ${card('📊', '사업장별 손익표 (엑셀)', `${esc(r.label)} 사업장별 매출 · 원가 항목 · 공헌이익 · 간접비 · 영업이익 · KPI · 분류 + 월별 추이 시트`, '<button class="btn bx" data-o="xl:pl">엑셀</button>')}
    ${card('🎯', '손익개선 실적 (엑셀)', '개선과제 · 담당 · 일정 · 목표 · 실제 개선액 · 달성률 · 연간 환산 · 증빙', '<button class="btn bx" data-o="xl:task">엑셀</button>')}
    ${card('📚', '방안 · 영업 수익화 (엑셀)', '방안 40가지 진행 · 레버 목표 · 부가수익 기록 · 영업 기회 파이프라인', '<button class="btn bx" data-o="xl:plan">엑셀</button>')}
    ${card('⚠', '위험 사업장 · 누수 목록 (엑셀)', '적자 · D · C등급 사업장과 처방 · 원인, 해약 조기경보, 매출 · 비용 누수 기록', '<button class="btn bx" data-o="xl:risk">엑셀</button>')}
  </div>
  <p class="hint">Word는 에스텍 표준 머리글(「The Best Choice」) · 바닥글(쪽번호 · 제작자 서명)을 씁니다. 금액은 부가세 제외 · ${G.T.ohEst ? '간접비 일부는 추정 배부값입니다.' : '간접비는 입력값 배부입니다.'} 공개 저장소에는 실제 고객사 손익을 넣지 않으며, 예시 자료는 가상 사업장입니다.</p>`;
  bindFilterBar(host, RENDER.report);
  $('#rpS').onchange = e => { UI.site = e.target.value; saveUI(); };
  host.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
    const [k, fm] = b.dataset.o.split(':'), key = $('#rpS').value;
    if (['site', 'neg'].includes(k) && !key) return toast('사업장을 먼저 고르세요');
    if (k === 'mon') return outMonthly(r, F, fm);
    if (k === 'site') return outSitePl(key, r, fm);
    if (k === 'neg') return outNego(key, fm, $('#rpHide').checked);
    if (k === 'plan') return outPlan(r, F, fm);
    if (k === 'xl') return fm === 'pl' ? outPlXlsx(r, F) : fm === 'task' ? outTaskXlsx(F) : fm === 'plan' ? outPlanXlsx(r, F) : outRiskXlsx(r, F);
  });
};

/* =====================================================================
 * ⚙ 사업장 · 설정 — 사업장 · 요율 마스터 · 경보 기준 · 간접비 · 공유 서버 · 백업
 * ===================================================================== */
RENDER.set = function renderSet() {
  const host = $('#p-set'), s = curSite(), c = (s && PF.cfg[s.key]) || {}, t = TH(), S = SETV();
  const years = [...new Set(Object.keys(RATE_BASE).concat(Object.keys(PF.rate)).concat([String(kstNow().getFullYear() + 1)]))].sort();
  host.innerHTML = siteBarHtml() + `<div class="two">
  <div>${s ? `<div class="card" style="--c:#0B1F8A"><h2>🏢 사업장 설정 — ${esc(s.name)}</h2><div class="body">
    <div class="field"><label>업종(여러 개 선택)</label><div class="chips">${Object.entries(JOBS).map(([k, j]) => `<button type="button" class="chip g" data-sj="${k}" aria-pressed="${s.jobs.includes(k)}">${j.ic} ${j.n}</button>`).join('')}</div></div>
    <div class="field"><label>소속 회사 · 조직 (통합관리 시스템 「회사·조직」 표)</label><select id="sOu" data-outree>${ouOptions(siteOu(s), '조직을 고르세요')}</select></div>
    <div class="grid2"><div class="field"><label>총 인원(목록 값 대신)</label><input type="number" id="sTot" min="0" value="${esc(c.total || '')}" placeholder="${s.total || ''}"></div><div class="field"><label>고객사(계약 상대) 회사명</label><input id="sCC" value="${esc((c.client || {}).co || s.name)}"></div></div>
    <label class="row" style="font-size:13px;margin:6px 0"><input type="checkbox" id="sOn" ${c.on ? 'checked' : ''}> 손익 자료가 없어도 관리 대상 사업장으로 표시</label>
    <div class="mrow"><button class="btn pri" id="sSave">💾 설정 저장</button></div>
  </div></div>` : needSite('사업장을 고르면 업종 · 소속 조직을 설정합니다.')}
  <div class="card" style="--c:#1B7A34"><h2>➕ 목록에 없는 사업장 추가</h2><div class="body">
    <div class="grid2"><div class="field"><label>사업장명</label><input id="aName"></div><div class="field"><label>업종</label><select id="aJob">${jobOptions('sec', '')}</select></div></div>
    <div class="field"><label>소속 회사 · 조직</label><select id="aOu" data-outree>${ouOptions(UI.F.ou || '', '조직을 고르세요')}</select></div>
    <div class="mrow"><button class="btn" id="aAdd">추가</button></div>
  </div></div>
  <div class="card" style="--c:#E8750A"><h2>🚦 경보 기준 · 간접비 추정 <span class="r">초기 제안값 — 3개월 자료 후 조정</span></h2><div class="body">
    <div class="grid">${Object.entries(TH_N).map(([k, n]) => `<div class="field"><label>${esc(n)}</label>${numIn('th_' + k, t[k], { dg: 1 })}</div>`).join('')}</div>
    <div class="grid"><div class="field"><label>간접비 미입력 달 추정 배부율(매출 %)</label>${numIn('st_ohRate', S.ohRate, { dg: 2 })}</div><div class="field"><label>기본 배부 기준</label><select id="st_ohBasis"><option value="rev" ${S.ohBasis !== 'heads' ? 'selected' : ''}>매출액 비율</option><option value="heads" ${S.ohBasis === 'heads' ? 'selected' : ''}>투입 인원 비율</option></select></div><div class="field"><label>기본 월 유급시간(1인)</label>${numIn('st_hours', S.hours)}</div></div>
    <div class="mrow"><button class="btn" id="thReset">기본값으로</button><button class="btn pri" id="thSave">💾 기준 저장</button></div>
  </div></div></div>
  <div>
  <div class="card" style="--c:#7A2E8E"><h2>📜 요율 마스터 <span class="r">사업주 부담 % · 연도별 · 견적시스템과 같은 기준</span></h2><div class="body">
    <div class="tblw"><table class="t"><thead><tr><th>항목</th>${years.map(y => `<th>${y}</th>`).join('')}</tr></thead><tbody>
    ${Object.entries(RATE_N).map(([k, [n, u]]) => `<tr><td>${esc(n)} <span class="mini">${u}</span></td>${years.map(y => `<td><input type="text" inputmode="decimal" data-rate="${y}|${k}" value="${rateOf(+y)[k]}" style="width:86px;text-align:right${PF.rate[y] && PF.rate[y][k] != null ? ';background:#FFF4D6' : ''}"></td>`).join('')}</tr>`).join('')}
    <tr class="tot"><td>법정부담 합계(%)</td>${years.map(y => `<td class="n">${nf(legPct(rateOf(+y)), 3)}</td>`).join('')}</tr></tbody></table></div>
    <div class="mrow"><button class="btn" id="rtReset">기본값으로</button><button class="btn pri" id="rtSave">💾 요율 저장</button></div>
    <p class="hint">2026년 최저임금 10,320원 · 2027년 10,700원(고용노동부 고시) · 건강보험 2027년 7.19% 동결 · 장기요양 2027년 소득 대비 0.9994% · 국민연금 2027년 10%(사업주 5%)로 넣었습니다. 고용보험 · 산재(업종 요율)는 사업장 실제 요율로 고치세요. 노란 칸 = 직접 고친 값.</p>
  </div></div>
  <div class="card" style="--c:#0E7C86"><h2>🔗 연동 · 공유 서버</h2><div class="body">
    <p class="hint" style="margin-top:0">${renderShareStateText()}</p>
    <div class="row"><button class="btn" id="shPush">☁ 이 기기 자료 올리기</button><button class="btn" id="shPull">☁ 서버 자료 받기(올해)</button></div>
    <div class="tblw" style="margin-top:10px"><table class="t" style="min-width:0"><thead><tr><th>연동 프로그램</th><th>주고받는 것</th></tr></thead><tbody>
      <tr><td>근태관리</td><td>실근무 · 연장 · 야간 · 휴일 시간 · 결원 · 대근 → 인건비 · 인력 지표(ams_roster)</td></tr>
      <tr><td>사업장 지도</td><td>사업장 · 인원 현황 · 회사 · 조직 코드(공통 기준정보)</td></tr>
      <tr><td>용역인력 견적 · 단기 견적</td><td>계약단가 · 견적 원가 → 계약(견적) 대비 분석 · 같은 요율 마스터</td></tr>
      <tr><td>업무량 기반 산정(WBE)</td><td>적정 인원 → 충원율 · 인력 재배치 검토</td></tr>
      <tr><td>Complaint 대응 · 안전보건 관리</td><td>클레임 · 페널티 · 사고 · 산재 비용 → 리스크 · 손실</td></tr>
      <tr><td>성과관리 · 제안서 제작</td><td>월간 손익 지표(pf_kpi) → 지사 · 담당 KPI · 재계약 인상 근거</td></tr>
    </tbody></table></div>
  </div></div>
  <div class="card" style="--c:#C0392B"><h2>💾 백업 · 예시 자료</h2><div class="body">
    <p class="hint" style="margin-top:0">이 기기 저장량 ${nf(storeBytes() / 1024, 0)} KB · 사업장 ${nf(activeSiteKeys().size)}곳 · 월 손익 ${nf(Object.keys(PF.m).length)}건 · 계약 ${nf(Object.keys(PF.ct).length)}건 · 과제 ${nf(Object.keys(PF.task).length)}건</p>
    <div class="row"><button class="btn" id="bkOut">⬇ 백업 파일 받기</button><label class="btn">⬆ 백업 파일 복원<input type="file" id="bkIn" accept=".json,application/json" hidden></label></div>
    <div class="row" style="margin-top:8px"><button class="btn" id="dmIn">🧪 예시 자료 넣기</button><button class="btn warn" id="dmOut">예시 자료 지우기</button></div>
    <p class="hint">예시 자료는 「예시 ○○」 가상 사업장 4곳에만 들어가며 공유 서버에 올라가지 않습니다. 공개 저장소에는 실제 고객사 손익 · 계약금액을 넣지 않습니다.</p>
  </div></div></div></div>`;
  bindSiteBar(host, RENDER.set); bindNums(host);
  if (s) {
    const jobs = new Set(s.jobs); host.querySelectorAll('[data-sj]').forEach(b => b.onclick = () => { const k = b.dataset.sj; jobs.has(k) ? jobs.delete(k) : jobs.add(k); b.setAttribute('aria-pressed', String(jobs.has(k))); });
    $('#sSave').onclick = () => {
      if (!jobs.size) return toast('업종을 하나 이상 고르세요');
      PF.cfg[s.key] = Object.assign({}, c, { ou: $('#sOu').value || c.ou || '', jobs: [...jobs], total: +$('#sTot').value || 0, on: $('#sOn').checked, client: Object.assign({}, c.client || {}, { co: $('#sCC').value.trim() }) });
      savePF(); queueShare('cfg_' + s.key); buildSites(); toast('사업장 설정을 저장했습니다'); RENDER.set();
    };
  }
  $('#aAdd').onclick = () => { const n = $('#aName').value.trim(); if (!n) return toast('사업장명을 넣으세요'); const key = 'u' + uid(), ou = $('#aOu').value; if (!ou) return toast('소속 회사 · 조직을 고르세요'); const co = ouCompany(ou), ch = ouChain(ou), br = (co && co.id === 'O01' && ch.find(o => o.kind === '지사')) ? ch.find(o => o.kind === '지사').name.replace('지사', '') : '';
    PF.usites.push({ key, name: n, org: co && co.id === 'O01' ? 'best' : 'u', orgN: co ? co.name : '', br, ou, ind: indOf(n, ''), jobs: [$('#aJob').value] }); PF.cfg[key] = { on: true, ou }; savePF(); buildSites(); UI.site = key; saveUI(); toast('사업장을 추가했습니다'); RENDER.set(); };
  $('#thSave').onclick = () => { const th = {}; Object.keys(TH_N).forEach(k => { const v = numV($('#th_' + k).value); if (v !== TH_BASE[k]) th[k] = v; }); PF.th = th; PF.set = Object.assign({}, PF.set, { ohRate: numV($('#st_ohRate').value), ohBasis: $('#st_ohBasis').value, hours: numV($('#st_hours').value) || 209 }); savePF(); renderAll(); toast('경보 기준을 저장했습니다'); };
  $('#thReset').onclick = () => { PF.th = {}; PF.set = {}; savePF(); renderAll(); toast('기본값으로 되돌렸습니다'); };
  $('#rtSave').onclick = () => { const rt = {}; host.querySelectorAll('[data-rate]').forEach(i => { const [y, k] = i.dataset.rate.split('|'), v = numV(i.value), b = (RATE_BASE[y] || {})[k]; if (b == null || Math.abs(v - b) > 1e-9) (rt[y] = rt[y] || {})[k] = v; }); PF.rate = rt; savePF(); renderAll(); toast('요율 마스터를 저장했습니다'); };
  $('#rtReset').onclick = () => { if (confirmBox('직접 고친 요율을 모두 기본값으로 되돌립니다.')) { PF.rate = {}; savePF(); renderAll(); } };
  $('#shPush').onclick = async () => { if (!sbClient()) return toast('로그인한 뒤 올릴 수 있습니다'); busy(true, '올리는 중…'); await pushAllShare(); busy(false); toast(SHARE.ok ? '공유 서버에 올렸습니다' : '공유 서버가 아직 준비되지 않았습니다'); RENDER.set(); };
  $('#shPull').onclick = async () => { const y = kstNow().getFullYear(); const n = await pullShare(`${y - 1}-12`, `${y}-12`); if (n) { renderAll(); toast(`${n}건을 받았습니다`); } };
  $('#bkOut').onclick = () => download(new Blob([JSON.stringify(PF)], { type: 'application/json' }), `${fileStamp()}_에스텍_손익관리_백업.json`);
  $('#bkIn').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const o = JSON.parse(await f.text()); if (!o || !o.m || !o.ct) throw 0; if (!confirmBox('백업 파일로 바꿉니다. 지금 이 기기의 자료는 덮어씁니다. 계속할까요?')) return; PF = Object.assign(PF, o); savePF(); renderAll(); toast('복원했습니다'); } catch (er) { toast('손익관리 백업 파일이 아닙니다'); } };
  $('#dmIn').onclick = () => { loadDemo(); renderAll(); toast('예시 자료를 넣었습니다'); };
  $('#dmOut').onclick = () => { clearDemo(); renderAll(); toast('예시 자료를 지웠습니다'); };
};
function renderShareStateText() { const sb = sbClient(); return !sb ? '로그인 전 — 자료는 이 기기에 저장됩니다. 통합관리 시스템과 같은 아이디로 로그인하면 여러 기기 · 회사 공유 서버에 저장됩니다.' : SHARE.ok === false ? '로그인됨 — 공유 서버 SQL(server/supabase_stpf.sql)이 아직 실행되지 않아 이 기기 + 계정 동기화로 저장합니다.' : '로그인됨 — 손익 자료가 회사 공유 서버(pf_records)에 함께 저장됩니다.'; }
