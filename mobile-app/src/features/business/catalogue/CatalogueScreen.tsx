import { router, useLocalSearchParams } from 'expo-router'
import { ChipTabs } from '@/components/ui/Controls'
import { Images, Package, Tag, Wrench } from '@/components/ui/icons'
import { GalleryView } from './GalleryView'
import { OffersView } from './OffersView'
import { ProductsView } from './ProductsView'
import { ServicesView } from './ServicesView'

const VIEWS = [
  { value: 'products', label: 'Products', icon: Package },
  { value: 'services', label: 'Services', icon: Wrench },
  { value: 'offers', label: 'Offers', icon: Tag },
  { value: 'gallery', label: 'Gallery', icon: Images },
] as const
type View = (typeof VIEWS)[number]['value']

/** Everything the shop shows: products, services, offers and photos. */
export function CatalogueScreen() {
  const { view } = useLocalSearchParams<{ view?: string }>()
  const current: View = VIEWS.find((v) => v.value === view)?.value ?? 'products'
  const tabs = <ChipTabs options={[...VIEWS]} value={current} onChange={(next) => router.setParams({ view: next })} />
  if (current === 'services') return <ServicesView tabs={tabs} />
  if (current === 'offers') return <OffersView tabs={tabs} />
  if (current === 'gallery') return <GalleryView tabs={tabs} />
  return <ProductsView tabs={tabs} />
}
