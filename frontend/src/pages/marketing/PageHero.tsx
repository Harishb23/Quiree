import type { ReactNode } from 'react'
import { PhotoWall } from '../../components/ui/PhotoWall'
import styles from './Marketing.module.scss'

/** The top of an inner page, in front of the photos. With a `visual` the text stands on the left. */
export function PageHero({ children, visual, shift }: { children: ReactNode; visual?: ReactNode; shift?: number }) {
  return (
    <div className={styles.photoArea}>
      <PhotoWall variant="hero" shift={shift} />
      <header className={visual ? `${styles.pageHero} ${styles.pageHeroSplit}` : styles.pageHero}>
        {visual ? <div>{children}</div> : children}
        {visual}
      </header>
    </div>
  )
}
