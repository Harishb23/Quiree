import { useLayoutEffect, useRef, type ImgHTMLAttributes } from 'react'
import styles from './FadeImg.module.scss'

/** A picture that fades in once it has arrived. One that is already there (from the cache) simply shows. */
export function FadeImg({ className, ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  const ref = useRef<HTMLImageElement>(null)

  useLayoutEffect(() => {
    const img = ref.current
    if (!img || img.complete) return
    img.dataset.loading = ''
    const show = () => {
      delete img.dataset.loading
    }
    img.addEventListener('load', show)
    img.addEventListener('error', show)
    return () => {
      img.removeEventListener('load', show)
      img.removeEventListener('error', show)
      show()
    }
  }, [rest.src])

  return <img ref={ref} className={[styles.img, className].filter(Boolean).join(' ')} {...rest} />
}
