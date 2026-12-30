import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import { ArrowLeft, Download, Share2, Smartphone, UserX } from 'lucide-react'
import { publicApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/client'
import { config } from '../../config'
import { useProfileTurn } from '../../hooks/useProfileTurn'
import { useSlidingPill } from '../../hooks/useSlidingPill'
import { resolveViewerModes, viewerPreference } from '../../lib/viewerPreference'
import { useInstallPrompt, usePublicProfilePwa } from '../../lib/pwa'
import { hideScanScene, openScanScene, showScanScene } from '../../lib/scanScene'
import { shareLink } from '../../lib/share'
import { assetUrl } from '../../lib/url'
import { Button } from '../../components/ui/Button'
import { ErrorState, PageLoader } from '../../components/ui/Feedback'
import { InstallHelpModal } from '../../components/pwa/InstallHelpModal'
import { useToast } from '../../components/ui/Toast'
import { TemplateRenderer, getTemplate, isFullPageTemplate, preloadTemplate } from '../../templates'
import { RemainingSections } from '../../templates/kit/RemainingSections'
import { ProfileCard } from '../../cards/ProfileCard'
import { ProfileIntro } from '../../cards/ProfileIntro'
import { getCardTheme } from '../../cards/cardThemes'
import { ContactSavedScreen, ModeChooserScreen } from '../../cards/ViewerScreens'
import type { PublicMode, PublicProfile } from '../../types/api'
import { PhotoWall } from '../../components/ui/PhotoWall'
import styles from './PublicProfilePage.module.scss'

type LoadState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'error'; message: string }
  | { status: 'ready'; profile: PublicProfile }

/** Who the opening scene introduces. */
function ownerOf(profile: PublicProfile) {
  const mode = profile.modes.find((m) => m.id === profile.defaultModeId) ?? profile.modes[0]
  return { name: profile.fullName, line: mode?.designation, photoUrl: assetUrl(profile.photoUrl) }
}

export default function PublicProfilePage() {
  const { slug = '' } = useParams()
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setState({ status: 'loading' })
    showScanScene()
    publicApi
      .get(slug)
      .then(async (profile) => {
        if (profile.modes.length) await openScanScene(ownerOf(profile), () => !cancelled)
        else hideScanScene()
        if (!cancelled) setState({ status: 'ready', profile })
      })
      .catch((e) => {
        if (cancelled) return
        hideScanScene()
        if (axios.isAxiosError(e) && e.response?.status === 404) setState({ status: 'notFound' })
        else setState({ status: 'error', message: getErrorMessage(e) })
      })
    return () => {
      cancelled = true
    }
  }, [slug, reloadKey])

  // Leaving the page while the scene still plays.
  useEffect(() => hideScanScene, [])

  if (state.status === 'loading')
    return (
      <div className={styles.page}>
        <PageLoader label="Opening profile…" />
      </div>
    )
  if (state.status === 'notFound')
    return <ProfileUnavailable title="Profile not found" text="This profile doesn’t exist or has been made private by its owner." />
  if (state.status === 'error')
    return (
      <div className={styles.page}>
        <div className={styles.center}>
          <ErrorState message={state.message} onRetry={() => setReloadKey((k) => k + 1)} />
        </div>
      </div>
    )
  if (state.profile.modes.length === 0)
    return <ProfileUnavailable title={state.profile.fullName} text="This profile hasn’t been published yet. Please check back soon." />

  return <ProfileViewer profile={state.profile} />
}

type Screen = 'choose' | 'profile' | 'saved' | 'resume'

/**
 * Scan flow: (1) QR opens the permanent URL → (2) choose a profile mode → (3) short introduction →
 * (4) full profile, only after "View Full Profile" → (5) contact saved.
 * Step 2 is shown only when the owner has more than one published mode and allows viewers to choose.
 * Returning viewers on the same browser skip step 2 and land on the mode(s) they picked before.
 */
/** Maps a click inside the public profile to an analytics event (contact channels, socials, contact saves). */
export function classifyProfileClick(target: EventTarget | null): { type: 'ContactClick' | 'SocialClick' | 'VCardDownload'; detail?: string } | null {
  const el = (target as HTMLElement | null)?.closest?.('a')
  if (!el) return null
  const href = el.getAttribute('href') ?? ''
  const social = el.getAttribute('data-social')
  if (/\/vcard(\?|$)/.test(href)) return { type: 'VCardDownload' }
  if (href.startsWith('tel:')) return { type: 'ContactClick', detail: 'phone' }
  if (href.startsWith('mailto:')) return { type: 'ContactClick', detail: 'email' }
  if (/wa\.me|whatsapp\.com/i.test(href)) return { type: 'ContactClick', detail: 'whatsapp' }
  if (/google\.[a-z.]+\/maps|maps\.google/i.test(href)) return { type: 'ContactClick', detail: 'directions' }
  if (social) return { type: 'SocialClick', detail: social.toLowerCase() }
  if (el.getAttribute('data-action') === 'website') return { type: 'ContactClick', detail: 'website' }
  return null
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  const created = !tag
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  const previous = tag.content
  tag.content = content
  return () => (created ? tag!.remove() : (tag!.content = previous))
}

export function ProfileViewer({ profile, preview = false }: { profile: PublicProfile; preview?: boolean }) {
  const toast = useToast()
  const tracked = useRef(false)
  const available = useMemo(() => profile.modes.map((m) => m.id), [profile.modes])
  const canChoose = profile.allowViewerModeSelection && profile.modes.length > 1

  const [initial] = useState(() =>
    resolveViewerModes(available, profile.defaultModeId, canChoose ? viewerPreference.load(profile.slug) : null),
  )
  const [selection, setSelection] = useState<string[]>(initial.modeIds)
  const [activeId, setActiveId] = useState(initial.modeIds[0]!)
  const [screen, setScreen] = useState<Screen>(canChoose && initial.source !== 'saved' ? 'choose' : 'profile')
  const { full, open, close } = useProfileTurn()
  const [openedMode, setOpenedMode] = useState<string | null>(null)
  const [installHelp, setInstallHelp] = useState(false)
  const modeRow = useSlidingPill<HTMLDivElement>()
  const { support, promptInstall } = useInstallPrompt()

  const visibleModes = profile.modes.filter((m) => selection.includes(m.id))
  const mode: PublicMode = profile.modes.find((m) => m.id === activeId) ?? visibleModes[0] ?? profile.modes[0]!
  const vcardHref = publicApi.vcardUrl(profile.slug, mode.id)
  const dark = getCardTheme(mode.templateKey).dark

  usePublicProfilePwa(publicApi.manifestUrl(profile.slug), profile.fullName.split(' ')[0] ?? profile.fullName)

  useEffect(() => {
    const previous = document.title
    const title = `${profile.fullName} – ${mode.designation ?? mode.modeName}`
    document.title = `${title} | ${config.appName}`
    const description = (mode.summary ?? `${title}. Contact details and profile.`).slice(0, 160)
    const restore = [
      setMeta('name', 'description', description),
      setMeta('property', 'og:title', title),
      setMeta('property', 'og:description', description),
      setMeta('property', 'og:url', profile.permanentUrl),
      setMeta('property', 'og:type', 'profile'),
    ]
    return () => {
      document.title = previous
      restore.forEach((r) => r())
    }
  }, [profile.fullName, profile.permanentUrl, mode.designation, mode.modeName, mode.summary])

  // One view per page load (the server also collapses repeat visits). "Direct" = opened without a referrer,
  // which is how QR scans arrive.
  useEffect(() => {
    if (preview || tracked.current) return
    tracked.current = true
    const direct = !document.referrer
    publicApi.track(profile.slug, 'ProfileView', { modeId: mode.id, direct })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.slug, preview])

  function onTrackClick(e: MouseEvent) {
    if (preview) return
    const hit = classifyProfileClick(e.target)
    if (hit) publicApi.track(profile.slug, hit.type, { modeId: mode.id, detail: hit.detail })
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [screen, activeId, full])

  // The design is fetched while the introduction is read, so that it opens at once.
  useEffect(() => preloadTemplate(mode.templateKey), [mode.templateKey])

  /** An explicit viewer choice is remembered in this browser (Local Storage). */
  function choose(modeIds: string[]) {
    const ordered = available.filter((id) => modeIds.includes(id))
    if (!ordered.length) return
    viewerPreference.save(profile.slug, ordered)
    setSelection(ordered)
    setActiveId(ordered.includes(activeId) ? activeId : ordered[0]!)
    setScreen('profile')
  }

  async function onShare() {
    if (!preview) publicApi.track(profile.slug, 'Share', { modeId: mode.id })
    const result = await shareLink(profile.permanentUrl, `${profile.fullName} – ${mode.designation ?? mode.modeName}`)
    if (result === 'copied') toast.success('Profile link copied to clipboard.')
  }

  async function onInstall() {
    if (support === 'prompt') {
      const outcome = await promptInstall()
      if (outcome === 'accepted') toast.success('Added to your home screen.')
      return
    }
    setInstallHelp(true)
  }

  const installModal = <InstallHelpModal open={installHelp} onClose={() => setInstallHelp(false)} link={profile.permanentUrl} />

  if (screen === 'choose') {
    return (
      <ModeChooserScreen
        profile={profile}
        initial={selection}
        allowMultiple={profile.allowViewerModeSelection}
        onConfirm={choose}
        onCancel={initial.source === 'saved' || selection !== initial.modeIds ? () => setScreen('profile') : undefined}
      />
    )
  }

  if (screen === 'saved') {
    return (
      <>
        <ContactSavedScreen
          profile={profile}
          mode={mode}
          vcardHref={vcardHref}
          canInstall={support !== 'installed'}
          onInstall={onInstall}
          onShare={onShare}
          onBack={() => setScreen('profile')}
        />
        {installModal}
      </>
    )
  }

  if (screen === 'resume') {
    return (
      <div key="resume" className={styles.viewer} onClickCapture={onTrackClick}>
        <header className={styles.bar}>
          <button type="button" className={styles.backBtn} onClick={() => setScreen('profile')}>
            <ArrowLeft /> Back to card
          </button>
        </header>
        <TemplateRenderer
          key={mode.id}
          templateKey={mode.templateKey}
          fullName={profile.fullName}
          photoUrl={profile.photoUrl}
          permanentUrl={profile.permanentUrl}
          mode={mode}
          actions={
            <>
              <Button href={vcardHref} download icon={<Download />} onClick={() => setScreen('saved')}>
                Save Contact
              </Button>
              <Button variant={dark ? 'secondary' : 'light'} icon={<Share2 />} onClick={onShare}>
                Share
              </Button>
              {support !== 'installed' && (
                <Button variant={dark ? 'secondary' : 'light'} icon={<Smartphone />} onClick={onInstall}>
                  Add to Home Screen
                </Button>
              )}
            </>
          }
        />
        {installModal}
      </div>
    )
  }

  if (!full) {
    return (
      <div key="intro" className={styles.introPage}>
        <ProfileIntro
          profile={profile}
          mode={mode}
          modes={visibleModes}
          onPickMode={setActiveId}
          onChangeMode={canChoose ? () => setScreen('choose') : undefined}
          onAddToHome={support !== 'installed' ? onInstall : undefined}
          onOpen={(button) => {
            setOpenedMode(mode.id)
            open(button)
          }}
        />
        <p className={styles.powered}>
          Powered by <Link to="/">{config.appName}</Link>
        </p>
        {installModal}
      </div>
    )
  }

  const fullBar = (
    <header className={[styles.fullBar, (isFullPageTemplate(mode.templateKey) ? getTemplate(mode.templateKey).dark : dark) && styles.fullBarDark].filter(Boolean).join(' ')}>
      <button type="button" className={styles.introBtn} onClick={close} aria-label="Back to introduction">
        <ArrowLeft aria-hidden /> <span>Intro</span>
      </button>
      {(visibleModes.length > 1 || (canChoose && isFullPageTemplate(mode.templateKey))) && (
        <div ref={modeRow} className={styles.fullTabs} role="tablist" aria-label="Profile modes">
          {visibleModes.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={m.id === mode.id}
              className={[styles.tab, m.id === mode.id && styles.tabActive].filter(Boolean).join(' ')}
              onClick={() => setActiveId(m.id)}
            >
              {m.modeName}
            </button>
          ))}
          {canChoose && (
            <button type="button" className={styles.tab} onClick={() => setScreen('choose')}>
              Change
            </button>
          )}
        </div>
      )}
    </header>
  )

  const viewerActions = (
    <>
      <Button href={vcardHref} download icon={<Download />} onClick={() => setScreen('saved')}>
        Save Contact
      </Button>
      <Button variant="secondary" icon={<Share2 />} onClick={onShare}>
        Share
      </Button>
      {support !== 'installed' && (
        <Button variant="secondary" icon={<Smartphone />} onClick={onInstall}>
          Add to Home Screen
        </Button>
      )}
    </>
  )

  // Full-page templates ARE the landing page: the design renders straight away with the viewer actions inside.
  if (isFullPageTemplate(mode.templateKey)) {
    return (
      <div key="page" className={styles.fullPage} data-opened={openedMode === mode.id || undefined} onClickCapture={onTrackClick}>
        {fullBar}
        <TemplateRenderer
          key={mode.id}
          templateKey={mode.templateKey}
          fullName={profile.fullName}
          photoUrl={profile.photoUrl}
          permanentUrl={profile.permanentUrl}
          mode={mode}
          actions={viewerActions}
        />
        <RemainingSections key={`more-${mode.id}`} fullName={profile.fullName} photoUrl={profile.photoUrl} permanentUrl={profile.permanentUrl} mode={mode} />
        <footer className={styles.footerLight}>
          <span>
            Powered by <Link to="/">{config.appName}</Link>
          </span>
          <Link to="/register">Create your own profile →</Link>
        </footer>
        {installModal}
      </div>
    )
  }

  return (
    <div key="card" className={[styles.stage, dark && styles.stageDark].filter(Boolean).join(' ')} data-opened={openedMode === mode.id || undefined} onClickCapture={onTrackClick}>
      {fullBar}
      <ProfileCard
        key={mode.id}
        fullName={profile.fullName}
        photoUrl={profile.photoUrl}
        permanentUrl={profile.permanentUrl}
        mode={mode}
        onChangeMode={canChoose ? () => setScreen('choose') : undefined}
        onShare={onShare}
        vcardHref={vcardHref}
        onSaveContact={() => setScreen('saved')}
        onInstall={onInstall}
        showInstall={support !== 'installed'}
        onViewResume={() => setScreen('resume')}
      />

      <footer className={styles.footer}>
        <span>
          Powered by <Link to="/">{config.appName}</Link>
        </span>
        <Link to="/register">Create your own profile →</Link>
      </footer>
      {installModal}
    </div>
  )
}

function ProfileUnavailable({ title, text }: { title: string; text: string }) {
  return (
    <div className={`${styles.page} app-bg`}>
      <div className={styles.center}>
        <PhotoWall variant="message" />
        <div className={styles.unavailable}>
          <UserX />
          <h1>{title}</h1>
          <p>{text}</p>
          <Button to="/" variant="secondary">
            Go to {config.appName}
          </Button>
        </div>
      </div>
    </div>
  )
}
