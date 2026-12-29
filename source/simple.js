/* =====================================================================
 * S-Tec Profit Management System — 🧾 간편 손익 (v2.0)
 *  ① 사업장 계약단가표(엑셀) 올리기 → ② 인원(생년월일 · 근무지 · 수당 · 연차) → ③ 운영원가 · 월별 · 연간 관리손익
 *  계약단가표와 같은 모양의 운영원가표를 자동으로 만들고, 간소화 · 요율반영 상세 엑셀로 내보냄
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const EZ = { key: '', y: 0, ym: '' };
const EZ_PART = [['시설', /관리소장|시설|기전|전기|영선|설비|관리/], ['보안', /보안|경비|방재|순찰/], ['미화', /미화|청소|환경|위생/], ['주차', /주차/], ['조리', /조리|주방|식당/], ['안내', /안내|데스크|리셉션/]];
const ezPartOf = s => { const t = String(s || '').replace(/\s/g, ''); const f = EZ_PART.find(([, re]) => re.test(t)); return f ? f[0] : ''; };
const ezClean = s => String(s || '').replace(/\s+/g, '').replace(/^[0-9]+[.)]|^[①-⑳]|^[가-하][.)]/, '').replace(/[①-⑳]|\(\d\)$/g, '');
const EZ_CAT = /^(노무비|직접인건비|간접인건비|경비|복리후생비|제비용|기본사항|근로시간|근무조건|구분|인건비|일반경비|직접비|간접비)$/;
const EZ_TOT = /소계|합계|총계|^계$|^.{0,6}계$|직접원가|원가소계|원가총계|손익율|손익률|도급비계/;
const EZ_HOURLY = /시간외|연장|심야|야간|공휴|휴일|대체|근로자의날|대치근무|경조대치/;
const EZ_NOTAX = /식대|식비|교통/;
const ezIns = n => { const t = upTypeOf(n); return ['hea', 'ltc', 'pen', 'emp', 'ind', 'wc', 'asb'].includes(t) ? t : ''; };

/* ---------- 계약단가표 해석 — 근무지 열(본사 · 공장) 형식 · 직종 묶음 열(관리 · 보안 · 미화) 형식 ---------- */
function ezParse(grid, sheetName, fileName) {
  const G = (grid || []).map(r => r || []);
  const labOf = (r, upto) => { const p = []; for (let c = 0; c < upto; c++) { const v = r[c]; if (typeof v === 'string' && v.trim()) p.push(v.trim()); } return p; };
  /* 기본급 줄 */
  let rB = -1, firstAmt = 99;
  for (let i = 0; i < G.length && rB < 0; i++) { const r = G[i]; for (let c = 0; c < Math.min(r.length, 6); c++) if (typeof r[c] === 'string' && /기본급|기본급여/.test(r[c].replace(/\s/g, ''))) { const nums = r.map((v, k) => k > c && typeof v === 'number' && v > 1000 ? k : -1).filter(k => k >= 0); if (nums.length) { rB = i; firstAmt = nums[0]; } break; } }
  if (rB < 0) return null;
  let amt = G[rB].map((v, k) => k >= firstAmt && typeof v === 'number' && v > 1000 ? k : -1).filter(k => k >= 0);
  /* 머리줄 — 기본급 위쪽에서 금액 열 위의 글자 */
  const hdrRows = []; for (let i = 0; i < rB; i++) { const r = G[i], lab = labOf(r, firstAmt).join(''); if (/인원|최저|통상|시급|근로시간|환산|휴게|근무시간|시간외|야간|심야/.test(lab.replace(/\s/g, ''))) continue; if (amt.some(c => typeof r[c] === 'string' && r[c].trim() && !/^\d+(\.\d+)?\s*(h|시간)?$/i.test(r[c].trim()))) hdrRows.push(i); }
  const lab = {}, grp = {};
  hdrRows.forEach((i, n) => { const r = G[i]; let carry = ''; const maxC = Math.max(...amt) + 3;
    for (let c = firstAmt; c <= maxC; c++) { const v = typeof r[c] === 'string' ? r[c].replace(/\s+/g, ' ').trim() : ''; if (v) carry = v; else if (n > 0 || !hdrRows.length) carry = n === 0 ? carry : '';
      if (!amt.includes(c)) continue; const t = v || (n === 0 ? carry : ''); if (!t) continue;
      if (n === 0 && hdrRows.length > 1) grp[c] = t; else lab[c] = (lab[c] ? lab[c] + ' ' : '') + t; } });
  amt = amt.filter(c => !/월간|총액|합계|평균|년간|연간|도급비|산출|비고|구분|^12$/.test(((grp[c] || '') + ' ' + (lab[c] || '')).replace(/\s/g, '')));
  if (!amt.length) return null;
  const sheetPart = ezPartOf(sheetName) || ezPartOf(fileName) || '';
  const cols = amt.map((c, i) => { const g = grp[c] || '', l = (lab[c] || '').replace(/\n/g, ' ').trim(), part = ezPartOf(g) || ezPartOf(l) || sheetPart || '용역';
    const label = [g && !ezPartOf(g) ? g : '', l].filter(Boolean).join(' ').trim() || `열 ${i + 1}`; return { c: 'c' + c, ci: c, label, part, heads: 0, tong: 0, hrs: 0, fee: 0 }; });
  { const seen = {}; cols.forEach(x => { const k = x.part + x.label; seen[k] = (seen[k] || 0) + 1; if (seen[k] > 1) x.label += ` (${seen[k]})`; }); }
  const C = k => cols.find(x => x.ci === k);
  /* 기본 정보 줄 */
  for (let i = 0; i < rB; i++) { const r = G[i], L = labOf(r, firstAmt).join('').replace(/\s/g, ''); const put = f => amt.forEach(c => { const v = numOf(r[c]); if (v != null) C(c)[f] = v; });
    if (/인원/.test(L)) put('heads'); else if (/통상시급/.test(L)) put('tong'); else if (/실근로시간/.test(L)) put('hrs'); }
  /* 항목 줄 */
  const rows = []; let sec = 'dir', gaRate = 0, prRate = 0, n = 0;
  const rateIn = (r, last) => { const idx = r.map((_, c) => c).filter(c => !amt.includes(c) && c >= firstAmt); if (last) idx.reverse(); for (const c of idx) { const v = r[c]; if (typeof v === 'number' && v > 0 && v < 0.2) return +(v * 100).toFixed(4); if (typeof v === 'string') { const m = /(\d+(?:\.\d+)?)\s*%/.exec(v); if (m) return +m[1]; } } return 0; };
  for (let i = rB; i < G.length; i++) {
    const r = G[i], parts = labOf(r, firstAmt), raw = parts.join(' '), meaning = parts.map(ezClean).filter(x => x && !EZ_CAT.test(x)), L = meaning.length ? meaning[meaning.length - 1] : ezClean(raw);
    if (!L) continue;
    const vals = {}; let any = 0; amt.forEach(c => { const v = numOf(r[c]); if (v != null && v !== 0) { vals['c' + c] = v; any = 1; } });
    if (/견적금액|계약금액|도급금액|청구금액/.test(L)) { amt.forEach(c => { const v = numOf(r[c]); if (v) C(c).fee = v; }); break; }
    if (/일반관리비/.test(L)) { gaRate = rateIn(r, 1); rows.push({ id: 'ga', label: '일반관리비', kind: 'ga', sec: 'tot', rate: gaRate, vals }); continue; }
    if (/이윤|기업이익/.test(L)) { prRate = rateIn(r, 1); rows.push({ id: 'pr', label: '기업이윤', kind: 'profit', sec: 'tot', rate: prRate, vals }); continue; }
    if (EZ_TOT.test(L)) { if (/노무비계|노무비/.test(L) || /노무비계/.test(raw.replace(/\s/g, ''))) sec = 'exp'; continue; }
    const ins = ezIns(L), t = upTypeOf(L);
    let kind;
    if (ins) kind = ins; else if (/검진/.test(L)) kind = 'exam'; else if (/장애인/.test(L)) kind = 'dis';
    else if (sec === 'exp') kind = 'exp';
    else if (/기본급/.test(L)) kind = 'base'; else if (/퇴직/.test(L)) kind = 'ret'; else if (/연차|년차/.test(L)) kind = 'leave'; else if (EZ_HOURLY.test(L)) kind = 'hourly'; else if (/상여/.test(L)) kind = 'bonus'; else kind = 'allow';
    if (!any && !ins) continue;
    rows.push({ id: 'r' + (n++), label: L, kind, sec: ['hea', 'ltc', 'pen', 'emp', 'ind', 'wc', 'asb', 'exam', 'dis'].includes(kind) ? 'ind' : sec === 'exp' ? 'exp' : 'dir', rate: ins ? rateIn(r) : 0, vals, t });
  }
  if (!cols.some(x => x.fee)) return null;
  cols.forEach(x => { if (!x.heads) x.heads = 1; });
  return { id: 't' + uid(), name: [...new Set(cols.map(x => x.part))].join(' · ') || sheetName, sheet: sheetName, file: fileName, cols: cols.map(({ ci, ...x }) => x), rows, gaRate, prRate };
}

/* ---------- 저장 구조: up(사업장 · 연도).ez = { tables, exp, fill } / wk(사업장).list[] = 사람 ---------- */
const ezUp = (key, y) => PF.up[`up_${key}_${y}`] || null;
const ezTabs = (key, y) => ((ezUp(key, y) || {}).ez || {}).tables || [];
const ezCfg = (key, y) => Object.assign({ exp: {}, fill: true }, (ezUp(key, y) || {}).ez || {});
function ezSave(key, y, patch) {
  const old = ezUp(key, y) || { id: `up_${key}_${y}`, site: key, year: y, from: `${y}-01`, co: coNameOf(SITE[key]), heads: 0, leaveDays: 15, items: [] };
  const ez = Object.assign({}, old.ez || {}, patch), T = ez.tables || [];
  /* 예전 계산(조직 손익 합계)과도 맞도록 단가표 항목을 종류별 합계로 함께 저장 */
  const by = {}; let heads = 0, fee = 0;
  T.forEach(tb => { tb.cols.forEach(c => { heads += +c.heads || 0; fee += (+c.fee || 0) * (+c.heads || 0); }); tb.rows.forEach(r => { const t = r.kind === 'base' ? 'wage' : r.kind === 'hourly' ? 'ot' : r.kind === 'exp' ? (upTypeOf(r.label) || 'exp') : r.kind === 'profit' ? 'profit' : r.kind === 'exam' ? 'wel' : r.t || upTypeOf(r.label); const v = tb.cols.reduce((a, c) => a + (+r.vals[c.c] || 0) * (+c.heads || 0), 0); if (!v) return; by[t + '|' + r.label] = (by[t + '|' + r.label] || 0) + v; }); });
  const items = Object.entries(by).map(([k, v], i) => { const [t, n] = k.split('|'); return { id: 'e' + i, n, t: UP_T[t] ? t : 'allow', amt: Math.round(v) }; });
  const rec = Object.assign({}, old, { ez, heads: heads || old.heads, fee: fee || old.fee, items: T.length ? items : old.items, co: old.co || coNameOf(SITE[key]) });
  delete rec._fb; putRec('up', rec); CALC.clear();
}
const ezPeople = key => wkOf(key);
/* 🗑 단가표 모두 지우기 — 그 해(또는 모든 해) 단가표 · 경비 조정 · 결원 설정을 지워 처음 상태로 */
function ezWipe(key, years, people) {
  years.forEach(yy => { const u = ezUp(key, yy); if (u) delRec('up', u.id || `up_${key}_${yy}`); });
  const keepT = new Set(upList(key).flatMap(u => ((u.ez || {}).tables || []).map(t => t.id)));
  if (people) { if (PF.wk['wk_' + key]) delRec('wk', 'wk_' + key); }
  else { const L = ezPeople(key).map(p => keepT.has(p.tb) ? p : Object.assign({}, p, { tb: '', col: '' })); if (L.length) ezSavePeople(key, L); }
  UI.ezSel = (UI.ezSel || []).filter(k => k !== key); saveUI(); CALC.clear();
}
function ezWipeAsk(key, y) {
  const ys = upList(key).filter(u => u.ez && (u.ez.tables || []).length).map(u => +u.year).sort(), P = ezPeople(key);
  openModal(`<h3>🗑 ${esc(SITE[key].name)} — 단가표 지우기</h3>
    <p>이 사업장의 계약단가표 · 사업장 경비 조정 · 결원 설정을 지워 <b>아무 내용이 없는 처음 상태</b>로 되돌립니다. 지운 뒤에는 되돌릴 수 없으니, 필요하면 먼저 엑셀을 내려받아 두세요.</p>
    <div class="field"><label>지울 연도</label><select id="ezWy"><option value="${y}">${y}년만</option>${ys.length > 1 || (ys.length && ys[0] !== y) ? `<option value="all">모든 연도(${ys.join(' · ')}년)</option>` : ''}</select></div>
    <label style="display:block;margin-top:6px"><input type="checkbox" id="ezWp"> 근무자 명부(${P.length}명)도 함께 지우기 <span class="mini" style="display:inline">— 체크하지 않으면 명부는 남고 「근무지 미배치」가 됩니다</span></label>
    <div class="field" style="margin-top:8px"><label>확인 — 「지우기」라고 입력하세요</label><input id="ezWc" placeholder="지우기"></div>
    <div class="mrow"><button class="btn" id="ezWn">닫기</button><button class="btn" id="ezWok" style="background:#C0392B;color:#fff" disabled>🗑 지우기</button></div>`, md => {
    const ok = md.querySelector('#ezWok'); md.querySelector('#ezWc').oninput = e => ok.disabled = e.target.value.trim() !== '지우기';
    md.querySelector('#ezWn').onclick = closeModal;
    ok.onclick = () => { const all = md.querySelector('#ezWy').value === 'all', pp = md.querySelector('#ezWp').checked; ezWipe(key, all ? ys : [y], pp); closeModal(); toast(`${SITE[key].name} ${all ? '모든 연도' : y + '년'} 단가표${pp ? ' · 근무자 명부' : ''}를 지웠습니다`, 4000); renderHeroStats(); RENDER.easy(); };
  });
}
/* 명부 점검 — 정원 초과 · 날짜 오류 · 계산 제외 */
function ezPeopleWarn(T, P, R) {
  const W = [], ym = EZ.ym, now = P.map(ezPv);
  T.forEach(tb => tb.cols.forEach(c => { const n = now.filter(p => p.tb === tb.id && p.col === c.c && ezFrac(p, ym) > 0).length, h = +c.heads || 0; if (n > h + 0.001) W.push(`${c.label} 정원 ${nf(h)}명에 ${n}명(초과분은 원가만 늘어남)`); }));
  const bad = P.filter(p => (p.hire && !ezOkD(p.hire)) || (p.quit && !ezOkD(p.quit)) || (p.birth && !ezOkD(p.birth)) || (ezOkD(p.hire) && ezOkD(p.quit) && p.quit < p.hire));
  if (bad.length) W.push(`날짜를 확인할 사람 ${bad.length}명: ${bad.slice(0, 5).map(p => esc(p.name)).join(' · ')}${bad.length > 5 ? ' 외' : ''}`);
  const nob = P.filter(p => !p.birth).length; if (nob) W.push(`생년월일 없는 사람 ${nob}명(국민연금 · 고용보험 나이 판단 불가 → 가입으로 계산)`);
  if (R && R.warn && R.warn.length) W.push(`계산에서 뺀 사람(입사일 · 퇴사일을 고치면 들어감): ${R.warn.slice(0, 5).map(esc).join(' · ')}`);
  return W.length ? `<div class="mini" style="margin:4px 0 0;padding:6px 10px;border-left:3px solid #E8750A;background:#FFF7E6;color:#8A4B00">⚠ ${W.join('<br>⚠ ')}</div>` : '';
}
function ezSavePeople(key, list) { const o = PF.wk['wk_' + key] || {}, r = Object.assign({}, o, { id: 'wk_' + key, site: key, list }); if (SITE[key] && SITE[key].sample) r.sample = true; putRec('wk', r); CALC.clear(); }

/* ---------- 개인 원가(한 달, 그 사람이 한 달 꽉 근무 기준) ---------- */
function ezColCtx(tb, col) {
  const v = r => +r.vals[col.c] || 0, R = tb.rows, dirRows = R.filter(r => r.sec === 'dir');
  const base = R.filter(r => r.kind === 'base').reduce((a, r) => a + v(r), 0), hrs = +col.hrs || 209;
  const allows = dirRows.filter(r => r.kind === 'allow'), sumA = allows.reduce((a, r) => a + v(r), 0), sumAT = allows.filter(r => !EZ_NOTAX.test(r.label)).reduce((a, r) => a + v(r), 0);
  const tongC = +col.tong || (base + sumA) / hrs, diff = tongC * hrs - base;
  const incl = Math.abs(diff - sumA) <= Math.max(1000, base * 0.01) ? 'all' : Math.abs(diff - sumAT) <= Math.max(1000, base * 0.01) ? 'tax' : diff > 1000 ? 'all' : 'none';
  const B0 = dirRows.filter(r => r.kind !== 'ret' && !EZ_NOTAX.test(r.label)).reduce((a, r) => a + v(r), 0);
  return { v, base, hrs, tongC, incl, B0, hasWc: R.some(r => r.kind === 'wc' && v(r) > 0), hasAsb: R.some(r => r.kind === 'asb' && v(r) > 0) };
}
function ezPersonCost(key, y, tb, col, p, ym) {
  const X = ezColCtx(tb, col), co = (ezUp(key, y) || {}).co || coNameOf(SITE[key]), RA = insRates(co, y), STD = coStd(co, y), CS = coSet(co), cfg = ezCfg(key, y);
  const out = {}, note = {}, P = p || {}, A = P.allow || {};
  const me = ymEnd(ym), age = P.birth ? ageAt(P.birth, me) : null, hireAge = P.birth && P.hire ? ageAt(P.birth, P.hire) : null;
  /* 수당 — 개인 조정 */
  let dT = 0, dAll = 0, dTong = 0;
  tb.rows.filter(r => r.sec === 'dir' && r.kind === 'allow').forEach(r => { const c = X.v(r), a = A[r.id] != null && A[r.id] !== '' ? +A[r.id] : c, d = a - c; out[r.id] = a; if (d) { dAll += d; if (!EZ_NOTAX.test(r.label)) dT += d; if (X.incl === 'all' || (X.incl === 'tax' && !EZ_NOTAX.test(r.label))) dTong += d; } });
  const ex = (P.extra || []).filter(x => +x.amt); ex.forEach((x, i) => { out['x' + i] = +x.amt; dAll += +x.amt; if (!EZ_NOTAX.test(x.n)) { dT += +x.amt; if (X.incl !== 'none') dTong += +x.amt; } });
  const tongP = X.tongC + dTong / X.hrs, ratio = X.tongC ? tongP / X.tongC : 1;
  /* 급여 줄 */
  let sumC = 0, sumP = 0;
  tb.rows.filter(r => r.sec === 'dir' && r.kind !== 'ret').forEach(r => { const c = X.v(r); let a = c; if (r.kind === 'allow') a = out[r.id]; else if (r.kind === 'hourly' || r.kind === 'leave') a = c * ratio; out[r.id] = a; sumC += c; sumP += a; if (!EZ_NOTAX.test(r.label) && r.kind !== 'allow') dT += a - c; });
  ex.forEach((x, i) => sumP += +x.amt);
  tb.rows.filter(r => r.kind === 'ret').forEach(r => { const c = X.v(r); out[r.id] = sumC ? c * sumP / sumC : c; });
  /* 4대보험 — 나이 · 실제 요율 */
  const job = roleJob(P.role) || ({ 보안: 'sec', 미화: 'cln', 시설: 'fac', 주차: 'prk' })[col.part] || 'sec', SJ = STD && STD.job && STD.job[job];
  let heaP = 0;
  tb.rows.filter(r => r.sec === 'ind').forEach(r => {
    const c = X.v(r), rc = +r.rate || 0, B = rc ? c / (rc / 100) : X.B0, Bp = B + dT;
    let a = c;
    if (r.kind === 'hea') { a = Bp * RA.hea / 100; heaP = a; }
    else if (r.kind === 'ltc') a = (heaP || 0) * RA.ltc / 100;
    else if (r.kind === 'pen') { a = age != null && age >= 60 ? 0 : Bp * RA.pen / 100; if (age != null && age >= 60) note.pen = `만 ${age}세 — 국민연금 제외`; }
    else if (r.kind === 'emp') { const ex65 = hireAge != null && hireAge >= 65 && !P.emp65; a = Bp * ((ex65 ? 0 : RA.ui) + RA.stab) / 100; if (ex65) note.emp = '65세 이후 입사 — 실업급여 제외'; }
    else if (r.kind === 'ind') a = Bp * (SJ && SJ.ind != null ? (+SJ.ind + (X.hasWc ? 0 : +(SJ.wc || 0)) + (X.hasAsb ? 0 : +(SJ.asb || 0))) : rc || (B ? c / B * 100 : 0)) / 100;
    else if ((r.kind === 'wc' || r.kind === 'asb') && !c) a = 0;
    else if (r.kind === 'wc') a = Bp * (SJ && SJ.wc != null ? +SJ.wc : rc) / 100;
    else if (r.kind === 'asb') a = Bp * (SJ && SJ.asb != null ? +SJ.asb : rc) / 100;
    else if (r.kind === 'dis') a = CS.disOk ? 0 : c;
    out[r.id] = a;
  });
  /* 경비 — 사업장 운영 기준(1인 월) → 회사 기준원가 → 계약 */
  tb.rows.filter(r => r.sec === 'exp').forEach(r => { const c = X.v(r), k = r.label, ov = cfg.exp[k]; let a = c;
    if (ov != null && ov !== '') a = c ? +ov : 0;
    else if (STD && STD.head) { const nm = k.replace(/\s/g, ''), hit = Object.keys(STD_HEAD).filter(h => +STD.head[h] > 0 && STD_HEAD[h][1].test(nm)); if (hit.length && (c || STD.add)) a = hit.reduce((s, h) => s + (+STD.head[h]), 0); }
    out[r.id] = a; });
  /* 단가표에 없는 회사 기준원가(피복 · 교육 · 위험) — 받지 않는데 쓰는 돈 */
  if (STD && STD.head && STD.add) Object.keys(STD_HEAD).filter(h => +STD.head[h] > 0 && !tb.rows.some(r => r.sec === 'exp' && STD_HEAD[h][1].test(r.label.replace(/\s/g, '')))).forEach(h => out['std_' + h] = +STD.head[h]);
  const direct = Object.values(out).reduce((a, x) => a + (+x || 0), 0);
  const daily = tongP * 8;
  return { rows: out, direct, tong: tongP, daily, note, age, hireAge, ret: tb.rows.filter(r => r.kind === 'ret').reduce((a, r) => a + out[r.id], 0), leave: tb.rows.filter(r => r.kind === 'leave').reduce((a, r) => a + out[r.id], 0), extra: ex };
}
const ezContract = (tb, col) => { const o = {}; tb.rows.filter(r => r.sec !== 'tot').forEach(r => o[r.id] = +r.vals[col.c] || 0); return { rows: o, direct: Object.values(o).reduce((a, x) => a + x, 0) }; };
/* 그 달 근무 비율(입사 · 퇴사일) */
/* 안정화 — 명부 값 정리(잘못된 날짜 · 숫자는 비움, 연차는 0 이상) */
const ezOkD = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(parseD(d)) && isoD(parseD(d)) === d ? d : '';
function ezPv(p) {
  const q = Object.assign({}, p, { name: String(p.name || '(이름 없음)'), birth: ezOkD(p.birth), hire: ezOkD(p.hire), quit: ezOkD(p.quit), from: ezOkD(p.from) });
  if ((p.hire && !q.hire) || (p.quit && !q.quit) || (q.hire && q.quit && q.quit < q.hire)) q._bad = 1; /* 날짜가 잘못된 사람은 계산에서 빼고 ③에 알림 */
  q.lv = Object.fromEntries(Object.entries(p.lv || {}).map(([k, v]) => [k, Math.max(0, +v || 0)]).filter(([k, v]) => /^\d{4}-\d{2}$/.test(k) && v));
  q.allow = Object.fromEntries(Object.entries(p.allow || {}).filter(([, v]) => v !== '' && v != null && isFinite(+v)).map(([k, v]) => [k, +v]));
  q.extra = (p.extra || []).filter(e => e && isFinite(+e.amt) && +e.amt).map(e => ({ n: String(e.n || '추가 수당'), amt: +e.amt }));
  return q;
}
function ezFrac(p, ym) { const s = `${ym}-01`, e = ymEnd(ym), h = [p.hire || '0000-01-01', p.from || ''].sort().pop(), q = p.quit || '9999-12-31'; if (h > e || q < s) return 0; const a = h > s ? h : s, b = q < e ? q : e; const dim = +e.slice(8); return (parseD(b) - parseD(a)) / 864e5 / dim + 1 / dim; }

/* ---------- 사업장 · 연도 계산 — 열별 · 월별 ---------- */
function ezCalc(key, y) {
  const ck = 'ez|' + key + '|' + y; if (CALC.has(ck)) return CALC.get(ck);
  const T = ezTabs(key, y); if (!T.length) { CALC.set(ck, null); return null; }
  const cfg = ezCfg(key, y), P = ezPeople(key).map(ezPv), months = [], warn = [];
  const colKey = (tb, c) => tb.id + '|' + c.c;
  for (let m = 1; m <= 12; m++) {
    const ym = `${y}-${pad(m)}`, M = { ym, rev: 0, cost: 0, cc: 0, lu: 0, luD: 0, ret: 0, lvs: 0, cols: {}, ev: [] };
    T.forEach(tb => tb.cols.forEach(col => {
      const ps = P.filter(p => p.tb === tb.id && p.col === col.c), heads = +col.heads || 0;
      let cost = 0, n = 0, tg = 0; const rows = {};
      ps.forEach(p => { try { if (p._bad) { if (!warn.includes(p.name)) warn.push(p.name); return; } const f = ezFrac(p, ym); if (!f || !isFinite(f)) return; const pc = ezPersonCost(key, y, tb, col, p, ym); if (!isFinite(pc.direct)) throw new Error('원가 계산 불가'); cost += pc.direct * f; n += f; tg += pc.tong * f; Object.entries(pc.rows).forEach(([k, v]) => rows[k] = (rows[k] || 0) + v * f);
        const lv = +((p.lv || {})[ym] || 0); if (lv) { M.lu += lv * pc.daily; M.luD += lv; M.ev.push({ k: 'lu', n: `${p.name} 연차 ${nf(lv, 1)}일 사용 — 받아온 연차비용 ${nf(lv, 1)}일분 지급하지 않음`, a: lv * pc.daily, part: col.part, who: p.name }); }
        if (p.quit && p.quit.slice(0, 7) === ym && !p.moved) ezQuit(key, y, tb, col, p, ym, pc, M); } catch (e) { console.warn('ez person', p.name, e); if (!warn.includes(p.name)) warn.push(p.name); } });
      const vc = cfg.fill ? Math.max(0, heads - n) : 0;
      if (vc > 0.001) { const pc = ezPersonCost(key, y, tb, col, null, ym); cost += pc.direct * vc; tg += pc.tong * vc; Object.entries(pc.rows).forEach(([k, v]) => rows[k] = (rows[k] || 0) + v * vc); }
      const rev = (+col.fee || 0) * heads, cc = ezContract(tb, col).direct * heads;
      M.cols[colKey(tb, col)] = { rev, cost, cc, n, vc, rows, part: col.part, tong: (n + vc) ? tg / (n + vc) : 0 }; M.rev += rev; M.cost += cost; M.cc += cc;
    }));
    M.net = M.cost - M.lu - M.ret - M.lvs; M.prof = M.rev - M.net; M.rate = M.rev ? M.prof / M.rev * 100 : 0;
    months.push(M);
  }
  const Y = months.reduce((a, M) => { ['rev', 'cost', 'cc', 'lu', 'luD', 'ret', 'lvs', 'net', 'prof'].forEach(k => a[k] = (a[k] || 0) + M[k]); return a; }, {}); Y.rate = Y.rev ? Y.prof / Y.rev * 100 : 0;
  const R = { key, y, T, months, Y, cfg, warn }; CALC.set(ck, R); return R;
}
/* 퇴사 정산 — 「366일」 기준
 *  · 입사 후 1년(366일째 근무) 전에 퇴사 → 퇴직금이 생기지 않아 받아온 퇴직충당금 전부 회사로 환입
 *  · 연차 — 입사 1년 미만: 받아온 연차비용 − 생긴 월차(만근 1개월마다 1일, 최대 11일; 쓴 날은 「연차 소진」에서 이미 손익)
 *           1년 이상: 마지막 연차 산정기간(직전 입사기념일 ~ 퇴사)이 1년(366일)이 안 되어 그 기간 연차가 생기지 않음
 *           → 그 기간 받아온 연차비용 전부 손익(직전 기간에 생긴 연차는 그 전 기간 연차비용으로 정산) */
const ezAddY = (d, n) => { const x = parseD(d); return isoD(new Date(x.getFullYear() + n, x.getMonth(), x.getDate())); };
function ezYears(hire, quit) { let n = 0; while (ezAddY(hire, n + 1) <= quit) n++; return n; }
function ezQuit(key, y, tb, col, p, ym, pc, M) {
  if (!p.hire) return;
  const Yc = ezYears(p.hire, p.quit), ten = monthsSpan(p.hire, p.quit), days = Math.round((parseD(p.quit) - parseD(p.hire)) / 864e5) + 1;
  if (Yc === 0) { const g = pc.ret * ten; if (Math.abs(g) >= 1) { M.ret += g; M.ev.push({ k: 'ret', n: `${p.name} 입사 1년(366일) 미만 퇴사(${nf(days)}일 근무) — 받아온 퇴직충당금 ${nf(ten, 1)}개월분 회사로 환입`, a: g, part: col.part, who: p.name }); } }
  const ls = ezAddY(p.hire, Yc), mLY = Math.max(0, monthsSpan(ls, p.quit)), accr = pc.leave * mLY;
  const used = Object.entries(p.lv || {}).filter(([k]) => k >= ls.slice(0, 7) && k <= ym).reduce((a, [, v]) => a + (+v || 0), 0);
  let g, txt;
  if (Yc === 0) { const ent = Math.min(11, Math.floor(ten)), pay = Math.max(0, ent - used) * pc.daily; g = accr - used * pc.daily - pay; txt = `${p.name} 입사 1년(366일) 미만 퇴사 — 받아온 연차비용 ${nf(mLY, 1)}개월분 − 월차 ${ent}일(사용 ${nf(used, 1)}일 · 미사용 ${nf(Math.max(0, ent - used), 1)}일 지급)`; }
  else { g = accr; txt = `${p.name} 근속 ${Yc}년 — 마지막 연차 산정기간(${fmtDs(ls)} ~ ${fmtDs(p.quit)})이 1년(366일) 미달, 그 기간 받아온 연차비용 ${nf(mLY, 1)}개월분 전부 손익`; }
  if (Math.abs(g) >= 1) { M.lvs += g; M.ev.push({ k: 'lvs', n: txt, a: g, part: col.part, who: p.name }); }
}
/* 부분(직종)별 보기 — 표 × 직종 */
function ezViews(R) { const V = []; R.T.forEach(tb => { [...new Set(tb.cols.map(c => c.part))].forEach(pt => V.push({ tb, part: pt, cols: tb.cols.filter(c => c.part === pt), name: pt })); }); const cnt = {}; V.forEach(v => cnt[v.name] = (cnt[v.name] || 0) + 1); V.forEach((v, i) => { if (cnt[v.name] > 1) v.name = `${v.part}(${v.tb.sheet || i + 1})`; }); return V; }
/* 보기 × 기준월 — 계약 vs 운영 표(1인 평균 · 월 합계) */
function ezViewTable(R, V, ym) {
  const M = R.months.find(x => x.ym === ym) || R.months[0], tb = V.tb, key = R.key, y = R.y;
  const cc = V.cols.map(col => { const S = M.cols[tb.id + '|' + col.c] || { rows: {}, cost: 0, rev: 0, cc: 0, n: 0, vc: 0 }, h = +col.heads || 1, eff = (S.n + S.vc) || h; return { col, S, h, eff }; });
  const extra = {}; R.T && ezPeople(key).filter(p => p.tb === tb.id && V.cols.some(c => c.c === p.col)).forEach(p => (p.extra || []).forEach((x, i) => { if (+x.amt) extra[x.n] = 1; }));
  const rows = tb.rows.filter(r => r.sec !== 'tot').map(r => ({ r, c: cc.map(x => +r.vals[x.col.c] || 0), o: cc.map(x => (x.S.rows[r.id] || 0) / x.eff), cT: cc.reduce((a, x) => a + (+r.vals[x.col.c] || 0) * x.h, 0), oT: cc.reduce((a, x) => a + (x.S.rows[r.id] || 0), 0) }));
  /* 개인 추가 수당 */
  const xr = {}; ezPeople(key).filter(p => p.tb === tb.id && V.cols.some(c => c.c === p.col)).forEach(p => { const f = ezFrac(p, ym); (p.extra || []).forEach(x => { if (!+x.amt) return; const k = x.n; xr[k] = xr[k] || { n: k, by: {} }; xr[k].by[p.col] = (xr[k].by[p.col] || 0) + (+x.amt) * f; }); });
  Object.values(xr).forEach(x => rows.splice(rows.filter(z => z.r.sec === 'dir' && z.r.kind !== 'ret').length, 0, { r: { id: 'x:' + x.n, label: x.n + '(개인 추가)', kind: 'allow', sec: 'dir' }, c: cc.map(() => 0), o: cc.map(c => (x.by[c.col.c] || 0) / c.eff), cT: 0, oT: Object.values(x.by).reduce((a, v) => a + v, 0) }));
  [...new Set(cc.flatMap(x => Object.keys(x.S.rows).filter(k => k.startsWith('std_'))))].forEach(k => { const h = k.slice(4); rows.push({ r: { id: k, label: `${STD_HEAD[h][0]}(기준원가)`, kind: 'std', sec: 'exp' }, c: cc.map(() => 0), o: cc.map(x => (x.S.rows[k] || 0) / x.eff), cT: 0, oT: cc.reduce((a, x) => a + (x.S.rows[k] || 0), 0) }); });
  const sum = (sec, f) => rows.filter(z => z.r.sec === sec).reduce((a, z) => a + f(z), 0);
  return { M, cc, rows, sum };
}
/* 차이 사유 */
function ezWhy(R, V, z) {
  const r = z.r, co = (ezUp(R.key, R.y) || {}).co || coNameOf(SITE[R.key]), RA = insRates(co, R.y), d = z.cT - z.oT;
  if (Math.abs(d) < 1) return '';
  if (r.kind === 'pen') { const ps = ezPeople(R.key).filter(p => p.tb === V.tb.id && V.cols.some(c => c.c === p.col) && p.birth && ageAt(p.birth, `${R.y}-01-31`) >= 60); return `계약 ${nf(r.rate, 2)}% · 만 60세 이상 ${ps.length}명 국민연금 제외`; }
  if (r.kind === 'emp') return `계약 ${nf(r.rate, 2)}% → 실제 ${nf(RA.emp, 2)}%(실업 ${nf(RA.ui, 2)} + 안정 · 직능 ${nf(RA.stab, 2)})`;
  if (r.kind === 'ltc') return `계약 ${nf(r.rate, 2)}% → 실제 ${nf(RA.ltc, 2)}%`;
  if (r.kind === 'hea') return r.rate && Math.abs(r.rate - RA.hea) > 0.001 ? `${nf(r.rate, 3)}% → ${nf(RA.hea, 3)}%` : '보수 차이(수당 조정)';
  if (['ind', 'wc', 'asb'].includes(r.kind)) { const STD = coStd(co, R.y), J = STD && STD.job && STD.job[({ 보안: 'sec', 미화: 'cln', 시설: 'fac', 주차: 'prk' })[V.part] || 'sec']; return J && J[r.kind] != null ? `계약 ${nf(r.rate, 3)}% → 회사 기준원가 ${nf(+J[r.kind], 3)}%${r.kind === 'ind' ? '(임금채권 · 석면 줄이 없으면 합산)' : ''}` : '직종별 회사 요율 · 보수 차이'; }
  if (r.kind === 'allow') return '개인별 수당 조정';
  if (r.kind === 'hourly' || r.kind === 'leave') return '수당 조정에 따른 통상시급 차이';
  if (r.kind === 'ret') return '급여 · 연차 합계 ÷ 12';
  if (r.kind === 'dis') return '장애인 의무고용 달성(부담금 0)';
  if (r.kind === 'std') return `단가표에 없음 — 회사 기준원가 1인 ${won(z.o.find(x => x) || 0)}`;
  if (r.sec === 'exp') { const o = V.cols.length ? z.o.find((x, i) => z.c[i]) : 0, c = z.c.find(x => x); return c ? `1인 ${won(c)} → ${won(o)}` : ''; }
  if (r.id && String(r.id).startsWith('x:')) return '단가표에 없는 개인 수당';
  return '인원 · 근무 기간 차이';
}

/* =====================================================================
 * 화면
 * ===================================================================== */
RENDER.easy = function renderEasy() {
  try { return ezRenderBody(); } catch (e) {
    console.error('RENDER.easy', e); const host = $('#p-easy'); if (!host) return;
    host.innerHTML = `<div class="card" style="--c:#C0392B"><div class="body"><h3>⚠ 화면을 그리는 중 문제가 생겼습니다</h3><p class="mini">${esc(e.message || String(e))}</p><p>다른 사업장 · 연도를 고르거나 아래 단추를 누르세요. 계속되면 이 문구를 제작자에게 알려 주세요.</p><div class="row" style="gap:6px"><button class="btn pri" id="ezRetry">다시 그리기</button><button class="btn" id="ezReset">첫 사업장으로</button></div></div></div>`;
    host.querySelector('#ezRetry').onclick = () => { CALC.clear(); RENDER.easy(); };
    host.querySelector('#ezReset').onclick = () => { EZ.key = ''; UI.ezSite = ''; EZ.ym = ''; saveUI(); CALC.clear(); RENDER.easy(); };
  }
};
function ezRenderBody() {
  const host = $('#p-easy'); if (!host) return;
  const pool = uSites(myUnit()).filter(s => !s.closed);
  const all = pool.length ? pool : Object.values(SITE);
  if (!EZ.key || !SITE[EZ.key]) EZ.key = UI.ezSite && SITE[UI.ezSite] ? UI.ezSite : ((all.find(s => upList(s.key).some(u => u.ez)) || all[0] || {}).key || '');
  if (!EZ.y) EZ.y = +(UI.ezY || (new Date().getMonth() >= 10 ? new Date().getFullYear() + 1 : new Date().getFullYear()));
  if (!EZ.ym || EZ.ym.slice(0, 4) !== String(EZ.y)) EZ.ym = `${EZ.y}-01`;
  const s = SITE[EZ.key], key = EZ.key, y = EZ.y, ro = !s || siteRO(key), T = ezTabs(key, y), R = ezCalc(key, y), P = ezPeople(key);
  const opts = all.slice().sort((a, b) => a.name.localeCompare(b.name, 'ko')).map(x => `<option value="${x.key}" ${x.key === key ? 'selected' : ''}>${esc(x.name)}${upList(x.key).some(u => u.ez) ? ' ✓' : ''}</option>`).join('');
  host.innerHTML = `
  <div class="ezhead"><h2>🧾 사업장 손익</h2><span class="mini">① 계약단가표 → ② 원가 기준(회사 기준원가) → ③ 인원(생년월일 · 수당 · 연차 · 입퇴사) → ④ 운영원가 · 월별 · 연간 관리손익 → 엑셀</span></div>
  <div class="card ezbar" style="--c:#0B1F8A"><div class="body" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
    <b style="font-size:15px">🏢 사업장</b><select id="ezS" style="min-width:260px">${opts}</select>
    <span class="pill" style="--c:#0E7C86">${esc(s ? brOf(s) : '')}</span>
    ${ezStdAdm() ? '<label class="btn sm" style="cursor:pointer" title="인사 사원명부(전체 사업장)를 한 번에 올려 사업장별 명부로 나눕니다">👥 사원명부 올리기(전체 사업장)<input type="file" id="ezRu" accept=".xlsx,.xlsm,.xls,.csv" hidden></label><button class="btn sm" id="ezRm" title="통합관리 콘솔 「👥 인원명부」에 올린 사원명부를 바로 가져옵니다">👥 인원명부에서 불러오기(통합관리)</button>' : ''}${ezTabs(key, y).length ? `<span class="row" style="gap:4px;align-items:center;padding:2px 8px;border:1px solid #1B7A34;border-radius:8px"><b class="mini" style="display:inline;color:#1B7A34">📑 ${esc(SITE[key].name)} 손익보고서</b>${['pdf', 'docx', 'pptx'].map(f => `<button class="btn sm pri" data-ezr="${f}">${{ pdf: 'PDF', docx: 'Word', pptx: 'PPT' }[f]}</button>`).join('')}</span>` : ''}<span style="margin-left:auto;display:flex;gap:6px;align-items:center"><button class="btn sm" id="ezYp">◀</button><b style="font-size:16px">${y}년</b><button class="btn sm" id="ezYn">▶</button></span>
  </div></div>
  ${ezAllHtml(y)}
  ${ezStepHtml(1, '계약단가표', T.length ? `${T.length}개 표 · ${T.reduce((a, t) => a + t.cols.length, 0)}개 근무지 · ${nf(T.reduce((a, t) => a + t.cols.reduce((b, c) => b + (+c.heads || 0), 0), 0))}명` : '아직 없음')}
  <div class="card" style="--c:#0B1F8A"><div class="body">
    ${T.length ? `<div class="tblw"><table class="t"><thead><tr><th>표(직종)</th><th>근무지 · 직무</th><th>인원</th><th>견적 월액</th><th>원본</th><th></th></tr></thead><tbody>
      ${T.map(tb => `<tr><td><b>${esc(tb.name)}</b></td><td class="mini">${tb.cols.map(c => `${esc(c.label)} ${nf(c.heads)}명 · ${won(c.fee)}`).join('<br>')}</td><td class="n">${nf(tb.cols.reduce((a, c) => a + (+c.heads || 0), 0))}명</td><td class="n"><b>${won(tb.cols.reduce((a, c) => a + (+c.fee || 0) * (+c.heads || 0), 0))}</b></td><td class="mini">${esc(tb.file || '')}<br>${esc(tb.sheet || '')}</td><td>${ro ? '' : `<button class="btn sm" data-ezdel="${tb.id}">🗑</button>`}</td></tr>`).join('')}
    </tbody></table></div>` : `<div class="empty" style="padding:22px">사업장 계약단가표(견적서) 엑셀을 올리세요 — 「2027 ○○ 보안」 「2027 ○○ 미화」처럼 직종별로 따로 있어도 되고, 관리 · 보안 · 미화가 한 시트에 있어도 됩니다.</div>`}
    ${ro ? '<p class="hint">👁 이 사업장은 보기만 할 수 있습니다.</p>' : `<div class="row" style="margin-top:8px;gap:6px"><label class="btn pri" style="cursor:pointer">📤 단가표 엑셀 올리기<input type="file" id="ezUp" accept=".xlsx,.xlsm,.xls" multiple hidden></label><span class="mini">한 사업장에 여러 장(보안 · 미화) 올려도 됩니다. 같은 직종 표를 다시 올리면 바꿉니다.</span>${T.length ? '<button class="btn sm" id="ezWipe" style="margin-left:auto;border-color:#C0392B;color:#C0392B">🗑 단가표 모두 지우기(처음 상태로)</button>' : ''}</div>`}
  </div></div>
  ${s ? ezStdHtml(key, y) : ''}
  ${T.length || P.length ? ezPeopleHtml(key, y, T, P, ro, R) : ''}
  ${R ? ezResultHtml(R) : `${ezStepHtml(4, '운영원가 · 관리손익', '단가표를 올리면 계산')}<div class="card" style="--c:#1B7A34"><div class="body"><div class="empty" style="padding:18px">① 계약단가표를 올리면 여기에 <b>계약단가 vs 운영원가 차이</b>, <b>연차 소진</b>, <b>퇴사 연차 정산</b>, <b>1년 미만 퇴직충당금 환입</b>으로 나눈 월별 · 연간 관리손익과 엑셀 · 손익보고서(PDF · Word · PPT) 단추가 나옵니다.${P.length ? ` 지금 명부 ${P.length}명은 단가표를 올리면 직책 · 직무로 근무지에 자동 배치됩니다.` : ''}</div></div></div>`}
  ${T.length ? ezCfgHtml(key, y, R, ro) : ''}`;
  bindEasy(host); bindEzStd(host, key, y); bindEzAll(host); const rm = host.querySelector('#ezRm'); if (rm) rm.onclick = ezRosterFromMaster; const ru = host.querySelector('#ezRu'); if (ru) ru.onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) ezRosterUpload(f); };
}
const ezStepHtml = (n, t, sub) => `<div class="ezstep"><span class="ezn">${n}</span><b>${t}</b><span class="mini">${esc(sub || '')}</span></div>`;
function ezColOpts(T, sel) { return `<option value="">— 근무지 고르기 —</option>` + T.map(tb => tb.cols.map(c => `<option value="${tb.id}|${c.c}" ${sel === tb.id + '|' + c.c ? 'selected' : ''}>${esc(c.part)} · ${esc(c.label)}</option>`).join('')).join(''); }
function ezPeopleHtml(key, y, T, P, ro, R) {
  const me = `${y}-01-31`, colName = p => { const tb = T.find(t => t.id === p.tb), c = tb && tb.cols.find(x => x.c === p.col); return c ? `${c.part} · ${c.label}` : ''; };
  const place = T.map(tb => tb.cols.map(c => { const n = P.filter(p => p.tb === tb.id && p.col === c.c && (!p.quit || p.quit >= `${y}-01-01`)).length; return `<span class="pill" style="--c:${n === +c.heads ? '#1B7A34' : n ? '#E8750A' : '#8A8A8A'}">${esc(c.part)} ${esc(c.label)} ${n}/${nf(c.heads)}</span>`; }).join(' ')).join(' ');
  const L = P.slice().sort((a, b) => colName(a).localeCompare(colName(b), 'ko') || String(a.name).localeCompare(String(b.name), 'ko'));
  return `${ezStepHtml(3, '인원(명부)', `${P.length}명 · 생년월일로 국민연금 · 고용보험 자동${P.some(p => !p.tb || !T.some(t => t.id === p.tb)) ? ` · 근무지 미배치 ${P.filter(p => !p.tb || !T.some(t => t.id === p.tb)).length}명${T.length ? '' : '(단가표를 올리면 자동 배치)'}` : ''}`)}${ezPeopleWarn(T, P, R)}
  <div class="card" style="--c:#0E7C86"><div class="body">
    <div style="margin-bottom:8px;line-height:2">${place}</div>
    ${L.length ? `<div class="tblw" style="max-height:560px"><table class="t" style="min-width:1100px"><thead><tr><th>이름</th><th>근무지 · 직무</th><th>직책</th><th>생년월일(나이)</th><th>입사일</th><th>퇴사일</th><th>국민연금</th><th>고용보험</th><th>수당 조정</th><th>연차 사용</th><th></th></tr></thead><tbody>
    ${L.map(p => { const age = p.birth ? ageAt(p.birth, me) : null, ha = p.birth && p.hire ? ageAt(p.birth, p.hire) : null, ex65 = ha != null && ha >= 65 && !p.emp65, lv = Object.values(p.lv || {}).reduce((a, v) => a + (+v || 0), 0), na = Object.keys(p.allow || {}).filter(k => p.allow[k] !== '' && p.allow[k] != null).length + (p.extra || []).filter(x => +x.amt).length;
      return `<tr${p.quit && p.quit < `${y}-01-01` ? ' style="opacity:.45"' : ''}><td><b>${esc(p.name)}</b></td><td>${ro ? esc(colName(p)) : `<select data-ezc="${p.id}" style="max-width:220px">${ezColOpts(T, p.tb ? p.tb + '|' + p.col : '')}</select>`}</td><td class="c">${esc(p.role || '')}${p.work || p.dept ? `<span class="mini">${esc([p.work, p.dept].filter(Boolean).join(' · '))}</span>` : ''}</td>
        <td class="c">${p.birth ? fmtDs(p.birth) : '<span style="color:#C0392B">없음</span>'}<span class="mini">${age != null ? '만 ' + age + '세' : ''}</span></td><td class="c">${p.hire ? fmtDs(p.hire) : '-'}</td><td class="c">${p.quit ? fmtDs(p.quit) : ''}</td>
        <td class="c">${age == null ? '<span class="mini">가입(나이 모름)</span>' : age >= 60 ? '<b style="color:#1B7A34">제외</b><span class="mini">만 60세 이상</span>' : '가입'}</td>
        <td class="c">${ex65 ? '<b style="color:#1B7A34">실업급여 제외</b><span class="mini">65세 이후 입사</span>' : ha != null && ha >= 65 ? '계속가입' : '가입'}</td>
        <td class="c">${na ? `<b>${na}건</b>` : '<span class="mini">단가표대로</span>'}</td><td class="c">${lv ? `<b>${nf(lv, 1)}일</b>` : '-'}</td>
        <td style="white-space:nowrap">${ro ? '' : `<button class="btn sm" data-eze="${p.id}">✎</button> <button class="btn sm" data-ezx="${p.id}">🗑</button>`}</td></tr>`; }).join('')}
    </tbody></table></div>` : '<div class="empty">인원을 올리면 사람마다 생년월일 · 입사일 · 퇴사일 · 수당 · 연차가 손익에 반영됩니다. 인원이 없으면 단가표 인원 그대로(계약 기준) 계산합니다.</div>'}
    ${ro ? '' : `<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><label class="btn pri" style="cursor:pointer">📤 인원 엑셀 올리기<input type="file" id="ezPu" accept=".xlsx,.xlsm,.xls,.csv" hidden></label><button class="btn" id="ezPt">📥 이 사업장 인원 양식 받기</button><button class="btn" id="ezPa">➕ 한 명 추가</button></div>
    <p class="hint">어떤 양식이든 「성명 · 직책 · 근무지(업무) · 생년월일 · 입사일 · 퇴사일」 칸이 있으면 읽습니다(주민번호는 앞자리로 생년월일만 계산하고 저장하지 않음). 양식에는 이 사업장 단가표의 수당 칸(조정수당 · 만근수당 · 식대 · 교통비 …)과 1~12월 연차 사용 칸이 들어 있어 개인별로 채워 올리면 됩니다. 근무지는 직책 · 업무 글자로 자동 배치하고, 못 찾으면 위 표에서 고르세요.</p>`}
  </div></div>`;
}
function ezResultHtml(R) {
  const V = ezViews(R), Y = R.Y, M0 = R.months.find(m => m.ym === EZ.ym) || R.months[0];
  const k = (t, v, s, c) => `<div class="kpi" style="--c:${c}"><small>${t}</small><b>${v}</b><span>${s}</span></div>`;
  const vt = V.map(v => ({ v, t: ezViewTable(R, v, EZ.ym) }));
  return `${ezStepHtml(4, '운영원가 · 관리손익', '계약단가표와 같은 모양으로 실제 원가를 계산 — 월별 · 연간')}
  <div class="card" style="--c:#1B7A34"><div class="body">
    <div class="kpis">${k('견적금액(월)', man(M0.rev), `연 ${man(Y.rev)}`, '#0B1F8A')}${k('실제 직접원가(월)', man(M0.net), `연 ${man(Y.net)}`, '#C0392B')}${k('관리손익(월)', man(M0.prof), `${pct(M0.rate)} · ${+EZ.ym.slice(5)}월 기준`, '#1B7A34')}${k('관리손익(연)', man(Y.prof), `${pct(Y.rate)} · 연차소진 ${man(Y.lu)} · 퇴사 정산 ${man(Y.ret + Y.lvs)}`, '#E8750A')}</div>
    <div class="row" style="gap:6px;margin:10px 0;flex-wrap:wrap"><button class="btn pri" data-ezx1="s">📗 간소화 엑셀</button><button class="btn pri" data-ezx1="d">📗 요율반영 상세 엑셀</button><span class="mini" style="margin-left:auto">기준 월</span><select id="ezM">${R.months.map(m => `<option value="${m.ym}" ${m.ym === EZ.ym ? 'selected' : ''}>${+m.ym.slice(5)}월</option>`).join('')}</select></div>
    ${ezCompHtml(R)}
    <h3 style="margin:12px 0 6px">🗓 ${R.y}년 월별 관리손익</h3>
    <div class="tblw"><table class="t" style="min-width:900px"><thead><tr><th>월</th><th>견적금액</th><th>계약 직접원가</th><th>실제 직접원가</th><th>② 단가 vs 원가</th><th>③ 연차 소진</th><th>④ 퇴사 연차</th><th>⑤ 퇴직충당 환입</th><th>관리손익</th><th>관리손익률</th></tr></thead><tbody>
      ${R.months.map(m => `<tr data-ezmo="${m.ym}" style="cursor:pointer${m.ym === EZ.ym ? ';background:var(--soft)' : ''}"><td class="c">${+m.ym.slice(5)}월</td><td class="n">${won(m.rev)}</td><td class="n">${won(m.cc)}</td><td class="n">${won(m.net)}</td><td class="n">${dC(m.cc - m.cost)}</td><td class="n">${m.lu ? dC(m.lu) : '-'}</td><td class="n">${m.lvs ? dC(m.lvs) : '-'}</td><td class="n">${m.ret ? dC(m.ret) : '-'}</td><td class="n"><b>${wonC(m.prof)}</b></td><td class="n">${pctC(m.rate)}</td></tr>`).join('')}
      <tr class="tot"><td class="c">연간</td><td class="n">${won(Y.rev)}</td><td class="n">${won(Y.cc)}</td><td class="n">${won(Y.net)}</td><td class="n">${dC(Y.cc - Y.cost)}</td><td class="n">${dC(Y.lu)}</td><td class="n">${dC(Y.lvs)}</td><td class="n">${dC(Y.ret)}</td><td class="n"><b>${wonC(Y.prof)}</b></td><td class="n">${pctC(Y.rate)}</td></tr>
    </tbody></table></div>
    ${R.months.some(m => m.ev.length) ? `<details style="margin-top:6px"><summary class="mini">연차 소진 · 퇴사 정산 내역 ${R.months.reduce((a, m) => a + m.ev.length, 0)}건</summary><div class="mini" style="line-height:1.8;margin-top:4px">${R.months.map(m => m.ev.map(e => `${+m.ym.slice(5)}월 · ${esc(e.n)} <b>${e.a >= 0 ? '+' : ''}${won(e.a)}</b>`).join('<br>')).filter(Boolean).join('<br>')}</div></details>` : ''}
    ${vt.map(({ v, t }) => ezCompareHtml(R, v, t)).join('')}
  </div></div>`;
}
function ezCompareHtml(R, V, t) {
  const cc = t.cc, sec = { dir: '급여', ind: '보험', exp: '경비' }, H = cc.map(x => `<th>${esc(x.col.label)}<br><span class="mini">${nf(x.h)}명</span></th>`).join('');
  const line = z => `<tr><td>${esc(z.r.label)}</td>${z.c.map(v => `<td class="n" style="color:#0000FF">${v ? nf(Math.round(v)) : '-'}</td>`).join('')}<td class="n">${nf(Math.round(z.cT))}</td>${z.o.map((v, i) => `<td class="n"${Math.abs(v - z.c[i]) >= 1 ? ' style="background:#FFFF99;color:#0000FF;font-weight:700"' : ''}>${v ? nf(Math.round(v)) : '-'}</td>`).join('')}<td class="n"${Math.abs(z.oT - z.cT) >= 1 ? ' style="background:#FFFF99;font-weight:700"' : ''}>${nf(Math.round(z.oT))}</td><td class="n">${dC(z.cT - z.oT)}</td><td class="mini">${esc(ezWhy(R, V, z))}</td></tr>`;
  const sub = (s, n) => { const c = t.rows.filter(z => z.r.sec === s); return `<tr class="tot"><td>${n} 소계</td>${cc.map((x, i) => `<td class="n">${nf(Math.round(c.reduce((a, z) => a + z.c[i], 0)))}</td>`).join('')}<td class="n">${nf(Math.round(c.reduce((a, z) => a + z.cT, 0)))}</td>${cc.map((x, i) => `<td class="n">${nf(Math.round(c.reduce((a, z) => a + z.o[i], 0)))}</td>`).join('')}<td class="n">${nf(Math.round(c.reduce((a, z) => a + z.oT, 0)))}</td><td class="n">${dC(c.reduce((a, z) => a + z.cT - z.oT, 0))}</td><td></td></tr>`; };
  const cT = t.rows.reduce((a, z) => a + z.cT, 0), oT = t.rows.reduce((a, z) => a + z.oT, 0), fee = cc.reduce((a, x) => a + (+x.col.fee || 0) * x.h, 0);
  return `<h3 style="margin:14px 0 6px">📑 ${esc(V.name)} — 계약단가 vs 운영원가 <span class="mini">(${+t.M.ym.slice(5)}월 · 1인 평균, 월 합계)</span></h3>
  <div class="tblw"><table class="t" style="min-width:${700 + cc.length * 220}px"><thead><tr><th rowspan="2">항목</th><th colspan="${cc.length + 1}">계약단가</th><th colspan="${cc.length + 1}">운영원가(실제)</th><th rowspan="2">차이(월)<br>계약 − 운영</th><th rowspan="2">사유</th></tr><tr>${H}<th>월 합계</th>${H}<th>월 합계</th></tr><tr style="background:#FFF2CC"><td class="c mini"><b>근무자</b></td>${cc.map(x => `<td class="c mini" style="color:#1F3864;font-weight:700">${esc(ezNamesTxt(R, V.tb, x.col, t.M.ym))}</td>`).join('')}<td></td>${cc.map(x => `<td class="c mini" style="color:#1F3864;font-weight:700">${esc(ezNamesTxt(R, V.tb, x.col, t.M.ym))}</td>`).join('')}<td></td><td></td><td></td></tr></thead><tbody>
    ${['dir', 'ind', 'exp'].map(s => { const c = t.rows.filter(z => z.r.sec === s); return c.length ? `<tr class="grp"><td colspan="${cc.length * 2 + 5}"><b>${sec[s]}</b></td></tr>${c.map(line).join('')}${sub(s, sec[s])}` : ''; }).join('')}
    <tr class="tot"><td>직접원가 합계</td>${cc.map((x, i) => `<td class="n">${nf(Math.round(t.rows.reduce((a, z) => a + z.c[i], 0)))}</td>`).join('')}<td class="n">${nf(Math.round(cT))}</td>${cc.map((x, i) => `<td class="n">${nf(Math.round(t.rows.reduce((a, z) => a + z.o[i], 0)))}</td>`).join('')}<td class="n">${nf(Math.round(oT))}</td><td class="n">${dC(cT - oT)}</td><td></td></tr>
    <tr><td>견적금액</td>${cc.map(x => `<td class="n">${nf(x.col.fee)}</td>`).join('')}<td class="n">${nf(fee)}</td>${cc.map(x => `<td class="n">${nf(x.col.fee)}</td>`).join('')}<td class="n">${nf(fee)}</td><td></td><td class="mini">천원 미만 절사</td></tr>
    <tr class="tot"><td><b>관리손익</b></td>${cc.map((x, i) => `<td class="n">${nf(Math.round(x.col.fee - t.rows.reduce((a, z) => a + z.c[i], 0)))}</td>`).join('')}<td class="n">${nf(Math.round(fee - cT))}</td>${cc.map((x, i) => `<td class="n"><b>${nf(Math.round(x.col.fee - t.rows.reduce((a, z) => a + z.o[i], 0)))}</b></td>`).join('')}<td class="n"><b>${nf(Math.round(fee - oT))}</b></td><td class="n"></td><td class="mini">견적금액 − 직접원가(일반관리비 · 이윤 포함)</td></tr>
    <tr><td>관리손익률</td>${cc.map((x, i) => `<td class="n">${pct((x.col.fee - t.rows.reduce((a, z) => a + z.c[i], 0)) / (x.col.fee || 1) * 100)}</td>`).join('')}<td class="n">${pct((fee - cT) / (fee || 1) * 100)}</td>${cc.map((x, i) => `<td class="n">${pct((x.col.fee - t.rows.reduce((a, z) => a + z.o[i], 0)) / (x.col.fee || 1) * 100)}</td>`).join('')}<td class="n"><b>${pct((fee - oT) / (fee || 1) * 100)}</b></td><td></td><td></td></tr>
  </tbody></table></div>`;
}
const ezNamesTxt = (R, tb, col, ym) => ezNames(R, tb, col, ym).join(', ') || '(명부 없음)';
function ezCfgHtml(key, y, R, ro) {
  const co = (ezUp(key, y) || {}).co || coNameOf(SITE[key]), RA = insRates(co, y), STD = coStd(co, y), cfg = ezCfg(key, y);
  const expRows = [...new Map(ezTabs(key, y).flatMap(tb => tb.rows.filter(r => r.sec === 'exp').map(r => [r.label, { r, tb }]))).values()];
  const stdOf = lab => { if (!STD || !STD.head) return null; const nm = lab.replace(/\s/g, ''), hit = Object.keys(STD_HEAD).filter(h => +STD.head[h] > 0 && STD_HEAD[h][1].test(nm)); return hit.length ? hit.reduce((a, h) => a + (+STD.head[h]), 0) : null; };
  return `${ezStepHtml(5, '사업장 운영 기준', `${co} · ${y}년 · 이 사업장만 다른 경비 1인 금액`)}
  <div class="card" style="--c:#7A2E8E"><div class="body">
    <p class="mini" style="margin:0 0 8px">4대보험(회사 부담) — 건강 ${nf(RA.hea, 3)}% · 장기요양 건보의 ${nf(RA.ltc, 2)}% · 국민연금 ${nf(RA.pen, 2)}%(만 60세 이상 제외) · 고용 ${nf(RA.emp, 2)}%(실업 ${nf(RA.ui, 2)} — 65세 이후 입사자 제외 + 안정 · 직능 ${nf(RA.stab, 2)}) · 산재 · 임금채권 · 석면 = ${STD && Object.keys(STD.job || {}).length ? '회사 기준원가 직종별' : '계약단가표 요율 그대로'}. 바꾸려면 위 ② 원가 기준.</p>
    <div class="tblw"><table class="t" style="min-width:640px"><thead><tr><th>경비 항목</th><th>계약 1인 월(평균)</th><th>회사 기준원가</th><th>이 사업장 실제 1인 월</th></tr></thead><tbody>
      ${expRows.map(({ r, tb }) => { const cv = tb.cols.reduce((a, c) => a + (+r.vals[c.c] || 0) * (+c.heads || 0), 0) / (tb.cols.reduce((a, c) => a + (+c.heads || 0), 0) || 1), sv = stdOf(r.label);
        return `<tr><td>${esc(r.label)}</td><td class="n">${won(cv)}</td><td class="n">${sv != null ? won(sv) : '-'}</td><td class="c"><input data-ezexp="${esc(r.label)}" inputmode="decimal" value="${cfg.exp[r.label] != null && cfg.exp[r.label] !== '' ? nf(cfg.exp[r.label]) : ''}" placeholder="${sv != null ? '기준원가' : '계약대로'}" style="width:120px;text-align:right" ${ro ? 'disabled' : ''}></td></tr>`; }).join('')}
    </tbody></table></div>
    <label class="mini" style="display:block;margin-top:8px"><input type="checkbox" id="ezFill" ${cfg.fill ? 'checked' : ''} ${ro ? 'disabled' : ''}> 명부 인원이 단가표 인원보다 적은 근무지는 빈자리를 계약 기준 인원으로 채워 계산(결원 · 채용 중)</label>
    ${ro ? '' : '<div class="mrow"><button class="btn pri" id="ezCfgS">💾 운영 기준 저장 · 다시 계산</button></div>'}
    <p class="hint">빈칸은 회사 기준원가(피복비 · 교육훈련비 · 위험부담금) → 없으면 계약단가 그대로 씁니다. 예: 직원선물대 계약 6,667원인데 실제 명절 2만원 × 2회 ÷ 12 = 3,333원이면 3333.</p>
  </div></div>`;
}
function bindEasy(host) {
  const q = s => host.querySelector(s), key = EZ.key, y = EZ.y, re = () => RENDER.easy();
  q('#ezS').onchange = e => { EZ.key = e.target.value; UI.ezSite = EZ.key; saveUI(); re(); };
  q('#ezYp').onclick = () => { EZ.y--; UI.ezY = EZ.y; saveUI(); re(); }; q('#ezYn').onclick = () => { EZ.y++; UI.ezY = EZ.y; saveUI(); re(); };
  if (q('#ezUp')) q('#ezUp').onchange = e => { const F = [...e.target.files]; e.target.value = ''; if (F.length) ezUpload(key, y, F); };
  host.querySelectorAll('[data-ezdel]').forEach(b => b.onclick = () => { const t0 = ezTabs(key, y).find(t => t.id === b.dataset.ezdel); if (!t0 || !confirm(`「${t0.name}」 단가표를 지울까요?\n이 표에 배치된 근무자는 「근무지 미배치」가 됩니다.`)) return; const T = ezTabs(key, y).filter(t => t.id !== t0.id); if (T.length) ezSave(key, y, { tables: T }); else ezWipe(key, [y], false); toast('단가표를 지웠습니다'); re(); });
  const wa = host.querySelector('#ezWipe'); if (wa) wa.onclick = () => ezWipeAsk(key, y);
  host.querySelectorAll('[data-ezc]').forEach(sl => sl.onchange = () => { const [tb, col] = sl.value.split('|'); ezSavePeople(key, ezPeople(key).map(p => p.id === sl.dataset.ezc ? Object.assign({}, p, { tb: tb || '', col: col || '' }) : p)); re(); });
  host.querySelectorAll('[data-eze]').forEach(b => b.onclick = () => ezPersonEdit(key, y, b.dataset.eze));
  host.querySelectorAll('[data-ezx]').forEach(b => b.onclick = () => { ezSavePeople(key, ezPeople(key).filter(p => p.id !== b.dataset.ezx)); re(); });
  if (q('#ezPa')) q('#ezPa').onclick = () => ezPersonEdit(key, y, null);
  if (q('#ezPu')) q('#ezPu').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (await ezrIsMulti(f)) { toast('여러 사업장이 든 사원명부입니다 — 소속부서별로 사업장에 나눠 넣습니다', 3500); return ezRosterUpload(f); } ezPeopleUpload(key, y, f); };
  if (q('#ezPt')) q('#ezPt').onclick = () => ezPeopleTemplate(key, y);
  if (q('#ezM')) q('#ezM').onchange = e => { EZ.ym = e.target.value; re(); };
  host.querySelectorAll('[data-ezmo]').forEach(tr => tr.onclick = () => { EZ.ym = tr.dataset.ezmo; re(); });
  host.querySelectorAll('[data-ezx1]').forEach(b => b.onclick = () => b.dataset.ezx1 === 's' ? ezXlsSimple(key, y) : ezXlsDetail(key, y));
  if (q('#ezCfgS')) q('#ezCfgS').onclick = () => { const exp = {}; host.querySelectorAll('[data-ezexp]').forEach(i => { if (i.value.trim() !== '') exp[i.dataset.ezexp] = numV(i.value); }); ezSave(key, y, { exp, fill: q('#ezFill').checked }); toast('운영 기준을 저장했습니다'); renderHeroStats(); re(); };
}

/* ---------- 단가표 올리기 ---------- */
async function ezUpload(key, y, files) {
  busy(true, '단가표 읽는 중…'); const got = []; const bad = [];
  for (const f of files) { let sh; try { sh = await fileToSheets(f); } catch (e) { bad.push(f.name); continue; }
    let L = sh.map(x => ezParse(x.grid, x.name, f.name)).filter(Boolean);
    const yy = L.filter(t => new RegExp(String(y)).test(t.sheet)); if (yy.length) L = yy;
    if (L.length > 1) { const best = L.filter(t => !/당해|전년|2026|이전/.test(t.sheet) || new RegExp(String(y)).test(t.sheet)); if (best.length) L = best; }
    if (!L.length) bad.push(f.name); else got.push(...L); }
  busy(false);
  if (!got.length) return toast(`단가표를 찾지 못했습니다(${bad.join(', ')}) — 「기본급」 줄과 「견적금액」 줄이 있는 시트인지 확인하세요`, 6000);
  openModal(`<h2>📑 계약단가표 확인 — ${esc(SITE[key].name)} ${y}년</h2><div class="sub">읽은 표 ${got.length}개${bad.length ? ` · 못 읽은 파일: ${esc(bad.join(', '))}` : ''}</div>
    ${got.map((t, i) => `<div class="card" style="--c:#0B1F8A;margin:8px 0"><h2><label><input type="checkbox" data-ezg="${i}" checked> ${esc(t.name)}</label> <span class="r">${esc(t.file)} › ${esc(t.sheet)}</span></h2><div class="body"><div class="tblw"><table class="t"><thead><tr><th>근무지 · 직무</th><th>직종</th><th>인원</th><th>기본급</th><th>직접원가</th><th>견적단가</th><th>견적 월액</th></tr></thead><tbody>
      ${t.cols.map(c => { const d = t.rows.filter(r => r.sec !== 'tot').reduce((a, r) => a + (+r.vals[c.c] || 0), 0), b = t.rows.filter(r => r.kind === 'base').reduce((a, r) => a + (+r.vals[c.c] || 0), 0); return `<tr><td><input data-ezl="${i}|${c.c}" value="${esc(c.label)}" style="width:200px"></td><td><select data-ezp="${i}|${c.c}" style="min-width:84px">${['보안', '미화', '시설', '주차', '조리', '안내', '용역'].map(p => `<option ${p === c.part ? 'selected' : ''}>${p}</option>`).join('')}</select></td><td class="n">${nf(c.heads)}</td><td class="n">${won(b)}</td><td class="n">${won(d)}</td><td class="n">${won(c.fee)}</td><td class="n"><b>${won(c.fee * c.heads)}</b></td></tr>`; }).join('')}
    </tbody></table></div><p class="mini">항목 ${t.rows.filter(r => r.sec !== 'tot').length}개 — 급여 ${t.rows.filter(r => r.sec === 'dir').length} · 보험 ${t.rows.filter(r => r.sec === 'ind').length} · 경비 ${t.rows.filter(r => r.sec === 'exp').length}${t.gaRate ? ` · 일반관리비 ${nf(t.gaRate, 2)}%` : ''}</p></div></div>`).join('')}
    <div class="mrow"><button class="btn" data-x>닫기</button><button class="btn pri" id="ezGo">💾 저장 · 운영원가 계산</button></div>`, md => {
    md.querySelector('[data-x]').onclick = closeModal;
    md.querySelector('#ezGo').onclick = () => {
      const pick = got.filter((t, i) => md.querySelector(`[data-ezg="${i}"]`).checked).map((t, i0) => { const i = got.indexOf(t); t.cols.forEach(c => { c.label = md.querySelector(`[data-ezl="${i}|${c.c}"]`).value.trim() || c.label; c.part = md.querySelector(`[data-ezp="${i}|${c.c}"]`).value; }); t.name = [...new Set(t.cols.map(c => c.part))].join(' · '); return t; });
      let T = ezTabs(key, y).slice(); pick.forEach(t => { const same = T.findIndex(o => o.name === t.name); if (same >= 0) { const old = T[same]; t.id = old.id; T[same] = t; } else T.push(t); });
      ezSave(key, y, { tables: T }); closeModal(); ezAutoPlace(key, y); toast(`단가표 ${pick.length}개를 저장했습니다 — 운영원가를 계산했습니다`, 3800); renderHeroStats(); RENDER.easy();
    };
  }, true);
}
/* 근무지 자동 배치 — 직책 · 업무 글자와 열 이름 비교 */
function ezMatch(T, txt, part, load) {
  const t = String(txt || '').replace(/\s/g, ''), pt = part || ezPartOf(t), C = T.flatMap(tb => tb.cols.map(c => ({ tb, c })));
  const ex = C.filter(x => `${x.c.part}·${x.c.label}`.replace(/\s/g, '') === t || x.c.label.replace(/\s/g, '') === t); if (ex.length === 1) { if (load) { const k = ex[0].tb.id + '|' + ex[0].c.c; load[k] = (load[k] || 0) + 1; } return ex[0]; }
  let cand = pt ? C.filter(x => x.c.part === pt) : C; if (!cand.length) cand = C;
  if (cand.length === 1) { if (load) { const k = cand[0].tb.id + '|' + cand[0].c.c; load[k] = (load[k] || 0) + 1; } return cand[0]; }
  const sc = x => { const L = (x.c.label + x.c.part).replace(/\s|\(|\)/g, ''); let s = 0; for (let n = 4; n >= 2; n--) for (let i = 0; i + n <= t.length; i++) if (L.includes(t.substr(i, n))) s += n; if (/반장|대장|소장|조장/.test(t) && /반장|대장|소장|조장/.test(L)) s += 6; if (!/반장|대장|소장|조장|팀장/.test(t) && /반장|대장|소장|조장|팀장/.test(L)) s -= 3; if (/팀장/.test(t) && /반장|대장|소장|조장|팀장/.test(L)) s += 6;
    const gT = /여(미화|안내|성|직원|사원)|女|\(여\)/.test(t) ? 'f' : /남(미화|성|직원|사원)|男|\(남\)/.test(t) ? 'm' : '', gL = /女|\(여\)|여미화|여성/.test(L) ? 'f' : /男|\(남\)|남미화|남성/.test(L) ? 'm' : ''; if (gT && gL) s += gT === gL ? 8 : -8; return s; };
  const room = x => { if (!load) return 0; const k = x.tb.id + '|' + x.c.c, n = load[k] || 0; return n < (+x.c.heads || 0) ? 2 + ((+x.c.heads || 0) - n) * 0.01 : -4; };
  const best = cand.map(x => ({ x, s: sc(x), r: room(x) })).sort((a, b) => (b.s + b.r) - (a.s + a.r));
  const pick = best[0] && (best[0].s > 0 || pt || load) ? best[0].x : null;
  if (pick && load) { const k = pick.tb.id + '|' + pick.c.c; load[k] = (load[k] || 0) + 1; }
  return pick;
}
function ezAutoPlace(key, y) { const T = ezTabs(key, y); if (!T.length) return; let ch = 0; const load = {}; ezPeople(key).forEach(p => { if (p.tb && T.some(t => t.id === p.tb && t.cols.some(c => c.c === p.col))) load[p.tb + '|' + p.col] = (load[p.tb + '|' + p.col] || 0) + 1; }); const L = ezPeople(key).map(p => { if (p.tb && T.some(t => t.id === p.tb && t.cols.some(c => c.c === p.col))) return p; const m = ezMatch(T, `${p.part || ''} ${p.work || ''} ${p.role || ''}`, p.part, load); if (!m) return p; ch++; return Object.assign({}, p, { tb: m.tb.id, col: m.c.c }); }); if (ch) ezSavePeople(key, L); }

/* ---------- 인원 올리기 — 어떤 양식이든 ---------- */
const EZ_PCOLS = [['name', /성명|이름|근무자|사원명/], ['rrn', /주민/], ['birth', /생년월일|생일|출생/], ['hire', /입사|채용일|배치일|근무시작/], ['quit', /퇴사|퇴직일|만료|근무종료/], ['emp65', /계속가입|고용보험/], ['part', /^구분$|직종|업종|분야/], ['work', /근무지|업무|직무|근무형태|배치|현장|근무처/], ['role', /직책|직위|직급/]];
function ezBirthFromRrn(v) { const m = /(\d{6})\s*-?\s*(\d)/.exec(String(v || '')); if (!m) return ''; const g = +m[2], cen = [1, 2, 5, 6].includes(g) ? 1900 : [3, 4, 7, 8].includes(g) ? 2000 : g === 9 || g === 0 ? 1800 : 1900; const yy = cen + +m[1].slice(0, 2); return `${yy}-${m[1].slice(2, 4)}-${m[1].slice(4, 6)}`; }
async function ezPeopleUpload(key, y, file) {
  const T = ezTabs(key, y); let sh; try { sh = await fileToSheets(file); } catch (e) { return toast('파일을 읽지 못했습니다: ' + e.message); }
  const allowRows = T.flatMap(tb => tb.rows.filter(r => r.sec === 'dir' && r.kind === 'allow').map(r => ({ tb, r })));
  let got = [];
  sh.forEach(x => { const G = x.grid || []; let H = null;
    for (let i = 0; i < Math.min(G.length, 15) && !H; i++) { const m = {}; (G[i] || []).forEach((v, c) => { if (typeof v !== 'string') return; const s = v.replace(/\s/g, ''); const f = EZ_PCOLS.find(([k, re]) => m[k] == null && re.test(s)); if (f) m[f[0]] = c; }); if (m.name != null && (m.birth != null || m.rrn != null || m.hire != null)) H = { i, m }; }
    if (!H) return; const hdr = G[H.i] || [];
    const aCols = {}, lvCols = {}; hdr.forEach((v, c) => { if (typeof v !== 'string') return; const s = v.replace(/\s/g, ''); const mm = /^(\d{1,2})월(연차)?$|연차.*?(\d{1,2})월/.exec(s); if (mm && /월/.test(s) && (/연차/.test(s) || /^\d{1,2}월$/.test(s))) { lvCols[c] = +(mm[1] || mm[3]); return; } const ar = allowRows.find(a => a.r.label.replace(/\s/g, '') === s.replace(/\(.*\)/, '')); if (ar) aCols[c] = ar.r.label; });
    for (let r = H.i + 1; r < G.length; r++) { const row = G[r] || [], g = k => H.m[k] != null ? row[H.m[k]] : null, name = String(g('name') ?? '').trim(); if (!name || /^예\)|합계|소계/.test(name)) continue;
      const p = { id: uid(), name, role: String(g('role') ?? '').trim(), work: String(g('work') ?? '').trim(), part: ezPartOf(String(g('part') ?? '')) || '', birth: toIsoDate(g('birth')) || ezBirthFromRrn(g('rrn')), hire: toIsoDate(g('hire')), quit: toIsoDate(g('quit')) };
      const e65 = String(g('emp65') ?? '').trim(); if (/계속|가입|^o$|^y$|예/i.test(e65) && !/미가입|제외/.test(e65)) p.emp65 = true;
      const al = {}; Object.entries(aCols).forEach(([c, lab]) => { const v = numOf(row[c]); if (v != null) al[lab] = v; }); if (Object.keys(al).length) p.allowByLabel = al;
      const lv = {}; Object.entries(lvCols).forEach(([c, m]) => { const v = numOf(row[c]); if (v) lv[`${y}-${pad(m)}`] = v; }); if (Object.keys(lv).length) p.lv = lv;
      got.push(p); } });
  if (!got.length) return toast('「성명」과 「생년월일(또는 입사일)」 머리줄이 있는 시트를 찾지 못했습니다', 5000);
  const ld = {}; got = got.map(p => { const m = (p.work && ezMatch(T, p.work, '', null) && T.flatMap(tb => tb.cols.map(c => ({ tb, c }))).some(x => `${x.c.part}·${x.c.label}`.replace(/\s/g, '') === p.work.replace(/\s/g, ''))) ? ezMatch(T, p.work.replace(/\s/g, ''), '', ld) : ezMatch(T, `${p.part} ${p.work} ${p.role}`, p.part, ld); const o = Object.assign({}, p, m ? { tb: m.tb.id, col: m.c.c } : {}); if (p.allowByLabel && m) { o.allow = {}; m.tb.rows.forEach(r => { const v = p.allowByLabel[r.label]; if (v != null && Math.abs(v - (+r.vals[m.c.c] || 0)) >= 1) o.allow[r.id] = v; }); if (!Object.keys(o.allow).length) delete o.allow; } delete o.allowByLabel; return o; });
  const old = ezPeople(key), same = (a, b) => a.name === b.name && (!a.birth || !b.birth || a.birth === b.birth);
  const nNew = got.filter(p => !old.some(o => same(o, p))).length, noCol = got.filter(p => !p.col).length;
  openModal(`<h2>👥 인원 확인 — ${esc(SITE[key].name)}</h2><div class="sub">${esc(file.name)} — ${got.length}명(새 사람 ${nNew}명 · 근무지 못 찾음 ${noCol}명)</div>
    <div class="tblw" style="max-height:50vh"><table class="t"><thead><tr><th>이름</th><th>근무지 · 직무(자동)</th><th>직책</th><th>생년월일</th><th>입사일</th><th>퇴사일</th><th>수당 · 연차</th></tr></thead><tbody>
    ${got.map(p => { const tb = T.find(t => t.id === p.tb), c = tb && tb.cols.find(x => x.c === p.col); return `<tr><td>${esc(p.name)}</td><td>${c ? esc(c.part + ' · ' + c.label) : '<span style="color:#C0392B">못 찾음</span>'}</td><td>${esc(p.role)}</td><td class="c">${p.birth || '<span style="color:#C0392B">없음</span>'}</td><td class="c">${p.hire || ''}</td><td class="c">${p.quit || ''}</td><td class="mini">${Object.keys(p.allow || {}).length ? '수당 ' + Object.keys(p.allow).length : ''} ${p.lv ? '연차 ' + nf(Object.values(p.lv).reduce((a, v) => a + v, 0), 1) + '일' : ''}</td></tr>`; }).join('')}
    </tbody></table></div>
    <div class="field" style="margin-top:8px"><label>기존 명부</label><select id="ezPm"><option value="month">○월부터 바뀐 명단 — 빠진 사람은 전달 말 퇴사, 새 사람은 그 달부터 근무</option><option value="merge">합치기 — 같은 사람(이름 + 생년월일)은 고치고 새 사람은 추가</option><option value="replace">바꾸기 — 올린 명단으로 교체(처음부터)</option></select></div><div class="field" id="ezPmM"><label>바뀐 달</label><select id="ezPmY">${Array.from({ length: 12 }, (_, i) => `<option value="${y}-${pad(i + 1)}" ${`${y}-${pad(i + 1)}` === (old.length ? ymOf(today()) : `${y}-01`) ? 'selected' : ''}>${y}년 ${i + 1}월</option>`).join('')}</select><span class="mini">이 달 1일부터 올린 명단으로 근무 — 생성물의 근무자 이름도 이 달부터 바뀝니다</span></div>
    <div class="mrow"><button class="btn" data-x>닫기</button><button class="btn pri" id="ezPok">💾 반영 · 손익 다시 계산</button></div>`, md => {
    md.querySelector('[data-x]').onclick = closeModal;
    const sync = () => { md.querySelector('#ezPmM').style.display = md.querySelector('#ezPm').value === 'month' ? '' : 'none'; }; md.querySelector('#ezPm').onchange = sync; if (!old.length) md.querySelector('#ezPm').value = 'merge'; sync();
    md.querySelector('#ezPok').onclick = () => { const mode = md.querySelector('#ezPm').value; let L;
      if (mode === 'month') { const M = md.querySelector('#ezPmY').value, st = `${M}-01`, pe = isoD(new Date(parseD(st) - 864e5));
        L = old.map(o => { if (o.quit && o.quit < st) return o; if (got.some(p => same(o, p))) return o; return Object.assign({}, o, { quit: pe }); });
        got.forEach(p => { const i = L.findIndex(x => same(x, p)); const clean = Object.fromEntries(Object.entries(p).filter(([k, v]) => k !== 'id' && v !== '' && v != null));
          if (i >= 0) { const o = L[i], chCol = o.col !== p.col || o.tb !== p.tb; L[i] = Object.assign({}, o, clean, { lv: Object.assign({}, o.lv || {}, p.lv || {}), allow: Object.assign({}, o.allow || {}, p.allow || {}) }); if (chCol && p.col) { L[i] = Object.assign({}, o, { quit: pe, id: o.id, moved: 1 }); L.push(Object.assign({}, o, clean, { id: uid(), from: st, quit: p.quit || '' })); } }
          else L.push(Object.assign({}, p, { from: (!p.hire || p.hire < st) ? st : '' })); });
        ezSavePeople(key, L); closeModal(); toast(`${+M.slice(5)}월부터 명단을 바꿨습니다 — 빠진 ${old.filter(o => (!o.quit || o.quit >= st) && !got.some(p => same(o, p))).length}명은 ${+pe.slice(5, 7)}.${+pe.slice(8)} 퇴사, 새 ${got.filter(p => !old.some(o => same(o, p))).length}명`, 4500); renderHeroStats(); RENDER.easy(); return; }
      if (mode === 'replace') L = got.map(p => { const o = old.find(x => same(x, p)); return o ? Object.assign({}, o, Object.fromEntries(Object.entries(p).filter(([k, v]) => k !== 'id' && v !== '' && v != null)), { id: o.id }) : p; });
      else { L = old.slice(); got.forEach(p => { const i = L.findIndex(x => same(x, p)); if (i >= 0) L[i] = Object.assign({}, L[i], Object.fromEntries(Object.entries(p).filter(([k, v]) => k !== 'id' && v !== '' && v != null)), { lv: Object.assign({}, L[i].lv || {}, p.lv || {}), allow: Object.assign({}, L[i].allow || {}, p.allow || {}) }); else L.push(p); }); }
      ezSavePeople(key, L); closeModal(); toast(`인원 ${got.length}명을 반영했습니다`, 3000); renderHeroStats(); RENDER.easy(); };
  }, true);
}
/* 사람 편집 — 기본 · 수당 조정 · 연차 사용 */
function ezPersonEdit(key, y, id) {
  const T = ezTabs(key, y), P = ezPeople(key), p = id ? P.find(x => x.id === id) : { id: uid(), name: '' }; if (!p) return;
  const tb = T.find(t => t.id === p.tb), col = tb && tb.cols.find(c => c.c === p.col), pc = tb && col ? ezPersonCost(key, y, tb, col, p, `${y}-01`) : null;
  const al = tb ? tb.rows.filter(r => r.sec === 'dir' && r.kind === 'allow') : [];
  openModal(`<h2>👤 ${p.name ? esc(p.name) : '새 인원'}</h2><div class="sub">생년월일 → 국민연금(만 60세 이상 제외) · 고용보험(65세 이후 입사자 실업급여 제외) 자동</div>
    <div class="grid2"><div class="field"><label>이름</label><input id="pN" value="${esc(p.name || '')}"></div><div class="field"><label>근무지 · 직무</label><select id="pC">${ezColOpts(T, p.tb ? p.tb + '|' + p.col : '')}</select></div>
    <div class="field"><label>직책</label><input id="pR" value="${esc(p.role || '')}" placeholder="예: 경비원 · 반장"></div><div class="field"><label>생년월일</label><input type="date" id="pB" value="${p.birth || ''}"></div>
    <div class="field"><label>입사일</label><input type="date" id="pH" value="${p.hire || ''}"></div><div class="field"><label>퇴사일</label><input type="date" id="pQ" value="${p.quit || ''}"></div>
    <label class="mini" style="grid-column:1/-1"><input type="checkbox" id="pE" ${p.emp65 ? 'checked' : ''}> 65세 이후 입사자이지만 고용보험 계속가입(고용승계 등)</label></div>
    <h3 style="margin:10px 0 4px">💰 수당 조정 <span class="mini">비우면 단가표 금액</span></h3>
    ${al.length ? `<div class="tblw"><table class="t"><thead><tr><th>수당</th><th>단가표(1인 월)</th><th>이 사람 실제(원/월)</th></tr></thead><tbody>${al.map(r => `<tr><td>${esc(r.label)}</td><td class="n">${won(+r.vals[p.col] || 0)}</td><td class="c">${numIn('pa_' + r.id, (p.allow || {})[r.id] ?? '')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mini">근무지를 고르면 그 근무지 단가표의 수당이 나옵니다.</p>'}
    <div id="pX">${(p.extra || []).concat([{ n: '', amt: '' }]).map((x, i) => `<div class="row" style="gap:6px;margin-top:4px"><input data-xn="${i}" value="${esc(x.n || '')}" placeholder="단가표에 없는 수당(예: 만근수당 · 교통비)" style="flex:1"><input data-xa="${i}" inputmode="decimal" value="${x.amt ? nf(x.amt) : ''}" placeholder="원/월" style="width:130px;text-align:right"></div>`).join('')}</div>
    <h3 style="margin:10px 0 4px">🌴 연차 사용(일) <span class="mini">${pc ? `1일 통상임금 약 ${won(pc.daily)}` : ''}</span></h3>
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px">${Array.from({ length: 12 }, (_, i) => { const ym = `${y}-${pad(i + 1)}`; return `<label class="mini">${i + 1}월<input data-lv="${ym}" inputmode="decimal" value="${(p.lv || {})[ym] || ''}" style="width:100%;text-align:right"></label>`; }).join('')}</div>
    <div class="mrow"><button class="btn" data-x>닫기</button><button class="btn pri" id="pOk">💾 저장 · 다시 계산</button></div>`, md => {
    bindNums(md); md.querySelector('[data-x]').onclick = closeModal; const q = s => md.querySelector(s);
    q('#pOk').onclick = () => { const name = q('#pN').value.trim(); if (!name) return toast('이름을 넣으세요'); const [t, c] = q('#pC').value.split('|');
      const allow = {}; al.forEach(r => { const v = q('#pa_' + r.id).value.trim(); if (v !== '') allow[r.id] = numV(v); });
      const extra = []; md.querySelectorAll('[data-xn]').forEach(i => { const n = i.value.trim(), a = numV(md.querySelector(`[data-xa="${i.dataset.xn}"]`).value); if (n && a) extra.push({ n, amt: a }); });
      const lv = Object.assign({}, p.lv || {}); md.querySelectorAll('[data-lv]').forEach(i => { const v = numV(i.value); if (v) lv[i.dataset.lv] = v; else delete lv[i.dataset.lv]; });
      const np = Object.assign({}, p, { name, tb: t || '', col: c || '', role: q('#pR').value.trim(), birth: q('#pB').value, hire: q('#pH').value, quit: q('#pQ').value, emp65: q('#pE').checked || undefined, allow, extra, lv });
      ezSavePeople(key, id ? P.map(x => x.id === id ? np : x) : P.concat([np])); closeModal(); renderHeroStats(); RENDER.easy(); };
  }, true);
}
/* 이 사업장 인원 양식 — 근무지 드롭다운 · 수당 칸 · 1~12월 연차 */
async function ezPeopleTemplate(key, y) {
  const T = ezTabs(key, y), P = ezPeople(key), s = SITE[key];
  const al = [...new Set(T.flatMap(tb => tb.rows.filter(r => r.sec === 'dir' && r.kind === 'allow').map(r => r.label)))];
  const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('인원'), F = { name: W_FONT, size: 10 };
  const H = ['성명', '근무지 · 직무', '직책', '생년월일', '입사일', '퇴사일', '고용보험 계속가입(65세 이후 입사자)', ...al.map(a => a), ...Array.from({ length: 12 }, (_, i) => `${i + 1}월 연차`)];
  ws.addRow(H); ws.getRow(1).eachCell((c, i) => { c.font = { name: W_FONT, size: 10, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: i > 7 + al.length ? 'FF1B7A34' : i > 7 ? 'FFE8750A' : 'FF0B1F8A' } }; c.alignment = { wrapText: true, horizontal: 'center', vertical: 'middle' }; }); ws.getRow(1).height = 36;
  const cn = (tb, c) => `${c.part} · ${c.label}`, dt = v => { const d = parseD(v); return d ? new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) : null; };
  const L = P.length ? P : T.flatMap(tb => tb.cols.flatMap(c => Array.from({ length: Math.min(+c.heads || 1, 3) }, (_, k) => ({ name: k ? '' : '예)홍길동', tb: tb.id, col: c.c, role: c.label }))));
  L.forEach(p => { const tb = T.find(t => t.id === p.tb), c = tb && tb.cols.find(x => x.c === p.col); const row = [p.name, c ? cn(tb, c) : '', p.role || '', dt(p.birth), dt(p.hire), dt(p.quit), p.emp65 ? '계속가입' : '', ...al.map(a => { const r = tb && tb.rows.find(z => z.label === a); return r && p.allow && p.allow[r.id] != null ? p.allow[r.id] : (r && c ? (+r.vals[c.c] || null) : null); }), ...Array.from({ length: 12 }, (_, i) => +((p.lv || {})[`${y}-${pad(i + 1)}`] || 0) || null)];
    const rr = ws.addRow(row); rr.font = F; [4, 5, 6].forEach(k => rr.getCell(k).numFmt = 'yyyy-mm-dd'); for (let k = 8; k < 8 + al.length; k++) rr.getCell(k).numFmt = '#,##0'; });
  const lst = wb.addWorksheet('근무지 목록'); lst.addRow(['근무지 · 직무', '단가표 인원', '견적단가']).font = { name: W_FONT, bold: true }; T.forEach(tb => tb.cols.forEach(c => lst.addRow([cn(tb, c), +c.heads, +c.fee]).font = F)); lst.getColumn(1).width = 36; lst.getColumn(3).numFmt = '#,##0';
  const N = Math.max(2, T.reduce((a, t) => a + t.cols.length, 0) + 1);
  for (let i = 2; i <= 400; i++) { ws.getCell(i, 2).dataValidation = { type: 'list', allowBlank: true, formulae: [`'근무지 목록'!$A$2:$A$${N}`] }; ws.getCell(i, 7).dataValidation = { type: 'list', allowBlank: true, formulae: ['"계속가입"'] }; }
  ws.columns.forEach((c, i) => c.width = i === 1 ? 30 : i < 7 ? 13 : i === 6 ? 18 : 11); ws.views = [{ state: 'frozen', xSplit: 1, ySplit: 1 }];
  const g = wb.addWorksheet('작성 방법'); g.getColumn(1).width = 100; ['성명 · 근무지(목록에서 고르기) · 직책 · 생년월일 · 입사일 · 퇴사일을 적습니다. 생년월일로 국민연금(만 60세 이상 제외) · 고용보험(65세 이후 입사자 실업급여 제외)을 자동 계산합니다.', '주황 칸 = 이 사업장 단가표의 수당(1인 월). 사람마다 실제로 주는 금액으로 고칩니다(같으면 그대로).', '초록 칸 = 그 달 쓴 연차 일수(반차 0.5). 연차를 쓴 날만큼 연차수당이 손익으로 바뀝니다.', '퇴사일을 넣으면 1년 미만 퇴사 퇴직충당금 미지급, 퇴사 연차 정산이 그 달 손익에 들어갑니다.', '주민등록번호는 적지 마세요(생년월일만).'].forEach((t, i) => { g.getCell(i + 1, 1).value = t; g.getCell(i + 1, 1).font = F; g.getCell(i + 1, 1).alignment = { wrapText: true }; });
  await xlSave(wb, `${fileStamp()}_${safeName(s.name)}_${y}_인원양식.xlsx`);
}
/* 안정화 — 처리하지 못한 오류가 나도 「처리 중」 화면에 갇히지 않고 무엇이 잘못됐는지 알림 */
(() => { let last = 0; const show = (m) => { try { busy(false); } catch (e) { } const t = Date.now(); if (t - last < 4000) return; last = t; if (/Failed to fetch|NetworkError|Load failed/i.test(m)) m = '인터넷 연결이 불안정합니다 — 잠시 뒤 다시 해 보세요'; else if (/JWT|expired|401/i.test(m)) m = '로그인이 만료되었습니다 — 다시 로그인하세요'; toast('⚠ 작업 중 문제가 생겼습니다: ' + String(m).slice(0, 120), 5000); };
  window.addEventListener('unhandledrejection', e => { const m = (e.reason && (e.reason.message || e.reason)) || ''; if (/version\.json|ResizeObserver/.test(m)) return; console.error('unhandled', e.reason); show(m); });
  window.addEventListener('error', e => { const m = e.message || ''; if (!m || /ResizeObserver|Script error/.test(m)) return; show(m); });
})();
