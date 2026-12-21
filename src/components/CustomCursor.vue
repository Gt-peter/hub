<script setup lang="ts">
/**
 * Vue Bits 의 커서 인터랙션 감성을 참고한 네온 커서.
 *  - 점(dot)은 즉시, 링(ring)은 gsap.quickTo 로 부드럽게 지연 추적
 *  - a / button / [data-cursor-hover] 위에서는 링 확대 + 발광 강화
 *  - 클릭(포인터다운) 좌표에서 Canvas + GSAP 불꽃놀이 파티클 폭발
 *  - 터치(정밀 포인터 없음) 환경에서는 커서 추적 비활성화 (불꽃놀이는 유지)
 */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap, prefersReducedMotion } from '@/animations/gsap'

const HOVER_SELECTOR = 'a, button, [role="button"], [data-cursor-hover], input, select, textarea, label'
const COLORS = ['#38BDF8', '#7DD3FC', '#00F0FF', '#E0F7FF', '#FFFFFF']

interface Particle {
  x: number
  y: number
  r: number
  color: string
  alpha: number
  trail: { x: number; y: number }[]
}
interface Ring {
  x: number
  y: number
  r: number
  alpha: number
}

const enabled = ref(false)
const dotRef = ref<HTMLDivElement | null>(null)
const ringRef = ref<HTMLDivElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

const particles = new Set<Particle>()
const rings = new Set<Ring>()
let ctx: CanvasRenderingContext2D | null = null
let dpr = 1
let ticking = false
let hovering = false
let cleanup: (() => void) | null = null

/* ───────── 캔버스 ───────── */
function resizeCanvas() {
  const c = canvasRef.value
  if (!c) return
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  c.width = innerWidth * dpr
  c.height = innerHeight * dpr
  c.style.width = `${innerWidth}px`
  c.style.height = `${innerHeight}px`
  ctx = c.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function draw() {
  if (!ctx) return
  ctx.clearRect(0, 0, innerWidth, innerHeight)
  ctx.globalCompositeOperation = 'lighter'

  for (const ring of rings) {
    ctx.beginPath()
    ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(125, 211, 252, ${ring.alpha})`
    ctx.lineWidth = 1.5
    ctx.shadowBlur = 16
    ctx.shadowColor = '#00F0FF'
    ctx.stroke()
  }

  for (const p of particles) {
    p.trail.push({ x: p.x, y: p.y })
    if (p.trail.length > 6) p.trail.shift()

    // 꼬리
    ctx.beginPath()
    p.trail.forEach((t, i) => (i === 0 ? ctx!.moveTo(t.x, t.y) : ctx!.lineTo(t.x, t.y)))
    ctx.strokeStyle = p.color
    ctx.globalAlpha = p.alpha * 0.5
    ctx.lineWidth = p.r
    ctx.shadowBlur = 0
    ctx.stroke()

    // 머리
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fillStyle = p.color
    ctx.globalAlpha = p.alpha
    ctx.shadowBlur = 12
    ctx.shadowColor = p.color
    ctx.fill()
  }
  ctx.globalAlpha = 1

  if (particles.size === 0 && rings.size === 0) stopTicker()
}

function startTicker() {
  if (ticking) return
  ticking = true
  gsap.ticker.add(draw)
}
function stopTicker() {
  ticking = false
  gsap.ticker.remove(draw)
  ctx?.clearRect(0, 0, innerWidth, innerHeight)
}

/* ───────── 불꽃놀이 ───────── */
function explode(x: number, y: number) {
  const count = gsap.utils.random(12, 20, 1)

  const ring: Ring = { x, y, r: 2, alpha: 0.9 }
  rings.add(ring)
  gsap.to(ring, { r: 46, alpha: 0, duration: 0.6, ease: 'expo.out', onComplete: () => void rings.delete(ring) })

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + gsap.utils.random(-0.25, 0.25)
    const dist = gsap.utils.random(50, 120)
    const p: Particle = {
      x,
      y,
      r: gsap.utils.random(1.4, 3),
      color: COLORS[i % COLORS.length]!,
      alpha: 1,
      trail: [],
    }
    particles.add(p)

    const duration = gsap.utils.random(0.7, 1.1)
    gsap
      .timeline({ onComplete: () => void particles.delete(p) })
      .to(p, { x: x + Math.cos(angle) * dist, duration, ease: 'power3.out' }, 0)
      // 위로 퍼졌다가 중력으로 살짝 떨어지는 느낌
      .to(p, { y: y + Math.sin(angle) * dist + 28, duration, ease: 'power2.out' }, 0)
      .to(p, { alpha: 0, r: 0.4, duration: duration * 0.6, ease: 'power1.in' }, duration * 0.4)
  }
  startTicker()
}

/* ───────── 마운트 ───────── */
onMounted(async () => {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  enabled.value = finePointer
  await nextTick() // v-if 로 커서 요소가 렌더된 뒤 ref 사용
  resizeCanvas()

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 || prefersReducedMotion()) return
    explode(e.clientX, e.clientY)
    if (enabled.value && ringRef.value) {
      gsap.fromTo(ringRef.value, { scale: hovering ? 1.6 : 0.7 }, { scale: hovering ? 2 : 1, duration: 0.4, ease: 'back.out(3)' })
    }
  }
  window.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('resize', resizeCanvas)

  let detachCursor = () => {}
  if (finePointer && dotRef.value && ringRef.value) {
    document.documentElement.classList.add('has-custom-cursor')
    const dot = dotRef.value
    const ring = ringRef.value
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, autoAlpha: 0 })

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' })
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' })
    let visible = false

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (!visible) {
        visible = true
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY })
        gsap.to([dot, ring], { autoAlpha: 1, duration: 0.25 })
      }
      dotX(e.clientX)
      dotY(e.clientY)
      ringX(e.clientX)
      ringY(e.clientY)
    }
    const onOver = (e: Event) => {
      const target = e.target as Element | null
      const next = !!target?.closest?.(HOVER_SELECTOR)
      if (next === hovering) return
      hovering = next
      ring.classList.toggle('is-hover', next)
      gsap.to(ring, { scale: next ? 2 : 1, duration: 0.35, ease: 'power3.out' })
      gsap.to(dot, { scale: next ? 0.5 : 1, duration: 0.25 })
    }
    const onLeave = () => {
      visible = false
      gsap.to([dot, ring], { autoAlpha: 0, duration: 0.25 })
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver)
    document.documentElement.addEventListener('pointerleave', onLeave)
    detachCursor = () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }

  cleanup = () => {
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('resize', resizeCanvas)
    detachCursor()
    stopTicker()
  }
})

onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <div aria-hidden="true">
    <canvas ref="canvasRef" class="pointer-events-none fixed inset-0 z-[9998]" />
    <template v-if="enabled">
      <div ref="ringRef" class="cursor-ring pointer-events-none fixed left-0 top-0 z-[9999]" />
      <div ref="dotRef" class="cursor-dot pointer-events-none fixed left-0 top-0 z-[9999]" />
    </template>
  </div>
</template>

<style scoped>
.cursor-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: #e0f7ff;
  box-shadow:
    0 0 6px #7dd3fc,
    0 0 14px #00f0ff;
}
.cursor-ring {
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  border: 1.5px solid rgb(125 211 252 / 0.7);
  box-shadow:
    0 0 10px rgb(56 189 248 / 0.45),
    inset 0 0 8px rgb(0 240 255 / 0.25);
  transition:
    border-color 0.3s,
    box-shadow 0.3s,
    background-color 0.3s;
}
.cursor-ring.is-hover {
  border-color: #00f0ff;
  background-color: rgb(0 240 255 / 0.06);
  box-shadow:
    0 0 18px rgb(0 240 255 / 0.9),
    0 0 42px rgb(56 189 248 / 0.55),
    inset 0 0 14px rgb(0 240 255 / 0.5);
}
</style>
