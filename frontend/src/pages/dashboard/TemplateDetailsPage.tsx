import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Crown, Lock, Palette, QrCode, Wand2 } from 'lucide-react'
import { modesApi, templatesApi } from '../../api/endpoints'
import { useAsync } from '../../hooks/useAsync'
import { useSlidingPill } from '../../hooks/useSlidingPill'
import { useSubscription } from '../../hooks/useSubscription'
import { useTemplateWorkspace } from '../../hooks/useTemplateWorkspace'
import { templateTier } from '../../lib/entitlements'
import type { ModeAppearance } from '../../types/api'
import { Button } from '../../components/ui/Button'
import { SelectField } from '../../components/ui/Field'
import { ErrorState } from '../../components/ui/Feedback'
import { PageSkeleton } from '../../components/ui/PageSkeleton'
import { AppearanceEditor } from '../../components/templates/AppearanceEditor'
import { PremiumBadge } from '../../components/templates/PremiumBadge'
import { CATEGORY_LABELS } from '../../components/templates/TemplateCard'
import { TemplateLivePreview } from '../../components/templates/TemplateLivePreview'
import { TemplatePreviewSwitcher, type PreviewDevice } from '../../components/templates/TemplatePreviewSwitcher'
import { UpgradeModal } from '../../components/templates/UpgradeModal'
import styles from './TemplateDetails.module.scss'

/** Dedicated template page: device-accurate preview, what's included, plan requirement, use & customise. */
export default function TemplateDetailsPage() {
  const { key = '' } = useParams()
  const navigate = useNavigate()
  const template = useAsync(() => templatesApi.get(key), [key])
  const ws = useTemplateWorkspace()
  const { entitlements } = useSubscription()
  const [device, setDevice] = useState<PreviewDevice>('mobile')
  const [upgrade, setUpgrade] = useState(false)
  const [tab, setTab] = useState<'about' | 'customize'>('about')
  const tabsRow = useSlidingPill<HTMLDivElement>()
  const [appearance, setAppearance] = useState<ModeAppearance>({})

  // Load the selected mode's saved appearance into the editor.
  useEffect(() => {
    if (ws.isBusiness || !ws.targetId) return
    let cancelled = false
    modesApi.get(ws.targetId).then((m) => !cancelled && setAppearance(m.appearance ?? {})).catch(() => {})
    return () => {
      cancelled = true
    }
  }, [ws.targetId, ws.isBusiness])

  const t = template.data
  const source = useMemo(() => {
    if (!t) return null
    const base = ws.sourceFor(t)
    return tab === 'customize' ? { ...base, mode: { ...base.mode, appearance } } : base
  }, [t, ws, tab, appearance])

  if (template.loading && !t) return <PageSkeleton shape="split" label="Loading template…" />
  if (template.error || !t || !source) return <ErrorState message={template.error ?? 'Template not found.'} onRetry={template.reload} />

  const tier = templateTier(t)
  const isBusinessTemplate = t.audience === 'Business'
  // An old link to a design of the other kind of account.
  if (isBusinessTemplate !== ws.isBusiness) return <Navigate to="/dashboard/templates" replace />
  const inUse = t.key === (ws.isBusiness ? ws.selectedBusinessKey : ws.selectedKey)
  const canCustomize = !ws.isBusiness && !isBusinessTemplate && !!ws.targetId

  async function use() {
    if (!t) return
    const r = await ws.use(t)
    if (r === 'locked') setUpgrade(true)
    if (r === 'no-target') navigate(ws.isBusiness ? '/dashboard/business/new' : '/dashboard/modes/new')
    if (r === 'applied' && canCustomize) setTab('customize')
  }

  return (
    <div className={styles.page}>
      <Button variant="ghost" size="sm" icon={<ArrowLeft />} to="/dashboard/templates">
        All templates
      </Button>

      <div className={styles.layout}>
        <section className={styles.preview}>
          <TemplatePreviewSwitcher device={device} onDeviceChange={setDevice} title={t.name}>
            <TemplateLivePreview templateKey={t.key} source={source} business={isBusinessTemplate ? ws.businessFor(t.key) : null} />
          </TemplatePreviewSwitcher>
        </section>

        <aside className={styles.panel}>
          <div className={styles.head}>
            <div className={styles.badges}>
              <PremiumBadge tier={tier} locked={t.isLocked} />
              <span className={styles.cat}>{CATEGORY_LABELS[t.category ?? 'personal']}</span>
            </div>
            <h1>{t.name}</h1>
            <p>{t.description}</p>
          </div>

          {canCustomize && (
            <div ref={tabsRow} className={styles.tabs} role="tablist">
              <button type="button" role="tab" aria-selected={tab === 'about'} onClick={() => setTab('about')}>
                Overview
              </button>
              <button type="button" role="tab" aria-selected={tab === 'customize'} onClick={() => setTab('customize')}>
                <Palette aria-hidden /> Customize
              </button>
            </div>
          )}

          {tab === 'about' || !canCustomize ? (
            <>
              {t.features && t.features.length > 0 && (
                <div className={styles.block}>
                  <h2>What’s included</h2>
                  <ul className={styles.features}>
                    {t.features.map((f) => (
                      <li key={f}>
                        <Check aria-hidden /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className={styles.plan}>
                {tier === 'Free' ? (
                  <p>
                    <strong>Free on every plan.</strong> Includes contact saving, vCard download and your permanent QR code.
                  </p>
                ) : (
                  <p>
                    <Crown aria-hidden /> Requires the <strong>{tier}</strong> plan{tier === 'Pro' ? ' (or Business)' : ''}.{' '}
                    {t.isLocked ? 'You can preview it now and upgrade any time.' : 'Your plan includes it.'}
                  </p>
                )}
                <p className={styles.muted}>
                  <QrCode aria-hidden /> Changing templates never changes your QR code or profile link.
                </p>
              </div>
              {ws.targets && ws.targets.length > 1 && (isBusinessTemplate === ws.isBusiness) && (
                <SelectField
                  label={ws.isBusiness ? 'Business' : 'Profile mode'}
                  value={ws.targetId}
                  onChange={(e) => ws.setTargetId(e.target.value)}
                  options={ws.targets.map((x) => ({ value: x.id, label: x.label }))}
                />
              )}
              <Button
                size="lg"
                fullWidth
                variant={t.isLocked ? 'premium' : 'primary'}
                icon={t.isLocked ? <Lock /> : inUse ? <Check /> : <Wand2 />}
                disabled={inUse}
                loading={ws.busyKey === t.key}
                onClick={() => void use()}
              >
                {inUse ? 'In use' : t.isLocked ? `Unlock with ${tier}` : 'Use This Template'}
              </Button>
              {isBusinessTemplate !== ws.isBusiness && (
                <p className={styles.muted}>{isBusinessTemplate ? 'Available for business accounts.' : 'Available for personal accounts.'}</p>
              )}
            </>
          ) : (
            <AppearanceEditor
              modeId={ws.targetId}
              value={appearance}
              onChange={setAppearance}
              entitlements={entitlements}
              onUpgrade={() => setUpgrade(true)}
              onSaved={setAppearance}
            />
          )}
        </aside>
      </div>
      <UpgradeModal open={upgrade} onClose={() => setUpgrade(false)} tier={tier === 'Business' ? 'Business' : 'Pro'} templateName={t.name} />
    </div>
  )
}
