import { useUi } from '@/context/UiContext'

/** Close handler for a form in a sheet: asks first when there are changes that would be lost. */
export function useDiscard(dirty: boolean, onClose: () => void): () => void {
  const ui = useUi()
  return () => {
    if (!dirty) return onClose()
    void ui
      .confirm({ title: 'Discard your changes?', message: 'You have changes that haven’t been saved yet.', confirmLabel: 'Discard', cancelLabel: 'Keep editing', danger: true })
      .then((ok) => ok && onClose())
  }
}
