import { photoWall } from '../../content/photos'
import styles from './PhotoWall.module.scss'

const PER_COLUMN = 6
/** Every column begins at another photo, so that the same one is never next to itself. */
const starts = [0, 6, 3, 9, 1, 7]

/**
 * Columns of photos behind a page or a part of it. Decoration only.
 * - `page`: behind the whole window, gliding (sign-in pages; they bring their own veil)
 * - `hero`: behind the top of a page over the full width, gliding, quiet behind the words in the middle
 * - `sides`: fills the empty margins of a section, standing still
 * - `band`: inside a purple box, shining through its colour
 * - `message`: behind a single card in the middle of the window, gliding; the card needs `position: relative`
 * - `floor`: along the bottom of the window on the pages after signing in, very quiet, standing still;
 *   what follows it needs `position: relative`
 * For `hero`, `sides` and `band` the parent needs `position: relative; isolation: isolate`.
 */
export function PhotoWall({
  variant = 'page',
  shift = 0,
}: {
  variant?: 'page' | 'hero' | 'sides' | 'band' | 'message' | 'floor'
  /** Begins so many photos later (0–11), so that two walls on one page don't look the same. */
  shift?: number
}) {
  const columns = starts.map((start) =>
    Array.from({ length: PER_COLUMN }, (_, i) => photoWall[(start + shift + i) % photoWall.length]!),
  )
  const glides = variant === 'page' || variant === 'hero' || variant === 'message'
  return (
    <div className={`${styles.wall} ${styles[variant]}`} aria-hidden data-photo-wall={variant}>
      <div className={styles.columns}>
        {columns.map((photos, c) => (
          // Twice the same photos: after half its length a gliding column looks as it did at the start.
          <div key={c} className={styles.column}>
            {(glides ? [...photos, ...photos] : photos).map((src, i) => (
              <img key={i} src={src} alt="" decoding="async" loading="lazy" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
