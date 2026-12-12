# Myeongseong Kim

[김명성의 포트폴리오](https://prestige-kim.github.io/) · [GitHub 프로필](https://github.com/prestige-kim)

Vite로 정적 사이트를 만들고 GitHub Pages에 배포합니다. 한국어와 영어를 지원합니다. 브라우저는 빌드된 데이터만 이용하므로 GitHub 로그인이나 API 키가 필요 없습니다.

## 포트폴리오 업데이트

- **대표 프로젝트**는 GitHub 프로필의 고정 저장소 순서를 따릅니다. 본인 소유의 공개 고정 저장소가 없으면 최근에 푸시한 공개 원본 프로젝트를 최대 네 개 보여줍니다.
- **프로젝트 상세**는 [src/data/projects.js](src/data/projects.js)에서 저장소 이름을 키로 사용해 한영 소개, 표지, 기술 스택과 링크를 관리합니다. 새로 고정한 저장소에 별도 소개가 없으면 GitHub 설명, 주 사용 언어와 주제를 표시합니다.
- **이력**은 [프로필 README](https://github.com/prestige-kim/prestige-kim#readme)의 공개 목록을 읽습니다. `## Highlights`, `## Experience`, `## Activities`, `## Awards`, `## Education` 아래에 항목을 추가하면 됩니다. 대응하는 한국어 제목도 [스크립트](scripts/github.mjs)에서 확인할 수 있습니다. 기존 문구와 일치하는 항목만 [src/content.js](src/content.js)의 번역과 상세 설명을 사용합니다. 처음 보는 항목이나 수정된 항목은 두 언어 모두 원문을 보여줍니다.
- **최근 활동**은 GitHub 공개 이벤트 중 같은 날짜(UTC)와 저장소에 대해 대표 이벤트 하나씩, 최대 12개입니다. 기여 달력은 로그아웃 상태에서 보이는 GitHub 공개 프로필의 날짜별 수치를 집계합니다. 프로필 설정에 따라 익명화된 비공개 기여의 개수도 포함될 수 있습니다. 비공개 저장소명과 커밋 메시지는 가져오지 않습니다.

[GitHub Actions](https://github.com/prestige-kim/prestige-kim.github.io/actions/workflows/pages.yml)가 main 브랜치에 푸시할 때, 수동 실행할 때, 6시간 간격으로 데이터를 다시 수집하고 테스트를 통과한 사이트를 배포합니다. 일정은 한국 시간 03시, 09시, 15시, 21시의 17분이며 실행 대기에 따라 반영이 늦어질 수 있습니다.

자동 동기화는 배포 작업에서만 JSON을 갱신합니다. 저장소의 [github.json](src/data/github.json)은 로컬 확인용 공개 스냅샷입니다. GitHub가 응답하지 않거나 달력 형식이 바뀌면 한 차례 재시도한 뒤 배포를 중단해 이전 사이트를 유지합니다.

## 개발과 검수

Node.js 22.13 이상과 npm을 사용합니다.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5189
```

```sh
npm run sync
npm test
npm run build
npm run test:browser
```

로컬 동기화는 기존 GitHub CLI 인증 또는 공개 API를 활용합니다. CI에서는 수집 단계에만 실행용 토큰을 전달합니다. 브라우저 테스트는 설치된 Chrome을 사용합니다. Playwright용 WebKit이 설치된 환경에서는 `npm run test:browser -- --webkit`으로 확인할 수 있습니다. 배포본은 `npm run test:browser -- --live`로 확인합니다.

## 모션과 이미지

[OpenAI의 Astra 발표 영상](https://www.youtube.com/watch?v=i-dwTuumiPA)과 [Dominik Kundel의 제작기](https://www.linkedin.com/pulse/what-its-like-direct-launch-video-gpt-63-astra-dominik-kundel-ramsc)를 참고했습니다. 공개된 [HyperFrames 장면 규약](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/SKILL.md)에서 장면별 시작 시각, 재생 시간, GSAP 타임라인 등록 방식을 가져와 웹에서 직접 재생할 수 있게 구현했습니다. 내부 영상 제작 리소스나 영상 파일에 의존하지 않습니다.

| 구간 | 장면 | 움직임 |
| --- | --- | --- |
| 0–16초 | Current | 입자들이 여러 겹으로 꼬인 고리를 따라 흐릅니다. |
| 16–32초 | Wave | 같은 입자들이 펼쳐져 물결을 이룹니다. |
| 32–48초 | Orbit | 입자들이 구면을 이루고 처음의 고리로 돌아갑니다. |

[셰이더](src/motion/field.vert)와 [타임라인](src/motion/playback.js)이 같은 입자 배열을 공유합니다. 각 구간 마지막 2.1초에 다음 장면으로 전환합니다. 포인터를 올리면 시점이 조금씩 달라집니다. 화면에서 벗어나거나 대화 상자가 열리면 렌더링을 쉽니다. 동작 줄이기를 켜면 멈춰 있는 상태로 시작합니다. WebGL 2를 지원하지 않는 환경에는 같은 장면의 정지 화면이 제공됩니다.

개발 서버가 5189번 포트에서 실행 중일 때 `node scripts/art.mjs`로 공유 이미지와 대체 이미지를 다시 렌더링할 수 있습니다. 브라우저 테스트는 주요 전환 시점의 캡처를 `outputs/local`에 저장합니다.

SPOTLINE과 Shirt Finder의 표지는 내장 이미지 생성 도구로 만든 콘셉트 이미지입니다. DoIt은 [공개 앱 화면](https://prestige-kim.github.io/DoIt/assets/readme/notch-list.png)을, claude-mods는 [공개 테마](https://github.com/prestige-kim/claude-mods)를 참고한 픽셀 아트를 사용합니다.
