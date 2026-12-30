import { useCallback } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'

/** Asks first: signing back in needs the password, and drafts on this phone would be lost. */
export function useLogout() {
  const { logout } = useAuth()
  const ui = useUi()
  return useCallback(async () => {
    if (await ui.confirm({ title: 'Log out?', message: 'You can sign back in any time. Your profile and QR code keep working.', confirmLabel: 'Log out' })) await logout()
  }, [logout, ui])
}
