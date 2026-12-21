/**
 * 첫 로딩 화면 (#initial-loader, index.html 인라인 마크업)
 *  1) CSS 만으로 엔소(円相) 붓터치 링이 그려지고 달빛이 차오름 (JS 로드 전에도 재생)
 *  2) 앱 마운트 후: 링이 한 번 밝게 맥동 → 중심에서 꽃잎이 퍼지듯 흩날림
 *  3) 중앙에서부터 둥근 구멍이 번지며 메인 화면이 열리고, 로더 제거
 */
import { gsap, prefersReducedMotion } from './gsap'

const MIN_VISIBLE_MS = 1600 // 링이 다 그려질 때까지는 보여준다
const PETAL_COLORS = ['#FDA4AF', '#F472B6', '#7DD3FC', '#38BDF8', '#FFE4EC']

function makePetal(parent: HTMLElement, color: string): HTMLSpanElement {
  const el = document.createElement('span')
  const size = gsap.utils.random(9, 16)
  Object.assign(el.style, {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: `${size}px`,
    height: `${size * 1.25}px`,
    marginLeft: `${-size / 2}px`,
    marginTop: `${-size * 0.625}px`,
    // 끝이 살짝 갈라진 벚꽃잎 실루엣
    borderRadius: '50% 50% 50% 50% / 62% 62% 38% 38%',
    clipPath: 'polygon(0 0, 42% 0, 50% 12%, 58% 0, 100% 0, 100% 100%, 0 100%)',
    background: `radial-gradient(circle at 50% 70%, #fff 0%, ${color} 55%, transparent 100%)`,
    boxShadow: `0 0 12px ${color}`,
    opacity: '0',
    pointerEvents: 'none',
  } satisfies Partial<CSSStyleDeclaration>)
  parent.appendChild(el)
  return el
}

/** 로더가 아직 떠 있으면, 화면이 열리는 시점까지 남은 시간(초). 히어로 텍스트 등 첫 연출 지연용 */
export function introDelay(): number {
  if (!document.getElementById('initial-loader') || prefersReducedMotion()) return 0
  return Math.max(0, MIN_VISIBLE_MS - performance.now()) / 1000 + 0.7
}

export function dismissInitialLoader(): void {
  const loader = document.getElementById('initial-loader')
  if (!loader) return

  if (prefersReducedMotion()) {
    gsap.to(loader, { autoAlpha: 0, duration: 0.3, onComplete: () => loader.remove() })
    return
  }

  const wait = Math.max(0, MIN_VISIBLE_MS - performance.now()) / 1000
  const stage = loader.querySelector<HTMLElement>('.il-stage') ?? loader
  const rings = loader.querySelectorAll<SVGPathElement>('.il-enso')
  const moon = loader.querySelector<HTMLElement>('.il-moon')
  const label = loader.querySelector<HTMLElement>('.il-label')

  const petals = Array.from({ length: 18 }, (_, i) => makePetal(stage, PETAL_COLORS[i % PETAL_COLORS.length]!))
  const hole = { r: 0 }
  const maxR = Math.hypot(innerWidth, innerHeight) / 2 + 80
  const applyMask = () => {
    const m = `radial-gradient(circle at 50% 50%, transparent ${hole.r}px, #000 ${hole.r + 60}px)`
    loader.style.setProperty('mask-image', m)
    loader.style.setProperty('-webkit-mask-image', m)
  }

  const percent = document.getElementById('il-percent')
  const tl = gsap.timeline({ delay: wait, onComplete: () => loader.remove() })
  if (percent) {
    // 인라인 카운터를 넘겨받아, 화면이 열리기 직전 100% 에 닿도록 이어서 센다
    percent.dataset.done = '1'
    const counter = { v: parseInt(percent.textContent ?? '0', 10) || 0 }
    gsap.to(counter, {
      v: 100,
      duration: Math.max(wait, 0.25),
      ease: 'power1.out',
      onUpdate: () => void (percent.textContent = `${Math.round(counter.v)}%`),
    })
  }
  tl.to(label, { autoAlpha: 0, duration: 0.3 }, 0.15)
    // 링이 밝게 한 번 맥동
    .to(rings, { scale: 1.08, transformOrigin: '50% 50%', duration: 0.35, ease: 'sine.out' }, 0)
    .to(moon, { opacity: 0.9, scale: 1.25, duration: 0.35, ease: 'sine.out' }, 0)
    // 꽃잎이 퍼지듯 흩날림
    .add(() => {
      petals.forEach((p, i) => {
        const angle = (Math.PI * 2 * i) / petals.length + gsap.utils.random(-0.2, 0.2)
        const dist = gsap.utils.random(140, 320)
        gsap
          .timeline()
          .set(p, { opacity: 1, scale: 0.2, rotation: gsap.utils.random(0, 360) })
          .to(p, {
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist + 40,
            scale: gsap.utils.random(0.8, 1.3),
            rotation: `+=${gsap.utils.random(120, 300)}`,
            duration: gsap.utils.random(1.1, 1.6),
            ease: 'power3.out',
          })
          .to(p, { opacity: 0, duration: 0.6, ease: 'power1.in' }, '-=0.7')
      })
    }, 0.2)
    .to([rings, moon], { scale: 1.6, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 0.3)
    // 중앙에서부터 화면이 열림
    .to(hole, { r: maxR, duration: 1.1, ease: 'power3.inOut', onUpdate: applyMask }, 0.35)
}
