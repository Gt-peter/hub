/**
 * 첫 로딩 화면 (#initial-loader, index.html 인라인 마크업)
 *  1) CSS 만으로 연한 파랑 네온 초승달 윤곽이 그려지고 달빛으로 차오르며, 아래 수면에 물결 링이 그려짐
 *     (JS 로드 전에도 재생) + 0 → 100% 카운터
 *  2) 앱 마운트 후: 달이 한 번 밝게 맥동 → 물방울이 떨어진 듯 동심원 파문이 퍼지고 작은 물방울이 튀어 오름
 *  3) 중앙에서부터 둥근 구멍이 번지며 부드럽게 메인 화면이 열리고, 로더 제거
 */
import { gsap, prefersReducedMotion } from './gsap'

const MIN_VISIBLE_MS = 1700 // 초승달과 물결 링이 다 차오를 때까지는 보여준다

/** 로더가 아직 떠 있으면, 화면이 열리는 시점까지 남은 시간(초). 히어로 텍스트 등 첫 연출 지연용 */
export function introDelay(): number {
  if (!document.getElementById('initial-loader') || prefersReducedMotion()) return 0
  return Math.max(0, MIN_VISIBLE_MS - performance.now()) / 1000 + 0.7
}

function makeEl(parent: HTMLElement, styles: Partial<CSSStyleDeclaration>): HTMLSpanElement {
  const el = document.createElement('span')
  Object.assign(el.style, {
    position: 'absolute',
    left: '50%',
    top: '50%',
    pointerEvents: 'none',
    ...styles,
  } satisfies Partial<CSSStyleDeclaration>)
  parent.appendChild(el)
  return el
}

export function dismissInitialLoader(): void {
  const loader = document.getElementById('initial-loader')
  if (!loader) return

  if (prefersReducedMotion()) {
    gsap.to(loader, { autoAlpha: 0, duration: 0.3, onComplete: () => loader.remove() })
    return
  }

  const wait = Math.max(0, MIN_VISIBLE_MS - performance.now()) / 1000
  const svg = loader.querySelector<SVGSVGElement>('svg')
  const label = loader.querySelector<HTMLElement>('.il-label')
  const percent = document.getElementById('il-percent')

  // 인라인 카운터를 넘겨받아, 화면이 열리기 직전 100% 에 닿도록 이어서 센다
  if (percent) {
    percent.dataset.done = '1'
    const counter = { v: parseInt(percent.textContent ?? '0', 10) || 0 }
    gsap.to(counter, {
      v: 100,
      duration: Math.max(wait, 0.25),
      ease: 'power1.out',
      onUpdate: () => void (percent.textContent = `${Math.round(counter.v)}%`),
    })
  }

  // 물방울 파문 (가로로 납작한 원 = 수면 원근)
  const ripples = [0, 1, 2].map(() =>
    makeEl(loader, {
      width: '40px',
      height: '40px',
      marginLeft: '-20px',
      marginTop: '-20px',
      borderRadius: '9999px',
      border: '1.5px solid rgba(125, 211, 252, 0.8)',
      boxShadow: '0 0 14px rgba(56, 189, 248, 0.6), inset 0 0 10px rgba(56, 189, 248, 0.3)',
      opacity: '0',
    }),
  )
  // 튀어 오르는 작은 물방울
  const drops = Array.from({ length: 14 }, (_, i) =>
    makeEl(loader, {
      width: `${gsap.utils.random(3, 6)}px`,
      height: `${gsap.utils.random(3, 6)}px`,
      borderRadius: '9999px',
      background: i % 3 === 0 ? '#F8FAFC' : '#7DD3FC',
      boxShadow: '0 0 8px #38BDF8',
      opacity: '0',
    }),
  )

  const hole = { r: 0 }
  const maxR = Math.hypot(innerWidth, innerHeight) / 2 + 80
  const applyMask = () => {
    const m = `radial-gradient(circle at 50% 50%, transparent ${hole.r}px, #000 ${hole.r + 90}px)`
    loader.style.setProperty('mask-image', m)
    loader.style.setProperty('-webkit-mask-image', m)
  }

  const tl = gsap.timeline({ delay: wait, onComplete: () => loader.remove() })
  tl.to(label, { autoAlpha: 0, y: 8, duration: 0.35 }, 0.15)
    // 달이 한 번 밝게 맥동
    .to(svg, { scale: 1.06, filter: 'brightness(1.5)', duration: 0.35, ease: 'sine.out' }, 0)
    .to(svg, { scale: 0.9, autoAlpha: 0, y: 10, duration: 0.6, ease: 'power2.in' }, 0.35)
  // 동심원 파문
  ripples.forEach((r, i) => {
    tl.fromTo(
      r,
      { opacity: 0.9, scaleX: 0.4, scaleY: 0.4 * 0.55 },
      { scaleX: 9 + i * 4, scaleY: (9 + i * 4) * 0.55, opacity: 0, duration: 1.4, ease: 'sine.out' },
      0.3 + i * 0.16,
    )
  })
  // 물방울이 튀어 올랐다 떨어짐
  drops.forEach((d) => {
    const angle = gsap.utils.random(-Math.PI * 0.9, -Math.PI * 0.1) // 위쪽 부채꼴
    const dist = gsap.utils.random(50, 120)
    const dx = Math.cos(angle) * dist
    const peak = Math.sin(angle) * dist
    const dur = gsap.utils.random(0.8, 1.1)
    tl.set(d, { opacity: 1, x: 0, y: 0 }, 0.32)
      .to(d, { x: dx, duration: dur, ease: 'none' }, 0.32)
      .to(d, { y: peak, duration: dur * 0.45, ease: 'power2.out' }, 0.32)
      .to(d, { y: peak + 70, opacity: 0, duration: dur * 0.55, ease: 'power2.in' }, 0.32 + dur * 0.45)
  })
  // 중앙에서부터 화면이 부드럽게 열림
  tl.to(hole, { r: maxR, duration: 1.2, ease: 'power3.inOut', onUpdate: applyMask }, 0.45)
}
