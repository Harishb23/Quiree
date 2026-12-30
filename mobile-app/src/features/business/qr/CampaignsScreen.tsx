import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { qrCampaignsApi } from '@/api/businessApi'
import { getErrorMessage } from '@/api/client'
import { BarBreakdown } from '@/components/charts/BarBreakdown'
import { DaysPicker, type Days } from '@/components/charts/DaysPicker'
import { Button, IconButton } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Alert, Badge, EmptyState, ErrorState, Loader, SkeletonList } from '@/components/ui/Feedback'
import { Archive, Ellipsis, ImageDown, Layers, Link, Pencil, Plus, ScanLine, Share2, Trash2 } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { usePictures } from '@/features/qr/usePictures'
import { useAsync } from '@/hooks/useAsync'
import { useSheetItem } from '@/hooks/useSheetItem'
import { destinationLabel } from '@/lib/forms/campaignForm'
import { download, named, shareFile } from '@/lib/files'
import { formatDate, groupDigits, plural } from '@/lib/format'
import { copyToClipboard } from '@/lib/share'
import { StyledQr } from '@/qr/StyledQr'
import { useCapture } from '@/qr/useCapture'
import { colors, radius } from '@/theme'
import type { QrCampaign } from '@/types/business'
import { BulkSheet } from './BulkSheet'
import { CampaignSheet } from './CampaignSheet'

/** Extra codes, each with its own destination and scan numbers. */
export function CampaignsScreen() {
  const { business, can, base } = useBusiness()
  const ui = useUi()
  const canManage = can('Manager')
  const [days, setDays] = useState<Days>(30)
  const campaigns = useAsync(() => qrCampaignsApi.list(business.id), [business.id])
  const stats = useAsync(() => qrCampaignsApi.stats(business.id, days), [business.id, days])
  const editor = useSheetItem<QrCampaign | 'new'>()
  const bulk = useSheetItem<true>()
  const { run, give, state } = usePictures()
  const list = campaigns.data

  function saved(changed: QrCampaign[]) {
    campaigns.setData((prev) => {
      const all = new Map((prev ?? []).map((c) => [c.id, c]))
      for (const c of changed) all.set(c.id, c)
      return [...all.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    })
    void stats.reload()
  }

  async function remove(c: QrCampaign) {
    const ok = await ui.confirm({
      title: 'Delete this QR campaign?',
      message: `Printed copies of ${c.name} will stop working (scanners see “QR not recognised”). Its scan history stays in your statistics. To pause it instead, turn it off.`,
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return
    try {
      await qrCampaignsApi.remove(business.id, c.id)
      campaigns.setData((prev) => (prev ?? []).filter((x) => x.id !== c.id))
      ui.toast.success(`${c.name} deleted. Its past scans stay in your statistics.`)
      void stats.reload()
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    }
  }

  const zipName = `${business.slug}-qr-codes.zip`
  const bars = (stats.data?.items ?? []).map((i) => ({ key: i.campaignId ?? 'main', label: i.name, value: i.scans, hint: plural(i.uniqueVisitors, 'visitor') }))
  return (
    <Screen
      title="QR campaigns"
      subtitle="One code for each place"
      back={`${base}/qr`}
      onRefresh={() => Promise.all([campaigns.reload(), stats.reload()])}
      actions={
        canManage ? (
          <Button size="sm" icon={Plus} accessibilityLabel="New campaign" onPress={() => editor.show('new')}>
            New
          </Button>
        ) : undefined
      }
    >
      <Text variant="small">
        Extra QR codes for tables, packaging, posters or your billing counter — each opens a different place and has its own scan statistics. You can change where a code points at any time without reprinting it.
      </Text>
      {business.status !== 'Published' && <Alert tone="info">Your page isn’t online yet, so campaign codes don’t open anything until it is.</Alert>}

      {(canManage || !!list?.length) && (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {canManage && (
            <Button size="sm" variant="secondary" icon={Layers} style={{ flex: 1 }} onPress={() => bulk.show(true)}>
              Bulk create
            </Button>
          )}
          {!!list?.length && (
            <Button size="sm" variant="outline" icon={Archive} style={{ flex: 1 }} {...state('zip')} onPress={() => void run('zip', async () => give(await download(qrCampaignsApi.zip(business.id, []), zipName), zipName))}>
              Download all
            </Button>
          )}
        </View>
      )}

      <Card style={{ gap: 14 }}>
        <CardHeader title="Campaign comparison" subtitle="QR scans per code. Each person is counted once per code every 30 minutes; bots and your team are excluded." />
        <DaysPicker value={days} onChange={setDays} />
        {!stats.data ? (
          stats.error ? (
            <ErrorState message={stats.error} onRetry={() => void stats.reload()} />
          ) : (
            <SkeletonList rows={3} height={28} />
          )
        ) : bars.every((b) => b.value === 0) ? (
          <Text variant="small">No scans in this period yet. Scans appear here as soon as customers use your codes.</Text>
        ) : (
          <BarBreakdown items={bars} />
        )}
      </Card>

      {!list ? (
        campaigns.error ? (
          <ErrorState message={campaigns.error} onRetry={() => void campaigns.reload()} />
        ) : (
          <Loader label="Loading QR campaigns…" />
        )
      ) : list.length === 0 ? (
        <EmptyState
          icon={ScanLine}
          title="No campaigns yet"
          text="Create a code for each place you put a QR — e.g. “Table 1–20”, “Packaging”, “Festive poster” — and see which one brings customers."
          action={
            canManage && (
              <Button icon={Plus} onPress={() => editor.show('new')}>
                Create your first campaign
              </Button>
            )
          }
        />
      ) : (
        list.map((c) => <CampaignCard key={c.id} campaign={c} logoUrl={business.logoUrl} canManage={canManage} onEdit={() => editor.show(c)} onDelete={() => void remove(c)} />)
      )}

      {editor.item && (
        <CampaignSheet
          key={editor.key}
          open={editor.open}
          campaign={editor.item === 'new' ? null : editor.item}
          onClose={editor.hide}
          onSaved={(c) => {
            saved([c])
            editor.hide()
            ui.toast.success(editor.item === 'new' ? `${c.name} created.` : `${c.name} updated — the printed code now opens the new destination.`)
          }}
        />
      )}
      {bulk.item && (
        <BulkSheet
          key={`bulk-${bulk.key}`}
          open={bulk.open}
          onClose={bulk.hide}
          onSaved={(created) => {
            saved(created)
            bulk.hide()
            ui.toast.success(`${plural(created.length, 'QR code')} created.`)
          }}
        />
      )}
    </Screen>
  )
}

function CampaignCard({ campaign: c, logoUrl, canManage, onEdit, onDelete }: { campaign: QrCampaign; logoUrl: string | null; canManage: boolean; onEdit: () => void; onDelete: () => void }) {
  const ui = useUi()
  const { run, keep, busy } = usePictures()
  const art = (width: number, label = true) => (
    <StyledQr url={c.qrUrl} width={width} foregroundColor={c.foregroundColor} backgroundColor={c.backgroundColor} logoUrl={logoUrl} showLogo={c.showLogo} frameText={label ? c.frameText : null} label={label ? c.name : null} />
  )
  const picture = useCapture(1200, (w) => art(w))
  const status = c.isExpired ? { label: 'Ended', tone: 'gray' as const } : !c.isEnabled ? { label: 'Off', tone: 'amber' as const } : { label: 'Active', tone: 'green' as const }
  const file = `${c.name.replace(/[^\w-]+/g, '-')}-qr.png`

  async function menu() {
    const action = await ui.choose({
      title: c.name,
      choices: [
        { value: 'save', label: 'Save picture', hint: 'PNG, ready to print', icon: ImageDown },
        { value: 'share', label: 'Share picture', icon: Share2 },
        { value: 'copy', label: 'Copy link', icon: Link },
        ...(canManage
          ? [
              { value: 'edit' as const, label: 'Edit', icon: Pencil },
              { value: 'delete' as const, label: 'Delete', icon: Trash2, danger: true },
            ]
          : []),
      ],
    })
    if (action === 'save') await run('save', async () => keep(named(await picture.capture(), file), file))
    if (action === 'share') await run('share', async () => shareFile(named(await picture.capture(), file), file))
    if (action === 'copy' && (await copyToClipboard(c.qrUrl))) ui.toast.success('QR link copied.')
    if (action === 'edit') onEdit()
    if (action === 'delete') onDelete()
  }

  const facts = (
    <>
      <View style={[styles.preview, (!c.isEnabled || c.isExpired) && { opacity: 0.4 }]}>{art(104, false)}</View>
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <Text variant="label" size={15.5} weight="semibold" numberOfLines={2}>
          {c.name}
        </Text>
        <Badge tone={status.tone}>{status.label}</Badge>
        <Text variant="small" numberOfLines={2}>
          Opens {c.targetName ?? destinationLabel(c.destination).toLowerCase()}
        </Text>
        <Text variant="caption">
          <Text variant="caption" weight="bold" color={colors.textGold}>
            {groupDigits(c.scansLast30Days)}
          </Text>{' '}
          in 30 days · {groupDigits(c.totalScans)} all time
        </Text>
        {c.expiresAt && (
          <Text variant="caption">
            {c.isExpired ? 'Ended' : 'Ends'} {formatDate(c.expiresAt)}
          </Text>
        )}
      </View>
    </>
  )
  return (
    <Card padded={false} style={[styles.card, busy ? { opacity: 0.7 } : undefined]}>
      {canManage ? (
        <Press onPress={onEdit} accessibilityLabel={`Edit ${c.name}`} scaleTo={0.985} style={styles.body}>
          {facts}
        </Press>
      ) : (
        <View style={styles.body}>{facts}</View>
      )}
      <IconButton icon={Ellipsis} label={`More actions for ${c.name}`} disabled={!!busy} onPress={() => void menu()} />
      {picture.stage}
    </Card>
  )
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'flex-start', padding: 12, paddingRight: 3 },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  preview: { padding: 6, borderRadius: radius.md, backgroundColor: colors.soft },
})
