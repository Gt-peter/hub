import { gsap } from '../gsap'
import type { EnterDirection } from '@/types/project'

/** 클릭 로드 시 body 에 붙이는 전환 오버레이 표식 (BFCache 복구 시 일괄 제거) */
export const OVERLAY_ATTR = 'data-transition-overlay'

/** 방향 → 시작 오프셋. left: 왼쪽에서 오른쪽으로 (x -120 → 0) */
export function enterOffset(direction: EnterDirection, distance = 120): { x: number; y: number } {
  switch (direction) {
    case 'left':
      return { x: -distance, y: 0 }
    case 'right':
      return { x: distance, y: 0 }
    default:
      return { x: 0, y: distance * 0.6 }
  }
}

/** 공통 ScrollTrigger 옵션: 화면 85% 지점 진입 시 1회 재생 */
export function enterTrigger(element: HTMLElement): ScrollTrigger.Vars {
  return {
    trigger: element,
    start: 'top 85%',
    toggleActions: 'play none none none',
    once: true,
  }
}

/** 화면 전체를 덮는 전환 오버레이 생성 */
export function createOverlay(styles: Partial<CSSStyleDeclaration> = {}): HTMLDivElement {
  const el = document.createElement('div')
  el.setAttribute(OVERLAY_ATTR, '')
  Object.assign(el.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '9990',
    pointerEvents: 'none',
    ...styles,
  })
  document.body.appendChild(el)
  return el
}

/** 요소 중심 좌표 (뷰포트 기준) */
export function centerOf(element: HTMLElement): { x: number; y: number } {
  const r = element.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

/** 남아 있는 전환 오버레이 모두 제거 */
export function removeOverlays(): void {
  document.querySelectorAll(`[${OVERLAY_ATTR}]`).forEach((el) => {
    gsap.killTweensOf(el)
    el.remove()
  })
}
