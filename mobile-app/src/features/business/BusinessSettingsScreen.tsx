import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { businessApi } from '@/api/businessApi'
import { getErrorMessage } from '@/api/client'
import { Avatar } from '@/components/ui/Avatar'
import { Button, IconButton } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { CopyLink } from '@/components/ui/CopyLink'
import { Alert, Badge, ErrorState, Loader } from '@/components/ui/Feedback'
import { SelectField, TextField } from '@/components/ui/Field'
import { ChevronDown, EyeOff, LogOut, Rocket, Trash2, UserPlus } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { config } from '@/config'
import { useAuth } from '@/context/AuthContext'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { useAsync } from '@/hooks/useAsync'
import { ROLE_LABELS } from '@/lib/business'
import { validateSlug } from '@/lib/forms/businessForm'
import { displayUrl } from '@/lib/url'
import { colors } from '@/theme'
import type { BusinessMember, BusinessRole } from '@/types/business'
import { useGoOnline } from './useGoOnline'

const ASSIGNABLE = ['Manager', 'Editor'] as const satisfies BusinessRole[]
type Assignable = (typeof ASSIGNABLE)[number]
const roleOptions = ASSIGNABLE.map((r) => ({ value: r, label: ROLE_LABELS[r].label, hint: ROLE_LABELS[r].description }))

/** Visibility, public link, team and deleting the business. */
export function BusinessSettingsScreen() {
  const { business, can, base } = useBusiness()
  return (
    <Screen title="Business settings" subtitle={business.name} back={base}>
      <VisibilityCard />
      <LinkCard key={business.slug} />
      <TeamCard />
      {can('Owner') && <DangerZone />}
    </Screen>
  )
}

function VisibilityCard() {
  const { business, can, setBusiness } = useBusiness()
  const ui = useUi()
  const online = useGoOnline()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const published = business.status === 'Published'

  async function hide() {
    if (!(await ui.confirm({ title: 'Hide your page?', message: 'Customers who scan your QR code can’t open it until you put it online again. Nothing is deleted.', confirmLabel: 'Hide my page' }))) return
    setBusy(true)
    setProblem(null)
    try {
      setBusiness(await businessApi.unpublish(business.id))
      ui.toast.success('Your page is hidden now.')
    } catch (e) {
      setProblem(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card style={{ gap: 12 }}>
      <CardHeader title="Who can see your page" subtitle="A draft is only for your team. Once it is online, it opens for everyone with the link or the QR code." />
      <Badge tone={published ? 'green' : 'gray'}>{published ? 'Online · customers can see it' : 'Draft · customers can’t see it'}</Badge>
      {problem && <Alert tone="error">{problem}</Alert>}
      {can('Manager') ? (
        <Button variant={published ? 'outline' : 'premium'} icon={published ? EyeOff : Rocket} loading={busy || online.busy} onPress={() => (published ? void hide() : online.goOnline())}>
          {published ? 'Hide my page' : 'Put my page online'}
        </Button>
      ) : (
        <Text variant="small">Only owners and managers can change this.</Text>
      )}
    </Card>
  )
}

function LinkCard() {
  const { business, can, setBusiness } = useBusiness()
  const ui = useUi()
  const [slug, setSlug] = useState(business.slug)
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const start = displayUrl(business.publicUrl.slice(0, business.publicUrl.length - business.slug.length))

  async function save() {
    const value = slug.trim().toLowerCase()
    const wrong = validateSlug(value)
    if (wrong) return setProblem(wrong)
    setSaving(true)
    setProblem(null)
    try {
      setBusiness(await businessApi.updateSlug(business.id, value))
      ui.toast.success('Public link updated.')
    } catch (e) {
      setProblem(getErrorMessage(e))
      setSaving(false)
    }
  }

  return (
    <Card style={{ gap: 12 }}>
      <CardHeader title="Public link" subtitle="The web address of your page." />
      <CopyLink url={business.publicUrl} label="Copy public link" />
      {can('Owner') && (
        <>
          <TextField
            label="Custom link"
            maxLength={60}
            autoCapitalize="none"
            autoCorrect={false}
            value={slug}
            error={problem}
            hint={`${start}/${slug || '…'} · Your QR code keeps working if you change this — it doesn’t contain the link.`}
            onChangeText={(v) => {
              setSlug(v.toLowerCase().replace(/\s+/g, '-'))
              setProblem(null)
            }}
          />
          <Button variant="secondary" loading={saving} disabled={slug === business.slug} onPress={() => void save()}>
            Save link
          </Button>
        </>
      )}
    </Card>
  )
}

function TeamCard() {
  const { business, can } = useBusiness()
  const { user } = useAuth()
  const ui = useUi()
  const members = useAsync(() => businessApi.members(business.id), [business.id])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Assignable>('Editor')
  const [adding, setAdding] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const owner = can('Owner')

  async function add() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setProblem('Enter the email address of their account.')
    setAdding(true)
    setProblem(null)
    try {
      const member = await businessApi.addMember(business.id, email.trim(), role)
      members.setData((list) => [...(list ?? []), member])
      setEmail('')
      ui.toast.success(`${member.fullName} added as ${ROLE_LABELS[member.role].label}.`)
    } catch (e) {
      setProblem(getErrorMessage(e))
    } finally {
      setAdding(false)
    }
  }

  async function changeRole(member: BusinessMember) {
    const next = await ui.choose<Assignable>({ title: `Role for ${member.fullName}`, choices: roleOptions.map((o) => ({ ...o, selected: o.value === member.role })) })
    if (!next || next === member.role) return
    setBusy(member.userId)
    try {
      const updated = await businessApi.updateMember(business.id, member.userId, next)
      members.setData((list) => (list ?? []).map((m) => (m.userId === updated.userId ? updated : m)))
      ui.toast.success(`${updated.fullName} is now ${ROLE_LABELS[updated.role].label}.`)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function remove(member: BusinessMember) {
    const leaving = member.userId === user?.id
    const ok = await ui.confirm(
      leaving
        ? { title: 'Leave this business?', message: `You’ll lose access to ${business.name} until the owner adds you again.`, confirmLabel: 'Leave', danger: true }
        : { title: 'Remove team member?', message: `${member.fullName} will no longer be able to manage ${business.name}.`, confirmLabel: 'Remove', danger: true },
    )
    if (!ok) return
    setBusy(member.userId)
    try {
      await businessApi.removeMember(business.id, member.userId)
      if (leaving) {
        ui.toast.success(`You left ${business.name}.`)
        router.dismissTo('/manage')
        return
      }
      members.setData((list) => (list ?? []).filter((m) => m.userId !== member.userId))
      ui.toast.success(`${member.fullName} removed from the team.`)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <Card style={{ gap: 12 }}>
      <CardHeader title="Team" subtitle="People who can help manage this business. They sign in with their own account." />
      {!members.data ? (
        members.error ? (
          <ErrorState message={members.error} onRetry={() => void members.reload()} />
        ) : (
          <Loader />
        )
      ) : (
        <View>
          {members.data.map((m, i, list) => {
            const self = m.userId === user?.id
            return (
              <View key={m.userId} style={[styles.member, i < list.length - 1 && styles.line, busy === m.userId && { opacity: 0.5 }]}>
                <Avatar name={m.fullName} size={40} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text variant="label" size={15} numberOfLines={1}>
                    {m.fullName}
                    {self ? ' (you)' : ''}
                  </Text>
                  <Text variant="caption" numberOfLines={1}>
                    {m.email}
                  </Text>
                </View>
                {owner && !m.isOwner ? (
                  <Press onPress={() => void changeRole(m)} disabled={!!busy} accessibilityLabel={`Role for ${m.fullName}: ${ROLE_LABELS[m.role].label}. Change`} style={styles.role}>
                    <Text variant="caption" weight="semibold" color={colors.royal}>
                      {ROLE_LABELS[m.role].label}
                    </Text>
                    <ChevronDown size={14} color={colors.royal} />
                  </Press>
                ) : (
                  <Badge tone={m.isOwner ? 'gold' : 'violet'} style={{ alignSelf: 'center' }}>
                    {ROLE_LABELS[m.role].label}
                  </Badge>
                )}
                {!m.isOwner && (owner || self) && <IconButton icon={self ? LogOut : Trash2} label={self ? 'Leave this business' : `Remove ${m.fullName}`} color={colors.danger} size={38} iconSize={18} disabled={!!busy} onPress={() => void remove(m)} />}
              </View>
            )
          })}
        </View>
      )}
      {owner && (
        <>
          <TextField
            label="Add a team member"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="colleague@example.com"
            value={email}
            error={problem}
            hint={`They need a ${config.appName} business account with this email.`}
            onChangeText={(v) => {
              setEmail(v)
              setProblem(null)
            }}
          />
          <SelectField label="Role" value={role} hint={ROLE_LABELS[role].description} options={roleOptions} onChange={setRole} />
          <Button icon={UserPlus} loading={adding} onPress={() => void add()}>
            Add to team
          </Button>
        </>
      )}
    </Card>
  )
}

function DangerZone() {
  const { business } = useBusiness()
  const ui = useUi()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function remove() {
    if (typed.trim() !== business.name) return setProblem('Type the business name exactly to confirm.')
    setBusy(true)
    try {
      await businessApi.remove(business.id)
      ui.toast.success(`${business.name} was deleted.`)
      setOpen(false)
      router.dismissTo('/manage')
    } catch (e) {
      setProblem(getErrorMessage(e))
      setBusy(false)
    }
  }

  return (
    <Card style={{ gap: 12, borderColor: colors.dangerBorder }}>
      <CardHeader title="Delete business" />
      <Text variant="small">Permanently deletes this business, its products, services, offers, gallery, enquiries, reviews and analytics. The QR code stops working. This can’t be undone.</Text>
      <Button
        variant="danger"
        icon={Trash2}
        onPress={() => {
          setTyped('')
          setProblem(null)
          setOpen(true)
        }}
      >
        Delete business
      </Button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        dismissable={!busy}
        title="Delete this business?"
        subtitle={`This permanently removes ${business.name} and everything in it.`}
        footer={
          <Button variant="danger" style={{ flex: 1 }} loading={busy} disabled={!typed.trim()} onPress={() => void remove()}>
            Delete permanently
          </Button>
        }
      >
        <TextField
          label={`Type “${business.name}” to confirm`}
          value={typed}
          error={problem}
          autoCorrect={false}
          autoComplete="off"
          onChangeText={(v) => {
            setTyped(v)
            setProblem(null)
          }}
        />
      </Sheet>
    </Card>
  )
}

const styles = StyleSheet.create({
  member: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 11 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.border },
  role: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 34, paddingHorizontal: 11, borderRadius: 999, backgroundColor: colors.lavender },
})
