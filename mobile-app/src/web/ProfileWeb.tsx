import { useMemo } from 'react'
import { Platform } from 'react-native'
import { getErrorMessage } from '@/api/client'
import { publicApi } from '@/api/endpoints'
import { useUi } from '@/context/UiContext'
import { saveContact } from '@/lib/contacts'
import { haptics } from '@/lib/haptics'
import { shareLink } from '@/lib/share'
import type { ProfileEventType, PublicProfile } from '@/types/api'
import type { PageMessage } from './pageScript'
import { profileRequest } from './requests'
import { followLink } from './follow'
import { useAddHome } from './useAddHome'
import { WebScreen } from './WebScreen'

/** A personal profile as the website shows it, with the phone's own contacts form and share sheet. */
export function ProfileWeb({ profile, preview, onFail, onExit }: { profile: PublicProfile; preview: boolean; onFail: () => void; onExit?: () => void }) {
  const ui = useUi()
  const addHome = useAddHome({ path: `p/${encodeURIComponent(profile.slug)}`, name: profile.fullName, picture: profile.photoUrl, preview })
  const home = !!addHome
  const request = useMemo(() => profileRequest(profile, { preview, home }), [profile, preview, home])
  const main = profile.modes.find((m) => m.id === profile.defaultModeId) ?? profile.modes[0]!

  async function share(count: boolean) {
    if (count && !preview) publicApi.track(profile.slug, 'Share', { modeId: main.id })
    const result = await shareLink(profile.permanentUrl, `${profile.fullName} – ${main.designation ?? main.modeName}`)
    if (result === 'copied') ui.toast.success('Profile link copied to clipboard.')
  }

  async function save(modeId: string | null) {
    const mode = profile.modes.find((m) => m.id === modeId) ?? main
    if (preview) return ui.toast.info('Viewers use this button to save you to their contacts.')
    try {
      const saved = await saveContact(profile, mode)
      // iPhone says whether it was saved; Android's own contacts app doesn't, so assume the best there.
      if (!saved && Platform.OS === 'ios') return
      publicApi.track(profile.slug, 'VCardDownload', { modeId: mode.id })
      haptics.success()
    } catch (e) {
      ui.toast.error(getErrorMessage(e, 'Could not open your contacts.'))
    }
  }

  function onMessage(m: PageMessage) {
    if (m.t === 'save') void save(m.modeId)
    // The page has counted this one already.
    if (m.t === 'share') void share(false)
    if (m.t === 'go' && !preview) followLink(m.to)
    if (m.t === 'event') {
      const { type, ...extra } = m.body as { type: ProfileEventType }
      // The view itself is counted where the profile is opened, which also knows whether it was a scan.
      if (type !== 'ProfileView') publicApi.track(profile.slug, type, extra)
    }
  }

  return <WebScreen title={profile.fullName} request={request} onMessage={onMessage} onFail={onFail} onShare={() => void share(true)} onHome={addHome && (() => void addHome())} onExit={onExit} />
}
