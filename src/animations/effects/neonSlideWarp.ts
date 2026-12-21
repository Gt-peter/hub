/**
 * neon-slide-warp
 *  - scrollEnter: 좌/우에서 네온 글로우 잔상을 남기며 슬라이드 등장
 *  - clickLoad  : 카드가 빛나며 커지고, 카드 중심에서 원형 포털이 화면을 삼키듯 확대
 */
import { gsap } from '../gsap'
import type { AnimationEffect } from '@/types/project'
import { centerOf, createOverlay, enterOffset, enterTrigger } from './shared'

export const scrollEnter: AnimationEffect['scrollEnter'] = (element, direction) => {
  const { x, y } = enterOffset(direction)
  const tl = gsap.timeline({
    scrollTrigger: enterTrigger(element),
    // 인라인 글로우를 지워 CSS hover 글로우가 다시 적용되도록
    onComplete: () => void gsap.set(element, { clearProps: 'filter,boxShadow' }),
  })

  tl.fromTo(
    element,
    { x, y, autoAlpha: 0, filter: 'blur(10px) brightness(1.8)' },
    { x: 0, y: 0, autoAlpha: 1, filter: 'blur(0px) brightness(1)', duration: 1, ease: 'expo.out' },
  ).fromTo(
    element,
    { boxShadow: '0 0 0px rgba(0,240,255,0)' },
    {
      boxShadow: '0 0 42px rgba(0,240,255,0.55)',
      duration: 0.35,
      yoyo: true,
      repeat: 1,
      ease: 'sine.inOut',
    },
    '-=0.6',
  )
  return tl
}

export const clickLoad: AnimationEffect['clickLoad'] = (element, onComplete) => {
  const { x, y } = centerOf(element)
  const maxR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40

  const portal = createOverlay({
    background:
      'radial-gradient(circle at var(--px) var(--py), #e0f7ff 0%, #7dd3fc 8%, #00f0ff 18%, #0a1224 46%, #050a14 70%)',
    clipPath: `circle(0px at ${x}px ${y}px)`,
  })
  portal.style.setProperty('--px', `${x}px`)
  portal.style.setProperty('--py', `${y}px`)

  const tl = gsap.timeline({ onComplete })
  tl.to(element, {
    scale: 1.06,
    filter: 'brightness(1.6) saturate(1.4)',
    boxShadow: '0 0 60px rgba(0,240,255,0.8), 0 0 120px rgba(56,189,248,0.5)',
    duration: 0.3,
    ease: 'power2.out',
  })
    .to(element, { scale: 1.25, autoAlpha: 0, duration: 0.45, ease: 'power3.in' }, '+=0.05')
    .to(portal, { clipPath: `circle(${maxR}px at ${x}px ${y}px)`, duration: 0.7, ease: 'expo.inOut' }, '<0.05')
  return tl
}

const neonSlideWarp: AnimationEffect = { scrollEnter, clickLoad }
export default neonSlideWarp
