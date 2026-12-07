# Sprout

Sprout은 반려식물마다 물 주는 주기를 기록하고, 오늘 물을 줘야 할 식물을 알려 주는 React 웹 앱이다. 원본 오픈소스를 바탕으로 데이터를 서버(MockAPI)에 저장하고, 날씨에 맞춰 물 주기 일정을 보정하도록 개선했다.

## 팀
새싹즈 — 김명성(`prestige-kim`), 김강욱(`Timothy0802`)

## 원본 오픈소스 출처
[ZhenyuanPAN822/sprout-plant-care](https://github.com/ZhenyuanPAN822/sprout-plant-care) (MIT License)

## 배포 URL
https://sprout-improved.vercel.app

## 주요 변경사항
| 기능 | 원래 문제 | 바꾼 점 |
|---|---|---|
| MockAPI 저장 | 데이터가 브라우저 localStorage에만 저장되어 기기·브라우저를 바꾸면 사라지고, 저장에 실패해도 알려 주지 않았다. 예시 식물 10개가 강제로 들어갔다 | MockAPI REST API로 저장(GET·POST·PUT·DELETE)하고 로딩·오류 상태를 화면에 표시했다. 예시 식물 자동 추가를 없앴다 |
| 사용자별 데이터 | MockAPI를 쓰면 모든 접속자가 같은 식물 목록을 보게 된다 | 이름과 PIN 4자리로 입장하고 사용자마다 식물을 따로 저장한다(`/users/:userId/plants`). PIN은 SHA-256 해시로만 저장한다. 보안 로그인은 아니다 |
| 날씨 보정 | 날씨와 상관없이 고정된 주기로만 물 주기 일정을 계산했다 | Open-Meteo로 한동대학교 날씨를 받아 물 주기 간격을 보정한다. 실외(마당) 식물은 강수량·증발산량으로 최대 ±2일, 실내 식물은 기온·일사량·이슬점으로 ±1일 보정한다. 날씨 정보는 1시간 동안 캐시하고, 받아 오지 못하면 원래 주기로 계산한다. 정원 화면에 날씨 카드를 추가했다 |
| 식물 수정·삭제 | 등록한 식물 정보를 고치거나 지울 수 없었다 | 등록 폼을 수정에도 쓰고, 삭제 전에 확인 창을 띄운다 |
| 물 준 기록 취소 | 물 주기 버튼을 잘못 눌러도 되돌릴 수 없었다 | 물을 준 날에는 버튼이 취소 버튼으로 바뀌어 직전 상태로 되돌릴 수 있다 |
| 마지막으로 물 준 날 | 새 식물은 항상 "오늘 물 줌"으로 등록되어, 이미 키우던 식물은 일정이 늦게 잡혔다 | 등록할 때 마지막으로 물 준 날짜를 고를 수 있다(미래 날짜·빈 값 불가) |
| 식물 사진 | 원본이 쓰던 사진 서비스(LoremFlickr)가 응답하지 않아 사진이 보이지 않았다 | 식물 종 이름으로 위키백과 대표 사진을 찾아 저장한다. 사진이 없으면 기본 그림을 보여 준다 |
| 화면 이동 | 라우터가 없어 브라우저 뒤로 가기를 누르면 사이트 밖으로 나갔다 | React Router로 주소(`/`, `/schedule`, `/plants/:id`)를 나누었다. 배포 환경에서 새로고침해도 404가 나지 않도록 `vercel.json`을 추가했다 |
| 습도 항목 제거 | 입력칸 없이 항상 "Average"로 저장되고, 어떤 계산에도 쓰이지 않았다 | 식물 데이터와 화면에서 습도 항목을 없앴다. 공기 건조함은 날씨 보정의 이슬점으로 반영한다 |
| 한국어화 | 화면 문구와 날짜가 영어였다 | 화면 문구와 날짜 형식(`12월 7일`, `3일 후`)을 한국어로 바꾸었다. 저장 값은 영어로 유지하고 화면에서만 한글로 보여 준다 |

## 기술 스택
React 19 · Vite 8 · Tailwind CSS 3 · React Router 7 · axios · MockAPI · Open-Meteo · Vercel

## 실행 방법
1. 패키지 설치
   ```bash
   npm install
   ```
2. 프로젝트 루트에 `.env.local` 파일을 만들고 MockAPI 주소를 넣는다
   ```
   VITE_MOCKAPI_URL=https://<id>.mockapi.io/<경로>
   ```
   MockAPI에는 `users` 리소스와 그 하위 리소스 `plants`가 필요하다.
3. 개발 서버 실행
   ```bash
   npm run dev
   ```
4. 빌드 확인
   ```bash
   npm run build
   ```

## 데이터 출처
- Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0)
- 식물 사진: Wikipedia / Wikimedia Commons
