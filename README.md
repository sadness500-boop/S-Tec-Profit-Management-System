# S-Tec Profit Management System (에스텍 손익관리·손익개선 시스템)

<img src="icons/icon-192.png" width="96" alt="에스텍 손익관리·손익개선 시스템 아이콘">

**에스텍 그룹 손익관리 · 손익개선 시스템** · v1.0.1 · 통합관리 시스템 메인 화면 15번째 카드 (`stpf`, 통합 출입관리 다음)

> 회사 전체 손익만으로는 적자 사업장이 보이지 않습니다. 사업장 × 월로 매출 · 직접인건비 · 법정부담 · 현장 운영비 · 간접비를 모아
> **공헌이익 · 영업이익**을 계산하고, 계약(견적) 대비 **원인**을 나눠 **손익개선 과제 · 재계약 인상률**까지 이어 줍니다.

## 내려받기

| 구분 | 주소 |
|---|---|
| 웹 버전 | https://sadness500-boop.github.io/S-Tec-Profit-Management-System/ |
| 파일 하나로 여는 배포본 | `releases/S-Tec-Profit-Management-System_v1.0.1.html` |
| 안드로이드 앱 (최신) | https://github.com/sadness500-boop/S-Tec-Profit-Management-System/releases/download/app-latest/stpf-latest.apk |
| 윈도우 PC 프로그램 (최신) | https://github.com/sadness500-boop/S-Tec-Profit-Management-System/releases/download/pc-latest/S-Tec-Profit-PC-Setup.exe (막히면 `S-Tec-Profit-PC-Setup.zip`) |

- **APK는 GitHub Actions가 만듭니다.** `index.html`·`version.json`을 올리면 Actions 「Android APK」가 약 5분 뒤 `releases/`와 릴리스에 APK를 올립니다.
- **PC 프로그램도 GitHub Actions가 만듭니다.** `version.json`·`desktop/`을 올리면 Actions 「Windows PC」가 릴리스 `pc-latest`에 설치 파일을 올립니다. PC 프로그램은 웹 주소의 최신 화면을 불러오므로 화면만 고칠 때는 다시 설치할 필요가 없습니다(`desktop/` Electron).
- **웹 주소를 열려면** 저장소 Settings › Pages › Branch를 `main` / `/(root)`로 한 번 켜야 합니다.

## 메뉴

| 메뉴 | 내용 |
|---|---|
| 📊 통합 손익 | 전사 · 조직 · 업종 · 기간(월·분기·반기·연) 손익 · 영업이익률 · 사업장별 손익(이익률 낮은 순) · 위험 사업장 4단계 · 원가 구성 · 12개월 추이 · 계약 만료 · 현금흐름 |
| 🏢 사업장 손익 | 사업장 × 월 입력(매출 6 · 직접인건비 6 · 법정부담 4 · 운영비 7 · 리스크 4 · 인력지표 8) · 견적 기준 채우기 · 지난달 복사 · 인원·시간으로 인건비 계산 · 마감/재오픈(이력) |
| 👷 인건비·인력 | 인건비율(견적 대비) · 충원율 · 결원 · 대근 비용률 · 법정수당 비율 · 조기퇴사율 · 1인당 공헌이익 |
| 📑 계약·매출 | 계약기간 · 인원 · 월 도급비 · 견적 직접원가 · 관리비율 · 이윤율 · 인상 반영 조항 · 인상 반영률 · 만료 알림 |
| 🧾 비용·간접비 | 지사 · 본사 간접비 입력 → 매출/인원 비율 배부(미입력 달은 매출의 N% 추정) |
| ⚠ 적자·손실 | 적자 · 기준 미달 사업장 원인 분해(계약 대비 항목별) · 매출·비용 누수 기록(발견 → 조치 → 회수) |
| 🎯 손익개선 | 과제 · 원인 · 개선 전 손익 · 목표 · 담당 · 일정 · 진행 · 실제 개선액(증빙) · 효과 검증 · 연간 환산 |
| 🧮 계약 시뮬레이션 | 적정 계약금액 = 총예상원가 ÷ (1 − 목표이익률) · 재계약 인상률 역산(최저임금 · 요율 · 물가) |
| 🔮 손익예측 | 내년 최저임금 · 단가 반영 방식 · 운영비 물가 → 사업장별 예상 손익 · 적자 전환 |
| 🖨 보고서 | 경영 손익보고서(Word·PDF·PPT) · 사업장 손익 명세서 · 재계약 단가조정 요청서 · 엑셀 3종 |
| ⚙ 사업장·설정 | 사업장 · 요율 마스터(연도별) · 경보 기준 · 간접비 배부 · 공유 서버 · 백업 · 예시 자료 |

**위험 사업장 분류(사업장 이익률, 설정에서 조정)** — 적자: 영업이익 0 미만 · 집중관리: 3% 미만 · 개선관리: 3~5% · 정상: 5% 이상

**요율 마스터 기본값** — 2026: 최저임금 10,320원 · 2027: 10,700원(고용노동부 고시) · 건강 7.19%(2027 동결) · 장기요양 2027 소득 대비 0.9994% · 국민연금 2027 10%(사업주 5%) · 고용 · 산재는 사업장 실제 요율로 수정

## 통합 로그인 · Supabase · 연동

- `auth-config.json`이 통합관리 시스템과 **같은 Supabase 서버**를 가리킵니다 — 하나의 아이디, 프로그램별 관리범위 권한.
- **처음 한 번:** Supabase → SQL Editor → [`server/supabase_stpf.sql`](server/supabase_stpf.sql) 실행 (다시 실행해도 안전)
  - 프로그램 등록부에 `stpf`를 통합 출입관리 다음(sort 115)으로 등록 → 메인 카드 · 「🔐 프로그램별 권한」
  - `pf_records` (+ `pf_put`·`pf_list`·`pf_delete`) — 사업장×월 손익 · 계약 · 간접비 · 과제 · 누수 · 설정. 마감한 달은 제작자·관리자만 고침
  - `pf_kpi` (+ `pf_kpi_put`·`pf_kpi_list`) — 성과관리 · 통합관리 메인이 읽는 월간 손익 지표
- SQL 실행 전에도 이 기기 저장 + 계정 동기화(`user_data`의 `stec_pf_data`·`stec_pf_ui`)로 동작합니다.

## 개인정보 · 공개 저장소 원칙

- 이 저장소에는 **실제 고객사 손익 · 계약금액 · 급여를 넣지 않습니다.** 「🧪 예시 자료」는 가상 사업장(예시 가람공장 · 나래빌딩 · 다온병원 · 라온물류)뿐이며 공유 서버에 올라가지 않습니다.
- 손익 · 급여 자료는 함수로만 읽고 쓰며(표 직접 접근 정책 없음), 사용자는 자기 자료 + 담당 지사 자료만 봅니다.
- 정당한 산재 처리나 근로자 권리를 침해하는 방식의 비용절감은 개선과제로 등록하지 않습니다.

## 파일 구성

```
index.html            프로그램 전체 (한 파일, 라이브러리 내장)
source/               원본: kb_pl.js(손익 항목 · 요율 · 기준) · app.js(손익 계산 · 분류 · 원인 · 시뮬레이션 · 서버) · views*.js(화면) · out*.js(Word·PDF·PPT·엑셀) · guide.js(매뉴얼) · demo.js(가상 예시) · build.py
server/               Supabase SQL
icons/ · assets/      앱 아이콘
.github/workflows/    안드로이드 앱 자동 빌드
```
빌드: `python3 source/build.py`

Designed & Developed by Rat Rae Choi
