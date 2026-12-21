/**
 * cyber-flip
 *  - scrollEnter: 좌/우에서 3D 틸트(rotateY)된 채 슬라이드하며 정면으로 회전 등장
 *  - clickLoad  : 카드가 네온 테두리를 번쩍이며 90° 플립 → 스캔라인 셔터가 화면을 덮음
 */
import { gsap } from '../gsap'
import type { AnimationEffect } from '@/types/project'
import { createOverlay, enterOffset, enterTrigger } from './shared'

export const scrollEnter: AnimationEffect['scrollEnter'] = (element, direction) => {
  const { x, y } = enterOffset(direction)
  const tilt = direction === 'left' ? 35 : direction === 'right' ? -35 : 0

  return gsap.fromTo(
    element,
    {
      x,
      y,
      rotationY: tilt,
      rotationX: direction === 'up' ? 25 : 6,
      transformPerspective: 1100,
      transformOrigin: direction === 'right' ? 'right center' : 'left center',
      autoAlpha: 0,
    },
    {
      x: 0,
      y: 0,
      rotationY: 0,
      rotationX: 0,
      autoAlpha: 1,
      duration: 1.1,
      ease: 'power4.out',
      scrollTrigger: enterTrigger(element),
    },
  )
}

export const clickLoad: AnimationEffect['clickLoad'] = (element, onComplete) => {
  const shutter = createOverlay({
    background:
      'repeating-linear-gradient(0deg, rgba(0,240,255,0.12) 0 2px, transparent 2px 6px), linear-gradient(180deg, #0a1224, #050a14)',
    transformOrigin: 'center center',
    transform: 'scaleY(0)',
  })
  const flash = createOverlay({
    background: 'linear-gradient(90deg, transparent, #7dd3fc, #ffffff, #7dd3fc, transparent)',
    height: '2px',
    top: '50%',
    bottom: 'auto',
    boxShadow: '0 0 24px #00f0ff, 0 0 60px #38bdf8',
    transform: 'scaleX(0)',
    zIndex: '9991',
  })

  const tl = gsap.timeline({ onComplete })
  tl.set(element, { transformPerspective: 1000, transformOrigin: 'center center' })
    .to(element, {
      rotationY: -12,
      scale: 1.04,
      boxShadow: '0 0 50px rgba(0,240,255,0.75)',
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
