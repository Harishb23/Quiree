import { useCallback, useEffect, useMemo, useState } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { businessApi } from '@/api/businessApi'
import { errorStatus, getErrorMessage } from '@/api/client'
import { modesApi, templatesApi } from '@/api/endpoints'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { useAsync } from '@/hooks/useAsync'
import type { ModeSummary, PublicMode, PublicProfile, TemplateInfo } from '@/types/api'
import type { BusinessSummary, PublicBusiness } from '@/types/business'
import { sampleBusiness, sampleSource } from './samples'

export interface PreviewSource {
  fullName: string
  photoUrl: string | null
  permanentUrl: string
  mode: PublicMode
}

/** What a design is filled with, from the profile the server sends. */
export function sourceOf(p: PublicProfile | null | undefined): PreviewSource | null {
  const mode = p?.modes[0]
  return p && mode ? { fullName: p.fullName, photoUrl: p.photoUrl, permanentUrl: p.permanentUrl, mode } : null
}

export type UseResult = 'applied' | 'locked' | 'wrong-audience' | 'no-target' | 'error'

export const useTemplates = () => useAsync(() => templatesApi.list(), [], 'templates')

/**
 * Shared by the gallery and the details page: the viewer's modes or businesses, which one designs are applied to,
 * real data for previews (sample content until there is any) and the "use template" action. What a plan allows is
 * decided by the server; checks here only choose what to show. The chosen mode or business is the page's `target`
 * parameter, so that "Change template" of a mode opens the gallery for exactly that mode.
 */
export function useTemplateWorkspace() {
  const { user } = useAuth()
  const ui = useUi()
  const isBusiness = user?.accountType === 'Business'
  const { target: chosen } = useLocalSearchParams<{ target?: string }>()
  const [preview, setPreview] = useState<{ id: string; profile?: PublicProfile; business?: PublicBusiness } | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  const { data, error, reload, setData } = useAsync<{ modes?: ModeSummary[]; businesses?: BusinessSummary[] }>(
    async () => (isBusiness ? { businesses: await businessApi.mine() } : { modes: await modesApi.list() }),
    [isBusiness],
    'template-targets',
  )
  const { modes, businesses } = data ?? {}
  const targets = useMemo(
    () =>
      businesses?.map((b) => ({ value: b.id, label: b.name, hint: undefined as string | undefined })) ??
      modes?.map((m) => ({ value: m.id, label: m.modeName, hint: m.templateName ? `Now: ${m.templateName}` : undefined })) ??
      null,
    [businesses, modes],
  )
  const known = targets?.find((t) => t.value === chosen)?.value
  const targetId = known ?? (modes?.find((m) => m.isDefault) ?? modes?.[0])?.id ?? businesses?.[0]?.id ?? ''

  // Previews use the selected mode or business as visitors would see it.
  useEffect(() => {
    if (!targetId) return
    let cancelled = false
    const load = isBusiness ? businessApi.preview(targetId).then((business) => ({ id: targetId, business })) : modesApi.preview(targetId).then((profile) => ({ id: targetId, profile }))
    load.then(
      // The same content keeps the same object, so the design pictures aren't all drawn again.
      (p) => !cancelled && setPreview((old) => (JSON.stringify(old) === JSON.stringify(p) ? old : p)),
      () => !cancelled && setPreview(null),
    )
    return () => {
      cancelled = true
    }
  }, [targetId, isBusiness, version])

  /** Loads the modes or businesses again, and the content the previews show. */
  const refresh = useCallback(() => {
    setVersion((v) => v + 1)
    return reload()
  }, [reload])

  const real = useMemo(() => sourceOf(preview?.profile), [preview])

  const sourceFor = useCallback((t: Pick<TemplateInfo, 'key' | 'category'>) => real ?? sampleSource(t), [real])
  const businessFor = useCallback((key: string) => preview?.business ?? sampleBusiness(key), [preview])

  async function use(t: TemplateInfo): Promise<UseResult> {
    const forBusiness = t.audience === 'Business'
    if (forBusiness !== isBusiness) {
      ui.toast.info(forBusiness ? 'This design is for business accounts.' : 'This design is for personal profiles.')
      return 'wrong-audience'
    }
    if (t.isLocked) return 'locked'
    if (!targetId) return 'no-target'
    setBusyKey(t.key)
    try {
      if (isBusiness) {
        await templatesApi.assignToBusiness(targetId, t.id)
        setPreview((p) => (p?.business ? { ...p, business: { ...p.business, templateKey: t.key } } : p))
        ui.toast.success(`${t.name} applied to your business page.`)
      } else {
        const updated = await modesApi.assignTemplate(targetId, t.id)
        setData((d) => ({ modes: d?.modes?.map((m) => (m.id === updated.id ? updated : m)) }))
        ui.toast.success(`${t.name} applied. Your QR code stays the same.`)
      }
      return 'applied'
    } catch (e) {
      if (errorStatus(e) === 402) return 'locked'
      ui.toast.error(getErrorMessage(e))
      return 'error'
    } finally {
      setBusyKey(null)
    }
  }

  return {
    isBusiness,
    targets,
    targetId,
    setTargetId: (target: string) => router.setParams({ target }),
    error,
    reload: refresh,
    sourceFor,
    businessFor,
    /** Key of the design in use on the chosen mode or business. */
    selectedKey: isBusiness ? (preview?.business?.templateKey ?? null) : (modes?.find((m) => m.id === targetId)?.templateKey ?? null),
    busyKey,
    use,
  }
}

export type TemplateWorkspace = ReturnType<typeof useTemplateWorkspace>
