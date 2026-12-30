import { useState } from 'react'
import { View } from 'react-native'
import type { UploadFile } from '@/api/client'
import { getErrorMessage } from '@/api/client'
import { modesApi } from '@/api/endpoints'
import { Card, CardHeader } from '@/components/ui/Card'
import { Chip, ToggleRow } from '@/components/ui/Controls'
import { Badge } from '@/components/ui/Feedback'
import { TextField } from '@/components/ui/Field'
import { ImageField } from '@/components/ui/ImageField'
import { CirclePlay, Crown, Eye, Images, Lock, MousePointerClick, Palette, PenTool } from '@/components/ui/icons'
import { ColorField } from '@/components/ui/Pickers'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { useUi } from '@/context/UiContext'
import { FEATURES, hasFeature } from '@/lib/entitlements'
import { isValidWebLink } from '@/lib/url'
import { useDesignFonts } from '@/profile/fonts'
import { colors, radius } from '@/theme'
import type { ButtonStyleKey, Entitlements, FontKey, ModeAppearance, SectionVisibilityKey } from '@/types/api'

const FONTS: { value: FontKey; label: string }[] = [
  { value: 'inter', label: 'Inter' },
  { value: 'jakarta', label: 'Jakarta' },
  { value: 'playfair', label: 'Playfair' },
  { value: 'cormorant', label: 'Cormorant' },
  { value: 'space-grotesk', label: 'Grotesk' },
  { value: 'mono', label: 'Mono' },
]
const BUTTONS: { value: ButtonStyleKey; label: string }[] = [
  { value: 'rounded', label: 'Rounded' },
  { value: 'pill', label: 'Pill' },
  { value: 'square', label: 'Square' },
  { value: 'outline', label: 'Outline' },
]
const SECTIONS: { value: SectionVisibilityKey; label: string }[] = [
  { value: 'about', label: 'About / bio' },
  { value: 'contact', label: 'Contact buttons' },
  { value: 'social', label: 'Social links' },
  { value: 'skills', label: 'Skills' },
  { value: 'experience', label: 'Experience' },
  { value: 'education', label: 'Education' },
  { value: 'projects', label: 'Projects / portfolio' },
  { value: 'achievements', label: 'Achievements' },
  { value: 'certifications', label: 'Certifications' },
  { value: 'services', label: 'Services' },
  { value: 'custom', label: 'Custom sections & testimonials' },
  { value: 'video', label: 'Video' },
  { value: 'qr', label: 'QR on card' },
]
const SWATCHES = ['#6B3FA0', '#C9A24D', '#0F1E3D', '#0F766E', '#E11D48', '#2563EB', '#111111', '#FF4F1F']

export const videoProblem = (value: ModeAppearance) => (value.videoUrl && !/^https?:\/\//i.test(value.videoUrl.trim()) ? 'Enter a full link starting with https://' : value.videoUrl && !isValidWebLink(value.videoUrl) ? 'Enter a valid link.' : null)

/** Colours, font, pictures and visible sections of one profile mode; every design uses the same settings. */
export function AppearanceEditor({ modeId, value, onChange, entitlements, onUpgrade }: {
  modeId: string
  value: ModeAppearance
  onChange: (next: ModeAppearance) => void
  entitlements: Entitlements | null
  /** Tapped something the plan doesn't include. */
  onUpgrade: (feature: string) => void
}) {
  const ui = useUi()
  const face = useDesignFonts(FONTS.map((f) => f.value))
  const [uploading, setUploading] = useState<'cover' | 'background' | null>(null)
  const advanced = hasFeature(entitlements, FEATURES.advancedCustomization)
  const video = hasFeature(entitlements, FEATURES.videoProfile)
  const set = (patch: Partial<ModeAppearance>) => onChange({ ...value, ...patch })
  const hidden = value.hiddenSections ?? []
  const pro = (
    <Badge tone="gold" icon={Crown}>
      Pro
    </Badge>
  )

  async function upload(kind: 'cover' | 'background', file: UploadFile) {
    setUploading(kind)
    try {
      const { url } = await modesApi.uploadMedia(modeId, kind, file)
      set(kind === 'cover' ? { coverImageUrl: url } : { backgroundImageUrl: url })
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setUploading(null)
    }
  }

  return (
    <>
      <Card>
        <CardHeader icon={Images} title="Cover image" />
        <ImageField src={value.coverImageUrl} aspect={[16, 7]} busy={uploading === 'cover'} placeholder="Add a cover" onPick={(f) => void upload('cover', f)} onRemove={() => set({ coverImageUrl: null })} />
      </Card>

      <Card>
        <CardHeader icon={Palette} title="Colours" action={!advanced && pro} />
        {advanced ? (
          <View style={{ gap: 14 }}>
            <ColorField label="Primary" value={value.primaryColor} swatches={SWATCHES} onChange={(c) => set({ primaryColor: c })} onReset={() => set({ primaryColor: null })} />
            <ColorField label="Secondary" value={value.secondaryColor} swatches={SWATCHES} onChange={(c) => set({ secondaryColor: c })} onReset={() => set({ secondaryColor: null })} />
          </View>
        ) : (
          <Locked text="Custom colours are a Pro feature" onPress={() => onUpgrade('Custom colours')} />
        )}
      </Card>

      <Card>
        <CardHeader icon={PenTool} title="Font" action={!advanced && pro} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="As in the design" selected={!value.fontFamily} onPress={() => set({ fontFamily: null })} />
          {FONTS.map((f) => {
            const on = value.fontFamily === f.value
            return (
              <Press
                key={f.value}
                onPress={() => (advanced ? set({ fontFamily: f.value }) : onUpgrade('Custom fonts'))}
                accessibilityLabel={`${f.label} font`}
                accessibilityState={{ selected: on }}
                style={{ minHeight: 38, paddingHorizontal: 14, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: on ? colors.purple : colors.borderStrong, backgroundColor: on ? colors.purple : colors.white, opacity: advanced ? 1 : 0.55 }}
              >
                <Text style={{ fontFamily: face(f.value, 600), fontSize: 14 }} color={on ? colors.white : colors.royal}>
                  {f.label}
                </Text>
              </Press>
            )
          })}
        </View>
      </Card>

      <Card>
        <CardHeader icon={MousePointerClick} title="Buttons" action={!advanced && pro} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="Default" selected={!value.buttonStyle} onPress={() => set({ buttonStyle: null })} />
          {BUTTONS.map((b) => (
            <Chip key={b.value} label={b.label} selected={value.buttonStyle === b.value} onPress={() => (advanced ? set({ buttonStyle: b.value }) : onUpgrade('Custom button styles'))} />
          ))}
        </View>
      </Card>

      <Card>
        <CardHeader icon={Images} title="Background image" action={!advanced && pro} />
        {advanced ? (
          <ImageField src={value.backgroundImageUrl} aspect={[4, 3]} crop={false} busy={uploading === 'background'} placeholder="Add a background" onPick={(f) => void upload('background', f)} onRemove={() => set({ backgroundImageUrl: null })} />
        ) : (
          <Locked text="Background images are a Pro feature" onPress={() => onUpgrade('Background images')} />
        )}
      </Card>

      <Card>
        <CardHeader icon={CirclePlay} title="Video introduction" action={!video && pro} />
        {video ? (
          <TextField
            label="YouTube or Vimeo link"
            value={value.videoUrl ?? ''}
            onChangeText={(v) => set({ videoUrl: v.trim() || null })}
            error={videoProblem(value)}
            placeholder="https://youtu.be/…"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
        ) : (
          <Locked text="Video profiles are a Pro feature" onPress={() => onUpgrade('A video introduction')} />
        )}
      </Card>

      <Card>
        <CardHeader icon={Eye} title="Sections shown to visitors" />
        {SECTIONS.map((s, i) => (
          <ToggleRow
            key={s.value}
            title={s.label}
            checked={!hidden.includes(s.value)}
            last={i === SECTIONS.length - 1}
            onChange={(on) => set({ hiddenSections: on ? hidden.filter((h) => h !== s.value) : [...hidden, s.value] })}
          />
        ))}
        <Text variant="caption" style={{ marginTop: 8 }}>
          Empty sections are hidden by themselves. You change what they say on the card itself, with “Edit”.
        </Text>
      </Card>
    </>
  )
}

const Locked = ({ text, onPress }: { text: string; onPress: () => void }) => (
  <Press onPress={onPress} accessibilityHint="Shows the plans that include it" style={{ flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 48, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: colors.goldSoft }}>
    <Lock size={17} color={colors.goldDark} />
    <Text variant="label" color={colors.goldDark} style={{ flex: 1 }}>
      {text}
    </Text>
  </Press>
)
