<script setup lang="ts">
/**
 * 밤벚꽃 네온 커서
 *  - 테두리 링 없이, 달빛처럼 은은하게 빛나는 점(dot) 하나만 gsap.quickTo 로 부드럽게 추적
 *  - 움직이면 미세한 꽃잎 / 빛 잔상이 흩날리며 아래로 살짝 떨어져 사라짐
 *  - a / button / [data-cursor-hover] 위에서는 점이 커지며 벚꽃 핑크로 물듦
 *  - 클릭(포인터다운) 좌표에서 수면에 번지는 듯한 잔잔한 물결(동심원 리플)
 *  - 터치(정밀 포인터 없음) 환경에서는 커서 추적 비활성화 (물결은 유지)
 */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap, prefersReducedMotion } from '@/animations/gsap'

const HOVER_SELECTOR = 'a, button, [role="button"], [data-cursor-hover], input, select, textarea, label'
const TRAIL_COLORS = ['#7DD3FC', '#FDA4AF', '#BAE6FD', '#F472B6']
/** 물결 한 겹씩: 연한 파랑 → 벚꽃 → 달빛 화이트 */
const RIPPLE_LAYERS = [
  { rgb: '125, 211, 252', radius: 70, delay: 0, width: 1.6 },
  { rgb: '253, 164, 175', radius: 105, delay: 0.16, width: 1.2 },
  { rgb: '224, 242, 254', radius: 140, delay: 0.34, width: 0.9 },
] as const

interface Speck {
  x: number
  y: number
  size: number
  rot: number
  color: string
  alpha: number
  petal: boolean
}
interface Ripple {
  x: number
  y: number
  r: number
  alpha: number
  rgb: string
  width: number
}
interface Glow {
  x: number
  y: number
  r: number
  alpha: number
}

const enabled = ref(false)
const dotRef = ref<HTMLDivElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

const specks = new Set<Speck>()
const ripples = new Set<Ripple>()
const glows = new Set<Glow>()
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

function drawPetal(c: CanvasRenderingContext2D, s: number) {
  c.beginPath()
  c.moveTo(0, s)
  c.bezierCurveTo(-s * 0.9, s * 0.4, -s * 0.8, -s * 0.7, -s * 0.28, -s)
  c.lineTo(0, -s * 0.66)
  c.lineTo(s * 0.28, -s)
  c.bezierCurveTo(s * 0.8, -s * 0.7, s * 0.9, s * 0.4, 0, s)
  c.closePath()
  c.fill()
}

function draw() {
  if (!ctx) return
  const c = ctx
  c.clearRect(0, 0, innerWidth, innerHeight)
  c.globalCompositeOperation = 'lighter'

  // 물결 중심의 은은한 빛
  for (const g of glows) {
    const grad = c.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r)
    grad.addColorStop(0, `rgba(186, 230, 253, ${g.alpha})`)
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)')
    c.fillStyle = grad
    c.globalAlpha = 1
    c.beginPath()
    c.arc(g.x, g.y, g.r, 0, Math.PI * 2)
    c.fill()
  }

  // 동심원 물결 (수면 위에서 보는 듯 살짝 납작하게)
  for (const r of ripples) {
    c.save()
    c.translate(r.x, r.y)
    c.scale(1, 0.86)
    c.beginPath()
    c.arc(0, 0, r.r, 0, Math.PI * 2)
    c.restore()
    c.strokeStyle = `rgba(${r.rgb}, ${r.alpha})`
    c.lineWidth = r.width
    c.shadowBlur = 10
    c.shadowColor = `rgba(${r.rgb}, ${r.alpha})`
    c.globalAlpha = 1
    c.stroke()
  }
  c.shadowBlur = 0

  // 꽃잎 / 빛 잔상
  for (const s of specks) {
    c.globalAlpha = s.alpha
    c.fillStyle = s.color
    if (s.petal) {
      c.save()
      c.translate(s.x, s.y)
      c.rotate(s.rot)
      c.shadowBlur = 6
      c.shadowColor = s.color
      drawPetal(c, s.size)
      c.restore()
    } else {
      c.shadowBlur = 8
      c.shadowColor = s.color
      c.beginPath()
      c.arc(s.x, s.y, s.size * 0.5, 0, Math.PI * 2)
      c.fill()
    }
  }
  c.shadowBlur = 0
  c.globalAlpha = 1

  if (specks.size === 0 && ripples.size === 0 && glows.size === 0) stopTicker()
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

/* ───────── 클릭: 잔잔한 물결 ───────── */
function ripple(x: number, y: number) {
  const glow: Glow = { x, y, r: 6, alpha: 0.28 }
  glows.add(glow)
  gsap.to(glow, { r: 46, alpha: 0, duration: 1.1, ease: 'sine.out', onComplete: () => void glows.delete(glow) })

  for (const layer of RIPPLE_LAYERS) {
    const r: Ripple = { x, y, r: 4, alpha: 0, rgb: layer.rgb, width: layer.width }
    ripples.add(r)
    gsap
      .timeline({ delay: layer.delay, onComplete: () => void ripples.delete(r) })
      .to(r, { r: layer.radius, duration: 1.6, ease: 'sine.out' }, 0)
      .to(r, { alpha: 0.55, duration: 0.18, ease: 'sine.out' }, 0)
      .to(r, { alpha: 0, width: 0.2, duration: 1.35, ease: 'sine.in' }, 0.22)
  }
  startTicker()
}

/* ───────── 이동: 꽃잎 / 빛 잔상 ───────── */
function emitTrail(x: number, y: number) {
  const petal = Math.random() < 0.45
  const s: Speck = {
    x: x + gsap.utils.random(-6, 6),
    y: y + gsap.utils.random(-6, 6),
    size: petal ? gsap.utils.random(2.6, 4.2) : gsap.utils.random(1.6, 3),
    rot: gsap.utils.random(0, Math.PI * 2),
    color: TRAIL_COLORS[gsap.utils.random(0, TRAIL_COLORS.length - 1, 1)]!,
    alpha: petal ? 0.7 : 0.8,
    petal,
  }
  specks.add(s)
  const duration = gsap.utils.random(0.8, 1.3)
  gsap.to(s, {
    x: s.x + gsap.utils.random(-14, 14),
    y: s.y + gsap.utils.random(14, 30), // 살짝 아래로 흩날림
    rot: s.rot + gsap.utils.random(-2, 2),
    alpha: 0,
    size: s.size * 0.5,
    duration,
    ease: 'power1.out',
    onComplete: () => void specks.delete(s),
  })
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
    ripple(e.clientX, e.clientY)
    if (enabled.value && dotRef.value) {
      const base = hovering ? 2.2 : 1
      gsap.fromTo(dotRef.value, { scale: base * 0.6 }, { scale: base, duration: 0.5, ease: 'sine.out' })
    }
  }
  window.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('resize', resizeCanvas)

  let detachCursor = () => {}
  if (finePointer && dotRef.value) {
    document.documentElement.classList.add('has-custom-cursor')
    const dot = dotRef.value
    gsap.set(dot, { xPercent: -50, yPercent: -50, autoAlpha: 0 })

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' })
    let visible = false
    let lastX = 0
    let lastY = 0
    const reduced = prefersReducedMotion()

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (!visible) {
        visible = true
        lastX = e.clientX
        lastY = e.clientY
        gsap.set(dot, { x: e.clientX, y: e.clientY })
        gsap.to(dot, { autoAlpha: 1, duration: 0.25 })
      }
      dotX(e.clientX)
      dotY(e.clientY)

      // 일정 거리마다 잔상 1개 (과도한 생성 방지)
      if (!reduced && Math.hypot(e.clientX - lastX, e.clientY - lastY) > 16) {
        lastX = e.clientX
        lastY = e.clientY
        emitTrail(e.clientX, e.clientY)
      }
    }
    const onOver = (e: Event) => {
      const target = e.target as Element | null
      const next = !!target?.closest?.(HOVER_SELECTOR)
      if (next === hovering) return
      hovering = next
      dot.classList.toggle('is-hover', next)
      gsap.to(dot, { scale: next ? 2.2 : 1, duration: 0.35, ease: 'power3.out' })
    }
    const onLeave = () => {
      visible = false
      gsap.to(dot, { autoAlpha: 0, duration: 0.25 })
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
    <div v-if="enabled" ref="dotRef" class="cursor-dot pointer-events-none fixed left-0 top-0 z-[9999]" />
  </div>
</template>

<style scoped>
/* 테두리 없는 달빛 점 */
.cursor-dot {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  background: radial-gradient(circle, #ffffff 0%, #e0f2fe 45%, #7dd3fc 100%);
  box-shadow:
    0 0 6px rgb(125 211 252 / 0.9),
    0 0 16px rgb(56 189 248 / 0.45);
  transition:
    background 0.3s,
    box-shadow 0.3s;
}
.cursor-dot.is-hover {
  background: radial-gradient(circle, #ffffff 0%, #ffe4ec 40%, #fda4af 100%);
  box-shadow:
    0 0 6px rgb(253 164 175 / 0.9),
    0 0 16px rgb(244 114 182 / 0.55);
}
</style>
