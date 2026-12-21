# NEON HUB · Portfolio & Project Hub v2

배포한 웹 프로젝트들을 한곳에 모아 보여주는 네온 사이버 UI 허브입니다.
**`src/data/projects.json` 에 항목만 추가하면** 정렬·렌더링·카테고리 분류·이중 애니메이션이 자동 적용됩니다.

## 실행

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 타입체크 + 프로덕션 빌드 (dist/)
npm run preview
```

## 프로젝트 추가

`src/data/projects.json` 에 객체 하나를 추가합니다.

```json
{
  "id": "my-new-app",
  "title": "My New App",
  "url": "https://my-new-app.example.com",
  "description": "한 줄 설명",
  "startDate": "2026-12-01",
  "deployDate": null,
  "category": "Web App",
  "thumbnail": "/thumbnails/my-new-app.png",
  "animation_id": "cyber-flip"
}
```

- 정렬: `deployDate` 내림차순. `null`(배포 예정)은 최상단.
- `category` 값은 카테고리 페이지 탭으로 자동 추출됩니다.
- `thumbnail` 이 없거나 이미지 로드에 실패하면 네온 플레이스홀더가 표시됩니다.
- `animation_id`: `neon-slide-warp`, `cyber-flip`. 그 외 값은 기본 좌우 슬라이드 + 즉시 이동(fallback).

## 썸네일 자동 캡처

```bash
npm run capture:install            # 최초 1회: Playwright Chromium 설치
npm run capture                    # 모든 url 촬영 → public/thumbnails/{id}.png
npm run capture -- --id=foo,bar    # 일부만
npm run capture -- --skip-existing # 이미 있는 파일은 건너뜀
```

## 새 애니메이션 추가

1. `src/animations/effects/myEffect.ts` 에 `scrollEnter(element, direction)` 와 `clickLoad(element, onComplete)` 를 export
2. `src/animations/registry.ts` 의 `registry` 에 `'my-effect': myEffect` 한 줄 등록
3. `projects.json` 의 `animation_id` 에 `"my-effect"` 입력

## 동작 메모

- 홈 타임라인: 768px 이상에서는 짝수 인덱스 왼쪽(x -120→0), 홀수 인덱스 오른쪽(x 120→0). 모바일은 아래→위.
- 카드 클릭: `preventDefault` → `clickLoad` → `onComplete` 에서 `window.location.href = url`. Ctrl/Cmd/휠 클릭은 새 탭 기본 동작 유지.
- 뒤로가기(BFCache): `App.vue` 의 `pageshow` 핸들러가 전환 오버레이 제거, 카드 `clearProps: "all"`, `ScrollTrigger.refresh()` 수행.
- `prefers-reduced-motion` 환경에서는 페이드만 하고 클릭 시 즉시 이동합니다.
- 커스텀 커서는 마우스(정밀 포인터) 환경에서만 켜지고, 클릭 물결 효과는 터치에서도 동작합니다.
- 테마: 별이 빛나는 초승달 밤바다(Starry Crescent Night Sea). 별·초승달·윤슬 배경은 `NightSeaBackground.vue`, 첫 로딩 초승달·물결 링은 `index.html` + `animations/loader.ts`.
- 폰트: 제목 Quicksand/Fredoka + 나눔스퀘어라운드, 본문 Nunito + 나눔스퀘어라운드 (`font-round`, `font-bubble`, `font-body`, `font-meta`).

## 배포 시 주의

Vue Router history 모드를 쓰므로, 정적 호스팅에서 `/about`, `/categories` 를 새로고침해도 `index.html` 로 돌아가도록 SPA fallback 을 설정하세요.
(Netlify: `public/_redirects` 에 `/* /index.html 200`, Vercel: rewrites, GitHub Pages: `404.html` 복사 또는 `createWebHashHistory` 로 변경)
