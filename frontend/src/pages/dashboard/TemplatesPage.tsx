import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LayoutTemplate, Plus, Search, SearchX } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { SelectField } from '../../components/ui/Field'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { Modal } from '../../components/ui/Surface'
import { TemplateCard } from '../../components/templates/TemplateCard'
import { MARKETPLACE_FILTERS, TemplateCategoryFilter, type MarketplaceFilter } from '../../components/templates/TemplateCategoryFilter'
import { TemplateLivePreview } from '../../components/templates/TemplateLivePreview'
import { TemplatePreviewSwitcher, type PreviewDevice } from '../../components/templates/TemplatePreviewSwitcher'
import { UpgradeModal } from '../../components/templates/UpgradeModal'
import { useTemplateWorkspace, useTemplates } from '../../hooks/useTemplateWorkspace'
import { suitsAccount, templateTier } from '../../lib/entitlements'
import type { TemplateInfo } from '../../types/api'
import styles from './Marketplace.module.scss'

export function filterTemplates(list: TemplateInfo[], filter: MarketplaceFilter, query: string): TemplateInfo[] {
  const q = query.trim().toLowerCase()
  return list.filter((t) => {
    const tier = templateTier(t)
    if (filter === 'free' && tier !== 'Free') return false
    if (filter === 'premium' && tier === 'Free') return false
    if (!['all', 'free', 'premium'].includes(filter) && t.category !== filter) return false
    if (!q) return true
    return [t.name, t.description, t.category ?? '', ...(t.features ?? [])].some((s) => s.toLowerCase().includes(q))
  })
}

/** Template Marketplace — "Create Your Digital Identity". */
export default function TemplatesPage() {
  const navigate = useNavigate()
  const { templates: all, error, reload } = useTemplates()
  const ws = useTemplateWorkspace()
  const templates = useMemo(() => all?.filter((t) => suitsAccount(t, ws.isBusiness)) ?? null, [all, ws.isBusiness])
  const [filter, setFilter] = useState<MarketplaceFilter>('all')
  const [query, setQuery] = useState('')
  const [live, setLive] = useState<TemplateInfo | null>(null)
  const [device, setDevice] = useState<PreviewDevice>('mobile')
  const [upgrade, setUpgrade] = useState<TemplateInfo | null>(null)

  const visible = useMemo(() => filterTemplates(templates ?? [], filter, query), [templates, filter, query])
  const counts = useMemo(() => {
    const list = templates ?? []
    return Object.fromEntries(MARKETPLACE_FILTERS.map((f) => [f.value, filterTemplates(list, f.value, '').length]))
  }, [templates])

  async function use(t: TemplateInfo) {
    const result = await ws.use(t)
    if (result === 'locked') setUpgrade(t)
    if (result === 'no-target') navigate(ws.isBusiness ? '/dashboard/business/new' : '/dashboard/modes/new')
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>
            <LayoutTemplate aria-hidden /> Template marketplace
          </span>
          <h1>Create Your Digital Identity</h1>
          <p>Choose a design that represents your personality, profession, and business.</p>
        </div>
        {ws.targets && ws.targets.length > 0 && (
          <div className={styles.target}>
            <SelectField
              label={ws.isBusiness ? 'Apply designs to' : 'Apply templates to'}
              value={ws.targetId}
              onChange={(e) => ws.setTargetId(e.target.value)}
              options={ws.targets.map((t) => ({ value: t.id, label: t.label }))}
            />
            <small>Switching designs never changes your QR code.</small>
          </div>
        )}
        {ws.targets && ws.targets.length === 0 && (
          <Button to={ws.isBusiness ? '/dashboard/business/new' : '/dashboard/modes/new'} icon={<Plus />}>
            {ws.isBusiness ? 'Create a business' : 'Create a profile'}
          </Button>
        )}
      </header>

      <div className={styles.toolbar}>
        <label className={styles.search}>
          <Search aria-hidden />
          <input type="search" placeholder={ws.isBusiness ? 'Search templates, e.g. “restaurant”' : 'Search templates, e.g. “portfolio”'} value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search templates" />
        </label>
        <TemplateCategoryFilter value={filter} onChange={setFilter} counts={counts} />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !templates ? (
        <div className={styles.grid} aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className={styles.skeletonCard}>
              <Skeleton height={300} radius={0} />
              <div style={{ padding: 16, display: 'grid', gap: 8 }}>
                <Skeleton width="60%" height={18} />
                <Skeleton height={14} />
              </div>
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<SearchX />}
          title="No templates match"
          description="Try another category or a different search."
          action={
            <Button variant="secondary" onClick={() => (setFilter('all'), setQuery(''))}>
              Show all templates
            </Button>
          }
        />
      ) : (
        <div className={styles.grid}>
          {visible.map((t) => (
            <TemplateCard
              key={t.id}
              template={t}
              source={ws.sourceFor(t)}
              business={t.audience === 'Business' ? ws.businessFor(t.key) : null}
              selected={t.key === (ws.isBusiness ? ws.selectedBusinessKey : ws.selectedKey)}
              busy={ws.busyKey === t.key}
              onDetails={() => navigate(`/dashboard/templates/${t.key}`)}
              onLivePreview={() => setLive(t)}
              onUse={() => void use(t)}
            />
          ))}
        </div>
      )}

      <Modal open={!!live} title={live ? `${live.name} — live preview` : ''} size="xl" onClose={() => setLive(null)}>
        {live && (
          <TemplatePreviewSwitcher device={device} onDeviceChange={setDevice} title={live.name}>
            <TemplateLivePreview templateKey={live.key} source={ws.sourceFor(live)} business={live.audience === 'Business' ? ws.businessFor(live.key) : null} />
          </TemplatePreviewSwitcher>
        )}
      </Modal>

      <UpgradeModal open={!!upgrade} onClose={() => setUpgrade(null)} tier={upgrade ? templateTier(upgrade) : 'Pro'} templateName={upgrade?.name} />
    </div>
  )
}
