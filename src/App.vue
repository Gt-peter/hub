<script setup lang="ts">
/**
 * 공통 레이아웃
 *  - 밤벚꽃 파티클 배경 / 헤더 / 라우터 뷰 / 푸터 / 커스텀 커서
 *  - BFCache 복구: 외부 사이트로 이동했다가 '뒤로가기'로 돌아오면
 *    clickLoad 로 확대·투명해진 카드와 전환 오버레이가 그대로 얼어 있으므로
 *    pageshow(persisted) 시점에 인라인 스타일과 ScrollTrigger 를 초기화한다.
 */
import { onBeforeUnmount, onMounted } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import CustomCursor from '@/components/CustomCursor.vue'
import SakuraParticles from '@/components/SakuraParticles.vue'
import { gsap, ScrollTrigger } from '@/animations/gsap'
import { removeOverlays } from '@/animations/effects/shared'

function restoreFromBFCache() {
  removeOverlays()

  const cards = gsap.utils.toArray<HTMLElement>('[data-project-card]')
  gsap.killTweensOf(cards)
  // 클릭 전환으로 바뀐 transform / opacity / filter / box-shadow 등을 모두 제거 → 원래 자리에 보이도록
  gsap.set(cards, { clearProps: 'all' })
  gsap.set(cards, { autoAlpha: 1 })

  // 이미 지나간 스크롤 트리거는 완료 상태 유지, 위치만 재계산
  ScrollTrigger.clearScrollMemory?.()
  ScrollTrigger.refresh()
}

const onPageShow = (e: PageTransitionEvent) => {
  if (e.persisted) restoreFromBFCache()
}

onMounted(() => window.addEventListener('pageshow', onPageShow))
onBeforeUnmount(() => window.removeEventListener('pageshow', onPageShow))
</script>

<template>
  <SakuraParticles />
  <div class="relative z-[1] flex min-h-screen flex-col">
    <AppHeader />
    <main class="flex-1">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
    <footer class="border-t border-neon/10 py-8 text-center font-mono-cyber text-[11px] tracking-[0.3em] text-slate-600">
      NEON HUB · <span class="font-serif-yozakura text-[13px] text-sakura-soft/70" lang="ja">夜桜</span> · BUILT WITH VUE 3 + GSAP
    </footer>
    <CustomCursor />
  </div>
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition:
    opacity 0.35s ease,
    filter 0.35s ease,
    transform 0.35s ease;
}
.page-enter-from {
  opacity: 0;
  filter: blur(8px);
  transform: translateY(12px);
}
.page-leave-to {
  opacity: 0;
  filter: blur(8px);
  transform: translateY(-12px);
}
</style>
