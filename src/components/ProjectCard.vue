<script setup lang="ts">
/**
 * 개별 프로젝트 카드
 *  - 밤바다 수면 위에 떠 있는 둥근 반투명 유리 카드 (rounded-3xl · backdrop-blur-md · bg-sky-950/30 · border-sky-400/30)
 *  - 호버 시 마우스 위치에서 달빛이 비치듯 은은한 파랑 네온 글로우가 퍼짐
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
    class="project-card group relative block overflow-hidden rounded-3xl border border-sky-400/30 bg-sky-950/30 backdrop-blur-md transition-[border-color,box-shadow,transform] duration-500 hover:border-sky-300/60 focus-visible:border-sky-300/70 focus-visible:outline-none"
    :aria-label="`${project.title} 사이트로 이동`"
    @click="onClick"
    @pointermove="onPointerMove"
  >
    <!-- 달빛 스포트라이트 -->
    <span
      class="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      style="
        background:
          radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(186, 230, 253, 0.14), transparent 55%),
          radial-gradient(480px circle at var(--mx, 50%) var(--my, 50%), rgba(56, 189, 248, 0.1), transparent 60%);
      "
      aria-hidden="true"
    />

    <!-- 썸네일 -->
    <div class="relative m-2 aspect-[16/9] overflow-hidden rounded-[1.25rem] bg-abyss">
      <img
        v-if="hasThumb"
        :src="project.thumbnail!"
        :alt="`${project.title} 미리보기`"
        loading="lazy"
        class="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
        @error="thumbFailed = true"
      />
      <!-- 초승달 밤바다 플레이스홀더 -->
      <div v-else class="placeholder relative grid h-full w-full place-items-center">
        <span class="mini-moon absolute right-[14%] top-[16%]" aria-hidden="true" />
        <span class="mini-sea absolute inset-x-0 bottom-0 h-[34%]" aria-hidden="true" />
        <span class="relative font-bubble text-6xl font-semibold tracking-wide neon-text-strong">{{ initials }}</span>
        <span class="absolute bottom-3 left-4 font-meta text-[10px] font-bold tracking-[0.3em] text-neon/70">✦ PREVIEW</span>
      </div>
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/70 via-transparent to-transparent" />

      <span
        class="absolute top-3 rounded-full border border-sky-400/40 bg-void/60 px-3 py-1 font-meta text-[11px] font-bold tracking-wider text-neon-soft backdrop-blur transition-colors duration-300 group-hover:border-sky-200/70 group-hover:text-star"
        :class="side === 'right' ? 'left-3' : 'right-3'"
        >{{ project.category }}</span
      >
      <span
        v-if="isUpcoming"
        class="absolute top-3 animate-pulse rounded-full border border-neon-cyan/70 bg-neon-cyan/10 px-3 py-1 font-meta text-[11px] font-bold tracking-wider text-neon-cyan backdrop-blur"
        :class="side === 'right' ? 'right-3' : 'left-3'"
        >COMING SOON</span
      >
    </div>

    <!-- 본문 -->
    <div class="relative z-20 space-y-3 px-5 pb-5 pt-3 sm:px-6 sm:pb-6">
      <div class="flex items-start justify-between gap-3">
        <h3 class="font-round text-2xl font-bold tracking-wide text-slate-100 moon-glow transition-colors group-hover:text-neon-soft">
          {{ project.title }}
        </h3>
        <span
          class="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-sky-400/30 text-neon-soft transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-sky-200 group-hover:text-star group-hover:shadow-[0_0_16px_rgba(56,189,248,0.6)]"
          aria-hidden="true"
          >↗</span
        >
      </div>
      <p class="font-body text-sm leading-relaxed text-slate-400">{{ project.description }}</p>
      <dl class="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-sky-400/10 pt-3 font-meta text-[12px] tabular-nums text-slate-500">
        <div class="flex gap-1.5">
          <dt class="font-bold text-neon/70">START</dt>
          <dd>{{ formatDate(project.startDate) }}</dd>
        </div>
        <div class="flex gap-1.5">
          <dt class="font-bold text-neon/70">DEPLOY</dt>
          <dd :class="isUpcoming ? 'text-neon-cyan' : 'text-slate-300'">{{ formatDate(project.deployDate) }}</dd>
        </div>
        <div class="ml-auto truncate text-slate-600">{{ host }}</div>
      </dl>
    </div>
  </a>
</template>

<style scoped>
/* 호버 시 달빛이 비치듯 은은한 파랑 네온 글로우가 퍼짐 */
.project-card {
  box-shadow:
    0 10px 40px -18px rgb(2 6 23 / 0.9),
    0 0 0 rgb(56 189 248 / 0);
}
.project-card:hover,
.project-card:focus-visible {
  box-shadow:
    0 18px 50px -20px rgb(2 6 23 / 0.9),
    0 0 28px rgb(56 189 248 / 0.28),
    0 0 70px rgb(125 211 252 / 0.14);
}

.placeholder {
  background:
    radial-gradient(circle at 80% 22%, rgb(125 211 252 / 0.18), transparent 30%),
    linear-gradient(180deg, #020617 0%, #06142e 66%, #071327 100%);
}
.mini-moon {
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  background: radial-gradient(circle at 35% 40%, #f8fafc, #bae6fd 55%, #7dd3fc);
  box-shadow: 0 0 18px rgb(56 189 248 / 0.6);
  mask-image: radial-gradient(circle at 72% 32%, transparent 52%, #000 54%);
}
.mini-sea {
  background:
    repeating-radial-gradient(ellipse 140% 40% at 50% 120%, transparent 0 7px, rgb(125 211 252 / 0.12) 7px 8px),
    linear-gradient(180deg, rgb(7 26 52 / 0.6), rgb(3 12 30 / 0.9));
  border-top: 1px solid rgb(186 230 253 / 0.18);
}
</style>
