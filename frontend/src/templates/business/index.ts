import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { BusinessTemplateProps } from './shared'

/** Premium storefront templates for business profiles. Keys match ProfileTemplates.Key (Audience = Business). */
export const businessTemplates: Record<string, LazyExoticComponent<ComponentType<BusinessTemplateProps>>> = {
  'business-signature': lazy(() => import('./BusinessSignature')),
  'restaurant-pro': lazy(() => import('./RestaurantPro')),
  'corporate-enterprise': lazy(() => import('./CorporateEnterprise')),
}

export const isBusinessTemplate = (key: string | null | undefined): key is string => !!key && key in businessTemplates

export type { BusinessTemplateProps } from './shared'
