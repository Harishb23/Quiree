import { useState } from 'react'
import { PauseCircle, PlayCircle, Search } from 'lucide-react'
import { adminApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/client'
import { useAsync } from '../../hooks/useAsync'
import { formatDate, formatMoney } from '../../lib/format'
import type { AdminSubscription } from '../../types/admin'
import { Button } from '../../components/ui/Button'
import { Badge, EmptyState, ErrorState } from '../../components/ui/Feedback'
import { PageSkeleton } from '../../components/ui/PageSkeleton'
import { TextArea } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Surface'
import { FilterTabs, Pagination } from '../../components/ui/Widgets'
import { useToast } from '../../components/ui/Toast'
import styles from './Admin.module.scss'

const PAGE = 20
const subTone = { Active: 'green', Pending: 'amber', Expired: 'gray', Cancelled: 'violet', PaymentFailed: 'red', Suspended: 'red' } as const
const payTone = { Captured: 'green', Created: 'amber', Failed: 'red' } as const

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className={styles.search}>
      <Search aria-hidden />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  )
}

type SubView = 'all' | 'Active' | 'renewals' | 'cancellations' | 'expiring' | 'Suspended' | 'Expired'

export function AdminSubscriptions() {
  const toast = useToast()
  const [view, setView] = useState<SubView>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [action, setAction] = useState<{ sub: AdminSubscription; kind: 'suspend' | 'reactivate' } | null>(null)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const isStatus = ['Active', 'Suspended', 'Expired'].includes(view)
  const data = useAsync(
    () => adminApi.subscriptions({ status: isStatus ? view : undefined, view: !isStatus && view !== 'all' ? view : undefined, search: search || undefined, page, pageSize: PAGE }),
    [view, search, page],
  )

  async function confirm() {
    if (!action) return
    setBusy(true)
    try {
      const updated = action.kind === 'suspend' ? await adminApi.suspend(action.sub.id, reason) : await adminApi.reactivate(action.sub.id, reason)
      data.setData((d) => (d ? { ...d, items: d.items.map((s) => (s.id === updated.id ? updated : s)) } : d!))
      toast.success(action.kind === 'suspend' ? 'Subscription suspended (logged).' : 'Subscription reactivated (logged).')
      setAction(null)
      setReason('')
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={styles.panel}>
      <div className={styles.panelHead}>
        <h2>Subscriptions</h2>
        <SearchBox value={search} onChange={(v) => (setSearch(v), setPage(1))} placeholder="Search by email" />
      </div>
      <FilterTabs
        label="Subscription view"
        value={view}
        onChange={(v) => (setView(v), setPage(1))}
        options={[
          { value: 'all', label: 'All' },
          { value: 'Active', label: 'Active' },
          { value: 'expiring', label: 'Expiring in 7 days' },
          { value: 'renewals', label: 'Renewals' },
          { value: 'cancellations', label: 'Cancellations' },
          { value: 'Expired', label: 'Expired' },
          { value: 'Suspended', label: 'Suspended' },
        ]}
      />
      {data.error ? (
        <ErrorState message={data.error} onRetry={data.reload} />
      ) : !data.data ? (
        <PageSkeleton shape="list" header={false} />
      ) : data.data.items.length === 0 ? (
        <EmptyState title="Nothing here" description="No subscriptions match this view." />
      ) : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Period</th>
                  <th>Notes</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.data.items.map((s) => (
                  <tr key={s.id}>
                    <td>{s.userEmail}</td>
                    <td>{s.planName}</td>
                    <td>
                      <Badge tone={subTone[s.status]}>{s.status}</Badge>
                    </td>
                    <td>
                      {formatDate(s.startsAt)} – {formatDate(s.expiresAt)}
                    </td>
                    <td className={styles.muted}>
                      {s.suspendedReason ? `Suspended: ${s.suspendedReason}` : s.cancelledAt ? `Cancelled ${formatDate(s.cancelledAt)}${s.cancelReason ? ` · ${s.cancelReason}` : ''}` : '—'}
                    </td>
                    <td>
                      {s.status === 'Active' && (
                        <Button size="sm" variant="ghost" icon={<PauseCircle />} onClick={() => setAction({ sub: s, kind: 'suspend' })}>
                          Suspend
                        </Button>
                      )}
                      {s.status === 'Suspended' && (
                        <Button size="sm" variant="ghost" icon={<PlayCircle />} onClick={() => setAction({ sub: s, kind: 'reactivate' })}>
                          Reactivate
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={PAGE} total={data.data.total} onChange={setPage} />
        </>
      )}
      <Modal
        open={!!action}
        title={action?.kind === 'suspend' ? 'Suspend subscription' : 'Reactivate subscription'}
        size="sm"
        onClose={() => setAction(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setAction(null)}>
              Cancel
            </Button>
            <Button variant={action?.kind === 'suspend' ? 'danger' : 'primary'} loading={busy} disabled={reason.trim().length < 3} onClick={() => void confirm()}>
              {action?.kind === 'suspend' ? 'Suspend' : 'Reactivate'}
            </Button>
          </>
        }
      >
        <p style={{ marginTop: 0 }}>
          {action?.sub.userEmail} · {action?.sub.planName}. This action is recorded in the audit log.
        </p>
        <TextArea label="Reason (required)" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500} />
      </Modal>
    </section>
  )
}

export function AdminPayments() {
  const [status, setStatus] = useState<'all' | 'Captured' | 'Failed' | 'Created'>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const data = useAsync(() => adminApi.payments({ status: status === 'all' ? undefined : status, search: search || undefined, page, pageSize: PAGE }), [status, search, page])
  return (
    <section className={styles.panel}>
      <div className={styles.panelHead}>
        <h2>Payments</h2>
        <SearchBox value={search} onChange={(v) => (setSearch(v), setPage(1))} placeholder="Email, order or payment id" />
      </div>
      <FilterTabs
        label="Payment status"
        value={status}
        onChange={(v) => (setStatus(v), setPage(1))}
        options={[
          { value: 'all', label: 'All' },
          { value: 'Captured', label: 'Paid' },
          { value: 'Failed', label: 'Failed' },
          { value: 'Created', label: 'Pending' },
        ]}
      />
      {data.error ? (
        <ErrorState message={data.error} onRetry={data.reload} />
      ) : !data.data ? (
        <PageSkeleton shape="list" header={false} />
      ) : data.data.items.length === 0 ? (
        <EmptyState title="No payments" description="Nothing matches this filter." />
      ) : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>User</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {data.data.items.map((p) => (
                  <tr key={p.id}>
                    <td>{formatDate(p.paidAt ?? p.createdAt)}</td>
                    <td>{p.userEmail}</td>
                    <td>
                      {p.planName}
                      <div className={styles.muted}>{p.purpose}</div>
                    </td>
                    <td>{formatMoney(p.amountInPaise, p.currency)}</td>
                    <td>
                      <Badge tone={payTone[p.status]}>{p.status === 'Captured' ? 'Paid' : p.status === 'Created' ? 'Pending' : 'Failed'}</Badge>
                      {p.failureReason && <div className={styles.warnText}>{p.failureReason}</div>}
                    </td>
                    <td className={styles.mono}>
                      {p.receiptNumber ?? '—'}
                      <div>{p.razorpayPaymentId ?? p.razorpayOrderId}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={PAGE} total={data.data.total} onChange={setPage} />
        </>
      )}
    </section>
  )
}

export function AdminUsers() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const data = useAsync(() => adminApi.users({ search: search || undefined, page, pageSize: PAGE }), [search, page])
  return (
    <section className={styles.panel}>
      <div className={styles.panelHead}>
        <h2>Users {data.data && <span className={styles.muted}>({data.data.total})</span>}</h2>
        <SearchBox value={search} onChange={(v) => (setSearch(v), setPage(1))} placeholder="Search name or email" />
      </div>
      {data.error ? (
        <ErrorState message={data.error} onRetry={data.reload} />
      ) : !data.data ? (
        <PageSkeleton shape="list" header={false} />
      ) : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Account</th>
                  <th>Plan</th>
                  <th>Joined</th>
                  <th>Last login</th>
                </tr>
              </thead>
              <tbody>
                {data.data.items.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.fullName}</strong>
                      <div className={styles.muted}>{u.email}</div>
                    </td>
                    <td>
                      {u.accountType} {u.role === 'Admin' && <Badge tone="violet">Admin</Badge>}
                    </td>
                    <td>{u.planName ? `${u.planName} · until ${formatDate(u.expiresAt)}` : 'Free'}</td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>{formatDate(u.lastLoginAt) || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={PAGE} total={data.data.total} onChange={setPage} />
        </>
      )}
    </section>
  )
}
