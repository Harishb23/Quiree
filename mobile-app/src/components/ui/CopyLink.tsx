import { StyleSheet, View } from 'react-native'
import { useUi } from '@/context/UiContext'
import { copyToClipboard } from '@/lib/share'
import { displayUrl } from '@/lib/url'
import { colors, radius } from '@/theme'
import { IconButton } from './Button'
import { Copy, Link } from './icons'
import { Text } from './Text'

/** A link in a box with a copy button. */
export function CopyLink({ url, message = 'Link copied.', label = 'Copy link' }: { url: string; message?: string; label?: string }) {
  const ui = useUi()
  return (
    <View style={styles.box}>
      <Link size={16} color={colors.mutedPurple} />
      <Text variant="small" color={colors.text} numberOfLines={2} style={{ flex: 1, minWidth: 0 }} selectable>
        {displayUrl(url)}
      </Text>
      <IconButton icon={Copy} label={label} size={38} iconSize={18} onPress={() => void copyToClipboard(url).then((ok) => (ok ? ui.toast.success(message) : ui.toast.error('Copying didn’t work.')))} />
    </View>
  )
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 50, paddingLeft: 13, paddingRight: 5, borderRadius: radius.md, backgroundColor: colors.mist, borderWidth: 1, borderColor: colors.border },
})
