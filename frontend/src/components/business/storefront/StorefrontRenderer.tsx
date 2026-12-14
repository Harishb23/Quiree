import { Suspense } from 'react'
import type { PublicBusiness } from '../../../types/business'
import { businessTemplates } from '../../../templates/business'
import { Skeleton } from '../../ui/Feedback'
import { BusinessStorefront } from './BusinessStorefront'

/**
 * Renders a business page with its premium template when one is applied (the server only returns a template key
 * while the owner's plan covers it); otherwise the built-in themed storefront.
 */
export function StorefrontRenderer({ business, preview = false }: { business: PublicBusiness; preview?: boolean }) {
  const Template = business.templateKey ? businessTemplates[business.templateKey] : undefined
  if (!Template) return <BusinessStorefront business={business} preview={preview} />
  return (
    <Suspense fallback={<Skeleton height={420} radius={0} />}>
      <Template business={business} preview={preview} />
    </Suspense>
  )
}
