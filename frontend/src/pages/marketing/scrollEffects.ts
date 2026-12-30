import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const FULL_MOTION = '(prefers-reduced-motion: no-preference)'
/** From here on the three steps stand next to each other ($bp-md). */
const STEPS_IN_A_ROW = '(min-width: 900px)'

/**
 * What moves with the scroll position on the home page. GSAP only drives style variables and the stylesheet
 * says what they do, so nothing here gets in the way of the hover, float and reveal effects of the same elements:
 * `--drift`  how far an element is on its way through (or out of) the window
 * `--on`     how much one of the three steps has lit up
 * `--line`   how much of the line to the next step is drawn
 * `--grow`   the closing banner reaching its full size
 * `--fan`    how far the cards of one person are fanned out
 * Without this code every variable has its resting value and the page looks finished.
 */
export function startScrollEffects(root: HTMLElement) {
  const media = gsap.matchMedia(root)

  media.add(FULL_MOTION, () => {
    const hero = root.querySelector('section')
    gsap.fromTo(
      '[data-drift="out"]',
      { '--drift': 0 },
      { '--drift': 1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.4 } },
    )

    const panels = new Set(gsap.utils.toArray<HTMLElement>('[data-drift="through"]').map((el) => el.closest('article')!))
    for (const panel of panels)
      gsap.fromTo(
        panel.querySelectorAll('[data-drift="through"]'),
        { '--drift': -1 },
        { '--drift': 1, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: 0.4 } },
      )

    for (const fan of gsap.utils.toArray<HTMLElement>('[data-fan]'))
      gsap.fromTo(
        fan,
        { '--fan': 0 },
        { '--fan': 1, ease: 'power1.out', scrollTrigger: { trigger: fan, start: 'top 90%', end: 'top 40%', scrub: 0.5 } },
      )

    for (const banner of gsap.utils.toArray<HTMLElement>('[data-grow]'))
      gsap.fromTo(
        banner,
        { '--grow': 0 },
        { '--grow': 1, ease: 'power1.out', scrollTrigger: { trigger: banner, start: 'top bottom', end: 'top 65%', scrub: 0.4 } },
      )
  })

  // One step after the other: it lights up, then the line runs on to the next one.
  media.add(`${FULL_MOTION} and ${STEPS_IN_A_ROW}`, () => {
    const steps = gsap.utils.toArray<HTMLElement>('[data-step]')
    if (!steps.length) return
    const story = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: steps[0]!.parentElement, start: 'top 72%', end: 'top 34%', scrub: 0.6 },
    })
    for (const [i, step] of steps.entries()) {
      if (i) story.fromTo(step, { '--on': 0 }, { '--on': 1, duration: 0.5 }, '-=0.15')
      if (i < steps.length - 1) story.fromTo(step, { '--line': 0 }, { '--line': 1, duration: 1 })
    }
  })

  // The plans arrive later and the questions open and close: everything below them moves.
  const measure = gsap.delayedCall(0.2, () => ScrollTrigger.refresh(true)).pause()
  const sizes = new ResizeObserver(() => measure.restart(true))
  sizes.observe(root)

  return () => {
    sizes.disconnect()
    measure.kill()
    media.revert()
  }
}
