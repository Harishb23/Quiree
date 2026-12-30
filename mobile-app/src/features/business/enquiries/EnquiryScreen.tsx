import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { businessEngagementApi } from '@/api/businessApi'
import { getErrorMessage } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Controls'
import { Badge, ErrorState, Loader } from '@/components/ui/Feedback'
import { SelectField, TextArea, TextField } from '@/components/ui/Field'
import { Mail, MessageCircle, Phone, Send } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { useAsync } from '@/hooks/useAsync'
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard'
import { ENQUIRY_STATUSES, enquiryStatus, whatsAppUrl } from '@/lib/business'
import { formatDate, formatDateTime } from '@/lib/format'
import { relativeTime } from '@/lib/insights'
import { openUrl } from '@/lib/share'
import { mailHref, telHref } from '@/lib/url'
import { colors, radius } from '@/theme'
import type { EnquiryActivity, EnquiryDetail, EnquiryStatus } from '@/types/business'
import { RequireRole } from '../BusinessGate'

export function EnquiryScreen() {
  return (
    <RequireRole minimum="Manager" title="Enquiry">
      <Loaded />
    </RequireRole>
  )
}

function Loaded() {
  const { enquiryId = '' } = useLocalSearchParams<{ enquiryId: string }>()
  const { business, base } = useBusiness()
  const { data, error, reload, setData } = useAsync(() => businessEngagementApi.enquiry(business.id, enquiryId), [business.id, enquiryId])
  return (
    <Screen title={data?.subject ?? 'Enquiry'} subtitle={data ? `From ${data.customerName}` : undefined} back={`${base}/enquiries`} onRefresh={reload}>
      {data ? <Content key={data.id} enquiry={data} onChange={setData} /> : error ? <ErrorState message={error} onRetry={() => void reload()} /> : <Loader label="Loading enquiry…" />}
    </Screen>
  )
}

function Content({ enquiry: d, onChange }: { enquiry: EnquiryDetail; onChange: (d: EnquiryDetail) => void }) {
  const { business } = useBusiness()
  const ui = useUi()
  const [reply, setReply] = useState('')
  const [sendEmail, setSendEmail] = useState(!!d.email)
  const [replyError, setReplyError] = useState<string | null>(null)
  const [status, setStatus] = useState<EnquiryStatus>(d.status)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState<'reply' | 'status' | null>(null)
  useUnsavedGuard(!!reply.trim() || !!note.trim())
  const look = enquiryStatus(d.status)

  function apply(next: EnquiryDetail) {
    onChange(next)
    setStatus(next.status)
  }

  async function send() {
    if (reply.trim().length < 2) return setReplyError('Write a reply first.')
    setReplyError(null)
    setBusy('reply')
    try {
      apply(await businessEngagementApi.respond(business.id, d.id, reply.trim(), sendEmail))
      setReply('')
      ui.toast.success(sendEmail ? 'Reply emailed to the customer.' : 'Reply recorded.')
    } catch (e) {
      setReplyError(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function update() {
    setBusy('status')
    try {
      apply(await businessEngagementApi.setEnquiryStatus(business.id, d.id, status, note.trim() || null))
      setNote('')
      ui.toast.success('Enquiry updated.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9 }}>
          <Badge tone={look.tone}>{look.label}</Badge>
          <Text variant="caption">{formatDateTime(d.createdAt)}</Text>
        </View>
        {d.relatedItemName && (
          <Text variant="label" color={colors.royal}>
            About: {d.relatedItemName}
          </Text>
        )}
        <View style={styles.message}>
          <Text selectable>{d.message}</Text>
        </View>
        {(d.phone || d.email) && (
          <View style={{ gap: 9 }}>
            {d.phone && (
              <View style={{ flexDirection: 'row', gap: 9 }}>
                <Button variant="secondary" icon={Phone} style={{ flex: 1 }} accessibilityLabel={`Call ${d.phone}`} onPress={() => void openUrl(telHref(d.phone!))}>
                  Call
                </Button>
                <Button variant="secondary" icon={MessageCircle} style={{ flex: 1 }} onPress={() => void openUrl(whatsAppUrl(d.phone!, `Hi ${d.customerName}, regarding your enquiry "${d.subject}"`))}>
                  WhatsApp
                </Button>
              </View>
            )}
            {d.email && (
              <Button variant="secondary" icon={Mail} onPress={() => void openUrl(mailHref(d.email!))}>
                Email
              </Button>
            )}
            <Text variant="caption" align="center" selectable>
              {[d.phone, d.email].filter(Boolean).join(' · ')}
            </Text>
          </View>
        )}
      </Card>

      <Card style={{ gap: 12 }}>
        <CardHeader title={`Reply to ${d.customerName}`} />
        <TextArea accessibilityLabel="Reply message" rows={4} maxLength={3000} placeholder="Write your reply…" value={reply} error={replyError} onChangeText={setReply} />
        <Checkbox checked={sendEmail} disabled={!d.email} onChange={setSendEmail} label={d.email ? 'Email this reply to the customer' : 'No email on file — record the reply only'} />
        <Button icon={Send} loading={busy === 'reply'} disabled={!!busy} onPress={() => void send()}>
          {sendEmail ? 'Send reply' : 'Record reply'}
        </Button>
      </Card>

      <Card style={{ gap: 12 }}>
        <CardHeader title="Status" />
        <SelectField label="Status" value={status} options={ENQUIRY_STATUSES.map((s) => ({ value: s.value, label: s.label }))} onChange={setStatus} />
        <TextField label="Internal note (optional)" hint="Only your team sees this." maxLength={1000} value={note} onChangeText={setNote} />
        <Button variant="outline" loading={busy === 'status'} disabled={!!busy || (status === d.status && !note.trim())} onPress={() => void update()}>
          Update
        </Button>
      </Card>

      <Card>
        <CardHeader title="History" />
        {d.activities.map((a, i) => (
          <View key={a.id} style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ alignItems: 'center', width: 12 }}>
              <View style={[styles.dot, a.type === 'Response' && { backgroundColor: colors.gold }]} />
              {i < d.activities.length - 1 && <View style={styles.rail} />}
            </View>
            <View style={{ flex: 1, paddingBottom: 18, gap: 2 }}>
              <Text variant="label">{activityTitle(a)}</Text>
              <Text variant="caption">
                {formatDate(a.createdAt)} · {relativeTime(a.createdAt)}
              </Text>
              {a.message ? (
                <Text variant="small" color={colors.text} style={{ marginTop: 3 }}>
                  {a.message}
                </Text>
              ) : null}
            </View>
          </View>
        ))}
      </Card>
    </>
  )
}

function activityTitle(a: EnquiryActivity): string {
  const by = (word: string) => (a.byName ? ` ${word} ${a.byName}` : '')
  switch (a.type) {
    case 'Created':
      return 'Enquiry received'
    case 'Response':
      return `Reply sent${by('by')}`
    case 'StatusChanged':
      return `Marked ${a.status ? enquiryStatus(a.status).label.toLowerCase() : 'updated'}${by('by')}`
    default:
      return `Note${by('from')}`
  }
}

const styles = StyleSheet.create({
  message: { padding: 14, borderRadius: radius.md, backgroundColor: colors.mist, borderWidth: 1, borderColor: colors.border },
  dot: { width: 11, height: 11, borderRadius: 6, marginTop: 4, backgroundColor: colors.purple },
  rail: { flex: 1, width: 2, marginTop: 4, backgroundColor: colors.lavender },
})
