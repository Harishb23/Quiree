import { useState } from 'react'
import { router } from 'expo-router'
import { getErrorMessage } from '@/api/client'
import { modesApi, qrApi } from '@/api/endpoints'
import { Button } from '@/components/ui/Button'
import { Card, ListRow } from '@/components/ui/Card'
import { ToggleRow } from '@/components/ui/Controls'
import { Alert } from '@/components/ui/Feedback'
import { ExternalLink, ListChecks, Palette } from '@/components/ui/icons'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { useShareProfile } from '@/features/profile/useShareProfile'
import { HomeWidgetRow } from '@/features/qr/HomeWidgetRow'
import { useAsync } from '@/hooks/useAsync'
import type { ModeDetail } from '@/types/api'
import { ReadyCode } from './ReadyCode'

/** Last step of the card maker: the card is online, here is the code that opens it. */
export function ReadyStep({ card, first }: { card: ModeDetail; first: boolean }) {
  const ui = useUi()
  const { user } = useAuth()
  const share = useShareProfile()
  const { data: qr } = useAsync(() => qrApi.info(), [], 'qr')
  const [front, setFront] = useState(card.isDefault)
  const [busy, setBusy] = useState(false)
  if (!user) return null

  async function putFirst() {
    setBusy(true)
    setFront(true)
    try {
      await modesApi.setDefault(card.id)
      ui.toast.success('Your QR code now opens this card first.')
    } catch (e) {
      setFront(false)
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <ReadyCode
        title="Your card is ready!"
        text={first ? 'Let someone scan this code with their phone’s camera. Your card opens right away, no app needed.' : 'It’s behind the same QR code as your other cards, so nothing has to be printed again.'}
        url={user.publicUrl}
        share="Share my card"
        onShow={() => router.push(`/q/${user.publicSlug}` as never)}
        onShare={() => void share()}
      />

      {qr && !qr.isPublic && (
        <Alert tone="info" action={<Button size="sm" variant="secondary" onPress={() => router.push('/personal/settings')}>Open settings</Button>}>
          Your profile is private at the moment, so others can’t open it yet. You can make it public in the settings.
        </Alert>
      )}
      {!first && !card.isDefault && (
        <Card>
          <ToggleRow title="Show this card first" text="Your QR code opens with it. People can still switch to your other cards." checked={front} disabled={front || busy} onChange={() => void putFirst()} />
        </Card>
      )}

      <Card list>
        <ListRow icon={ExternalLink} title="Open my card" subtitle="Exactly what others see" onPress={() => router.push(`/p/${user.publicSlug}?from=app` as never)} />
        <HomeWidgetRow url={user.publicUrl} page={`q/${user.publicSlug}`} />
        <ListRow icon={ListChecks} title="Add skills, work and more" subtitle="Turn it into a full profile" onPress={() => router.replace(`/personal/mode/${card.id}` as never)} />
        <ListRow icon={Palette} title="Change colours and fonts" onPress={() => router.replace(`/personal/appearance/${card.id}` as never)} last />
      </Card>
    </>
  )
}
