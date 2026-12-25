/* =====================================================================
 * 👥 간편 손익 — 사원명부(전체 사업장) 한 번에 올리기
 *  · 인사 시스템 사원명부(성명 · 사번 · 소속부서 · 직책 · 직무 · 생년월일 · 입사일 · 퇴사일 …)를 그대로 올림
 *  · 소속부서 → 사업장 자동 연결(고칠 수 있음, 연결은 사업장 명부에 기억) → 사업장별 명부(wk_사업장)에 저장
 *  · 단가표가 아직 없으면 명부만 저장 — 나중에 단가표를 올리면 직책 · 직무로 근무지에 자동 배치(ezAutoPlace)
 *  · 주민번호 · 주소 · 연락처 · 학력 등은 읽지도 저장하지도 않음(주민번호는 생년월일이 비었을 때만 앞자리로 계산)
 * ===================================================================== */
const EZR_COLS = [['no', /^사번$|사원번호|직원번호|^ID$/i], ['name', /^성명$|^이름$|사원명/], ['dept', /소속부서|^부서$|부서명|사업장|현장명/], ['site2', /^근무지$/], ['role', /^직책$/], ['pos', /^직위$/], ['job', /^직종$/], ['work', /^직무$/], ['birth', /생년월일/], ['rrn', /주민/], ['hire', /^입사일$|^입사일자$/], ['ghire', /그룹입사일/], ['quit', /^퇴사일$|^퇴직일$/], ['state', /재직상태|재직구분/]];
const ezrNorm = s => String(s || '').replace(/\(.*?\)+|\(.*$/g, '').replace(/주식회사|\(주\)|㈜|\s|·|-/g, '').toLowerCase();
const ezrHints = s => [...String(s || '').matchAll(/\(([^()]*)/g)].map(m => m[1].replace(/\s/g, '')).filter(Boolean);
function ezrPart(dept, role, work, job) {
  const h = ezrHints(dept).join(''), t = `${role || ''}${work || ''}`;
  if (/주차/.test(h)) return '주차'; if (/미화|청소/.test(h)) return '미화'; if (/보안|경비/.test(h)) return '보안'; if (/영선|시설|관리|기전/.test(h)) return '시설';
  if (/주차/.test(t)) return '주차'; if (/미화|청소/.test(t)) return '미화'; if (/보안|경비|SE|안내/.test(t) || /경비/.test(job || '')) return '보안'; if (/관리소장|시설|기전|영선/.test(t)) return '시설'; return '';
}
/* 소속부서 → 사업장 */
function ezrSiteOf(dept, pool, remembered) {
  if (remembered[dept]) return remembered[dept];
  const d = ezrNorm(dept), hs = ezrHints(dept); if (!d) return '';
  let best = null;
  pool.forEach(s => { const n = ezrNorm(s.name); let sc = 0;
    if (n === d) sc = 100; else if (n.startsWith(d) || d.startsWith(n)) sc = 80 - Math.abs(n.length - d.length); else if (n.includes(d) || d.includes(n)) sc = 60 - Math.abs(n.length - d.length);
    else { let k = 0; while (k < n.length && k < d.length && n[k] === d[k]) k++; if (k >= 3) sc = k * 5; }
    if (sc) hs.forEach(h => { if (h.length >= 2 && n.includes(h.toLowerCase())) sc += 15; });
    if (sc && (!best || sc > best.sc)) best = { sc, key: s.key }; });
  return best ? best.key : '';
}
async function ezRosterUpload(file) {
  busy(true, '사원명부를 읽는 중…');
  try {
    const sh = await fileToSheets(file); let G = null, H = null;
    for (const s of sh) { const g = (s.grid || []).map(r => (r || []).map(v => v instanceof Date ? isoD(v) : v));
      for (let i = 0; i < Math.min(g.length, 15) && !H; i++) { const m = {}; (g[i] || []).forEach((v, c) => { if (typeof v !== 'string') return; const t = v.replace(/\s/g, ''); const f = EZR_COLS.find(([k, re]) => m[k] == null && re.test(t)); if (f) m[f[0]] = c; }); if (m.name != null && (m.dept != null || m.site2 != null)) { H = { i, m }; G = g; } }
      if (H) break; }
    busy(false);
    if (!H) { toast('「성명」과 「소속부서(사업장)」 칸을 찾지 못했습니다 — 사업장 하나만이면 ③ 인원에서 올리세요', 4500); return; }
    const m = H.m, v = (r, k) => m[k] != null ? r[m[k]] : null, dt = x => x ? toIsoDate(x) || '' : '';
    const L = [];
    G.slice(H.i + 1).forEach(r => { const name = String(v(r, 'name') || '').trim(); if (!name) return;
      const st = String(v(r, 'state') || ''); if (/퇴사|퇴직/.test(st) && !v(r, 'quit')) return;
      const dept = String(v(r, 'dept') || v(r, 'site2') || '').trim(), role = String(v(r, 'role') || v(r, 'pos') || '').trim(), work = String(v(r, 'work') || '').trim(), job = String(v(r, 'job') || '').trim();
      const birth = dt(v(r, 'birth')) || ezBirthFromRrn(v(r, 'rrn')), hire = dt(v(r, 'hire')), gh = dt(v(r, 'ghire'));
      const p = { name, no: String(v(r, 'no') || '').trim(), dept, role, work, part: ezrPart(dept, role, work, job), birth, hire, quit: dt(v(r, 'quit')) };
      if (job) p.job = job;
      /* 고용승계 — 그룹 입사가 먼저이고 그때 65세 미만이면 실업급여 계속가입 */
      if (hire && birth && ageAt(birth, hire) >= 65) { p.succ = 1; if (gh && gh < hire && ageAt(birth, gh) < 65) p.succG = gh; }
      L.push(p); });
    ezRosterConfirm(L);
  } catch (e) { busy(false); console.error(e); toast('사원명부를 읽지 못했습니다: ' + e.message, 4500); }
}
function ezRosterConfirm(L, pre) {
  const pool = uSites(myUnit()).filter(s => !s.closed), all = pool.length ? pool : Object.values(SITE).filter(s => !s.closed);
  const rem = {}; Object.values(PF.wk || {}).forEach(w => (w.depts || []).forEach(d => rem[d] = w.site)); Object.assign(rem, pre || {});
  const depts = [...new Map(L.map(p => [p.dept, { dept: p.dept, n: 0, parts: {} }])).values()];
  L.forEach(p => { const d = depts.find(x => x.dept === p.dept); d.n++; if (p.part) d.parts[p.part] = (d.parts[p.part] || 0) + 1; });
  depts.forEach(d => d.key = ezrSiteOf(d.dept, all, rem)); depts.sort((a, b) => (a.key ? 1 : 0) - (b.key ? 1 : 0) || b.n - a.n);
  const opts = sel => `<option value="">— 사업장 아님(건너뜀) —</option>` + all.slice().sort((a, b) => a.name.localeCompare(b.name, 'ko')).map(s => `<option value="${s.key}" ${s.key === sel ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
  const ym0 = ymOf(today()), y = EZ.y || +ym0.slice(0, 4);
  openModal(`<h3>👥 사원명부 — 소속부서를 사업장에 연결</h3>
    <p class="mini">${nf(L.length)}명 · 소속부서 ${depts.length}곳. 사업장이 맞는지 보고 고치세요(한 번 고친 연결은 다음 명부부터 그대로 씀). 저장하는 값: 성명 · 사번 · 직책 · 직무 · 생년월일 · 입사일 · 퇴사일 — 주민번호 · 주소 · 연락처는 저장하지 않습니다.</p>
    <div class="tblw" style="max-height:420px"><table class="t"><thead><tr><th>소속부서(명부)</th><th>인원</th><th>직종</th><th>→ 사업장</th></tr></thead><tbody>
      ${depts.map((d, i) => `<tr><td><b>${esc(d.dept || '(빈칸)')}</b></td><td class="n">${d.n}명</td><td class="mini">${Object.entries(d.parts).map(([k, n]) => `${k} ${n}`).join(' · ')}</td><td><select data-ezrd="${i}" style="min-width:220px${d.key ? '' : ';border-color:#E8750A'}">${opts(d.key)}</select></td></tr>`).join('')}
    </tbody></table></div>
    <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><div class="field"><label>기존 명부</label><select id="ezrM"><option value="merge">합치기 — 같은 사람(사번 · 이름 + 생년월일)은 고치고 새 사람은 추가</option><option value="month">○월부터 바뀐 명단 — 명부에서 빠진 사람은 전달 말 퇴사</option></select></div>
      <div class="field" id="ezrMM" style="display:none"><label>바뀐 달</label><select id="ezrY">${Array.from({ length: 12 }, (_, i) => `${y}-${pad(i + 1)}`).map(k => `<option value="${k}" ${k === ym0 ? 'selected' : ''}>${k.slice(0, 4)}년 ${+k.slice(5)}월</option>`).join('')}</select></div></div>
    ${L.some(p => p.succ) ? `<div style="margin-top:8px;padding:8px 10px;border:1px solid #E8750A;border-radius:8px"><label><input type="checkbox" id="ezrSucc"> <b>고용보험 승계 반영</b></label> <span class="mini">— 65세 이후 입사자 ${L.filter(p => p.succ).length}명. 체크하지 않으면 미반영(실업급여 제외). 체크하면 아래에서 고른 사람을 고용승계(계속가입)로 보고 실업급여 보험료를 계속 냄. 나중에 ✎ 편집의 「계속가입」으로도 고칠 수 있음</span>
      <div id="ezrSL" style="display:none;max-height:180px;overflow:auto;margin-top:6px;columns:2;font-size:12px">${L.map((p, i) => p.succ ? `<label style="display:block"><input type="checkbox" data-ezrs="${i}" ${p.succG ? 'checked' : ''}> ${esc(p.name)} <span class="mini" style="display:inline">${esc(p.dept)} · 입사 ${fmtDs(p.hire)}(만 ${ageAt(p.birth, p.hire)}세)${p.succG ? ` · 그룹입사 ${fmtDs(p.succG)}` : ''}</span></label>` : '').join('')}</div></div>` : ''}
    <p class="hint">단가표가 아직 없는 사업장은 명부만 저장됩니다. 나중에 그 사업장 단가표를 올리면 직책 · 직무(보안 · 미화 · 반장 · 소장 …)로 근무지에 자동 배치되어 원가분석에 바로 들어갑니다.</p>
    <div class="mrow"><button class="btn" id="ezrNo">닫기</button><button class="btn pri" id="ezrOk">💾 사업장별 명부에 저장</button></div>`, md => {
    md.querySelector('#ezrM').onchange = e => md.querySelector('#ezrMM').style.display = e.target.value === 'month' ? '' : 'none';
    const sb = md.querySelector('#ezrSucc'); if (sb) sb.onchange = () => { md.querySelector('#ezrSL').style.display = sb.checked ? '' : 'none'; if (sb.checked && !md.querySelector('[data-ezrs]:checked')) md.querySelectorAll('[data-ezrs]').forEach(c => c.checked = true); };
    md.querySelector('#ezrNo').onclick = closeModal;
    md.querySelector('#ezrOk').onclick = () => {
      depts.forEach((d, i) => d.key = md.querySelector(`[data-ezrd="${i}"]`).value);
      const succ = !!(md.querySelector('#ezrSucc') || {}).checked; L.forEach((p, i) => { const c = md.querySelector(`[data-ezrs="${i}"]`); if (p.succ && succ && c && c.checked) p.emp65 = true; delete p.succ; delete p.succG; });
      const mode = md.querySelector('#ezrM').value, M = md.querySelector('#ezrY').value, st = `${M}-01`, pe = isoD(new Date(parseD(st) - 864e5));
      const same = (a, b) => (a.no && b.no) ? a.no === b.no : a.name === b.name && (!a.birth || !b.birth || a.birth === b.birth);
      const bySite = {}; depts.filter(d => d.key && !siteRO(d.key)).forEach(d => { (bySite[d.key] = bySite[d.key] || { depts: new Set(), ps: [] }).depts.add(d.dept); bySite[d.key].ps.push(...L.filter(p => p.dept === d.dept)); });
      let nNew = 0, nUp = 0, nOut = 0;
      Object.entries(bySite).forEach(([key, g]) => {
        const old = ezPeople(key), out = old.map(o => { const n = g.ps.find(p => same(o, p)); if (n) { nUp++; return Object.assign({}, o, Object.fromEntries(Object.entries(n).filter(([, x]) => x !== '' && x != null))); }
          if (mode === 'month' && (!o.quit || o.quit >= st) && (o.no || o.dept)) { nOut++; return Object.assign({}, o, { quit: pe }); } return o; });
        g.ps.filter(p => !old.some(o => same(o, p))).forEach(p => { nNew++; out.push(Object.assign({ id: uid() }, p, mode === 'month' && (!p.hire || p.hire < st) && old.length ? { from: st } : {})); });
        const w = PF.wk['wk_' + key] || {}; putRec('wk', Object.assign({}, w, { id: 'wk_' + key, site: key, list: out, depts: [...new Set([...(w.depts || []), ...g.depts])] }));
        ezAutoPlace(key, EZ.y);
      });
      CALC.clear(); closeModal();
      const skip = depts.filter(d => !d.key).reduce((a, d) => a + d.n, 0);
      toast(`사원명부를 ${Object.keys(bySite).length}개 사업장에 저장했습니다 — 새 ${nNew}명 · 고침 ${nUp}명${nOut ? ` · 퇴사 처리 ${nOut}명` : ''}${skip ? ` · 사업장 없음 ${skip}명 건너뜀` : ''}`, 5000);
      renderHeroStats(); RENDER.easy();
    };
  }, true);
}
/* 여러 사업장(소속부서 2곳 이상)이 든 명부인지 */
async function ezrIsMulti(file) {
  try { const sh = await fileToSheets(file); for (const s of sh) { const g = s.grid || []; for (let i = 0; i < Math.min(g.length, 15); i++) { const r = g[i] || [], c = r.findIndex(v => typeof v === 'string' && /소속부서|^부서$|부서명/.test(v.replace(/\s/g, ''))); if (c >= 0 && r.some(v => typeof v === 'string' && /성명|이름/.test(v))) return new Set(g.slice(i + 1).map(x => x && x[c]).filter(Boolean)).size > 1; } } } catch (e) { }
  return false;
}
/* 통합관리 콘솔 「👥 인원명부」(서버에 올린 사원명부)에서 불러오기 — 파일 고를 필요 없음 */
async function ezRosterFromMaster() {
  const M = window.StecMaster; if (!M || !M.roster) return toast('공통 도구를 불러오지 못했습니다 — 인터넷 연결을 확인하세요');
  busy(true, '인원명부를 읽는 중…'); let R;
  try { R = await ezRosterGet(); } catch (e) { busy(false); return toast('인원명부를 읽지 못했습니다: ' + (e.message || e)); }
  busy(false); if (!R || !R.ok) return toast('통합 로그인 후 사용할 수 있습니다');
  if (!(R.rows || []).length) return toast('통합관리 콘솔 「👥 인원명부」에 올린 사원명부가 없습니다', 4200);
  const pre = {}, L = [], seen = new Set();
  let G = []; try { G = M.rosterBySite(R.rows, SITE_LIST, 'name') || []; } catch (e) { }
  const put = (r, site) => { const dept = String(r.dept || r.department || r.org_unit || (site && site.name) || '').trim(), role = String(r.duty || r.role || '').trim(), work = String(r.job || r.work || '').trim(), job = String(r.job_kind || '').trim();
    const p = { name: String(r.name || '').trim(), no: String(r.emp_no || r.no || r.empno || '').trim(), dept, role, work: work || job, part: ezrPart(dept, role, work, job), birth: r.birth || '', hire: r.hire || '', quit: r.leave || r.quit || '' };
    if (!p.name) return; const k = p.no || p.name + p.birth; if (seen.has(k)) return; seen.add(k); if (site && dept) pre[dept] = site.key; L.push(p); };
  G.forEach(x => (x.rows || []).forEach(r => put(r, x.site)));
  (R.rows || []).forEach(r => put(r, null));
  ezRosterConfirm(L, pre);
}
/* 인원명부 읽기 — 이 프로그램 로그인(자동 갱신되는 세션)으로 roster_get 호출, 안 되면 공통 도구 */
async function ezRosterGet() {
  const sb = sbClient();
  if (sb) { const { data, error } = await sb.rpc('roster_get', { p_app: 'stpf' }); if (!error) { const d = data && data.ok ? data : { ok: false, rows: [], meta: [] }; d.rows = d.rows || []; return d; } if (!window.StecMaster) throw error; }
  return window.StecMaster.roster('stpf', true);
}
