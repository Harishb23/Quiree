import { useMemo } from 'react'
import { router } from 'expo-router'
import { WelcomeHero } from '@/components/WelcomeHero'
import { useAuth } from '@/context/AuthContext'
import { DesignThumb } from '@/features/templates/DesignThumb'
import { sampleSource } from '@/features/templates/samples'

const DESIGNS = [
  { key: 'minimal-personal', audience: 'Personal' },
  { key: 'modern-glass', audience: 'Personal' },
] as const

/** Greets someone without any card and brings them to the card maker. */
export function FirstCard() {
  const { user } = useAuth()
  // The person's own name on them: they can see at once what it is going to be.
  const name = user?.fullName ?? ''
  const photoUrl = user?.photoUrl ?? null
  const sources = useMemo(() => DESIGNS.map((d) => ({ ...sampleSource({ key: d.key }), fullName: name, photoUrl })), [name, photoUrl])
  return (
    <WelcomeHero
      picture={(i, width, height) => <DesignThumb template={DESIGNS[i]} source={sources[i]!} business={null} width={width} height={height} />}
      title="Make your first card"
      text="Pick a design, type your details and watch your card change as you go. Then share it with your QR code."
      button="Start now"
      onPress={() => router.push('/personal/mode/new')}
    />
  )
}
