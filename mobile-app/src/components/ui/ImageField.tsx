import { ActivityIndicator, StyleSheet, View } from 'react-native'
import type { UploadFile } from '@/api/client'
import { getErrorMessage } from '@/api/client'
import { useUi } from '@/context/UiContext'
import { pickImages, type ImageSource } from '@/lib/images'
import { colors, radius } from '@/theme'
import { Img } from './Avatar'
import { FieldShell, type FieldShellProps } from './Field'
import { Camera, ImagePlus, Pencil, Trash2 } from './icons'
import { Press } from './Press'
import { Text } from './Text'

/** Asks "camera or gallery", then returns the chosen pictures (none when cancelled). */
export function useImagePicker() {
  const ui = useUi()
  return async function pick(options: { title?: string; limit?: number; aspect?: [number, number]; maxMb?: number; canRemove?: boolean } = {}): Promise<UploadFile[] | 'remove'> {
    const { title = 'Add a picture', canRemove, ...rest } = options
    const source = await ui.choose<ImageSource | 'remove'>({
      title,
      choices: [
        { value: 'gallery', label: 'Choose from gallery', icon: ImagePlus },
        { value: 'camera', label: 'Take a photo', icon: Camera },
        ...(canRemove ? [{ value: 'remove' as const, label: 'Remove picture', icon: Trash2, danger: true }] : []),
      ],
    })
    if (!source) return []
    if (source === 'remove') return 'remove'
    try {
      return await pickImages({ ...rest, source })
    } catch (e) {
      ui.toast.error(getErrorMessage(e, 'Could not open that picture.'))
      return []
    }
  }
}

/** Picture box: tap to add, replace or remove. */
export function ImageField({
  src,
  onPick,
  onRemove,
  busy = false,
  aspect = [16, 9],
  crop = true,
  maxMb,
  width = '100%',
  placeholder = 'Add a picture',
  contentFit = 'cover',
  disabled = false,
  ...shell
}: FieldShellProps & {
  /** Web address, or the local address of a picture that isn't uploaded yet. */
  src: string | null | undefined
  onPick: (file: UploadFile) => void
  onRemove?: () => void
  busy?: boolean
  aspect?: [number, number]
  /** Offers cropping to `aspect` after choosing. */
  crop?: boolean
  maxMb?: number
  width?: number | '100%'
  placeholder?: string
  contentFit?: 'cover' | 'contain'
  disabled?: boolean
}) {
  const pick = useImagePicker()

  async function choose() {
    const result = await pick({ title: shell.label ?? placeholder, aspect: crop ? aspect : undefined, maxMb, canRemove: !!src && !!onRemove })
    if (result === 'remove') onRemove?.()
    else if (result[0]) onPick(result[0])
  }

  return (
    <FieldShell {...shell}>
      <Press
        onPress={() => void choose()}
        disabled={busy || disabled}
        accessibilityLabel={src ? `Change picture: ${shell.label ?? placeholder}` : placeholder}
        accessibilityState={{ busy, disabled }}
        scaleTo={0.99}
        style={[styles.box, { width, aspectRatio: aspect[0] / aspect[1] }, !src && styles.empty, disabled && { opacity: 0.6 }]}
      >
        {src ? (
          <Img src={src} contentFit={contentFit} style={StyleSheet.absoluteFill} />
        ) : (
          <View style={{ alignItems: 'center', gap: 6, padding: 10 }}>
            <ImagePlus size={24} color={colors.purple} />
            <Text variant="label" color={colors.royal} align="center">
              {placeholder}
            </Text>
          </View>
        )}
        {src && !busy && !disabled && (
          <View style={styles.edit}>
            <Pencil size={15} color={colors.royal} />
          </View>
        )}
        {busy && (
          <View style={styles.busy}>
            <ActivityIndicator color={colors.white} />
          </View>
        )}
      </Press>
    </FieldShell>
  )
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.md, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mist },
  empty: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.borderStrong },
  edit: { position: 'absolute', right: 8, bottom: 8, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.94)' },
  busy: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(38, 20, 58, 0.5)' },
})
