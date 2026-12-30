import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { BusinessTemplateProps } from './shared'

/** Premium storefront templates for business profiles. Keys match ProfileTemplates.Key (Audience = Business). */
export const businessTemplates: Record<string, LazyExoticComponent<ComponentType<BusinessTemplateProps>>> = {
  'business-signature': lazy(() => import('./BusinessSignature')),
  'restaurant-pro': lazy(() => import('./RestaurantPro')),
  'corporate-enterprise': lazy(() => import('./CorporateEnterprise')),
  'living-skyline': lazy(() => import('./LivingSkyline')),
  'morning-bakery': lazy(() => import('./MorningBakery')),
  'lookbook': lazy(() => import('./Lookbook')),
  'jewel-vault': lazy(() => import('./JewelVault')),
  'mirror-salon': lazy(() => import('./MirrorSalon')),
  'fresh-market': lazy(() => import('./FreshMarket')),
  'care-clinic': lazy(() => import('./CareClinic')),
  'power-gym': lazy(() => import('./PowerGym')),
  'dream-home': lazy(() => import('./DreamHome')),
  'silver-cloche': lazy(() => import('./SilverCloche')),
  'in-bloom': lazy(() => import('./InBloom')),
  'slow-brew': lazy(() => import('./SlowBrew')),
  'grand-hotel': lazy(() => import('./GrandHotel')),
  'brass-plate': lazy(() => import('./BrassPlate')),
  'open-road': lazy(() => import('./OpenRoad')),
  'the-unboxing': lazy(() => import('./TheUnboxing')),
  'golden-invitation': lazy(() => import('./GoldenInvitation')),
  'chalkboard': lazy(() => import('./Chalkboard')),
  'still-water': lazy(() => import('./StillWater')),
}

export const isBusinessTemplate = (key: string | null | undefined): key is string => !!key && key in businessTemplates

export type { BusinessTemplateProps } from './shared'
