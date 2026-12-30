import { useContext, useDeferredValue, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react'
import { View, type ScrollView } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { businessApi, businessCategoriesApi } from '@/api/businessApi'
import { getErrorMessage, getFieldErrors, type UploadFile } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { ChipTabs } from '@/components/ui/Controls'
import { DraftNote } from '@/components/ui/DraftNote'
import { Alert, ErrorState, Loader, ProgressBar } from '@/components/ui/Feedback'
import { FullScreen } from '@/components/ui/FullScreen'
import { ArrowRight, Rocket, Save } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { goBack, Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { BusinessContext } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { useShopStage } from '@/features/maker/useShopStage'
import { useStageToggle } from '@/features/maker/useStageToggle'
import { useAsync } from '@/hooks/useAsync'
import { useDraft } from '@/hooks/useDraft'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard'
import { emptyBusinessForm, toBusinessForm } from '@/lib/business'
import { haptics } from '@/lib/haptics'
import { buildPreview, stepOf, STEPS, toGoOnline, toPayload, validateAll, validateStep, type FormErrors, type WizardStep } from '@/lib/forms/businessForm'
import { StorefrontPage } from '@/storefront/Storefront'
import type { BusinessCategory, BusinessDetail, BusinessUpsertRequest, PublicBusiness } from '@/types/business'
import { AddressStep } from './AddressStep'
import { BasicsStep } from './BasicsStep'
import { CustomiseStep } from './CustomiseStep'
import { OnlineStep } from './OnlineStep'
import { OperationsStep } from './OperationsStep'

/** Errors of a list belong to its rows ("hours.Monday", "special.0", "social.2"). */
const ROW_PREFIX: Record<string, string> = { workingHours: 'hours.', specialHours: 'special.', socialLinks: 'social.' }

/** One of these is enough for customers to get in touch. */
const CONTACT = ['phone', 'whatsApp', 'email']

const asStep = (value: string | undefined): WizardStep => {
  const n = Number(value)
  return n >= 1 && n <= 5 ? (n as WizardStep) : 1
}

/** Create a business (first step only, then it exists as a draft) or edit all five steps of one. */
export function BusinessWizardScreen({ business }: { business: BusinessDetail | null }) {
  const id = business?.id
  const { data, error, reload } = useAsync(async () => {
    const [categories, saved] = await Promise.all([businessCategoriesApi.list(), id ? businessApi.preview(id).catch(() => null) : null])
    return { categories, saved }
  }, [id])
  if (!data)
    return (
      <Screen title={business ? 'Edit my page' : 'Create your page'} back={business ? `/manage/${business.id}` : '/manage'}>
        {error ? <ErrorState message={error} onRetry={() => void reload()} /> : <Loader label="Loading…" />}
      </Screen>
    )
  return <Wizard business={business} categories={data.categories} stored={data.saved} />
}

function Wizard({ business, categories, stored }: { business: BusinessDetail | null; categories: BusinessCategory[]; stored: PublicBusiness | null }) {
  const ui = useUi()
  const { greeted } = useAuth()
  const toggle = useStageToggle()
  const context = useContext(BusinessContext)
  // `?step=` opens one of the five steps, `?welcome=1` is for someone who has only just signed up, and `?online=1`
  // for someone who wants to go online but still has something to fill in first.
  const params = useLocalSearchParams<{ step?: string; welcome?: string; online?: string }>()
  const welcome = !business && !!params.welcome
  const [step, setStep] = useState<WizardStep>(business ? asStep(params.step) : 1)
  const [form, setForm] = useState<BusinessUpsertRequest>(() => (business ? toBusinessForm(business) : emptyBusinessForm()))
  const [saved, setSaved] = useState(() => JSON.stringify(form))
  const { errors, setErrors, check, forget } = useFieldErrors<FormErrors>()
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState<'save' | 'next' | 'publish' | null>(null)
  const [uploading, setUploading] = useState<'logo' | 'cover' | null>(null)
  const [preview, setPreview] = useState(false)
  // The button to go online is then there on every step.
  const [going, setGoing] = useState(business?.status !== 'Published' && !!params.online)
  // Pictures chosen before the business exists; sent right after it is created.
  const [picked, setPicked] = useState<{ logo?: UploadFile; cover?: UploadFile }>({})
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)
  const dirty = JSON.stringify(form) !== saved || !!picked.logo || !!picked.cover
  const value = useMemo(() => ({ form, picked }), [form, picked])
  const draft = useDraft({
    name: business ? `shop-${business.id}` : 'shop',
    base: saved,
    value,
    changed: dirty,
    restore: (kept) => {
      setForm(kept.form)
      // Pictures of a web page are gone once it is closed; those on the phone stay.
      setPicked(Object.fromEntries(Object.entries(kept.picked).filter(([, file]) => file?.uri.startsWith('file:'))))
    },
  })
  // A new shop simply stays a draft on this phone. Changes to one that exists are asked about.
  const allowLeaving = useUnsavedGuard(dirty && !!business, { save: saveAll, onDiscard: draft.forget })
  const unfinished = useRef(false)
  useEffect(() => {
    unfinished.current = !business && dirty && !saving
  })
  useEffect(() => {
    if (welcome) greeted()
    if (going) setErrors(toGoOnline(form))
    return () => {
      if (unfinished.current) ui.toast.info('Your page is kept as a draft on this phone.')
    }
    // Only when the page opens and closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const published = business?.status === 'Published'
  const info = STEPS[step - 1]!

  function set(patch: Partial<BusinessUpsertRequest>) {
    setForm((f) => ({ ...f, ...patch }))
    const touched = Object.keys(patch)
    const reachable = touched.some((t) => CONTACT.includes(t))
    forget((key) => touched.some((t) => key === t || (!!ROW_PREFIX[t] && key.startsWith(ROW_PREFIX[t]))) || (reachable && key === 'phone'))
  }

  function startAgain() {
    draft.forget()
    setForm(JSON.parse(saved) as BusinessUpsertRequest)
    setPicked({})
    setErrors({})
  }

  function open(next: WizardStep) {
    setStep(next)
    scroll.current?.scrollTo({ y: 0, animated: false })
  }

  /** The server said no: opens the step it is about. */
  function refused(e: unknown) {
    const found = getFieldErrors(e)
    const where = Object.keys(found).map(stepOf).find(Boolean)
    if (where && where !== step) open(where)
    setErrors(found)
    setProblem(getErrorMessage(e))
  }

  async function pick(kind: 'logo' | 'cover', file: UploadFile) {
    if (!business) {
      setPicked((p) => ({ ...p, [kind]: file }))
      return
    }
    setUploading(kind)
    try {
      context?.setBusiness(await (kind === 'logo' ? businessApi.uploadLogo : businessApi.uploadCover)(business.id, file))
      ui.toast.success(kind === 'logo' ? 'Logo updated.' : 'Cover image updated.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setUploading(null)
    }
  }

  async function removePicture(kind: 'logo' | 'cover') {
    if (!business) {
      setPicked((p) => ({ ...p, [kind]: undefined }))
      return
    }
    setUploading(kind)
    try {
      context?.setBusiness(await (kind === 'logo' ? businessApi.removeLogo : businessApi.removeCover)(business.id))
      ui.toast.success(kind === 'logo' ? 'Logo removed.' : 'Cover image removed.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setUploading(null)
    }
  }

  async function create() {
    setProblem(null)
    if (!check(validateStep(1, form))) return
    setSaving('next')
    try {
      const created = await businessApi.create(toPayload(form))
      const failed: string[] = []
      if (picked.logo) await businessApi.uploadLogo(created.id, picked.logo).catch(() => failed.push('logo'))
      if (picked.cover) await businessApi.uploadCover(created.id, picked.cover).catch(() => failed.push('cover'))
      if (failed.length)
        ui.toast.error(failed.length === 1 ? `${created.name} was saved, but an image couldn’t be uploaded. You can add it again on this step.` : `${created.name} was saved, but the images couldn’t be uploaded. You can add them again on this step.`)
      else ui.toast.success(`${created.name} saved as a draft. Add your address and hours next.`)
      draft.forget()
      allowLeaving()
      router.replace(`/manage/${created.id}/profile?step=${failed.length ? 1 : 2}` as never, { withAnchor: true })
    } catch (e) {
      refused(e)
      setSaving(null)
    }
  }

  /** Saves all five steps at once; false when something has to be fixed first. */
  async function saveAll(): Promise<boolean> {
    if (!business) return false
    const found = validateAll(form)
    setProblem(null)
    if (!check(found.errors)) {
      if (found.step && found.step !== step) open(found.step)
      return false
    }
    try {
      const updated = await businessApi.update(business.id, toPayload(form))
      const next = toBusinessForm(updated)
      setForm(next)
      setSaved(JSON.stringify(next))
      context?.setBusiness(updated)
      return true
    } catch (e) {
      refused(e)
      return false
    }
  }

  async function save(next?: WizardStep) {
    setSaving(next ? 'next' : 'save')
    if (await saveAll()) {
      ui.toast.success(published ? 'Saved. Customers see it now.' : 'Saved as draft.')
      if (next) open(next)
    }
    setSaving(null)
  }

  async function publish() {
    if (!business) return
    const missing = toGoOnline(form)
    const where = stepOf(Object.keys(missing)[0] ?? '')
    if (where) {
      setGoing(true)
      setProblem(null)
      if (where !== step) open(where)
      setErrors(missing)
      haptics.error()
      return
    }
    setSaving('publish')
    if (await saveAll()) {
      try {
        const live = await businessApi.publish(business.id)
        context?.setBusiness(live)
        allowLeaving()
        router.replace(`/manage/${business.id}/online` as never, { withAnchor: true })
        return
      } catch (e) {
        // The changes themselves are saved; only going live didn't work.
        setProblem(getErrorMessage(e))
      }
    }
    setSaving(null)
  }

  const step_ = { form, set, errors, business }
  const wrong = useMemo(() => new Set(Object.keys(errors).map(stepOf)), [errors])
  // What customers would see right now. Drawn a moment after each letter, so typing never has to wait for it.
  const drawn = useDeferredValue(form)
  const shop = useMemo(() => {
    const built = buildPreview(drawn, { business, saved: stored, categories })
    return business ? built : { ...built, logoUrl: picked.logo?.uri ?? null, coverUrl: picked.cover?.uri ?? null }
  }, [drawn, business, stored, categories, picked])
  const stage = useShopStage({
    shop,
    onTheme: (theme) => set({ theme }),
    size: step === 5 ? 'big' : 'normal',
    onOpen: () => setPreview(true),
    onTag: business ? () => open(5) : undefined,
    hint: !business,
  })

  const footer = !business ? (
    <Button style={{ flex: 1 }} icon={ArrowRight} loading={saving === 'next'} onPress={() => void create()}>
      Save & continue
    </Button>
  ) : step < 5 && (published || !going) ? (
    <>
      <Button variant="outline" icon={Save} style={{ flex: 1 }} loading={saving === 'save'} disabled={!!saving || !dirty} onPress={() => void save()}>
        {published ? 'Save' : 'Save draft'}
      </Button>
      <Button iconRight={ArrowRight} style={{ flex: 1.35 }} loading={saving === 'next'} disabled={!!saving} onPress={() => (dirty ? void save((step + 1) as WizardStep) : open((step + 1) as WizardStep))}>
        {dirty ? 'Save & continue' : 'Next step'}
      </Button>
    </>
  ) : published ? (
    <Button style={{ flex: 1 }} icon={Save} loading={saving === 'save'} disabled={!!saving || !dirty} onPress={() => void save()}>
      Save changes
    </Button>
  ) : (
    <>
      <Button variant="outline" icon={Save} style={{ flex: 1 }} loading={saving === 'save'} disabled={!!saving} onPress={() => void save()}>
        Save draft
      </Button>
      <Button variant="premium" icon={Rocket} style={{ flex: 1.35 }} loading={saving === 'publish'} disabled={!!saving} onPress={() => void publish()}>
        Put online
      </Button>
    </>
  )

  return (
    <Screen
      title={business ? 'Edit my page' : 'Create your page'}
      subtitle={business ? `Step ${step} of 5 · ${info.title}` : undefined}
      back={welcome ? undefined : business ? `/manage/${business.id}` : '/manage'}
      scrollRef={scroll}
      actions={
        <>
          {toggle.button}
          {welcome && (
            <Button size="sm" variant="ghost" onPress={() => goBack('/manage')}>
              Later
            </Button>
          )}
        </>
      }
      stage={toggle.shown ? stage : undefined}
      toolbar={
        business ? (
          <ChipTabs options={STEPS.map((s) => ({ value: String(s.step), label: `${s.step}. ${s.short}`, alert: wrong.has(s.step) }))} value={String(step)} onChange={(v) => open(asStep(v))} />
        ) : (
          <View style={{ gap: 6 }}>
            <Text variant="caption">Step 1 of 5 · {info.title}</Text>
            <ProgressBar value={20} height={6} label="Step 1 of 5" />
          </View>
        )
      }
      footer={footer}
    >
      <Notice text={problem} />
      {going && !published && Object.keys(toGoOnline(form)).length > 0 && <Alert tone="info">Almost there! Customers need a way to reach you and your city. Then your page can go online.</Alert>}
      {draft.restored && (business ? <DraftNote text="Your unsaved changes are back." label="Undo them" onDrop={startAgain} /> : <DraftNote onDrop={startAgain} />)}
      {!business && <Text variant="small">Nobody sees your page until you put it online. Address, opening hours and design come next.</Text>}
      {step === 1 && (
        <BasicsStep
          {...step_}
          categories={categories}
          pictures={{ logo: business ? business.logoUrl : picked.logo?.uri, cover: business ? business.coverUrl : picked.cover?.uri, busy: uploading, onPick: (kind, file) => void pick(kind, file), onRemove: (kind) => void removePicture(kind) }}
        />
      )}
      {step === 2 && <AddressStep {...step_} />}
      {step === 3 && <OperationsStep {...step_} />}
      {step === 4 && <OnlineStep {...step_} />}
      {step === 5 && <CustomiseStep {...step_} />}
      <FullScreen open={preview} onClose={() => setPreview(false)}>
        <StorefrontPage business={shop} preview onExit={() => setPreview(false)} />
      </FullScreen>
    </Screen>
  )
}
