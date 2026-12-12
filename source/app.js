/* =====================================================================
 * S-Tec Profit Management System (에스텍 손익관리·손익개선 시스템) v1.0.0 — 핵심 로직
 *  · 사업장 × 월 손익(매출 − 직접인건비 − 법정부담 − 현장 운영비 − 리스크 = 공헌이익 − 간접비 배부 = 영업이익)
 *  · 계약(견적) 대비 실적 · 위험 사업장 분류(적자 · 집중 · 개선 · 정상) · 원인 분석 · KPI 경보
 *  · 손익개선 과제(목표 → 실행 → 효과 검증) · 적정 계약금액 · 재계약 인상률 역산 · 최저임금 인상 예측
 *  · 저장: 이 기기(localStorage) → 로그인 시 여러 기기 동기화(통합 로그인 user_data) → 공유 서버(pf_records)
 * Program & Design by Rat Rae Choi (제작자 서명 — 하드코딩)
 * ===================================================================== */
const APP = {
  name: 'S-Tec Profit Management System',
  ko: '에스텍 손익관리·손익개선 시스템',
  sub: '사업장별 · 고객사별 · 계약별 수익성 관리',
  code: 'stpf',
  version: 'v1.3.0',
  build: '2026-12-07',
  shareUrl: 'https://sadness500-boop.github.io/S-Tec-Profit-Management-System/',
  apkUrl: 'https://github.com/sadness500-boop/S-Tec-Profit-Management-System/releases/download/app-latest/stpf-latest.apk',
  pcUrl: 'https://github.com/sadness500-boop/S-Tec-Profit-Management-System/releases/download/pc-latest/S-Tec-Profit-PC-Setup.exe',
  repo: 'https://github.com/sadness500-boop/S-Tec-Profit-Management-System',
  mainUrl: 'https://sadness500-boop.github.io/S-Tec-Operations-and-Sales-Integrated-Management-System/',
  maker: 'Rat Rae Choi',
  org: '에스텍 그룹',
  branch: '에스텍베스트 동부지사'
};

/* ---------- 유틸 ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = n => String(n).padStart(2, '0');
const WKK = ['일', '월', '화', '수', '목', '금', '토'];
function kstNow() { const d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 540) * 60000); }
function isoD(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function parseD(s) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function addMonths(s, n) { const d = parseD(s); if (!d) return ''; const x = new Date(d.getFullYear(), d.getMonth() + n, d.getDate()); return isoD(x); }
function fmtD(d) { if (typeof d === 'string') d = parseD(d); return d ? `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}(${WKK[d.getDay()]})` : '-'; }
function fmtDs(d) { if (typeof d === 'string') d = parseD(d); return d ? `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}` : '-'; }
const today = () => isoD(kstNow());
const nowHM = () => { const d = kstNow(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const dayDiff = (a, b) => Math.round((parseD(b) - parseD(a)) / 86400000);
const nf = (n, dg = 0) => (n == null || isNaN(n)) ? '-' : Number(n).toLocaleString('ko-KR', { maximumFractionDigits: dg, minimumFractionDigits: 0 });
const pct = n => (n == null || isNaN(n)) ? '-' : nf(n, 1) + '%';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function toast(msg, ms = 2600) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), ms); }
function busy(on, msg) { const b = $('#busy'); if (!b) return; b.classList.toggle('on', !!on); if (msg) $('#busyMsg').textContent = msg; }
function safeName(s) { return String(s || '').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 50); }
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
function b64ToU8(b64) { const s = atob(b64); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
const dataUrlB64 = u => String(u).split(',')[1];
const maskName = n => { n = String(n || ''); return n.length <= 1 ? n : n[0] + '○'.repeat(Math.min(2, n.length - 1)); };
async function download(blob, name) {
  if (window.__CAPTURE) { window.__CAPTURE(blob, name); return; }   // 시험용(자동 출력 확인)
  const P = window.Capacitor && window.Capacitor.Plugins;
  if (P && P.Filesystem) {
    try {
      const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });
      const w = await P.Filesystem.writeFile({ path: name, data: b64, directory: 'CACHE' });
      if (P.Share) await P.Share.share({ title: name, files: [w.uri], dialogTitle: '파일 저장·보내기' }); else toast('파일을 만들었습니다: ' + name);
      return;
    } catch (e) { if (e && /cancel/i.test(String(e.message || e))) return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
/* 사진: 긴 변 560px · JPEG 0.62로 줄여 저장(기기·서버 용량 절약) — 얼굴·차량번호가 찍히지 않게 촬영 */
function shrinkPhoto(file, max = 560) {
  return new Promise((res, rej) => {
    const rd = new FileReader();
    rd.onload = () => { const im = new Image(); im.onload = () => { const r = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .62)); }; im.onerror = rej; im.src = rd.result; };
    rd.onerror = rej; rd.readAsDataURL(file);
  });
}
async function sha256(obj) {
  try { const b = new TextEncoder().encode(typeof obj === 'string' ? obj : JSON.stringify(obj)); const h = await crypto.subtle.digest('SHA-256', b); return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { return ''; }
}


/* =====================================================================
 * 저장소 — 사업장×월 손익(m) · 계약(ct) · 간접비(oh) · 개선과제(task) · 누수 기록(leak) · 사업장 설정(cfg)
 * ===================================================================== */
const PF_KEY = 'stec_pf_data';
const KINDS = ['m', 'ct', 'oh', 'task', 'leak', 'plan', 'sale', 'opp', 'goal', 'up', 'wk', 'ua', 'co', 'grp'];
let PF = { m: {}, ct: {}, oh: {}, task: {}, leak: {}, cfg: {}, plan: {}, sale: {}, opp: {}, goal: {}, up: {}, wk: {}, ua: {}, co: {}, grp: {}, usites: [], rate: {}, th: {}, set: {}, ver: 1 };
try { PF = Object.assign(PF, JSON.parse(localStorage.getItem(PF_KEY) || '{}')); } catch (e) { }
KINDS.concat(['cfg', 'rate', 'th', 'set']).forEach(k => { if (!PF[k] || typeof PF[k] !== 'object' || Array.isArray(PF[k])) PF[k] = {}; });
if (!Array.isArray(PF.usites)) PF.usites = [];
const CALC = new Map();
function savePF() {                                             // 로그인 시 여러 기기 동기화(auth 모듈이 감쌈)
  CALC.clear();
  try { localStorage.setItem(PF_KEY, JSON.stringify(PF)); }
  catch (e) { toast('이 기기 저장 공간이 부족합니다 — 「☁ 공유 서버」에 올리고 백업 파일을 받아 두세요', 5000); }
}
function storeBytes() { try { return (localStorage.getItem(PF_KEY) || '').length * 2; } catch (e) { return 0; } }
const whoAmI = () => (UI.manager && [UI.manager.title, UI.manager.name].filter(Boolean).join(' ')) || '';
const SETV = () => Object.assign({ ohRate: 3, ohBasis: 'rev', hours: 209 }, PF.set);
const TH = () => { const t = Object.assign({}, TH_BASE, PF.th); delete t.focus; delete t.improve; return t; };

/* ---------- 월 ---------- */
const ymOf = d => (typeof d === 'string' ? d : isoD(d)).slice(0, 7);
function addYm(ym, n) { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; }
const ymLabel = ym => { const [y, m] = ym.split('-'); return `${y}년 ${+m}월`; };
const ymShort = ym => ym.slice(2).replace('-', '.');
function monthsIn(r) { const out = []; let y = r.from.slice(0, 7); const e = r.to.slice(0, 7); let n = 0; while (y <= e && n++ < 240) { out.push(y); y = addYm(y, 1); } return out; }
function periodRange(kind, ref) {
  const d = parseD(ref) || kstNow();
  if (kind === 'm') { const s = new Date(d.getFullYear(), d.getMonth(), 1), e = new Date(d.getFullYear(), d.getMonth() + 1, 0); return { kind, from: isoD(s), to: isoD(e), label: `${d.getFullYear()}년 ${d.getMonth() + 1}월` }; }
  if (kind === 'q') { const qn = Math.floor(d.getMonth() / 3), s = new Date(d.getFullYear(), qn * 3, 1), e = new Date(d.getFullYear(), qn * 3 + 3, 0); return { kind, from: isoD(s), to: isoD(e), label: `${d.getFullYear()}년 ${qn + 1}분기` }; }
  if (kind === 'h') { const h = d.getMonth() < 6 ? 0 : 1, s = new Date(d.getFullYear(), h * 6, 1), e = new Date(d.getFullYear(), h * 6 + 6, 0); return { kind, from: isoD(s), to: isoD(e), label: `${d.getFullYear()}년 ${h ? '하' : '상'}반기` }; }
  const s = new Date(d.getFullYear(), 0, 1), e = new Date(d.getFullYear(), 11, 31); return { kind: 'y', from: isoD(s), to: isoD(e), label: `${d.getFullYear()}년` };
}
function shiftRange(r, n) { const d = parseD(r.from); const k = r.kind; const m = k === 'm' ? 1 : k === 'q' ? 3 : k === 'h' ? 6 : 12; return periodRange(k, isoD(new Date(d.getFullYear(), d.getMonth() + m * n, 1))); }
function daysIn(r) { return Math.round((parseD(r.to) - parseD(r.from)) / 86400000) + 1; }
const inR = (d, r) => d && d >= r.from && d <= r.to;
/* 기본 기준월 — 이번 달 자료가 없으면 지난달(월 마감은 다음 달 초에 하므로) */
function defaultYm() { const cur = ymOf(today()); const has = Object.values(PF.m).some(x => x.ym === cur); return has ? cur : addYm(cur, -1); }

/* ---------- 요율 마스터 ---------- */
function rateOf(year) {
  year = +year || kstNow().getFullYear();
  const ys = Object.keys(RATE_BASE).map(Number).sort((a, b) => a - b);
  const base = RATE_BASE[year] || RATE_BASE[ys.filter(y => y <= year).pop() || ys[0]];
  return Object.assign({ year }, base, PF.rate[year] || {});
}
const insPct = rt => (+rt.pen || 0) + (+rt.hea || 0) + (+rt.ltc || 0) + (+rt.emp || 0);
const legPct = rt => insPct(rt) + (+rt.ind || 0) + (+rt.ret || 0) + (+rt.etc || 0);
const minUp = y => { const a = rateOf(y - 1).min, b = rateOf(y).min; return a ? (b / a - 1) * 100 : 0; };

/* =====================================================================
 * 기록 저장 — 변경 이력 · 공유 서버 대기열
 * ===================================================================== */
const mid = (key, ym) => 'm_' + key + '_' + ym;
function stamp(r, act) {
  const now = new Date().toISOString();
  r.log = (r.log || []).concat([{ at: now, by: whoAmI(), act: act || 'edit' }]).slice(-30);
  r.at = now; r.by = r.by || whoAmI(); return r;
}
function putM(r, act) {
  if (roBlock(r.site)) return null;
  r.id = mid(r.site, r.ym); r.kind = 'm'; const old = PF.m[r.id];
  if (old && old.st === 'closed' && act !== 'reopen' && act !== 'close' && !isAdminUser()) { toast('🔒 마감된 달입니다 — 제작자·관리자가 「재오픈」해야 고칠 수 있습니다', 4200); return null; }
  r.log = old ? old.log : []; PF.m[r.id] = stamp(r, act || (old ? 'edit' : 'new')); savePF(); queueShare(r.id); return r;
}
function putRec(kind, r, act) {
  if (r.site && roBlock(r.site)) return null;
  if (!r.id) r.id = kind + '_' + (kind === 'ct' ? r.site : kind === 'oh' ? r.ym : uid());
  r.kind = kind; const old = PF[kind][r.id]; r.log = old ? old.log : [];
  PF[kind][r.id] = stamp(r, act || (old ? 'edit' : 'new')); savePF(); queueShare(r.id); return r;
}
function delRec(kind, id) { const o = PF[kind][id]; if (o && o.site && roBlock(o.site)) return; delete PF[kind][id]; savePF(); queueShare(id, true); }
const kindOf = id => (String(id).match(/^([a-z]+)_/) || [])[1];
function recById(id) { const k = kindOf(id); if (k === 'cfg') { const key = id.slice(4); return PF.cfg[key] ? Object.assign({ id, kind: 'cfg', site: key }, PF.cfg[key]) : null; } return k && PF[k] ? PF[k][id] : null; }

/* =====================================================================
 * 사업장 레지스트리 — 에스텍 그룹 전체(사업장 지도 151곳 + 그룹 미화 26곳 + 직접 추가)
 * ===================================================================== */
function indOf(name, type) {
  const t = (type || '') + ' ' + (name || '');
  const map = [['공장', 'mfg'], ['병원', 'hosp'], ['대학', 'univ'], ['학교', 'univ'], ['아파트', 'apt'], ['영사관', 'embassy'], ['물류', 'logi'], ['빌딩', 'office'], ['관공서', 'pub'], ['호텔', 'hotel'], ['리조트', 'hotel']];
  const f = map.find(([k]) => t.includes(k)); if (f) return f[1];
  for (const [k, v] of Object.entries(INDS)) if (v.kw.some(w => t.includes(w))) return k;
  return 'office';
}
function jobsOf(work, st) {
  const w = work || '', out = [];
  if (/보안|경비/.test(w) || (st && st.sec)) out.push('sec'); if (/미화/.test(w) || (st && st.cln)) out.push('cln');
  if (/시설/.test(w)) out.push('fac'); if (/주차/.test(w)) out.push('prk'); if (/안내/.test(w)) out.push('info'); if (/조리|급식|식당/.test(w)) out.push('cook');
  return out.length ? [...new Set(out)] : ['sec'];
}
const orgName = k => (ORGS.find(o => o.k === k) || { n: k }).n;
let SITE_LIST = [], SITE = {};
function buildSites() {
  const a = [];
  SITES.forEach(s => { const og = (s.company && !/베스트/.test(s.company)) ? ((ORGS.find(o => o.n === s.company) || {}).k || 'best') : 'best'; a.push({ key: 'b' + s.id, name: s.name, org: og, br: s.br, ind: indOf(s.name, s.type), jobs: jobsOf(s.work, s), total: s.total || 0, hc: { sec: s.sec || 0, cln: s.cln || 0, etc: s.etc || 0 }, addr: s.addr || '', head: [s.pos, s.mgr].filter(Boolean).join(' '), shift: s.shift || '', work: s.work || '' }); });
  GROUP_SITES.forEach((g, i) => a.push({ key: 'g' + i, name: g[1], org: g[0], br: '', ind: g[2], jobs: ['cln'], total: g[4], hc: { cln: g[4] }, addr: '', head: g[3], work: '미화', shift: '주간' }));
  (PF.usites || []).forEach(u => a.push(Object.assign({ jobs: ['sec'], total: 0, addr: '', head: '', shift: '' }, u, { user: true })));
  a.forEach(s => { const c = PF.cfg[s.key]; if (c) { if (c.jobs && c.jobs.length) s.jobs = c.jobs; if (c.ind) s.ind = c.ind; if (c.shift) s.shift = c.shift; if (c.client) s.client = c.client; if (c.total) s.total = +c.total; } });
  SITE_LIST = a; SITE = {}; a.forEach(s => SITE[s.key] = s);
}
/* ---------- 에스텍 그룹 회사 · 조직 트리(통합관리 시스템 「회사·조직」과 같은 표) ---------- */
const OU_KEY = 'stec_ou_list';
let OU = [], OU_ID = {}, OU_KIDS = {};
function ouBuild(list) {
  OU = (list || []).map(o => Array.isArray(o) ? { id: o[0], name: o[1], kind: o[2], parent: o[3] || '' } : { id: o.id, name: o.name, kind: o.kind || '', parent: o.parent || '' }).filter(o => o.id && o.name);
  OU_ID = {}; OU_KIDS = {}; OU.forEach(o => { OU_ID[o.id] = o; (OU_KIDS[o.parent] = OU_KIDS[o.parent] || []).push(o); });
  const rank = { '그룹': 0, '회사': 1, '부문': 2, '사업부': 3, '본부': 4, '실': 5, '센터': 6, '지사': 7, '팀': 8, '파트': 9, '연구소': 9 };
  Object.values(OU_KIDS).forEach(a => a.sort((x, y) => x.parent === 'G000' && y.parent === 'G000' ? 0 : (rank[x.kind] ?? 6) - (rank[y.kind] ?? 6) || x.name.localeCompare(y.name, 'ko')));
}
(function () { let c = null; try { c = JSON.parse(localStorage.getItem(OU_KEY) || 'null'); } catch (e) { } ouBuild(c && c.length ? c : OU_BASE); })();
/* 서버의 최신 회사·조직 표(public_org_list) — 로그인 전에도 공개 함수로 읽음 */
async function ouRefresh() {
  const sb = (window.STPF_AUTH && STPF_AUTH.client) || null; if (!sb) return false;
  try { const { data, error } = await sb.rpc('public_org_list'); if (error || !Array.isArray(data) || !data.length) return false;
    const s = JSON.stringify(data); if (s === localStorage.getItem(OU_KEY)) return false; localStorage.setItem(OU_KEY, s); ouBuild(data); return true; } catch (e) { return false; }
}
function ouRoots() { return (OU_KIDS[''] || []).length ? OU_KIDS[''] : OU.filter(o => !OU_ID[o.parent]); }
function ouChain(id) { const out = []; let o = OU_ID[id], n = 0; while (o && n++ < 20) { out.unshift(o); o = OU_ID[o.parent]; } return out; }
function ouUnder(id, root) { if (!root) return true; let o = OU_ID[id], n = 0; while (o && n++ < 20) { if (o.id === root) return true; o = OU_ID[o.parent]; } return false; }
function ouCompany(id) { const c = ouChain(id); return c.find(o => o.kind === '회사') || c[1] || c[0] || null; }
function ouLabel(id) { const c = ouChain(id).filter(o => o.kind !== '그룹'); return c.length ? c.map(o => o.name).join(' ') : ''; }
/* 사업장이 속한 조직 */
function siteOu(s) {
  if (!s) return ''; const c = PF.cfg[s.key]; if (c && c.ou && OU_ID[c.ou]) return c.ou; if (s.ou && OU_ID[s.ou]) return s.ou;
  const m = OU_MAP[s.org]; const id = typeof m === 'object' ? (m[s.br || ''] || m['']) : m; return id && OU_ID[id] ? id : (s.org === 'best' ? 'O01' : 'G000');
}
function siteOrgLabel(s) { if (!s) return ''; const l = ouLabel(siteOu(s)); return l || (s.org === 'best' ? `에스텍베스트 ${s.br}지사` : s.user ? (s.orgN || '직접 추가') : orgName(s.org)); }
function siteOk(s, F) {
  if (!s) return false;
  if (F.site && s.key !== F.site) return false;
  if (F.ou && !ouUnder(siteOu(s), F.ou)) return false;
  if (F.org && (F.org === 'u' ? !s.user : s.org !== F.org)) return false;
  if (F.br && s.br !== F.br) return false;
  if (F.job && !s.jobs.includes(F.job)) return false;
  const allow = appBranches().old;
  if (allow.length && s.org === 'best' && !allow.includes(s.br)) return false;
  if (sitePerm(s) === null) return false;
  return true;
}
/* v1.3.2 프로그램별 관리범위 — 서버(app_check)가 계산해 준 범위: 통합관리 콘솔 「🔐 프로그램별 권한」에서 이 프로그램만 정한 범위,
   없으면 그 사람의 공통 관리범위(근태관리 칸). perm_map {조직id:'edit'|'view'} 에 없는 조직의 사업장은 보이지 않음 */
function appBranches() {
  const A = window.APP_ACCESS || {}, sc = A.scope;
  if (sc) return { old: [], all: !!sc.all, perm: sc.all ? (sc.perm || 'edit') : null, map: A.perm_map || null };
  const b = A.branches || [], R = {}, old = [];   // 옛 서버(범위 계산 전)
  b.forEach(x => { const m = /^([ev]):(.+)$/.exec(x || ''); if (m) R[m[2]] = m[1] === 'v' ? 'view' : 'edit'; else if (x) old.push(x); });
  return { old, all: false, R, map: null, has: Object.keys(R).length > 0 };
}
function sitePerm(s) {
  const A = appBranches(); if (!s) return null;
  if (A.all) return A.perm;
  if (A.map) return A.map[siteOu(s)] || null;
  if (!A.has) return 'edit';
  const ch = ouChain(siteOu(s)); for (let i = ch.length - 1; i >= 0; i--) { const p = A.R[ch[i].id]; if (p) return p; }
  return null;
}
function siteRO(key) { const s = SITE[key]; return !!s && sitePerm(s) === 'view'; }
function roBlock(key) { if (key && siteRO(key)) { toast('👁 이 사업장은 보기만 할 수 있습니다 — 저장하지 않았습니다 (통합관리 콘솔 › 프로그램별 권한)', 4500); return true; } return false; }

/* 관리 대상 사업장 — 손익 · 계약 자료가 하나라도 있거나 설정에서 「관리 시작」한 곳 */
function activeSiteKeys() {
  if (CALC.has('active')) return CALC.get('active');
  const st = new Set(); Object.values(PF.m).forEach(r => r.site && st.add(r.site)); Object.values(PF.ct).forEach(c => c.site && st.add(c.site));
  Object.entries(PF.cfg).forEach(([k, c]) => { if (c && c.on) st.add(k); });
  [...st].forEach(k => { if (!SITE[k]) st.delete(k); });
  CALC.set('active', st); return st;
}
const ctOf = key => PF.ct['ct_' + key] || null;

/* =====================================================================
 * 손익 계산
 * ===================================================================== */
const gsum = (rec, g) => { const o = (rec && rec[g]) || {}; return PL_GROUPS.find(x => x.k === g).items.reduce((a, [k, , , neg]) => a + (neg ? -1 : 1) * (+o[k] || 0), 0); };
const revOf = rec => { const o = (rec && rec.rev) || {}; return (+o.base || 0) + (+o.adj || 0) + (+o.extra || 0) + (+o.otb || 0) + (+o.equip || 0) - (+o.pen || 0); };
const directOf = rec => gsum(rec, 'lab') + gsum(rec, 'leg') + gsum(rec, 'opx') + gsum(rec, 'risk');
/* 간접비 배부 — 그 달 입력한 지사·본사 간접비를 배부 기준(매출 · 인원)으로 나눔. 입력이 없는 달은 매출의 N%(설정)로 추정 */
function ohAlloc(ym) {
  const ck = 'oh|' + ym; if (CALC.has(ck)) return CALC.get(ck);
  const recs = Object.values(PF.m).filter(r => r.ym === ym && SITE[r.site]), out = {}, o = PF.oh['oh_' + ym], S = SETV();
  if (!o || !(o.items || []).length) {
    recs.forEach(r => out[r.site] = { amt: Math.max(0, revOf(r)) * (+S.ohRate || 0) / 100, est: true });
    CALC.set(ck, out); return out;
  }
  const basis = o.basis || S.ohBasis || 'rev', wt = r => basis === 'heads' ? (+((r.hr || {}).heads) || +((ctOf(r.site) || {}).heads) || 0) : Math.max(0, revOf(r));
  recs.forEach(r => out[r.site] = { amt: 0, est: false });
  (o.items || []).forEach(it => {
    const amt = +it.amt || 0; if (!amt) return;
    const scope = recs.filter(r => it.lv === 'hq' || !it.ou || ouUnder(siteOu(SITE[r.site]), it.ou));
    if (!scope.length) return;
    const tw = scope.reduce((a, r) => a + wt(r), 0);
    scope.forEach(r => out[r.site].amt += tw ? amt * wt(r) / tw : amt / scope.length);
  });
  CALC.set(ck, out); return out;
}
function blankPL(key) { return { key, site: SITE[key], months: 0, rev: 0, base: 0, pen: 0, extra: 0, otb: 0, lab: 0, leg: 0, opx: 0, risk: 0, direct: 0, cm: 0, oh: 0, ohEst: false, op: 0, G: { rev: {}, lab: {}, leg: {}, opx: {}, risk: {} }, hr: { heads: 0, vac: 0, subH: 0, otH: 0, join: 0, quit: 0, quit3: 0, ar: 0, otNo: 0, quit12: 0, ar30: 0, ar60: 0 }, closed: 0, estC: 0, estLab: 0, fee: 0, ctHeads: 0 }; }
/* 한 사업장의 기간 손익(그 기간 안에 입력한 달만 합산) */
function plRange(key, r) {
  const ck = 'pl|' + key + '|' + r.from + '|' + r.to; if (CALC.has(ck)) return CALC.get(ck);
  const P = blankPL(key), ct = ctOf(key), ms = monthsIn(r); let hSum = 0, lastYm = '';
  ms.forEach(ym => {
    const rec = PF.m[mid(key, ym)]; if (!rec) return;
    P.months++; lastYm = ym; if (rec.st === 'closed') P.closed++;
    PL_GROUPS.forEach(g => g.items.forEach(([k]) => { const v = +((rec[g.k] || {})[k]) || 0; P.G[g.k][k] = (P.G[g.k][k] || 0) + v; }));
    P.rev += revOf(rec); P.lab += gsum(rec, 'lab'); P.leg += gsum(rec, 'leg'); P.opx += gsum(rec, 'opx'); P.risk += gsum(rec, 'risk');
    const a = ohAlloc(ym)[key]; if (a) { P.oh += a.amt; if (a.est) P.ohEst = true; }
    const h = rec.hr || {}; hSum += +h.heads || 0; ['vac', 'subH', 'otH', 'join', 'quit', 'quit3', 'otNo', 'quit12'].forEach(k => P.hr[k] += +h[k] || 0);
    if (ct) { P.estC += ctEstCost(ct); P.estLab += +ct.estLab || 0; P.fee += +ct.fee || 0; }
  });
  if (lastYm) { const lr = PF.m[mid(key, lastYm)], lh = lr.hr || {}; P.hr.ar = +lh.ar || 0; P.hr.ar30 = +lh.ar30 || 0; P.hr.ar60 = +lh.ar60 || 0; P.lastYm = lastYm; }
  P.hr.heads = P.months ? hSum / P.months : 0; P.ctHeads = ct ? +ct.heads || 0 : 0;
  P.base = P.G.rev.base || 0; P.pen = P.G.rev.pen || 0; P.extra = P.G.rev.extra || 0; P.otb = P.G.rev.otb || 0;
  P.direct = P.lab + P.leg + P.opx + P.risk; P.cm = P.rev - P.direct; P.op = P.cm - P.oh;
  P.cmR = P.rev ? P.cm / P.rev * 100 : null; P.opR = P.rev ? P.op / P.rev * 100 : null;
  P.laborR = P.rev ? (P.lab + P.leg) / P.rev * 100 : null; P.estLaborR = P.fee && P.estLab ? P.estLab / P.fee * 100 : null;
  P.estDiff = P.estC ? (P.direct - P.estC) / P.estC * 100 : null;
  P.fill = P.ctHeads && P.months ? P.hr.heads / P.ctHeads * 100 : null;
  P.subR = P.lab ? (P.G.lab.sub || 0) / P.lab * 100 : null; P.otR = P.lab ? (P.G.lab.legal || 0) / P.lab * 100 : null;
  P.q3R = P.hr.join ? P.hr.quit3 / P.hr.join * 100 : null; P.turn12 = P.hr.heads && P.months ? P.hr.quit12 / P.hr.heads * 12 / P.months * 100 : null; P.otNoM = P.months ? P.hr.otNo / P.months : 0; P.turn = P.hr.heads ? P.hr.quit / P.hr.heads * 100 : null;
  P.claimR = P.rev ? ((P.G.rev.pen || 0) + (P.G.risk.claim || 0)) / P.rev * 100 : null;
  P.perHead = P.hr.heads && P.months ? P.cm / P.months / P.hr.heads : null;
  P.revPerHead = P.hr.heads && P.months ? P.rev / P.months / P.hr.heads : null;
  P.dso = ct && +ct.payDays ? +ct.payDays : (P.hr.ar && P.months ? P.hr.ar / Math.max(1, P.rev / P.months / 30) : null);
  P.raiseR = raiseRatio(ct);
  P.cls = classOf(P);
  CALC.set(ck, P); return P;
}
function ctEstCost(ct) { const s = (+ct.estLab || 0) + (+ct.estLeg || 0) + (+ct.estOpx || 0); return s || +ct.estCost || 0; }
/* 인상 반영률 — 이번 계약 인상률 ÷ 그해 최저임금 인상률(인건비 인상률의 근사) */
function raiseRatio(ct) { if (!ct || ct.raise == null || ct.raise === '') return null; const y = ct.raiseYear || kstNow().getFullYear(), up = minUp(+y); return up > 0 ? (+ct.raise || 0) / up * 100 : null; }
function classOf(P) {
  if (!P.months || !P.rev) return 'none'; const t = TH();
  if (P.op < 0) return 'loss'; if (P.opR < t.gD) return 'D'; if (P.opR < t.gC) return 'C'; if (P.opR < t.gB) return 'B'; return 'A';
}
/* 원인 분석 — 계약(견적) 대비 항목별 차이 */
function causes(P) {
  const ct = ctOf(P.key), out = [], m = P.months; if (!m) return out;
  if (ct) {
    const fee = (+ct.fee || 0) * m; if (fee && P.rev < fee) out.push({ k: 'rev', amt: fee - P.rev, t: `계약 매출 ${won(fee)} 대비 ${won(fee - P.rev)} 부족 — 결원 차감 ${won(-(P.G.rev.adj || 0) > 0 ? -(P.G.rev.adj || 0) : 0)} · 페널티 ${won(P.G.rev.pen || 0)}` });
    [['lab', 'estLab'], ['leg', 'estLeg'], ['opx', 'estOpx']].forEach(([g, e]) => { const est = (+ct[e] || 0) * m; if (est && P[g] > est) out.push({ k: g, amt: P[g] - est, t: `견적 ${won(est)} 대비 ${won(P[g] - est)} 초과(${pct((P[g] - est) / est * 100)})` }); });
    if (!ct.estLab && !ct.estLeg && !ct.estOpx && ct.estCost) { const est = ct.estCost * m; if (P.direct > est) out.push({ k: 'lab', amt: P.direct - est, t: `견적 직접원가 ${won(est)} 대비 ${won(P.direct - est)} 초과` }); }
  }
  if (P.G.lab.sub) out.push({ k: 'lab', amt: P.G.lab.sub, t: `대근·대체근무 ${won(P.G.lab.sub)} (인건비의 ${pct(P.subR)})`, sub: true });
  if (P.G.lab.legal && P.otR > 12) out.push({ k: 'lab', amt: P.G.lab.legal, t: `법정수당(연장·야간·휴일·연차) ${won(P.G.lab.legal)} (인건비의 ${pct(P.otR)})`, sub: true });
  if (P.risk) out.push({ k: 'risk', amt: P.risk, t: `${won(P.risk)} — 클레임 ${won(P.G.risk.claim || 0)} · 사고 ${won(P.G.risk.acc || 0)} · 분쟁 ${won(P.G.risk.dispute || 0)}` });
  if (P.oh) out.push({ k: 'oh', amt: P.oh, t: `${won(P.oh)}${P.ohEst ? ' (매출 비율 추정)' : ' (지사·본사 비용 배부)'}`, sub: true });
  return out.sort((a, b) => (a.sub - b.sub) || b.amt - a.amt);
}
/* 여러 사업장 집계 */
function groupPL(r, F = {}) {
  const ck = 'grp|' + r.from + '|' + r.to + '|' + JSON.stringify(F); if (CALC.has(ck)) return CALC.get(ck);
  const keys = [...activeSiteKeys()].filter(k => siteOk(SITE[k], F)), rows = keys.map(k => plRange(k, r));
  const T = blankPL(''); delete T.site;
  rows.forEach(P => { ['rev', 'lab', 'leg', 'opx', 'risk', 'direct', 'cm', 'oh', 'op', 'estC', 'estLab', 'fee', 'ctHeads'].forEach(k => T[k] += P[k] || 0); Object.keys(P.hr).forEach(k => T.hr[k] += P.hr[k] || 0); PL_GROUPS.forEach(g => Object.entries(P.G[g.k]).forEach(([k, v]) => T.G[g.k][k] = (T.G[g.k][k] || 0) + v)); if (P.ohEst) T.ohEst = true; });
  T.cmR = T.rev ? T.cm / T.rev * 100 : null; T.opR = T.rev ? T.op / T.rev * 100 : null; T.laborR = T.rev ? (T.lab + T.leg) / T.rev * 100 : null;
  T.estDiff = T.estC ? (rows.filter(P => P.estC).reduce((a, P) => a + P.direct, 0) - T.estC) / T.estC * 100 : null;
  T.fill = T.ctHeads ? rows.filter(P => P.ctHeads && P.months).reduce((a, P) => a + P.hr.heads, 0) / rows.filter(P => P.ctHeads && P.months).reduce((a, P) => a + P.ctHeads, 0) * 100 : null;
  T.subR = T.lab ? (T.G.lab.sub || 0) / T.lab * 100 : null; T.otR = T.lab ? (T.G.lab.legal || 0) / T.lab * 100 : null; T.q3R = T.hr.join ? T.hr.quit3 / T.hr.join * 100 : null;
  T.claimR = T.rev ? ((T.G.rev.pen || 0) + (T.G.risk.claim || 0)) / T.rev * 100 : null;
  const live = rows.filter(P => P.months); T.n = rows.length; T.live = live.length;
  T.cnt = { loss: 0, D: 0, C: 0, B: 0, A: 0, none: 0 }; rows.forEach(P => T.cnt[P.cls]++);
  T.lossR = live.length ? T.cnt.loss / live.length * 100 : null;
  T.raiseR = (() => { const v = rows.map(P => P.raiseR).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; })();
  T.dso = (() => { const v = rows.map(P => P.dso).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; })();
  const res = { T, rows }; CALC.set(ck, res); return res;
}
/* 월별 추이(최근 n개월) */
function trend(F, n, endYm) {
  const out = []; const e = endYm || defaultYm();
  for (let i = n - 1; i >= 0; i--) { const ym = addYm(e, -i), r = { from: ym + '-01', to: isoD(new Date(+ym.slice(0, 4), +ym.slice(5), 0)), label: ymLabel(ym) }; out.push(Object.assign({ ym }, groupPL(r, F).T)); }
  return out;
}

/* ---------- 경보(KPI 기준값) ---------- */
function kpiFlags(P) {
  const t = TH(), f = [];
  const add = (lv, n, v) => f.push({ lv, n, v });
  if (P.cls === 'loss') add(2, '적자', won(P.op)); else if (P.cls === 'D') add(1, 'D등급(이익률 ' + t.gD + '% 미만)', pct(P.opR));
  const ct = ctOf(P.key);
  if (P.otNoM > t.otNo) add(1, '계획 외 연장·휴일', nf(P.otNoM) + '시간/월');
  if (P.turn12 != null && P.hr.quit12) { if (P.turn12 > t.turn12Crit) add(2, '1년 미만 이직률', pct(P.turn12)); else if (P.turn12 > t.turn12) add(1, '1년 미만 이직률', pct(P.turn12)); }
  if (P.hr.ar60 > 0) add(2, '60일 연체 미수 — 지사장 회수', won(P.hr.ar60)); else if (P.hr.ar30 > 0) add(1, '30일 연체 미수', won(P.hr.ar30));
  if (ct && ct.st !== 'end') {
    const ew = ewCount(ct); if (ew >= t.ew) add(2, '해약 조기경보 — 지사장 방문', ew + '개 신호');
    if (ct.mgmt != null && ct.mgmt !== '' && +ct.mgmt < t.mgmtMin) add(1, '견적 관리비율 최소 미만', pct(+ct.mgmt));
    if (ct.watchOk && ct.watchChk && dayDiff(ct.watchChk, today()) > 365) add(1, '감시단속 승인 요건 점검 1년 경과', fmtDs(ct.watchChk));
  }
  if (P.estDiff != null) { if (P.estDiff > t.estCrit) add(2, '견적 대비 원가 초과', '+' + pct(P.estDiff)); else if (P.estDiff > t.estUp) add(1, '견적 대비 원가 초과', '+' + pct(P.estDiff)); }
  if (P.laborR != null && P.estLaborR != null) { const d = P.laborR - P.estLaborR; if (d > t.laborCrit) add(2, '인건비율 상승', `+${nf(d, 1)}%p`); else if (d > t.laborUp) add(1, '인건비율 상승', `+${nf(d, 1)}%p`); }
  if (P.fill != null) { if (P.fill < t.fillCrit) add(2, '충원율 부족', pct(P.fill)); else if (P.fill < t.fill) add(1, '충원율 부족', pct(P.fill)); }
  if (P.subR != null) { if (P.subR > t.subCrit) add(2, '대근 비용률', pct(P.subR)); else if (P.subR > t.sub) add(1, '대근 비용률', pct(P.subR)); }
  if (P.q3R != null && P.hr.join >= 2) { if (P.q3R > t.q3Crit) add(2, '조기 퇴사율', pct(P.q3R)); else if (P.q3R > t.q3) add(1, '조기 퇴사율', pct(P.q3R)); }
  if (P.claimR != null && P.claimR > t.claim) add(2, '클레임·차감', pct(P.claimR));
  if (P.dso != null) { if (P.dso > t.dsoCrit) add(2, '회수기간', nf(P.dso) + '일'); else if (P.dso > t.dso) add(1, '회수기간', nf(P.dso) + '일'); }
  if (P.raiseR != null) { if (P.raiseR < t.raiseCrit) add(2, '인상 반영률', pct(P.raiseR)); else if (P.raiseR < t.raise) add(1, '인상 반영률', pct(P.raiseR)); }
  return f.sort((a, b) => b.lv - a.lv);
}
/* ---------- 계약 표준 조항 · 해약 조기경보 · 정례 면담 ---------- */
const ewCount = ct => ct && ct.ew ? EW_SIGNALS.filter(([k]) => ct.ew[k]).length : 0;
const clauseCov = ct => { const c = (ct && ct.cl) || {}; const n = CLAUSES.filter(x => c[x.k]).length; return { n, of: CLAUSES.length, r: n / CLAUSES.length * 100, miss: CLAUSES.filter(x => !c[x.k]) }; };
function ewAlerts(F = {}) {
  const t = TH(), td = today(), out = [];
  Object.values(PF.ct).forEach(c => {
    const s = SITE[c.site]; if (!s || !siteOk(s, F) || c.st === 'end') return;
    const n = ewCount(c), meet = c.meet ? dayDiff(c.meet, td) : null;
    if (n >= t.ew || (n && c.st === 'risk') || meet == null || meet > t.meetDays) out.push({ c, s, n, meet, visit: n >= t.ew, sig: EW_SIGNALS.filter(([k]) => (c.ew || {})[k]).map(x => x[1]) });
  });
  return out.sort((a, b) => b.n - a.n || (b.meet ?? 9999) - (a.meet ?? 9999));
}
/* 수주 심사(Go/No-Go) — 관리손익(간접비 배부 후) 기준 */
function goVerdict(opR) {
  const t = TH(); if (opR == null || isNaN(opR)) return { k: 'na', n: '-', c: '#9AA3B2', d: '' };
  if (opR < 0) return { k: 'no', n: 'No-Go', c: '#B3261E', d: '적자 수주 — 원칙적으로 수주하지 않음(전략적 수주는 본사 승인 + 개선 계획)' };
  if (opR < t.goMin) return { k: 'cond', n: '조건부 — 본사 승인', c: '#E8590C', d: `관리손익 ${t.goMin}% 미만 — 본사 승인 필수, 개선 계획(추가업무 유상화 · 결원 공제 기준 · 인상 조항)과 함께 결재` };
  return { k: 'go', n: 'Go', c: '#1B7A34', d: `관리손익 ${t.goMin}% 이상 — 지사 판단으로 진행` };
}
/* 부가수익 · 레버 실적 */
function addonSum(r, F = {}) {
  const ms = new Set(monthsIn(r)), out = { tot: 0, by: {}, n: 0 }; ADDON.forEach(a => out.by[a.k] = 0);
  Object.values(PF.sale || {}).forEach(x => { if (!ms.has(x.ym)) return; const s = SITE[x.site]; if (x.site && (!s || !siteOk(s, F))) return; const v = +x.amt || 0; out.tot += v; out.by[x.prod] = (out.by[x.prod] || 0) + v; out.n++; });
  out.months = ms.size; return out;
}
function leverActual() {
  const o = {}; LEVERS.concat([LEVER_OTHER]).forEach(l => o[l.k] = { target: 0, real: 0, n: 0 });
  Object.values(PF.task).forEach(t => { if (t.st === 'drop') return; const k = leverOf(t.cat); o[k].n++; o[k].target += +t.target || 0; if (['done', 'verified'].includes(t.st) && !t.once) o[k].real += +t.actual || 0; else if (t.st === 'doing' && !t.once) o[k].real += (+t.actual || 0); });
  return o;
}
const GOAL = () => Object.assign({ lever: {}, addon: {}, addonTotal: 0, phase: 'p1' }, (((PF.goal || {}).goal_main) || {}).main || {});
/* 계약 만료 · 갱신 알림 */
function ctAlerts(F = {}, days = 120) {
  const td = today(), out = [];
  Object.values(PF.ct).forEach(c => { const s = SITE[c.site]; if (!s || !siteOk(s, F) || c.st === 'end' || !c.end) return; const left = dayDiff(td, c.end); if (left <= days) out.push({ c, s, left }); });
  return out.sort((a, b) => a.left - b.left);
}

/* =====================================================================
 * 적정 계약금액 · 인건비 자동 산정(시뮬레이션 · 자동 채우기 공용)
 *  감시단속(감시적 근로자 승인) — 연장·휴일 가산 제외(근로기준법 제63조) · 야간 가산(0.5)은 유지
 * ===================================================================== */
function laborCalc(o) {
  const rt = rateOf(o.year), wage = +o.wage || rt.min, n = +o.heads || 0;
  const paid = +o.paid || 209, ot = +o.ot || 0, night = +o.night || 0, hol = +o.hol || 0, watch = !!o.watch;
  const base = wage * paid;                                         // 기본급 + 주휴(월 유급시간)
  const legal = wage * ((watch ? 1 : 1.5) * ot + 0.5 * night + (watch ? 1 : 1.5) * hol) + wage * (+o.annualH || 0);
  const allow = (+o.allow || 0) + base * (+o.bonus || 0) / 100;      // 고정수당 + 상여(기본급의 %)
  const welfare = +o.meal || 0;                                     // 식대(비과세) · 복리후생
  const pay = base + legal + allow + welfare, taxable = pay - Math.min(welfare, 200000);
  const ins = taxable * insPct(rt) / 100, ind = taxable * (+rt.ind || 0) / 100, ret = (pay - welfare) * (+rt.ret || 0) / 100, etc = taxable * (+rt.etc || 0) / 100;
  const per = { base, legal, allow, welfare, pay, ins, ind, ret, etc, leg: ins + ind + ret + etc };
  const lab = pay * n, leg = per.leg * n, opx = (+o.opx || 0) * n, direct = lab + leg + opx;
  const oh = direct * (+o.ohR || 0) / 100, cost = direct + oh, margin = (+o.margin || 0) / 100;
  const price = margin < 1 ? cost / (1 - margin) : cost;
  return { rt, wage, per, n, lab, leg, opx, direct, oh, cost, price, perHead: n ? price / n : 0, perHour: n && paid ? price / n / paid : 0,
    offerMargin: o.offer ? (o.offer - cost) / o.offer * 100 : null };
}
/* 재계약 인상률 역산 — 최근 손익(월 평균)에 인건비 연동분 인상(최저임금) · 요율 변화 · 운영비 물가를 얹고 목표이익률을 지키는 계약금액 */
function raiseCalc(key, o) {
  const ref = periodRange('m', (o.ym || defaultYm()) + '-01'), from = addYm(ref.from.slice(0, 7), -2) + '-01', P = plRange(key, { from, to: ref.to }), m = P.months || 0;
  if (!m) return null;
  const avg = k => P[k] / m, y = +o.year || kstNow().getFullYear() + 1, r0 = rateOf(y - 1), r1 = rateOf(y);
  const wUp = o.wageUp != null && o.wageUp !== '' ? +o.wageUp : minUp(y), opUp = +o.opxUp || 0, link = (o.link != null ? +o.link : 100) / 100;
  const lab1 = avg('lab') * (1 + wUp / 100 * link);      // 인건비 중 최저임금 연동 비율만큼 인상
  const leg1 = avg('leg') * (lab1 / Math.max(1, avg('lab'))) * (legPct(r1) / Math.max(.01, legPct(r0)));
  const opx1 = avg('opx') * (1 + opUp / 100), risk1 = avg('risk'), oh1 = avg('oh') * (lab1 + leg1 + opx1) / Math.max(1, avg('lab') + avg('leg') + avg('opx'));
  const cost1 = lab1 + leg1 + opx1 + risk1 + oh1, margin = (+o.margin || TH().targetMargin) / 100, need = margin < 1 ? cost1 / (1 - margin) : cost1;
  const cur = avg('rev'), up = cur ? (need / cur - 1) * 100 : null, keep = cur ? (cost1 - (avg('direct') + avg('oh'))) / cur * 100 : null;   // 지금 이익 금액을 지키는 인상률
  return { P, m, y, wUp, cur, curOp: avg('op'), curOpR: P.opR, lab1, leg1, opx1, risk1, oh1, cost1, need, up, keep, r0, r1 };
}
const won = v => (v == null || isNaN(v)) ? '-' : (v < 0 ? '−' : '') + nf(Math.abs(Math.round(v))) + '원';
const man = v => (v == null || isNaN(v)) ? '-' : (v < 0 ? '−' : '') + nf(Math.abs(v) / 10000, Math.abs(v) >= 1e7 ? 0 : 1) + '만';

/* =====================================================================
 * 공유 서버(pf_records) — 로그인 시 지사 손익 자료를 회사 서버에 올려 본사·경영진·연동 프로그램이 함께 씀
 *  (server/supabase_stpf.sql 실행 후 동작 · 실행 전에는 이 기기 + 계정 동기화만)
 * ===================================================================== */
const SHARE = { q: new Set(), del: new Set(), t: null, ok: null, last: '' };
function sbClient() { const A = window.STPF_AUTH; return A && A.client ? A.client : null; }
function queueShare(id, del) { (del ? SHARE.del : SHARE.q).add(id); if (del) SHARE.q.delete(id); clearTimeout(SHARE.t); SHARE.t = setTimeout(flushShare, 2500); }
function rowOf(r) { const s = SITE[r.site] || {}; return { id: r.id, site_key: r.site || '', site_name: s.name || '', org: s.org || '', br: s.br || '', kind: r.kind || kindOf(r.id) || 'x', ym: r.ym || (r.kind === 'oh' ? r.ym : ''), data: r }; }
const isSample = r => !!(r && (r.sample || (SITE[r.site] || {}).sample));
async function flushShare() {
  const sb = sbClient(); if (!sb || SHARE.ok === false) return;
  const ids = [...SHARE.q].filter(i => { const o = recById(i); return o && !isSample(o); }), dels = [...SHARE.del]; SHARE.q.clear(); SHARE.del.clear();
  try {
    if (ids.length) { const { error } = await sb.rpc('pf_put', { p_rows: ids.map(i => rowOf(recById(i))) }); if (error) throw error; }
    if (dels.length) await sb.rpc('pf_delete', { p_ids: dels });
    SHARE.ok = true; SHARE.last = new Date().toISOString(); renderShareState();
  } catch (e) { if (/pf_put|function|schema/i.test(String(e.message || e))) SHARE.ok = false; renderShareState(); }
}
async function pullShare(fromYm, toYm) {
  const sb = sbClient(); if (!sb) { toast('로그인하면 공유 서버의 손익 자료를 함께 집계합니다'); return 0; }
  busy(true, '공유 서버에서 손익 자료를 받는 중…');
  try {
    const { data, error } = await sb.rpc('pf_list', { p_from: fromYm, p_to: toYm }); if (error) throw error;
    let n = 0; (data || []).forEach(row => {
      const d = row.data; if (!d || !d.id) return;
      if (row.kind === 'cfg') { const key = d.site; if (key && !PF.cfg[key]) { const c = Object.assign({}, d); delete c.id; delete c.kind; delete c.site; PF.cfg[key] = c; n++; } return; }
      const box = PF[row.kind]; if (!box) return; const cur = box[d.id]; if (!cur || (cur.at || '') < (d.at || '')) { box[d.id] = d; n++; }
    });
    savePF(); SHARE.ok = true; renderShareState(); return n;
  } catch (e) { SHARE.ok = false; renderShareState(); toast('공유 서버가 아직 준비되지 않았습니다 — server/supabase_stpf.sql 실행 필요', 4500); return 0; }
  finally { busy(false); }
}
async function pushAllShare() { KINDS.forEach(k => Object.keys(PF[k]).forEach(id => SHARE.q.add(id))); Object.keys(PF.cfg).forEach(k => SHARE.q.add('cfg_' + k)); SHARE.ok = null; await flushShare(); }
function renderShareState() {
  const el = $('#shareState'); if (!el) return;
  const sb = sbClient();
  el.innerHTML = !sb ? '☁ 공유 서버: 로그인 전(이 기기에 저장)' : SHARE.ok === false ? '☁ 공유 서버: 준비 전(SQL 실행 필요) · 이 기기+계정 동기화' : SHARE.ok ? `☁ 공유 서버 연결됨${SHARE.last ? ' · ' + SHARE.last.slice(11, 16) : ''}` : '☁ 공유 서버 확인 중';
}
/* 성과관리 · 통합관리 메인으로 보내는 월간 손익 지표(pf_kpi) — 그 달 화면을 열 때 사업장마다 1번 */
const KPI_SENT = new Set();
async function pushKpi(r) {
  const sb = sbClient(); if (!sb || SHARE.ok === false || r.kind !== 'm') return;
  const ym = r.from.slice(0, 7), rows = [...activeSiteKeys()].map(k => plRange(k, r)).filter(P => P.months && !P.site.sample && !KPI_SENT.has(P.key + ym));
  if (!rows.length) return;
  try {
    const p = rows.map(P => ({ site_key: P.key, site_name: P.site.name, org: P.site.org, br: P.site.br || '', ym, data: { rev: P.rev, direct: P.direct, cm: P.cm, op: P.op, op_rate: P.opR, cm_rate: P.cmR, labor_rate: P.laborR, est_diff: P.estDiff, fill: P.fill, sub_rate: P.subR, cls: P.cls } }));
    const { error } = await sb.rpc('pf_kpi_put', { p_rows: p }); if (error) throw error; rows.forEach(P => KPI_SENT.add(P.key + ym));
  } catch (e) { }
}
