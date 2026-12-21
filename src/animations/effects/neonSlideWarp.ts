/**
 * neon-slide-warp
 *  - scrollEnter: 잔잔한 파도를 타고 좌/우에서 미끄러져 들어옴 (power3.out)
 *                 살짝 출렁이며 자리를 잡고, 흐림이 걷히며 은은한 달빛 잔상(글로우 펄스)이 남음
 *  - clickLoad  : 카드가 달빛처럼 빛나며 떠오르고, 카드 중심에서 달빛 원형 포털이 수면처럼 퍼져 화면을 덮음
 */
import { gsap } from '../gsap'
import type { AnimationEffect } from '@/types/project'
import { PALETTE, addGlowPulse, centerOf, createOverlay, enterOffset, enterTrigger } from './shared'

export const scrollEnter: AnimationEffect['scrollEnter'] = (element, direction) => {
  const { x, y } = enterOffset(direction, 140)
  const drift = direction === 'left' ? -2 : direction === 'right' ? 2 : 0
  const tl = gsap.timeline({ scrollTrigger: enterTrigger(element) })

  tl.fromTo(
    element,
    // 물결 아래에서 떠오르듯, 살짝 기울어진 채
    { x, y: y + 28, rotation: drift, autoAlpha: 0, filter: 'blur(8px) brightness(1.4)' },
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
    // 도착 후 파도에 한 번 출렁
    .to(element, { y: -6, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '-=0.35')
  addGlowPulse(tl, element, '-=1.2')
  return tl
}

export const clickLoad: AnimationEffect['clickLoad'] = (element, onComplete) => {
  const { x, y } = centerOf(element)
  const maxR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40

  const portal = createOverlay({
    background: `radial-gradient(circle at var(--px) var(--py), ${PALETTE.star} 0%, ${PALETTE.starCyan} 6%, ${PALETTE.moonSoft} 14%, ${PALETTE.nightDeep} 44%, ${PALETTE.night} 70%)`,
    clipPath: `circle(0px at ${x}px ${y}px)`,
  })
  portal.style.setProperty('--px', `${x}px`)
  portal.style.setProperty('--py', `${y}px`)

  const tl = gsap.timeline({ onComplete })
  tl.to(element, {
    scale: 1.05,
    y: -8,
    filter: 'brightness(1.45)',
    boxShadow: '0 0 60px rgba(56,189,248,0.7), 0 0 120px rgba(186,230,253,0.35)',
    duration: 0.3,
    ease: 'power2.out',
  })
    .to(element, { scale: 1.2, autoAlpha: 0, duration: 0.45, ease: 'power3.in' }, '+=0.05')
    .to(portal, { clipPath: `circle(${maxR}px at ${x}px ${y}px)`, duration: 0.75, ease: 'expo.inOut' }, '<0.05')
  return tl
}

const neonSlideWarp: AnimationEffect = { scrollEnter, clickLoad }
export default neonSlideWarp
