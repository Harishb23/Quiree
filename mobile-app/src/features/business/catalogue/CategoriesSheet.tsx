import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { businessCatalogApi } from '@/api/businessApi'
import { getErrorMessage } from '@/api/client'
import { Button, IconButton } from '@/components/ui/Button'
import { Alert, Loader } from '@/components/ui/Feedback'
import { TextField } from '@/components/ui/Field'
import { Check, Pencil, Plus, Trash2, X } from '@/components/ui/icons'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { plural } from '@/lib/format'
import { colors } from '@/theme'
import type { ProductCategory } from '@/types/business'

/** Add, rename and delete the shop's own product groups. */
export function CategoriesSheet({ open, categories, error, onClose, onChanged }: {
  open: boolean
  categories: ProductCategory[] | undefined
  error: string | null
  onClose: () => void
  onChanged: (next: ProductCategory[]) => void
}) {
  const { business } = useBusiness()
  const ui = useUi()
  const [name, setName] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const list = categories ?? []

  async function add() {
    if (!name.trim()) return setProblem('Enter a category name.')
    setProblem(null)
    setBusy('new')
    try {
      const created = await businessCatalogApi.createProductCategory(business.id, name.trim())
      onChanged([...list, created])
      setName('')
      ui.toast.success(`Category “${created.name}” added.`)
    } catch (e) {
      setProblem(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function rename() {
    if (!editing) return
    if (!editing.name.trim()) return ui.toast.error('Enter a category name.')
    setBusy(editing.id)
    try {
      const updated = await businessCatalogApi.updateProductCategory(business.id, editing.id, editing.name.trim())
      onChanged(list.map((c) => (c.id === updated.id ? { ...c, name: updated.name } : c)))
      setEditing(null)
      ui.toast.success('Category renamed.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function remove(c: ProductCategory) {
    const products = c.productCount > 0 ? ` Its ${plural(c.productCount, 'product')} ${c.productCount === 1 ? 'stays' : 'stay'} in your catalogue as uncategorised.` : ''
    if (!(await ui.confirm({ title: 'Delete category?', message: `${c.name} will be removed.${products}`, confirmLabel: 'Delete', danger: true }))) return
    setBusy(c.id)
    try {
      await businessCatalogApi.deleteProductCategory(business.id, c.id)
      onChanged(list.filter((x) => x.id !== c.id))
      ui.toast.success('Category deleted.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Product categories" subtitle="Group your products (e.g. “Sneakers”, “Bouquets”). Customers can filter by these on your page.">
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9 }}>
        <TextField placeholder="New category name" accessibilityLabel="New category name" maxLength={80} value={name} error={problem} style={{ flex: 1 }} returnKeyType="done" onSubmitEditing={() => void add()} onChangeText={setName} />
        <Button icon={Plus} loading={busy === 'new'} disabled={!!busy} onPress={() => void add()}>
          Add
        </Button>
      </View>
      {error && !categories ? (
        <Alert tone="error">{error}</Alert>
      ) : !categories ? (
        <Loader />
      ) : list.length === 0 ? (
        <Text variant="small" align="center" style={{ paddingVertical: 18 }}>
          No categories yet.
        </Text>
      ) : (
        <View>
          {list.map((c, i) =>
            editing?.id === c.id ? (
              <View key={c.id} style={[styles.row, i < list.length - 1 && styles.line]}>
                <TextField accessibilityLabel={`New name for ${c.name}`} autoFocus maxLength={80} value={editing.name} style={{ flex: 1 }} returnKeyType="done" onSubmitEditing={() => void rename()} onChangeText={(v) => setEditing({ id: c.id, name: v })} />
                <IconButton icon={Check} label="Save name" color={colors.success} disabled={busy === c.id} onPress={() => void rename()} />
                <IconButton icon={X} label="Cancel" onPress={() => setEditing(null)} />
              </View>
            ) : (
              <View key={c.id} style={[styles.row, i < list.length - 1 && styles.line]}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text variant="label" size={15} numberOfLines={1}>
                    {c.name}
                  </Text>
                  <Text variant="caption">{plural(c.productCount, 'product')}</Text>
                </View>
                <IconButton icon={Pencil} label={`Rename ${c.name}`} iconSize={18} disabled={!!busy} onPress={() => setEditing({ id: c.id, name: c.name })} />
                <IconButton icon={Trash2} label={`Delete ${c.name}`} iconSize={18} color={colors.danger} disabled={!!busy} onPress={() => void remove(c)} />
              </View>
            ),
          )}
        </View>
      )}
    </Sheet>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, minHeight: 58 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.border },
})
