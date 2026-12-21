<script setup lang="ts">
/**
 * 배경 밤벚꽃 파티클
 *  - 연한 파랑(#7DD3FC) / 벚꽃 핑크(#FDA4AF) 네온 빛을 띠는 반투명 꽃잎 15~25개
 *  - 봄바람에 날리듯 대각선(좌상 → 우하)으로 천천히 떨어지며 회전 + 3D 뒤집힘(scaleX)
 *  - 화면 전체 배경, pointer-events: none, 최하단 z-index
 *  - 꽃잎 스프라이트는 색별로 1회만 그려 캐시 (shadowBlur 비용 절감)
 *  - prefers-reduced-motion 이면 한 프레임만 그려 정지 상태로 둔다
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap, prefersReducedMotion } from '@/animations/gsap'

const COLORS = ['#FDA4AF', '#7DD3FC', '#F472B6', '#FDA4AF', '#BAE6FD']
const SPRITE = 64 // 스프라이트 한 변(px)

interface Petal {
  x: number
  y: number
  size: number
  vx: number
  vy: number
  rot: number
  vr: number
  flip: number
  vflip: number
  sway: number
  swaySpeed: number
  alpha: number
  sprite: HTMLCanvasElement
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let petals: Petal[] = []
let sprites: HTMLCanvasElement[] = []
let w = 0
let h = 0
let dpr = 1
let running = false

/** 끝이 살짝 갈라진 벚꽃잎 하나를 네온 글로우와 함께 그린 스프라이트 */
function makeSprite(color: string): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = SPRITE
  const g = c.getContext('2d')!
  const s = SPRITE / 2
  g.translate(s, s)
  g.shadowBlur = 14
  g.shadowColor = color

  const grad = g.createRadialGradient(0, 8, 1, 0, 0, 22)
  grad.addColorStop(0, 'rgba(255,255,255,0.95)')
  grad.addColorStop(0.45, color)
  grad.addColorStop(1, 'rgba(255,255,255,0.05)')
  g.fillStyle = grad
  g.globalAlpha = 0.85

  g.beginPath()
  g.moveTo(0, 18) // 꽃잎 밑동
  g.bezierCurveTo(-16, 8, -15, -12, -5, -18)
  g.lineTo(0, -12) // 끝의 갈라진 홈
  g.lineTo(5, -18)
  g.bezierCurveTo(15, -12, 16, 8, 0, 18)
  g.closePath()
  g.fill()

  // 가운데 잎맥
  g.shadowBlur = 0
  g.globalAlpha = 0.35
  g.strokeStyle = '#ffffff'
  g.lineWidth = 0.8
  g.beginPath()
  g.moveTo(0, 15)
  g.lineTo(0, -8)
  g.stroke()
  return c
}

function spawn(initial: boolean): Petal {
  const size = gsap.utils.random(10, 22)
  const depth = size / 22 // 클수록 가깝고 빠르게
  return {
    x: initial ? gsap.utils.random(-0.2 * w, w) : gsap.utils.random(-0.4 * w, w * 0.7),
    y: initial ? gsap.utils.random(-h * 0.1, h) : gsap.utils.random(-120, -30),
    size,
    vx: gsap.utils.random(18, 38) * (0.6 + depth * 0.6),
    vy: gsap.utils.random(22, 40) * (0.6 + depth * 0.6),
    rot: gsap.utils.random(0, Math.PI * 2),
    vr: gsap.utils.random(-0.9, 0.9),
    flip: gsap.utils.random(0, Math.PI * 2),
    vflip: gsap.utils.random(0.8, 2),
    sway: gsap.utils.random(0, Math.PI * 2),
    swaySpeed: gsap.utils.random(0.5, 1.2),
    alpha: gsap.utils.random(0.35, 0.75) * (0.7 + depth * 0.3),
    sprite: sprites[gsap.utils.random(0, sprites.length - 1, 1)]!,
  }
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
  render()
}

function render() {
  if (!ctx) return
  ctx.clearRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'lighter'
  for (const p of petals) {
    const scaleX = Math.cos(p.flip) // 바람에 뒤집히는 느낌
    ctx.save()
    ctx.globalAlpha = p.alpha * (0.55 + 0.45 * Math.abs(scaleX))
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rot)
    ctx.scale(scaleX, 1)
    const d = (p.size / 36) * SPRITE
    ctx.drawImage(p.sprite, -d / 2, -d / 2, d, d)
    ctx.restore()
  }
}

function tick(_time: number, deltaMs: number) {
  const dt = Math.min(deltaMs, 50) / 1000
  for (let i = 0; i < petals.length; i++) {
    const p = petals[i]!
    p.sway += p.swaySpeed * dt
    p.x += (p.vx + Math.sin(p.sway) * 14) * dt
    p.y += (p.vy + Math.cos(p.sway * 0.7) * 6) * dt
    p.rot += p.vr * dt
    p.flip += p.vflip * dt
    if (p.y > h + 40 || p.x > w + 40) petals[i] = spawn(false)
  }
  render()
}

function onVisibility() {
  if (document.hidden) stop()
  else start()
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

onMounted(() => {
  resize()
  sprites = COLORS.map(makeSprite)
  const count = gsap.utils.clamp(15, 25, Math.round((w * h) / 70000))
  petals = Array.from({ length: count }, () => spawn(true))
  render()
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
