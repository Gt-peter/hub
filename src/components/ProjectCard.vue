<script setup lang="ts">
/**
 * 개별 프로젝트 카드
 *  - Vue Bits SpotlightCard 감성: 마우스 위치를 따라다니는 네온 스포트라이트 + 글로우 테두리
 *  - 클릭 시 registry 의 clickLoad 실행 후 onComplete 에서 외부 URL 이동
 *  - Ctrl/Cmd/Shift/휠 클릭은 브라우저 기본 동작(새 탭) 유지
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Project } from '@/types/project'
import { getAnimation } from '@/animations/registry'
import { formatDate } from '@/composables/useProjects'

const props = withDefaults(
  defineProps<{
    project: Project
    /** 타임라인에서 카드가 놓인 쪽 (액센트 정렬용) */
    side?: 'left' | 'right'
  }>(),
  { side: 'left' },
)

const rootRef = ref<HTMLAnchorElement | null>(null)
const isNavigating = ref(false)
const thumbFailed = ref(false)

const hasThumb = computed(() => !!props.project.thumbnail && !thumbFailed.value)
const isUpcoming = computed(() => props.project.deployDate === null)
const host = computed(() => {
  try {
    return new URL(props.project.url).host
  } catch {
    return props.project.url
  }
})
const initials = computed(() =>
  props.project.title
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase(),
)

function onClick(e: MouseEvent) {
  // 새 탭/새 창 열기 의도는 존중
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
  e.preventDefault()
  if (isNavigating.value || !rootRef.value) return
  isNavigating.value = true

  getAnimation(props.project.animation_id).clickLoad(rootRef.value, () => {
    window.location.href = props.project.url
  })
}

function onPointerMove(e: PointerEvent) {
  const el = rootRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}

// BFCache 로 돌아오면 클릭 잠금 해제
const onPageShow = (e: PageTransitionEvent) => {
  if (e.persisted) isNavigating.value = false
}
onMounted(() => window.addEventListener('pageshow', onPageShow))
onBeforeUnmount(() => window.removeEventListener('pageshow', onPageShow))
</script>

<template>
  <a
    ref="rootRef"
    :href="project.url"
    data-project-card
    :data-animation-id="project.animation_id"
    class="project-card group relative block overflow-hidden rounded-2xl neon-glass neon-border transition-[border-color,box-shadow] duration-300 hover:neon-border-strong focus-visible:outline-none focus-visible:neon-border-strong"
    :aria-label="`${project.title} 사이트로 이동`"
    @click="onClick"
    @pointermove="onPointerMove"
  >
    <!-- 스포트라이트 -->
    <span
      class="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      style="
        background: radial-gradient(
          420px circle at var(--mx, 50%) var(--my, 50%),
          rgba(0, 240, 255, 0.14),
          transparent 45%
        );
      "
      aria-hidden="true"
    />

    <!-- 썸네일 -->
    <div class="relative aspect-[16/9] overflow-hidden border-b border-neon/20 bg-abyss">
      <img
        v-if="hasThumb"
        :src="project.thumbnail!"
        :alt="`${project.title} 미리보기`"
        loading="lazy"
        class="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
        @error="thumbFailed = true"
      />
      <!-- 네온 플레이스홀더 -->
      <div v-else class="placeholder relative grid h-full w-full place-items-center">
        <div class="cyber-grid absolute inset-0" />
        <span class="relative font-display text-5xl font-black tracking-widest neon-text-strong">{{ initials }}</span>
        <span class="absolute bottom-3 left-4 font-mono text-[10px] tracking-[0.3em] text-neon/60">NO SIGNAL · PREVIEW</span>
      </div>
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent" />

      <span
        class="absolute top-3 rounded-full border border-neon/40 bg-void/70 px-3 py-1 font-mono text-[11px] tracking-wider text-neon-soft backdrop-blur"
        :class="side === 'right' ? 'left-3' : 'right-3'"
        >{{ project.category }}</span
      >
      <span
        v-if="isUpcoming"
        class="absolute top-3 animate-pulse rounded-full border border-neon-cyan/70 bg-neon-cyan/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-neon-cyan backdrop-blur"
        :class="side === 'right' ? 'right-3' : 'left-3'"
        >COMING SOON</span
      >
    </div>

    <!-- 본문 -->
    <div class="relative z-20 space-y-3 p-5 sm:p-6">
      <div class="flex items-start justify-between gap-3">
        <h3 class="font-display text-xl font-bold tracking-wide text-slate-100 transition group-hover:neon-text">
          {{ project.title }}
        </h3>
        <span
          class="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-neon/30 text-neon-soft transition duration-300 group-hover:translate-x-1 group-hover:border-neon-cyan group-hover:text-neon-cyan group-hover:shadow-[0_0_16px_rgba(0,240,255,0.6)]"
          aria-hidden="true"
          >↗</span
        >
      </div>
      <p class="text-sm leading-relaxed text-slate-400">{{ project.description }}</p>
      <dl class="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-neon/10 pt-3 font-mono text-[11px] text-slate-500">
        <div class="flex gap-1.5">
          <dt class="text-neon/60">START</dt>
          <dd>{{ formatDate(project.startDate) }}</dd>
        </div>
        <div class="flex gap-1.5">
          <dt class="text-neon/60">DEPLOY</dt>
          <dd :class="isUpcoming ? 'text-neon-cyan' : 'text-slate-300'">{{ formatDate(project.deployDate) }}</dd>
        </div>
        <div class="ml-auto truncate text-slate-600">{{ host }}</div>
      </dl>
    </div>
  </a>
</template>

<style scoped>
.placeholder {
  background:
    radial-gradient(circle at 50% 50%, rgb(0 240 255 / 0.18), transparent 60%),
    linear-gradient(135deg, #0a1224, #050a14);
}
</style>
