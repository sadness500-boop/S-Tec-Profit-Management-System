/* =====================================================================
 * S-Tec Profit Management System — 화면 ①
 *  공통(사업장 선택 · 기간 · 금액 입력) · 📊 통합 손익 대시보드 · 시작
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const V = { siteQ: '', ym: '', taskF: '', simA: null, simB: null, fc: null, leakSite: '' };

/*VIEWS_COMMON*/

/* ---------- 공통: 금액 입력 · 표시 ---------- */
const numV = s => { const v = String(s ?? '').replace(/[^0-9.\-]/g, ''); return v === '' || v === '-' ? 0 : +v; };
function numIn(id, v, o = {}) { return `<input type="text" inputmode="decimal" class="num${o.cls ? ' ' + o.cls : ''}" id="${id}" data-num value="${v ? nf(v, o.dg || 0) : ''}" placeholder="${o.ph || '0'}" ${o.ro ? 'readonly' : ''} style="text-align:right">`; }
function bindNums(root) {
  root.querySelectorAll('[data-num]').forEach(el => {
    el.addEventListener('focus', () => { el.value = el.value.replace(/,/g, ''); el.select && el.select(); });
    el.addEventListener('blur', () => { const n = numV(el.value); el.value = el.value.trim() === '' ? '' : nf(n, 2); });
  });
}
const gradeRange = k => { const t = TH(); return k === 'loss' ? '영업이익 0 미만' : k === 'D' ? `이익률 ${t.gD}% 미만` : k === 'C' ? `이익률 ${t.gD}~${t.gC}%` : k === 'B' ? `이익률 ${t.gC}~${t.gB}%` : k === 'A' ? `이익률 ${t.gB}% 이상` : '-'; };
const clsPill = c => { const x = CLASS[c] || CLASS.none; return `<span class="pill" style="--c:${x.c}">${x.n}</span>`; };
const pctC = v => v == null ? '-' : `<b style="color:${v < 0 ? '#C0392B' : 'inherit'}">${pct(v)}</b>`;
const manC = v => `<span style="color:${v < 0 ? '#C0392B' : 'inherit'}">${man(v)}</span>`;
const wonC = v => `<span style="color:${v < 0 ? '#C0392B' : 'inherit'}">${won(v)}</span>`;
const flagHtml = (fl, n = 3) => fl.slice(0, n).map(f => `<span class="pill" style="--c:${f.lv > 1 ? '#C0392B' : '#D98E04'}">${esc(f.n)} ${esc(f.v)}</span>`).join(' ') || '<span class="mini">-</span>';
const rateBar = v => v == null ? '<span class="mini">-</span>' : `<div style="display:flex;gap:6px;align-items:center"><div class="bar" style="flex:1"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></div><b style="font-size:12px;min-width:44px;text-align:right">${nf(v, 0)}%</b></div>`;
/* 기간 · 조직 · 업종 필터(대시보드 · 인력 · 적자 · 보고서 공용) */
function filterBar(r, o = {}) {
  const F = UI.F || {}, per = [['m', '월간'], ['q', '분기'], ['h', '반기'], ['y', '연간']];
  return `<div class="filters">
    <label class="per">기간<div class="chips">${per.map(([k, n]) => `<button class="chip" data-per="${k}" aria-pressed="${(UI.per || 'm') === k}">${n}</button>`).join('')}</div></label>
    <label class="per">기준<div class="nav"><button class="btn sm" data-nav="-1">◀</button><b style="padding:6px 4px;font-size:13px">${esc(r.label)}</b><button class="btn sm" data-nav="1">▶</button><button class="btn sm" data-nav="0">최근 마감월</button></div></label>
    <label style="flex:3 1 280px">회사 · 조직<select data-f="ou" data-outree>${ouOptions(F.ou || '')}</select></label>
    <label>업종<select data-f="job">${jobOptions(F.job || '')}</select></label>${o.extra || ''}
  </div>`;
}
function curRange() { return periodRange(UI.per || 'm', UI.ref || (defaultYm() + '-01')); }
function bindFilterBar(host, rerender) {
  const r = curRange();
  host.querySelectorAll('[data-per]').forEach(b => b.onclick = () => { UI.per = b.dataset.per; saveUI(); rerender(); });
  host.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => { const n = +b.dataset.nav; UI.ref = n ? shiftRange(r, n).from : ''; saveUI(); rerender(); });
  host.querySelectorAll('[data-f]').forEach(el => el.onchange = () => { UI.F = Object.assign({}, UI.F, { [el.dataset.f]: el.value }); if (el.dataset.f === 'ou') { UI.F.org = ''; UI.F.br = ''; } saveUI(); rerender(); });
  host.querySelectorAll('select[data-outree]').forEach(ouTreeMount);
}
function demoBanner(G) { return G.T.live ? '' : `<div class="sbn">아직 손익을 입력한 사업장이 없습니다. 「🏢 사업장 손익」에서 사업장과 월을 골라 매출 · 원가를 넣으면 여기에 손익이 나타납니다. 화면을 먼저 보려면 <button class="btn sm" data-demo>🧪 예시 자료 넣기</button> (가상 사업장 4곳 · 12개월 · 언제든 지움)</div>`; }
function bindDemo(host) { host.querySelectorAll('[data-demo]').forEach(b => b.onclick = () => { loadDemo(); renderAll(); toast('예시 자료를 넣었습니다 — 「⚙ 사업장·설정」에서 지울 수 있습니다'); }); }

const RENDER = {};
/* v1.3.0 메뉴 — 조직 손익 · 사업장 손익(단가표 · 원가 / 월 손익 직접 입력) · 조직 설정 · 설정 */
const TABS = ['easy', 'org', 'uc', 'site', 'ous', 'set'], TAB_ON = { site: 'uc' };
function setTab(t) {
  if (!TABS.includes(t) || !RENDER[t]) t = 'easy';
  if (['org', 'uc', 'site', 'ous'].includes(t) && !UI.full) { UI.full = true; }
  UI.tab = t; saveUI(); { const nv = document.querySelector('nav.tabs'); if (nv) nv.classList.toggle('full', !!UI.full); document.body.classList.toggle('ezmode', !UI.full); }
  $$('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === (TAB_ON[t] || t))));
  $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + t));
  RENDER[t]();
  $$('#p-' + t + ' select[data-outree]').forEach(ouTreeMount);
}
function renderAll() { buildSites(); CALC.clear(); renderHeroStats(); setTab(UI.full ? (UI.tab || 'easy') : (['easy', 'set'].includes(UI.tab) ? UI.tab : 'easy')); }
function renderHeroStats() {
  if (typeof aggSites !== 'function') return;
  const u = myUnit(), ym = defaultYm(), A = aggSites(uSites(u), ym), M = A.M, C = A.C, mo = +ym.slice(5);
  const set = (id, v) => { const el = $('#' + id); if (el) el.textContent = v; };
  set('stUnit', uShort(u)); set('stRev', M.n ? man(M.price) : '-'); set('stRev2', M.n ? `${ymLabel(ym)} · 사업장 ${nf(M.n)}곳` : '단가표 등록 전');
  set('stOp', M.n ? man(M.cost) : '-'); set('stOp2', M.n ? `직접 ${man(M.dir)} · 간접 ${man(M.ind)}` : '');
  set('stLoss', M.n ? man(M.pl) : '-'); set('stLoss2', M.n ? `손익률 ${pct(plR(M))}` : '');
  set('stImp', C.n ? man(C.pl) : '-'); set('stImp2', C.n ? `1~${mo}월 누계 · ${pct(plR(C))}` : '');
}

/* =====================================================================
 * 📊 통합 손익 대시보드
 * ===================================================================== */
RENDER.dash = function renderDash() {
  const F = UI.F || {}, r = curRange(), G = groupPL(r, F), T = G.T, host = $('#p-dash'), t = TH();
  const rows = G.rows.filter(P => P.months).sort((a, b) => (a.opR ?? 999) - (b.opR ?? 999));
  const alerts = ctAlerts(F, 120).slice(0, 8);
  const tk = Object.values(PF.task).filter(x => x.st !== 'drop' && (!x.site || siteOk(SITE[x.site], F)));
  const tkAct = tk.filter(x => ['done', 'verified'].includes(x.st)).reduce((a, x) => a + (+x.actual || 0), 0), tkTg = tk.reduce((a, x) => a + (+x.target || 0), 0);
  const ew = ewAlerts(F), ad = addonSum(r, F), gl = GOAL();
  host.innerHTML = filterBar(r) + demoBanner(G) + `
  <div class="kpis">
    <div class="kpi spi"><small>영업이익률 (간접비 배부 후)</small><b>${T.live ? pct(T.opR) : '-'}</b><span>영업이익 ${won(T.op)}${T.ohEst ? ' · 간접비 일부 추정' : ''}</span></div>
    <div class="kpi" style="--c:#0B1F8A"><small>총매출</small><b>${man(T.rev)}</b><span>${nf(T.live)}곳 · 기본 도급비 ${man(T.G.rev.base || 0)}</span></div>
    <div class="kpi" style="--c:#1B7A34"><small>사업장 공헌이익</small><b>${man(T.cm)}</b><span>공헌이익률 ${pct(T.cmR)}</span></div>
    <div class="kpi" style="--c:#7A2E8E"><small>인건비율 (인건비+법정부담)</small><b>${pct(T.laborR)}</b><span>견적 대비 원가 ${T.estDiff == null ? '-' : (T.estDiff > 0 ? '+' : '') + pct(T.estDiff)}</span></div>
    <div class="kpi" style="--c:#C0392B"><small>적자 · D등급 사업장</small><b>${nf(T.cnt.loss)} · ${nf(T.cnt.D)}</b><span>적자 비율 ${pct(T.lossR)} · C ${nf(T.cnt.C)} · B ${nf(T.cnt.B)} · A ${nf(T.cnt.A)}</span></div>
    <div class="kpi" style="--c:#E8750A"><small>손익개선 실현액(월)</small><b>${man(tkAct)}</b><span>목표 ${man(tkTg)} · 달성률 ${pct(tkTg ? tkAct / tkTg * 100 : null)}</span></div>
  </div>
  <div class="two">
    <div class="card" style="--c:#0B1F8A"><h2>🏢 사업장별 손익 <span class="r">${esc(r.label)} · 이익률 낮은 순 · 행을 누르면 그 사업장 손익으로 이동</span></h2><div class="body">
      ${rows.length ? `<div class="tblw"><table class="t" style="min-width:900px"><thead><tr><th>사업장</th><th>분류</th><th>매출</th><th>직접원가</th><th>공헌이익</th><th>간접비</th><th>영업이익</th><th>이익률</th><th>견적 대비</th><th>경보</th></tr></thead><tbody>
      ${rows.map(P => `<tr class="clk${P.cls === 'loss' ? ' od' : ''}" data-site="${P.key}"><td style="min-width:170px"><b>${esc(P.site.name)}</b> ${siteBadge(P.site)}<br><span class="mini">${P.site.jobs.map(j => JOBS[j] ? JOBS[j].s : j).join('·')} · ${nf(P.months)}개월${P.closed ? ` · 마감 ${P.closed}` : ''}</span></td>
        <td class="c">${clsPill(P.cls)}</td><td class="n">${man(P.rev)}</td><td class="n">${man(P.direct)}</td><td class="n">${man(P.cm)}</td><td class="n">${man(P.oh)}${P.ohEst ? '<span class="mini">추정</span>' : ''}</td><td class="n">${manC(P.op)}</td><td class="n">${pctC(P.opR)}</td>
        <td class="n">${P.estDiff == null ? '-' : `<span style="color:${P.estDiff > t.estUp ? '#C0392B' : 'inherit'}">${P.estDiff > 0 ? '+' : ''}${pct(P.estDiff)}</span>`}</td><td style="min-width:180px">${flagHtml(kpiFlags(P).filter(f => !/적자|이익률/.test(f.n)), 2)}</td></tr>`).join('')}
      <tr class="tot"><td>합계 ${nf(rows.length)}곳</td><td></td><td class="n">${man(T.rev)}</td><td class="n">${man(T.direct)}</td><td class="n">${man(T.cm)}</td><td class="n">${man(T.oh)}</td><td class="n">${manC(T.op)}</td><td class="n">${pctC(T.opR)}</td><td class="n">${T.estDiff == null ? '-' : pct(T.estDiff)}</td><td></td></tr>
      </tbody></table></div>` : '<div class="empty">이 기간에 손익을 입력한 사업장이 없습니다</div>'}
      <div class="chartbox" style="height:240px;margin-top:12px"><canvas id="cTrend"></canvas></div>
      <p class="hint">금액 단위: 만원(표) · 원(합계 카드). 매출은 부가세 제외 · 간접비는 「🧾 비용·간접비」에서 입력한 지사 · 본사 비용을 배부 기준으로 나눈 값이며, 입력하지 않은 달은 매출의 ${nf(SETV().ohRate, 1)}%로 추정합니다.</p>
    </div></div>
    <div>
      <div class="card" style="--c:#C0392B"><h2>🚦 사업장 등급 A~D <span class="r">사업장 이익률(간접비 배부 후) 기준</span></h2><div class="body">
        <div class="cards2">${CLS_KEYS.map(k => `<div class="ritem" style="--c:${CLASS[k].c}"><div class="rh"><b>${CLASS[k].n}</b><span class="pill" style="--c:${CLASS[k].c}">${nf(T.cnt[k])}곳</span></div><div class="mini">${gradeRange(k)} — ${esc(CLASS[k].act)}</div></div>`).join('')}</div>
        <p class="hint">기준값은 예시입니다. 실제 지사 자료를 3개월 쌓은 뒤 「⚙ 설정 › 경보 기준」에서 조정하세요.</p>
      </div></div>
      <div class="card" style="--c:#2F6FD0"><h2>🧩 원가 구성 <span class="r">${esc(r.label)}</span></h2><div class="body"><div class="chartbox" style="height:210px"><canvas id="cMix"></canvas></div></div></div>
      <div class="card" style="--c:#E8750A"><h2>📅 계약 만료 · 재계약 <span class="r">120일 이내</span></h2><div class="body">
        ${alerts.length ? `<div class="acts">${alerts.map(a => { const P = plRange(a.s.key, { from: addYm(defaultYm(), -2) + '-01', to: periodRange('m', defaultYm() + '-01').to }); return `<div class="act ${a.left < 0 ? 'over' : a.left <= 60 ? 'soon' : ''}"><span class="pill" style="--c:${a.left < 0 ? '#C0392B' : a.left <= 60 ? '#E8750A' : '#2F6FD0'}">${a.left < 0 ? '만료' : 'D-' + a.left}</span><div class="t">${esc(a.s.name)}<small>${fmtDs(a.c.end)} 만료 · ${esc((CT_ST[a.c.st] || CT_ST.active)[0])} · 최근 3개월 이익률 ${pct(P.opR)} · 인상조항 ${esc(ESC_K[a.c.esc] || '-')}</small></div><button class="btn sm" data-sim="${a.s.key}">🧮 인상률</button></div>`; }).join('')}</div>` : '<div class="empty">120일 안에 끝나는 계약이 없습니다</div>'}
      </div></div>
      <div class="card" style="--c:#B3261E"><h2>🚨 해약 조기경보 · 정례 면담 <span class="r">신호 ${t.ew}개 이상 → 지사장 방문 · 면담 ${t.meetDays}일 주기</span></h2><div class="body">
        ${ew.length ? `<div class="acts">${ew.slice(0, 6).map(a => `<div class="act ${a.visit ? 'over' : a.n ? 'soon' : ''}"><span class="pill" style="--c:${a.visit ? '#B3261E' : a.n ? '#E8590C' : '#9AA3B2'}">${a.visit ? '방문' : a.n ? '신호 ' + a.n : '면담'}</span><div><b>${esc(a.s.name)}</b><div class="mini">${a.sig.length ? esc(a.sig.join(' · ')) : ''}${a.sig.length ? ' · ' : ''}${a.meet == null ? '정례 면담 기록 없음' : `마지막 면담 ${nf(a.meet)}일 전`}</div></div><button class="btn sm" data-ew="${a.s.key}">📑 점검</button></div>`).join('')}</div>` : '<div class="empty">조기경보 신호가 없습니다</div>'}
        <p class="hint">신호: ${EW_SIGNALS.map(x => x[1]).join(' · ')} — 「📑 계약·매출」에서 사업장마다 체크합니다.</p>
      </div></div>
      <div class="card" style="--c:#0E7C86"><h2>🏦 현금흐름 · 개선 · 부가수익</h2><div class="body">
        <ul class="hl"><li>월말 미수금 잔액 합계 <b>${won(T.hr.ar)}</b> · 평균 회수기간 <b>${T.dso == null ? '-' : nf(T.dso) + '일'}</b>${T.dso != null && T.dso > t.dso ? ' — 기준 초과' : ''}</li>${T.hr.ar30 || T.hr.ar60 ? `<li>연체 미수금(5-9) — 30일 이상 <b>${won(T.hr.ar30)}</b> · 60일 이상 <b style="color:#B3261E">${won(T.hr.ar60)}</b>(지사장 회수)</li>` : ''}
        <li>부가수익(${esc(r.label)}) <b>${won(ad.tot)}</b>${gl.addonTotal ? ` · 월 목표 ${won(gl.addonTotal)} 대비 ${pct(ad.tot / Math.max(1, ad.months) / gl.addonTotal * 100)}` : ''}</li>
        <li>손익개선 과제 ${nf(tk.length)}건 · 목표 월 ${won(tkTg)} · 실현 월 ${won(tkAct)} (연 환산 ${won(tkAct * 12)})</li>
        <li>인상 반영률(계약 인상률 ÷ 최저임금 인상률) 평균 <b>${pct(T.raiseR)}</b></li></ul>
        <div class="row" style="margin-top:8px"><button class="btn sm" data-go2="improve">🎯 개선과제</button><button class="btn sm" data-go2="loss">⚠ 적자 원인</button><button class="btn sm" data-go2="fc">🔮 내년 예측</button><button class="btn sm" data-go2="plan">🧭 개선 방안</button><button class="btn sm" data-go2="sales">💼 영업 수익화</button></div>
      </div></div>
    </div>
  </div>`;
  bindFilterBar(host, RENDER.dash); bindDemo(host);
  host.querySelectorAll('tr[data-site]').forEach(tr => tr.onclick = () => { UI.site = tr.dataset.site; saveUI(); setTab('site'); });
  host.querySelectorAll('[data-go2]').forEach(b => b.onclick = () => setTab(b.dataset.go2));
  host.querySelectorAll('[data-ew]').forEach(b => b.onclick = () => { UI.site = b.dataset.ew; saveUI(); setTab('ct'); });
  host.querySelectorAll('[data-sim]').forEach(b => b.onclick = () => { UI.site = b.dataset.sim; saveUI(); setTab('sim'); });
  drawCharts(); pushKpi(r);
};
const mixData = G => [['직접인건비', G.lab, '#1B7A34'], ['법정부담·충당', G.leg, '#7A2E8E'], ['현장 운영비', G.opx, '#E8750A'], ['리스크·손실', G.risk, '#C0392B'], ['간접비', G.oh, '#2F6FD0'], ['영업이익', Math.max(0, G.op), '#0B1F8A']].filter(x => x[1] > 0).map(([n, v, c]) => ({ n, v, c }));
function drawCharts() {
  const cv = $('#cTrend'); if (cv && cv.offsetParent) {
    const F = UI.F || {}, end = (UI.ref || defaultYm()).slice(0, 7), tr = trend(F, 12, end);
    drawBar(cv, { title: '최근 12개월 — 매출 · 직접원가(원) · 영업이익률(%)', labels: tr.map(x => ymShort(x.ym)), bars: [{ name: '매출', data: tr.map(x => x.rev), color: '#2A44D4' }, { name: '직접원가', data: tr.map(x => x.direct), color: '#9AA3B2' }], line: { name: '영업이익률', data: tr.map(x => x.live ? x.opR : null), color: '#E8750A', unit: '%' } });
  }
  const cm = $('#cMix'); if (cm && cm.offsetParent) {
    const G = groupPL(curRange(), UI.F || {}).T;
    drawDonut(cm, { data: mixData(G), centerSub: '매출 대비' });
  }
  if (window.drawSiteChart) drawSiteChart();
}

/* =====================================================================
 * 시작
 * ===================================================================== */
async function buildSignature(date) {
  try {
    const ff = new FontFace('DancingSig', `url(data:font/woff2;base64,${ASSET.dancing})`); await ff.load(); document.fonts.add(ff);
    const base = await loadImg(ASSET.sigBase);
    const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const txt = `${M[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`, S = 4, cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    ctx.font = `${72 * S}px DancingSig`; const tw = ctx.measureText(txt).width / S, W = Math.ceil(1389 + tw + 24), H = 210;
    cv.width = W * S; cv.height = H * S; ctx.drawImage(base, 0, 0, base.width * S, base.height * S);
    ctx.font = `${72 * S}px DancingSig`; ctx.fillStyle = '#8A1C34'; ctx.fillText(txt, 1389 * S, 138 * S);
    const out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(cv, 0, 0, W, H);
    VS.sig = out.toDataURL('image/png'); VS.sigPx = W;
  } catch (e) { VS.sig = ASSET.sigBase; VS.sigPx = 1860; }
}
const VS = { sig: '', sigPx: 1860 };
function isAdminUser() { const p = window.STPF_AUTH && STPF_AUTH.profile; return !!(p && ['owner', 'admin'].includes(p.role)); }
function openGuide() { return openManual('user'); }
async function init() {
  $('#appIcon').src = ASSET.icon; $('#gateLogo').src = ASSET.icon; $('#heroImg').src = ASSET.heroAnim || ASSET.hero; $('#mainIc').src = ASSET.icon;
  $('#ver').textContent = APP.version;
  $('#mgrCard').onclick = openMgr; $('#qrCard').onclick = openQR; $('#refCard').onclick = openRef; $('#btnGuide').onclick = e => { e.preventDefault(); openGuide(); };
  $$('[data-theme-set]').forEach(b => b.onclick = () => applyTheme(b.dataset.themeSet));
  $$('.tabs button[data-tab]').forEach(b => b.onclick = () => setTab(b.dataset.tab));
  { const tf = $('#tabFull'); if (tf) tf.onclick = () => { UI.full = !UI.full; saveUI(); if (!UI.full && !['easy', 'set'].includes(UI.tab)) setTab('easy'); else { document.querySelector('nav.tabs').classList.toggle('full', !!UI.full); document.body.classList.toggle('ezmode', !UI.full); } }; }
  $$('[data-go]').forEach(b => b.onclick = () => { setTab(b.dataset.go); $('.tabs').scrollIntoView({ behavior: 'smooth' }); });
  if (!UI.F || typeof UI.F !== 'object') UI.F = {};
  applyTheme(UI.theme); renderHeader(); showGate(); renderAll(); renderShareState();
  window.addEventListener('app-access', () => renderAll());
  const ouGo = () => ouRefresh().then(ch => { if (ch) { renderAll(); toast(`에스텍 그룹 회사 · 조직 ${OU.length}개를 최신으로 반영했습니다`); } });
  setTimeout(ouGo, 1500); setTimeout(ouGo, 8000);
  window.addEventListener('resize', () => { clearTimeout(V.rt); V.rt = setTimeout(drawCharts, 200); });
  setInterval(() => { renderShareState(); if (SHARE.ok == null && sbClient()) flushShare(); }, 15000);
  await buildSignature(kstNow()); $('#sigImg').src = VS.sig;
}
window.addEventListener('DOMContentLoaded', init);
