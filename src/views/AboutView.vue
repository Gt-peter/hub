<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import SplitText from '@/components/SplitText.vue'
import { gsap } from '@/animations/gsap'
import { registry } from '@/animations/registry'

const rootRef = ref<HTMLElement | null>(null)
let ctx: gsap.Context | null = null

const stack = [
  { name: 'Vue 3', desc: 'Composition API · <script setup lang="ts">' },
  { name: 'Vite', desc: '빠른 개발 서버와 번들링' },
  { name: 'TypeScript', desc: 'Project 인터페이스로 데이터 규격 고정' },
  { name: 'Vue Router', desc: '홈 / 소개 / 카테고리 3개 라우트' },
  { name: 'GSAP + ScrollTrigger', desc: '스크롤 등장 · 클릭 전환 · 커서 · 물결 · 밤벚꽃 파티클' },
  { name: 'Tailwind CSS', desc: '커스텀 네온 글로우 유틸리티' },
  { name: 'Playwright', desc: 'npm run capture 로 썸네일 자동 촬영' },
]

const tree = `src/
├── data/projects.json        ← 여기만 수정
├── types/project.ts
├── animations/
│   ├── registry.ts           ← animation_id → { scrollEnter, clickLoad }
│   ├── loader.ts             ← 엔소 링 첫 로딩 화면
│   └── effects/
│       ├── neonSlideWarp.ts
│       └── cyberFlipTransition.ts
├── components/  AppHeader · CustomCursor · ProjectCard · SakuraParticles
├── views/       Home · About · Category
└── App.vue                   ← 레이아웃 · 벚꽃 배경 · 커서 · BFCache 복구`

const sample = `{
  "id": "my-new-app",
  "title": "My New App",
  "url": "https://my-new-app.example.com",
  "description": "한 줄 설명",
  "startDate": "2026-12-01",
  "deployDate": null,
  "category": "Web App",
  "thumbnail": "/thumbnails/my-new-app.png",
  "animation_id": "cyber-flip"
}`

const animationIds = Object.keys(registry)

onMounted(() => {
  ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 40,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })
    gsap.from('[data-stack]', {
      y: 24,
      autoAlpha: 0,
      stagger: 0.06,
      duration: 0.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: '[data-stack-grid]', start: 'top 85%', once: true },
    })
  }, rootRef.value!)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="rootRef" class="mx-auto max-w-5xl space-y-20 px-4 pb-32 pt-16 sm:px-6">
    <header>
      <p class="font-mono-cyber text-xs tracking-[0.4em] text-neon/70">ABOUT THIS HUB</p>
      <h1 class="mt-3 font-serif-yozakura text-4xl font-bold tracking-wider text-slate-100 yozakura-title sm:text-6xl">
        <SplitText text="프로젝트 소개" class="neon-text-strong" :stagger="0.06" />
      </h1>
    </header>

    <section data-reveal class="rounded-2xl neon-glass neon-border p-6 sm:p-10">
      <h2 class="mb-4 font-serif-yozakura text-2xl font-semibold tracking-wider text-neon-soft yozakura-title">01 · WHY</h2>
      <p class="leading-loose text-slate-300">
        여러 곳에 흩어져 배포된 웹 프로젝트를 한 화면에서 시간순으로 보여주기 위한 허브입니다. 핵심은 확장성입니다.
        새 프로젝트를 추가할 때 UI나 로직 코드는 건드리지 않고
        <code class="rounded bg-neon/10 px-1.5 py-0.5 font-mono-cyber text-neon-soft">src/data/projects.json</code>
        에 항목 하나만 추가하면, 배포일 기준 정렬과 카드 렌더링, 카테고리 분류, 그리고 등장·클릭 이중 애니메이션이 자동으로
        적용됩니다.
      </p>
    </section>

    <section data-reveal>
      <h2 class="mb-6 font-serif-yozakura text-2xl font-semibold tracking-wider text-neon-soft yozakura-title">02 · TECH STACK</h2>
      <div data-stack-grid class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="item in stack"
          :key="item.name"
          data-stack
          data-cursor-hover
          class="rounded-xl neon-glass neon-border p-5 transition duration-300 hover:-translate-y-1 hover:neon-border-strong"
        >
          <div class="font-serif-yozakura text-lg font-semibold tracking-wider text-slate-100 yozakura-title">{{ item.name }}</div>
          <div class="mt-2 text-sm text-slate-400">{{ item.desc }}</div>
        </div>
      </div>
    </section>

    <section data-reveal class="grid gap-6 lg:grid-cols-2">
      <div>
        <h2 class="mb-6 font-serif-yozakura text-2xl font-semibold tracking-wider text-neon-soft yozakura-title">03 · ARCHITECTURE</h2>
        <pre
          class="overflow-x-auto rounded-xl neon-glass neon-border p-5 font-mono-cyber text-[12px] leading-relaxed text-neon-soft/90"
        >{{ tree }}</pre>
      </div>
      <div>
        <h2 class="mb-6 font-serif-yozakura text-2xl font-semibold tracking-wider text-neon-soft yozakura-title">04 · ADD A PROJECT</h2>
        <pre
          class="overflow-x-auto rounded-xl neon-glass neon-border p-5 font-mono-cyber text-[12px] leading-relaxed text-slate-300"
        >{{ sample }}</pre>
        <p class="mt-4 text-sm leading-relaxed text-slate-400">
          <code class="text-neon-soft">deployDate</code> 가 <code class="text-neon-soft">null</code> 이면 "배포 예정"으로
          최상단에 놓입니다. 사용 가능한 <code class="text-neon-soft">animation_id</code>:
          <span v-for="id in animationIds" :key="id" class="ml-1 rounded bg-neon/10 px-1.5 py-0.5 font-mono-cyber text-neon-cyan">{{ id }}</span>
          (그 외 값은 기본 슬라이드로 대체)
        </p>
      </div>
    </section>

    <section data-reveal class="rounded-2xl neon-glass neon-border p-6 sm:p-10">
      <h2 class="mb-4 font-serif-yozakura text-2xl font-semibold tracking-wider text-neon-soft yozakura-title">05 · DUAL ANIMATION</h2>
      <ul class="space-y-3 text-slate-300">
        <li>
          <span class="font-mono-cyber text-neon-cyan">scrollEnter(el, direction)</span> — 스크롤로 카드가 나타날 때. 데스크톱은
          중앙 축 기준 좌·우 교차, 모바일은 아래에서 위로.
        </li>
        <li>
          <span class="font-mono-cyber text-neon-cyan">clickLoad(el, onComplete)</span> — 카드를 클릭했을 때. 전환 연출이 끝나면
          배포 URL로 이동합니다.
        </li>
        <li>
          브라우저 뒤로가기로 돌아오면 <span class="font-mono-cyber text-neon-cyan">pageshow</span> 이벤트에서 카드 상태와
          ScrollTrigger를 초기화합니다.
        </li>
      </ul>
    </section>
  </div>
</template>
