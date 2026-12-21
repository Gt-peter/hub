<script setup lang="ts">
/**
 * 개별 프로젝트 카드
 *  - 쇼지(障子) 격자 창살 · 족자(掛軸) 현판을 현대적으로 재해석한 반투명 글래스 카드
 *    (위/아래 족자 축 바, 은은한 창살 격자, 모서리 쿠미코 장식, 연한 파랑 네온 테두리 발광)
 *  - 마우스 위치를 따라다니는 달빛 + 벚꽃빛 스포트라이트, 호버 포인트는 벚꽃 핑크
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
    class="project-card group relative block overflow-hidden rounded-xl neon-glass neon-border transition-[border-color,box-shadow] duration-300 hover:neon-border-strong focus-visible:outline-none focus-visible:neon-border-strong"
    :aria-label="`${project.title} 사이트로 이동`"
    @click="onClick"
    @pointermove="onPointerMove"
  >
    <!-- 족자 축(위/아래 가로 바) -->
    <span class="scroll-rod top-0" aria-hidden="true" />
    <span class="scroll-rod bottom-0" aria-hidden="true" />

    <!-- 모서리 쿠미코 장식 -->
    <span class="kumiko left-2 top-2 border-l border-t" aria-hidden="true" />
    <span class="kumiko right-2 top-2 border-r border-t" aria-hidden="true" />
    <span class="kumiko bottom-2 left-2 border-b border-l" aria-hidden="true" />
    <span class="kumiko bottom-2 right-2 border-b border-r" aria-hidden="true" />

    <!-- 스포트라이트 (달빛 중심 + 벚꽃빛 번짐) -->
    <span
      class="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      style="
        background:
          radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(125, 211, 252, 0.16), transparent 50%),
          radial-gradient(460px circle at var(--mx, 50%) var(--my, 50%), rgba(244, 114, 182, 0.08), transparent 55%);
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
      <!-- 쇼지 + 달빛 플레이스홀더 -->
      <div v-else class="placeholder relative grid h-full w-full place-items-center">
        <div class="shoji-lattice absolute inset-0" />
        <span class="relative font-serif-yozakura text-6xl font-bold tracking-widest neon-text-strong">{{ initials }}</span>
        <span class="absolute bottom-3 left-4 font-mono-cyber text-[10px] tracking-[0.3em] text-neon/60"><span class="font-serif-yozakura text-[12px] tracking-[0.3em] text-sakura-soft/70" lang="ja">月明かり</span> · PREVIEW</span>
      </div>
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent" />

      <span
        class="absolute top-3 rounded-full border border-neon/40 bg-void/70 px-3 py-1 font-mono-cyber text-[11px] tracking-wider text-neon-soft backdrop-blur transition-colors duration-300 group-hover:border-sakura-soft/60 group-hover:text-sakura-soft"
        :class="side === 'right' ? 'left-3' : 'right-3'"
        >{{ project.category }}</span
      >
      <span
        v-if="isUpcoming"
        class="absolute top-3 animate-pulse rounded-full border border-sakura/70 bg-sakura/10 px-3 py-1 font-mono-cyber text-[11px] font-semibold tracking-wider text-sakura-soft backdrop-blur"
        :class="side === 'right' ? 'right-3' : 'left-3'"
        >COMING SOON</span
      >
    </div>

    <!-- 본문 (은은한 쇼지 창살 위) -->
    <div class="relative z-20 space-y-3 p-5 sm:p-6">
      <div class="shoji-lattice shoji-lattice--body pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div class="flex items-start justify-between gap-3">
        <h3 class="font-serif-yozakura text-2xl font-semibold tracking-wider text-slate-100 yozakura-title transition group-hover:text-neon-soft">
          {{ project.title }}
        </h3>
        <span
          class="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-neon/30 text-neon-soft transition duration-300 group-hover:translate-x-1 group-hover:border-sakura-soft group-hover:text-sakura-soft group-hover:shadow-[0_0_16px_rgba(244,114,182,0.6)]"
          aria-hidden="true"
          >↗</span
        >
      </div>
      <p class="font-sans-clean text-sm leading-relaxed text-slate-400">{{ project.description }}</p>
      <dl class="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-neon/10 pt-3 font-mono-cyber text-[11px] text-slate-500">
        <div class="flex gap-1.5">
          <dt class="text-neon/60">START</dt>
          <dd>{{ formatDate(project.startDate) }}</dd>
        </div>
        <div class="flex gap-1.5">
          <dt class="text-neon/60">DEPLOY</dt>
          <dd :class="isUpcoming ? 'text-sakura-soft' : 'text-slate-300'">{{ formatDate(project.deployDate) }}</dd>
        </div>
        <div class="ml-auto truncate text-slate-600">{{ host }}</div>
      </dl>
    </div>
  </a>
</template>

<style scoped>
.placeholder {
  background:
    radial-gradient(circle at 72% 30%, rgb(186 230 253 / 0.22), transparent 22%),
    radial-gradient(circle at 50% 60%, rgb(56 189 248 / 0.14), transparent 60%),
    radial-gradient(circle at 20% 90%, rgb(244 114 182 / 0.12), transparent 45%),
    linear-gradient(160deg, #0c1326, #060913);
}

/* 쇼지 창살: 가는 세로살 + 간격 넓은 가로살 */
.shoji-lattice {
  background-image:
    linear-gradient(90deg, rgb(125 211 252 / 0.09) 1px, transparent 1px),
    linear-gradient(0deg, rgb(125 211 252 / 0.07) 1px, transparent 1px);
  background-size: 25% 100%, 100% 33.333%;
  mask-image: radial-gradient(ellipse at center, #000 35%, transparent 80%);
}
.shoji-lattice--body {
  opacity: 0.45;
  transition: opacity 0.4s;
}
.group:hover .shoji-lattice--body {
  opacity: 0.9;
}

/* 족자 축: 양 끝 캡이 달린 얇은 네온 바 */
.scroll-rod {
  position: absolute;
  left: 10px;
  right: 10px;
  z-index: 30;
  height: 2px;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, rgb(125 211 252 / 0.7) 12%, rgb(186 230 253 / 0.9) 50%, rgb(125 211 252 / 0.7) 88%, transparent);
  box-shadow: 0 0 10px rgb(56 189 248 / 0.55);
  opacity: 0.55;
  transition:
    opacity 0.3s,
    box-shadow 0.3s;
}
.scroll-rod::before,
.scroll-rod::after {
  content: '';
  position: absolute;
  top: -2px;
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: #bae6fd;
  box-shadow: 0 0 8px #38bdf8;
}
.scroll-rod::before {
  left: 8%;
}
.scroll-rod::after {
  right: 8%;
}
.group:hover .scroll-rod {
  opacity: 1;
  box-shadow:
    0 0 12px rgb(56 189 248 / 0.8),
    0 0 26px rgb(244 114 182 / 0.35);
}

/* 모서리 쿠미코(組子) 장식 */
.kumiko {
  position: absolute;
  z-index: 30;
  width: 12px;
  height: 12px;
  pointer-events: none;
  border-color: rgb(125 211 252 / 0.45);
  transition:
    border-color 0.3s,
    filter 0.3s;
}
.group:hover .kumiko {
  border-color: #fda4af;
  filter: drop-shadow(0 0 4px #f472b6);
}
</style>
