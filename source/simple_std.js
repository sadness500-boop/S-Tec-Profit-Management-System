/* =====================================================================
 * 🧾 간편 손익 — 회사 기준원가(실제 손익의 원가 근거)
 *  · 회사가 배포하는 「○○○○년 4대보험 요율 및 원가반영(○○ 기준원가)」 PDF · 엑셀을 올리면
 *    4대보험 회사 부담 요율, 직종별 산재 · 임금채권 · 석면, 1인 월 원가반영(피복 · 교육 · 위험)을 읽어
 *    회사 기록(co_회사)에만 저장 — 공개 저장소에는 실제 값이 들어가지 않음
 *  · 운영원가(실제) 계산은 이 값을 씀: ezPersonCost → insRates(over) · coStd(job · head)
 * ===================================================================== */
const EZ_STD_JOBS = [['sec', /경비|보안/], ['cln', /미화|청소/], ['fac', /관리|시설/], ['prk', /주차/]];
const ezStdAdm = () => !window.STPF_AUTH || !STPF_AUTH.profile || isAdminUser();

/* 파일 → 줄 글자 */
async function ezStdLines(file) {
  const ab = await file.arrayBuffer();
  if (/\.pdf$/i.test(file.name)) {
    const lib = await pdfjsLoad(), doc = await lib.getDocument({ data: new Uint8Array(ab), isEvalSupported: false }).promise, out = [];
    for (let p = 1; p <= Math.min(doc.numPages, 10); p++) {
      const tc = await (await doc.getPage(p)).getTextContent(), its = tc.items.filter(i => String(i.str || '').trim()).map(i => ({ s: String(i.str), x: i.transform[4], y: i.transform[5], w: i.width || 0 }));
      its.sort((a, b) => b.y - a.y || a.x - b.x); let cur = null;
      its.forEach(i => { if (!cur || Math.abs(cur.y - i.y) > 3) { cur = { y: i.y, t: [] }; out.push(cur); } cur.t.push(i); });
    }
    return out.map(r => r.t.sort((a, b) => a.x - b.x).map(t => t.s).join(' ').replace(/\s+/g, ' ').trim());
  }
  const sh = await fileToSheets(file); return sh.flatMap(s => (s.grid || s.rows || []).map(r => (r || []).filter(v => v != null && v !== '').map(v => typeof v === 'number' && v < 1 && v > 0 ? `${+(v * 100).toFixed(4)}%` : String(v)).join(' ')));
}
/* 줄 글자 → 기준원가 */
function ezStdParse(lines, y0) {
  const L = lines.map(s => s.replace(/(\d)\s+대보험/g, '$1대보험').replace(/(\d)\s+(년|%)/g, '$1$2').replace(/(\d)\s+(\d{3})(?!\d)/g, '$1$2'));
  const T = L.join('\n'), pc = s => (s.match(/-?\d+(?:\.\d+)?%/g) || []).map(v => parseFloat(v));
  const ym = T.match(/(20\d{2})\s*년\s*4\s*대보험/); const y = ym ? +ym[1] : y0;
  const co = (Object.keys(CO_BASE).find(c => T.includes(c))) || '';
  const src = (T.match(/(20\d{2})\s*년\s*4\s*대보험[^\n]*/) || [''])[0].trim(), at = (T.match(/(20\d{2})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?\s*기준/) || []);
  const o = { y, co, src: (src || `${y}년 기준원가`) + (at[0] ? ` · ${at[1]}.${pad(+at[2])}.${pad(+at[3])} 기준` : ''), rate: {}, job: {}, head: {}, found: [] };
  /* 1. 4대보험 — 「2026 회사 | 2027 회사 | 변동 | 2027 근로자」 중 그 해 회사 */
  const hd = L.filter(s => !/건강보험/.test(s)).map(s => [s, (s.match(/\d{4}년?\s*회사/g) || []).length]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).map(x => x[0])[0] || '', ys = [...hd.matchAll(/(\d{4})년?\s*회사/g)].map(m => +m[1]), ci = Math.max(0, ys.indexOf(y));
  const rowP = re => { const s = L.find(x => re.test(x)); return s ? pc(s) : []; };
  const hea = rowP(/^건강보험/), pen = rowP(/^국민연금/), emp = rowP(/^고용보험/);
  if (hea.length) { o.rate.hea = hea[ci] != null ? hea[ci] : hea[0]; o.found.push('건강보험'); }
  if (pen.length) { o.rate.pen = pen[ci] != null ? pen[ci] : pen[0]; o.found.push('국민연금'); }
  const ltc = T.match(/장기요양보험료는\s*건강보험료의\s*(\d+(?:\.\d+)?)%/); if (ltc) { o.rate.ltc = +ltc[1]; o.found.push('장기요양'); }
  const sp = T.match(/실업급여\s*(\d+(?:\.\d+)?)%\s*와\s*고용안정[^\d]*(\d+(?:\.\d+)?)%/); if (sp) { o.rate.ui = +sp[1]; o.rate.stab = +sp[2]; o.found.push('고용보험(실업 · 안정직능)'); }
  else if (emp.length) { const e = emp[ci] != null ? emp[ci] : emp[0], w = emp[emp.length - 1]; o.rate.ui = w; o.rate.stab = +(e - w).toFixed(4); o.found.push('고용보험'); }
  /* 2. 직종별 산재 — 「직종 일반+출퇴근 임금채권 석면 산재최종 …」 */
  L.forEach(s => { const m = s.match(/^(경비|미화|관리|주차|보안|청소|시설)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?%|미적용|-)/); if (!m) return;
    const j = (EZ_STD_JOBS.find(([, re]) => re.test(m[1])) || [])[0]; if (!j || o.job[j]) return;
    o.job[j] = { ind: +m[2], wc: +m[3], asb: /%/.test(m[4]) ? parseFloat(m[4]) : 0 }; });
  if (Object.keys(o.job).length) o.found.push(`직종별 산재 ${Object.keys(o.job).map(j => STD_JOB[j]).join(' · ')}`);
  /* 3. 1인 월 원가반영 */
  L.forEach(s => { Object.entries(STD_HEAD).forEach(([k, [n, re]]) => { if (o.head[k] != null) return; const m = s.match(/^([가-힣·\s]{2,12}?)\s+([\d,]+)\s*원/); if (m && re.test(m[1].replace(/\s/g, '')) && !/합계/.test(m[1])) o.head[k] = +m[2].replace(/,/g, ''); }); });
  if (Object.keys(o.head).length) o.found.push(`1인 원가반영 ${Object.keys(o.head).map(k => STD_HEAD[k][0]).join(' · ')}`);
  return o;
}
/* 확인 · 고치기 → 저장 */
function ezStdEdit(key, y, P) {
  const co0 = (ezUp(key, y) || {}).co || coNameOf(SITE[key]), S0 = coStd(co0, y) || { job: {}, head: {}, add: true }, R0 = insRates(co0, y);
  P = P || { y, co: co0, src: S0.src || '', rate: {}, job: S0.job || {}, head: S0.head || {}, found: [] };
  const yy = P.y || y, co = P.co || co0, rv = k => P.rate[k] != null ? P.rate[k] : R0[k];
  const inp = (id, v, w) => `<input data-es="${id}" inputmode="decimal" value="${v == null ? '' : v}" style="width:${w || 76}px;text-align:right">`;
  const def = insYear(yy);
  openModal(`<h3>🧾 회사 기준원가 — 운영원가(실제 손익)에 쓰는 값</h3>
    ${P.found.length ? `<p class="mini" style="color:#1B7A34">파일에서 읽은 것: ${esc(P.found.join(' · '))}</p>` : ''}
    <div class="row" style="gap:8px;flex-wrap:wrap"><div class="field"><label>회사</label><select id="esCo">${Object.keys(CO_BASE).map(c => `<option ${c === co ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
      <div class="field"><label>연도</label><input id="esY" value="${yy}" style="width:80px"></div><div class="field" style="flex:1"><label>근거(문서 이름)</label><input id="esSrc" value="${esc(P.src || '')}"></div></div>
    <h4 style="margin:10px 0 4px">1. 4대보험 회사 부담 요율(%)</h4>
    <div class="tblw"><table class="t"><thead><tr><th>건강보험</th><th>장기요양<br><span class="mini">건강보험료 대비</span></th><th>국민연금<br><span class="mini">만 60세 이상 제외</span></th><th>실업급여<br><span class="mini">65세 이후 입사 제외</span></th><th>고용안정 · 직능</th><th>고용보험 계</th></tr></thead><tbody><tr>
      <td class="c">${inp('hea', rv('hea'))}</td><td class="c">${inp('ltc', rv('ltc'))}</td><td class="c">${inp('pen', rv('pen'))}</td><td class="c">${inp('ui', rv('ui'))}</td><td class="c">${inp('stab', rv('stab'))}</td><td class="c mini" id="esEmp"></td></tr></tbody></table></div>
    <p class="mini">법정 기본값(${yy}년): 건강 ${nf(def.health, 3)} · 장기요양 ${nf(def.ltc, 2)} · 국민연금 ${nf(def.pension, 2)} · 실업급여 ${nf(def.ui, 2)}</p>
    <h4 style="margin:10px 0 4px">2. 직종별 산재(%) — 개별요율 · 경감 반영</h4>
    <div class="tblw"><table class="t"><thead><tr><th>직종</th><th>산재(일반 + 출퇴근)</th><th>임금채권</th><th>석면</th><th>회사 부담 합계</th></tr></thead><tbody>
      ${Object.entries(STD_JOB).map(([j, n]) => { const J = P.job[j] || {}; return `<tr><td><b>${n}</b></td><td class="c">${inp(j + '.ind', J.ind)}</td><td class="c">${inp(j + '.wc', J.wc)}</td><td class="c">${inp(j + '.asb', J.asb)}</td><td class="c" data-est="${j}"></td></tr>`; }).join('')}
    </tbody></table></div>
    <h4 style="margin:10px 0 4px">3. 1인 월 원가반영(원)</h4>
    <div class="tblw"><table class="t"><thead><tr>${Object.values(STD_HEAD).map(([n]) => `<th>${n}</th>`).join('')}<th>합계</th></tr></thead><tbody><tr>${Object.keys(STD_HEAD).map(k => `<td class="c">${inp('h.' + k, P.head[k], 96)}</td>`).join('')}<td class="c" id="esH"></td></tr></tbody></table></div>
    <label class="mini" style="display:block;margin-top:6px"><input type="checkbox" id="esAdd" ${S0.add !== false ? 'checked' : ''}> 단가표에 없는 항목(피복 · 교육 · 위험)도 원가에 넣기 — 받지 않는데 쓰는 돈은 손익 −</label>
    <p class="hint">저장하면 이 회사의 모든 사업장 운영원가가 이 값으로 다시 계산됩니다(공유 서버에만 저장). 산재 · 고용보험 요율이 고시되면 새 파일을 다시 올리거나 여기서 고치세요.</p>
    <div class="mrow"><button class="btn" id="esNo">닫기</button><button class="btn pri" id="esOk">💾 저장 · 다시 계산</button></div>`, md => {
    const g = id => { const el = md.querySelector(`[data-es="${id}"]`); return el && el.value.trim() !== '' ? numV(el.value) : null; };
    const upd = () => { const hea = g('hea') || 0, ltc = g('ltc') || 0, pen = g('pen') || 0, emp = (g('ui') || 0) + (g('stab') || 0); md.querySelector('#esEmp').textContent = nf(emp, 2) + '%';
      Object.keys(STD_JOB).forEach(j => { md.querySelector(`[data-est="${j}"]`).innerHTML = `<b>${nf(hea + hea * ltc / 100 + pen + emp + (g(j + '.ind') || 0) + (g(j + '.wc') || 0) + (g(j + '.asb') || 0), 2)}%</b>`; });
      md.querySelector('#esH').innerHTML = `<b>${won(Object.keys(STD_HEAD).reduce((a, k) => a + (g('h.' + k) || 0), 0))}</b>`; };
    md.querySelectorAll('input').forEach(i => i.oninput = upd); upd();
    md.querySelector('#esNo').onclick = closeModal;
    md.querySelector('#esOk').onclick = () => {
      const c = md.querySelector('#esCo').value, Y = +md.querySelector('#esY').value || yy, old = PF.co['co_' + c] || {}, std = Object.assign({}, old.std || {}), over = Object.assign({}, old.over || {});
      const job = {}; Object.keys(STD_JOB).forEach(j => { const J = {}; ['ind', 'wc', 'asb'].forEach(k => { const v = g(j + '.' + k); if (v != null) J[k] = v; }); if (Object.keys(J).length) job[j] = J; });
      const head = {}; Object.keys(STD_HEAD).forEach(k => { const v = g('h.' + k); if (v != null) head[k] = v; });
      std[Y] = { job, head, add: md.querySelector('#esAdd').checked, src: md.querySelector('#esSrc').value.trim(), at: new Date().toISOString() };
      const ov = Object.assign({}, over[Y] || {}); ['hea', 'ltc', 'pen', 'ui', 'stab'].forEach(k => { const v = g(k); if (v != null) ov[k] = v; else delete ov[k]; }); delete ov.emp; over[Y] = ov;
      putRec('co', Object.assign({}, old, { id: 'co_' + c, name: c, empSize: old.empSize || (CO_BASE[c] || {}).empSize, indBase: old.indBase != null ? old.indBase : (CO_BASE[c] || {}).indBase, std, over }));
      CALC.clear(); if (typeof ucSyncAll === 'function') ucSyncAll(); closeModal(); toast(`${c} ${Y}년 기준원가를 저장했습니다 — 운영원가 · 관리손익을 다시 계산했습니다`, 4000); renderHeroStats(); RENDER.easy();
    };
  }, true);
}
async function ezStdUpload(key, y, file) {
  busy(true, '기준원가 파일을 읽는 중…');
  try { const L = await ezStdLines(file), P = ezStdParse(L, y); busy(false);
    if (!P.found.length) { toast('파일에서 요율 · 원가반영 금액을 찾지 못했습니다 — 직접 입력 창을 엽니다', 4000); }
    ezStdEdit(key, y, P);
  } catch (e) { busy(false); console.error(e); toast('파일을 읽지 못했습니다: ' + e.message, 4000); }
}
/* 화면 — ② 원가 기준 */
function ezStdHtml(key, y) {
  const co = (ezUp(key, y) || {}).co || coNameOf(SITE[key]), S = coStd(co, y), RA = insRates(co, y), adm = ezStdAdm(), ok = S && (Object.keys(S.job || {}).length || Object.keys(S.head || {}).length);
  const tot = j => { const J = (S && S.job[j]) || {}; return RA.hea + RA.hea * RA.ltc / 100 + RA.pen + RA.emp + (+J.ind || 0) + (+J.wc || 0) + (+J.asb || 0); };
  return `${ezStepHtml(2, '원가 기준', ok ? `${co} 기준원가 ${S.y}년${S.fb ? '(앞 해 값)' : ''} — 운영원가(실제 손익)에 적용` : `${co} 기준원가가 아직 없음 — 계약단가표 요율로 계산 중`)}
  <div class="card" style="--c:${ok ? '#1B7A34' : '#E8750A'}"><div class="body">
    ${ok ? `<p class="mini" style="margin:0 0 6px">✅ <b>${esc(S.src || '회사 기준원가')}</b></p>` : `<p style="margin:0 0 6px;color:#B35900"><b>⚠ 운영원가의 근거가 되는 「${y}년 4대보험 요율 및 원가반영(${esc(co)} 기준원가)」 파일을 올려 주세요.</b> 올리기 전에는 산재 · 피복 · 교육 · 위험부담금을 계약단가표 금액 그대로 씁니다.</p>`}
    <div class="tblw"><table class="t" style="min-width:820px"><thead><tr><th>4대보험(회사)</th><th>건강</th><th>장기요양<br><span class="mini">건보 대비</span></th><th>국민연금</th><th>고용<br><span class="mini">실업 + 안정 · 직능</span></th><th>직종</th><th>산재</th><th>임금채권</th><th>석면</th><th>회사 부담 계</th></tr></thead><tbody>
      ${Object.entries(STD_JOB).map(([j, n], i) => { const J = (S && S.job[j]) || {}; return `<tr>${i ? '' : `<td rowspan="4"><b>${y}년</b></td><td rowspan="4" class="c">${nf(RA.hea, 3)}%</td><td rowspan="4" class="c">${nf(RA.ltc, 2)}%</td><td rowspan="4" class="c">${nf(RA.pen, 2)}%<br><span class="mini">만 60세 이상 제외</span></td><td rowspan="4" class="c">${nf(RA.emp, 2)}%<br><span class="mini">${nf(RA.ui, 2)} + ${nf(RA.stab, 2)} · 65세 이후 입사 실업 제외</span></td>`}
        <td><b>${n}</b></td><td class="c">${J.ind != null ? nf(J.ind, 3) + '%' : '<span class="mini">계약대로</span>'}</td><td class="c">${J.wc != null ? nf(J.wc, 3) + '%' : '-'}</td><td class="c">${J.asb != null ? (+J.asb ? nf(J.asb, 3) + '%' : '미적용') : '-'}</td><td class="c"><b>${J.ind != null ? nf(tot(j), 2) + '%' : '-'}</b></td></tr>`; }).join('')}
    </tbody></table></div>
    <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">${Object.entries(STD_HEAD).map(([k, [n]]) => `<span class="pill" style="--c:${S && S.head[k] != null ? '#1B7A34' : '#8A8A8A'}">${n} ${S && S.head[k] != null ? won(+S.head[k]) + ' / 1인 월' : '계약대로'}</span>`).join('')}${S && S.head ? `<span class="pill" style="--c:#0B1F8A">합계 ${won(Object.values(S.head).reduce((a, v) => a + (+v || 0), 0))}</span>` : ''}${S ? `<span class="mini">${S.add ? '단가표에 없는 항목도 원가에 넣음' : '단가표에 있는 항목만'}</span>` : ''}</div>
    ${adm ? `<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><label class="btn pri" style="cursor:pointer">📄 기준원가 파일 올리기(PDF · 엑셀)<input type="file" id="ezSu" accept=".pdf,.xlsx,.xlsm,.xls" hidden></label><button class="btn" id="ezSe">✎ 직접 고치기</button><span class="mini">회사 전체에 한 번만 올리면 모든 사업장에 적용 · 공유 서버에만 저장</span></div>` : '<p class="hint">기준원가는 제작자 · 관리자가 올립니다.</p>'}
  </div></div>`;
}
function bindEzStd(host, key, y) {
  const u = host.querySelector('#ezSu'); if (u) u.onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) ezStdUpload(key, y, f); };
  const b = host.querySelector('#ezSe'); if (b) b.onclick = () => ezStdEdit(key, y);
}
