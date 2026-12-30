// Same output as the website's formatters (en-IN), written by hand so every phone renders it identically
// without depending on how much of Intl its JavaScript engine ships.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']

function parse(value: string | null | undefined): Date | null {
  if (!value) return null
  const d = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatMonth(value: string | null | undefined): string {
  const d = parse(value)
  return d ? `${MONTHS[d.getMonth()]} ${d.getFullYear()}` : ''
}

export function formatDate(value: string | null | undefined): string {
  const d = parse(value)
  return d ? `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : ''
}

/** "18 Nov" */
export function formatDayMonth(value: string | null | undefined): string {
  const d = parse(value)
  return d ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : ''
}

/** "18:05" → "6:05 pm" */
export function formatTime(hhmm: string | null | undefined): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm ?? '')
  if (!m) return ''
  const h = Number(m[1])
  return `${h % 12 === 0 ? 12 : h % 12}:${m[2]} ${h < 12 ? 'am' : 'pm'}`
}

export function formatDateTime(value: string | null | undefined): string {
  const d = parse(value)
  if (!d) return ''
  const time = formatTime(`${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`)
  return `${formatDate(value)}, ${time}`
}

export function formatDateRange(start?: string | null, end?: string | null, isCurrent?: boolean): string {
  const from = formatMonth(start)
  const to = isCurrent ? 'Present' : formatMonth(end)
  if (from && to) return `${from} – ${to}`
  return from || to
}

export function formatYearRange(start?: number | null, end?: number | null): string {
  if (start && end) return `${start} – ${end}`
  return String(start ?? end ?? '')
}

/** Indian digit grouping: 1234567 → "12,34,567". */
export function groupDigits(n: number): string {
  const sign = n < 0 ? '-' : ''
  const digits = String(Math.abs(Math.trunc(n)))
  if (digits.length <= 3) return sign + digits
  const head = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',')
  return `${sign}${head},${digits.slice(-3)}`
}

const SYMBOLS: Record<string, string> = { INR: '₹', USD: '$', EUR: '€', GBP: '£' }

export function formatMoney(paise: number, currency = 'INR'): string {
  const sign = paise < 0 ? '-' : ''
  const abs = Math.abs(Math.round(paise))
  const rest = abs % 100
  const symbol = SYMBOLS[currency] ?? `${currency} `
  return `${sign}${symbol}${groupDigits(Math.floor(abs / 100))}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`
}

/** Splits newline / bullet separated text into clean list items. */
export function toLines(value: string | null | undefined): string[] {
  if (!value) return []
  return value
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-•*]\s*/, '').trim())
    .filter(Boolean)
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
}

/** Groups skills by category, preserving order. Uncategorised skills go under `fallback`. */
export function groupBy<T>(items: T[], key: (item: T) => string | null | undefined, fallback = 'Skills') {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const k = key(item)?.trim() || fallback
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k)!.push(item)
  }
  return [...groups.entries()].map(([name, values]) => ({ name, items: values }))
}

export const plural = (n: number, one: string, many = `${one}s`) => `${groupDigits(n)} ${n === 1 ? one : many}`

/** "2 modes · 1 business": short facts on one line. When the line is full it breaks between two facts, never inside one. */
export const facts = (...parts: (string | null | undefined | false)[]) =>
  parts
    .filter((p): p is string => !!p)
    .map((p) => p.replace(/ /g, '\u00a0'))
    .join(' · ')
