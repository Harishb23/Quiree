import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { businessCatalogApi, businessCategoriesApi } from '@/api/businessApi'
import { getErrorMessage, getFieldErrors, type UploadFile } from '@/api/client'
import { Img } from '@/components/ui/Avatar'
import { Button, IconButton } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { ChipSet, ToggleRow } from '@/components/ui/Controls'
import { Badge, ErrorState, Loader } from '@/components/ui/Feedback'
import { FieldShell, SelectField, TextArea, TextField } from '@/components/ui/Field'
import { Grid } from '@/components/ui/Grid'
import { ArrowDown, ArrowUp, ImagePlus, Save, Star, Trash2 } from '@/components/ui/icons'
import { useImagePicker } from '@/components/ui/ImageField'
import { Notice } from '@/components/ui/Notice'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { useAsync } from '@/hooks/useAsync'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard'
import { discountPercent, rupeesToPaise, STOCK_LABELS } from '@/lib/business'
import { plural } from '@/lib/format'
import { toggleOption, toProductForm, toProductPayload, validateProductForm, type FormErrors, type ProductFormState } from '@/lib/forms/productForm'
import { colors, radius } from '@/theme'
import type { CategoryAttribute, Product, ProductCategory, StockStatus } from '@/types/business'

const MAX_PHOTOS = 8

/** Add or edit one product, with the extra fields for the shop's type of business. */
export function ProductEditorScreen() {
  const { productId = 'new' } = useLocalSearchParams<{ productId: string }>()
  const { business, base } = useBusiness()
  const creating = productId === 'new'
  const { data, error, reload } = useAsync(async () => {
    const [product, attributes, categories] = await Promise.all([
      creating ? null : businessCatalogApi.product(business.id, productId),
      businessCategoriesApi.attributes(business.categoryId),
      businessCatalogApi.productCategories(business.id),
    ])
    return { product, attributes, categories }
  }, [business.id, business.categoryId, productId])
  if (!data)
    return (
      <Screen title={creating ? 'Add product' : 'Edit product'} back={`${base}/catalogue?view=products`}>
        {error ? <ErrorState message={error} onRetry={() => void reload()} /> : <Loader label="Loading…" />}
      </Screen>
    )
  return <Editor key={productId} initial={data.product} attributes={data.attributes} categories={data.categories} />
}

function Editor({ initial, attributes, categories }: { initial: Product | null; attributes: CategoryAttribute[]; categories: ProductCategory[] }) {
  const { business, base } = useBusiness()
  const ui = useUi()
  const [product, setProduct] = useState(initial)
  const [form, setForm] = useState<ProductFormState>(() => toProductForm(initial))
  const [saved, setSaved] = useState(() => JSON.stringify(form))
  const { errors, setErrors, check, edited } = useFieldErrors<FormErrors>()
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  // Photos chosen before the product exists; uploaded right after it is created.
  const [waiting, setWaiting] = useState<UploadFile[]>([])
  const dirty = JSON.stringify(form) !== saved || waiting.length > 0
  const allowLeaving = useUnsavedGuard(dirty, { save: () => save(false) })
  const catalogue = `${base}/catalogue?view=products`

  function set(patch: Partial<ProductFormState>, ...clear: string[]) {
    setForm((f) => ({ ...f, ...patch }))
    edited(...clear)
  }
  const setAttribute = (key: string, value: string) => set({ attributes: { ...form.attributes, [key]: value } }, `attr.${key}`)

  /** `stay` opens the new product's own page after creating it. */
  async function save(stay = true): Promise<boolean> {
    setProblem(null)
    if (!check(validateProductForm(form, attributes))) return false
    setSaving(true)
    try {
      const body = toProductPayload(form, attributes)
      if (product) {
        const updated = await businessCatalogApi.updateProduct(business.id, product.id, body)
        const next = toProductForm(updated)
        setProduct(updated)
        setForm(next)
        setSaved(JSON.stringify(next))
        ui.toast.success('Product saved.')
        return true
      }
      const created = await businessCatalogApi.createProduct(business.id, body)
      if (waiting.length) {
        try {
          await businessCatalogApi.addProductImages(business.id, created.id, waiting)
          ui.toast.success(`Product created with ${plural(waiting.length, 'photo')}.`)
        } catch (e) {
          ui.toast.error(`Product created, but the photos couldn’t be uploaded: ${getErrorMessage(e)} You can add them again below.`)
        }
      } else ui.toast.success('Product created.')
      allowLeaving()
      if (stay) router.replace(`${base}/product/${created.id}` as never)
      return true
    } catch (e) {
      const server = getFieldErrors(e)
      // The API names attribute errors "Attributes.size" / "attributes[size]"; the form uses "attr.size".
      setErrors(Object.fromEntries(Object.entries(server).map(([k, v]) => [k.replace(/^attributes[.[]([^\].]+)\]?$/i, 'attr.$1'), v])))
      setProblem(getErrorMessage(e))
      return false
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!product) return
    if (!(await ui.confirm({ title: 'Delete product?', message: `${product.name} and its photos will be deleted for good. Customers no longer see it on your page.`, confirmLabel: 'Delete', danger: true }))) return
    try {
      await businessCatalogApi.deleteProduct(business.id, product.id)
      ui.toast.success(`${product.name} deleted.`)
      allowLeaving()
      router.dismissTo(catalogue as never)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    }
  }

  const price = rupeesToPaise(form.price)
  const discount = rupeesToPaise(form.discountPrice)
  const off = Number.isNaN(price) || Number.isNaN(discount) ? null : discountPercent(price, discount)

  return (
    <Screen
      title={product ? 'Edit product' : 'Add product'}
      subtitle={product ? 'Changes go live when you save' : 'Add photos and details, then save'}
      back={catalogue}
      actions={product ? <IconButton icon={Trash2} label="Delete product" color={colors.danger} onPress={() => void remove()} /> : undefined}
      footer={
        <Button style={{ flex: 1 }} icon={Save} loading={saving} disabled={!!product && !dirty} onPress={() => void save()}>
          {product ? 'Save changes' : 'Create product'}
        </Button>
      }
    >
      <Notice text={problem} />

      <Photos product={product} waiting={waiting} onWaiting={setWaiting} onProduct={setProduct} />

      <Card style={{ gap: 14 }}>
        <CardHeader title="Product details" subtitle="What customers see on your page." />
        <TextField label="Product name" required maxLength={150} value={form.name} error={errors.name} onChangeText={(name) => set({ name }, 'name')} />
        <TextField label="Product code / SKU" maxLength={60} hint="Optional. Must be unique in your catalogue." autoCapitalize="characters" autoCorrect={false} value={form.sku} error={errors.sku} onChangeText={(sku) => set({ sku }, 'sku')} />
        <SelectField
          label="Product category"
          value={form.productCategoryId}
          error={errors.productCategoryId}
          options={[{ value: '', label: 'Uncategorised' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
          onChange={(productCategoryId) => set({ productCategoryId }, 'productCategoryId')}
        />
        <TextArea label="Description" rows={5} counter maxLength={3000} value={form.description} error={errors.description} onChangeText={(description) => set({ description }, 'description')} />
      </Card>

      <Card style={{ gap: 14 }}>
        <CardHeader title="Pricing" subtitle="Leave the price empty to show “Price on request”." />
        <TextField label="Regular price (₹)" keyboardType="decimal-pad" placeholder="e.g. 1299" value={form.price} error={errors.priceInPaise} onChangeText={(v) => set({ price: v }, 'priceInPaise', 'discountPriceInPaise')} />
        <TextField
          label="Discount price (₹)"
          keyboardType="decimal-pad"
          placeholder="Optional"
          hint={off ? `${off}% off the regular price` : undefined}
          value={form.discountPrice}
          error={errors.discountPriceInPaise}
          onChangeText={(v) => set({ discountPrice: v }, 'discountPriceInPaise')}
        />
      </Card>

      <Card style={{ gap: 14 }}>
        <CardHeader title={`${business.categoryName} details`} subtitle="Fields tailored to your type of business." />
        {attributes.length === 0 ? <Text variant="small">There are no extra fields for this category.</Text> : attributes.map((a) => <AttributeField key={a.key} attribute={a} value={form.attributes[a.key] ?? ''} error={errors[`attr.${a.key}`]} onChange={(v) => setAttribute(a.key, v)} />)}
      </Card>

      <Card style={{ gap: 6 }}>
        <CardHeader title="Availability" />
        <SelectField label="Stock" value={form.stock} options={(Object.keys(STOCK_LABELS) as StockStatus[]).map((s) => ({ value: s, label: STOCK_LABELS[s] }))} onChange={(stock) => set({ stock })} />
        <ToggleRow title="Show on my page" text="Hidden products stay in your catalogue only." checked={form.isAvailable} onChange={(isAvailable) => set({ isAvailable })} last={false} />
        <ToggleRow title="Featured product" text="Featured products appear first." checked={form.isFeatured} onChange={(isFeatured) => set({ isFeatured })} />
      </Card>
    </Screen>
  )
}

function AttributeField({ attribute: a, value, error, onChange }: { attribute: CategoryAttribute; value: string; error?: string; onChange: (value: string) => void }) {
  const shell = { label: a.label, required: a.isRequired, error }
  switch (a.inputType) {
    case 'Select':
      return <SelectField {...shell} value={value} placeholder={a.isRequired ? 'Select…' : 'Not specified'} options={[...(a.isRequired ? [] : [{ value: '', label: 'Not specified' }]), ...a.options.map((o) => ({ value: o, label: o }))]} onChange={onChange} />
    case 'MultiSelect': {
      const picked = value
        .split(',')
        .map((v) => v.trim().toLowerCase())
        .filter(Boolean)
      return (
        <FieldShell {...shell}>
          <ChipSet options={a.options.map((o) => ({ value: o, label: o }))} selected={a.options.filter((o) => picked.includes(o.toLowerCase()))} onToggle={(o) => onChange(toggleOption(value, o, a.options))} />
        </FieldShell>
      )
    }
    case 'Boolean':
      return <ToggleRow title={a.label} checked={value === 'true'} onChange={(on) => onChange(on ? 'true' : 'false')} />
    case 'Number':
      return <TextField {...shell} keyboardType="decimal-pad" value={value} onChangeText={onChange} />
    default:
      return <TextField {...shell} maxLength={200} value={value} onChangeText={onChange} />
  }
}

/** Up to eight photos; the first is the cover. New products keep them on the phone until the product is saved. */
function Photos({ product, waiting, onWaiting, onProduct }: { product: Product | null; waiting: UploadFile[]; onWaiting: (files: UploadFile[]) => void; onProduct: (p: Product) => void }) {
  const { business } = useBusiness()
  const ui = useUi()
  const pick = useImagePicker()
  const [busy, setBusy] = useState(false)
  const photos = product ? product.images.map((i) => ({ id: i.id, url: i.url })) : waiting.map((f) => ({ id: f.uri, url: f.uri }))
  const room = MAX_PHOTOS - photos.length

  async function add() {
    const files = await pick({ title: 'Add product photos', limit: room })
    if (files === 'remove' || !files.length) return
    const chosen = files.slice(0, room)
    if (!product) return onWaiting([...waiting, ...chosen])
    setBusy(true)
    try {
      onProduct(await businessCatalogApi.addProductImages(business.id, product.id, chosen))
      ui.toast.success(chosen.length > 1 ? `${chosen.length} photos added.` : 'Photo added.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  async function move(from: number, to: number) {
    const reorder = <T,>(list: T[]) => {
      const next = [...list]
      next.splice(to, 0, ...next.splice(from, 1))
      return next
    }
    if (!product) return onWaiting(reorder(waiting))
    const before = product
    const images = reorder(product.images)
    onProduct({ ...product, images })
    try {
      onProduct(await businessCatalogApi.reorderProductImages(business.id, product.id, images.map((i) => i.id)))
    } catch (e) {
      onProduct(before)
      ui.toast.error(getErrorMessage(e))
    }
  }

  async function remove(index: number) {
    if (!product) return onWaiting(waiting.filter((_, i) => i !== index))
    if (!(await ui.confirm({ title: 'Remove this photo?', message: 'It will be permanently removed from this product.', confirmLabel: 'Remove', danger: true }))) return
    setBusy(true)
    try {
      onProduct(await businessCatalogApi.removeProductImage(business.id, product.id, product.images[index]!.id))
      ui.toast.success('Photo removed.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  async function menu(index: number) {
    const action = await ui.choose({
      title: `Photo ${index + 1} of ${photos.length}`,
      choices: [
        ...(index > 0
          ? [
              { value: 'cover' as const, label: 'Make it the cover', icon: Star },
              { value: 'earlier' as const, label: 'Move earlier', icon: ArrowUp },
            ]
          : []),
        ...(index < photos.length - 1 ? [{ value: 'later' as const, label: 'Move later', icon: ArrowDown }] : []),
        { value: 'remove' as const, label: 'Remove photo', icon: Trash2, danger: true },
      ],
    })
    if (action === 'cover') await move(index, 0)
    if (action === 'earlier') await move(index, index - 1)
    if (action === 'later') await move(index, index + 1)
    if (action === 'remove') await remove(index)
  }

  return (
    <Card style={{ gap: 12 }}>
      <CardHeader title="Photos" subtitle="Up to 8. The first photo is the cover." />
      <Grid min={92} max={5} gap={10}>
        {photos.map((p, i) => (
          <Press key={p.id} onPress={() => void menu(i)} disabled={busy} accessibilityLabel={`Photo ${i + 1}${i === 0 ? ', cover' : ''}. Move or remove`} scaleTo={0.96} style={styles.photo}>
            <Img src={p.url} style={StyleSheet.absoluteFill} />
            {i === 0 && (
              <Badge tone="gold" style={{ margin: 6 }}>
                Cover
              </Badge>
            )}
          </Press>
        ))}
        {room > 0 && (
          <Press onPress={() => void add()} disabled={busy} accessibilityLabel="Add photos" accessibilityState={{ busy }} style={[styles.photo, styles.add]}>
            <ImagePlus size={23} color={colors.purple} />
            <Text variant="caption" weight="medium" color={colors.royal}>
              {busy ? 'Working…' : 'Add photos'}
            </Text>
          </Press>
        )}
      </Grid>
      <Text variant="caption">{room <= 0 ? 'You’ve reached 8 photos.' : photos.length ? 'Tap a photo to move or remove it.' : 'JPG, PNG or WEBP · up to 5 MB each'}</Text>
    </Card>
  )
}

const styles = StyleSheet.create({
  photo: { aspectRatio: 1, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.soft },
  add: { alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.borderStrong, backgroundColor: colors.mist },
})
