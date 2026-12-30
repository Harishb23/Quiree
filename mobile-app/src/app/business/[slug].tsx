import { useEffect, useRef } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { errorStatus } from '@/api/client'
import { publicBusinessApi } from '@/api/businessApi'
import { Button } from '@/components/ui/Button'
import { CloudOff, RefreshCw, Store } from '@/components/ui/icons'
import { goBack } from '@/components/ui/Screen'
import { useAuth } from '@/context/AuthContext'
import { PublicLoading, PublicMessage } from '@/features/public/Unavailable'
import { useAsync } from '@/hooks/useAsync'
import { useRemember } from '@/lib/recents'
import { StorefrontPage } from '@/storefront/Storefront'
import type { PublicBusiness } from '@/types/business'

/** Public storefront of a business — no login needed. `open` and `id` come from campaign QR codes. */
export default function PublicBusinessScreen() {
  const { slug = '', open, id, from } = useLocalSearchParams<{ slug: string; open?: string; id?: string; from?: string }>()
  const { status } = useAuth()
  const { data, error, reload } = useAsync<{ business: PublicBusiness | null }>(async () => {
    try {
      return { business: await publicBusinessApi.get(slug) }
    } catch (e) {
      if (errorStatus(e) === 404) return { business: null }
      throw e
    }
  }, [slug])
  const business = data?.business
  useRemember(business && from !== 'app' ? { kind: 'shop', slug: business.slug, name: business.name, note: [business.categoryName, business.city].filter(Boolean).join(', '), photoUrl: business.logoUrl } : null)

  // One view each time the page is opened (the server also ignores quick repeats).
  const counted = useRef<string | null>(null)
  useEffect(() => {
    if (!business || counted.current === business.slug) return
    counted.current = business.slug
    publicBusinessApi.track(business.slug, 'ProfileView')
  }, [business])

  if (error)
    return (
      <PublicMessage
        icon={CloudOff}
        title="Couldn’t open this page"
        text={error}
        action={
          <Button icon={RefreshCw} onPress={() => void reload()}>
            Try again
          </Button>
        }
      />
    )
  if (!data) return <PublicLoading label="Opening the page…" />
  if (!business) return <PublicMessage icon={Store} title="This business isn’t available" text="The link may be wrong, or the business hasn’t put its page online yet." />

  return (
    <StorefrontPage
      key={business.slug}
      business={business}
      target={open ? { open, id } : null}
      onExit={() => goBack('/')}
      onPoweredBy={status === 'authenticated' ? undefined : () => router.push('/')}
    />
  )
}
