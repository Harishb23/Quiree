import { CreditCard, Eye, IndianRupee, QrCode, TriangleAlert, Users } from 'lucide-react'
import { adminApi } from '../../api/endpoints'
import { useAsync } from '../../hooks/useAsync'
import { formatMoney } from '../../lib/format'
import { stagger } from '../../lib/motion'
import { whenSeen } from '../../lib/whenSeen'
import { CountUp } from '../../components/ui/CountUp'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import { PremiumBadge } from '../../components/templates/PremiumBadge'
import { TrendChart } from '../../components/business/insights/TrendChart'
import styles from './Admin.module.scss'

export default function AdminOverview() {
  const { data: a, error, reload } = useAsync(() => adminApi.analytics())
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!a)
    return (
      <div className={styles.kpis}>
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} height={190} radius={16} />
        ))}
      </div>
    )
  const kpis = [
    { icon: Users, label: 'Total users', value: a.totalUsers, hint: `${a.personalUsers} personal · ${a.businessUsers} business` },
    { icon: CreditCard, label: 'Active subscriptions', value: a.activeSubscriptions, hint: `${a.premiumUsers} premium · ${a.freeUsers} free users` },
    { icon: IndianRupee, label: 'Revenue (30 days)', value: a.revenueLast30DaysInPaise, money: true, hint: `${formatMoney(a.revenueInPaise)} all time` },
    { icon: TriangleAlert, label: 'Failed payments (30 days)', value: a.failedPaymentsLast30Days, hint: 'Closed or declined checkouts' },
    { icon: Eye, label: 'Profile views', value: a.profileViews, hint: `${a.profileDirectOpens} direct opens (QR / typed)` },
    { icon: QrCode, label: 'Business QR scans', value: a.businessQrScans, hint: `${a.totalBusinesses} businesses · ${a.totalProfiles} profile modes` },
  ]
  const max = Math.max(1, ...a.popularTemplates.map((t) => t.count))
  return (
    <div className={styles.stack}>
      <div className={styles.kpis}>
        {kpis.map(({ icon: Icon, label, value, money, hint }) => (
          <div key={label} className={styles.kpi}>
            <span className={styles.kpiIcon}>
              <Icon aria-hidden />
            </span>
            <span className={styles.kpiLabel}>{label}</span>
            <strong>{money ? <CountUp value={value} format={formatMoney} step={100} /> : <CountUp value={value} />}</strong>
            <small>{hint}</small>
          </div>
        ))}
      </div>
      <div className={styles.two}>
        <section className={styles.panel}>
          <h2>Revenue — last 30 days</h2>
          {a.revenue.length ? (
            <TrendChart
              title="Daily revenue"
              series={[{ key: 'rev', label: 'Revenue (₹)', color: '#6b3fa0' }]}
              points={a.revenue.map((r) => ({ date: r.day, values: { rev: Math.round(r.amountInPaise / 100) } }))}
            />
          ) : (
            <p className={styles.muted}>No captured payments in the last 30 days.</p>
          )}
        </section>
        <section className={styles.panel}>
          <h2>Active subscriptions by plan</h2>
          {a.subscriptionsByPlan.length ? (
            <ul ref={whenSeen} className={styles.bars}>
              {a.subscriptionsByPlan.map((p, i) => (
                <li key={p.name} style={stagger(i)}>
                  <span>{p.name}</span>
                  <span className={styles.bar}>
                    <i style={{ width: `${(p.count / Math.max(1, a.activeSubscriptions)) * 100}%` }} />
                  </span>
                  <strong>{p.count}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>No active paid subscriptions yet.</p>
          )}
        </section>
      </div>
      <section className={styles.panel}>
        <h2>Template usage</h2>
        <ul ref={whenSeen} className={styles.bars}>
          {a.popularTemplates.map((t, i) => (
            <li key={t.key} style={stagger(Math.min(i, 8))}>
              <span>
                {t.name} <PremiumBadge tier={t.requiredTier} size="sm" />
              </span>
              <span className={styles.bar}>
                <i style={{ width: `${(t.count / max) * 100}%` }} />
              </span>
              <strong>{t.count}</strong>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
