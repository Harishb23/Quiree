import type { ReactNode } from 'react'
import { LottieLight } from 'lottie-react'
import firstCard from '../../assets/lottie/first-card.json'
import notFound from '../../assets/lottie/not-found.json'

const drawings = { firstCard, notFound }

export interface IllustrationProps {
  name: keyof typeof drawings
  /** Shown until the player is there, without motion, and when it can't be loaded. */
  instead?: ReactNode
}

/** Loaded on demand by Illustration: the player is only needed where there is something to show. */
export default function IllustrationPlayer({ name }: IllustrationProps) {
  return <LottieLight src={drawings[name]} autoplay loop={false} style={{ width: '100%', height: '100%' }} />
}
