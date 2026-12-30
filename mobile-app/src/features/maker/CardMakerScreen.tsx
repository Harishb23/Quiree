import { useDeferredValue, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react'
import { Keyboard, useWindowDimensions, View, type ScrollView } from 'react-native'
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router'
import { FadeInLeft, FadeInRight } from 'react-native-reanimated'
import { errorStatus, getErrorMessage, getFieldErrors } from '@/api/client'
import { modesApi, profileApi } from '@/api/endpoints'
import { Button } from '@/components/ui/Button'
import { Confetti } from '@/components/ui/Confetti'
import { DraftNote } from '@/components/ui/DraftNote'
import { EmptyState, ErrorState, Loader } from '@/components/ui/Feedback'
import { ArrowLeft, ArrowRight, Check, Crown, House, Layers } from '@/components/ui/icons'
import { useImagePicker } from '@/components/ui/ImageField'
import { MotionView } from '@/components/ui/MotionView'
import { Notice } from '@/components/ui/Notice'
import { goBack, Screen } from '@/components/ui/Screen'
import { StepBar } from '@/components/ui/StepBar'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { DesignPreview } from '@/features/templates/DesignPreview'
import { UpgradeSheet } from '@/features/templates/UpgradeSheet'
import { useTemplates, type PreviewSource } from '@/features/templates/useTemplateWorkspace'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { useDraft } from '@/hooks/useDraft'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { useSubscription } from '@/hooks/useSubscription'
import { templateTier } from '@/lib/entitlements'
import { cardDesigns, fillBlanks, freeName, splitCard, startCard, validateCard, type CardForm } from '@/lib/forms/cardForm'
import { previewModeFromForm } from '@/lib/forms/modeForm'
import { haptics } from '@/lib/haptics'
import { modeTypes } from '@/lib/modeTypes'
import { linkErrorsToRows, normalizeSocialLinks } from '@/lib/socialLinks'
import { DEFAULT_TEMPLATE_KEY } from '@/profile/registry'
import type { ModeDetail, ModeSummary, ModeType, Profile, TemplateInfo } from '@/types/api'
import { DesignStep } from './DesignStep'
import { DetailsStep } from './DetailsStep'
import { ReadyStep } from './ReadyStep'
import { useProfileStage } from './useProfileStage'
import { useStageToggle } from './useStageToggle'

const STEPS = ['Details', 'Design', 'QR code']
const [DETAILS, DESIGN, READY] = [0, 1, 2]

/** Names the server uses for this card's own contact details. */
const FIELD: Record<string, string> = { contactPhone: 'mobile', contactEmail: 'email' }

/**
 * Makes a new card in three steps: type the details, pick a design, get the QR code. The finished card is in view all
 * the time. `?type=` chooses the role and `?design=` the design to begin with; `?welcome=1` is for someone who has
 * only just signed up.
 */
export function CardMakerScreen() {
  const { type, design, welcome } = useLocalSearchParams<{ type?: string; design?: string; welcome?: string }>()
  const { entitlements } = useSubscription()
  const templates = useTemplates()
  // A plan may have been bought in between, which unlocks designs.
  useReloadOnFocus(templates.reload)
  const start = useAsync(async () => {
    const [profile, cards] = await Promise.all([profileApi.get(), modesApi.list()])
    return { profile, cards }
  })
  const designs = useMemo(() => cardDesigns(templates.data ?? [], DEFAULT_TEMPLATE_KEY), [templates.data])

  if (!start.data || !designs.length) {
    const error = start.error ?? templates.error
    const again = () => void Promise.all([start.reload(), templates.reload()])
    return (
      <Screen title="Create your card" back="/personal">
        {error ? <ErrorState message={error} onRetry={again} /> : <Loader label="Getting things ready…" />}
      </Screen>
    )
  }
  const { profile, cards } = start.data
  if (entitlements && cards.length >= entitlements.maxModes) return <NoRoom max={entitlements.maxModes} plan={entitlements.planName} />
  return <Maker profile={profile} cards={cards} designs={designs} role={type && type in modeTypes ? (type as ModeType) : 'General'} wanted={design} welcome={!!welcome} />
}

/** Better said before someone types everything in than after. */
function NoRoom({ max, plan }: { max: number; plan: string }) {
  return (
    <Screen title="Create your card" back="/personal/modes">
      <EmptyState
        icon={Layers}
        title={max === 1 ? 'You already have a card' : `You already have ${max} cards`}
        text={`That’s as many as the ${plan} plan holds. You can change a card you have, or get a plan with room for more.`}
        action={
          <View style={{ gap: 10 }}>
            <Button variant="premium" icon={Crown} onPress={() => router.push('/personal/subscription?plan=pro')}>
              See plans
            </Button>
            <Button variant="secondary" icon={Layers} onPress={() => router.replace('/personal/modes')}>
              Open my cards
            </Button>
          </View>
        }
      />
    </Screen>
  )
}

function Maker({ profile: loaded, cards, designs, role, wanted, welcome }: { profile: Profile; cards: ModeSummary[]; designs: TemplateInfo[]; role: ModeType; wanted?: string; welcome: boolean }) {
  const ui = useUi()
  const { user, updateUser, greeted } = useAuth()
  const { height } = useWindowDimensions()
  const pick = useImagePicker()
  const toggle = useStageToggle()
  const [profile, setProfile] = useState(loaded)
  const first = cards.length === 0
  const taken = useMemo(() => cards.map((c) => c.modeName), [cards])

  const [begin] = useState(() => ({ form: startCard(loaded, role, taken), design: designs.find((d) => d.key === wanted)?.key ?? designs[0]!.key }))
  const [form, setForm] = useState<CardForm>(begin.form)
  const [designKey, setDesignKey] = useState(begin.design)
  const design = designs.find((d) => d.key === designKey) ?? designs[0]!
  const [step, setStep] = useState(DETAILS!)
  const [forward, setForward] = useState(true)
  const [card, setCard] = useState<ModeDetail | null>(null)
  const { errors, setErrors, check, edited, editedList } = useFieldErrors()
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [preview, setPreview] = useState(false)
  const [upgrade, setUpgrade] = useState(false)
  /** A photo chosen just now is shown from the phone, without waiting for the server. */
  const [photo, setPhoto] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)

  useEffect(() => {
    if (welcome) greeted()
    // Only once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const base = useMemo(() => JSON.stringify(begin), [begin])
  const value = useMemo(() => ({ form, design: designKey }), [form, designKey])
  const changed = !card && JSON.stringify(value) !== base
  const draft = useDraft({
    name: 'card',
    base,
    value,
    changed,
    restore: (kept) => {
      setForm(kept.form)
      if (!wanted) setDesignKey(kept.design)
    },
  })
  const unfinished = useRef(false)
  useEffect(() => {
    unfinished.current = changed
  })
  useEffect(
    () => () => {
      if (unfinished.current) ui.toast.info('Your card is kept as a draft on this phone.')
    },
    [ui],
  )

  // "Back" on the second step leads to the first one instead of leaving.
  usePreventRemove(step === DESIGN, () => go(DETAILS!))

  function go(to: number) {
    Keyboard.dismiss()
    setForward(to > step)
    setStep(to)
    scroll.current?.scrollTo({ y: 0, animated: false })
  }

  function set(patch: Partial<CardForm>) {
    setForm((f) => ({ ...f, ...patch }))
    if (patch.socialLinks) editedList('socialLinks', form.socialLinks, patch.socialLinks)
    else edited(...Object.keys(patch))
  }

  function setRole(modeType: ModeType) {
    // The name of the card follows the role, unless it was given one of its own.
    const automatic = form.modeName === freeName(form.modeType, taken)
    set({ modeType, ...(automatic ? { modeName: freeName(modeType, taken) } : null) })
  }

  function startAgain() {
    draft.forget()
    setForm(begin.form)
    setDesignKey(begin.design)
    setErrors({})
  }

  async function changePhoto() {
    const picked = await pick({ title: 'Your photo', aspect: [1, 1], maxMb: 2, canRemove: !!profile.photoUrl })
    const file = picked === 'remove' ? null : picked[0]
    if (file === undefined) return
    const before = photo
    if (file) setPhoto(file.uri)
    setUploading(true)
    try {
      const next = file ? await profileApi.uploadPhoto(file) : await profileApi.removePhoto()
      setProfile(next)
      updateUser({ photoUrl: next.photoUrl })
      if (!file) setPhoto(null)
    } catch (e) {
      setPhoto(before)
      ui.toast.error(getErrorMessage(e))
    } finally {
      setUploading(false)
    }
  }

  async function save() {
    setProblem(null)
    const wrong = validateCard(form)
    if (Object.keys(wrong).length) {
      go(DETAILS!)
      check(wrong)
      return
    }
    if (design.isLocked) return setUpgrade(true)
    setSaving(true)
    try {
      const parts = splitCard({ ...form, templateId: design.id }, profile, first)
      if (parts.profileChanged) {
        const next = await profileApi.update(parts.profile)
        setProfile(next)
        updateUser({ fullName: next.fullName })
      }
      const made = await modesApi.create(parts.mode)
      draft.forget()
      setCard(made)
      haptics.success()
      go(READY!)
    } catch (e) {
      if (errorStatus(e) === 402) return setUpgrade(true)
      const named = Object.fromEntries(Object.entries(getFieldErrors(e)).map(([key, message]) => [FIELD[key] ?? key, message]))
      const found = linkErrorsToRows(named, normalizeSocialLinks(form.socialLinks), form.socialLinks)
      if (Object.keys(found).length) go(DETAILS!)
      setErrors(found)
      setProblem(getErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  // What others would see right now. It is drawn a moment after each letter, so typing never has to wait for it.
  const drawn = useDeferredValue(form)
  const photoUrl = photo ?? profile.photoUrl
  const source = useMemo<PreviewSource>(() => {
    const parts = splitCard(drawn, profile, first)
    return {
      fullName: parts.profile.fullName || 'Your name',
      photoUrl,
      permanentUrl: user?.publicUrl ?? '',
      mode: previewModeFromForm(parts.mode, { ...profile, ...parts.profile }, ''),
    }
  }, [drawn, profile, first, photoUrl, user?.publicUrl])
  const example = useMemo(() => ({ ...source, mode: fillBlanks(source.mode) }), [source])

  const chooseDesign = (d: TemplateInfo) => setDesignKey(d.key)
  const stage = useProfileStage({
    designs,
    value: designKey,
    onChange: chooseDesign,
    source: example,
    size: step === DESIGN ? 'big' : 'normal',
    onOpen: () => setPreview(true),
    onTag: () => go(DESIGN!),
    hint: true,
  })

  const later = welcome && step === DETAILS
  return (
    <View style={{ flex: 1 }}>
      <Screen
        title={card ? 'Your card' : first ? 'Create your card' : 'Create another card'}
        back={later ? undefined : '/personal'}
        actions={
          card ? undefined : (
            <>
              {toggle.button}
              {later && (
                <Button size="sm" variant="ghost" onPress={() => goBack('/personal')}>
                  Later
                </Button>
              )}
            </>
          )
        }
        toolbar={<StepBar steps={STEPS} at={step} reach={card ? READY! : DESIGN!} onChange={(to) => (card ? router.replace(`/personal/mode/${card.id}` as never) : go(to))} />}
        stage={toggle.shown && !card ? stage : undefined}
        scrollRef={scroll}
        footer={
          card ? (
            <Button icon={House} style={{ flex: 1 }} onPress={() => router.dismissTo('/personal')}>
              Go to home
            </Button>
          ) : step === DETAILS ? (
            <Button iconRight={ArrowRight} style={{ flex: 1 }} onPress={() => check(validateCard(form)) && go(DESIGN!)}>
              Next: choose a design
            </Button>
          ) : (
            <>
              <Button variant="outline" icon={ArrowLeft} style={{ flex: 1 }} onPress={() => go(DETAILS!)}>
                Back
              </Button>
              <Button variant={design.isLocked ? 'premium' : 'primary'} icon={design.isLocked ? Crown : Check} style={{ flex: 1.8 }} loading={saving} onPress={() => void save()}>
                {design.isLocked ? 'Unlock this design' : 'Create my card'}
              </Button>
            </>
          )
        }
      >
        <Notice text={problem} />
        {step === DETAILS && draft.restored && <DraftNote onDrop={startAgain} />}
        <MotionView key={step} entering={(forward ? FadeInRight : FadeInLeft).duration(280)} style={{ gap: 16 }}>
          {card ? (
            <ReadyStep card={card} first={first} />
          ) : step === DETAILS ? (
            <DetailsStep form={form} errors={errors} set={set} setRole={setRole} first={first} photoUrl={photoUrl} uploading={uploading} onPhoto={() => void changePhoto()} loginEmail={user?.email} />
          ) : (
            <DesignStep designs={designs} value={designKey} onChange={chooseDesign} source={example} onUpgrade={() => setUpgrade(true)} />
          )}
        </MotionView>
      </Screen>
      {card && <Confetti top={height * 0.34} />}
      <DesignPreview template={preview ? { key: designKey, audience: 'Personal' } : null} source={source} onClose={() => setPreview(false)} />
      <UpgradeSheet open={upgrade} onClose={() => setUpgrade(false)} tier={templateTier(design)} name={design.isLocked ? design.name : undefined} />
    </View>
  )
}
