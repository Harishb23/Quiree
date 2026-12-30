import { useEffect, useRef } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { publicApi } from '@/api/endpoints'
import { Button } from '@/components/ui/Button'
import { CloudOff, RefreshCw, UserX } from '@/components/ui/icons'
import { goBack } from '@/components/ui/Screen'
import { useAuth } from '@/context/AuthContext'
import { PublicLoading, PublicMessage } from '@/features/public/Unavailable'
import { usePublicProfile } from '@/features/public/usePublicProfile'
import { useRemember } from '@/lib/recents'
import { ProfileViewer } from '@/profile/ProfileViewer'

/** Permanent public profile: what every personal QR code opens. */
export default function PublicProfileScreen() {
  const { slug = '', from } = useLocalSearchParams<{ slug: string; from?: string }>()
  const { status, user } = useAuth()
  const { data, error, reload } = usePublicProfile(slug)
  const profile = data?.profile
  const card = profile?.modes.find((m) => m.id === profile.defaultModeId) ?? profile?.modes[0]
  useRemember(profile && card && profile.slug !== user?.publicSlug ? { kind: 'person', slug: profile.slug, name: profile.fullName, note: card.designation || card.modeName, photoUrl: profile.photoUrl } : null)

  // One view each time the page is opened. "Direct" is a scan or a shared link, not a tap inside the app.
  const counted = useRef(false)
  useEffect(() => {
    if (!profile?.modes.length || counted.current) return
    counted.current = true
    publicApi.track(profile.slug, 'ProfileView', { modeId: profile.defaultModeId ?? profile.modes[0]!.id, direct: !from })
  }, [profile, from])

  if (error)
    return (
      <PublicMessage
        icon={CloudOff}
        title="Couldn’t open this profile"
        text={error}
        action={
          <Button icon={RefreshCw} onPress={() => void reload()}>
            Try again
          </Button>
        }
      />
    )
  if (!data) return <PublicLoading label="Opening profile…" />
  if (!profile) return <PublicMessage icon={UserX} title="Profile not found" text="This profile doesn’t exist or has been made private by its owner." />
  if (!profile.modes.length) return <PublicMessage icon={UserX} title={profile.fullName} text="This profile hasn’t been published yet. Please check back soon." />

  return (
    <ProfileViewer
      key={profile.slug}
      profile={profile}
      remembered={data.remembered}
      onExit={() => goBack('/')}
      onCreate={status === 'authenticated' ? undefined : () => router.push('/register')}
    />
  )
}
