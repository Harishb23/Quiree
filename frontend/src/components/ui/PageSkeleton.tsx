import type { ReactNode } from 'react'
import { useTakesOver } from '../../hooks/useTakesOver'
import { Skeleton } from './Feedback'
import styles from './PageSkeleton.module.scss'

/** What a page mostly consists of. */
export type PageShape = 'dashboard' | 'cards' | 'plans' | 'billing' | 'form' | 'split' | 'list'

const repeat = (n: number, item: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => item(i))

const line = (width: string, height = 12) => <Skeleton width={width} height={height} radius={6} />

const plans = () => (
  <>
    <div className={styles.toggle}>
      <Skeleton width={264} height={46} radius={23} />
    </div>
    <div className={styles.plans}>
      {repeat(3, (i) => (
        <div key={i} className={[styles.card, styles.plan].join(' ')}>
          <SkeletonRow />
          {line('40%', 28)}
          {repeat(6, (n) => (
            <Skeleton key={n} width={`${88 - ((n * 17) % 40)}%`} height={12} radius={6} />
          ))}
          <Skeleton height={42} radius={10} />
        </div>
      ))}
    </div>
  </>
)

const shapes: Record<PageShape, () => ReactNode> = {
  dashboard: () => (
    <>
      <div className={styles.tiles}>
        {repeat(4, (i) => (
          <div key={i} className={styles.card}>
            <Skeleton width={44} height={44} radius={22} />
            {line('45%', 20)}
            {line('80%')}
          </div>
        ))}
      </div>
      <div className={styles.card}>
        {line('30%', 18)}
        <Skeleton height={230} radius={14} />
      </div>
    </>
  ),
  cards: () => (
    <div className={styles.cards}>
      {repeat(3, (i) => (
        <div key={i} className={styles.card}>
          <SkeletonRow />
          {line('90%')}
          {line('60%')}
          <Skeleton height={36} radius={10} />
        </div>
      ))}
    </div>
  ),
  plans,
  // The notice and the current plan come before the plans.
  billing: () => (
    <>
      <div className={styles.notice}>
        <Skeleton height="100%" radius={10} />
      </div>
      <div className={[styles.card, styles.current].join(' ')}>
        <SkeletonRow />
      </div>
      {plans()}
    </>
  ),
  form: () => (
    <div className={styles.card}>
      {line('35%', 18)}
      <div className={styles.fields}>
        {repeat(6, (i) => (
          <div key={i}>
            {line('30%')}
            <Skeleton height={42} radius={10} />
          </div>
        ))}
      </div>
    </div>
  ),
  split: () => (
    <div className={styles.split}>
      <div className={[styles.card, styles.centred].join(' ')}>
        <Skeleton width="min(240px, 100%)" height={240} radius={20} />
        {line('45%')}
      </div>
      <div className={styles.card}>
        {line('45%', 18)}
        {line('95%')}
        {line('80%')}
        {line('60%')}
        <Skeleton width="50%" height={42} radius={10} />
      </div>
    </div>
  ),
  list: () => (
    <div className={styles.card}>
      <SkeletonRows />
    </div>
  ),
}

/** Outlines of a page while its data is on the way, about where things are going to be. */
export function PageSkeleton({ shape, label = 'Loading…', header = true }: { shape: PageShape; label?: string; header?: boolean }) {
  const takesOver = useTakesOver()
  return (
    <div className={styles.page} role="status" data-loader="" data-now={takesOver || undefined}>
      <span className="sr-only">{label}</span>
      {header && (
        <div className={styles.header}>
          <Skeleton width="min(260px, 70%)" height={30} />
          <Skeleton width="min(460px, 95%)" height={14} radius={6} />
        </div>
      )}
      {shapes[shape]()}
    </div>
  )
}

function SkeletonRow() {
  return (
    <div className={styles.row}>
      <Skeleton width={40} height={40} radius={20} />
      <div>
        {line('55%', 14)}
        {line('35%')}
      </div>
    </div>
  )
}

/** Rows of a list that is still loading. */
export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className={styles.rows} aria-hidden>
      {repeat(count, (i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  )
}
