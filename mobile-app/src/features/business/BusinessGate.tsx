import { useEffect, useMemo, type ReactNode } from 'react'
import { router } from 'expo-router'
import { businessApi } from '@/api/businessApi'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, Loader } from '@/components/ui/Feedback'
import { Lock } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { BusinessContext, useBusiness, type BusinessValue } from '@/context/BusinessContext'
import { useAsync } from '@/hooks/useAsync'
import { hasRole, ROLE_LABELS } from '@/lib/business'
import { lastShop } from '@/lib/lastShop'
import type { BusinessRole } from '@/types/business'

/** Loads one business for all of its screens. */
export function BusinessGate({ id, children }: { id: string; children: ReactNode }) {
  const { data, error, reload, setData } = useAsync(() => businessApi.get(id), [id], `business-${id}`)
  const found = !!data
  useEffect(() => {
    if (found) lastShop.set(id)
  }, [found, id])
  const value = useMemo<BusinessValue | null>(
    () => (data ? { business: data, can: (m) => hasRole(data.myRole, m), setBusiness: setData, reload, base: `/manage/${data.id}` } : null),
    [data, setData, reload],
  )
  if (!value)
    return (
      <Screen title="Business" back="/manage">
        {error ? (
          <>
            <ErrorState message={error} onRetry={() => void reload()} />
            <Button variant="ghost" onPress={() => router.dismissTo('/manage')}>
              Back to my businesses
            </Button>
          </>
        ) : (
          <Loader label="Loading business…" />
        )}
      </Screen>
    )
  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>
}

/** Shows a screen only to people whose role in the business allows it; anyone else is told why. */
export function RequireRole({ minimum, title, inTabs, children }: { minimum: BusinessRole; title: string; inTabs?: boolean; children: ReactNode }) {
  const { business, can, base } = useBusiness()
  if (can(minimum)) return <>{children}</>
  return (
    <Screen title={title} back={inTabs ? undefined : base} inTabs={inTabs}>
      <EmptyState
        icon={Lock}
        title="You don’t have access to this section"
        text={`Your role on ${business.name} is ${ROLE_LABELS[business.myRole].label}. This section needs ${ROLE_LABELS[minimum].label} access or higher — ask the business owner if you need it.`}
        action={
          <Button size="sm" variant="secondary" onPress={() => router.dismissTo(base as never)}>
            Back to business dashboard
          </Button>
        }
      />
    </Screen>
  )
}
