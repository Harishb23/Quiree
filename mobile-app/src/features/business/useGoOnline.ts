import { useState } from 'react'
import { router } from 'expo-router'
import { businessApi } from '@/api/businessApi'
import { getErrorMessage } from '@/api/client'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { toBusinessForm } from '@/lib/business'
import { stepOf, toGoOnline } from '@/lib/forms/businessForm'

/** Puts the page online with one tap. When something is missing for that, it leads right to the field. */
export function useGoOnline() {
  const ui = useUi()
  const { business, base, setBusiness } = useBusiness()
  const [busy, setBusy] = useState(false)

  async function goOnline() {
    const missing = Object.keys(toGoOnline(toBusinessForm(business)))
    if (missing.length) {
      router.push(`${base}/profile?step=${stepOf(missing[0]!)}&online=1` as never)
      return
    }
    setBusy(true)
    try {
      setBusiness(await businessApi.publish(business.id))
      router.push(`${base}/online` as never)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return { busy, goOnline: () => void goOnline() }
}
