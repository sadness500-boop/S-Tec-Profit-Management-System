/* ---------- 공통: 조직 · 지사 · 사업장 선택 ---------- */
function orgOptions(sel) { return `<option value="">전체 조직</option>` + ORGS.map(o => `<option value="${o.k}" ${o.k === sel ? 'selected' : ''}>${esc(o.n)}</option>`).join('') + `<option value="u" ${sel === 'u' ? 'selected' : ''}>직접 추가 사업장</option>`; }
function brOptions(sel) { return `<option value="">전체 지사</option>` + BRANCHES.map(b => `<option value="${b.key}" ${b.key === sel ? 'selected' : ''}>${esc(b.name)}</option>`).join(''); }
function jobOptions(sel, all = '전체 업종', only) { return (all ? `<option value="">${all}</option>` : '') + Object.entries(JOBS).filter(([k]) => !only || only.includes(k)).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v.ic} ${esc(v.n)}</option>`).join(''); }
/* 회사·조직 트리 고르기 — 통합관리 시스템 「회사·조직」과 같은 표(에스텍 그룹 → 회사 → 부문·본부 → 지사·팀) */
function ouOptions(sel, all = '에스텍 그룹 전체') {
  const cnt = {}; SITE_LIST.forEach(s => ouChain(siteOu(s)).forEach(o => cnt[o.id] = (cnt[o.id] || 0) + 1));
  const out = [`<option value="">${all}</option>`];
  const walk = (o, d) => { if (d > 0) out.push(`<option value="${o.id}" ${o.id === sel ? 'selected' : ''}>${'\u3000'.repeat(d - 1)}${d > 1 ? '└ ' : ''}${esc(o.name)}${o.kind && d > 1 ? ' · ' + esc(o.kind) : ''}${cnt[o.id] ? ` (${cnt[o.id]}곳)` : ''}</option>`); (OU_KIDS[o.id] || []).forEach(k => walk(k, d + 1)); };
  ouRoots().forEach(r => walk(r, 0));
  return out.join('');
}
/* 접이식 조직 트리 — 「data-outree」가 붙은 조직 선택칸을 트리 드롭다운으로 바꿈
 *  상위 조직 이름을 누르면 하위 조직이 펼쳐지고, 다시 누르면 접힘 · 「선택」 단추로 그 조직을 고름 · 이름 찾기 */
function ouCounts() { const cnt = {}; SITE_LIST.forEach(s => ouChain(siteOu(s)).forEach(o => cnt[o.id] = (cnt[o.id] || 0) + 1)); return cnt; }
function ouTreeMount(sel) {
  if (sel.dataset.otm) return; sel.dataset.otm = '1'; sel.style.display = 'none';
  const allTxt = sel.options[0] ? sel.options[0].text : '에스텍 그룹 전체';
  const box = document.createElement('div'); box.className = 'otree'; sel.after(box);
  const open = new Set(); ouChain(sel.value).forEach(o => open.add(o.id)); ouRoots().forEach(r => open.add(r.id));
  let q = '', cnt = null;
  const nameOf = id => { const o = OU_ID[id]; return o ? (ouLabel(o.id) || o.name) : allTxt; };
  box.innerHTML = `<button type="button" class="ot-btn" aria-haspopup="tree"><span class="ot-cur"></span><i>▾</i></button><div class="ot-pop" hidden><div class="ot-top"><input class="ot-q" placeholder="조직 이름 찾기 (예: 동부, 미화)"><button type="button" class="ot-x" data-all>모두 접기</button></div><div class="ot-list" role="tree"></div></div>`;
  const btn = box.querySelector('.ot-btn'), pop = box.querySelector('.ot-pop'), list = box.querySelector('.ot-list');
  const setCur = () => { box.querySelector('.ot-cur').textContent = nameOf(sel.value) + (cnt && cnt[sel.value] ? ` (${cnt[sel.value]}곳)` : ''); };
  const hit = o => !q || o.name.includes(q) || (o.kind || '').includes(q);
  const subHit = o => hit(o) || (OU_KIDS[o.id] || []).some(subHit);
  const draw = () => {
    cnt = cnt || ouCounts(); const out = [`<div class="ot-row ${sel.value === '' ? 'on' : ''}" style="--d:0"><span class="ot-tg"></span><button type="button" class="ot-nm" data-pick="">🏢 ${esc(allTxt)}</button></div>`];
    const walk = (o, d) => {
      if (q && !subHit(o)) return;
      const kids = OU_KIDS[o.id] || [], isOpen = q ? true : open.has(o.id);
      if (d > 0) out.push(`<div class="ot-row ${o.id === sel.value ? 'on' : ''} ${kids.length ? 'par' : ''}" style="--d:${d - 1}" role="treeitem" aria-expanded="${kids.length ? isOpen : ''}">
        <button type="button" class="ot-tg" ${kids.length ? `data-tg="${o.id}" aria-label="${isOpen ? '접기' : '펼치기'}"` : 'tabindex="-1"'}>${kids.length ? (isOpen ? '▾' : '▸') : '·'}</button>
        <button type="button" class="ot-nm" ${kids.length ? `data-tg="${o.id}"` : `data-pick="${o.id}"`}>${esc(o.name)}${o.kind ? ` <small>${esc(o.kind)}</small>` : ''}${cnt[o.id] ? ` <em>${cnt[o.id]}곳</em>` : ''}${kids.length ? ` <small class="ot-n">하위 ${kids.length}</small>` : ''}</button>
        ${kids.length ? `<button type="button" class="ot-sel" data-pick="${o.id}">선택</button>` : ''}</div>`);
      if (d === 0 || isOpen) kids.forEach(k => walk(k, d + 1));
    };
    ouRoots().forEach(r => walk(r, 0));
    list.innerHTML = out.join('') || '<div class="empty">찾는 조직이 없습니다</div>';
  };
  const close = () => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside, true); };
  const outside = e => { if (!box.contains(e.target)) close(); };
  btn.onclick = () => { if (!pop.hidden) return close(); draw(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); document.addEventListener('pointerdown', outside, true); const on = list.querySelector('.ot-row.on'); if (on) on.scrollIntoView({ block: 'nearest' }); };
  list.onclick = e => {
    const t = e.target.closest('[data-tg],[data-pick]'); if (!t) return;
    if (t.dataset.tg != null && t.dataset.pick == null) { const id = t.dataset.tg; open.has(id) ? open.delete(id) : open.add(id); draw(); return; }
    sel.value = t.dataset.pick; close(); setCur(); sel.dispatchEvent(new Event('change', { bubbles: true }));
  };
  box.querySelector('.ot-q').oninput = e => { q = e.target.value.trim(); draw(); };
  box.querySelector('[data-all]').onclick = () => { open.clear(); ouRoots().forEach(r => open.add(r.id)); q = ''; box.querySelector('.ot-q').value = ''; draw(); };
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); btn.focus(); } });
  cnt = ouCounts(); setCur();
}
new MutationObserver(() => document.querySelectorAll('select[data-outree]:not([data-otm])').forEach(ouTreeMount)).observe(document.documentElement, { childList: true, subtree: true });
function sitesFiltered(F) { const q = (F.q || '').trim(); return SITE_LIST.filter(s => siteOk(s, { ou: F.ou }) && (!q || s.name.includes(q) || (s.addr || '').includes(q))); }
function siteBadge(s) { return s.org === 'best' ? `<span class="brb b-${s.br}">${s.br}</span>` : s.user ? '<span class="brb b-u">추가</span>' : `<span class="brb b-${s.org}">${esc(orgName(s.org).replace('에스텍', '').replace('사업본부', ''))}</span>`; }
function curSite() { return SITE[UI.site] || null; }
function siteBarHtml() {
  const F = UI.F || {}, s = curSite(), act = activeSiteKeys();
  const list = sitesFiltered(Object.assign({}, F, { q: V.siteQ })).sort((a, b) => (act.has(b.key) - act.has(a.key)) || a.name.localeCompare(b.name, 'ko'));
  return `<div class="sitebar">
    <label class="wide">회사 · 조직 (에스텍 그룹 ${OU.length}개 조직)<select data-sb="ou" data-outree>${ouOptions(F.ou || '')}</select></label>
    <label>사업장 찾기<input data-sb="q" value="${esc(V.siteQ)}" placeholder="이름·주소 일부"></label>
    <label class="wide">사업장 (● 손익 관리 중)<select data-sb="site"><option value="">사업장을 고르세요 (${list.length}곳)</option>${list.map(x => `<option value="${x.key}" ${x.key === UI.site ? 'selected' : ''}>${act.has(x.key) ? '● ' : ''}${esc(x.name)} · ${esc(siteOrgLabel(x))} · ${x.jobs.map(j => JOBS[j] ? JOBS[j].s : j).join('/')}</option>`).join('')}</select></label>
    ${s ? `<div class="now"><b>${esc(s.name)} ${siteBadge(s)}</b><small>${esc(siteOrgLabel(s))} · ${s.jobs.map(j => JOBS[j] ? JOBS[j].ic + JOBS[j].s : j).join(' ')} · ${s.total ? s.total + '명' : '인원 미등록'}${s.shift ? ' · ' + esc(s.shift) : ''}${s.client && s.client.name ? ' · 고객사 담당 ' + esc(s.client.name) : ''}</small></div>` : ''}
  </div>`;
}
function bindSiteBar(root, rerender) {
  root.querySelectorAll('[data-sb]').forEach(el => {
    const k = el.dataset.sb;
    const go = () => {
      if (k === 'q') { V.siteQ = el.value; clearTimeout(V.qt); V.qt = setTimeout(() => { rerender(); const i = $(`#${root.id} [data-sb="q"]`); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 350); return; }
      if (k === 'site') { UI.site = el.value; }
      else { UI.F = Object.assign({}, UI.F, { [k]: el.value }); if (k === 'ou') { UI.F.org = ''; UI.F.br = ''; } }
      saveUI(); rerender();
    };
    el.addEventListener(k === 'q' ? 'input' : 'change', go);
  });
}
function needSite(msg) { return `<div class="card"><div class="body empty">🏢 위에서 사업장을 먼저 고르세요.<br><span class="hint">${msg || '손익은 사업장별로 쌓입니다. 「● 」 표시는 이미 손익 · 계약 자료가 있는 사업장입니다.'}</span></div></div>`; }

