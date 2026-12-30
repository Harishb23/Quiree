import { CalendarDays, Eye, Globe, Inbox, MapPin, MessageCircle, Package, Phone, QrCode, ScanLine, Share2, Star, Store, Users, type LucideIcon } from '@/components/ui/icons'
import { formatMoney } from '@/lib/format'
import type { AnalyticsTotals, Offer } from '@/types/business'

export interface Kpi {
  key: string
  label: string
  value: number
  previous: number
  icon: LucideIcon
  gold?: boolean
  hint?: string
}

/** Headline figures, compared with the period before. */
export function kpis(t: AnalyticsTotals, p: AnalyticsTotals): Kpi[] {
  const row = (key: keyof AnalyticsTotals, label: string, icon: LucideIcon, extra?: Pick<Kpi, 'gold' | 'hint'>): Kpi => ({ key, label, value: t[key], previous: p[key], icon, ...extra })
  return [
    row('qrScans', 'QR scans', QrCode, { gold: true }),
    row('uniqueVisitors', 'Unique visitors', Users, { hint: 'Counted once per day' }),
    row('profileViews', 'Profile views', Eye),
    row('productViews', 'Product views', Package),
    row('whatsAppClicks', 'WhatsApp taps', MessageCircle),
    row('callClicks', 'Call taps', Phone),
    row('websiteClicks', 'Website clicks', Globe),
    row('directionsClicks', 'Direction requests', MapPin),
    row('enquiries', 'Enquiries', Inbox),
  ]
}

export function offerValue(o: Pick<Offer, 'discountPercent' | 'discountAmountInPaise'>): string | null {
  if (o.discountPercent) return `${o.discountPercent}% off`
  return o.discountAmountInPaise ? `${formatMoney(o.discountAmountInPaise)} off` : null
}

const ACTIVITY: Record<string, LucideIcon> = {
  scan: ScanLine,
  view: Eye,
  product: Package,
  whatsapp: MessageCircle,
  call: Phone,
  website: Globe,
  directions: MapPin,
  share: Share2,
  enquiry: Inbox,
  review: Star,
  offer: CalendarDays,
}
export const activityIcon = (kind: string): LucideIcon => ACTIVITY[kind] ?? Store
export const isKeyActivity = (kind: string) => kind === 'enquiry' || kind === 'review' || kind === 'scan'
