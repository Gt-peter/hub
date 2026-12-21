<script setup lang="ts">
/**
 * 카테고리별 프로젝트
 *  - projects.json 의 category 값을 자동 추출해 탭 생성 (?c=카테고리 로 URL 동기화)
 *  - 필터 결과는 동일한 deployDate 내림차순 유지
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProjectCard from '@/components/ProjectCard.vue'
import { gsap } from '@/animations/gsap'
import { getAnimation } from '@/animations/registry'
import { useProjects } from '@/composables/useProjects'

const ALL = '__all__'
const { projects, categories, countBy } = useProjects()
const route = useRoute()
const router = useRouter()

const active = computed<string>(() => {
  const c = route.query.c
  return typeof c === 'string' && categories.includes(c) ? c : ALL
})
const filtered = computed(() => (active.value === ALL ? projects : projects.filter((p) => p.category === active.value)))

const tabs = computed(() => [
  { key: ALL, label: 'All', count: projects.length },
  ...categories.map((c) => ({ key: c, label: c, count: countBy(c) })),
])

function select(key: string) {
  router.replace({ query: key === ALL ? {} : { c: key } })
}

const gridRef = ref<HTMLElement | null>(null)
let ctx: gsap.Context | null = null

function animateGrid() {
  ctx?.revert()
  const grid = gridRef.value
  if (!grid) return
  ctx = gsap.context(() => {
    grid.querySelectorAll<HTMLElement>('[data-project-card]').forEach((card, i) => {
      const project = filtered.value[i]
      if (!project) return
      getAnimation(project.animation_id).scrollEnter(card, i % 2 === 0 ? 'left' : 'right')
    })
  }, grid)
}

watch(active, async () => {
  await nextTick()
  animateGrid()
})
onMounted(async () => {
  await nextTick()
  animateGrid()
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 pb-32 pt-16 sm:px-6">
    <header class="mb-10">
      <p class="font-mono-cyber text-xs tracking-[0.4em] text-neon/70">FILTER BY CATEGORY</p>
      <h1 class="mt-3 font-serif-yozakura text-4xl font-bold tracking-wider text-slate-100 yozakura-title sm:text-6xl">
        카테고리 별 <span class="neon-text-strong">프로젝트</span>
      </h1>
    </header>

    <div class="mb-12 flex flex-wrap gap-2" role="tablist" aria-label="카테고리">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        role="tab"
        :aria-selected="active === tab.key"
        class="flex items-center gap-2 rounded-full px-4 py-2 font-sans-clean text-sm font-medium transition-all duration-300"
        :class="
          active === tab.key
            ? 'neon-border-strong bg-neon/10 neon-text'
            : 'border border-neon/15 text-slate-400 hover:border-neon/40 hover:text-neon-soft'
        "
        @click="select(tab.key)"
      >
        {{ tab.label }}
        <span
          class="rounded-full px-1.5 font-mono-cyber text-[11px]"
          :class="active === tab.key ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-white/5 text-slate-500'"
          >{{ tab.count }}</span
        >
      </button>
    </div>

    <div ref="gridRef" :key="active" class="grid grid-cols-1 gap-8 md:grid-cols-2">
      <ProjectCard
        v-for="(project, i) in filtered"
        :key="project.id"
        :project="project"
        :side="i % 2 === 0 ? 'left' : 'right'"
      />
    </div>

    <p v-if="filtered.length === 0" class="py-24 text-center text-slate-500">이 카테고리에는 아직 프로젝트가 없습니다.</p>
  </div>
</template>
