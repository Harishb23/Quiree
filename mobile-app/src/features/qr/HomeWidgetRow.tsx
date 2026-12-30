import { ListRow } from '@/components/ui/Card'
import { Smartphone } from '@/components/ui/icons'
import { useHomeWidget, type WidgetCode } from './useHomeWidget'

/** One line that puts a code on the phone's home screen. Nothing where that isn't possible or already done. */
export function HomeWidgetRow(code: WidgetCode) {
  const widget = useHomeWidget(code)
  if (!widget.available || widget.here) return widget.stage
  return (
    <>
      <ListRow icon={Smartphone} title="Add the code to my home screen" subtitle="Ready to be scanned without opening the app" onPress={widget.busy ? undefined : widget.add} />
      {widget.stage}
    </>
  )
}
