/* =====================================================================
 * 📘 매뉴얼 — 사용자 매뉴얼(누구나) · 제작자 관리매뉴얼(제작자만)
 *  화면 사진(번호 표시) + 단계별 설명 · 프로그램 안 보기 · Word · PDF · PPT
 *  사용자 매뉴얼 사진: media/manual/*.jpg (GitHub Pages) — 사진을 못 불러오면 글만
 *  제작자 관리매뉴얼: 공개 파일에 넣지 않음 — 서버 비공개 보관함 owner-docs/stpf/admin-guide.json 에서 제작자에게만
 * Designed & Developed by Rat Rae Choi
 * ===================================================================== */
const MAN_OWNER_PATH = 'stpf/admin-guide.json';
const MANUAL = {
  user: {
    title: '사용자 매뉴얼', en: 'User Guide', file: '에스텍_손익관리시스템_사용자매뉴얼',
    sub: '사업장 단가 − 원가 = 손익을 월 누계로 쌓고, 회사 · 본부 · 지사 · 권역 · 사업장 · 기타 지정 단위로 합계와 보고서를 만드는 방법 — 화면 사진의 빨간 번호를 따라 하세요',
    sections: [
      { h: '처음 읽어 주세요 — 이 프로그램이 하는 일', key: ['손익의 기본은 사업장 — 확정된 단가(단가표) − 실제 원가 = 손익', '손익은 월 단위로 쌓아 1월부터 누계로 관리', '사업장 손익을 더해 권역 · 지사 · 본부 · 회사 · 에스텍 그룹 · 기타 지정 단위 합계', '조직 단위 손익보고서(PDF · Word · PPT)를 한 번에 만듦'], imgs: [{ id: 'u_main', cap: '처음 화면(메인) — 위쪽 막대 · 내 조직 요약 · 바로가기',
        marks: ['프로그램 아이콘 — 누르면 통합관리 시스템 메인화면으로 갑니다.', '사용자 매뉴얼 — 지금 보는 이 매뉴얼(보기 · Word · PDF · PPT 내려받기).', '다운로드 QR — 웹 주소 · 안드로이드 앱 · 윈도우 PC 프로그램 내려받기.', '친구추천 — 주소 · QR · 추천 메시지를 동료에게 보냅니다.', '화면 크기 — 글자가 작으면 ＋, 크면 －(100%를 누르면 원래대로).', '화면 밝기 — 주간 · 야간 · 시스템(컴퓨터 설정 따름).', '로그인 — 통합관리 시스템과 같은 아이디로 로그인합니다.', '요약 카드 — 내 관리 조직의 이 달 단가 합계 · 원가 합계 · 손익 · 1월부터 누계 손익.', '바로가기 — 「조직 손익 · 보고서」 · 「사업장 단가표 · 원가」 · 「관리 조직 설정」.'] }], blocks: [
        { p: 'S-Tec Profit Management System(에스텍 손익관리·손익개선 시스템)은 사업장마다 1년 단위로 확정된 단가표(계약 단가)와 실제로 쓰인 원가를 비교해 손익을 계산하고, 그 손익을 월 누계로 쌓아 권역 · 지사 · 본부 · 회사 단위로 합쳐 보여 주는 프로그램입니다.' },
        { table: { head: ['용어', '뜻 (이 프로그램에서)'], rows: [
          ['단가', '사업장 단가표의 월 계약 단가(부가세 제외) + 그 달 추가 청구 · 매출 정산. 단가표는 해마다 하나(2026년 단가표 · 2027년 단가표)'],
          ['원가', '단가표 항목별로 실제 그 달에 든 비용 = 직접비(인건비 · 연차 · 퇴직) + 간접비(4대보험 · 법정부담 · 피복 · 경비). 근무자 명부(나이 · 입사일) · 회사 요율 · 이 달 수기 입력이 자동 반영'],
          ['손익', '단가 − 원가. 단가표에 들어 있는 일반관리비 · 이윤에 원가 절감(또는 초과)이 더해진 금액'],
          ['누계 손익', '1월부터 그 달까지 손익을 더한 값'],
          ['단가표 대비', '단가표에 적힌 원가보다 실제 원가가 덜 들었으면 +, 더 들었으면 −'],
          ['조직 단위', '회사 · 본부 · 지사(통합관리 시스템 「회사 · 조직」 표) + 권역 · 기타 지정(직접 만듦) + 사업장'],
          ['내 관리 조직', '이 기기에서 처음 보여 줄 조직 — 「🗂 조직 설정」에서 정함']] } },
        { tip: '모든 금액은 원 단위 · 부가세 제외입니다. 표에서 「만」은 만원 단위입니다(예: 3,077만 = 30,770,000원).' },
        { p: '화면 왼쪽 아래 「메인」 단추를 누르면 언제든 통합관리 시스템 메인화면으로 돌아갑니다.' }] },
      { h: '프로그램 여는 방법 · 설치', key: ['통합관리 시스템 메인 → 「손익관리 시스템」 카드', '웹 주소 · 윈도우 PC 프로그램 · 안드로이드 앱', '어느 기기에서 열어도 같은 아이디로 같은 자료', '「다운로드 QR」에서 설치 파일 주소를 받음'], imgs: [{ id: 'u_qr', cap: '다운로드 QR 창 — 위쪽 막대의 QR 단추',
        marks: ['웹 버전 — 사이트 주소. 휴대폰 카메라로 QR을 찍으면 바로 열립니다.', '안드로이드 앱(APK) — 휴대폰에 설치하는 파일.', '윈도우 PC 프로그램 — 바탕화면 아이콘으로 쓰는 설치 파일(.exe).', 'QR 코드 — 고른 종류의 주소가 QR로 바뀝니다.', '주소 복사 — 주소를 복사해 카카오톡 · 문자로 보냅니다.'] }], blocks: [
        { table: { head: ['기기', '여는 방법'], rows: [
          ['통합관리 시스템', '메인화면 「손익관리 시스템」 카드를 누릅니다(다시 로그인하지 않음). 카드가 안 보이면 제작자에게 「프로그램별 권한」을 요청하세요.'],
          ['PC (브라우저)', '크롬 · 엣지에서 웹 주소를 엽니다 → Ctrl+D로 즐겨찾기. 주소창 오른쪽 「앱 설치」를 누르면 바탕화면 아이콘이 생깁니다.'],
          ['PC (윈도우 프로그램)', '「다운로드 QR › 윈도우 PC 프로그램」 주소로 S-Tec-Profit-PC-Setup.exe를 받아 실행 → 「Windows의 PC 보호」 창이 나오면 「추가 정보 → 실행」 → 설치 후 바탕화면 「에스텍 손익관리」 아이콘.'],
          ['안드로이드 휴대폰', '「다운로드 QR › 안드로이드 앱(APK)」 QR을 휴대폰 카메라로 찍어 내려받기 → 「출처를 알 수 없는 앱 설치」 허용 → 설치. Play 프로텍트 경고가 뜨면 「무시하고 설치」.'],
          ['아이폰', '사파리로 웹 주소를 열고 공유 단추 → 「홈 화면에 추가」.']] } },
        { p: '웹 주소: https://sadness500-boop.github.io/S-Tec-Profit-Management-System/' },
        { tip: 'PC 프로그램 · 앱은 열 때마다 인터넷에서 최신 화면을 불러옵니다. 화면이 바뀌어도 다시 설치할 필요가 거의 없습니다.' }] },
      { h: '처음 한 번 — 로그인 · 손익 담당 지정', key: ['통합관리 시스템과 같은 아이디(이메일) · 비밀번호', '처음 열면 「손익 담당 지정」 화면이 나옴', '성명만 넣어도 시작 가능 — 직책 · 소속은 보고서에 들어감', '로그인해야 여러 기기 · 회사 공유 서버에 저장'], imgs: [{ id: 'u_gate', cap: '손익 담당 지정 화면 — 처음 한 번만 나옵니다',
        marks: ['성명(필수) — 손익을 입력 · 관리할 사람 이름. 보고서 작성자 · 결재란에 들어갑니다.', '직책 — 예: 지사장, 운영팀장, 손익 담당.', '담당 회사 · 조직 — 고르면 사업장 목록이 이 조직부터 보입니다(나중에 화면마다 바꿀 수 있음).', '소속 — 보고서에 적히는 소속 이름(예: 에스텍베스트 동부지사).', '「손익 담당 지정하고 시작」을 누르면 프로그램이 열립니다.'] }], blocks: [
        { ol: ['오른쪽 위 「로그인」을 누르고 통합관리 시스템과 같은 아이디 · 비밀번호로 로그인합니다(통합관리 시스템에서 들어왔다면 이미 로그인되어 있습니다).', '「손익 담당 지정」 화면에서 ①~④를 넣고 ⑤를 누릅니다.', '담당자를 바꾸려면: 오른쪽 위 내 이름 → 「내 정보」 → 「📝 이 프로그램의 담당자 표기 열기」.'] },
        { tip: '로그인하지 않아도 이 기기에서는 쓸 수 있습니다. 다만 자료가 이 기기에만 남으므로, 실제 손익은 꼭 로그인한 뒤 입력하세요.' },
        { warn: '실제 고객사 손익 · 계약금액 · 급여는 민감한 회사 정보입니다. 공용 PC에서는 쓰고 난 뒤 로그아웃하세요(내 이름 → 「계정 · 로그아웃」).' }] },
      { h: '메뉴 4개 한눈에 보기', key: ['① 📊 조직 손익 · 보고서 — 조직 단위 단가 · 원가 · 손익 합계와 보고서', '② 🏢 사업장 손익 — 단가표 · 근무자 명부 · 이 달 변동 입력', '③ 🗂 조직 설정 — 내 관리 조직 · 권역 · 기타 지정 · 회사별 요율', '④ ⚙ 설정 — 사업장 정보 · 공유 서버 · 백업 · 예시 자료'], imgs: [{ id: 'u_tabs', cap: '메뉴 띠 — 번호 순서가 아래 표와 같습니다' }], blocks: [
        { table: { head: ['번호 · 메뉴', '하는 일', '누가 · 언제'], rows: [
          ['① 📊 조직 손익 · 보고서', '관리 조직을 고르고 합계 단위(회사 · 본부 · 지사 · 권역 · 사업장 · 기타 지정)를 누르면 이 달 · 누계 단가 · 원가 · 손익 합계. 손익보고서 PDF · Word · PPT 한 번에', '지사장 · 본부장 · 대표 — 수시 · 월 마감 후'],
          ['② 🏢 사업장 손익', '사업장 단가표 불러오기(1년 단위) · 근무자 명부 · 이 달 수기 입력 → 항목별 단가 vs 실제 원가 · 월 누계. 단가표가 없는 사업장은 「월 손익 직접 입력」', '손익 담당 — 단가표는 1년에 한 번, 변동은 매월'],
          ['③ 🗂 조직 설정', '내 관리 조직 · 권역(지사 아래 지역 묶음) · 기타 지정(자유 묶음) · 회사별 4대보험 요율', '지사장 · 제작자 — 처음 한 번 · 바뀔 때'],
          ['④ ⚙ 설정', '사업장 정보(업종 · 소속 조직 · 인원) · 요율 마스터 · 공유 서버 · 백업 · 예시 자료', '처음 한 번 · 필요할 때']] } },
        { tip: 'v1.3.0부터 메뉴를 4개로 줄였습니다. 예전 「통합 손익 · 인건비 · 계약 · 비용 · 적자 · 손익개선 · 개선 방안 · 영업 수익화 · 계약 시뮬레이션 · 손익예측」 메뉴는 없어졌고, 그동안 넣은 자료는 공유 서버에 그대로 남아 있습니다.' }] },
      { h: '먼저 연습하기 — 예시 자료', key: ['가상 사업장 4곳 · 12개월 예시 자료', '모든 화면 · 보고서를 미리 눌러 볼 수 있음', '공유 서버에 올라가지 않음 · 언제든 지움', '실제 입력 전에 반드시 지우기'], imgs: [{ id: 'u_set2', cap: '⚙ 설정 › 연동 · 공유 서버 / 백업 · 예시 자료',
        marks: ['이 기기 자료 올리기 — 로그인 전에 이 기기에 넣은 자료를 회사 공유 서버로 올립니다.', '서버 자료 받기(올해) — 다른 기기 · 동료가 올린 올해 자료를 이 기기로 받습니다.', '백업 파일 받기 — 이 기기 자료 전체를 파일(.json)로 저장합니다.', '백업 파일 복원 — 저장해 둔 백업 파일을 불러옵니다.', '예시 자료 넣기 — 「예시 가람공장 · 나래빌딩 · 다온병원 · 라온물류」 12개월 자료를 넣습니다.', '예시 자료 지우기 — 예시 자료만 지웁니다(실제 입력한 자료는 그대로).'] }], blocks: [
        { ol: ['「⚙ 설정」을 누르고 아래로 내려 「💾 백업 · 예시 자료」에서 ⑤ 「예시 자료 넣기」를 누릅니다.', '「📊 조직 손익 · 보고서」 → 합계 단위(지사 · 권역 · 사업장 · 기타 지정) → 「🏢 사업장 손익」 순서로 눌러 보며 이 매뉴얼의 사진과 같은지 확인합니다. 이 매뉴얼의 사진도 모두 예시 자료로 찍었습니다.', '연습이 끝나면 ⑥ 「예시 자료 지우기」를 누른 뒤 실제 사업장을 입력합니다.'] },
        { tip: '처음 쓰는 분은 예시 자료를 넣고 「예시 가람공장」(단가표 · 명부가 들어 있음)을 골라 「단가표 · 원가」 장을 따라 해 보세요. 예시에는 「예시 울산 권역」 · 「예시 2027 재계약 대상」 조직도 들어 있습니다.' }] },
      { h: '한 달 업무 순서', key: ['1년에 한 번: 사업장 단가표 등록(재계약 · 인상 때 다음 해 단가표)', '입퇴사 때: 근무자 명부(입사일 · 퇴사일)', '매월 1~3일: 전월 변동(추가근무 · 대근 · 연차 소진 · 기타 비용 · 개선) 입력', '매월 5일: 조직 손익 확인 → 보고서'], blocks: [
        { table: { head: ['시기', '할 일', '메뉴'], rows: [
          ['처음 한 번', '내 관리 조직 지정 · 권역 · 기타 지정 만들기 · 회사별 요율 확인', '🗂 조직 설정'],
          ['1년에 한 번(1월 · 재계약 때)', '사업장마다 그 해 단가표 불러오기(엑셀 · PDF · 붙여넣기) → 직접비 · 간접비 · 관리손익 확인 · 저장', '🏢 사업장 손익'],
          ['입사 · 퇴사가 있을 때', '근무자 명부에 입사일 · 생년월일 · 퇴사일(1년 이상 퇴사자는 미사용 연차) 넣기', '🏢 사업장 손익 › 근무자 명부'],
          ['매월 1~3일', '전월 추가근무 · 대근 · 기타 비용(고객 청구 포함) · 연차 소진 · 기타 손익개선 · 실투입 인원 넣고 「💾 저장 · 손익 반영」', '🏢 사업장 손익 › 이 달 수기 입력'],
          ['매월 5일', '내 조직 · 하위 조직 · 사업장 손익과 1월부터 누계 확인 → 보고서 출력', '📊 조직 손익 · 보고서'],
          ['매년 12월', '다음 해 4대보험 요율 · 회사 규모 확인', '🗂 조직 설정 › 회사별 요율']] } },
        { tip: '단가표가 없는 사업장은 「🏢 사업장 손익 › ✍ 월 손익 직접 입력」으로 매출 · 원가를 직접 넣어도 조직 합계에 들어갑니다.' }] },
      { h: '조직 손익 ① — 관리 조직 · 합계 단위 고르기', key: ['위쪽에서 관리 조직(그룹 · 회사 · 본부 · 지사 · 권역 · 기타 지정 · 사업장)을 고름', '「합계 단위」 단추 한 번에 회사 · 본부 · 지사 · 권역 · 사업장 · 기타 지정별 합계', '이 달과 1월부터 누계의 단가 · 원가 · 손익 · 손익률', '행을 누르면 그 조직으로 내려감(사업장은 단가표 · 원가 화면)'], imgs: [{ id: 'u_org', cap: '📊 조직 손익 — 관리 조직 · 합계 단위 · 요약 · 보고서 · 단위별 합계',
        marks: ['조직 경로 — 누르면 위 조직으로 올라갑니다.', '관리 조직 고르기 — 회사 · 본부 · 지사 · 권역 · 기타 지정 · 사업장.', '기준 월 — ◀ ▶ 로 바꿉니다. 누계는 그 해 1월부터 이 달까지.', '합계 단위 — 한 번 누르면 아래 표가 그 단위별 합계로 바뀝니다.', '요약 — 이 달 단가 · 원가 · 손익과 1월부터 누계 손익.', '보고서 — 지금 보는 조직 · 단위 · 기준 월로 PDF · Word · PPT 손익보고서를 바로 만듭니다(표 자료 엑셀은 아래 표 제목 오른쪽).', '단위별 표 — 이 달 · 누계 단가 · 원가 · 손익 · 손익률. 행을 누르면 그 조직으로.'] }], blocks: [
        { ol: ['「📊 조직 손익 · 보고서」를 누르면 내 관리 조직이 열립니다.', '② 에서 다른 조직을 고르거나 ① 경로를 눌러 위로 올라갑니다.', '④ 합계 단위를 누르면 그 단위별로 바로 합계가 나옵니다(예: 동부지사 → 「권역」 → 울산 권역 · 부산 권역 · 권역 미지정).', '⑥ 으로 보고서를 만듭니다.'] },
        { tip: '손익 자료가 없는 조직은 표에서 숨기고 개수만 알려 줍니다. 「사업장 n / m」은 손익 자료가 있는 사업장 / 소속 사업장입니다.' }] },
      { h: '조직 손익 ② — 월별 누계 · 보고서', key: ['1~12월 단가 · 원가 · 손익 · 손익률과 누계 손익 막대', '행을 누르면 그 달 기준으로 다시 계산', '보고서: 요약 · 월별 누계(그래프) · 단위별 합계 · 사업장별(누계 손익 낮은 순)', '엑셀: 월별 누계 · 단위별 · 사업장 상세 · 사업장 × 월 손익 시트'], imgs: [{ id: 'u_org2', cap: '월별 단가 · 원가 · 손익 누계' }], blocks: [
        { table: { head: ['보고서', '내용'], rows: [['📕 PDF · 📘 Word', '결재란 · 요약 · 월별 그래프와 누계 표 · 단위별 합계 · 사업장별 표'], ['📙 PPT', '표지 · 요약 카드와 월별 누계 · 단위별 합계 · 사업장별(14곳씩 나눔)'], ['표 자료 엑셀', '월별 누계 · 단위별 합계 · 사업장 상세 · 사업장 × 월 손익(손익보고서가 아닌 원자료)']] } },
        { warn: '보고서는 회사 내부 자료입니다(원가 · 손익 포함). 고객사에 주지 마세요.' }] },
      { h: '단가표 · 원가 ① — 단가표 불러오기 (직접비 · 간접비 · 관리손익)', key: ['사업장마다 계약 단가표(원가계산서 · 견적서)를 한 번 불러오면 매월 손익의 기준이 됨', '엑셀(xlsx · xls · csv) · PDF(글자 있는 PDF) · 표 붙여넣기 · 직접 입력', '항목 이름으로 종류를 자동 분류 — 기본급 · 수당 · 연차 · 퇴직 → 직접비 / 4대보험 · 법정부담 · 피복 · 경비 → 간접비 / 일반관리비 · 이윤 → 관리손익', '직종 열 × 인원 줄이면 「1인 단가 × 인원」으로 사업장 월 금액을 만듦', '단가표는 1년 단위(2026년 단가표 · 2027년 단가표) — 그 해 1~12월 손익의 기준, 재계약 · 인상 때는 「➕ 다음 해 단가표」'], imgs: [{ id: 'u_uc', cap: '📋 단가표·원가 — 위쪽: 이 달 요약 · 단가표',
        marks: ['보기 바꾸기 — 단가표 · 원가 / 월 손익 직접 입력(단가표 없는 사업장) / 소속 조직 합계 보기.', '이 달 요약 — 계약 단가(매출) · 계약 관리손익 · 실제 관리손익 · 손익개선(요율 · 나이 · 그 밖).', '단가표 불러오기 — 엑셀 · PDF · CSV 파일을 고릅니다.', '표 붙여넣기 — 엑셀에서 범위를 복사해 붙여 넣습니다.', '단가표 고치기 · 직접 입력 — 항목 · 종류 · 금액을 손으로 넣고 고칩니다.', '다음 해 단가표 — 재계약 · 인상 때 지금 단가표를 복사해 다음 해 단가표로 고쳐 저장합니다.', '양식 — 단가표 · 근무자 명부 엑셀 양식을 내려받습니다.', '단가표 요약 — 적용 연도(1~12월) · 회사 · 인원 · 직접비 · 간접비 · 관리손익 · 월 단가 합계.'] },
        { id: 'u_uc_ed', cap: '단가표 확인 창 — 불러온 뒤 저장 전에 확인',
        marks: ['적용 연도 — 그 해 1월부터 12월까지 이 단가표로 계산합니다(해마다 하나).', '회사 — 실제 4대보험 요율을 쓸 회사(사업장 소속으로 자동 선택).', '인원 — 직종 열마다 인원. 인원 줄을 못 찾았으면 여기에 넣으면 금액이 다시 계산됩니다.', '항목 종류 — 자동 분류가 틀리면 여기서 바꿉니다(직접비 · 간접비 · 관리손익이 따라 바뀜).', '월 금액 — 고치면 그 값으로 고정(노란 칸).', '합계 — 직접비 · 간접비 · 관리손익과 월 단가 총액 차이를 확인합니다.', '저장 · 손익 반영 — 그 해 1월부터 이번 달까지 사업장 손익에 자동으로 넣습니다.'] }], blocks: [
        { ol: ['「📋 단가표·원가」 탭에서 사업장을 고릅니다.', '「📂 단가표 불러오기」로 견적서 · 원가계산서 파일을 고릅니다(시트가 여러 개면 항목이 가장 많은 시트를 먼저 보여 줌).', '확인 창에서 적용 연도 · 회사 · 인원 · 항목 종류를 확인하고 「💾 저장 · 손익 반영」.', '파일 모양이 달라 못 읽으면 엑셀에서 범위를 복사해 「📋 표 붙여넣기」, 그래도 안 되면 「✏ 직접 입력」.'] },
        { table: { head: ['구분', '들어가는 항목(자동 분류)', '사업장 손익(월 입력표) 칸'], rows: [['직접비', '기본급 · 주휴 / 연장 · 야간 · 휴일 / 직책 · 직무 수당 / 상여 / 연차수당 / 식대 · 교통비 / 퇴직충당금', '직접인건비 · 퇴직급여 충당'], ['간접비', '국민연금 · 건강 · 장기요양 · 고용 · 산재 / 임금채권 · 석면 · 장애인 부담금 / 복리후생 · 피복 · 검진 · 교육 / 경비 · 소모품 · 장비', '법정부담 · 현장 운영비'], ['관리손익', '일반관리비 · 이윤', '(매출 − 원가로 계산)']] } },
        { tip: '단가표에 요율(%)이 적혀 있으면 그것을 「계약 요율」로 씁니다. 없으면 견적 프로그램과 같은 에스텍시스템 요율(고용 1,000인 이상 · 산재 0.8% + 출퇴근)을 계약 요율로 봅니다.' },
        { warn: '스캔(사진) PDF는 글자 정보가 없어 읽지 못합니다. 원본 엑셀이나 붙여넣기를 쓰세요.' }] },
      { h: '단가표 · 원가 ② — 근무자 명부 · 이 달 수기 입력 · 비교표', key: ['명부(생년월일 · 입사일 · 퇴사일)만 넣으면 나이별 4대보험 · 연차를 자동 계산', '만 60세 이상 국민연금 제외 · 65세 이후 입사자 실업급여 제외(계속 가입은 체크)', '연차(개정): 입사 후 1년 동안 매월 1일씩 최대 11일 · 1년 이상 15일 + 2년마다 1일(최대 25일)', '1년 미만 퇴사 → 퇴직충당 환입 자동 · 1년 이상 퇴사 → 미사용 연차 수당 정산을 원가에 반영', '추가근무 · 대근 · 기타 비용 · 연차 소진 · 기타 개선은 이 달 수기 입력 → 저장하면 사업장 손익에 자동 반영'], imgs: [{ id: 'u_uc2', cap: '항목별 계약 단가 vs 실제 적용원가 — 차이 + 가 손익개선',
        marks: ['직접비 — 단가표 항목별 계약 단가와 실제 적용원가.', '연차수당 — 근무자 근속으로 계산한 1인 월 발생 일수(계약 1.25일과 비교).', '이 달 변동(↳) — 퇴직충당 환입 · 퇴사자 연차 정산 · 연차 소진 · 기타 개선 · 추가근무.', '4대보험 — 계약 요율 → 회사 실제 요율 · 나이 제외 적용률.', '관리손익 — 계약 대비 실제와 손익개선(요율 · 나이 효과 따로 표시).'] },
        { id: 'u_uc3', cap: '이 달 수기 입력과 근무자 명부',
        marks: ['실투입 인원 · 매출 정산 · 연차 소진 · 환입(비우면 자동).', '추가비용 — 추가근무 · 대근 · 기타 비용과 고객 청구액.', '기타 손익개선 — 지원금 · 절감 등.', '저장 · 손익 반영 — 「🏢 사업장 손익」 이 달 칸에 자동으로 들어갑니다.', '명부 불러오기 — 엑셀 머리줄 「성명 · 생년월일 · 입사일」(주민번호도 생년월일만 꺼내 씀).', '고용(실업급여) — 65세 이후 입사자 「계속 가입」 체크.', '이 달 연차 발생 — 개정 연차 · 이 달 퇴사 표시.'] }], blocks: [
        { table: { head: ['자동 계산', '방법'], rows: [['국민연금', '단가표 금액 ÷ 계약 요율 = 산정기준 → 회사 요율 × (만 60세 미만 근무자 비율)'], ['고용보험', '실업급여분 × (65세 전 입사 · 계속 가입 비율) + 고용안정 · 직능개발(회사 규모별)'], ['건강 · 장기요양 · 산재 · 임금채권 · 석면', '산정기준 × 회사 요율(계약 요율과의 차이가 손익개선)'], ['연차수당', '근무자별 이 달 발생 일수 평균 ÷ 계약 일수(15일 ÷ 12) × 계약 연차수당 — 입사 1년 미만은 연 11일(월 11/12일), 1년 이상은 15일 + 2년마다 1일을 12로 나눠 매월'], ['1년 미만 퇴사', '퇴직충당 환입 = 1인 월 충당 × 근속개월(퇴직금이 생기지 않음)'], ['1년 이상 퇴사', '미사용 연차 수당 정산액(미사용 일수 × 1일 통상임금) − 올해(마지막 입사기념일 이후) 쌓은 연차 충당 → 그 달 원가']] } },
        { ol: ['명부를 불러오거나 「➕ 근무자 추가」로 넣습니다. 퇴사하면 퇴사일만 넣으면 그 달에 환입이 잡힙니다.', '그 달 추가근무 · 대근 · 기타 비용 · 연차 소진 · 기타 개선을 넣고 「💾 저장 · 손익 반영」.', '그 밖의 항목(기본급 · 수당 · 피복 …)은 계약과 같게 봅니다. 실제가 다르면 「항목별 실제 원가 직접 고치기」에 넣습니다.', '「🏢 사업장 손익」에서 직접 입력한 달은 덮어쓰지 않습니다. 바꾸려면 「직접 입력한 달 덮어쓰기」.'] },
        { tip: '「🏢 사업장 손익」 입력 화면의 「📋 단가표 · 실제원가로 채우기」를 눌러도 같은 숫자가 칸에 채워집니다.' }] },
      { h: '단가표 · 원가 ③ — 사업장 1년 누계 손익', key: ['사업장마다 「단가표 대비 월별 원가 · 1년 누계 손익」 표', '1월부터 매월 단가표 원가 · 실제 운영 원가 · 원가 차이 · 누계 관리손익', '해마다 새 단가표를 넣으면 그 해 1월부터 새로 셈', '「📊 소속 조직 합계 보기」로 이 사업장이 속한 권역 · 지사 합계로 이동'], imgs: [{ id: 'u_uc_trend', cap: '🗓 단가표 대비 월별 원가 · 1년 누계 손익 — 1월부터 매월 쌓임' }], blocks: [
        { p: '사업장 위쪽 단추 「📊 소속 조직 합계 보기」를 누르면 그 사업장이 속한 권역(없으면 지사)의 사업장별 합계로 바로 갑니다.' }] },
      { h: '월 손익 직접 입력 ① (단가표 없는 사업장) — 사업장 · 월 고르고 채우기', key: ['위쪽에서 조직 → 사업장 → 월 순서로 고름', '● 표시 사업장 = 손익을 관리 중인 곳', '「계약(견적) 기준 채우기」 · 「지난달 복사」로 빠르게 시작', '오른쪽 「이달 손익」이 입력하는 즉시 계산됨'], imgs: [{ id: 'u_site', cap: '🏢 사업장 손익 — 위쪽: 사업장 · 월 고르기, 왼쪽: 입력, 오른쪽: 결과',
        marks: ['회사 · 조직 — 에스텍 그룹 조직을 고르면 아래 사업장 목록이 좁혀집니다.', '사업장 찾기 — 이름 · 주소 일부를 넣으면 목록이 바로 줄어듭니다.', '사업장 — 손익을 넣을 사업장을 고릅니다(● = 이미 손익을 관리하는 사업장).', '월 고르기 — ◀ 전월 · 달력 · 다음 달 ▶. 처음에는 지난달(마감할 달)이 선택됩니다.', '📑 계약(견적) 기준 채우기 — 계약에 넣어 둔 월 도급비 · 견적 인건비 · 법정부담 · 운영비 · 인원을 칸에 채웁니다. 채운 뒤 실제 금액으로 고칩니다.', '⎘ 지난달 복사 — 지난달 금액을 그대로 가져옵니다. 바뀐 것만 고치면 됩니다.', '🧮 인원·시간으로 인건비 계산 — 급여대장이 없을 때 인원 · 근무형태 · 시급으로 인건비와 법정부담을 계산해 채웁니다(다음 장).', '입력칸 — 매출 · 직접인건비 · 법정부담·충당 · 현장 운영비 · 리스크·손실 순서. 칸 아래 회색 글씨가 넣을 내용입니다.', '이달 손익 — 매출 − 원가 = 공헌이익 − 간접비 = 영업이익과 이익률, 분류(적자 · 집중관리 · 개선관리 · 정상), 경보, 원인(큰 순서)이 바로 나옵니다.'] }], blocks: [
        { ol: ['메뉴에서 「🏢 사업장 손익」을 누릅니다.', '①에서 조직(예: 에스텍베스트 동부지사)을 고르고, ③에서 사업장을 고릅니다. 이름이 기억나지 않으면 ②에 일부를 넣습니다.', '④에서 입력할 달을 고릅니다.', '처음 입력하는 사업장은 ⑤, 지난달 자료가 있으면 ⑥을 눌러 칸을 채웁니다.', '⑧의 칸을 실제 금액으로 고칩니다. 숫자만 넣으면 쉼표는 자동으로 붙습니다.', '입력하는 동안 ⑨에서 손익과 원인이 바로 바뀌는 것을 확인합니다.'] },
        { tip: '사업장 목록에 없는 사업장은 「⚙ 설정 › ➕ 목록에 없는 사업장 추가」로 넣습니다. 사업장 목록은 통합관리 시스템 · 사업장 지도와 같은 목록입니다.' },
        { warn: '👁 「보기만」 권한인 사업장은 칸이 회색으로 잠겨 저장되지 않습니다. 입력이 필요하면 제작자 · 관리자에게 권한을 요청하세요.' }] },
      { h: '월 손익 직접 입력 ② — 칸마다 넣을 금액', key: ['매출 6칸 · 직접인건비 6칸 · 법정부담 4칸', '현장 운영비 7칸 · 리스크·손실 4칸', '인력 · 미수 지표 8칸(금액 아님)', '모르는 칸은 비워 둠 — 0과 같음'], blocks: [
        { table: { head: ['구분 · 칸', '넣을 금액'], rows: PL_GROUPS.flatMap(g => g.items.map(([k, n, d], i) => [`${i ? '' : g.ic + ' ' + g.n + ' — '}${n}`, d])) } },
        { table: { head: ['인력 · 미수 지표', '단위 · 쓰이는 곳'], rows: [
          ['실투입 인원(평균)', '명 — 충원율(실투입 ÷ 계약인원) · 1인당 공헌이익'], ['결원 일수', '일 — 충원율 경보 · 매출 차감 원인'], ['대근 시간', '시간 — 대체근무 비용률'], ['연장근로 시간(합계)', '시간 — 법정수당 비율 · 근무조 개선'],
          ['입사 · 퇴사 · 입사 3개월 내 퇴사', '명 — 조기퇴사율(채용 · 교육 비용 누수)'], ['월말 미수금 잔액', '원 — 평균 회수기간(DSO) · 현금흐름'],
          ['계획 외 연장·휴일(사전승인 없음)', '시간 — 연장 · 휴일근로 사전승인제(4-1) 초과근로 리포트, 월 10시간 넘으면 경보'], ['입사 1년 미만 퇴사', '명 — 1년 미만 이직률(연 환산, 목표 18%) · 퇴직충당 환입 대상'],
          ['30일 · 60일 이상 연체 미수금', '원 — 30일 연체 알림 · 60일 경과 시 지사장 회수(5-9)']] } },
        { tip: '법정부담의 「1년 미만 퇴사자 퇴직충당 환입(−)」과 「고용지원금 · 세액공제 귀속(−)」은 양수로 넣으면 부담에서 뺍니다. 퇴직금은 1년 이상 근속해야 생기므로, 1년 미만 퇴사자에게 쌓아 둔 충당금은 사업장 손익으로 돌려받습니다(4-9).' },
        { tip: '페널티 · 차감은 양수(예: 300,000)로 넣습니다. 프로그램이 매출에서 뺍니다. 인원변동 정산은 증원이면 +, 감원 · 결원 차감이면 −를 붙입니다.' },
        { tip: '퇴직급여 충당은 월 급여의 1/12(약 8.33%)입니다. 급여대장에 없으면 「🧮 인원·시간으로 인건비 계산」이 요율 마스터 기준으로 계산해 줍니다.' }] },
      { h: '월 손익 직접 입력 ③ — 인력 지표 · 저장 · 마감', key: ['「💾 저장」 = 작성 중(언제든 고침)', '「🔒 저장 후 마감」 = 그 달 확정', '마감한 달은 제작자 · 관리자만 재오픈', '오른쪽 「최근 12개월」 행을 누르면 그 달로 이동'], imgs: [{ id: 'u_site2', cap: '입력 화면 아래쪽 — 인력 지표 · 메모 · 저장 단추',
        marks: ['인력 · 미수 지표 — 실투입 인원 · 결원 · 대근 · 연장 · 입사 · 퇴사 · 조기퇴사 · 미수금.', '메모 — 특이사항 · 원인 · 조치를 적습니다(보고서 · 원인 분석에 함께 남음).', '🔒 저장 후 마감 — 그 달 숫자를 확정합니다. 확인 창에서 「확인」.', '💾 저장 — 작성 중으로 저장합니다. 마감 전까지 몇 번이고 고칠 수 있습니다.'] }], blocks: [
        { ol: ['인력 지표(①)를 넣고 메모(②)에 특이사항을 적습니다.', '중간에 멈출 때는 ④ 「💾 저장」. 위쪽 상태가 「작성 중」으로 바뀝니다.', '숫자가 확정되면 ③ 「🔒 저장 후 마감」. 상태가 「🔒 마감」으로 바뀌고 칸이 잠깁니다.', '잘못 넣은 달 전체를 지우려면 「이 달 지우기」(마감 전만).'] },
        { table: { head: ['상태 표시', '뜻'], rows: [['새로 입력', '아직 저장한 적 없음'], ['작성 중', '저장했지만 마감 전 — 고칠 수 있음'], ['🔒 마감', '확정 — 고치려면 제작자 · 관리자가 「🔓 재오픈(관리자)」 후 사유를 남김(변경 이력에 기록)']] } },
        { warn: '마감은 지사 숫자를 대표이사 · 본사 보고에 쓰겠다는 뜻입니다. 급여 · 청구가 확정되기 전에는 마감하지 마세요.' }] },
      { h: '인건비 자동 계산 (인원 · 시간으로)', key: ['급여대장 전 · 신규 사업장 추정에 사용', '근무형태를 고르면 유급 · 연장 · 야간 · 휴일시간이 채워짐', '감시적 근로자 승인 여부 반영(근로기준법 제63조)', '「채우기」를 누르면 인건비 · 법정부담 칸에 들어감'], imgs: [{ id: 'u_auto', cap: '🧮 인원 · 시간으로 인건비 계산 창',
        marks: ['인원(명) — 그 달 투입 인원. 계약인원이 먼저 들어갑니다.', '근무형태 — 주5일 · 격일제 24시간 · 3조2교대 · 4조3교대 · 직접 입력. 고르면 시간이 자동으로 채워집니다.', '시급(원) — 기본은 그해 최저임금. 사업장 시급이 다르면 고칩니다.', '감시적 근로자 승인 — 고용노동부 승인을 받은 경비 사업장만 체크(연장 · 휴일 가산 제외, 야간 가산은 유지).', '계산 결과 — 1인 월 급여 · 법정수당 · 법정부담과 인원 합계.', '채우기 — 사업장 손익 입력칸에 금액을 넣습니다. 그다음 「💾 저장」.'] }], blocks: [
        { ol: ['「🏢 사업장 손익」에서 사업장 · 월을 고르고 「🧮 인원·시간으로 인건비 계산」을 누릅니다.', '① 인원과 ② 근무형태를 고릅니다. 연장 · 야간 · 휴일시간, 고정수당 · 식대(비과세) · 상여(%)를 실제에 맞게 고칩니다.', '⑤ 결과를 확인하고 ⑥ 「채우기」 → 입력 화면에서 「💾 저장」.'] },
        { tip: '계산은 「⚙ 설정 › 요율 마스터」의 그해 최저임금 · 4대보험 · 산재 · 퇴직충당 요율을 씁니다. 실제 급여가 확정되면 급여대장 금액으로 바꿔 넣는 것이 정확합니다.' },
        { warn: '감시적 근로자 승인은 실제로 승인받은 사업장만 체크하세요. 승인 없이 체크하면 인건비가 적게 계산되어 손익이 실제보다 좋게 보입니다.' }] },
      { h: '조직 설정 — 내 관리 조직 · 권역 · 기타 지정 · 회사별 요율', key: ['내 관리 조직: 메인화면 · 조직 손익이 처음 열 조직(이 기기)', '권역: 지사(본부) 아래 사업장을 지역별로 묶음', '기타 지정: 조직과 상관없이 고른 사업장 묶음(재계약 대상 · 집중관리 등)', '회사별 4대보험 요율: 계약 기준(에스텍시스템) 대비 실제 요율'], imgs: [{ id: 'u_ous', cap: '🗂 조직 설정 — 내 관리 조직 · 권역 · 기타 지정',
        marks: ['내 관리 조직 — 고르고 「💾 저장」.', '권역 만들기 — 상위 지사를 고르고 사업장을 체크합니다.', '권역 목록 — 📊 합계 보기 · ✏ 고치기 · 🗑 지우기.', '기타 지정 만들기 — 어느 조직의 사업장이든 고릅니다.'] }, { id: 'u_grp', cap: '권역 만들기 창' }, { id: 'u_uc_rate', cap: '회사별 4대보험 요율 — 계약 기준(에스텍시스템) 대비' }], blocks: [
        { ol: ['「🗂 조직 설정」에서 ① 내 관리 조직을 고르고 저장합니다(예: 에스텍베스트 동부지사).', '② 「권역 만들기」 → 이름(예: 울산 권역) · 상위 조직(동부지사) → 사업장 체크 → 저장.', '④ 「기타 지정 만들기」로 재계약 대상 · 집중관리 같은 묶음을 만듭니다.', '「📊 조직 손익」에서 「🗺 권역」 · 「🏷 기타 지정」 단추를 누르면 합계가 나옵니다.'] },
        { p: '회사 · 본부 · 지사는 통합관리 시스템 「회사 · 조직」 표를 그대로 씁니다. 사업장의 소속 조직은 「⚙ 설정 › 사업장 정보」에서 바꿉니다. 권역 · 기타 지정은 공유 서버에 저장되어 같은 권한의 사용자와 함께 씁니다.' },
        { warn: '계열사 고용보험 규모 기본값은 「150인 이상 1,000인 미만」입니다. 각 회사의 상시근로자 수 · 우선지원대상기업 여부 · 산재 개별실적요율을 확인해 고치세요(제작자 · 관리자).' }] },
      { h: '사업장 · 설정', key: ['사업장 업종 · 소속 조직 · 총 인원 · 고객사', '목록에 없는 사업장 추가', '요율 마스터 · 경보 기준은 관리자가 관리', '공유 서버 · 백업 · 예시 자료'], imgs: [{ id: 'u_set', cap: '⚙ 사업장 · 설정 — 사업장 설정 · 사업장 추가',
        marks: ['업종(여러 개 선택) — 보안 · 미화 · 시설 · 주차 · 안내 · 조리.', '소속 회사 · 조직 — 통합관리 시스템 「회사 · 조직」 표 기준.', '총 인원 — 목록 값과 다르면 직접 넣습니다.', '손익 자료가 없어도 관리 대상 사업장으로 표시(● 표시).', '💾 설정 저장.', '목록에 없는 사업장 추가 — 사업장명 · 업종 · 소속 조직.', '추가.'] }], blocks: [
        { p: '이 화면 오른쪽의 「📜 요율 마스터」(최저임금 · 4대보험 · 산재 · 퇴직충당)와 아래 「🚦 경보 기준 · 간접비 추정」은 회사 전체 계산 기준이라 제작자 · 관리자가 관리합니다. 고쳐야 할 값이 보이면 관리자에게 알려 주세요.' },
        { p: '「🔗 연동 · 공유 서버」와 「💾 백업 · 예시 자료」 사용법은 「먼저 연습하기 — 예시 자료」 장의 사진을 보세요.' }] },
      { h: '자주 묻는 질문 · 문제 해결', key: ['자료는 이 기기 + 회사 공유 서버에 저장', '다른 기기에서 안 보이면 「서버 자료 받기」', '마감한 달은 관리자가 재오픈', '숫자가 이상하면 간접비 · 견적 원가부터 확인'], blocks: [
        { table: { head: ['질문', '답'], rows: [
          ['자료는 어디에 저장되나요?', '이 기기에 먼저 저장되고, 로그인하면 회사 공유 서버(pf_records)에도 자동으로 올라갑니다. 위쪽 상태 표시로 확인합니다.'],
          ['PC에서 넣은 자료가 휴대폰에 안 보여요', '두 기기 모두 같은 아이디로 로그인했는지 확인 → 「⚙ 설정 › ☁ 서버 자료 받기(올해)」.'],
          ['마감한 달을 고쳐야 해요', '제작자 · 관리자에게 재오픈을 요청합니다. 재오픈 사유가 변경 이력에 남습니다.'],
          ['사업장이 목록에 없어요', '「⚙ 설정 › ➕ 목록에 없는 사업장 추가」. 조직이 다르면 위쪽 「회사 · 조직」을 「에스텍 그룹 전체」로 바꿔 찾습니다.'],
          ['칸이 회색이고 저장이 안 돼요', '👁 보기만 권한이거나 마감된 달입니다. 권한은 제작자에게 요청합니다.'],
          ['예시 자료와 실제 자료가 섞였어요', '「💾 백업 · 예시 자료 › 예시 자료 지우기」는 예시만 지웁니다. 실제 자료는 그대로 남습니다.'],
          ['기기를 바꿔요', '로그인했다면 새 기기에서 로그인 → 「서버 자료 받기」. 로그인하지 않았다면 「백업 파일 받기」 → 새 기기에서 「백업 파일 복원」.'],
          ['조직 손익에 사업장이 안 나와요', '그 달 단가표(또는 월 손익 직접 입력)가 없는 사업장은 합계에서 빠집니다. 「사업장 n / m」의 n이 손익 자료가 있는 곳입니다.'],
          ['권역 합계가 이상해요', '「🗂 조직 설정 › 권역」에서 사업장 체크를 확인하세요. 한 사업장은 권역 하나에만 넣는 것이 좋습니다(여러 권역에 넣으면 각 권역에 모두 더해짐).'],
          ['예전 메뉴(통합 손익 · 개선 방안 등)가 없어졌어요', 'v1.3.0에서 메뉴를 「조직 손익 · 사업장 손익 · 조직 설정 · 설정」 4개로 줄였습니다. 그동안 넣은 자료는 공유 서버에 그대로 있습니다.'],
          ['화면 글자가 너무 작아요', '위쪽 막대의 ＋ 단추 또는 Ctrl + 마우스 휠.']] } },
        { p: '더 궁금한 점은 손익 담당 지사장 또는 제작자에게 문의하세요.' }] }
    ]
  },
  /* 제작자 관리매뉴얼은 공개 파일에 넣지 않습니다 — 서버의 제작자 전용 보관함(owner-docs)에서 제작자 계정에게만 불러옵니다 */
  admin: null
};

/* ---------- 제작자 관리매뉴얼 — 제작자만 (서버 비공개 보관함 owner-docs/stpf/admin-guide.json) ---------- */
function isOwnerUser() { const p = window.STPF_AUTH && STPF_AUTH.profile; return !!(p && p.role === 'owner'); }
function ownerClient() { const c = window.STPF_AUTH && STPF_AUTH.client; if (!c || !c.storage) throw new Error('로그인이 필요합니다'); return c; }
async function loadOwnerManual(force) {
  if (MANUAL.admin && !force) return true;
  if (!isOwnerUser()) { toast('제작자 관리매뉴얼은 제작자만 볼 수 있습니다'); return false; }
  try {
    const { data, error } = await ownerClient().storage.from('owner-docs').download(MAN_OWNER_PATH);
    if (error || !data) throw new Error((error && error.message) || '없음');
    const j = JSON.parse(await data.text()); if (!j || !Array.isArray(j.sections)) throw new Error('형식이 맞지 않습니다');
    MANUAL.admin = j; return true;
  } catch (e) { ownerManualMissing(e); return false; }
}
/* 보관함에 아직 없으면 — 제작자가 admin-guide.json 파일을 골라 올림 */
function ownerManualMissing(e) {
  openModal(`<h2>🛡️ 제작자 관리매뉴얼</h2><div class="sub">서버 비공개 보관함(owner-docs/${MAN_OWNER_PATH})에서 불러오지 못했습니다: ${esc(e && e.message || e || '')}</div>
    <p class="hint">제작자에게 전달된 「stpf-admin-guide.json」 파일을 골라 올리면, 그다음부터는 제작자 계정에서만 이 매뉴얼이 열립니다(공개 주소 · 저장소에는 남지 않음).</p>
    <div class="mrow"><label class="btn pri">📤 관리매뉴얼 파일 올리기<input type="file" id="manUp" accept=".json,application/json" hidden></label><button class="btn" id="mClose">닫기</button></div>`, md => {
    md.querySelector('#mClose').onclick = closeModal; md.querySelector('#manUp').onchange = ev => uploadOwnerManual(ev.target.files[0]);
  }, true);
}
async function uploadOwnerManual(f) {
  if (!f) return; if (!isOwnerUser()) return toast('제작자만 올릴 수 있습니다');
  try {
    const t = await f.text(), j = JSON.parse(t); if (!j || !Array.isArray(j.sections)) throw new Error('관리매뉴얼 파일(admin-guide.json)이 아닙니다');
    const { error } = await ownerClient().storage.from('owner-docs').upload(MAN_OWNER_PATH, new Blob([t], { type: 'application/json' }), { upsert: true, contentType: 'application/json' });
    if (error) throw new Error(error.message || '올리지 못했습니다');
    MANUAL.admin = j; toast('제작자 관리매뉴얼을 비공개 보관함에 올렸습니다'); closeModal(); openManual('admin');
  } catch (e) { toast('올리지 못했습니다: ' + (e.message || e), 5000); }
}

/* ---------- 매뉴얼 화면 사진 (media/manual/*.jpg — GitHub Pages) ---------- */
const MAN_IMG = {}, MAN_RATIO = {};
const manUrl = rel => /github\.io$/i.test(location.hostname) ? rel : APP.shareUrl + rel;
const manImgs = s => (s.imgs || []).filter(x => x && x.id);
async function manualImgs(kind) {
  const ids = [...new Set(MANUAL[kind].sections.flatMap(s => manImgs(s).map(x => x.id)))];
  await Promise.all(ids.map(async id => {
    if (MAN_IMG[id] !== undefined) return;
    try {
      const r = await fetch(manUrl(`media/manual/${id}.jpg`), { cache: 'force-cache' }); if (!r.ok) throw 0;
      const b = await r.blob(); MAN_IMG[id] = await new Promise(res => { const f = new FileReader(); f.onload = () => res(f.result); f.readAsDataURL(b); });
      const im = await loadImg(MAN_IMG[id]); MAN_RATIO[id] = im.naturalHeight / im.naturalWidth;
    } catch (e) { MAN_IMG[id] = null; }
  }));
}
const circ = n => '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮'[n - 1] || `(${n})`;

/* ---------- 매뉴얼 → 문서 블록(Word · PDF) ---------- */
function manualBlocks(kind) {
  const M = MANUAL[kind], B = [];
  B.push({ k: 'title', t: `${APP.name}\n${M.title}`, sub: `${APP.ko} ${APP.version} · ${M.en} · ${M.sub}` });
  B.push({ k: 'info', rows: [['프로그램', `${APP.name} (${APP.ko})`, '버전', `${APP.version} · ${fmtDs(kstNow())}`], ['대상', kind === 'user' ? '지사장 · 운영 담당 · 손익 담당' : '제작자(owner) · 관리자(admin)', '웹 주소', APP.shareUrl]] });
  if (kind === 'user') B.push({ k: 'box', title: '이 매뉴얼 보는 법', items: ['장마다 「핵심」 → 화면 사진 → 사진의 빨간 번호 설명 → 따라 하기 순서입니다.', '사진은 「⚙ 설정 › 예시 자료 넣기」로 넣은 가상 사업장 화면입니다. 같은 예시 자료를 넣으면 똑같이 따라 할 수 있습니다.', '「💡 도움말」은 알아 두면 편한 것, 「⚠ 주의」는 꼭 지킬 것입니다.'] });
  B.push({ k: 'h', t: '목 차' }); B.push({ k: 'p', t: M.sections.map((s, i) => `${i + 1}. ${s.h}`).join('\n') });
  M.sections.forEach((s, i) => {
    B.push({ k: 'pb' }); B.push({ k: 'h', t: `${i + 1}. ${s.h}` });
    B.push({ k: 'box', title: '핵심', items: s.key });
    manImgs(s).forEach(x => {
      if (MAN_IMG[x.id]) { const r = MAN_RATIO[x.id] || .6, w = Math.min(6.4, 8.2 / r); B.push({ k: 'img', src: MAN_IMG[x.id], wIn: w, ratio: r, caption: '▲ ' + (x.cap || '') }); }
      if (x.marks && x.marks.length) B.push({ k: 'table', head: ['번호', '설명'], rows: x.marks.map((m, j) => [circ(j + 1), m]), w: [.5, 6] });
    });
    s.blocks.forEach(b => {
      if (b.p) B.push({ k: 'p', t: b.p });
      if (b.ol) B.push({ k: 'p', t: '따라 하기\n' + b.ol.map((x, j) => `${j + 1}) ${x}`).join('\n') });
      if (b.ul) B.push({ k: 'bullets', items: b.ul });
      if (b.table) B.push({ k: 'table', head: b.table.head, rows: b.table.rows, w: b.table.head.length === 2 ? [1.6, 4] : b.table.head.length === 3 ? [1.5, 2.6, 2] : undefined });
      if (b.tip) B.push({ k: 'box', title: '💡 도움말', items: [b.tip] });
      if (b.warn) B.push({ k: 'box', title: '⚠ 주의', items: [b.warn] });
    });
  });
  B.push({ k: 'p', t: `\n${APP.name} ${APP.version} — Designed & Developed by Rat Rae Choi` });
  return B;
}
/* ---------- 매뉴얼 → 슬라이드(PPT · PDF) ---------- */
function manualSlides(kind) {
  const M = MANUAL[kind], S = []; let no = 1;
  S.push([Rc(0, 0, SLW, SLH, '0C2350'), Im(SLW * .46, 0, SLW * .54, SLH, ASSET.hero, { cover: true, alpha: .9 }), Rc(.7, 1.4, .14, 1.9, C.green),
    T(1.0, 1.25, 6.5, .5, `${APP.org} · ${APP.ko}`, { size: 15, color: 'B9C3EC' }), T(1.0, 1.75, 6.5, 1.2, M.title, { size: 40, bold: true, color: 'FFFFFF' }),
    T(1.0, 2.85, 6.5, .5, `${M.en} · ${APP.version}`, { size: 16, color: 'D7DEFF' }), T(1.0, 3.5, 6.3, 1.4, M.sub, { size: 13, color: 'B9C3EC' }),
    Im(1.0, 5.4, 1.1, 1.1, ASSET.icon), T(2.25, 5.5, 5, .5, APP.name, { size: 14, bold: true, color: 'FFFFFF' }), T(2.25, 5.9, 5, .5, 'Designed & Developed by Rat Rae Choi', { size: 11, color: 'B9C3EC', it: true })]);
  const half = Math.ceil(M.sections.length / 2), toc = M.sections.map((s, i) => `${i + 1}.  ${s.h}`);
  S.push(slideBase('목 차', ++no).concat([T(.7, 1.25, 6, 5.8, toc.slice(0, half).join('\n'), { size: 14, color: C.ink, line: 1.5 }), T(6.9, 1.25, 6, 5.8, toc.slice(half).join('\n'), { size: 14, color: C.ink, line: 1.5 })]));
  M.sections.forEach((s, i) => {
    const ims = manImgs(s), first = ims.find(x => MAN_IMG[x.id] && !(x.marks && x.marks.length)), els = slideBase(`${i + 1}. ${s.h}`, ++no, M.title);
    els.push(Rc(.45, 1.15, first ? 4.6 : 12.45, 5.75, 'EEF7F1', { r: .1 }), T(.7, 1.25, first ? 4.2 : 12, .45, '핵심', { size: 14, bold: true, color: C.greenD }), T(.75, 1.75, first ? 4.15 : 11.9, 5.0, s.key.map(k => '✔  ' + k).join('\n'), { size: first ? 14 : 16, color: C.ink, line: 1.55 }));
    if (first) els.push(Im(5.25, 1.15, 7.65, 5.3, MAN_IMG[first.id], { contain: true }), T(5.25, 6.5, 7.65, .4, '▲ ' + (first.cap || ''), { size: 10, color: C.gray, align: 'center' }));
    S.push(els);
    ims.forEach(x => {
      if (!MAN_IMG[x.id] || !(x.marks && x.marks.length)) return;
      const big = x.marks.length > 6, fs = big ? 10.5 : 12;
      S.push(slideBase(`${i + 1}. ${s.h}`, ++no, M.title).concat([Im(.45, 1.15, 7.4, 5.75, MAN_IMG[x.id], { contain: true }),
        Rc(8.05, 1.15, 4.85, 5.75, 'F3F5FB', { r: .1 }), T(8.25, 1.25, 4.5, .4, '사진의 빨간 번호', { size: 13, bold: true, color: 'C0262A' }),
        T(8.25, 1.7, 4.5, 5.1, x.marks.map((m, j) => `${circ(j + 1)} ${m}`).join('\n'), { size: fs, color: C.ink, line: 1.3 })]));
    });
    s.blocks.filter(b => b.table).forEach(b => {
      const n = b.table.head.length, cw = n === 2 ? [3.2, 9.25] : n === 3 ? [3, 5.2, 4.25] : b.table.head.map(() => 12.45 / n);
      for (let k = 0; k < b.table.rows.length; k += 11) S.push(slideBase(`${i + 1}. ${s.h}`, ++no, M.title).concat([Tb(.45, 1.15, 12.45, tblRows(b.table.head, b.table.rows.slice(k, k + 11)), cw, { size: b.table.rows.length > 7 ? 10 : 12 })]));
    });
    const tx = s.blocks.filter(b => b.ol || b.p || b.ul || b.tip || b.warn).map(b => b.ol ? '따라 하기\n' + b.ol.map((x, j) => `${j + 1}) ${x}`).join('\n') : b.ul ? b.ul.map(x => '• ' + x).join('\n') : b.tip ? '💡 ' + b.tip : b.warn ? '⚠ ' + b.warn : b.p).join('\n\n');
    if (tx) S.push(slideBase(`${i + 1}. ${s.h}`, ++no, M.title).concat([T(.6, 1.2, 12.2, 5.8, tx, { size: tx.length > 900 ? 11 : tx.length > 600 ? 12 : 14, color: C.ink, line: 1.4 })]));
  });
  return S;
}
async function outManual(kind, fmt) {
  if (kind === 'admin' && !(await loadOwnerManual())) return;
  busy(true, `${MANUAL[kind].title} 만드는 중… (화면 사진 불러오는 중)`);
  try {
    await manualImgs(kind);
    const nm = `${MANUAL[kind].file}_${APP.version}`;
    if (fmt === 'docx') await download(await packDocx(blocksToDocx(manualBlocks(kind)), nm), nm + '.docx');
    else if (fmt === 'pptx') await download(await slidesToPptx(manualSlides(kind), nm), nm + '.pptx');
    else if (fmt === 'pptpdf') await download(await slidesToPdf(manualSlides(kind), nm), nm + '_슬라이드.pdf');
    else await download(await blocksToPdf(manualBlocks(kind), nm), nm + '.pdf');
    toast(`${MANUAL[kind].title}를 만들었습니다`);
  } catch (e) { console.error(e); toast('만들지 못했습니다: ' + (e.message || e), 5000); } finally { busy(false); }
}
/* ---------- 프로그램 안 매뉴얼 창 ---------- */
function manBlockHtml(b) {
  return b.p ? `<p style="font-size:13.5px">${esc(b.p)}</p>` : b.ol ? `<div style="font-size:12.5px;font-weight:800;color:var(--nv);margin-top:6px">따라 하기</div><ol style="font-size:13.5px;padding-left:20px;margin-top:4px">${b.ol.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : b.ul ? `<ul style="font-size:13.5px;padding-left:20px">${b.ul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
    : b.table ? `<div class="tblw" style="margin:6px 0"><table class="t" style="min-width:0"><thead><tr>${b.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
    : b.tip ? `<div class="sbn" style="margin:8px 0">💡 ${esc(b.tip)}</div>` : b.warn ? `<div class="sbn" style="margin:8px 0;border-color:#E8590C;background:rgba(232,89,12,.08)">⚠ ${esc(b.warn)}</div>` : '';
}
function manImgHtml(x) {
  return `<figure style="margin:10px 0"><img src="${esc(manUrl(`media/manual/${x.id}.jpg`))}" alt="${esc(x.cap || '')}" loading="lazy" style="width:100%;border:1px solid var(--line);border-radius:12px" onerror="this.closest('figure').querySelector('img').remove()">
    <figcaption class="hint" style="text-align:center">▲ ${esc(x.cap || '')}</figcaption>
    ${x.marks && x.marks.length ? `<ol style="font-size:13px;padding-left:0;list-style:none;margin:6px 0">${x.marks.map((m, j) => `<li style="display:flex;gap:8px;padding:3px 0"><b style="flex:0 0 22px;height:22px;border-radius:50%;background:#E5262A;color:#fff;text-align:center;line-height:22px;font-size:12px">${j + 1}</b><span>${esc(m)}</span></li>`).join('')}</ol>` : ''}</figure>`;
}
async function openManual(kind) {
  if (kind === 'admin' && !(await loadOwnerManual())) return;
  const M = MANUAL[kind];
  const html = M.sections.map((s, i) => `<section id="man${i}" style="margin-bottom:22px"><h3 style="margin:0 0 6px;color:var(--nv)">${i + 1}. ${esc(s.h)}</h3><ul class="hl" style="margin-bottom:8px">${s.key.map(k => `<li>${esc(k)}</li>`).join('')}</ul>
    ${manImgs(s).map(manImgHtml).join('')}${s.blocks.map(manBlockHtml).join('')}</section>`).join('');
  const owner = isOwnerUser();
  openModal(`<h2>📘 ${esc(M.title)} <small class="hint">${esc(M.en)} · ${APP.version}</small></h2><div class="sub">${esc(M.sub)}</div>
    <div class="row" style="margin-bottom:10px">${kind === 'user' ? (owner ? '<button class="btn sm" id="mnOther">🛡️ 제작자 관리매뉴얼</button>' : '') : '<button class="btn sm" id="mnOther">👤 사용자 매뉴얼</button><label class="btn sm">📤 관리매뉴얼 바꿔 올리기<input type="file" id="manUp2" accept=".json,application/json" hidden></label>'}
      <button class="btn sm bw" style="color:#fff;border:0" data-mf="docx">⬇ Word</button><button class="btn sm bf" style="color:#fff;border:0" data-mf="pdf">⬇ PDF</button><button class="btn sm bp" style="color:#fff;border:0" data-mf="pptx">⬇ PPT</button></div>
    <div class="row" style="margin-bottom:10px;gap:4px">${M.sections.map((s, i) => `<a class="chip" href="#man${i}" data-man="${i}">${i + 1}. ${esc(s.h.split(' — ')[0])}</a>`).join('')}</div>
    <div id="manBody" style="max-height:62vh;overflow:auto;padding-right:6px">${html}</div>
    <div class="mrow"><a class="btn" href="${APP.repo}#readme" target="_blank" rel="noopener">GitHub 안내</a><button class="btn pri" id="mClose">닫기</button></div>`, md => {
    md.querySelector('#mClose').onclick = closeModal; const mo = md.querySelector('#mnOther'); if (mo) mo.onclick = () => openManual(kind === 'user' ? 'admin' : 'user');
    const up = md.querySelector('#manUp2'); if (up) up.onchange = ev => uploadOwnerManual(ev.target.files[0]);
    md.querySelectorAll('[data-mf]').forEach(b => b.onclick = () => outManual(kind, b.dataset.mf));
    md.querySelectorAll('[data-man]').forEach(a => a.onclick = ev => { ev.preventDefault(); const t = md.querySelector('#man' + a.dataset.man); if (t) md.querySelector('#manBody').scrollTop = t.offsetTop - md.querySelector('#manBody').offsetTop; });
  }, 2);
}
