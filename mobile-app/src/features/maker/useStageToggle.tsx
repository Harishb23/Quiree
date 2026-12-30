import { useState } from 'react'
import { IconButton } from '@/components/ui/Button'
import { Eye, EyeOff } from '@/components/ui/icons'

/** Someone who hides the preview wants it hidden on the next form too, until the app is closed. */
let wanted = true

/** Button for the page header that shows or hides the live preview. */
export function useStageToggle() {
  const [shown, setShown] = useState(wanted)
  const button = (
    <IconButton
      icon={shown ? EyeOff : Eye}
      label={shown ? 'Hide the live preview' : 'Show the live preview'}
      tone="soft"
      onPress={() => {
        wanted = !shown
        setShown(wanted)
      }}
    />
  )
  return { shown, button }
}
