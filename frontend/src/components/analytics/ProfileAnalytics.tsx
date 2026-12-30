import type { ReactNode } from 'react'
import { useState } from 'react'
import { BarChart3, Contact, Eye, Lock, QrCode, Share2 } from 'lucide-react'
import { analyticsApi } from '../../api/endpoints'
import { useAsync } from '../../hooks/useAsync'
import { useSlidingPill } from '../../hooks/useSlidingPill'
import { TrendChart } from '../business/insights/TrendChart'
import { Button } from '../ui/Button'
import { CountUp } from '../ui/CountUp'
import { ErrorState, Skeleton } from '../ui/Feedback'
import { CardHeader, GlassCard } from '../ui/Surface'
import styles from './ProfileAnalytics.module.scss'

const CHANNEL: Record<string, string> = { phone: 'Calls', whatsapp: 'WhatsApp', email: 'Email', directions: 'Directions', website: 'Website' }

/**
 * Real visitor numbers recorded from the public profile (no estimates). Headline totals are shown on every plan;
 * the daily chart and channel breakdown are part of Pro's profile analytics.
 */
export function ProfileAnalytics() {
  const [days, setDays] = useState(30)
  const rangeRef = useSlidingPill<HTMLDivElement>()
  const { data, error, reload } = useAsync(() => analyticsApi.profile(days), [days])

  return (
    <GlassCard>
      <CardHeader
        title="Profile analytics"
        subtitle={`Last ${days} days · counted from real visits (bots and your own visits excluded)`}
        action={
          <div ref={rangeRef} className={styles.range} role="group" aria-label="Date range">
            {[7, 30, 90].map((d) => (
              <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>
                {d}d
              </button>
            ))}
          </div>
        }
      />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        <>
          <div className={styles.kpis}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} height={108} radius={14} />
            ))}
          </div>
          <div className={styles.detail}>
            <Skeleton height={300} radius={14} />
          </div>
        </>
      ) : (
        <>
          <div className={styles.kpis}>
            <Kpi icon={<Eye />} label="Profile views" value={data.views} />
            <Kpi icon={<QrCode />} label="QR scans & direct opens" value={data.directOpens} hint="Visits with no referring site" />
            <Kpi icon={<BarChart3 />} label="Contact clicks" value={data.contactClicks} />
            <Kpi icon={<Contact />} label="Contacts saved" value={data.contactSaves} />
            <Kpi icon={<Share2 />} label="Shares" value={data.shares} />
          </div>
          {data.views === 0 && data.contactClicks === 0 ? (
            <p className={styles.empty}>No visits in this period yet. Share your profile link or QR code to start seeing activity here.</p>
          ) : data.enabled ? (
            <div className={styles.detail}>
              <TrendChart
                title="Daily visitors"
                series={[
                  { key: 'views', label: 'Views', color: '#6b3fa0' },
                  { key: 'direct', label: 'QR / direct', color: '#c49a3a' },
                  { key: 'clicks', label: 'Contact clicks', color: '#1e8e5a' },
                ]}
                points={data.series.map((p) => ({ date: p.day, values: { views: p.views, direct: p.directOpens, clicks: p.contactClicks } }))}
              />
              {data.topChannels.length > 0 && (
                <ul className={styles.channels}>
                  {data.topChannels.map((c) => (
                    <li key={c.key}>
                      <span>{CHANNEL[c.key] ?? c.key}</span>
                      <strong>{c.value}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className={styles.locked}>
              <Lock aria-hidden />
              <span>Daily charts and contact-channel breakdown are included in Pro.</span>
              <Button size="sm" variant="premium" to="/dashboard/subscription?plan=pro">
                See plans
              </Button>
            </div>
          )}
        </>
      )}
    </GlassCard>
  )
}

function Kpi({ icon, label, value, hint }: { icon: ReactNode; label: string; value: number; hint?: string }) {
  return (
    <div className={styles.kpi} title={hint}>
      <span className={styles.kpiIcon}>{icon}</span>
      <strong>
        <CountUp value={value} />
      </strong>
      <span>{label}</span>
    </div>
  )
}
