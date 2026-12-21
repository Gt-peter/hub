/**
 * cyber-flip
 *  - scrollEnter: 좌/우에서 3D 로 기울어진 채 파도를 타듯 미끄러져 들어와
 *                 부드럽게 감속(power3.out)하며 정면으로 서고, 달빛 잔상(글로우 펄스)이 남음
 *  - clickLoad  : 카드가 달빛에 번쩍이며 90° 플립 → 수평선 빛줄기 뒤로 밤바다 물결 셔터가 화면을 덮음
 */
import { gsap } from '../gsap'
import type { AnimationEffect } from '@/types/project'
import { PALETTE, addGlowPulse, createOverlay, enterOffset, enterTrigger } from './shared'

export const scrollEnter: AnimationEffect['scrollEnter'] = (element, direction) => {
  const { x, y } = enterOffset(direction, 130)
  const tilt = direction === 'left' ? 26 : direction === 'right' ? -26 : 0
  const tl = gsap.timeline({ scrollTrigger: enterTrigger(element) })

  tl.fromTo(
    element,
    {
      x,
      y: y + 22,
      rotationY: tilt,
      rotationX: direction === 'up' ? 18 : 5,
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
    // 수면 물결 줄무늬 + 밤바다
    background: `repeating-radial-gradient(ellipse 140% 30% at 50% 100%, transparent 0 18px, rgba(125,211,252,0.12) 18px 19px), linear-gradient(180deg, ${PALETTE.night}, ${PALETTE.nightDeep})`,
    transformOrigin: 'center center',
    transform: 'scaleY(0)',
  })
  const flash = createOverlay({
    // 수평선 위로 번지는 달빛
    background: `linear-gradient(90deg, transparent, ${PALETTE.moonSoft}, ${PALETTE.star}, ${PALETTE.moonSoft}, transparent)`,
    height: '2px',
    top: '50%',
    bottom: 'auto',
    boxShadow: `0 0 24px ${PALETTE.moon}, 0 0 60px ${PALETTE.starCyan}`,
    transform: 'scaleX(0)',
    zIndex: '9991',
  })

  const tl = gsap.timeline({ onComplete })
  tl.set(element, { transformPerspective: 1000, transformOrigin: 'center center' })
    .to(element, {
      rotationY: -12,
      scale: 1.04,
      boxShadow: '0 0 50px rgba(56,189,248,0.7), 0 0 90px rgba(186,230,253,0.3)',
      filter: 'brightness(1.45)',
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
