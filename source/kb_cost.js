/* =====================================================================
 * S-Tec Profit Management System — 단가표 · 실제 적용원가 기준정보
 *  · 4대보험 · 법정부담 연도별 요율(S-Tec-Quotation-System 견적 프로그램과 같은 표 — 사업주 부담분)
 *  · 계약(견적) 기준 = 에스텍시스템 요율(고용 1,000인 이상 · 산재 시설관리·사업지원 0.8% + 출퇴근)
 *  · 회사별 실제 요율 = 상시근로자 규모별 고용안정·직능 요율 + 회사 산재요율(「📋 단가표·원가 › 회사별 요율」에서 고침)
 *  · 단가표 항목 분류 — 직접비 · 간접비 · 관리손익
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */

/* 연도별 법정 요율(사업주 부담 %) — ltc는 「건강보험료 대비 %」(견적 프로그램과 같은 방식) */
const INS_YEAR = {
  2025: { health: 3.545, ltc: 12.95, pension: 4.5, ui: 0.9, indCom: 0.06, wageClaim: 0.06, asb: 0.003 },
  2026: { health: 3.595, ltc: 13.14, pension: 4.75, ui: 0.9, indCom: 0.06, wageClaim: 0.09, asb: 0.006 },
  2027: { health: 3.595, ltc: 13.90, pension: 5.0, ui: 1.0, indCom: 0.06, wageClaim: 0.09, asb: 0.006 },
  2028: { health: 3.595, ltc: 13.90, pension: 5.25, ui: 1.0, indCom: 0.06, wageClaim: 0.09, asb: 0.006 }
};
/* 고용보험 고용안정 · 직업능력개발(사업주만 부담, 상시근로자 규모별) */
const EMP_SIZE = { u150: ['150인 미만', 0.25], prio: ['150인 이상 우선지원대상기업', 0.45], m1000: ['150인 이상 1,000인 미만', 0.65], o1000: ['1,000인 이상 · 국가·지자체', 0.85] };
/* 그룹 회사 — 계약(견적) 기준은 에스텍시스템. 계열사 규모는 기본값(150~1,000인)이며 실제 상시근로자 수에 맞게 고칩니다 */
const CO_BASE = {
  '에스텍시스템': { empSize: 'o1000', indBase: 0.8, note: '계약(견적) 기준 회사 — 상시근로자 1,000인 이상' },
  '에스텍베스트': { empSize: 'm1000', indBase: 0.8, note: '' }, '에스텍에이스': { empSize: 'm1000', indBase: 0.8, note: '' },
  '에스텍퍼스트': { empSize: 'm1000', indBase: 0.8, note: '' }, '에스텍세이프': { empSize: 'm1000', indBase: 0.8, note: '' },
  '에스텍플러스': { empSize: 'm1000', indBase: 0.8, note: '' }, '에스텍프라임': { empSize: 'm1000', indBase: 0.8, note: '' },
  '에스텍에코': { empSize: 'm1000', indBase: 0.8, note: '' }
};
const CO_REF = '에스텍시스템';
const ORG_CO = { best: '에스텍베스트', ace: '에스텍에이스', first: '에스텍퍼스트', safe: '에스텍세이프', am: '에스텍시스템', busan: '에스텍시스템' };
const INS_KEYS = ['pen', 'hea', 'ltc', 'emp', 'ind', 'wc', 'asb'];
const INS_N = { pen: '국민연금', hea: '건강보험', ltc: '노인장기요양', emp: '고용보험', ind: '산재보험', wc: '임금채권부담금', asb: '석면피해구제분담금' };

/* 단가표 항목 종류 — g: dir 직접비 · ind 간접비 · mgmt 관리손익 / m: 사업장 손익(월 입력표)에 들어가는 칸 */
const UP_T = {
  wage: { n: '기본급 · 주휴', g: 'dir', m: ['lab', 'wage'] },
  ot: { n: '연장 · 야간 · 휴일수당', g: 'dir', m: ['lab', 'legal'] },
  allow: { n: '직책 · 직무 · 기타 수당', g: 'dir', m: ['lab', 'allow'] },
  bonus: { n: '상여 · 명절', g: 'dir', m: ['lab', 'allow'] },
  leave: { n: '연차수당', g: 'dir', m: ['lab', 'legal'], calc: 1 },
  meal: { n: '식대 · 교통비(비과세)', g: 'dir', m: ['lab', 'welfare'] },
  ret: { n: '퇴직충당금', g: 'dir', m: ['leg', 'ret'], calc: 1 },
  pen: { n: '국민연금', g: 'ind', m: ['leg', 'ins'], ins: 1, calc: 1 },
  hea: { n: '건강보험', g: 'ind', m: ['leg', 'ins'], ins: 1, calc: 1 },
  ltc: { n: '노인장기요양', g: 'ind', m: ['leg', 'ins'], ins: 1, calc: 1 },
  emp: { n: '고용보험', g: 'ind', m: ['leg', 'ins'], ins: 1, calc: 1 },
  ind: { n: '산재보험', g: 'ind', m: ['leg', 'ind'], ins: 1, calc: 1 },
  wc: { n: '임금채권부담금', g: 'ind', m: ['leg', 'etcl'], ins: 1, calc: 1 },
  asb: { n: '석면피해구제분담금', g: 'ind', m: ['leg', 'etcl'], ins: 1, calc: 1 },
  dis: { n: '장애인고용부담금', g: 'ind', m: ['leg', 'etcl'] },
  wel: { n: '복리후생 · 피복 · 검진 · 교육', g: 'ind', m: ['opx', 'uni'] },
  exp: { n: '경비 · 소모품 · 장비 · 보험', g: 'ind', m: ['opx', 'misc'], fixed: 1 },
  ga: { n: '일반관리비', g: 'mgmt' },
  profit: { n: '이윤', g: 'mgmt' }
};
const UP_G = { dir: ['직접비(직접인건비)', '#1B7A34'], ind: ['간접비(4대보험 · 법정부담 · 경비)', '#7A2E8E'], mgmt: ['관리손익(일반관리비 · 이윤)', '#0B1F8A'] };
/* 항목 이름 → 종류(위에서부터 먼저 맞는 것) */
const UP_RULES = [
  ['ga', /일반관리비|관리비율/], ['profit', /이윤|기업이익|세전이익|^이익/], ['pen', /국민연금|연금보험/], ['ltc', /장기요양|요양보험/],
  ['hea', /건강보험|의료보험/], ['emp', /고용보험/], ['ind', /산재|산업재해/], ['wc', /임금채권/], ['asb', /석면/], ['dis', /장애인/],
  ['ret', /퇴직/], ['leave', /연차|년차|유급휴가|휴가수당/], ['bonus', /상여|명절|성과급|하계휴가비/], ['ot', /연장|야간|심야|휴일|시간외|공휴|가산/],
  ['meal', /식대|식비|교통비|차량유지|비과세/], ['wage', /기본급|기본임금|주휴|기본시급|^급여$|^기본/],
  ['wel', /복리|피복|검진|건강진단|교육|훈련|경조|선물|회의비|위로|체력단련|안전화|근무복/], ['exp', /소모품|장비|보험료|배상|통신|차량|운영비|경비|보증|임차|약품|기타경비/],
  ['allow', /수당|직책|직무|근속|자격|조정|보전|팀장|반장/]
];
function upTypeOf(name) { const s = String(name || '').replace(/\s+/g, ''); const f = UP_RULES.find(([, re]) => re.test(s)); return f ? f[0] : 'allow'; }
/* 합계 · 소계 줄(항목이 아님) / 도급 총액 줄 */
const UP_TOTAL_RE = /(^|[^가-힣])(소계|합계|총계|총액|계)$|^계$|노무비계|인건비계|직접비계|간접비계|경비계|원가계|소계|합계/;
const UP_FEE_RE = /도급(비|금액|단가)|계약(금액|단가)|견적(금액|단가)|월\s*단가|총\s*계|합\s*계|월\s*도급|청구금액|총도급/;
const UP_HEAD_RE = /인원|인수|^명$|투입인원|배치인원/;

/* 연차 — 1년 미만 월 1일(최대 11일) · 1년 이상 15일 + 2년마다 1일(최대 25일). 개정 연차(2020.3.31 시행)는 1년 미만 11일을 2년차 15일에서 빼지 않음 */
const LEAVE_REV_FROM = '2019-03-31';
