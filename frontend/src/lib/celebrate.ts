import { prefersReducedMotion } from './motion'

// Brand colours: royal purple, gold and lavender.
const COLORS = ['#6b3fa0', '#d4a94f', '#b79be0', '#452269', '#e8cf97']
const DURATION_MS = 2300
const STEPS = 18

const between = (min: number, max: number) => min + Math.random() * (max - min)

/** Key frames of one piece: shot upwards, slowed down by the air, then falling and fading out. */
function flight(reach: number): Keyframe[] {
  const angle = between(-1.15, 1.15)
  const speed = between(520, 1500) * reach
  const vx = Math.sin(angle) * speed
  const vy = -Math.cos(angle) * speed
  const drag = 2.4
  const gravity = 1150
  const spin = between(-720, 720)
  const flutter = between(360, 1080)
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const progress = i / STEPS
    const t = (progress * DURATION_MS) / 1000
    const eased = (1 - Math.exp(-drag * t)) / drag
    const x = vx * eased
    const y = vy * eased + (gravity / drag) * (t - eased)
    return {
      transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(spin * progress).toFixed(0)}deg) rotateX(${(flutter * progress).toFixed(0)}deg)`,
      opacity: progress < 0.7 ? 1 : (1 - progress) / 0.3,
    }
  })
}

/**
 * A short burst of confetti over the whole page, for moments like a card going online.
 * Purely decorative: it never blocks clicks, removes itself, and stays away when less motion is preferred.
 */
export function celebrate() {
  if (prefersReducedMotion() || typeof Element.prototype.animate !== 'function') return
  const small = window.innerWidth < 600
  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.dataset.confetti = ''
  Object.assign(layer.style, { position: 'fixed', inset: '0', zIndex: '2100', overflow: 'hidden', pointerEvents: 'none' })

  for (let i = 0; i < (small ? 55 : 100); i++) {
    const piece = document.createElement('i')
    const size = between(6, 11)
    Object.assign(piece.style, {
      position: 'absolute',
      left: '50%',
      top: '64%',
      width: `${size}px`,
      height: `${i % 4 === 0 ? size : size * 1.7}px`,
      borderRadius: i % 4 === 0 ? '50%' : '2px',
      background: COLORS[i % COLORS.length],
    })
    layer.append(piece)
  }
  document.body.append(layer)
  for (const piece of layer.children) piece.animate(flight(small ? 0.62 : 1), { duration: DURATION_MS, fill: 'both' })
  window.setTimeout(() => layer.remove(), DURATION_MS)
}
