import { useState } from 'react'
import { Printer, Receipt } from 'lucide-react'
import type { PaymentRecord, PaymentStatus } from '../../types/api'
import { formatDate, formatMoney } from '../../lib/format'
import { config } from '../../config'
import { Button } from '../ui/Button'
import { Badge, EmptyState } from '../ui/Feedback'
import { Modal } from '../ui/Surface'
import styles from './Subscription.module.scss'

const tone: Record<PaymentStatus, 'green' | 'amber' | 'red'> = { Captured: 'green', Created: 'amber', Failed: 'red' }
const label: Record<PaymentStatus, string> = { Captured: 'Paid', Created: 'Pending', Failed: 'Failed' }
const purposeLabel: Record<string, string> = { new: 'New', renewal: 'Renewal', upgrade: 'Upgrade', downgrade: 'Scheduled change' }

export function PaymentHistory({ payments, customer }: { payments: PaymentRecord[]; customer?: { name: string; email: string } }) {
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null)
  if (!payments.length) return <EmptyState icon={<Receipt />} title="No payments yet" description="Receipts and payment attempts will appear here." />
  return (
    <>
      <ul className={styles.payments}>
        {payments.map((p) => (
          <li key={p.id}>
            <div className={styles.payMain}>
              <strong>{p.planName}</strong>
              <span>
                {formatDate(p.paidAt ?? p.createdAt)} · {purposeLabel[p.purpose ?? 'new'] ?? p.purpose}
              </span>
              {p.status === 'Failed' && p.failureReason && <span className={styles.failReason}>{p.failureReason}</span>}
            </div>
            <span className={styles.payAmount}>{formatMoney(p.amountInPaise, p.currency)}</span>
            <Badge tone={tone[p.status]}>{label[p.status]}</Badge>
            {p.status === 'Captured' ? (
              <Button size="sm" variant="ghost" icon={<Receipt />} onClick={() => setReceipt(p)}>
                Receipt
              </Button>
            ) : (
              <span />
            )}
          </li>
        ))}
      </ul>
      <Modal
        open={!!receipt}
        title="Payment receipt"
        onClose={() => setReceipt(null)}
        footer={
          <Button variant="secondary" icon={<Printer />} onClick={() => window.print()}>
            Print
          </Button>
        }
      >
        {receipt && (
          <div className={styles.receipt} id="printable-receipt">
            <div className={styles.receiptHead}>
              <strong>{config.appName}</strong>
              <span>Receipt {receipt.receiptNumber ?? receipt.id.slice(0, 8).toUpperCase()}</span>
            </div>
            <dl>
              {customer && (
                <>
                  <dt>Billed to</dt>
                  <dd>
                    {customer.name}
                    <br />
                    {customer.email}
                  </dd>
                </>
              )}
              <dt>Plan</dt>
              <dd>{receipt.planName}</dd>
              <dt>Type</dt>
              <dd>{purposeLabel[receipt.purpose ?? 'new']}</dd>
              {receipt.periodStart && (
                <>
                  <dt>Period</dt>
                  <dd>
                    {formatDate(receipt.periodStart)} – {formatDate(receipt.periodEnd)}
                  </dd>
                </>
              )}
              <dt>Paid on</dt>
              <dd>{formatDate(receipt.paidAt)}</dd>
              <dt>Payment ID</dt>
              <dd className={styles.mono}>{receipt.razorpayPaymentId}</dd>
              <dt>Order ID</dt>
              <dd className={styles.mono}>{receipt.razorpayOrderId}</dd>
              <dt>Amount</dt>
              <dd>
                <strong>{formatMoney(receipt.amountInPaise, receipt.currency)}</strong>
              </dd>
            </dl>
            <p className={styles.receiptNote}>Paid securely via Razorpay. This is a payment receipt, not a GST tax invoice.</p>
          </div>
        )}
      </Modal>
    </>
  )
}
