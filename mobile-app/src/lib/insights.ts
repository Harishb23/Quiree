import type { Review } from '@/types/business'
import { formatDate, formatDayMonth, groupDigits } from '@/lib/format'

/** Chart series colours, the same validated set the website uses. */
export const SERIES_COLORS = {
  views: '#7C4DB1',
  scans: '#D4A94F',
  visitors: '#A98BD6',
} as const

export type DeltaKind = 'up' | 'down' | 'flat' | 'new' | 'none'

export interface Delta {
  kind: DeltaKind
  /** Whole-number percentage change (absolute value), when computable. */
  percent: number | null
  label: string
}

/** Change of `current` versus the previous period of equal length. */
export function delta(current: number, previous: number): Delta {
  if (previous === 0 && current === 0) return { kind: 'none', percent: null, label: 'No activity in either period' }
  if (previous === 0) return { kind: 'new', percent: null, label: 'New this period' }
  const pct = Math.round(((current - previous) / previous) * 100)
  if (pct === 0) return { kind: 'flat', percent: 0, label: 'Same as previous period' }
  return { kind: pct > 0 ? 'up' : 'down', percent: Math.abs(pct), label: `${pct > 0 ? 'Up' : 'Down'} ${Math.abs(pct)}% vs previous period` }
}

/** 1,284 below 10,000; compact above, like the website (12.9K, 1.5L, 3Cr). */
export function formatCount(n: number): string {
  const abs = Math.abs(n)
  if (abs < 10000) return groupDigits(n)
  const round = (size: number) => Math.round((abs / size) * 10) / 10
  const sign = n < 0 ? '-' : ''
  if (round(1e3) < 100) return `${sign}${round(1e3)}K`
  if (round(1e5) < 100) return `${sign}${round(1e5)}L`
  return `${sign}${round(1e7)}Cr`
}

const ago = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'} ago`

/** "just now", "5 minutes ago", "yesterday", "3 days ago" … falls back to a date after 30 days. */
export function relativeTime(iso: string, now: Date = new Date()): string {
  const then = new Date(iso)
  if (Number.isNaN(then.getTime())) return ''
  const seconds = Math.round((now.getTime() - then.getTime()) / 1000)
  if (seconds < 45) return 'just now'
  if (seconds < 3600) return ago(Math.max(1, Math.round(seconds / 60)), 'minute')
  if (seconds < 86400) return ago(Math.round(seconds / 3600), 'hour')
  const days = Math.round(seconds / 86400)
  if (days === 1) return 'yesterday'
  return days < 30 ? ago(days, 'day') : formatDate(iso)
}

/** "18 Nov" style axis / tooltip date for a yyyy-MM-dd string. */
export const shortDate = (date: string): string => formatDayMonth(date) || date

/** Rounds an axis maximum up to a clean value (1, 2, 5 × 10^n). Small ones stay even: half of it is on the axis too. */
export function niceMax(value: number): number {
  if (value <= 6) return value <= 4 ? 4 : 6
  const pow = 10 ** Math.floor(Math.log10(value))
  const n = value / pow
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10
  return step * pow
}

/** Average and 1–5 distribution of approved reviews (the ones customers actually see). */
export function summarize(reviews: Review[]) {
  const approved = reviews.filter((r) => r.status === 'Approved')
  const distribution = [0, 0, 0, 0, 0]
  for (const r of approved) distribution[r.rating - 1]! += 1
  const average = approved.length ? Math.round((approved.reduce((s, r) => s + r.rating, 0) / approved.length) * 10) / 10 : 0
  return { average, count: approved.length, distribution }
}
