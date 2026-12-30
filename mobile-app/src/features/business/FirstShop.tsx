import { WelcomeHero } from '@/components/WelcomeHero'
import { DesignThumb } from '@/features/templates/DesignThumb'
import { sampleBusiness, sampleSource } from '@/features/templates/samples'

const DESIGNS = [
  { key: 'business-signature', audience: 'Business' },
  { key: 'restaurant-pro', audience: 'Business' },
] as const

/** Greets someone without a business page and brings them to the form for it. */
export function FirstShop({ onStart }: { onStart: () => void }) {
  return (
    <WelcomeHero
      picture={(i, width, height) => <DesignThumb template={DESIGNS[i]} source={sampleSource({ key: DESIGNS[i].key })} business={sampleBusiness(DESIGNS[i].key)} width={width} height={height} />}
      title="Make your business page"
      text="Your products, opening hours and contact buttons on one page, with a QR code for your counter. Nobody sees it until you put it online."
      button="Start now"
      onPress={onStart}
    />
  )
}
