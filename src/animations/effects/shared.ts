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

/** 테마 색상 (연한 파랑 네온 · 밤벚꽃 핑크 네온) */
export const PALETTE = {
  moon: '#38BDF8',
  moonSoft: '#7DD3FC',
  moonLight: '#E0F2FE',
  sakura: '#F472B6',
  sakuraSoft: '#FDA4AF',
  night: '#060913',
  nightDeep: '#0C1326',
} as const

/**
 * 봄바람 네온 잔상: 등장 직후 은은한 글로우 펄스 (파랑 → 벚꽃빛으로 번졌다 사라짐)
 * timeline 의 position 위치에 추가한다. 끝나면 인라인 글로우를 지워 CSS hover 가 다시 적용되도록.
 */
export function addGlowPulse(tl: gsap.core.Timeline, element: HTMLElement, position: gsap.Position = '-=0.7') {
  tl.fromTo(
    element,
    { boxShadow: '0 0 0px rgba(56,189,248,0), 0 0 0px rgba(244,114,182,0)' },
    {
      keyframes: [
        { boxShadow: '0 0 34px rgba(56,189,248,0.55), 0 0 12px rgba(244,114,182,0.15)', duration: 0.35, ease: 'sine.out' },
        { boxShadow: '0 0 22px rgba(56,189,248,0.2), 0 0 46px rgba(244,114,182,0.28)', duration: 0.45, ease: 'sine.inOut' },
        { boxShadow: '0 0 0px rgba(56,189,248,0), 0 0 0px rgba(244,114,182,0)', duration: 0.7, ease: 'sine.in' },
      ],
    },
    position,
  )
  tl.eventCallback('onComplete', () => void gsap.set(element, { clearProps: 'filter,boxShadow' }))
  return tl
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
