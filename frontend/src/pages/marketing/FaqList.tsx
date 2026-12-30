import { useRef, type MouseEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import { animate } from 'motion/mini'
import { prefersReducedMotion } from '../../lib/motion'
import styles from './Marketing.module.scss'

/** Accessible accordion built on native <details>; shared by the home and pricing pages. */
export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className={styles.faq}>
      {items.map((item) => (
        <Question key={item.q} {...item} />
      ))}
    </div>
  )
}

function Question({ q, a }: { q: string; a: string }) {
  const box = useRef<HTMLDetailsElement>(null)
  const answer = useRef<HTMLDivElement>(null)
  const running = useRef<ReturnType<typeof animate> | null>(null)

  /** The browser opens and closes it at once; this lets the answer unfold instead. */
  function toggle(e: MouseEvent) {
    const details = box.current
    const body = answer.current
    if (!details || !body || prefersReducedMotion()) return
    e.preventDefault()
    const opening = !details.open || 'closing' in details.dataset
    const from = details.open ? body.offsetHeight : 0
    running.current?.stop()
    details.open = true
    if (opening) delete details.dataset.closing
    else details.dataset.closing = ''
    body.style.height = 'auto'
    const to = opening ? body.offsetHeight : 0
    const run = animate(body, { height: [`${from}px`, `${to}px`] }, { duration: 0.35, ease: [0.22, 1, 0.36, 1] })
    running.current = run
    void run.then(() => {
      if (running.current !== run) return // clicked again meanwhile
      running.current = null
      body.style.height = ''
      if (opening) return
      details.open = false
      delete details.dataset.closing
    })
  }

  return (
    <details ref={box}>
      <summary onClick={toggle}>
        {q}
        <ChevronDown size={18} aria-hidden />
      </summary>
      <div ref={answer} className={styles.answer}>
        <p>{a}</p>
      </div>
    </details>
  )
}
