<script setup lang="ts">
/**
 * 별이 빛나는 초승달 밤바다 배경
 *  - 상단 밤하늘: 크기·주기가 제각각인 별들이 반짝임(twinkle), 몇몇 큰 별은 십자 빛
 *  - 우측 상단: 연한 파랑 네온 빛을 띠는 은은한 초승달 (스프라이트 1회 렌더 후 재사용)
 *  - 하단 밤바다: 수평선 아래로 잔잔한 물결 라인이 흐르고, 초승달 빛이 수면에 부서져 일렁이는 윤슬
 *  - 화면 전체 고정 배경, pointer-events: none, z-index: 0
 *  - prefers-reduced-motion 이면 한 프레임만 그려 정지 상태로 둔다
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap, prefersReducedMotion } from '@/animations/gsap'

interface Star {
  x: number // 0..1
  y: number // 0..1 (하늘 영역 기준)
  r: number
  base: number
  amp: number
  speed: number
  phase: number
  color: string
  sparkle: boolean
}
interface Glint {
  depth: number // 0(수평선) .. 1(화면 아래)
  off: number // 달 기둥 중심으로부터의 상대 위치 (가우시안)
  speed: number
  phase: number
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let moonSprite: HTMLCanvasElement | null = null
let stars: Star[] = []
let glints: Glint[] = []
let w = 0
let h = 0
let dpr = 1
let moonR = 48
let running = false
let elapsed = 0

const HORIZON = 0.74 // 수평선 위치 (화면 높이 비율)
const moonX = () => w * (w < 640 ? 0.78 : 0.84)
const moonY = () => h * 0.15

function gauss(): number {
  // Box–Muller, 대략 -2.5..2.5
  const u = 1 - Math.random()
  const v = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function makeMoonSprite(r: number): HTMLCanvasElement {
  const pad = r * 3
  const size = Math.ceil((r + pad) * 2)
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const cx = size / 2
  const cy = size / 2

  // 달무리
  const halo = g.createRadialGradient(cx, cy, r * 0.6, cx, cy, r + pad)
  halo.addColorStop(0, 'rgba(125, 211, 252, 0.22)')
  halo.addColorStop(0.35, 'rgba(56, 189, 248, 0.08)')
  halo.addColorStop(1, 'rgba(56, 189, 248, 0)')
  g.fillStyle = halo
  g.fillRect(0, 0, size, size)

  // 초승달: 원을 그리고, 살짝 비켜난 원으로 파낸다 (글로우는 파낸 뒤 모양을 따라 입힌다)
  const moon = document.createElement('canvas')
  moon.width = moon.height = size
  const m = moon.getContext('2d')!
  const body = m.createRadialGradient(cx - r * 0.35, cy - r * 0.2, r * 0.1, cx, cy, r)
  body.addColorStop(0, '#F8FAFC')
  body.addColorStop(0.55, '#E0F2FE')
  body.addColorStop(1, '#7DD3FC')
  m.fillStyle = body
  m.beginPath()
  m.arc(cx, cy, r, 0, Math.PI * 2)
  m.fill()
  m.globalCompositeOperation = 'destination-out'
  m.beginPath()
  m.arc(cx + r * 0.42, cy - r * 0.22, r * 0.86, 0, Math.PI * 2)
  m.fill()

  g.shadowBlur = r * 0.6
  g.shadowColor = '#38BDF8'
  g.drawImage(moon, 0, 0)
  g.shadowBlur = r * 0.2
  g.shadowColor = '#BAE6FD'
  g.drawImage(moon, 0, 0)
  return c
}

function seed() {
  const count = Math.min(260, Math.round((w * h) / 4200))
  stars = Array.from({ length: count }, () => {
    const big = Math.random() < 0.06
    return {
      x: Math.random(),
      y: Math.pow(Math.random(), 1.25), // 위쪽에 조금 더 많이
      r: big ? gsap.utils.random(1.3, 2) : gsap.utils.random(0.35, 1.1),
      base: gsap.utils.random(0.25, 0.65),
      amp: gsap.utils.random(0.15, 0.45),
      speed: gsap.utils.random(0.6, 2.6),
      phase: gsap.utils.random(0, Math.PI * 2),
      color: Math.random() < 0.7 ? '#F8FAFC' : '#BAE6FD',
      sparkle: big,
    }
  })
  glints = Array.from({ length: 90 }, () => ({
    depth: Math.pow(Math.random(), 0.8),
    off: gauss(),
    speed: gsap.utils.random(1.2, 3.2),
    phase: gsap.utils.random(0, Math.PI * 2),
  }))
}

function resize() {
  const c = canvasRef.value
  if (!c) return
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  w = innerWidth
  h = innerHeight
  c.width = w * dpr
  c.height = h * dpr
  c.style.width = `${w}px`
  c.style.height = `${h}px`
  ctx = c.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  moonR = gsap.utils.clamp(26, 56, Math.min(w, h) * 0.055)
  moonSprite = makeMoonSprite(moonR)
  seed()
  render(elapsed)
}

function drawStars(c: CanvasRenderingContext2D, t: number, skyH: number) {
  for (const s of stars) {
    const a = gsap.utils.clamp(0, 1, s.base + Math.sin(t * s.speed + s.phase) * s.amp)
    const x = s.x * w
    const y = s.y * skyH
    c.globalAlpha = a
    c.fillStyle = s.color
    c.beginPath()
    c.arc(x, y, s.r, 0, Math.PI * 2)
    c.fill()
    if (s.sparkle) {
      // 십자 빛
      const len = s.r * (4 + a * 4)
      c.globalAlpha = a * 0.55
      c.strokeStyle = s.color
      c.lineWidth = 0.6
      c.beginPath()
      c.moveTo(x - len, y)
      c.lineTo(x + len, y)
      c.moveTo(x, y - len)
      c.lineTo(x, y + len)
      c.stroke()
    }
  }
  c.globalAlpha = 1
}

function drawSea(c: CanvasRenderingContext2D, t: number) {
  const top = h * HORIZON
  const seaH = h - top
  const mx = moonX()

  // 수면 바탕
  const sea = c.createLinearGradient(0, top, 0, h)
  sea.addColorStop(0, 'rgba(7, 19, 39, 0.0)')
  sea.addColorStop(0.08, 'rgba(7, 26, 52, 0.55)')
  sea.addColorStop(1, 'rgba(3, 12, 30, 0.85)')
  c.fillStyle = sea
  c.fillRect(0, top, w, seaH)

  // 수평선 빛
  const hz = c.createLinearGradient(0, 0, w, 0)
  hz.addColorStop(0, 'rgba(125, 211, 252, 0)')
  hz.addColorStop(mx / w, 'rgba(186, 230, 253, 0.35)')
  hz.addColorStop(1, 'rgba(125, 211, 252, 0.04)')
  c.fillStyle = hz
  c.fillRect(0, top, w, 1)

  // 잔잔한 물결 라인
  c.lineWidth = 1
  for (let i = 0; i < 7; i++) {
    const d = (i + 1) / 8
    const y0 = top + Math.pow(d, 1.5) * seaH
    const amp = 1.5 + d * 4
    const k = 0.006 + (1 - d) * 0.01
    c.strokeStyle = `rgba(125, 211, 252, ${0.05 + d * 0.06})`
    c.beginPath()
    for (let x = 0; x <= w; x += 12) {
      const y = y0 + Math.sin(x * k + t * (0.5 + d * 0.4) + i) * amp
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y)
    }
    c.stroke()
  }

  // 달빛 기둥(은은한 바탕)
  const col = c.createRadialGradient(mx, top, 0, mx, top + seaH * 0.5, seaH * 0.9)
  col.addColorStop(0, 'rgba(125, 211, 252, 0.16)')
  col.addColorStop(1, 'rgba(56, 189, 248, 0)')
  c.save()
  c.translate(mx, top)
  c.scale(0.35, 1)
  c.translate(-mx, -top)
  c.fillStyle = col
  c.fillRect(mx - seaH * 2, top, seaH * 4, seaH)
  c.restore()

  // 윤슬: 달빛이 부서져 반짝이는 짧은 가로 조각들
  c.globalCompositeOperation = 'lighter'
  for (const g of glints) {
    const pulse = Math.sin(t * g.speed + g.phase)
    if (pulse <= 0) continue
    const y = top + 3 + Math.pow(g.depth, 1.4) * (seaH - 6)
    const spread = 10 + g.depth * Math.min(w * 0.11, 150)
    const x = mx + g.off * spread + Math.sin(t * 0.7 + g.phase) * (2 + g.depth * 5)
    const len = (4 + g.depth * 26) * (0.5 + pulse * 0.5)
    const thick = 0.8 + g.depth * 1.4
    c.globalAlpha = pulse * (0.75 - Math.min(Math.abs(g.off), 2.5) * 0.2)
    c.fillStyle = Math.abs(g.off) < 0.6 ? '#F8FAFC' : '#7DD3FC'
    c.fillRect(x - len / 2, y, len, thick)
  }
  c.globalAlpha = 1
  c.globalCompositeOperation = 'source-over'
}

function render(t: number) {
  const c = ctx
  if (!c) return
  c.clearRect(0, 0, w, h)
  drawStars(c, t, h * HORIZON)
  if (moonSprite) {
    const breathe = 0.92 + Math.sin(t * 0.6) * 0.08
    c.globalAlpha = breathe
    c.drawImage(moonSprite, moonX() - moonSprite.width / 2, moonY() - moonSprite.height / 2)
    c.globalAlpha = 1
  }
  drawSea(c, t)
}

function tick(_time: number, deltaMs: number) {
  elapsed += Math.min(deltaMs, 50) / 1000
  render(elapsed)
}

function start() {
  if (running || prefersReducedMotion()) return
  running = true
  gsap.ticker.add(tick)
}
function stop() {
  running = false
  gsap.ticker.remove(tick)
}
function onVisibility() {
  if (document.hidden) stop()
  else start()
}

onMounted(() => {
  resize()
  start()
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', onVisibility)
})
onBeforeUnmount(() => {
  stop()
  window.removeEventListener('resize', resize)
  document.removeEventListener('visibilitychange', onVisibility)
})
</script>

<template>
  <canvas ref="canvasRef" class="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
</template>
