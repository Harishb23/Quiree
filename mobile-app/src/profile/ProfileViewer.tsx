import { useMemo, useState, type ReactNode } from 'react'
import { Platform, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { FadeInDown, useAnimatedScrollHandler, useSharedValue, ZoomIn } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { getErrorMessage } from '@/api/client'
import { Avatar } from '@/components/ui/Avatar'
import { BrandIcon } from '@/components/ui/BrandIcon'
import { Button, IconButton } from '@/components/ui/Button'
import { IconTile } from '@/components/ui/Card'
import { ArrowLeft, Check, Contact as ContactIcon, Share2, Sparkles, UserPlus } from '@/components/ui/icons'
import { LogoMark } from '@/components/ui/Logo'
import { MotionView } from '@/components/ui/MotionView'
import { PageClock } from '@/components/ui/PageClock'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { config } from '@/config'
import { useUi } from '@/context/UiContext'
import { saveContact, shareVcard } from '@/lib/contacts'
import { haptics } from '@/lib/haptics'
import { modeTypes } from '@/lib/modeTypes'
import { shareLink } from '@/lib/share'
import { platformLabels } from '@/lib/socialLinks'
import { safeUrl } from '@/lib/url'
import { resolveViewerModes, viewerPreference, type ViewerPreference } from '@/lib/viewerPreference'
import { colors, fonts, GUTTER, radius, shadow } from '@/theme'
import type { PublicMode, PublicProfile } from '@/types/api'
import { isWebDesign } from '@/web/drawnInApp'
import { hasPhonePictures } from '@/web/pageScript'
import { ProfileWeb } from '@/web/ProfileWeb'
import { LinkProvider, ScrollInfoContext, type LinkMeta } from './kit'
import { barThemeFor, isFullPageDesign, ProfileDesign, type BarTheme } from './registry'
import { ResumeView } from './ResumeView'
import { useProfileLinks } from './useProfileLinks'

type Step = 'choose' | 'profile' | 'saved' | 'resume'

interface Props {
  profile: PublicProfile
  /** The mode(s) this viewer picked last time on this phone. */
  remembered?: ViewerPreference | null
  /** Owner's preview: nothing is counted, saved or remembered. */
  preview?: boolean
  onExit?: () => void
  /** "Create your own profile" in the footer. */
  onCreate?: () => void
}

/**
 * What someone sees after scanning a personal QR code: choose a profile mode (when the owner allows it), the
 * profile in the owner's design, the full résumé behind a card, and a confirmation after saving the contact.
 */
export function ProfileViewer(props: Props) {
  const { profile, preview = false, onExit } = props
  // Every design opens as on the website, with the opening scene and the introduction. Without internet, or while a
  // photo is on the phone only, the app draws what it can itself.
  const [failed, setFailed] = useState(false)
  const web = useMemo(() => profile.modes.some((m) => isWebDesign(m.templateKey)) || !hasPhonePictures(profile), [profile])
  if (!failed && web) return <ProfileWeb profile={profile} preview={preview} onExit={onExit} onFail={() => setFailed(true)} />
  return <OwnViewer {...props} />
}

function OwnViewer({ profile, remembered = null, preview = false, onExit, onCreate }: Props) {
  const ui = useUi()
  const insets = useSafeAreaInsets()
  const available = useMemo(() => profile.modes.map((m) => m.id), [profile.modes])
  const canChoose = profile.allowViewerModeSelection && profile.modes.length > 1

  const [initial] = useState(() => resolveViewerModes(available, profile.defaultModeId, canChoose ? remembered : null))
  const [selection, setSelection] = useState(initial.modeIds)
  const [activeId, setActiveId] = useState(initial.modeIds[0]!)
  const [step, setStep] = useState<Step>(canChoose && initial.source !== 'saved' ? 'choose' : 'profile')
  const [saving, setSaving] = useState(false)

  const visible = profile.modes.filter((m) => selection.includes(m.id))
  const mode = profile.modes.find((m) => m.id === activeId) ?? visible[0] ?? profile.modes[0]!
  const full = isFullPageDesign(mode.templateKey)
  const bar = barThemeFor(mode.templateKey, mode.appearance?.primaryColor)

  const y = useSharedValue(0)
  const viewport = useSharedValue(0)
  const scrollInfo = useMemo(() => ({ y, viewport }), [y, viewport])
  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y)
  })

  const { track, openLink } = useProfileLinks(profile.slug, mode.id, preview)

  function show(next: Step) {
    y.set(0)
    setStep(next)
  }

  function choose(ids: string[]) {
    const ordered = available.filter((id) => ids.includes(id))
    if (!ordered.length) return
    if (!preview) void viewerPreference.save(profile.slug, ordered)
    setSelection(ordered)
    setActiveId(ordered.includes(activeId) ? activeId : ordered[0]!)
    show('profile')
  }

  async function share() {
    track('Share')
    const result = await shareLink(profile.permanentUrl, `${profile.fullName} – ${mode.designation ?? mode.modeName}`)
    if (result === 'copied') ui.toast.success('Profile link copied to clipboard.')
  }

  async function save() {
    if (preview) {
      ui.toast.info('Viewers use this button to save you to their contacts.')
      return
    }
    setSaving(true)
    try {
      const saved = await saveContact(profile, mode)
      // iPhone says whether it was saved; Android's own contacts app doesn't, so assume the best there.
      if (!saved && Platform.OS === 'ios') return
      track('VCardDownload')
      haptics.success()
      show('saved')
    } catch (e) {
      ui.toast.error(getErrorMessage(e, 'Could not open your contacts.'))
    } finally {
      setSaving(false)
    }
  }

  if (step === 'choose')
    return (
      <ModeChooser
        profile={profile}
        initial={selection}
        onConfirm={choose}
        onExit={onExit}
        onCancel={initial.source === 'saved' || selection !== initial.modeIds ? () => show('profile') : undefined}
      />
    )
  if (step === 'saved') return <ContactReady profile={profile} mode={mode} openLink={openLink} onShare={() => void share()} onBack={() => show('profile')} />

  const resume = step === 'resume'
  // Cards carry their own back, mode and share controls; everything else gets a slim bar on top.
  const topBar = resume || full || visible.length > 1
  return (
    <View style={{ flex: 1, backgroundColor: bar.page }}>
      <PageClock style={bar.dark ? 'light' : 'dark'} />
      {topBar && (
        <View style={[styles.top, { paddingTop: insets.top, backgroundColor: bar.bg, borderBottomColor: bar.border }]}>
          <View style={styles.topRow}>
            {(resume || onExit) && <IconButton icon={ArrowLeft} label={resume ? 'Back to card' : 'Back'} color={bar.buttonText} onPress={resume ? () => show('profile') : onExit} />}
            {resume ? (
              <Text style={[styles.topTitle, { color: bar.buttonText }]}>Back to card</Text>
            ) : visible.length > 1 || canChoose ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={styles.tabs} accessibilityRole="tablist">
                {visible.map((m) => (
                  <Tab key={m.id} label={m.modeName} selected={m.id === mode.id} bar={bar} onPress={() => (setActiveId(m.id), y.set(0))} />
                ))}
                {canChoose && <Tab label="Change" bar={bar} onPress={() => show('choose')} />}
              </ScrollView>
            ) : (
              <Text numberOfLines={1} style={[styles.topTitle, { color: bar.buttonText }]}>
                {profile.fullName}
              </Text>
            )}
            <IconButton icon={Share2} label="Share this profile" color={bar.buttonText} onPress={() => void share()} />
          </View>
        </View>
      )}

      <ScrollInfoContext.Provider value={scrollInfo}>
        <LinkProvider value={openLink}>
          <Animated.ScrollView
            key={`${step}-${mode.id}`}
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1 }}
            onScroll={onScroll}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            onLayout={(e) => viewport.set(e.nativeEvent.layout.y + e.nativeEvent.layout.height)}
          >
            <View style={styles.column}>
              {resume ? (
                <ResumeView fullName={profile.fullName} photoUrl={profile.photoUrl} permanentUrl={profile.permanentUrl} mode={mode} />
              ) : (
                <ProfileDesign
                  fullName={profile.fullName}
                  photoUrl={profile.photoUrl}
                  permanentUrl={profile.permanentUrl}
                  mode={mode}
                  topInset={topBar ? 0 : insets.top}
                  onBack={topBar ? undefined : onExit}
                  onChangeMode={!topBar && canChoose ? () => show('choose') : undefined}
                  onShare={topBar ? undefined : () => void share()}
                  onViewResume={() => show('resume')}
                />
              )}
            </View>
            {!preview && (
              <View style={styles.powered}>
                <Text variant="caption" color={bar.dark ? 'rgba(255,255,255,0.65)' : colors.textMuted}>
                  Powered by {config.appName}
                </Text>
                {onCreate && (
                  <Press onPress={onCreate} accessibilityRole="link" hitSlop={8}>
                    <Text variant="caption" weight="semibold" color={bar.dark ? '#e6cf94' : colors.purple}>
                      Create your own profile →
                    </Text>
                  </Press>
                )}
              </View>
            )}
          </Animated.ScrollView>
        </LinkProvider>
      </ScrollInfoContext.Provider>

      <View style={[styles.actions, { backgroundColor: bar.bg, borderTopColor: bar.border, paddingBottom: insets.bottom + 10 }]}>
        <Press onPress={() => void save()} disabled={saving} accessibilityLabel="Save contact" style={[styles.action, { flex: 1.5, backgroundColor: bar.accent, opacity: saving ? 0.7 : 1 }]}>
          <UserPlus size={18} color={bar.onAccent} />
          <Text style={[styles.actionText, { color: bar.onAccent }]}>Save Contact</Text>
        </Press>
        <Press onPress={() => void share()} accessibilityLabel="Share" style={[styles.action, { flex: 1, backgroundColor: bar.buttonBg, borderWidth: 1, borderColor: bar.border }]}>
          <Share2 size={18} color={bar.buttonText} />
          <Text style={[styles.actionText, { color: bar.buttonText }]}>Share</Text>
        </Press>
      </View>
    </View>
  )
}

function Tab({ label, selected = false, bar, onPress }: { label: string; selected?: boolean; bar: BarTheme; onPress: () => void }) {
  return (
    <Press
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      style={[styles.tab, { borderColor: selected ? bar.accent : bar.border, backgroundColor: selected ? bar.accent : 'transparent' }]}
    >
      <Text variant="label" size={13} color={selected ? bar.onAccent : bar.buttonText}>
        {label}
      </Text>
    </Press>
  )
}

// ---------- Choose a profile mode ----------

function ModeChooser({ profile, initial, onConfirm, onExit, onCancel }: { profile: PublicProfile; initial: string[]; onConfirm: (ids: string[]) => void; onExit?: () => void; onCancel?: () => void }) {
  const [picked, setPicked] = useState(initial)
  const back = onCancel ?? onExit
  return (
    <Panel
      onBack={back}
      footer={
        <Button full size="lg" disabled={!picked.length} onPress={() => onConfirm(picked)}>
          Open
        </Button>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <LogoMark size={26} />
        <Text variant="h3" color={colors.deep}>
          {config.appName}
        </Text>
      </View>
      <Avatar name={profile.fullName} src={profile.photoUrl} size={96} />
      <View style={{ gap: 4 }}>
        <Text variant="h1" align="center">
          {profile.fullName}
        </Text>
        <Text variant="small" align="center">
          {profile.modes.map((m) => m.modeName).join(' • ')}
        </Text>
      </View>
      <View style={{ gap: 3, marginTop: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Sparkles size={18} color={colors.goldDeep} />
          <Text variant="h2">Choose a card</Text>
        </View>
        <Text variant="small" align="center">
          Tap one or more — we’ll remember your choice on this device.
        </Text>
      </View>
      <View style={{ alignSelf: 'stretch', gap: 10 }}>
        {profile.modes.map((m, i) => {
          const on = picked.includes(m.id)
          const note = [m.designation, m.companyName].filter(Boolean).join(' · ')
          return (
            <MotionView key={m.id} entering={FadeInDown.delay(80 * i).duration(320)}>
              <Press
                onPress={() => {
                  haptics.tap()
                  setPicked((p) => (on ? p.filter((x) => x !== m.id) : [...p, m.id]))
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={note ? `${m.modeName}. ${note}` : m.modeName}
                style={[styles.option, on && styles.optionOn]}
              >
                <IconTile icon={modeTypes[m.modeType]?.icon ?? Sparkles} size={44} />
                <View style={{ flex: 1 }}>
                  <Text variant="h3">{m.modeName}</Text>
                  {!!note && <Text variant="small">{note}</Text>}
                </View>
                <View style={[styles.tick, on && { backgroundColor: colors.purple, borderColor: colors.purple }]}>{on && <Check size={15} color={colors.white} strokeWidth={3} />}</View>
              </Press>
            </MotionView>
          )
        })}
      </View>
    </Panel>
  )
}

// ---------- After saving the contact ----------

function ContactReady({ profile, mode, openLink, onShare, onBack }: { profile: PublicProfile; mode: PublicMode; openLink: (href: string, meta?: LinkMeta) => void; onShare: () => void; onBack: () => void }) {
  const ui = useUi()
  const [busy, setBusy] = useState(false)
  const firstName = profile.fullName.split(' ')[0] ?? profile.fullName
  const socials = mode.socialLinks.flatMap((l) => {
    const href = safeUrl(l.url)
    return href ? [{ platform: l.platform, href }] : []
  })
  return (
    <Panel
      onBack={onBack}
      footer={
        <Button full size="lg" variant="secondary" onPress={onBack}>
          Back to Profile
        </Button>
      }
    >
      <MotionView entering={ZoomIn.springify().damping(12)} style={styles.done}>
        <Check size={44} color={colors.white} strokeWidth={3} />
      </MotionView>
      <View style={{ gap: 6 }}>
        <Text variant="h1" align="center">
          Contact Ready!
        </Text>
        <Text variant="small" align="center" style={{ maxWidth: 320 }}>
          {Platform.OS === 'ios' ? `${firstName} is in your contacts.` : `Once you tap Save, ${firstName} is in your contacts.`}
        </Text>
      </View>
      <Button
        size="sm"
        variant="ghost"
        icon={ContactIcon}
        loading={busy}
        onPress={async () => {
          setBusy(true)
          try {
            await shareVcard(profile.slug, mode.id)
          } catch (e) {
            ui.toast.error(getErrorMessage(e, 'Could not prepare the contact card.'))
          } finally {
            setBusy(false)
          }
        }}
      >
        Send contact card (.vcf)
      </Button>
      <Button full size="lg" icon={Share2} onPress={onShare}>
        Share Profile
      </Button>
      {socials.length > 0 && (
        <View style={styles.explore}>
          <Text variant="h3" align="center">
            Explore More
          </Text>
          <Text variant="small" align="center">
            Follow on social media
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 10 }}>
            {socials.map((l) => (
              <Press key={l.platform} accessibilityRole="link" accessibilityLabel={platformLabels[l.platform]} onPress={() => openLink(l.href, { social: l.platform })} style={styles.social}>
                <BrandIcon platform={l.platform} size={20} color={colors.purple} />
              </Press>
            ))}
          </View>
        </View>
      )}
    </Panel>
  )
}

function Panel({ children, footer, onBack }: { children: ReactNode; footer: ReactNode; onBack?: () => void }) {
  const insets = useSafeAreaInsets()
  return (
    <View style={{ flex: 1, backgroundColor: colors.white, backgroundImage: `linear-gradient(180deg, ${colors.soft} 0%, ${colors.white} 46%)` }}>
      <ScrollView contentContainerStyle={[styles.panel, { paddingTop: insets.top + (onBack ? 58 : 28) }]} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      <View style={[styles.panelFoot, { paddingBottom: insets.bottom + 14 }]}>{footer}</View>
      {onBack && <IconButton icon={ArrowLeft} label="Back" tone="outline" onPress={onBack} style={{ position: 'absolute', left: GUTTER, top: insets.top + 8 }} />}
    </View>
  )
}

const styles = StyleSheet.create({
  top: { borderBottomWidth: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 52, paddingHorizontal: 8, width: '100%', maxWidth: 720, alignSelf: 'center' },
  topTitle: { flex: 1, fontFamily: fonts.semibold, fontSize: 15 },
  tabs: { gap: 8, alignItems: 'center', paddingHorizontal: 4 },
  tab: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 13, borderRadius: radius.pill, borderWidth: 1 },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center', flexGrow: 1 },
  powered: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14, paddingHorizontal: GUTTER, paddingVertical: 18 },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: 10, paddingHorizontal: 14, paddingTop: 10, borderTopWidth: 1 },
  action: { maxWidth: 380, minHeight: 50, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 10 },
  actionText: { fontFamily: fonts.bold, fontSize: 15 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white, ...shadow.sm },
  optionOn: { borderColor: colors.purple, backgroundColor: '#fbf8ff' },
  tick: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
  panel: { alignItems: 'center', gap: 16, paddingHorizontal: GUTTER, paddingBottom: 24, width: '100%', maxWidth: 480, alignSelf: 'center' },
  panelFoot: { paddingHorizontal: GUTTER, paddingTop: 12, width: '100%', maxWidth: 480, alignSelf: 'center' },
  done: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 10px rgba(30, 142, 90, 0.14)', marginVertical: 14 },
  explore: { alignSelf: 'stretch', padding: 16, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.mist },
  social: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
})
