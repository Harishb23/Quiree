import { Fragment, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { useLeaving } from '../../hooks/useLeaving'
import { holdPage } from '../../lib/holdPage'
import styles from './Surface.module.scss'

export function GlassCard({
  className,
  padded = true,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { padded?: boolean }) {
  return (
    <div className={[styles.card, padded && styles.padded, className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className={styles.cardHeader}>
      <div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

interface DialogProps {
  title: ReactNode
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

/**
 * Opens and closes smoothly. A component that contains an open `Modal` and is itself only there for a while
 * goes into `<WhileOpen>` where it is used; otherwise the dialog would vanish together with it.
 */
export function Modal({ open, ...dialog }: DialogProps & { open: boolean }) {
  return createPortal(<WhileOpen>{open && <Dialog {...dialog} />}</WhileOpen>, document.body)
}

/**
 * Keeps a dialog until it has faded out. The next one is always a new one, also when the last is not quite gone
 * yet: what was typed into one dialog must never turn up in another.
 */
export function WhileOpen({ children }: { children: ReactNode }) {
  const open = !!children
  const [last, setLast] = useState({ open, change: 0 })
  if (last.open !== open) setLast({ open, change: last.change + 1 })
  return <AnimatePresence propagate>{open && <Fragment key={last.change}>{children}</Fragment>}</AnimatePresence>
}

function Dialog({ title, onClose, children, footer, size = 'md' }: DialogProps) {
  const { ref, leaving } = useLeaving<HTMLDivElement>()
  const dialogRef = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  // The page is usable again as soon as the dialog starts to close.
  useEffect(() => {
    if (leaving) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    document.addEventListener('keydown', onKey)
    const letGo = holdPage()
    dialogRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      letGo()
      previouslyFocused?.focus?.()
    }
  }, [leaving])

  return (
    <div
      ref={ref}
      className={styles.backdrop}
      data-leaving={leaving || undefined}
      inert={leaving}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        className={[styles.modal, styles[size]].join(' ')}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        tabIndex={-1}
      >
        <div className={styles.modalHeader}>
          <h2>{title}</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>
        <div className={styles.modalBody}>{children}</div>
        {footer && <div className={styles.modalFooter}>{footer}</div>}
      </div>
    </div>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={[styles.toggle, checked && styles.toggleOn].filter(Boolean).join(' ')}
      onClick={() => onChange(!checked)}
    >
      <span className={styles.knob} />
    </button>
  )
}
