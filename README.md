# 김명성 · Myeongseong Kim

[포트폴리오](https://prestige-kim.github.io/) · [English](https://prestige-kim.github.io/?lang=en) · [GitHub 프로필](https://github.com/prestige-kim) · [배포 기록](https://github.com/prestige-kim/prestige-kim.github.io/actions/workflows/pages.yml)

[![주황색 조형물과 Myeongseong Kim 워드마크](public/og.png)](https://prestige-kim.github.io/)

머신러닝·컴퓨터 비전 프로젝트와 개발 기록을 한곳에 모았습니다. 첫 화면의 조형물은 지난 12개월의 GitHub 기여 기록으로 만듭니다. 한 주에 두 장의 판을 배치하고 기여량에 따라 길이를 조절합니다. 판에 마우스를 올리거나 터치하면 해당 주의 기간과 기여 횟수를 확인할 수 있습니다. 키보드는 화살표와 Home, End를 지원합니다.

## 프로젝트 바로가기

[SPOTLINE](https://prestige-kim.github.io/?lang=ko#project/SPOTLINE_statistical_analysis_model) · [Shirt Finder](https://prestige-kim.github.io/?lang=ko#project/CV_Term_Project) · [DoIt](https://prestige-kim.github.io/?lang=ko#project/DoIt) · [claude-mods](https://prestige-kim.github.io/?lang=ko#project/claude-mods)

프로젝트를 열고 **링크 복사**를 누르면 현재 언어가 포함된 주소를 복사합니다. 주소는 저장소 이름으로 연결되므로 고정 순서를 바꾸거나 고정을 해제해도 유효합니다. 저장소가 비공개로 바뀌거나 삭제되면 다음 동기화 이후에는 홈페이지가 열립니다.

## 콘텐츠 관리

| 바꾸고 싶은 내용 | 수정할 곳 | 반영 방식 |
| --- | --- | --- |
| 대표 프로젝트와 순서 | [프로필의 고정 저장소](https://github.com/prestige-kim) | 소유한 공개 저장소를 고정 순서대로 표시합니다. 고정 항목이 없으면 최근에 작업한 프로젝트를 최대 4개 표시합니다. |
| 프로젝트 이름, 기술, 문제와 결과 | [src/data/projects.ts](src/data/projects.ts) | GitHub 저장소 이름을 키로 한국어와 영어 설명을 작성합니다. 설명이 없으면 저장소의 공개 정보로 카드를 만듭니다. |
| 저장소 검색, 언어, 기여도, 최근 활동과 정식 버전 | [scripts/github.mjs](scripts/github.mjs) | GitHub에서 자동으로 읽습니다. 개발 기록에는 대표 저장소 생성일과 정식 릴리스가 들어갑니다. |
| 학력, 인턴십, 수상, 교육 | [src/data/journey.json](src/data/journey.json) | 입증된 이력을 표시 순서대로 작성합니다. 날짜는 직접 지정하고 관련 공개 저장소 이름을 선택적으로 연결합니다. |
| 소개와 연구 노트 | [app/page.tsx](app/page.tsx) · [src/Journey.tsx](src/Journey.tsx) | 두 언어의 문구와 원문 링크를 함께 관리합니다. |
| 연락처와 검색 미리보기 | [src/ui.tsx](src/ui.tsx) · [app/layout.tsx](app/layout.tsx) · [public/og.png](public/og.png) | 연락처를 바꿀 때 이름과 공개 링크도 확인합니다. |
| 쇼릴 순서와 자막 | [src/data/reel.json](src/data/reel.json) · [src/motion](src/motion) | 장면을 제작한 공개 저장소만 포함합니다. 프로젝트 카드와 쇼릴이 같은 장면을 사용합니다. |
| GitHub 프로필 글 | [prestige-kim/README.md](https://github.com/prestige-kim/prestige-kim/blob/main/README.md) | 활동 카드는 [profile-card.svg](https://prestige-kim.github.io/profile-card.svg)로 자동 갱신됩니다. 소개 문구와 경력은 프로필 저장소에서 별도로 관리합니다. |

새 이력 항목의 예시는 다음과 같습니다. 실제로 공개할 수 있는 내용으로 바꾸고 기존 항목과 겹치지 않는 id를 사용하세요.

```json
{
  "id": "example",
  "when": "YYYY.MM",
  "category": { "ko": "연구", "en": "Research" },
  "title": { "ko": "연구 제목", "en": "Research title" },
  "summary": { "ko": "내가 맡은 일과 결과", "en": "My contribution and the result" }
}
```

## 동기화와 배포

[GitHub Actions](.github/workflows/pages.yml)가 main 브랜치에 푸시할 때와 매일 한국 시간 03시 17분, 09시 17분, 15시 17분, 21시 17분에 실행됩니다. 예약 실행은 GitHub의 대기 상황에 따라 늦어질 수 있습니다. 바로 반영하려면 Actions의 **Deploy portfolio to GitHub Pages → Run workflow → main**을 사용합니다.

1. 빌드 단계가 읽기 전용 토큰으로 GitHub REST와 GraphQL에서 저장소, 핀, 공개 이벤트, 코드 크기와 릴리스를 읽습니다. 기여 캘린더는 로그인하지 않은 방문자 화면에서 가져옵니다. 프로필 공개 설정에 따라 비공개 활동이 익명 합계에 포함될 수 있습니다.
2. 공개 저장소 목록과 세부 정보가 일치해야 데이터를 교체합니다. 포크는 언어별 바이트 비중에서 제외합니다. 최근 활동은 같은 저장소의 같은 UTC 날짜에 발생한 이벤트를 하나로 묶고 주요 이벤트를 우선합니다.
3. 웹사이트, 프로필 카드, 한국어·영어 쇼릴을 같은 데이터로 빌드합니다. 테스트와 정적 파일 검사를 통과한 결과만 Pages에 올립니다. 수집 실패 시 재시도하고, 재실패하면 직전 배포가 유지됩니다. 아카이브 하단에서 마지막 동기화 시각(UTC)을 확인할 수 있습니다.
4. 배포 과정에서 저장소에 자동 커밋하지 않습니다. [src/data/github.json](src/data/github.json)은 로컬 개발용 기준 데이터입니다. 방문자의 브라우저는 GitHub API 토큰을 사용하지 않습니다. GitHub의 이미지 캐시로 인해 프로필 카드는 홈페이지보다 늦게 바뀔 수 있습니다.

## 로컬에서 확인하기

Node.js 24와 npm을 사용합니다. 기본 실행은 저장해 둔 공개 데이터로 동작합니다.

```sh
npm ci
npm run dev
```

[로컬 한국어 페이지](http://localhost:3000/?lang=ko)와 [영어 페이지](http://localhost:3000/?lang=en)에서 확인합니다. 주소의 언어 설정을 우선하고, 언어 전환 버튼으로 고른 값은 브라우저에 저장합니다.

```sh
npm run sync
npm test
npm run typecheck
npm run build
```

- 최신 데이터가 필요할 때만 `npm run sync`를 실행합니다. 로컬에서는 인증된 GitHub CLI의 `gh api`를 사용합니다. 동기화 뒤 개발 서버를 다시 시작하면 카드와 쇼릴도 재생성됩니다.
- 빌드 결과는 `out/`에 생성됩니다. `npm run build`는 정적 파일 경로, 기여 횟수, 프로필 카드, Open Graph 이미지, 양쪽 쇼릴의 장면과 날짜 수를 검증합니다.
- 이번 배포를 되돌릴 때는 Git 기록에서 원하는 버전을 확인하고 별도 브랜치에서 복구한 뒤 변경 사항을 검토합니다. Pages의 배포 원본은 GitHub Actions입니다.

## 모션 제작

[HyperFrames](https://github.com/heygen-com/hyperframes) 플레이어와 GSAP 타임라인을 사용했습니다. [쇼릴](src/reel/film.ts)은 1920×1080 기준 14초의 무음 HTML 컴포지션입니다. 기여 캘린더 한 칸에서 첫 프로젝트로 이어지고, 각 프로젝트 장면을 같은 시간축에 맞춰 재생합니다. 프로젝트 시각화는 기능을 설명하기 위한 재구성이며 실제 성능 측정은 각 프로젝트 설명에서 확인할 수 있습니다.

Three.js와 WebGL 2를 사용할 수 없으면 [정지 이미지](public/sculpture.webp)를 표시합니다. 운영체제의 동작 줄이기 설정과 브라우저의 데이터 절약 모드에서는 자동 모션을 멈춥니다. 글꼴과 재생 런타임은 빌드에 포함됩니다. 사용한 주요 라이브러리와 글꼴의 [라이선스 안내](https://prestige-kim.github.io/third-party.txt)는 설치된 패키지에서 생성합니다.
