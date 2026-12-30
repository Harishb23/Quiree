import { useDeferredValue, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react'
import { View, type ScrollView } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { errorStatus, getErrorMessage, getFieldErrors } from '@/api/client'
import { modesApi, profileApi } from '@/api/endpoints'
import { SocialLinksEditor } from '@/components/forms/SocialLinksEditor'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, ListRow } from '@/components/ui/Card'
import { ChipTabs, ToggleRow } from '@/components/ui/Controls'
import { DraftNote } from '@/components/ui/DraftNote'
import { ErrorState, Loader } from '@/components/ui/Feedback'
import { SelectField, TextArea, TextField } from '@/components/ui/Field'
import { ArrowRight, Crown, Save, WandSparkles } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { DesignStep } from '@/features/maker/DesignStep'
import { useProfileStage } from '@/features/maker/useProfileStage'
import { useStageToggle } from '@/features/maker/useStageToggle'
import { DesignPreview } from '@/features/templates/DesignPreview'
import { UpgradeSheet } from '@/features/templates/UpgradeSheet'
import { useTemplates, type PreviewSource } from '@/features/templates/useTemplateWorkspace'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { useDraft } from '@/hooks/useDraft'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard'
import { templateTier } from '@/lib/entitlements'
import { cardDesigns } from '@/lib/forms/cardForm'
import { formFromDetail, previewModeFromForm, toPayload, validateMode, type ModeForm } from '@/lib/forms/modeForm'
import { modeTypeOptions, modeTypes } from '@/lib/modeTypes'
import { linkErrors, linkErrorsToRows } from '@/lib/socialLinks'
import { DEFAULT_TEMPLATE_KEY } from '@/profile/registry'
import type { ModeDetail, ModeType, Profile, TemplateInfo } from '@/types/api'
import { AchievementsEditor, CertificationsEditor, CustomSectionsEditor, EducationEditor, ExperienceEditor, ProjectsEditor, ServicesEditor, type Errors } from './SectionEditors'
import { countIn, SECTIONS, type Section } from './sections'
import { SkillsEditor } from './SkillsEditor'

/** The list of all parts comes first. */
type Tab = Section | 'all'
const TABS: { value: Tab; label: string }[] = [{ value: 'all', label: 'All parts' }, ...SECTIONS]

const FIELD_SECTION: Record<string, Section> = {
  contactEmail: 'contact',
  contactPhone: 'contact',
  location: 'contact',
  website: 'contact',
  businessName: 'details',
  industry: 'details',
  companyWebsite: 'details',
  businessDescription: 'details',
  gitHubUrl: 'details',
}

/** Which part of the form a mistake belongs to. */
function sectionOf(key: string): Section {
  const root = key.split('.')[0]!
  return SECTIONS.find((s) => s.value === root)?.value ?? FIELD_SECTION[root] ?? 'basics'
}

/** The API names nested fields "workExperiences[0].Title"; the form uses "workExperiences.0.title". */
const fromServer = (errors: Errors): Errors =>
  Object.fromEntries(
    Object.entries(errors).map(([key, message]) => [
      key
        .replace(/\[(\d+)\]/g, '.$1')
        .split('.')
        .map((part) => part.charAt(0).toLowerCase() + part.slice(1))
        .join('.'),
      message,
    ]),
  )

/** Changes a card: its texts and its design, with the finished card in view. New ones are made in the card maker. */
export function ModeEditorScreen() {
  const { modeId = '', section } = useLocalSearchParams<{ modeId: string; section?: string }>()
  const { data, error, reload, setData } = useAsync(async () => {
    const [profile, mode] = await Promise.all([profileApi.get(), modesApi.get(modeId)])
    return { profile, mode }
  }, [modeId])
  const templates = useTemplates()
  const designs = useMemo(() => cardDesigns(templates.data ?? [], DEFAULT_TEMPLATE_KEY, data?.mode.templateKey), [templates.data, data?.mode.templateKey])
  // The colours or the plan may have been changed on a page opened from here.
  useReloadOnFocus(() => Promise.all([reload(), templates.reload()]))
  if (!data)
    return (
      <Screen title="Edit card" back="/personal/modes">
        {error ? <ErrorState message={error} onRetry={() => void reload()} /> : <Loader label="Loading your card…" />}
      </Screen>
    )
  return <Editor key={modeId} start={SECTIONS.find((s) => s.value === section)?.value} mode={data.mode} profile={data.profile} designs={designs} onSaved={(mode) => setData({ profile: data.profile, mode })} />
}

function Editor({ start = 'all', mode, profile, designs, onSaved }: { start?: Tab; mode: ModeDetail; profile: Profile; designs: TemplateInfo[]; onSaved: (mode: ModeDetail) => void }) {
  const ui = useUi()
  const { user } = useAuth()
  const toggle = useStageToggle()
  const [form, setForm] = useState<ModeForm>(() => formFromDetail(mode))
  const [saved, setSaved] = useState(() => JSON.stringify(form))
  /** A design that is only being tried on. Null while it is the one the card has. */
  const [tried, setTried] = useState<string | null>(null)
  const { errors, setErrors, check, edited, editedList } = useFieldErrors<Errors>()
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [section, setSection] = useState<Tab>(start)
  const [attempt, setAttempt] = useState(0)
  const [preview, setPreview] = useState(false)
  const [upgrade, setUpgrade] = useState(false)
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)

  const current = mode.templateKey ?? DEFAULT_TEMPLATE_KEY
  const designKey = tried ?? current
  const newDesign = designKey === current ? undefined : designs.find((d) => d.key === designKey)
  const rewritten = JSON.stringify(form) !== saved
  const dirty = rewritten || !!newDesign
  const value = useMemo(() => ({ form, design: tried }), [form, tried])
  const draft = useDraft({
    name: `card-${mode.id}`,
    base: saved,
    value,
    changed: dirty,
    restore: (kept) => {
      setForm(kept.form)
      setTried(kept.design)
    },
  })
  useUnsavedGuard(dirty, { save, onDiscard: draft.forget })

  const meta = modeTypes[form.modeType]
  const { modeType } = form
  const set = (patch: Partial<ModeForm>) => {
    setForm((f) => ({ ...f, ...patch }))
    for (const [key, value] of Object.entries(patch)) {
      if (Array.isArray(value)) editedList(key, form[key as keyof ModeForm] as object[], value)
      else edited(key)
    }
  }
  const text = (key: keyof ModeForm) => ({ value: (form[key] as string | null) ?? '', error: errors[key], onChangeText: (v: string) => set({ [key]: v }) })
  const wrong = useMemo(() => new Set(Object.keys(errors).map(sectionOf)), [errors])
  const business = modeType === 'Entrepreneur' || modeType === 'Consultant'

  function open(next: Tab) {
    setSection(next)
    scroll.current?.scrollTo({ y: 0, animated: false })
  }

  /** Puts messages at the rows they belong to and opens the section with the first one. */
  function locate(problems: Errors) {
    const found = linkErrorsToRows(problems, toPayload(form).socialLinks, form.socialLinks)
    const first = SECTIONS.find((s) => Object.keys(found).some((k) => sectionOf(k) === s.value))
    if (first) setAttempt((n) => n + 1)
    if (first && first.value !== section) open(first.value)
    return found
  }

  function undo() {
    draft.forget()
    setForm(JSON.parse(saved) as ModeForm)
    setTried(null)
    setErrors({})
  }

  /** Saves the texts first, so that a design of a bigger plan never holds them up. */
  async function save(): Promise<boolean> {
    const payload = toPayload(form)
    setProblem(null)
    if (!check(locate(validateMode(payload)))) return false
    setSaving(true)
    try {
      let next = mode
      if (rewritten) {
        next = await modesApi.update(mode.id, payload)
        const fresh = formFromDetail(next)
        setForm(fresh)
        setSaved(JSON.stringify(fresh))
        onSaved(next)
      }
      if (newDesign?.isLocked) {
        if (rewritten) ui.toast.success('Your texts are saved.')
        setUpgrade(true)
        return false
      }
      if (newDesign) {
        const { templateId, templateKey } = await modesApi.assignTemplate(mode.id, newDesign.id)
        onSaved({ ...next, templateId, templateKey })
        setTried(null)
      }
      ui.toast.success('Changes saved. Your QR code is unchanged.')
      return true
    } catch (e) {
      if (errorStatus(e) === 402) {
        setUpgrade(true)
        return false
      }
      setErrors(locate(fromServer(getFieldErrors(e))))
      setProblem(getErrorMessage(e))
      return false
    } finally {
      setSaving(false)
    }
  }

  function changeRole(next: ModeType) {
    // Renames the mode along with the role, unless it was given a name of its own.
    const automatic = !form.modeName.trim() || Object.values(modeTypes).some((t) => t.defaultName === form.modeName.trim())
    set({ modeType: next, ...(automatic ? { modeName: modeTypes[next].defaultName } : null) })
  }

  const chooseDesign = (d: TemplateInfo) => setTried(d.key === current ? null : d.key)
  // Drawn a moment after each letter, so typing never has to wait for it.
  const drawn = useDeferredValue(form)
  const source = useMemo<PreviewSource>(
    () => ({
      fullName: profile.fullName,
      photoUrl: profile.photoUrl,
      permanentUrl: user?.publicUrl ?? '',
      mode: { ...previewModeFromForm(toPayload(drawn), profile, current), appearance: mode.appearance },
    }),
    [drawn, profile, user?.publicUrl, current, mode.appearance],
  )
  const stage = useProfileStage({
    designs,
    value: designKey,
    onChange: chooseDesign,
    source,
    size: section === 'design' ? 'big' : 'normal',
    onOpen: () => setPreview(true),
    onTag: () => open('design'),
  })

  const link = { autoCapitalize: 'none', autoCorrect: false, keyboardType: 'url' } as const
  const achievements = modeType === 'HR' ? 'HR achievements' : modeType === 'Marketing' ? 'Marketing achievements' : modeType === 'Entrepreneur' ? 'Business achievements' : 'Achievements'

  const views: Record<Exclude<Section, 'design'>, { title: string; subtitle: string; body: ReactNode }> = {
    basics: {
      title: 'Basics',
      subtitle: 'What this card is called and what you do.',
      body: (
        <>
          <SelectField label="Professional role" options={modeTypeOptions} value={form.modeType} onChange={changeRole} />
          <TextField label="Name of this card" required maxLength={60} hint="People see it when they switch between your cards." {...text('modeName')} />
          <TextField label="Job title" maxLength={120} placeholder={`e.g. ${meta.example}`} {...text('designation')} />
          <TextField label="Company" maxLength={150} {...text('companyName')} />
          <TextArea label="Professional summary" rows={5} maxLength={3000} hint="Leave empty to use the summary from My Profile." {...text('summary')} />
          <ToggleRow title="Published" text="Visible on your public profile and selectable by viewers." checked={form.isPublished} onChange={(isPublished) => set({ isPublished })} />
        </>
      ),
    },
    contact: {
      title: 'Contact information',
      subtitle: 'Only for this card. Empty fields use what’s in My Profile.',
      body: (
        <>
          <TextField label="Email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} placeholder={profile.email ?? ''} {...text('contactEmail')} />
          <TextField label="Phone" keyboardType="phone-pad" maxLength={30} placeholder={profile.mobile ?? ''} {...text('contactPhone')} />
          <TextField label="Location" maxLength={150} placeholder={profile.location ?? ''} {...text('location')} />
          <TextField label="Website" placeholder={profile.website ?? ''} {...text('website')} {...link} />
        </>
      ),
    },
    details: {
      title: `${meta.label} details`,
      subtitle: 'Role-specific information.',
      body: (
        <>
          {business && <TextField label="Business name" maxLength={150} {...text('businessName')} />}
          {modeType === 'Developer' ? (
            <TextField label="GitHub profile" placeholder="github.com/username" {...text('gitHubUrl')} {...link} />
          ) : (
            <>
              <TextField label="Industry" maxLength={100} {...text('industry')} />
              <TextField label="Company website" {...text('companyWebsite')} {...link} />
            </>
          )}
          {business && <TextArea label="Business description" rows={4} maxLength={3000} {...text('businessDescription')} />}
          <Text variant="small">
            Tip: use the Skills section categories ({meta.skillCategories.slice(0, 3).join(', ')}…) to highlight your {meta.label} expertise.
          </Text>
        </>
      ),
    },
    skills: { title: 'Skills & expertise', subtitle: 'Grouped by category on your resume.', body: <SkillsEditor key={modeType} skills={form.skills} suggested={meta.skillCategories} onChange={(skills) => set({ skills })} /> },
    workExperiences: {
      title: modeType === 'Entrepreneur' ? 'Business experience' : 'Work experience',
      subtitle: 'Shown as a timeline, newest first.',
      body: <ExperienceEditor items={form.workExperiences} errors={errors} onChange={(workExperiences) => set({ workExperiences })} />,
    },
    educations: { title: 'Education', subtitle: 'Degrees, diplomas and courses.', body: <EducationEditor items={form.educations} errors={errors} onChange={(educations) => set({ educations })} /> },
    projects: {
      title: modeType === 'Marketing' ? 'Marketing projects & campaigns' : 'Projects',
      subtitle: 'What you built, ran or led.',
      body: <ProjectsEditor items={form.projects} errors={errors} outcomeLabel={modeType === 'Marketing' ? 'Campaign results' : 'Outcome / results'} onChange={(projects) => set({ projects })} />,
    },
    achievements: { title: achievements, subtitle: 'Awards, recognitions and milestones.', body: <AchievementsEditor items={form.achievements} errors={errors} onChange={(a) => set({ achievements: a })} /> },
    certifications: { title: 'Certifications', subtitle: 'Professional certifications and licences.', body: <CertificationsEditor items={form.certifications} errors={errors} onChange={(certifications) => set({ certifications })} /> },
    services: {
      title: modeType === 'Entrepreneur' ? 'Products & services' : 'Services',
      subtitle: 'What you offer to clients or employers.',
      body: <ServicesEditor items={form.services} errors={errors} label={modeType === 'Entrepreneur' ? 'Product or service' : 'Service'} onChange={(services) => set({ services })} />,
    },
    customSections: { title: 'Custom sections', subtitle: 'Optional extra sections.', body: <CustomSectionsEditor items={form.customSections} errors={errors} onChange={(customSections) => set({ customSections })} /> },
    socialLinks: { title: 'Social links for this card', subtitle: 'Only what differs from your links in My Profile.', body: <SocialLinksEditor value={form.socialLinks} errors={linkErrors(errors)} onChange={(socialLinks) => set({ socialLinks })} /> },
  }

  const view = section === 'design' || section === 'all' ? null : views[section]
  const about = (s: (typeof SECTIONS)[number]) => {
    const n = countIn(form, s.value)
    return n === null ? undefined : n ? `${n} added` : 'Add'
  }
  const next = section === 'all' ? undefined : SECTIONS[SECTIONS.findIndex((s) => s.value === section) + 1]
  const unlock = !rewritten && !!newDesign?.isLocked

  return (
    <Screen
      title={mode.modeName}
      subtitle={mode.isPublished ? 'Others can see this card' : 'Hidden from others'}
      back="/personal/modes"
      scrollRef={scroll}
      actions={toggle.button}
      stage={toggle.shown ? stage : undefined}
      toolbar={<ChipTabs options={TABS.map(({ value, label }) => ({ value, label, alert: value !== 'all' && wrong.has(value) }))} value={section} onChange={open} />}
      footer={
        <Button icon={unlock ? Crown : Save} variant={unlock ? 'premium' : 'primary'} style={{ flex: 1 }} loading={saving} disabled={!dirty} onPress={() => void save()}>
          {unlock ? 'Unlock this design' : 'Save changes'}
        </Button>
      }
    >
      <Notice text={problem} />
      {draft.restored && <DraftNote text="Your unsaved changes are back." label="Undo them" onDrop={undo} />}
      {section === 'all' ? (
        <Card>
          <CardHeader title="What’s on this card" subtitle="Tap a part to fill it in or change it." />
          {SECTIONS.map((s, i) => (
            <ListRow key={s.value} icon={s.icon} title={s.label} subtitle={s.text} value={about(s)} onPress={() => open(s.value)} last={i === SECTIONS.length - 1} />
          ))}
        </Card>
      ) : view ? (
        // Drawn afresh after a failed save, so that a closed entry with a mistake in it opens.
        <Card key={`${section} ${attempt}`} style={{ gap: 16 }}>
          <CardHeader title={view.title} subtitle={view.subtitle} />
          {view.body}
        </Card>
      ) : designs.length ? (
        <>
          <DesignStep designs={designs} value={designKey} onChange={chooseDesign} source={source} onUpgrade={() => setUpgrade(true)} />
          <Card list>
            <ListRow icon={WandSparkles} title="Colours, fonts and background" subtitle="Give this card its own look" onPress={() => router.push(`/personal/appearance/${mode.id}${newDesign ? `?template=${designKey}` : ''}` as never)} last />
          </Card>
        </>
      ) : (
        <Loader label="Loading designs…" />
      )}
      {next && (
        <View style={{ alignItems: 'flex-end' }}>
          <Button size="sm" variant="ghost" iconRight={ArrowRight} onPress={() => open(next.value)}>
            {`Next: ${next.label}`}
          </Button>
        </View>
      )}
      <DesignPreview template={preview ? { key: designKey, audience: 'Personal' } : null} source={source} onClose={() => setPreview(false)} />
      <UpgradeSheet open={upgrade} onClose={() => setUpgrade(false)} tier={newDesign && templateTier(newDesign)} name={newDesign?.isLocked ? newDesign.name : undefined} />
    </Screen>
  )
}
