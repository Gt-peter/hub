<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { gsap } from '@/animations/gsap'

const links = [
  { to: '/', label: '홈', en: 'HOME' },
  { to: '/about', label: '프로젝트 소개', en: 'ABOUT' },
  { to: '/categories', label: '카테고리 별 프로젝트', en: 'CATEGORIES' },
] as const

const route = useRoute()
const navRef = ref<HTMLElement | null>(null)
const indicatorRef = ref<HTMLElement | null>(null)
const scrolled = ref(false)

const isActive = (to: string) => (to === '/' ? route.path === '/' : route.path.startsWith(to))

/** 활성 탭 아래로 네온 인디케이터를 미끄러지듯 이동 */
function moveIndicator(immediate = false) {
  const nav = navRef.value
  const bar = indicatorRef.value
  if (!nav || !bar) return
  const active = nav.querySelector<HTMLElement>('[data-active="true"]')
  if (!active) return gsap.to(bar, { autoAlpha: 0, duration: 0.2 })
  const navBox = nav.getBoundingClientRect()
  const box = active.getBoundingClientRect()
  gsap.to(bar, {
    x: box.left - navBox.left,
    width: box.width,
    autoAlpha: 1,
    duration: immediate ? 0 : 0.5,
    ease: 'expo.out',
  })
}

const onScroll = () => (scrolled.value = window.scrollY > 8)
const onResize = () => moveIndicator(true)

watch(
  () => route.path,
  async () => {
    await nextTick()
    moveIndicator()
  },
)

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  // 웹폰트 로드 후 폭이 바뀌므로 한 번 더 보정
  document.fonts?.ready.then(() => moveIndicator(true))
  moveIndicator(true)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <header
    class="neon-glass sticky top-0 z-50 border-b transition-[border-color,box-shadow] duration-300"
    :class="
      scrolled
        ? 'border-neon/30 shadow-[0_8px_32px_-12px_rgba(56,189,248,0.3)]'
        : 'border-neon/10'
    "
  >
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
      <RouterLink to="/" class="group flex shrink-0 items-center gap-2" aria-label="NEON HUB 홈">
        <span
          class="grid h-8 w-8 place-items-center rounded-full neon-border font-bubble text-base font-semibold text-neon-cyan transition group-hover:neon-border-strong"
          >N</span
        >
        <span class="hidden font-round text-xl font-bold tracking-[0.15em] neon-text sm:inline">NEON HUB</span>
      </RouterLink>

      <nav ref="navRef" class="relative flex items-center gap-1 sm:gap-2" aria-label="주 메뉴">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :data-active="isActive(link.to)"
          class="relative rounded-full px-2.5 py-2 font-round text-xs font-bold tracking-wide transition-colors sm:px-4 sm:text-sm"
          :class="isActive(link.to) ? 'neon-text' : 'text-slate-400 hover:text-neon-soft'"
        >
          <span class="hidden font-meta text-[10px] font-bold tracking-[0.25em] text-neon/50 sm:block">{{
            link.en
          }}</span>
          {{ link.label }}
        </RouterLink>
        <span
          ref="indicatorRef"
          class="neon-line pointer-events-none absolute -bottom-[13px] left-0 h-[2px] w-0 rounded-full opacity-0"
          aria-hidden="true"
        />
      </nav>
    </div>
  </header>
</template>
