import { useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { businessCatalogApi } from '@/api/businessApi'
import { getErrorMessage } from '@/api/client'
import { Img } from '@/components/ui/Avatar'
import { Button, IconButton } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { ChipTabs } from '@/components/ui/Controls'
import { EmptyState, ErrorState, ProgressBar, SkeletonList } from '@/components/ui/Feedback'
import { SelectField, TextField } from '@/components/ui/Field'
import { Grid } from '@/components/ui/Grid'
import { Ellipsis, ImagePlus, Images, Pencil, Trash2 } from '@/components/ui/icons'
import { useImagePicker } from '@/components/ui/ImageField'
import { Lightbox } from '@/components/ui/Lightbox'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { useSheetItem } from '@/hooks/useSheetItem'
import { GALLERY_CATEGORIES, galleryLabel } from '@/lib/business'
import { colors, radius } from '@/theme'
import type { GalleryCategory, GalleryImage } from '@/types/business'

const MAX_PHOTOS = 60
const PER_UPLOAD = 8
type Tab = 'All' | GalleryCategory

export function GalleryView({ tabs }: { tabs: ReactNode }) {
  const { business } = useBusiness()
  const ui = useUi()
  const pick = useImagePicker()
  const gallery = useAsync(() => businessCatalogApi.gallery(business.id), [business.id])
  useReloadOnFocus(gallery.reload)
  const [tab, setTab] = useState<Tab>('All')
  const [category, setCategory] = useState<GalleryCategory>('Interior')
  const [caption, setCaption] = useState('')
  const [progress, setProgress] = useState<{ done: number; total: number; percent: number } | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const sheet = useSheetItem<GalleryImage>()

  const images = gallery.data ?? []
  const shown = tab === 'All' ? images : images.filter((i) => i.category === tab)
  const room = Math.max(0, MAX_PHOTOS - images.length)

  async function upload() {
    const files = await pick({ title: 'Add photos', limit: Math.min(PER_UPLOAD, room) })
    if (files === 'remove' || !files.length) return
    const batch = files.slice(0, Math.min(PER_UPLOAD, room))
    let added = 0
    // One by one, so each photo succeeds or fails on its own.
    try {
      for (const [i, file] of batch.entries()) {
        const at = (part: number) => setProgress({ done: i, total: batch.length, percent: ((i + part) / batch.length) * 100 })
        at(0)
        const image = await businessCatalogApi.addGalleryImage(business.id, file, category, caption.trim(), (p) => at(p / 100))
        added++
        gallery.setData((prev) => [image, ...(prev ?? [])])
      }
      setCaption('')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setProgress(null)
      if (added) ui.toast.success(added > 1 ? `${added} photos added.` : 'Photo added.')
    }
  }

  async function menu(image: GalleryImage) {
    const action = await ui.choose({
      title: image.caption || galleryLabel(image.category),
      choices: [
        { value: 'edit', label: 'Edit caption and category', icon: Pencil },
        { value: 'delete', label: 'Delete photo', icon: Trash2, danger: true },
      ],
    })
    if (action === 'edit') sheet.show(image)
    if (action !== 'delete') return
    if (!(await ui.confirm({ title: 'Delete photo?', message: 'This photo will be permanently removed from your gallery and your page.', confirmLabel: 'Delete', danger: true }))) return
    try {
      await businessCatalogApi.deleteGalleryImage(business.id, image.id)
      gallery.setData((prev) => (prev ?? []).filter((i) => i.id !== image.id))
      ui.toast.success('Photo deleted.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    }
  }

  return (
    <Screen inTabs title="Catalogue" subtitle={gallery.data ? `${images.length} of ${MAX_PHOTOS} photos used` : 'Your shop, products, team and events'} toolbar={tabs} onRefresh={gallery.reload}>
      <Card style={{ gap: 12 }}>
        <CardHeader title="Upload photos" subtitle="Choose the category and caption first — they apply to every photo in this upload." />
        <SelectField label="Category" value={category} options={GALLERY_CATEGORIES} onChange={setCategory} />
        <TextField label="Caption (optional)" maxLength={150} value={caption} onChangeText={setCaption} />
        {progress ? (
          <View style={{ gap: 7 }}>
            <ProgressBar value={progress.percent} label="Uploading photos" />
            <Text variant="caption" align="center">
              Uploading {progress.done + 1} of {progress.total}…
            </Text>
          </View>
        ) : (
          <Button icon={ImagePlus} disabled={!gallery.data || room === 0} onPress={() => void upload()}>
            Add photos
          </Button>
        )}
        <Text variant="caption">{room === 0 ? `The gallery is full (${MAX_PHOTOS} photos). Delete some to add more.` : `Up to ${PER_UPLOAD} at a time · JPG, PNG or WEBP · 5 MB each · ${room} left`}</Text>
      </Card>

      {!gallery.data ? (
        gallery.error ? (
          <ErrorState message={gallery.error} onRetry={() => void gallery.reload()} />
        ) : (
          <SkeletonList rows={3} height={150} />
        )
      ) : images.length === 0 ? (
        <EmptyState icon={Images} title="No photos yet" text="Upload photos of your shop front, interiors, best-selling products and team." />
      ) : (
        <>
          <ChipTabs<Tab> options={[{ value: 'All', label: 'All', count: images.length }, ...GALLERY_CATEGORIES.map((c) => ({ value: c.value, label: c.label, count: images.filter((i) => i.category === c.value).length }))]} value={tab} onChange={setTab} />
          {shown.length === 0 ? (
            <EmptyState icon={Images} title="No photos in this category" text="Upload some, or move existing photos here by editing them." />
          ) : (
            <Grid min={150} max={4} gap={11}>
              {shown.map((image, i) => (
                <View key={image.id} style={styles.tile}>
                  <Press onPress={() => setOpen(i)} accessibilityLabel={`View ${image.caption || galleryLabel(image.category)} photo`} scaleTo={0.98}>
                    <Img src={image.url} style={{ width: '100%', aspectRatio: 1 }} />
                  </Press>
                  <View style={styles.caption}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text variant="caption" weight="medium" color={colors.text} numberOfLines={1}>
                        {image.caption || 'No caption'}
                      </Text>
                      <Text variant="caption" size={11} numberOfLines={1}>
                        {galleryLabel(image.category)}
                      </Text>
                    </View>
                    <IconButton icon={Ellipsis} label={`Edit or delete ${image.caption || 'this photo'}`} size={36} iconSize={18} onPress={() => void menu(image)} />
                  </View>
                </View>
              ))}
            </Grid>
          )}
        </>
      )}
      <Lightbox photos={shown.map((i) => ({ url: i.url, caption: i.caption || galleryLabel(i.category) }))} index={open} onClose={() => setOpen(null)} />
      {sheet.item && (
        <PhotoSheet
          key={sheet.key}
          open={sheet.open}
          image={sheet.item}
          onClose={sheet.hide}
          onSaved={(image) => {
            gallery.setData((prev) => (prev ?? []).map((i) => (i.id === image.id ? image : i)))
            sheet.hide()
          }}
        />
      )}
    </Screen>
  )
}

function PhotoSheet({ open, image, onClose, onSaved }: { open: boolean; image: GalleryImage; onClose: () => void; onSaved: (image: GalleryImage) => void }) {
  const { business } = useBusiness()
  const ui = useUi()
  const [category, setCategory] = useState(image.category)
  const [caption, setCaption] = useState(image.caption ?? '')
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    try {
      const updated = await businessCatalogApi.updateGalleryImage(business.id, image.id, category, caption.trim() || null)
      ui.toast.success('Photo updated.')
      onSaved(updated)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
      setSaving(false)
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Edit photo"
      dismissable={!saving}
      footer={
        <>
          <Button variant="outline" style={{ flex: 1 }} disabled={saving} onPress={onClose}>
            Cancel
          </Button>
          <Button style={{ flex: 1 }} loading={saving} onPress={() => void save()}>
            Save
          </Button>
        </>
      }
    >
      <SelectField label="Category" value={category} options={GALLERY_CATEGORIES} onChange={setCategory} />
      <TextField label="Caption" maxLength={150} value={caption} onChangeText={setCaption} />
    </Sheet>
  )
}

const styles = StyleSheet.create({
  tile: { borderRadius: radius.md, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  caption: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 10, paddingVertical: 5 },
})
