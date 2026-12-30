import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { getErrorMessage } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { ToggleRow } from '@/components/ui/Controls'
import { FieldShell, TextField } from '@/components/ui/Field'
import { Crown, ImageDown, Lock, Share2 } from '@/components/ui/icons'
import { ColorField } from '@/components/ui/Pickers'
import { Press } from '@/components/ui/Press'
import { useUi } from '@/context/UiContext'
import { UpgradeSheet } from '@/features/templates/UpgradeSheet'
import { FEATURES, hasFeature } from '@/lib/entitlements'
import { named, saveToGallery, shareFile } from '@/lib/files'
import { StyledQr } from '@/qr/StyledQr'
import { useCapture } from '@/qr/useCapture'
import { colors, radius } from '@/theme'
import type { Entitlements } from '@/types/api'

const PRESETS = [
  { fg: '#30243D', bg: '#FFFFFF' },
  { fg: '#0B0B0C', bg: '#F3E6C4' },
  { fg: '#0F1E3D', bg: '#EEF3FF' },
  { fg: '#0F766E', bg: '#ECFDF8' },
  { fg: '#E11D48', bg: '#FFF1F2' },
]

/** Pro: brand colours, the owner's photo and a caption. It always holds the same permanent link. */
export function PremiumQrDesigner({ url, photoUrl, slug, entitlements }: { url: string; photoUrl: string | null; slug: string; entitlements: Entitlements | null }) {
  const ui = useUi()
  const allowed = hasFeature(entitlements, FEATURES.premiumQr)
  const [fg, setFg] = useState('#30243D')
  const [bg, setBg] = useState('#FFFFFF')
  const [photo, setPhoto] = useState(true)
  const [caption, setCaption] = useState('Scan to connect')
  const [upgrade, setUpgrade] = useState(false)
  const [busy, setBusy] = useState<'save' | 'share' | null>(null)
  const art = (width: number) => <StyledQr url={url} width={width} foregroundColor={fg} backgroundColor={bg} logoUrl={photoUrl} showLogo={photo && !!photoUrl} frameText={caption || null} />
  const { stage, capture } = useCapture(1080, art)
  const fileName = `${slug}-qr-premium.png`

  async function run(action: 'save' | 'share') {
    setBusy(action)
    try {
      const uri = named(await capture(), fileName)
      if (action === 'share') await shareFile(uri, fileName)
      else if (await saveToGallery(uri, fileName)) ui.toast.success('Saved to your photos.')
      else ui.toast.error('Allow access to photos to save the picture.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e, 'The picture could not be created.'))
    } finally {
      setBusy(null)
    }
  }

  return (
    <Card style={{ gap: 16 }}>
      <CardHeader icon={Crown} title="Premium QR design" subtitle="Your colours, your photo, your caption — same permanent link." />
      <View style={[styles.stage, !allowed && { opacity: 0.45 }]}>{art(216)}</View>
      <FieldShell label="Colours">
        <View style={styles.presets}>
          {PRESETS.map((p) => {
            const on = fg === p.fg && bg === p.bg
            return (
              <Press
                key={p.fg}
                disabled={!allowed}
                accessibilityLabel={`Colours ${p.fg} on ${p.bg}`}
                accessibilityState={{ selected: on }}
                onPress={() => {
                  setFg(p.fg)
                  setBg(p.bg)
                }}
                style={[styles.preset, on && { borderColor: colors.purple }]}
              >
                <LinearGradient colors={[p.fg, p.fg, p.bg, p.bg]} locations={[0, 0.5, 0.5, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.half} />
              </Press>
            )
          })}
        </View>
      </FieldShell>
      {allowed && (
        <>
          <ColorField label="Your own code colour" value={fg} swatches={['#30243D', '#6B3FA0', '#0F1E3D', '#0F766E', '#E11D48', '#0B0B0C']} onChange={(hex) => setFg(hex.toUpperCase())} hint="Dark colours on a light background scan best." />
          <TextField label="Caption" value={caption} maxLength={40} onChangeText={setCaption} />
          {photoUrl && <ToggleRow title="Show my photo in the centre" checked={photo} onChange={setPhoto} />}
        </>
      )}
      {allowed ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button icon={ImageDown} style={{ flex: 1 }} loading={busy === 'save'} disabled={!!busy} accessibilityLabel="Save design" onPress={() => void run('save')}>
            Save
          </Button>
          <Button icon={Share2} variant="secondary" style={{ flex: 1 }} loading={busy === 'share'} disabled={!!busy} onPress={() => void run('share')}>
            Share
          </Button>
        </View>
      ) : (
        <Button variant="premium" icon={Lock} onPress={() => setUpgrade(true)}>
          Unlock with Pro
        </Button>
      )}
      <UpgradeSheet open={upgrade} onClose={() => setUpgrade(false)} tier="Pro" name="Premium QR design" />
      {stage}
    </Card>
  )
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', paddingVertical: 20, borderRadius: radius.lg, backgroundColor: colors.lavender },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  preset: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: 'transparent', padding: 3 },
  half: { flex: 1, borderRadius: 18, borderWidth: 1, borderColor: colors.borderStrong },
})
