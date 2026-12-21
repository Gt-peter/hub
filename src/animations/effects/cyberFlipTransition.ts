/**
 * cyber-flip
 *  - scrollEnter: 좌/우에서 미닫이 쇼지 문이 열리듯 3D 틸트(rotateY)된 채 미끄러져 들어와
 *                 부드럽게 감속(power3.out)하며 정면으로 서고, 네온 잔상(글로우 펄스)이 남음
 *  - clickLoad  : 카드가 네온 테두리를 번쩍이며 90° 플립 → 쇼지 창살 셔터가 화면을 덮음
 */
import { gsap } from '../gsap'
import type { AnimationEffect } from '@/types/project'
import { PALETTE, addGlowPulse, createOverlay, enterOffset, enterTrigger } from './shared'

export const scrollEnter: AnimationEffect['scrollEnter'] = (element, direction) => {
  const { x, y } = enterOffset(direction, 130)
  const tilt = direction === 'left' ? 28 : direction === 'right' ? -28 : 0
  const tl = gsap.timeline({ scrollTrigger: enterTrigger(element) })

  tl.fromTo(
    element,
    {
      x,
      y: y + 18,
      rotationY: tilt,
      rotationX: direction === 'up' ? 20 : 4,
      transformPerspective: 1100,
      transformOrigin: direction === 'right' ? 'right center' : 'left center',
      autoAlpha: 0,
      filter: 'blur(6px)',
    },
    {
      x: 0,
      y: 0,
      rotationY: 0,
      rotationX: 0,
      autoAlpha: 1,
      filter: 'blur(0px)',
      duration: 1.3,
      ease: 'power3.out',
    },
  )
  addGlowPulse(tl, element, '-=0.8')
  return tl
}

export const clickLoad: AnimationEffect['clickLoad'] = (element, onComplete) => {
  const shutter = createOverlay({
    // 쇼지(障子) 창살: 가는 세로살 + 굵은 가로살, 그 뒤로 밤하늘
    background: `repeating-linear-gradient(90deg, rgba(125,211,252,0.16) 0 1px, transparent 1px 72px), repeating-linear-gradient(0deg, rgba(125,211,252,0.12) 0 2px, transparent 2px 120px), linear-gradient(180deg, ${PALETTE.nightDeep}, ${PALETTE.night})`,
    transformOrigin: 'center center',
    transform: 'scaleY(0)',
  })
  const flash = createOverlay({
    background: `linear-gradient(90deg, transparent, ${PALETTE.sakuraSoft}, #ffffff, ${PALETTE.moonSoft}, transparent)`,
    height: '2px',
    top: '50%',
    bottom: 'auto',
    boxShadow: `0 0 24px ${PALETTE.moon}, 0 0 60px ${PALETTE.sakura}`,
    transform: 'scaleX(0)',
    zIndex: '9991',
  })

  const tl = gsap.timeline({ onComplete })
  tl.set(element, { transformPerspective: 1000, transformOrigin: 'center center' })
    .to(element, {
      rotationY: -12,
      scale: 1.04,
      boxShadow: '0 0 50px rgba(56,189,248,0.7), 0 0 90px rgba(244,114,182,0.3)',
      filter: 'brightness(1.5)',
      duration: 0.25,
      ease: 'power2.out',
    })
    .to(element, { rotationY: 90, autoAlpha: 0.2, duration: 0.4, ease: 'power3.in' })
    .to(flash, { scaleX: 1, duration: 0.25, ease: 'power4.out' }, '-=0.15')
    .to(shutter, { scaleY: 1, duration: 0.45, ease: 'expo.inOut' }, '-=0.05')
    .to(flash, { autoAlpha: 0, duration: 0.2 }, '-=0.2')
  return tl
}

const cyberFlipTransition: AnimationEffect = { scrollEnter, clickLoad }
export default cyberFlipTransition
