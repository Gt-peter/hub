/**
 * neon-slide-warp
 *  - scrollEnter: 봄바람을 타고 좌/우에서 미끄러지듯 등장 (power3.out) — 살짝 기울었다 바로 서며
 *                 흐림이 걷히고, 연한 파랑 → 벚꽃빛 네온 잔상(글로우 펄스)이 은은하게 남음
 *  - clickLoad  : 카드가 달빛처럼 빛나며 커지고, 카드 중심에서 달빛 원형 포털이 화면을 삼키듯 확대
 */
import { gsap } from '../gsap'
import type { AnimationEffect } from '@/types/project'
import { PALETTE, addGlowPulse, centerOf, createOverlay, enterOffset, enterTrigger } from './shared'

export const scrollEnter: AnimationEffect['scrollEnter'] = (element, direction) => {
  const { x, y } = enterOffset(direction, 140)
  const drift = direction === 'left' ? -2.5 : direction === 'right' ? 2.5 : 0
  const tl = gsap.timeline({ scrollTrigger: enterTrigger(element) })

  tl.fromTo(
    element,
    // 바람에 실려 살짝 아래에서 떠오르며 비스듬히
    { x, y: y + 24, rotation: drift, autoAlpha: 0, filter: 'blur(8px) brightness(1.5)' },
    {
      x: 0,
      y: 0,
      rotation: 0,
      autoAlpha: 1,
      filter: 'blur(0px) brightness(1)',
      duration: 1.35,
      ease: 'power3.out',
    },
  )
  addGlowPulse(tl, element, '-=0.85')
  return tl
}

export const clickLoad: AnimationEffect['clickLoad'] = (element, onComplete) => {
  const { x, y } = centerOf(element)
  const maxR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40

  const portal = createOverlay({
    background: `radial-gradient(circle at var(--px) var(--py), ${PALETTE.moonLight} 0%, ${PALETTE.moonSoft} 7%, ${PALETTE.sakuraSoft} 15%, ${PALETTE.nightDeep} 44%, ${PALETTE.night} 70%)`,
    clipPath: `circle(0px at ${x}px ${y}px)`,
  })
  portal.style.setProperty('--px', `${x}px`)
  portal.style.setProperty('--py', `${y}px`)

  const tl = gsap.timeline({ onComplete })
  tl.to(element, {
    scale: 1.06,
    filter: 'brightness(1.5) saturate(1.3)',
    boxShadow: '0 0 60px rgba(56,189,248,0.75), 0 0 120px rgba(244,114,182,0.4)',
    duration: 0.3,
    ease: 'power2.out',
  })
    .to(element, { scale: 1.25, autoAlpha: 0, duration: 0.45, ease: 'power3.in' }, '+=0.05')
    .to(portal, { clipPath: `circle(${maxR}px at ${x}px ${y}px)`, duration: 0.7, ease: 'expo.inOut' }, '<0.05')
  return tl
}

const neonSlideWarp: AnimationEffect = { scrollEnter, clickLoad }
export default neonSlideWarp
