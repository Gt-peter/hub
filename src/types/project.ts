/// <reference types="gsap" />

/** 애니메이션 키. registry.ts 에 등록된 값 외의 문자열도 허용(→ fallback) */
export type AnimationId = 'neon-slide-warp' | 'cyber-flip' | (string & {})

export interface Project {
  /** 고유 식별자 (썸네일 파일명으로도 사용: public/thumbnails/{id}.png) */
  id: string
  title: string
  /** 이동할 배포 사이트 URL */
  url: string
  /** 한 줄 설명 */
  description: string
  /** 시작일 YYYY-MM-DD */
  startDate: string
  /** 배포일 YYYY-MM-DD, 배포 예정이면 null */
  deployDate: string | null
  /** 분류 태그 (예: "Web App", "Tool") */
  category: string
  /** 미리보기 이미지 경로. 비었거나 로드 실패 시 네온 플레이스홀더 */
  thumbnail?: string | null
  animation_id: AnimationId
}

/** 스크롤 등장 방향 */
export type EnterDirection = 'left' | 'right' | 'up'

export type ScrollEnterFn = (element: HTMLElement, direction: EnterDirection) => gsap.core.Animation | void
export type ClickLoadFn = (element: HTMLElement, onComplete: () => void) => gsap.core.Animation | void

/** animation_id 하나에 매핑되는 이중 애니메이션 */
export interface AnimationEffect {
  scrollEnter: ScrollEnterFn
  clickLoad: ClickLoadFn
}
