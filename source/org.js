/* =====================================================================
 * S-Tec Profit Management System — 조직 손익 (v1.3.0)
 *  · 손익의 기본 = 사업장: 확정된 「단가」 − 실제 「원가」 = 「손익」(월 · 1월부터 누계)
 *  · 조직 단위로 합계 — 에스텍 그룹 › 회사 › 본부 › 지사 › 권역 › 사업장 · 기타 지정
 *  · 권역 · 기타 지정은 사용자가 만드는 조직(공유 서버 kind 'grp')
 *  · 조직 단위 보고서 — PDF · Word · PPT
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const LEVELS = [['co', '회사'], ['hq', '본부'], ['br', '지사'], ['zone', '권역'], ['site', '사업장'], ['etc', '기타 지정']];
const LV_N = Object.fromEntries(LEVELS);
const LV_KIND = { co: ['회사'], hq: ['본부', '부문', '사업부'], br: ['지사', '센터', '팀', '파트', '실', '연구소'] };
const LV_IC = { all: '🌐', co: '🏛', hq: '🏢', br: '🏬', zone: '🗺', site: '📍', etc: '🏷' };
const OGV = { u: null, ym: '', lv: '' };

/* ---------- 사용자 지정 조직(권역 · 기타 지정) ---------- */
const grpList = type => Object.values(PF.grp || {}).filter(g => !type || g.type === type).sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ko'));
const lvOfKind = kind => Object.keys(LV_KIND).find(k => LV_KIND[k].includes(kind)) || 'br';

/* ---------- 조직 단위 { t:'all'|'ou'|'grp'|'site', id } ---------- */
const uKey = u => !u || u.t === 'all' ? 'all' : u.t + ':' + u.id;
function uParse(k) { if (!k || k === 'all') return { t: 'all', id: '' }; const i = k.indexOf(':'); return { t: k.slice(0, i), id: k.slice(i + 1) }; }
function uValid(u) { return u && (u.t === 'all' || (u.t === 'ou' && OU_ID[u.id]) || (u.t === 'grp' && PF.grp[u.id]) || (u.t === 'site' && SITE[u.id])); }
function uLevel(u) { if (!u || u.t === 'all') return 'all'; if (u.t === 'site') return 'site'; if (u.t === 'grp') return PF.grp[u.id].type; const o = OU_ID[u.id]; return o.kind === '그룹' ? 'all' : lvOfKind(o.kind); }
function uName(u) {
  if (!u || u.t === 'all') return '에스텍 그룹 전체';
  if (u.t === 'ou') return ouLabel(u.id) || (OU_ID[u.id] || {}).name || '조직';
  if (u.t === 'grp') { const g = PF.grp[u.id]; return g ? (g.parent && OU_ID[g.parent] ? ouLabel(g.parent) + ' ' : '') + g.name : '지정 조직'; }
  return (SITE[u.id] || {}).name || '사업장';
}
const uShort = u => !u || u.t === 'all' ? '에스텍 그룹 전체' : u.t === 'ou' ? (OU_ID[u.id] || {}).name : u.t === 'grp' ? (PF.grp[u.id] || {}).name : (SITE[u.id] || {}).name;
function uSites(u) {
  if (!u || u.t === 'all') return SITE_LIST.slice();
  if (u.t === 'ou') return SITE_LIST.filter(s => ouUnder(siteOu(s), u.id));
  if (u.t === 'grp') { const g = PF.grp[u.id]; return g ? (g.sites || []).map(k => SITE[k]).filter(Boolean) : []; }
  return SITE[u.id] ? [SITE[u.id]] : [];
}
/* 사업장이 어떤 단위(수준)에 속하는지 — 여러 개(기타 지정)일 수 있음 */
function siteGroups(s, lv) {
  if (lv === 'site') return [{ k: 'site:' + s.key, n: s.name, u: { t: 'site', id: s.key } }];
  if (lv === 'zone' || lv === 'etc') { const gs = grpList(lv).filter(g => (g.sites || []).includes(s.key)); return gs.length ? gs.map(g => ({ k: 'grp:' + g.id, n: g.name, u: { t: 'grp', id: g.id } })) : [{ k: '-', n: `(${LV_N[lv]} 미지정)`, u: null }]; }
  const ch = ouChain(siteOu(s)).slice().reverse(), o = ch.find(x => (LV_KIND[lv] || []).includes(x.kind));
  return o ? [{ k: 'ou:' + o.id, n: lv === 'co' ? o.name : ouLabel(o.id) || o.name, u: { t: 'ou', id: o.id } }] : [{ k: '-', n: `(${LV_N[lv]} 없음)`, u: null }];
}
/* 단위 아래로 펼칠 기본 수준 */
function nextLevel(u) { const l = uLevel(u); return { all: 'co', co: 'br', hq: 'br', br: grpList('zone').some(g => u && g.parent === u.id) ? 'zone' : 'site', zone: 'site', etc: 'site', site: 'site' }[l] || 'site'; }

/* ---------- 사업장 × 월 — 단가 · 원가 · 손익 ---------- */
function siteMon(key, ym) {
  const ck = 'sm|' + key + '|' + ym; if (CALC.has(ck)) return CALC.get(ck);
  let r = null; const R = siteCost(key, ym);
  if (R) r = { src: 'uc', price: R.revA, priceC: R.revC, cost: R.costA, costC: R.costC, pl: R.revA - R.costA, plC: R.mgmtC, imp: R.improve, dir: R.G.dir.a, ind: R.G.ind.a, heads: R.actHeads };
  else { const m = PF.m[mid(key, ym)]; if (m) { const p = revOf(m), c = directOf(m); r = { src: 'm', price: p, priceC: p, cost: c, costC: c, pl: p - c, plC: p - c, imp: 0, dir: gsum(m, 'lab'), ind: gsum(m, 'leg') + gsum(m, 'opx') + gsum(m, 'risk'), heads: +(m.hr || {}).heads || 0 }; } }
  CALC.set(ck, r); return r;
}
const Z = () => ({ price: 0, cost: 0, pl: 0, priceC: 0, costC: 0, plC: 0, imp: 0, dir: 0, ind: 0, heads: 0, n: 0, uc: 0 });
function addTo(a, r) { if (!r) return a; ['price', 'cost', 'pl', 'priceC', 'costC', 'plC', 'imp', 'dir', 'ind', 'heads'].forEach(k => a[k] += +r[k] || 0); a.n++; if (r.src === 'uc') a.uc++; return a; }
/* 사업장 묶음 — 이 달 · 1월~이 달 누계 · 월별 */
function aggSites(sites, ym) {
  const y = ym.slice(0, 4), now = ymOf(today()), M = Z(), C = Z(), months = [];
  let cum = 0, cumC = 0;
  for (let m = 1; m <= 12; m++) {
    const k = `${y}-${pad(m)}`, A = Z(); if (k <= now) sites.forEach(s => addTo(A, siteMon(s.key, k)));
    cum += A.pl; cumC += A.plC; months.push({ ym: k, A, cum, cumC, has: A.n > 0, inR: k <= ym });
    if (k <= ym) { ['price', 'cost', 'pl', 'priceC', 'costC', 'plC', 'imp', 'dir', 'ind'].forEach(f => C[f] += A[f]); C.n = Math.max(C.n, A.n); C.uc = Math.max(C.uc, A.uc); }
    if (k === ym) Object.assign(M, A);
  }
  const live = sites.filter(s => months.some(x => x.inR && siteMon(s.key, x.ym)));
  return { M, C, months, sites, live, nSites: sites.length };
}
const plR = a => a.price ? a.pl / a.price * 100 : null;
/* 수준별 묶음 표 */
function aggBy(u, lv, ym) {
  const sites = uSites(u), map = new Map();
  sites.forEach(s => siteGroups(s, lv).forEach(g => { if (!map.has(g.k)) map.set(g.k, { k: g.k, n: g.n, u: g.u, sites: [] }); map.get(g.k).sites.push(s); }));
  const all = [...map.values()].map(x => Object.assign(x, { A: aggSites(x.sites, ym) })), live = all.filter(x => x.A.live.length);
  aggBy.hidden = all.length - live.length;
  return live
    .sort((a, b) => (a.k === '-') - (b.k === '-') || (b.A.C.price - a.A.C.price) || a.n.localeCompare(b.n, 'ko'));
}

/* ---------- 조직 고르기 ---------- */
function unitOptions(sel) {
  const cnt = {}; SITE_LIST.forEach(s => ouChain(siteOu(s)).forEach(o => cnt[o.id] = (cnt[o.id] || 0) + 1));
  const ous = OU.filter(o => cnt[o.id] && o.kind !== '그룹');
  const grpOpt = (lv) => ous.filter(o => (LV_KIND[lv] || []).includes(o.kind)).map(o => `<option value="ou:${o.id}" ${sel === 'ou:' + o.id ? 'selected' : ''}>${esc(ouLabel(o.id) || o.name)} (${cnt[o.id]})</option>`).join('');
  const act = activeSiteKeys(), live = SITE_LIST.filter(s => act.has(s.key) || upList(s.key).length).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  return `<option value="all" ${sel === 'all' ? 'selected' : ''}>🌐 에스텍 그룹 전체 (${SITE_LIST.length})</option>
    ${['co', 'hq', 'br'].map(lv => { const h = grpOpt(lv); return h ? `<optgroup label="${LV_IC[lv]} ${LV_N[lv]}">${h}</optgroup>` : ''; }).join('')}
    ${['zone', 'etc'].map(lv => { const g = grpList(lv); return g.length ? `<optgroup label="${LV_IC[lv]} ${LV_N[lv]}">${g.map(x => `<option value="grp:${x.id}" ${sel === 'grp:' + x.id ? 'selected' : ''}>${esc(uName({ t: 'grp', id: x.id }))} (${(x.sites || []).length})</option>`).join('')}</optgroup>` : ''; }).join('')}
    ${live.length ? `<optgroup label="📍 사업장(손익 자료 있음)">${live.map(s => `<option value="site:${s.key}" ${sel === 'site:' + s.key ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</optgroup>` : ''}`;
}
function myUnit() { const u = UI.myUnit ? uParse(UI.myUnit) : { t: 'all', id: '' }; return uValid(u) ? u : { t: 'all', id: '' }; }
function crumbs(u) {
  const out = [{ u: { t: 'all', id: '' }, n: '에스텍 그룹' }];
  if (!u || u.t === 'all') return out;
  const chainOf = id => ouChain(id).filter(o => o.kind !== '그룹').map(o => ({ u: { t: 'ou', id: o.id }, n: o.name }));
  if (u.t === 'ou') return out.concat(chainOf(u.id));
  if (u.t === 'grp') { const g = PF.grp[u.id]; return out.concat(g && g.parent ? chainOf(g.parent) : [], [{ u, n: (g || {}).name }]); }
  const s = SITE[u.id]; const z = grpList('zone').find(g => (g.sites || []).includes(u.id));
  return out.concat(chainOf(siteOu(s)), z ? [{ u: { t: 'grp', id: z.id }, n: z.name }] : [], [{ u, n: s.name }]);
}

/* =====================================================================
 * 📊 조직 손익
 * ===================================================================== */
RENDER.org = function renderOrg() {
  const host = $('#p-org');
  if (!OGV.u || !uValid(OGV.u)) OGV.u = myUnit();
  if (!OGV.ym) OGV.ym = defaultYm();
  const u = OGV.u, ym = OGV.ym, lv = OGV.lv && LV_N[OGV.lv] ? OGV.lv : nextLevel(u), A = aggSites(uSites(u), ym), rows = aggBy(u, lv, ym), M = A.M, C = A.C, mo = +ym.slice(5), y = ym.slice(0, 4);
  const mx = Math.max(1, ...A.months.map(x => Math.abs(x.cum)));
  const kpi = (t, v, sub, c, big, vc) => `<div class="kpi${big ? ' spi' : ''}" style="--c:${c}"><small>${t}</small><b${vc ? ` style="color:${vc}"` : ''}>${v}</b><span>${sub}</span></div>`;
  host.innerHTML = `
  <div class="orgbar">
    <div class="crumb">${crumbs(u).map((c, i, L) => i < L.length - 1 ? `<a href="#" data-cu="${uKey(c.u)}">${esc(c.n)}</a> ›` : `<b>${esc(c.n)}</b>`).join(' ')}</div>
    <div class="row" style="gap:6px;flex-wrap:wrap">
      <label class="mini" style="display:flex;gap:6px;align-items:center;white-space:nowrap">관리 조직 <select id="ogU" style="min-width:260px">${unitOptions(uKey(u))}</select></label>
      ${uKey(u) !== uKey(myUnit()) ? `<button class="btn sm" id="ogMy">⭐ 내 조직(${esc(uShort(myUnit()))})</button>` : '<span class="pill" style="--c:#E8750A">⭐ 내 관리 조직</span>'}
      ${u.t === 'site' ? '<button class="btn sm pri" id="ogSite">🏢 사업장 단가표 · 원가 열기</button>' : ''}
      <button class="btn sm" data-om="-1">◀</button><input type="month" id="ogYm" value="${ym}" style="width:150px"><button class="btn sm" data-om="1">▶</button>
    </div>
  </div>
  <div class="lvchips"><span class="mini">합계 단위 —</span>${LEVELS.map(([k, n]) => `<button class="chip" data-lv="${k}" aria-pressed="${k === lv}">${LV_IC[k]} ${n}</button>`).join('')}</div>
  <div class="kpis">
    ${kpi(`${mo}월 단가 합계`, man(M.price), `사업장 ${nf(M.n)}곳 · 단가표 ${nf(M.uc)}곳`, '#0B1F8A', 1)}
    ${kpi(`${mo}월 원가 합계`, man(M.cost), `직접비 ${man(M.dir)} · 간접비 ${man(M.ind)}`, '#7A2E8E')}
    ${kpi(`${mo}월 손익`, man(M.pl), `손익률 ${pct(plR(M))} · 단가표 대비 ${M.imp >= 0 ? '+' : ''}${man(M.imp)}`, M.pl < 0 ? '#C0392B' : '#1B7A34', 0, M.pl < 0 ? '#C0392B' : '')}
    ${kpi(`${y}년 1~${mo}월 누계 손익`, man(C.pl), `단가 ${man(C.price)} − 원가 ${man(C.cost)} · ${pct(plR(C))}`, '#E8750A', 0, C.pl < 0 ? '#C0392B' : '')}
  </div>
  <div class="rptbar"><b>🖨 ${esc(uShort(u))} 보고서</b> <span class="mini">${y}년 ${mo}월 · 1~${mo}월 누계 · ${LV_N[lv]}별</span>
    <button class="btn sm bf" data-or="pdf">📕 PDF</button><button class="btn sm bw" data-or="docx">📘 Word</button><button class="btn sm bp" data-or="pptx">📙 PPT</button></div>
  <div class="card" style="--c:#0B1F8A"><h2>${LV_IC[lv]} ${LV_N[lv]}별 단가 · 원가 · 손익 <span class="r">행을 누르면 그 조직으로 · ${mo}월과 1~${mo}월 누계 · <a href="#" data-or="xlsx">표 자료 엑셀</a></span></h2><div class="body">
    <div class="tblw"><table class="t" style="min-width:1080px"><thead><tr><th rowspan="2">${LV_N[lv]}</th><th rowspan="2">사업장</th><th colspan="4">${mo}월</th><th colspan="4">1~${mo}월 누계</th></tr>
      <tr><th>단가</th><th>원가</th><th>손익</th><th>손익률</th><th>단가</th><th>원가</th><th>손익</th><th>손익률</th></tr></thead><tbody>
    ${rows.map(x => `<tr class="${x.u ? 'clk' : ''}" ${x.u ? `data-cu="${uKey(x.u)}"` : ''}><td><b>${esc(x.n)}</b></td><td class="c">${nf(x.A.live.length)}<span class="mini">/ ${nf(x.sites.length)}</span></td>
      <td class="n">${man(x.A.M.price)}</td><td class="n">${man(x.A.M.cost)}</td><td class="n">${manC(x.A.M.pl)}</td><td class="n">${pctC(plR(x.A.M))}</td>
      <td class="n">${man(x.A.C.price)}</td><td class="n">${man(x.A.C.cost)}</td><td class="n"><b>${manC(x.A.C.pl)}</b></td><td class="n">${pctC(plR(x.A.C))}</td></tr>`).join('') || `<tr><td colspan="10" class="empty">이 조직에 손익 자료가 있는 사업장이 없습니다 — 「🏢 사업장 손익」에서 단가표를 넣으세요</td></tr>`}
    ${rows.length ? `<tr class="tot"><td>합계</td><td class="c">${nf(A.live.length)}<span class="mini">/ ${nf(A.nSites)}</span></td><td class="n">${man(M.price)}</td><td class="n">${man(M.cost)}</td><td class="n">${manC(M.pl)}</td><td class="n">${pctC(plR(M))}</td><td class="n">${man(C.price)}</td><td class="n">${man(C.cost)}</td><td class="n">${manC(C.pl)}</td><td class="n">${pctC(plR(C))}</td></tr>` : ''}
    </tbody></table></div>
    ${aggBy.hidden ? `<p class="hint">손익 자료가 없는 ${LV_N[lv]} ${aggBy.hidden}개는 숨겼습니다.</p>` : ''}${lv === 'etc' && !grpList('etc').length ? '<p class="hint">「기타 지정」 조직이 아직 없습니다 — 「🗂 조직 설정」에서 만드세요.</p>' : ''}${lv === 'zone' && !grpList('zone').length ? '<p class="hint">권역이 아직 없습니다 — 「🗂 조직 설정」에서 지사 아래 권역을 만드세요.</p>' : ''}
  </div></div>
  <div class="card" style="--c:#2F6FD0"><h2>🗓 ${y}년 월별 단가 · 원가 · 손익 누계 <span class="r">${esc(uShort(u))} · 행을 누르면 그 달</span></h2><div class="body">
    <div class="tblw"><table class="t" style="min-width:900px"><thead><tr><th>월</th><th>사업장</th><th>단가</th><th>원가</th><th>손익</th><th>손익률</th><th>누계 손익</th><th style="min-width:160px"></th><th>단가표 대비</th></tr></thead><tbody>
    ${A.months.map(x => x.has ? `<tr class="clk" data-oym="${x.ym}" ${x.ym === ym ? 'style="outline:2px solid #2F6FD0"' : ''}><td>${+x.ym.slice(5)}월</td><td class="c">${nf(x.A.n)}</td><td class="n">${man(x.A.price)}</td><td class="n">${man(x.A.cost)}</td><td class="n">${manC(x.A.pl)}</td><td class="n">${pctC(plR(x.A))}</td><td class="n"><b>${manC(x.cum)}</b></td><td><div class="lvbar" style="--c:${x.cum < 0 ? '#C0392B' : '#1B7A34'}"><i style="width:${Math.min(100, Math.abs(x.cum) / mx * 100)}%"></i></div></td><td class="n">${x.A.uc ? `<b style="color:${x.A.imp < 0 ? '#C0392B' : '#1B7A34'}">${x.A.imp > 0 ? '+' : ''}${man(x.A.imp)}</b>` : '-'}</td></tr>`
      : `<tr style="opacity:.45"><td>${+x.ym.slice(5)}월</td><td colspan="8" class="mini">${x.ym > ymOf(today()) ? '아직 오지 않은 달' : '자료 없음'}</td></tr>`).join('')}
    </tbody></table></div>
    <p class="hint">단가 = 사업장 단가표의 월 계약 단가(+ 추가 청구 · 정산), 원가 = 단가표 항목별 실제 적용원가(근무자 명부 · 회사 요율 · 이 달 수기 입력 반영), 손익 = 단가 − 원가. 단가표가 없는 사업장은 「월 손익 직접 입력」 값(매출 − 직접원가)을 씁니다.</p>
  </div></div>`;
  const go = u2 => { OGV.u = u2; OGV.lv = ''; RENDER.org(); };
  $('#ogU').onchange = e => go(uParse(e.target.value));
  if ($('#ogMy')) $('#ogMy').onclick = () => go(myUnit());
  host.querySelectorAll('[data-om]').forEach(b => b.onclick = () => { OGV.ym = addYm(ym, +b.dataset.om); RENDER.org(); });
  $('#ogYm').onchange = e => { if (e.target.value) { OGV.ym = e.target.value; RENDER.org(); } };
  host.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { OGV.lv = b.dataset.lv; RENDER.org(); });
  host.querySelectorAll('[data-cu]').forEach(el => el.onclick = e => { e.preventDefault(); const u2 = uParse(el.dataset.cu); if (u2.t === 'site') { UI.site = u2.id; saveUI(); UCV.ym = ym; setTab('uc'); return; } go(u2); });
  if ($('#ogSite')) $('#ogSite').onclick = () => { UI.site = u.id; saveUI(); UCV.ym = ym; setTab('uc'); };
  host.querySelectorAll('[data-oym]').forEach(tr => tr.onclick = () => { OGV.ym = tr.dataset.oym; RENDER.org(); });
  host.querySelectorAll('[data-or]').forEach(b => b.onclick = e => { e.preventDefault(); outOrg(u, ym, lv, b.dataset.or); });
};

/* =====================================================================
 * 🗂 조직 설정 — 내 관리 조직 · 권역 · 기타 지정 · 회사별 요율
 * ===================================================================== */
RENDER.ous = function renderOus() {
  const host = $('#p-ous'), mu = myUnit();
  const grpTable = type => { const L = grpList(type); return L.length ? `<div class="tblw"><table class="t"><thead><tr><th>${LV_N[type]}</th>${type === 'zone' ? '<th>상위 조직</th>' : ''}<th>사업장</th><th>사업장 이름</th><th></th></tr></thead><tbody>
    ${L.map(g => `<tr><td><b>${esc(g.name)}</b></td>${type === 'zone' ? `<td>${esc(g.parent ? ouLabel(g.parent) : '-')}</td>` : ''}<td class="c">${nf((g.sites || []).length)}곳</td><td class="mini">${(g.sites || []).map(k => (SITE[k] || {}).name).filter(Boolean).slice(0, 8).map(esc).join(' · ')}${(g.sites || []).length > 8 ? ' …' : ''}</td><td style="white-space:nowrap"><button class="btn sm" data-gv="${g.id}">📊</button> <button class="btn sm" data-ge="${g.id}">✏</button> <button class="btn sm" data-gd="${g.id}">🗑</button></td></tr>`).join('')}
    </tbody></table></div>` : `<div class="empty">${LV_N[type]} 조직이 없습니다</div>`; };
  host.innerHTML = `
  <div class="card" style="--c:#E8750A"><h2>⭐ 내 관리 조직 <span class="r">「📊 조직 손익」 · 메인화면 숫자가 이 조직으로 열립니다(이 기기)</span></h2><div class="body">
    <div class="row" style="gap:8px;flex-wrap:wrap"><select id="ouMy" style="min-width:320px">${unitOptions(uKey(mu))}</select><button class="btn pri" id="ouMySave">💾 저장</button></div>
    <p class="hint">회사 · 본부 · 지사는 통합관리 시스템 「회사 · 조직」 표를 따릅니다(사업장 소속은 「⚙ 설정 › 사업장 정보」). 권역 · 기타 지정은 아래에서 직접 만듭니다.</p>
  </div></div>
  <div class="card" style="--c:#0E7C86"><h2>🗺 권역 <span class="r">지사 아래 사업장을 지역별로 묶음 — 예: 울산 권역 · 부산 권역</span></h2><div class="body">
    <div class="mrow" style="justify-content:flex-start;margin:0 0 8px"><button class="btn sm pri" data-gn="zone">➕ 권역 만들기</button></div>${grpTable('zone')}
  </div></div>
  <div class="card" style="--c:#7A2E8E"><h2>🏷 기타 지정 <span class="r">조직과 상관없이 고른 사업장 묶음 — 예: 재계약 대상 · 집중관리 · 신규 수주</span></h2><div class="body">
    <div class="mrow" style="justify-content:flex-start;margin:0 0 8px"><button class="btn sm pri" data-gn="etc">➕ 기타 지정 만들기</button></div>${grpTable('etc')}
  </div></div>
  ${ucRateHtml()}`;
  bindUCRate(host, RENDER.ous);
  $('#ouMySave').onclick = () => { UI.myUnit = $('#ouMy').value; saveUI(); OGV.u = null; renderHeroStats(); toast(`내 관리 조직: ${uName(myUnit())}`); RENDER.ous(); };
  host.querySelectorAll('[data-gn]').forEach(b => b.onclick = () => grpEdit(null, b.dataset.gn));
  host.querySelectorAll('[data-ge]').forEach(b => b.onclick = () => grpEdit(PF.grp[b.dataset.ge]));
  host.querySelectorAll('[data-gd]').forEach(b => b.onclick = () => { const g = PF.grp[b.dataset.gd]; if (g && confirmBox(`「${g.name}」을(를) 지웁니다. 사업장 손익 자료는 그대로입니다.`)) { delRec('grp', g.id); RENDER.ous(); } });
  host.querySelectorAll('[data-gv]').forEach(b => b.onclick = () => { OGV.u = { t: 'grp', id: b.dataset.gv }; OGV.lv = 'site'; setTab('org'); });
};
function grpEdit(g, type) {
  const x = g || { id: 'grp_' + uid(), type, name: '', parent: type === 'zone' ? (myUnit().t === 'ou' ? myUnit().id : '') : '', sites: [] };
  const brs = OU.filter(o => LV_KIND.br.concat(LV_KIND.hq).includes(o.kind) && SITE_LIST.some(s => ouUnder(siteOu(s), o.id)));
  const md = openModal(`<h2>${LV_IC[x.type]} ${LV_N[x.type]} ${g ? '고치기' : '만들기'}</h2><div class="sub">${x.type === 'zone' ? '상위 지사를 고르면 그 지사 사업장만 보입니다.' : '어느 조직의 사업장이든 고를 수 있습니다.'}</div>
    <div class="grid2"><div class="field"><label>이름</label><input id="gN" value="${esc(x.name)}" placeholder="${x.type === 'zone' ? '예: 울산 권역' : '예: 2027 재계약 대상'}"></div>
    ${x.type === 'zone' ? `<div class="field"><label>상위 조직(지사 · 본부)</label><select id="gP"><option value="">선택</option>${brs.map(o => `<option value="${o.id}" ${x.parent === o.id ? 'selected' : ''}>${esc(ouLabel(o.id))}</option>`).join('')}</select></div>` : `<div class="field"><label>사업장 찾기</label><input id="gQ" placeholder="이름 일부"></div>`}</div>
    <div class="row" style="gap:6px;margin:4px 0"><button class="btn sm" id="gAll">모두 선택</button><button class="btn sm" id="gNone">모두 해제</button><span class="mini" id="gCnt"></span></div>
    <div id="gList" style="max-height:46vh;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:6px 10px"></div>
    <div class="mrow"><button class="btn" data-x>닫기</button><button class="btn pri" id="gOk">💾 저장</button></div>`, null, true);
  const sel = new Set(x.sites || []);
  const draw = () => {
    const p = md.querySelector('#gP') ? md.querySelector('#gP').value : '', q = md.querySelector('#gQ') ? md.querySelector('#gQ').value.trim() : '';
    const L = SITE_LIST.filter(s => (x.type !== 'zone' || (p && ouUnder(siteOu(s), p))) && (!q || s.name.includes(q))).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    md.querySelector('#gList').innerHTML = L.length ? L.map(s => `<label style="display:flex;gap:8px;align-items:center;padding:3px 0"><input type="checkbox" data-gs="${s.key}" ${sel.has(s.key) ? 'checked' : ''}> ${esc(s.name)} <span class="mini">${esc(siteOrgLabel(s))}</span></label>`).join('') : `<div class="empty">${x.type === 'zone' ? '상위 조직을 고르세요' : '사업장이 없습니다'}</div>`;
    md.querySelectorAll('[data-gs]').forEach(c => c.onchange = () => { c.checked ? sel.add(c.dataset.gs) : sel.delete(c.dataset.gs); cnt(); });
    md.querySelector('#gAll').onclick = () => { L.forEach(s => sel.add(s.key)); draw(); }; md.querySelector('#gNone').onclick = () => { L.forEach(s => sel.delete(s.key)); draw(); };
    cnt();
  };
  const cnt = () => md.querySelector('#gCnt').textContent = `${sel.size}곳 선택`;
  if (md.querySelector('#gP')) md.querySelector('#gP').onchange = draw; if (md.querySelector('#gQ')) md.querySelector('#gQ').oninput = draw;
  draw(); md.querySelector('[data-x]').onclick = closeModal;
  md.querySelector('#gOk').onclick = () => {
    const name = md.querySelector('#gN').value.trim(); if (!name) return toast('이름을 넣으세요');
    const parent = md.querySelector('#gP') ? md.querySelector('#gP').value : ''; if (x.type === 'zone' && !parent) return toast('상위 조직을 고르세요');
    const sites = [...sel].filter(k => SITE[k] && (x.type !== 'zone' || ouUnder(siteOu(SITE[k]), parent)));
    if (!sites.length) return toast('사업장을 하나 이상 고르세요');
    putRec('grp', Object.assign({}, x, { name, parent, sites })); closeModal(); toast(`${LV_N[x.type]} 「${name}」 저장 — 사업장 ${sites.length}곳`); RENDER.ous();
  };
}

/* =====================================================================
 * 조직 단위 보고서 — PDF · Word · PPT
 * ===================================================================== */
function orgData(u, ym, lv) {
  const A = aggSites(uSites(u), ym), rows = aggBy(u, lv, ym), mo = +ym.slice(5), y = ym.slice(0, 4);
  const sites = A.live.map(s => ({ s, A: aggSites([s], ym), src: (siteMon(s.key, ym) || {}).src || '' })).sort((a, b) => a.A.C.pl - b.A.C.pl);
  return { u, ym, lv, A, rows, sites, mo, y, name: uName(u), short: uShort(u), label: `${y}년 ${mo}월 · 1~${mo}월 누계` };
}
const plLine = a => [wn(a.price), wn(a.cost), wn(a.pl), pct(plR(a))];
/* 보고서 표는 만원 단위(반올림) */
const wm = v => (v < 0 ? '−' : '') + nf(Math.round(Math.abs(+v || 0) / 1e4));
const plM = a => [wm(a.price), wm(a.cost), wm(a.pl), pct(plR(a))];
const brOf = s => { const o = ouChain(siteOu(s)).slice().reverse().find(x => LV_KIND.br.includes(x.kind) || LV_KIND.hq.includes(x.kind)); return o ? o.name : ''; };
/* 주요 사항 — 숫자에서 자동으로 */
function orgPoints(D) {
  const { A, mo } = D, C = A.C, M = A.M, P = [], S = D.sites;
  P.push(`1~${mo}월 누계 손익 ${man(C.pl)}(손익률 ${pct(plR(C))}) — 단가 ${man(C.price)} 대비 원가 ${man(C.cost)}.`);
  const prev = A.months.filter(x => x.has && x.ym < D.ym).pop();
  if (prev) { const d = plR(M) - plR(prev.A); P.push(`${mo}월 손익률 ${pct(plR(M))} — 전월(${pct(plR(prev.A))}) 대비 ${d >= 0 ? '+' : ''}${d.toFixed(1)}%p.`); }
  const loss = S.filter(x => x.A.C.pl < 0); P.push(loss.length ? `누계 적자 사업장 ${loss.length}곳: ${loss.slice(0, 5).map(x => `${x.s.name}(${man(x.A.C.pl)})`).join(' · ')} — 원가 항목 점검 · 재계약 단가 조정 우선.` : '누계 적자 사업장 없음.');
  if (S.length > 1) { const b = S.slice().sort((a, c) => (plR(c.A.C) || -99) - (plR(a.A.C) || -99)); P.push(`손익률 최고 ${b[0].s.name}(${pct(plR(b[0].A.C))}) · 최저 ${b[b.length - 1].s.name}(${pct(plR(b[b.length - 1].A.C))}).`); }
  const uc = S.filter(x => x.src === 'uc').sort((a, c) => c.A.C.imp - a.A.C.imp);
  if (uc.length) P.push(`단가표 대비 원가 차이(누계) ${C.imp >= 0 ? '+' : ''}${man(C.imp)} — 가장 많이 남긴 곳 ${uc[0].s.name}(${uc[0].A.C.imp >= 0 ? '+' : ''}${man(uc[0].A.C.imp)}).`);
  const noUc = A.live.length - M.uc; if (noUc > 0) P.push(`단가표 미등록 ${noUc}곳은 월 손익 직접 입력 값으로 집계 — 단가표 등록 시 원가 항목별 분석 가능.`);
  return P;
}
function orgBlocks(D) {
  const { A, mo } = D, M = A.M, C = A.C, mi = A.months.filter(x => x.has && x.inR);
  return [{ k: 'title', t: `${D.short} 손익 보고서`, approval: APPROVAL, sub: `${D.name} · ${D.label} · 사업장 단가 − 원가 = 손익` },
    { k: 'info', rows: [['보고 조직', D.name, '기준', D.label], ['사업장', `손익 자료 ${A.live.length}곳 / 소속 ${A.nSites}곳 (단가표 ${M.uc}곳)`, '작성', `${whoAmI() || '-'} · ${fmtDs(kstNow())}`]] },
    { k: 'box', title: '요약', items: [`${mo}월 — 단가 ${man(M.price)} · 원가 ${man(M.cost)} · 손익 ${man(M.pl)} (손익률 ${pct(plR(M))})`, `1~${mo}월 누계 — 단가 ${man(C.price)} · 원가 ${man(C.cost)} · 손익 ${man(C.pl)} (손익률 ${pct(plR(C))})`, `원가 구성(누계) — 직접비 ${man(C.dir)}(${pct(C.cost ? C.dir / C.cost * 100 : null)}) · 간접비 ${man(C.ind)}`, `단가표 대비 원가 차이(누계) ${C.imp >= 0 ? '+' : ''}${man(C.imp)} — + 는 단가표보다 덜 든 원가`] },
    { k: 'h', t: '1. 주요 사항' }, { k: 'bullets', items: orgPoints(D) },
    { k: 'h', t: `2. ${D.y}년 월별 단가 · 원가 · 손익 누계` },
    { k: 'img', src: chartPng('bar', { title: `${D.short} — 월 단가 · 원가(원)`, labels: mi.map(x => +x.ym.slice(5) + '월'), bars: [{ name: '단가', data: mi.map(x => x.A.price), color: '#2A44D4' }, { name: '원가', data: mi.map(x => x.A.cost), color: '#9AA3B2' }] }), wIn: 6.6, ratio: .4 },
    { k: 'p', t: '(단위: 만원)', size: 16, color: C.gray },
    { k: 'table', head: ['월', '사업장', '단가', '원가', '손익', '손익률', '누계 손익'], rows: mi.map(x => [`${+x.ym.slice(5)}월`, `${x.A.n}곳`].concat(plM(x.A), [wm(x.cum)])).concat([{ tot: true, cells: ['누계', `${A.live.length}곳`].concat(plM(C), [wm(C.pl)]) }]), w: [.6, .7, 1.2, 1.2, 1.1, .8, 1.2], align: ['c', 'c', 'r', 'r', 'r', 'r', 'r'] },
    { k: 'h', t: `3. ${LV_N[D.lv]}별 합계` }, { k: 'p', t: '(단위: 만원)', size: 16, color: C.gray },
    { k: 'table', head: [LV_N[D.lv], '곳', `${mo}월 단가`, '원가', '손익', '손익률', '누계 단가', '누계 원가', '누계 손익', '손익률'], rows: D.rows.map(x => [x.n, `${x.A.live.length}`].concat(plM(x.A.M), plM(x.A.C))).concat([{ tot: true, cells: ['합계', `${A.live.length}`].concat(plM(M), plM(C)) }]), w: [1.5, .4, .85, .85, .8, .65, .9, .9, .85, .65], size: 15, align: ['', 'c', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r'] },
    { k: 'h', t: '4. 사업장별 (누계 손익 낮은 순)' }, { k: 'p', t: '(단위: 만원)', size: 16, color: C.gray },
    D.sites.length ? { k: 'table', head: ['사업장', '소속', '기준', '누계 단가', '누계 원가', '누계 손익', '손익률', `${mo}월 손익`], rows: D.sites.map(x => [x.s.name, brOf(x.s), x.src === 'uc' ? '단가표' : '직접'].concat(plM(x.A.C), [wm(x.A.M.pl)])), w: [1.7, 1, .65, 1, 1, .95, .7, .9], size: 15, align: ['', '', 'c', 'r', 'r', 'r', 'r', 'r'] } : { k: 'p', t: '손익 자료가 있는 사업장이 없습니다.' },
    { k: 'p', t: '단가 = 사업장 단가표의 월 계약 단가(+ 추가 청구 · 정산) · 원가 = 단가표 항목별 실제 적용원가(직접비 + 간접비) · 손익 = 단가 − 원가. 금액은 부가세 제외. 단가표가 없는 사업장은 월 손익 직접 입력(매출 − 직접원가)을 씁니다.', size: 16, color: C.gray }];
}
function orgSlides(D) {
  const { A, mo } = D, M = A.M, CC = A.C, S = []; let no = 1;
  S.push([Rc(0, 0, SLW, SLH, '0C2350'), Im(SLW * .5, .4, SLW * .47, SLH - .8, ASSET.hero, { contain: true }), Rc(.7, 1.3, .14, 1.5, C.green), T(1.0, 1.15, 6.4, .5, `${APP.org} · ${D.name}`, { size: 15, color: 'B9C3EC' }),
    T(1.0, 1.65, 6.0, 1.5, `${D.short}\n손익 보고서`, { size: 28, bold: true, color: 'FFFFFF' }), T(1.0, 3.35, 6.2, .5, D.label, { size: 14, color: 'D7DEFF' }),
    Im(1.0, 5.4, 1.15, 1.15, ASSET.icon), T(2.3, 5.5, 5, .5, APP.name, { size: 14, bold: true, color: 'FFFFFF' }), T(2.3, 5.9, 5.2, .5, '사업장 단가 − 원가 = 손익 · 조직별 합계 · 월 누계', { size: 12, color: 'B9C3EC' })]);
  const kp = [[`${mo}월 단가`, mn(M.price), `사업장 ${M.n}곳`, C.navy], [`${mo}월 원가`, mn(M.cost), `직접 ${mn(M.dir)} · 간접 ${mn(M.ind)}`, '7A2E8E'], [`${mo}월 손익`, mn(M.pl), `손익률 ${pct(plR(M))}`, M.pl < 0 ? 'B3261E' : C.green], [`1~${mo}월 누계 손익`, mn(CC.pl), `단가 ${mn(CC.price)} · 원가 ${mn(CC.cost)}`, 'E8750A'], ['단가표 대비(누계)', mn(CC.imp), '+ 는 원가 절감', '2A44D4']];
  const s2 = slideBase('1. 요약 · 월별 손익 누계', ++no, D.label);
  kp.forEach((k, i) => { const x = .45 + i * 2.5; s2.push(Rc(x, 1.15, 2.35, 1.35, i ? 'FFFFFF' : k[3], { line: i ? 'DCE3F3' : undefined, r: .12 }), T(x + .15, 1.2, 2.1, .35, k[0], { size: 11, color: i ? C.gray : 'D7DEFF', bold: true }), T(x + .15, 1.55, 2.1, .5, k[1], { size: 20, bold: true, color: i ? k[3] : 'FFFFFF' }), T(x + .15, 2.05, 2.1, .35, k[2], { size: 10, color: i ? C.gray : 'D7DEFF' })); });
  s2.push(Tb(.45, 2.75, 12.45, tblRows(['월', '사업장', '단가', '원가', '손익', '손익률', '누계 손익'], A.months.filter(x => x.has && x.inR).map(x => [`${+x.ym.slice(5)}월`, `${x.A.n}곳`, mn(x.A.price), mn(x.A.cost), mn(x.A.pl), pct(plR(x.A)), mn(x.cum)])), [1.2, 1.2, 2.2, 2.2, 2.1, 1.4, 2.15], { size: 10 }));
  S.push(s2);
  const s3 = slideBase('2. 주요 사항', ++no, D.label); orgPoints(D).forEach((t, i) => s3.push(Rc(.6, 1.25 + i * .82, .12, .5, i ? C.navy : 'E8750A'), T(.9, 1.2 + i * .82, 11.8, .6, t, { size: 15, color: '1A2340' }))); S.push(s3);
  const chunk = (L, n) => { const o = []; for (let i = 0; i < L.length; i += n) o.push(L.slice(i, i + n)); return o.length ? o : [[]]; };
  const lvRows = D.rows.map(x => [x.n, `${x.A.live.length}`, mn(x.A.M.price), mn(x.A.M.cost), mn(x.A.M.pl), mn(x.A.C.price), mn(x.A.C.cost), mn(x.A.C.pl), pct(plR(x.A.C))]).concat([['합계', `${A.live.length}`, mn(M.price), mn(M.cost), mn(M.pl), mn(CC.price), mn(CC.cost), mn(CC.pl), pct(plR(CC))]]);
  chunk(lvRows, 14).forEach((L, i) => S.push(slideBase(`3. ${LV_N[D.lv]}별 합계${i ? ' (계속)' : ''}`, ++no, D.label).concat([Tb(.45, 1.15, 12.45, tblRows([LV_N[D.lv], '사업장', `${mo}월 단가`, '원가', '손익', '누계 단가', '누계 원가', '누계 손익', '손익률'], L), [2.85, .8, 1.25, 1.25, 1.2, 1.3, 1.3, 1.3, 1.2], { size: 10 })])));
  chunk(D.sites.map(x => [x.s.name, x.src === 'uc' ? '단가표' : '직접', mn(x.A.C.price), mn(x.A.C.cost), mn(x.A.C.pl), pct(plR(x.A.C)), mn(x.A.M.pl)]), 14).forEach((L, i) => S.push(slideBase(`4. 사업장별 — 누계 손익 낮은 순${i ? ' (계속)' : ''}`, ++no, D.label).concat([L.length ? Tb(.45, 1.15, 12.45, tblRows(['사업장', '기준', '누계 단가', '누계 원가', '누계 손익', '손익률', `${mo}월 손익`], L), [3.65, 1, 1.6, 1.6, 1.6, 1.3, 1.7], { size: 10 }) : T(.45, 1.2, 8, .4, '손익 자료가 있는 사업장이 없습니다', { size: 12, color: C.gray })])));
  return S;
}
async function orgXlsx(D) {
  busy(true, '엑셀 만드는 중…');
  try {
    const wb = new ExcelJS.Workbook(), { A, mo } = D, sub = `${D.name} · ${D.label}`;
    const w1 = wb.addWorksheet('월별 누계'); xlTitle(w1, `${D.short} 손익 — ${D.y}년 월별 단가 · 원가 · 손익`, sub, 9); xlHead(w1, 4, ['월', '사업장', '단가', '원가', '손익', '손익률(%)', '누계 손익', '직접비', '간접비']);
    let r = 5; A.months.filter(x => x.has && x.inR).forEach(x => xlRow(w1, r++, [`${+x.ym.slice(5)}월`, x.A.n, x.A.price, x.A.cost, x.A.pl, plR(x.A) == null ? '' : Math.round(plR(x.A) * 10) / 10, x.cum, x.A.dir, x.A.ind]));
    xlRow(w1, r, [`1~${mo}월 누계`, A.live.length, A.C.price, A.C.cost, A.C.pl, plR(A.C) == null ? '' : Math.round(plR(A.C) * 10) / 10, A.C.pl, A.C.dir, A.C.ind], { bold: true });
    w1.columns.forEach((c, i) => { c.width = i < 2 ? 12 : 16; if (i >= 2 && i !== 5) c.numFmt = '#,##0'; });
    const w2 = wb.addWorksheet(`${LV_N[D.lv]}별`); xlTitle(w2, `${LV_N[D.lv]}별 합계`, sub, 10); xlHead(w2, 4, [LV_N[D.lv], '사업장', `${mo}월 단가`, `${mo}월 원가`, `${mo}월 손익`, '손익률(%)', '누계 단가', '누계 원가', '누계 손익', '손익률(%)']);
    r = 5; D.rows.forEach(x => xlRow(w2, r++, [x.n, x.A.live.length, x.A.M.price, x.A.M.cost, x.A.M.pl, plR(x.A.M) == null ? '' : Math.round(plR(x.A.M) * 10) / 10, x.A.C.price, x.A.C.cost, x.A.C.pl, plR(x.A.C) == null ? '' : Math.round(plR(x.A.C) * 10) / 10]));
    xlRow(w2, r, ['합계', A.live.length, A.M.price, A.M.cost, A.M.pl, '', A.C.price, A.C.cost, A.C.pl, ''], { bold: true });
    w2.columns.forEach((c, i) => { c.width = i ? 14 : 30; if (i >= 2 && i !== 5 && i !== 9) c.numFmt = '#,##0'; });
    const w3 = wb.addWorksheet('사업장 상세'); xlTitle(w3, '사업장별 단가 · 원가 · 손익', sub, 11); xlHead(w3, 4, ['사업장', '소속', '기준', `${mo}월 단가`, `${mo}월 원가`, `${mo}월 손익`, '누계 단가', '누계 원가', '누계 손익', '손익률(%)', '단가표 대비(누계)']);
    r = 5; D.sites.forEach(x => xlRow(w3, r++, [x.s.name, siteOrgLabel(x.s), x.src === 'uc' ? '단가표' : '직접입력', x.A.M.price, x.A.M.cost, x.A.M.pl, x.A.C.price, x.A.C.cost, x.A.C.pl, plR(x.A.C) == null ? '' : Math.round(plR(x.A.C) * 10) / 10, x.src === 'uc' ? x.A.C.imp : '']));
    w3.columns.forEach((c, i) => { c.width = i === 0 ? 26 : i === 1 ? 24 : 13; if (i >= 3 && i !== 9) c.numFmt = '#,##0'; });
    const w4 = wb.addWorksheet('사업장×월 손익'); xlTitle(w4, `${D.y}년 사업장 × 월 손익`, sub, 14); xlHead(w4, 4, ['사업장'].concat(A.months.map(x => +x.ym.slice(5) + '월'), ['누계']));
    r = 5; D.sites.forEach(x => xlRow(w4, r++, [x.s.name].concat(x.A.months.map(m => m.has ? m.A.pl : ''), [x.A.C.pl])));
    w4.columns.forEach((c, i) => { c.width = i ? 11 : 26; if (i) c.numFmt = '#,##0'; });
    await xlSave(wb, `${fileStamp()}_${safeName(D.short)}_${D.ym}_조직손익.xlsx`); toast('엑셀을 만들었습니다');
  } catch (e) { console.error(e); toast('만들지 못했습니다: ' + (e.message || e)); } finally { busy(false); }
}
function outOrg(u, ym, lv, fm) {
  const D = orgData(u, ym, lv), name = `${fileStamp()}_${safeName(D.short)}_${ym}_조직손익보고서`;
  if (fm === 'xlsx') return orgXlsx(D);
  if (fm === 'pptx') return outSlides(orgSlides(D), name, 'pptx');
  return outBlocks(orgBlocks(D), name, fm);
}
