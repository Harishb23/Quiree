import { lazy, Suspense } from 'react'
import { prefersReducedMotion } from '../../lib/motion'
import type { IllustrationProps } from './IllustrationPlayer'

const Player = lazy(() =>
  import('./IllustrationPlayer').catch(() => ({ default: ({ instead }: IllustrationProps) => <>{instead}</> })),
)

/** A small drawing (Lottie) that puts itself together once and then stands still. Fills the box it is in. */
export function Illustration(props: IllustrationProps) {
  if (prefersReducedMotion()) return <>{props.instead}</>
  return (
    <Suspense fallback={props.instead}>
      <Player {...props} />
    </Suspense>
  )
}
