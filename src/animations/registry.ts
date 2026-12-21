/**
 * animation_id → { scrollEnter, clickLoad } 이중 매핑 테이블
 *
 * 새 애니메이션 추가 방법:
 *  1) effects/ 에 scrollEnter, clickLoad 를 export 하는 모듈 작성
 *  2) 아래 registry 에 한 줄 등록
 *  3) projects.json 의 animation_id 에 키 입력
 */
import { gsap, prefersReducedMotion } from './gsap'
import type { AnimationEffect, AnimationId } from '@/types/project'
import neonSlideWarp from './effects/neonSlideWarp'
import cyberFlipTransition from './effects/cyberFlipTransition'
import { addGlowPulse, enterOffset, enterTrigger } from './effects/shared'

export const registry: Record<string, AnimationEffect> = {
  'neon-slide-warp': neonSlideWarp,
  'cyber-flip': cyberFlipTransition,
}

/** 등록되지 않은 animation_id 용: 기본 좌우 슬라이드 등장(봄바람 감속 + 네온 잔상) + 즉시 이동 */
export const fallbackEffect: AnimationEffect = {
  scrollEnter(element, direction) {
    const { x, y } = enterOffset(direction)
    const tl = gsap.timeline({ scrollTrigger: enterTrigger(element) })
    tl.fromTo(element, { x, y: y + 16, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 1.1, ease: 'power3.out' })
    return addGlowPulse(tl, element, '-=0.6')
  },
  clickLoad(_element, onComplete) {
    onComplete()
  },
}

/** 모션 최소화 환경: 페이드만, 클릭은 즉시 이동 */
const reducedEffect: AnimationEffect = {
  scrollEnter(element) {
    return gsap.fromTo(
      element,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.4, scrollTrigger: enterTrigger(element) },
    )
  },
  clickLoad(_element, onComplete) {
    onComplete()
  },
}

export function getAnimation(id: AnimationId | null | undefined): AnimationEffect {
  if (prefersReducedMotion()) return reducedEffect
  const effect = id ? registry[id] : undefined
  if (!effect && id && import.meta.env.DEV) {
    console.warn(`[animations] 등록되지 않은 animation_id "${id}" → fallback 사용`)
  }
  return effect ?? fallbackEffect
}
