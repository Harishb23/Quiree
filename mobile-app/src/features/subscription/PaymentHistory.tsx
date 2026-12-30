import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { getErrorMessage } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Badge, EmptyState } from '@/components/ui/Feedback'
import { ChevronRight, Printer, Receipt } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { config } from '@/config'
import { useUi } from '@/context/UiContext'
import { escapeHtml, printHtml } from '@/lib/files'
import { formatDate, formatMoney } from '@/lib/format'
import { colors, radius } from '@/theme'
import type { PaymentRecord, PaymentStatus } from '@/types/api'

const TONE = { Captured: 'green', Created: 'amber', Failed: 'red' } as const satisfies Record<PaymentStatus, string>
export const PAYMENT_LABEL: Record<PaymentStatus, string> = { Captured: 'Paid', Created: 'Pending', Failed: 'Failed' }
export const PAYMENT_TONE = TONE
const PURPOSE: Record<string, string> = { new: 'New', renewal: 'Renewal', upgrade: 'Upgrade', downgrade: 'Scheduled change' }
const NOTE = 'Paid securely via Razorpay. This is a payment receipt, not a GST tax invoice.'
const number = (p: PaymentRecord) => p.receiptNumber ?? p.id.slice(0, 8).toUpperCase()

const lines = (p: PaymentRecord, customer?: { name: string; email: string }): [string, string][] => [
  ...(customer ? [['Billed to', `${customer.name}\n${customer.email}`] as [string, string]] : []),
  ['Plan', p.planName],
  ['Type', PURPOSE[p.purpose ?? 'new'] ?? 'New'],
  ...(p.periodStart ? [['Period', `${formatDate(p.periodStart)} – ${formatDate(p.periodEnd)}`] as [string, string]] : []),
  ['Paid on', formatDate(p.paidAt)],
  ['Payment ID', p.razorpayPaymentId ?? '—'],
  ['Order ID', p.razorpayOrderId],
  ['Amount', formatMoney(p.amountInPaise, p.currency)],
]

export function PaymentHistory({ payments, customer }: { payments: PaymentRecord[]; customer?: { name: string; email: string } }) {
  const ui = useUi()
  const [open, setOpen] = useState<PaymentRecord | null>(null)
  if (!payments.length) return <EmptyState icon={Receipt} title="No payments yet" text="Receipts and payment attempts will appear here." />

  async function print(p: PaymentRecord) {
    const rows = lines(p, customer)
      .map(([k, v]) => `<tr><td style="padding:9px 24px 9px 0;color:#71677d;vertical-align:top">${escapeHtml(k)}</td><td style="padding:9px 0;font-weight:600">${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`)
      .join('')
    try {
      await printHtml(`<h1 style="color:#452269;margin:0">${escapeHtml(config.appName)}</h1><p style="color:#71677d;margin:4px 0 22px">Payment receipt ${escapeHtml(number(p))}</p><table style="border-collapse:collapse;font-size:15px">${rows}</table><p style="margin-top:26px;font-size:12px;color:#71677d">${NOTE}</p>`)
    } catch (e) {
      ui.toast.error(getErrorMessage(e, 'Printing didn’t work.'))
    }
  }

  return (
    <View>
      {payments.map((p, i) => {
        const paid = p.status === 'Captured'
        return (
          <Press key={p.id} disabled={!paid} onPress={() => setOpen(p)} accessibilityLabel={`${p.planName}, ${formatMoney(p.amountInPaise, p.currency)}, ${PAYMENT_LABEL[p.status]}${paid ? '. Open the receipt' : ''}`} scaleTo={0.99} style={[styles.row, i < payments.length - 1 && styles.line, { opacity: 1 }]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="label" size={15}>
                {p.planName}
              </Text>
              <Text variant="caption">
                {formatDate(p.paidAt ?? p.createdAt)} · {PURPOSE[p.purpose ?? 'new'] ?? p.purpose}
              </Text>
              {p.status === 'Failed' && p.failureReason ? (
                <Text variant="caption" color={colors.danger}>
                  {p.failureReason}
                </Text>
              ) : null}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 5 }}>
              <Text variant="label" weight="bold">
                {formatMoney(p.amountInPaise, p.currency)}
              </Text>
              <Badge tone={TONE[p.status]}>{PAYMENT_LABEL[p.status]}</Badge>
            </View>
            {paid ? <ChevronRight size={17} color={colors.textFaint} /> : <View style={{ width: 17 }} />}
          </Press>
        )
      })}
      <Sheet
        open={!!open}
        onClose={() => setOpen(null)}
        title="Payment receipt"
        subtitle={open ? `${config.appName} · ${number(open)}` : undefined}
        footer={
          <Button icon={Printer} style={{ flex: 1 }} onPress={() => open && void print(open)}>
            Print or save as PDF
          </Button>
        }
      >
        {open && (
          <View style={styles.receipt}>
            {lines(open, customer).map(([label, value]) => (
              <View key={label} style={{ flexDirection: 'row', gap: 12 }}>
                <Text variant="small" style={{ width: 92 }}>
                  {label}
                </Text>
                <Text variant="small" weight="medium" color={colors.text} style={{ flex: 1 }} selectable>
                  {value}
                </Text>
              </View>
            ))}
            <Text variant="caption">{NOTE}</Text>
          </View>
        )}
      </Sheet>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.border },
  receipt: { gap: 11, padding: 16, borderRadius: radius.md, backgroundColor: colors.mist, borderWidth: 1, borderColor: colors.border },
})
