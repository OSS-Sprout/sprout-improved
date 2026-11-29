# 프로젝트 소개
Sprout은 반려식물마다 물 주는 주기를 기록하고 오늘 물을 줘야 할 식물을 알려 주는 React 웹 앱이다.

## 원본 오픈소스 출처
[ZhenyuanPAN822/sprout-plant-care](https://github.com/ZhenyuanPAN822/sprout-plant-care) (MIT License)

## 실행 방법
| 명령 ||
|---|---|
| `npm install` | |
| `npm run dev` | |

## 주요 변경사항
기존에 예시 식물이 10개가 원하지 않아도 들어가 있으며 데이터가 localStorage에 저장이 되어있어 기기나 브라우저를 바꾸면 데이터가 사라지고, 저장에 실패해도 알려주지 않았던 문제가 있었다. 이에 예시 식물을 삭제하고 MockAPI를 REST 저장으로 바꾸었으며, 로딩 및 오류 상태를 표시하였다. 

Open API로 Open-meteo를 사용하고 axios를 호출하여 앞으로 물 주기 간격을 보정하는데 사용할 수 있는 데이터를 1시간 캐시로 사용할 수 있도록 만들었다 .

## Vercel URL
https://sprout-improved.vercel.app/
