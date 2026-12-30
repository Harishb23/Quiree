import { whenSeen } from '../../lib/whenSeen'
import styles from './Meter.module.scss'

/** How much is done: a bar that fills up once it comes into view. */
export function Meter({ percent }: { percent: number }) {
  return (
    <div ref={whenSeen} className={styles.track}>
      <div className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  )
}
