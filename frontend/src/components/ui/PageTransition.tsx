import { useTransition, type ReactNode } from 'react'
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { useLeaving } from '../../hooks/useLeaving'
import { entryOf, usePlace, type Entry } from '../../hooks/usePlace'
import styles from './PageTransition.module.scss'

/**
 * Stands in for `<Outlet/>` in a layout: the page you leave fades out, then the next one fades in.
 * `className` is for the box around the page.
 */
export function PageTransition({ className }: { className?: string }) {
  const location = useLocation()
  const entry = entryOf(location, useNavigationType())
  const outlet = useOutlet()
  return (
    <AnimatePresence mode="wait">
      <Page key={entry.path} entry={entry} className={className}>
        {outlet}
      </Page>
    </AnimatePresence>
  )
}

function Page({ entry, className, children }: { entry: Entry; className?: string; children: ReactNode }) {
  // As a transition, so React waits for the code of the next page instead of showing an empty one.
  const [waiting, startTransition] = useTransition()
  const { ref, leaving } = useLeaving<HTMLDivElement>(startTransition)
  usePlace(entry)

  return (
    <>
      <div ref={ref} className={[styles.page, className].filter(Boolean).join(' ')} data-leaving={leaving || undefined} inert={leaving}>
        {children}
      </div>
      {waiting && <div className={styles.waiting} role="status" aria-label="Loading page" />}
    </>
  )
}
