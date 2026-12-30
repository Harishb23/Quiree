import { useEffect, type ComponentProps } from 'react'
import { View } from 'react-native'
import { showFirstProblem, useProblemSpot } from '@/lib/problems'
import { Alert } from './Feedback'

/** Message about a whole form, such as why it wasn't saved. Comes into view by itself, unless a field has a message of its own. */
export function Notice({ text, tone }: { text: string | null | undefined; tone?: ComponentProps<typeof Alert>['tone'] }) {
  const spot = useProblemSpot(!!text, true)
  useEffect(() => {
    if (text) showFirstProblem()
  }, [text])
  if (!text) return null
  return (
    <View ref={spot} collapsable={false}>
      <Alert tone={tone}>{text}</Alert>
    </View>
  )
}
