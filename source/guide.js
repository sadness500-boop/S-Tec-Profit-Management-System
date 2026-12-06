/* =====================================================================
 * 📘 사용 안내(매뉴얼) — 사용자 매뉴얼(누구나) · 제작자 관리매뉴얼(제작자만)
 *  화면에서 바로 읽고, Word · PDF · PPT로 내려받습니다.
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const MANUAL = {
  user: { t: '사용자 매뉴얼', sub: '지사장 · 운영 담당 · 손익 담당', secs: [
    ['시작하기', ['통합관리 시스템과 같은 아이디로 로그인합니다(하나의 아이디 · 프로그램별 권한).', '처음 열면 「손익 담당」을 지정해야 프로그램이 열립니다 — 보고서 작성자 · 결재란에 들어갑니다.', '상단: 담당 카드 · 다운로드 QR(웹 · 안드로이드 앱) · 친구 추천 · 주간/야간/시스템 테마 · 📘 매뉴얼.', '화면을 먼저 보려면 「⚙ 사업장·설정 › 🧪 예시 자료 넣기」(가상 사업장 4곳 · 12개월).']],
    ['한 달 업무 흐름(월 마감)', ['1일: 근태관리에서 전월 근무시간 확정 → 「🏢 사업장 손익」 인건비 채우기(🧮 인원·시간으로 계산 또는 급여대장 금액)', '3일까지: 운영비 · 추가 청구 · 차감 · 인력 지표(실투입 · 결원 · 대근 · 입퇴사 · 미수금) 입력', '5일까지: 급여 확정값과 대사 → 「🔒 저장 후 마감」', '7일: 「🧾 비용·간접비」에 지사 · 본사 간접비 입력 → 배부 확정', '10일: 지사 손익 검토회의 — 「⚠ 적자·손실」 원인 확인 · 「🎯 손익개선」 과제 지정', '15일: 「🖨 보고서 › 경영 손익보고서」 Word · PPT로 대표이사 보고']],
    ['📊 통합 손익', ['기간(월 · 분기 · 반기 · 연) · 회사·조직 · 업종으로 거릅니다. 「최근 마감월」은 이번 달 자료가 없으면 지난달입니다.', '영업이익률 = (매출 − 직접원가 − 간접비) ÷ 매출. 공헌이익 = 매출 − 직접원가(사업장 평가 기준).', '사업장 표는 이익률 낮은 순 — 행을 누르면 그 사업장 손익으로 갑니다.', '위험 분류: 적자(영업이익 0 미만) · 집중관리(3% 미만) · 개선관리(3~5%) · 정상(5% 이상) — 기준은 설정에서 바꿉니다.']],
    ['🏢 사업장 손익(월 입력)', ['사업장과 월을 고르고 매출 · 직접인건비 · 법정부담 · 현장 운영비 · 리스크 금액을 넣습니다(원 · 부가세 제외).', '오른쪽에 손익 · 경보 · 원인이 바로 계산됩니다.', '📑 계약(견적) 기준 채우기 · ⎘ 지난달 복사 · 🧮 인원·시간으로 인건비 계산(감시적 근로자 승인 여부 반영).', '마감한 달은 잠기고, 고칠 때는 제작자·관리자가 사유를 남기고 재오픈합니다(변경 이력 보존).']],
    ['👷 인건비·인력 · 📑 계약·매출', ['충원율 · 대근 비용률 · 법정수당 비율 · 조기퇴사율을 사업장별로 비교합니다(주황 주의 · 빨강 경보).', '계약: 기간 · 계약인원 · 월 도급비 · 견적 직접원가(인건비 · 법정부담 · 운영비) · 인상 반영 조항 · 최근 인상률.', '견적 대비 원가 차이와 인상 반영률(계약 인상률 ÷ 최저임금 인상률)이 경보에 쓰입니다. 만료 120일 전부터 알립니다.']],
    ['🧾 비용·간접비', ['지사 비용은 그 조직 아래 사업장에, 본사 공통비는 모든 사업장에 매출 또는 인원 비율로 나눕니다.', '입력하지 않은 달은 매출의 N%(설정값)로 추정 배부하고 「추정」으로 표시합니다.', '특정 고객사에만 쓴 비용은 간접비가 아니라 그 사업장 「현장 운영비」에 넣습니다.']],
    ['⚠ 적자·손실 · 🎯 손익개선', ['적자 · 기준 미달 사업장을 계약(견적) 대비 항목별 차이로 분해해 원인을 보여 줍니다.', '「🎯 개선과제 등록」 → 담당 · 기한 · 목표(월) → 진행 → 실제 개선액(증빙) → 효과 검증.', '단가 인상 · 추가업무는 추가매출, 연장 · 대근 · 구매 절감은 비용 감소로 나눠 집계하고 중복 집계를 막습니다.', '누수(추가근무 미청구 · 급여 불일치 · 장기 미수 등)는 발견 → 조치 → 회수·청구까지 기록합니다.']],
    ['🧮 계약 시뮬레이션 · 🔮 손익예측', ['적정 계약금액 = 총예상원가 ÷ (1 − 목표이익률). 원가에 %를 더하는 방식보다 정확합니다.', '재계약 인상률 역산: 최근 3개월 실적 + 최저임금 인상 + 요율 변화 + 운영비 물가 → 목표이익률 확보 인상률 · 이익 금액 유지 인상률.', '손익예측: 내년 최저임금 · 단가 반영 방식 · 운영비 물가로 사업장별 손익과 적자 전환 사업장을 미리 봅니다.']],
    ['🖨 보고서', ['경영 손익보고서(Word · PDF · PPT) · 사업장 손익 명세서 · 재계약 협상 자료(내부 이익률 숨김 선택).', '엑셀: 사업장별 손익표(+월별 추이 · 계약) · 손익개선 실적 · 위험 사업장 · 누수.', 'Word는 에스텍 표준 머리글 · 바닥글(쪽번호 · 제작자 서명)을 씁니다.']],
    ['저장 · 권한 · 보안', ['이 기기에 먼저 저장하고, 로그인하면 여러 기기 · 회사 공유 서버(pf_records)에 함께 저장됩니다.', '관리범위: 통합관리 콘솔 「🔐 프로그램별 권한」에서 정한 조직의 사업장만 보이고, 👁 보기 권한은 저장되지 않습니다.', '손익 · 급여 자료는 민감 정보입니다. 화면 캡처 · 엑셀 배포는 보고 목적 범위 안에서만 합니다.', '정당한 산재 처리나 근로자 권리를 침해하는 방식의 비용 절감은 개선과제로 등록하지 않습니다.']]
  ] },
  admin: { t: '제작자 관리매뉴얼', sub: '제작자 · 관리자 전용', secs: [
    ['처음 한 번 — 서버', ['Supabase → SQL Editor → server/supabase_stpf.sql 전체 Run(다시 실행해도 안전).', '프로그램 등록부에 stpf(손익관리 시스템)를 sort 115로 등록 → 통합관리 메인 카드 · 「🔐 프로그램별 권한」에 나타납니다.', '표: pf_records(사업장×월 손익 · 계약 · 간접비 · 과제 · 누수) · pf_kpi(월간 손익 지표 — 성과관리 · 메인이 읽음).', '함수: pf_put · pf_list · pf_delete · pf_kpi_put · pf_kpi_list — 표에는 직접 접근 정책이 없고 함수로만 읽고 씁니다.']],
    ['권한 · 범위', ['제작자 · 관리자: 전체 사업장 · 마감 재오픈.', '사용자: 자기가 올린 자료 + 「담당 지사」를 받은 경우 그 지사 자료.', '조직 관리자 · 프로그램별 관리범위는 통합관리 콘솔에서 정합니다(이 프로그램은 app_check 결과를 그대로 적용).']],
    ['요율 · 기준 관리', ['「⚙ 설정 › 요율 마스터」 — 연도별 최저임금 · 4대보험 · 산재 · 퇴직충당. 고시가 바뀌면 여기서 고치고, 기본값은 source/kb_pl.js의 RATE_BASE를 바꿉니다.', '경보 기준(TH_BASE) · 간접비 추정 배부율 · 기본 월 유급시간은 설정에서 조정합니다.']],
    ['배포', ['source/ 수정 → python3 source/build.py → index.html 한 파일 생성.', 'index.html · version.json을 올리면 Actions 「Android APK」가 APK를 만들어 releases/와 app-latest 릴리스(stpf-latest.apk)에 올립니다.', '웹 주소는 저장소 Settings › Pages(main / root)를 켜야 열립니다.']],
    ['공개 저장소 원칙', ['실제 고객사 손익 · 계약금액 · 급여를 저장소에 넣지 않습니다. 예시 자료는 「예시 ○○」 가상 사업장뿐이며 공유 서버에 올라가지 않습니다.', 'secret / service_role 키는 절대 넣지 않습니다(auth-config.json은 공개 가능한 publishable 키만).']]
  ] }
};
function isOwnerUser() { const p = window.STPF_AUTH && STPF_AUTH.profile; return !!(p && p.role === 'owner'); }
function manualBlocks(kind) {
  const M = MANUAL[kind]; const B = [{ k: 'title', t: `${APP.ko}\n${M.t}`, sub: `${APP.name} ${APP.version} · ${M.sub}` }];
  M.secs.forEach(([t, items], i) => { B.push({ k: 'h', t: `${i + 1}. ${t}` }, { k: 'bullets', items }); });
  B.push({ k: 'p', t: `문의 · 제작: ${APP.maker}`, color: C.gray });
  return B;
}
function manualSlides(kind) {
  const M = MANUAL[kind], S = [[Rc(0, 0, SLW, SLH, '0C2350'), Im(SLW * .5, .4, SLW * .47, SLH - .8, ASSET.hero, { contain: true }), Rc(.7, 1.3, .14, 1.5, C.green), T(1.0, 1.15, 6.4, .5, APP.org, { size: 15, color: 'B9C3EC' }), T(1.0, 1.65, 6.0, 1.5, `${APP.ko}\n${M.t}`, { size: 26, bold: true, color: 'FFFFFF' }), Im(1.0, 5.4, 1.15, 1.15, ASSET.icon), T(2.3, 5.55, 5, .5, `${APP.name} ${APP.version}`, { size: 13, bold: true, color: 'FFFFFF' })]];
  M.secs.forEach(([t, items], i) => S.push(slideBase(`${i + 1}. ${t}`, i + 2, M.t).concat([T(.6, 1.2, 12.2, 5.4, items.map(x => '• ' + x).join('\n\n'), { size: 14, color: C.ink })])));
  return S;
}
function openManual(kind) {
  if (kind === 'admin' && !isOwnerUser()) { toast('제작자 관리매뉴얼은 제작자만 볼 수 있습니다'); kind = 'user'; }
  const M = MANUAL[kind];
  openModal(`<h2>📘 ${esc(M.t)}</h2><div class="sub">${esc(APP.ko)} ${esc(APP.version)} · ${esc(M.sub)}</div>
    <div style="max-height:56vh;overflow:auto">${M.secs.map(([t, items], i) => `<h3 style="font-size:14px;margin:12px 0 6px">${i + 1}. ${esc(t)}</h3><ul class="hl">${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div>
    <div class="mrow">${isOwnerUser() && kind === 'user' ? '<button class="btn" id="mnAdm">🔒 제작자 관리매뉴얼</button>' : ''}<button class="btn" data-mo="docx">Word</button><button class="btn" data-mo="pdf">PDF</button><button class="btn" data-mo="pptx">PPT</button><button class="btn pri" id="mClose">닫기</button></div>`, md => {
    md.querySelector('#mClose').onclick = closeModal;
    const adm = md.querySelector('#mnAdm'); if (adm) adm.onclick = () => openManual('admin');
    md.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => { const f = b.dataset.mo, name = `${APP.name.replace(/\s+/g, '-')}_${M.t.replace(/\s+/g, '')}_${APP.version}`; if (f === 'pptx') outSlides(manualSlides(kind), name, 'pptx'); else outBlocks(manualBlocks(kind), name, f); });
  }, true);
}
