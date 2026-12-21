<script setup lang="ts">
/**
 * 홈: 배포일 최신순 타임라인
 *  - 데스크톱: 중앙 축 기준 짝수 인덱스는 왼쪽(왼→오), 홀수 인덱스는 오른쪽(오→왼)에서 등장
 *  - 모바일: 한 줄로 쌓이며 아래→위 등장
 *  - 실제 등장 연출은 animation_id 로 registry 에서 조회
 *  - 중앙 축: 달빛을 머금은 벚나무 가지(SVG)가 스크롤에 맞춰 위에서 아래로 그려지고,
 *    각 프로젝트 지점에는 벚꽃 노드가 피어난다
 */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ProjectCard from '@/components/ProjectCard.vue'
import SplitText from '@/components/SplitText.vue'
import { gsap, ScrollTrigger } from '@/animations/gsap'
import { getAnimation } from '@/animations/registry'
import { formatDate, useProjects } from '@/composables/useProjects'
import type { EnterDirection } from '@/types/project'

const { projects, categories } = useProjects()
const latest = projects.find((p) => p.deployDate) ?? null

const listRef = ref<HTMLElement | null>(null)
const axisRef = ref<HTMLElement | null>(null)
/** 벚나무 가지 실루엣 (viewBox 0 0 40 1000, 세로로 늘어나도 자연스러운 완만한 굴곡) */
const BRANCH_PATH = 'M20 0 C 25.2 33, 15.5 67, 20 100 C 14.0 133, 24.8 167, 20 200 C 24.3 233, 14.0 267, 20 300 C 11.4 333, 28.0 367, 20 400 C 27.8 433, 14.9 467, 20 500 C 13.3 533, 25.4 567, 20 600 C 24.9 633, 15.5 667, 20 700 C 14.9 733, 28.6 767, 20 800 C 28.1 833, 12.0 867, 20 900 C 12.0 933, 25.0 967, 20 1000'
let mm: gsap.MatchMedia | null = null

const sideOf = (index: number): 'left' | 'right' => (index % 2 === 0 ? 'left' : 'right')

function setupAnimations() {
  const list = listRef.value
  if (!list) return
  mm = gsap.matchMedia()

  const run = (isDesktop: boolean) => {
    const cards = list.querySelectorAll<HTMLElement>('[data-project-card]')
    cards.forEach((card, index) => {
      const project = projects[index]
      if (!project) return
      const direction: EnterDirection = isDesktop ? sideOf(index) : 'up'
      getAnimation(project.animation_id).scrollEnter(card, direction)
    })

    // 타임라인 노드: 벚꽃이 회전하며 피어남
    list.querySelectorAll<HTMLElement>('[data-node]').forEach((node) => {
      gsap.from(node, {
        scale: 0,
        rotation: -120,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'back.out(2.2)',
        scrollTrigger: { trigger: node, start: 'top 85%', once: true },
      })
    })

    // 벚나무 가지가 스크롤에 맞춰 위에서 아래로 그려짐
    if (axisRef.value) {
      gsap.fromTo(
        axisRef.value,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: { trigger: list, start: 'top 75%', end: 'bottom 75%', scrub: 0.6 },
        },
      )
    }
  }

  mm.add('(min-width: 768px)', () => run(true))
  mm.add('(max-width: 767.98px)', () => run(false))
}

onMounted(async () => {
  await nextTick()
  setupAnimations()
  // 이미지/폰트 로드 후 트리거 위치 재계산
  document.fonts?.ready.then(() => ScrollTrigger.refresh())
})
onBeforeUnmount(() => mm?.revert())
</script>

<template>
  <div>
    <!-- HERO -->
    <section class="relative overflow-hidden">
      <div class="cyber-grid pointer-events-none absolute inset-0" />
      <!-- 봄밤의 달 -->
      <div class="hero-moon pointer-events-none absolute right-[8%] top-10 h-24 w-24 sm:h-36 sm:w-36" aria-hidden="true" />
      <div class="relative mx-auto max-w-6xl px-4 pb-16 pt-20 text-center sm:px-6 sm:pt-28">
        <p class="mb-5 font-mono-cyber text-xs tracking-[0.4em] text-neon/70">
          PORTFOLIO &amp; PROJECT HUB · <span class="font-serif-yozakura text-sm tracking-[0.3em] sakura-text">夜桜</span> · v2
        </p>
        <h1 class="font-serif-yozakura text-5xl font-bold leading-tight tracking-wider yozakura-title sm:text-7xl md:text-8xl">
          <SplitText text="NEON" class="neon-text-strong" />
          <SplitText text=" PROJECT HUB" class="text-slate-100" :delay="0.2" />
        </h1>
        <p class="mt-4 font-serif-yozakura text-lg font-bold tracking-[0.5em] sakura-text sm:text-xl" lang="ja">
          夜桜のプロジェクト・ハブ
        </p>
        <p class="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
          배포한 웹 프로젝트를 한곳에 모았습니다. 카드를 클릭하면 전환 애니메이션과 함께 해당 사이트로 이동합니다.
        </p>

        <div class="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-3 sm:gap-4">
          <div class="rounded-xl neon-glass neon-border px-3 py-4">
            <div class="font-serif-yozakura text-3xl font-bold tracking-wider neon-text sm:text-4xl">{{ projects.length }}</div>
            <div class="mt-1 font-mono-cyber text-[10px] tracking-widest text-slate-500">PROJECTS</div>
          </div>
          <RouterLink to="/categories" class="rounded-xl neon-glass neon-border px-3 py-4 transition hover:neon-border-strong">
            <div class="font-serif-yozakura text-3xl font-bold tracking-wider neon-text sm:text-4xl">{{ categories.length }}</div>
            <div class="mt-1 font-mono-cyber text-[10px] tracking-widest text-slate-500">CATEGORIES</div>
          </RouterLink>
          <div class="rounded-xl neon-glass neon-border px-3 py-4">
            <div class="font-mono-cyber text-sm font-semibold leading-9 neon-text sm:text-lg sm:leading-10">
              {{ latest ? formatDate(latest.deployDate) : '—' }}
            </div>
            <div class="mt-1 font-mono-cyber text-[10px] tracking-widest text-slate-500">LATEST DEPLOY</div>
          </div>
        </div>

        <div class="mt-14 flex flex-col items-center gap-2 font-mono-cyber text-[10px] tracking-[0.3em] text-neon/50">
          SCROLL
          <span class="h-10 w-px animate-pulse bg-gradient-to-b from-neon-soft via-sakura-soft/60 to-transparent" />
        </div>
      </div>
    </section>

    <!-- TIMELINE -->
    <section class="mx-auto max-w-6xl px-4 pb-32 sm:px-6" aria-label="프로젝트 타임라인">
      <div ref="listRef" class="relative">
        <!-- 중앙 축: 달빛 벚나무 가지 -->
        <div
          class="pointer-events-none absolute bottom-0 left-4 top-0 w-10 -translate-x-1/2 md:left-1/2"
          aria-hidden="true"
        >
          <!-- 아직 그려지지 않은 가지의 희미한 자국 -->
          <svg class="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 40 1000" preserveAspectRatio="none">
            <path :d="BRANCH_PATH" class="branch-track" vector-effect="non-scaling-stroke" />
          </svg>
          <!-- 스크롤로 그려지는 가지 -->
          <div ref="axisRef" class="absolute inset-0">
            <svg class="h-full w-full overflow-visible" viewBox="0 0 40 1000" preserveAspectRatio="none">
              <path :d="BRANCH_PATH" class="branch-glow" vector-effect="non-scaling-stroke" />
              <path :d="BRANCH_PATH" class="branch-sakura" vector-effect="non-scaling-stroke" />
              <path :d="BRANCH_PATH" class="branch-core" vector-effect="non-scaling-stroke" />
            </svg>
          </div>
        </div>

        <ol class="space-y-16 md:space-y-24">
          <li
            v-for="(project, index) in projects"
            :key="project.id"
            class="relative grid grid-cols-1 pl-12 md:grid-cols-2 md:gap-16 md:pl-0"
          >
            <!-- 축 위의 벚꽃 노드 + 날짜 -->
            <div class="absolute left-4 top-6 z-10 -translate-x-1/2 md:left-1/2" aria-hidden="true">
              <svg data-node class="blossom block h-7 w-7 overflow-visible" viewBox="-12 -12 24 24">
                <g>
                  <path
                    v-for="k in 5"
                    :key="k"
                    :transform="`rotate(${k * 72})`"
                    d="M0 -1.5 C -4.5 -4, -4.5 -9.5, -1.4 -11 L 0 -9.4 L 1.4 -11 C 4.5 -9.5, 4.5 -4, 0 -1.5 Z"
                    :class="project.deployDate ? 'fill-sakura-soft/85' : 'fill-neon-soft/85'"
                  />
                </g>
                <circle r="2.2" class="fill-white" />
              </svg>
            </div>
            <div
              class="mb-3 font-mono-cyber text-xs tracking-widest md:absolute md:top-7 md:mb-0"
              :class="[
                sideOf(index) === 'left' ? 'md:left-[calc(50%+2rem)]' : 'md:right-[calc(50%+2rem)] md:text-right',
                project.deployDate ? 'text-neon/70' : 'text-sakura-soft',
              ]"
            >
              {{ project.deployDate ? `DEPLOYED · ${formatDate(project.deployDate)}` : 'UPCOMING · 배포 예정' }}
            </div>

            <div :class="sideOf(index) === 'left' ? 'md:col-start-1' : 'md:col-start-2'">
              <ProjectCard :project="project" :side="sideOf(index)" />
            </div>
          </li>
        </ol>

        <p v-if="projects.length === 0" class="py-24 text-center text-slate-500">
          아직 등록된 프로젝트가 없습니다. <code class="text-neon-soft">src/data/projects.json</code> 에 추가해 주세요.
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.branch-track {
  fill: none;
  stroke: rgb(125 211 252 / 0.1);
  stroke-width: 1.5px;
}
.branch-glow {
  fill: none;
  stroke: rgb(56 189 248 / 0.35);
  stroke-width: 7px;
  stroke-linecap: round;
  filter: blur(4px);
}
.branch-sakura {
  fill: none;
  stroke: rgb(244 114 182 / 0.35);
  stroke-width: 3px;
  stroke-linecap: round;
  filter: blur(2px);
}
.branch-core {
  fill: none;
  stroke: #bae6fd;
  stroke-width: 1.6px;
  stroke-linecap: round;
  filter: drop-shadow(0 0 3px #38bdf8);
}
.blossom {
  filter: drop-shadow(0 0 6px rgb(244 114 182 / 0.8)) drop-shadow(0 0 14px rgb(56 189 248 / 0.45));
}
.hero-moon {
  border-radius: 9999px;
  background: radial-gradient(circle at 38% 36%, #f0f9ff 0%, #bae6fd 30%, #7dd3fc 52%, rgb(56 189 248 / 0) 72%);
  box-shadow:
    0 0 60px rgb(125 211 252 / 0.35),
    0 0 140px rgb(56 189 248 / 0.18);
  opacity: 0.75;
  /* 초승달처럼 한쪽을 밤하늘로 가림 */
  mask-image: radial-gradient(circle at 72% 30%, transparent 46%, #000 48%);
}
</style>
