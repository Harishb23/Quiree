import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { modesApi, templatesApi } from '../api/endpoints'
import { businessApi } from '../api/businessApi'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { sampleBusinessFor, sampleModeFor, sampleOwner } from '../content/templateSamples'
import type { ModeSummary, PublicProfile, TemplateInfo } from '../types/api'
import type { BusinessSummary, PublicBusiness } from '../types/business'
import type { PreviewSource } from '../components/templates/TemplateLivePreview'
import { useToast } from '../components/ui/Toast'

export type UseResult = 'applied' | 'locked' | 'wrong-audience' | 'no-target' | 'error'

/**
 * Shared state for the template marketplace and the details page: the viewer's modes or businesses, which one
 * templates are applied to, real preview data (falling back to demo content), and the "use template" action.
 * Plan checks here are UX only — the API decides.
 */
export function useTemplateWorkspace() {
  const { user } = useAuth()
  const toast = useToast()
  const isBusiness = user?.accountType === 'Business'

  const [modes, setModes] = useState<ModeSummary[] | null>(null)
  const [businesses, setBusinesses] = useState<BusinessSummary[] | null>(null)
  const [targetId, setTargetId] = useState('')
  const [preview, setPreview] = useState<PublicProfile | null>(null)
  const [businessPreview, setBusinessPreview] = useState<PublicBusiness | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = isBusiness
      ? businessApi.mine().then((b) => !cancelled && (setBusinesses(b), setTargetId((t) => t || b[0]?.id || '')))
      : modesApi.list().then((m) => !cancelled && (setModes(m), setTargetId((t) => t || (m.find((x) => x.isDefault) ?? m[0])?.id || '')))
    load.catch((e) => !cancelled && setError(getErrorMessage(e)))
    return () => {
      cancelled = true
    }
  }, [isBusiness])

  // Real data for previews: the selected mode / business as viewers would see it.
  useEffect(() => {
    if (!targetId) return
    let cancelled = false
    if (isBusiness) businessApi.preview(targetId).then((b) => !cancelled && setBusinessPreview(b)).catch(() => !cancelled && setBusinessPreview(null))
    else modesApi.preview(targetId).then((p) => !cancelled && setPreview(p)).catch(() => !cancelled && setPreview(null))
    return () => {
      cancelled = true
    }
  }, [targetId, isBusiness])

  const sourceFor = useCallback(
    (t: Pick<TemplateInfo, 'key' | 'category'>): PreviewSource => {
      const mode = preview?.modes[0]
      if (mode && preview) return { fullName: preview.fullName, photoUrl: preview.photoUrl, permanentUrl: preview.permanentUrl, mode }
      return { ...sampleOwner, mode: sampleModeFor(t.category, t.key) }
    },
    [preview],
  )
  const businessFor = useCallback((key: string) => businessPreview ?? sampleBusinessFor(key), [businessPreview])

  const selectedKey = useMemo(() => {
    if (isBusiness) return null
    return modes?.find((m) => m.id === targetId)?.templateKey ?? null
  }, [isBusiness, modes, targetId])

  async function use(t: TemplateInfo): Promise<UseResult> {
    const audience = t.audience ?? 'Personal'
    if ((audience === 'Business') !== isBusiness) {
      toast.info(audience === 'Business' ? 'This design is for business profiles (business accounts).' : 'This design is for personal profiles.')
      return 'wrong-audience'
    }
    if (t.isLocked) return 'locked'
    if (!targetId) return 'no-target'
    setBusyKey(t.key)
    try {
      if (isBusiness) {
        await templatesApi.assignToBusiness(targetId, t.id)
        setBusinessPreview((b) => (b ? { ...b, templateKey: t.key } : b))
        toast.success(`${t.name} applied to your business page.`)
      } else {
        const updated = await modesApi.assignTemplate(targetId, t.id)
        setModes((list) => list?.map((m) => (m.id === updated.id ? updated : m)) ?? null)
        toast.success(`${t.name} applied. Your QR code stays the same.`)
      }
      return 'applied'
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.status === 402) return 'locked'
      toast.error(getErrorMessage(e))
      return 'error'
    } finally {
      setBusyKey(null)
    }
  }

  return {
    isBusiness,
    modes,
    businesses,
    targetId,
    setTargetId,
    targets: (isBusiness ? businesses?.map((b) => ({ id: b.id, label: b.name })) : modes?.map((m) => ({ id: m.id, label: `${m.modeName}${m.templateName ? ` — ${m.templateName}` : ''}` }))) ?? null,
    error,
    sourceFor,
    businessFor,
    selectedKey,
    selectedBusinessKey: businessPreview?.templateKey ?? null,
    busyKey,
    use,
  }
}

export function useTemplates() {
  const [templates, setTemplates] = useState<TemplateInfo[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const load = useCallback(() => {
    setError(null)
    templatesApi.list().then(setTemplates).catch((e) => setError(getErrorMessage(e)))
  }, [])
  useEffect(load, [load])
  return { templates, error, reload: load }
}
