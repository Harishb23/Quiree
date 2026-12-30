import { useCallback } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { shareLink } from '@/lib/share'

/** Opens the share sheet with the owner's public link. */
export function useShareProfile() {
  const { user } = useAuth()
  const ui = useUi()
  return useCallback(async () => {
    if (!user) return
    if ((await shareLink(user.publicUrl, `${user.fullName} | Professional profile`)) === 'copied') ui.toast.success('Profile link copied to clipboard.')
  }, [user, ui])
}
