<script setup lang="ts">
/**
 * 홈: 배포일 최신순 타임라인
 *  - 데스크톱: 중앙 축 기준 짝수 인덱스는 왼쪽(왼→오), 홀수 인덱스는 오른쪽(오→왼)에서 등장
 *  - 모바일: 한 줄로 쌓이며 아래→위 등장
 *  - 실제 등장 연출은 animation_id 로 registry 에서 조회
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

    // 타임라인 노드 점등
    list.querySelectorAll<HTMLElement>('[data-node]').forEach((node) => {
      gsap.from(node, {
        scale: 0,
        autoAlpha: 0,
        duration: 0.6,
        ease: 'back.out(3)',
        scrollTrigger: { trigger: node, start: 'top 85%', once: true },
      })
    })

    // 중앙 축이 스크롤에 맞춰 채워짐
    if (axisRef.value) {
      gsap.fromTo(
        axisRef.value,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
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
      <div class="relative mx-auto max-w-6xl px-4 pb-16 pt-20 text-center sm:px-6 sm:pt-28">
        <p class="mb-5 font-mono text-xs tracking-[0.4em] text-neon/70">PORTFOLIO &amp; PROJECT HUB · v2</p>
        <h1 class="font-display text-4xl font-black leading-tight tracking-wider sm:text-6xl md:text-7xl">
          <SplitText text="NEON" class="neon-text-strong" />
          <SplitText text=" PROJECT HUB" class="text-slate-100" :delay="0.2" />
        </h1>
        <p class="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
          배포한 웹 프로젝트를 한곳에 모았습니다. 카드를 클릭하면 전환 애니메이션과 함께 해당 사이트로 이동합니다.
        </p>

        <div class="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-3 sm:gap-4">
          <div class="rounded-xl neon-glass neon-border px-3 py-4">
            <div class="font-display text-2xl font-bold neon-text sm:text-3xl">{{ projects.length }}</div>
            <div class="mt-1 font-mono text-[10px] tracking-widest text-slate-500">PROJECTS</div>
          </div>
          <RouterLink to="/categories" class="rounded-xl neon-glass neon-border px-3 py-4 transition hover:neon-border-strong">
            <div class="font-display text-2xl font-bold neon-text sm:text-3xl">{{ categories.length }}</div>
            <div class="mt-1 font-mono text-[10px] tracking-widest text-slate-500">CATEGORIES</div>
          </RouterLink>
          <div class="rounded-xl neon-glass neon-border px-3 py-4">
            <div class="font-display text-base font-bold leading-8 neon-text sm:text-xl sm:leading-9">
              {{ latest ? formatDate(latest.deployDate) : '—' }}
            </div>
            <div class="mt-1 font-mono text-[10px] tracking-widest text-slate-500">LATEST DEPLOY</div>
          </div>
        </div>

        <div class="mt-14 flex flex-col items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-neon/50">
          SCROLL
          <span class="h-10 w-px animate-pulse bg-gradient-to-b from-neon-cyan to-transparent" />
        </div>
      </div>
    </section>

    <!-- TIMELINE -->
    <section class="mx-auto max-w-6xl px-4 pb-32 sm:px-6" aria-label="프로젝트 타임라인">
      <div ref="listRef" class="relative">
        <!-- 중앙 축 -->
        <div class="absolute bottom-0 left-4 top-0 w-px bg-neon/10 md:left-1/2 md:-translate-x-1/2" aria-hidden="true">
          <div ref="axisRef" class="h-full w-full bg-gradient-to-b from-neon-cyan via-neon to-neon/0 shadow-[0_0_12px_#00F0FF]" />
        </div>

        <ol class="space-y-16 md:space-y-24">
          <li
            v-for="(project, index) in projects"
            :key="project.id"
            class="relative grid grid-cols-1 pl-12 md:grid-cols-2 md:gap-16 md:pl-0"
          >
            <!-- 축 위의 노드 + 날짜 -->
            <div
              class="absolute left-4 top-8 z-10 -translate-x-1/2 md:left-1/2"
              aria-hidden="true"
            >
              <span
                data-node
                class="block h-4 w-4 rounded-full border-2 border-neon-cyan bg-void shadow-[0_0_14px_#00F0FF,0_0_30px_rgba(56,189,248,0.6)]"
              />
            </div>
            <div
              class="mb-3 font-mono text-xs tracking-widest md:absolute md:top-7 md:mb-0"
              :class="[
                sideOf(index) === 'left' ? 'md:left-[calc(50%+2rem)]' : 'md:right-[calc(50%+2rem)] md:text-right',
                project.deployDate ? 'text-neon/70' : 'text-neon-cyan',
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
