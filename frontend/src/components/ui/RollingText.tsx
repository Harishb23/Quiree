import { useState } from 'react'
import styles from './RollingText.module.scss'

/** Text that rolls over like a counter wheel when it changes, e.g. a price. The first value just stands there. */
export function RollingText({ value, down = false }: { value: string; down?: boolean }) {
  const [state, setState] = useState({ value, previous: '' })
  if (state.value !== value) setState({ value, previous: state.value })
  if (!state.previous) return value
  return (
    <span key={value} className={down ? `${styles.roll} ${styles.down}` : styles.roll} data-previous={state.previous}>
      <span>{value}</span>
    </span>
  )
}
