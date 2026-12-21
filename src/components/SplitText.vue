<script setup lang="ts">
/**
 * Vue Bits 의 BlurText / SplitText 감성을 참고한 글자 단위 등장 애니메이션
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap, prefersReducedMotion } from '@/animations/gsap'
import { introDelay } from '@/animations/loader'

const props = withDefaults(defineProps<{ text: string; tag?: string; delay?: number; stagger?: number }>(), {
  tag: 'span',
  delay: 0,
  stagger: 0.04,
})

const rootRef = ref<HTMLElement | null>(null)
const chars = computed(() => Array.from(props.text))
let tween: gsap.core.Tween | null = null

onMounted(() => {
  if (!rootRef.value || prefersReducedMotion()) return
  tween = gsap.from(rootRef.value.querySelectorAll('[data-char]'), {
    yPercent: 80,
    autoAlpha: 0,
    filter: 'blur(12px)',
    duration: 0.9,
    ease: 'expo.out',
    stagger: props.stagger,
    delay: props.delay + introDelay(),
  })
})
onBeforeUnmount(() => tween?.revert())
</script>

<template>
  <component :is="tag" ref="rootRef" :aria-label="text">
    <span
      v-for="(ch, i) in chars"
      :key="i"
      data-char
      aria-hidden="true"
      class="inline-block will-change-transform"
      >{{ ch === ' ' ? '\u00A0' : ch }}</span
    >
  </component>
</template>
