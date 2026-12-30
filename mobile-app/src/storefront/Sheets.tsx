import { useState } from 'react'
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { publicBusinessApi } from '@/api/businessApi'
import { getErrorMessage, getFieldErrors } from '@/api/client'
import { Img } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ChipTabs, Pagination, Stars } from '@/components/ui/Controls'
import { Alert, Badge, EmptyState, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { FieldShell, SearchField, SelectField, TextArea, TextField } from '@/components/ui/Field'
import { Grid } from '@/components/ui/Grid'
import { CircleCheck, MessageSquare, Package, Search, Send } from '@/components/ui/icons'
import { Lightbox } from '@/components/ui/Lightbox'
import { Notice } from '@/components/ui/Notice'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useAsync } from '@/hooks/useAsync'
import { useDebounced } from '@/hooks/useDebounced'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { STOCK_LABELS, STOCK_TONES } from '@/lib/business'
import { validateEnquiry, type EnquiryValues } from '@/lib/forms/enquiryForm'
import { colors, radius } from '@/theme'
import { BrandButton, Price, ProductCard } from './parts'
import type { EnquiryPreset, Storefront } from './useStorefront'

/** Everything that opens on top of a storefront: product details, catalogue, enquiry, review and photos. */
export function StorefrontSheets({ v }: { v: Storefront }) {
  return (
    <>
      <BrowseSheet v={v} />
      <ProductSheet v={v} />
      {v.enquiry && <EnquirySheet key={v.enquiry.nonce} v={v} preset={v.enquiry} />}
      <ReviewSheet v={v} />
      <Lightbox photos={v.b.gallery} index={v.photo} onClose={() => v.setPhoto(null)} />
    </>
  )
}

function ProductSheet({ v }: { v: Storefront }) {
  const p = v.product
  return (
    <Sheet
      open={v.productOpen}
      onClose={v.closeProduct}
      title={p?.name}
      footer={
        <BrandButton v={v} icon={MessageSquare} style={{ flex: 1 }} onPress={() => p && v.enquire('product', p.id, `Enquiry about ${p.name}`)}>
          Enquire about this
        </BrandButton>
      }
    >
      {p && (
        <>
          <Carousel key={p.id} images={p.images} name={p.name} />
          {p.categoryName && (
            <Text variant="caption" weight="semibold" color={v.shades.ink}>
              {p.categoryName}
            </Text>
          )}
          <Price price={p.priceInPaise} discount={p.discountPriceInPaise} currency={p.currency} size={23} />
          <Badge tone={STOCK_TONES[p.stock]}>{STOCK_LABELS[p.stock]}</Badge>
          {p.description && <Text color={colors.textMuted}>{p.description}</Text>}
          {p.attributes.length > 0 && (
            <View style={styles.attributes}>
              {p.attributes.map((a, i) => (
                <View key={a.key} style={[styles.attribute, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
                  <Text variant="small" style={{ flex: 1 }}>
                    {a.label}
                  </Text>
                  <Text variant="label" style={{ flex: 1.4 }} align="right">
                    {a.value}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </Sheet>
  )
}

function Carousel({ images, name }: { images: string[]; name: string }) {
  const { width: screen } = useWindowDimensions()
  const [width, setWidth] = useState(Math.min(screen, 760) - 36)
  const [at, setAt] = useState(0)
  if (!images.length)
    return (
      <View style={[styles.photo, { height: 170 }]}>
        <Package size={48} color={colors.mutedPurple} strokeWidth={1.4} />
      </View>
    )
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ gap: 10 }}>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ borderRadius: radius.lg }} onScroll={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / width))} scrollEventThrottle={32}>
        {images.map((src, i) => (
          <Img key={src} src={src} label={`${name} — image ${i + 1} of ${images.length}`} style={{ width, height: Math.min(width, 380) }} />
        ))}
      </ScrollView>
      {images.length > 1 && (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }} accessible accessibilityLabel={`Image ${at + 1} of ${images.length}`}>
          {images.map((src, i) => (
            <View key={src} style={{ width: i === at ? 20 : 7, height: 7, borderRadius: 4, backgroundColor: i === at ? colors.purple : colors.borderStrong }} />
          ))}
        </View>
      )}
    </View>
  )
}

/** The whole catalogue: search, categories and pages. */
function BrowseSheet({ v }: { v: Storefront }) {
  return (
    <Sheet open={v.browsing} onClose={() => v.setBrowsing(false)} title="All products" subtitle={v.b.name} size="full">
      <Browser v={v} />
    </Sheet>
  )
}

function Browser({ v }: { v: Storefront }) {
  const [search, setSearch] = useState('')
  const query = useDebounced(search.trim(), 300)
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [seen, setSeen] = useState(query)
  if (seen !== query) {
    setSeen(query)
    setPage(1)
  }
  const { data, error, loading, reload } = useAsync(
    () => publicBusinessApi.products(v.b.slug, { search: query || undefined, categoryId: category || undefined, page, pageSize: 12 }),
    [v.b.slug, query, category, page],
  )
  const list = v.b.layout === 'list'
  return (
    <>
      <SearchField value={search} onChangeText={setSearch} placeholder="Search by name or description" />
      {v.b.productCategories.length > 0 && (
        <ChipTabs
          options={[{ value: '', label: 'All' }, ...v.b.productCategories.map((c) => ({ value: c.id, label: c.name, count: c.productCount }))]}
          value={category}
          onChange={(c) => {
            setCategory(c)
            setPage(1)
          }}
        />
      )}
      {error ? (
        <ErrorState message={error} onRetry={() => void reload()} />
      ) : !data ? (
        <SkeletonList rows={4} height={110} />
      ) : data.items.length === 0 ? (
        <EmptyState icon={Search} title="No products found" text="Try a different search or category." />
      ) : (
        <View style={{ gap: 16, opacity: loading ? 0.6 : 1 }}>
          {list ? (
            <View style={{ gap: 12 }}>
              {data.items.map((p) => (
                <ProductCard key={p.id} product={p} v={v} list />
              ))}
            </View>
          ) : (
            <Grid>
              {data.items.map((p) => (
                <ProductCard key={p.id} product={p} v={v} />
              ))}
            </Grid>
          )}
          <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} />
        </View>
      )}
    </>
  )
}

const EMPTY: EnquiryValues = { customerName: '', phone: '', email: '', subject: '', message: '', related: '' }

function EnquirySheet({ v, preset }: { v: Storefront; preset: EnquiryPreset }) {
  const [values, setValues] = useState<EnquiryValues>({ ...EMPTY, related: preset.related, subject: preset.subject })
  const { errors, setErrors, edited } = useFieldErrors()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const set = (key: keyof EnquiryValues) => (value: string) => {
    setValues((x) => ({ ...x, [key]: value }))
    edited(key)
  }

  async function submit() {
    const found = validateEnquiry(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    setProblem(null)
    const [kind, id] = values.related.split(':')
    try {
      const result = await publicBusinessApi.enquire(v.b.slug, {
        customerName: values.customerName.trim(),
        phone: values.phone.trim() || null,
        email: values.email.trim() || null,
        subject: values.subject.trim(),
        message: values.message.trim(),
        productId: kind === 'product' ? id : null,
        serviceId: kind === 'service' ? id : null,
      })
      setDone(result.message)
      setValues(EMPTY)
    } catch (e) {
      setErrors(getFieldErrors(e))
      setProblem(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet
      open={preset.open}
      onClose={v.closeEnquiry}
      size="full"
      title={done ? 'Enquiry sent' : 'Send an enquiry'}
      subtitle={v.b.name}
      dismissable={!busy}
      footer={
        done ? (
          <>
            <Button variant="outline" style={{ flex: 1 }} onPress={() => setDone(null)}>
              Send another
            </Button>
            <BrandButton v={v} style={{ flex: 1 }} onPress={v.closeEnquiry}>
              Done
            </BrandButton>
          </>
        ) : (
          <BrandButton v={v} icon={Send} loading={busy} disabled={v.preview} style={{ flex: 1 }} onPress={() => void submit()}>
            Send enquiry
          </BrandButton>
        )
      }
    >
      {done ? (
        <Sent title={`Enquiry sent to ${v.b.name}`} text={done} />
      ) : (
        <>
          {v.preview && <Alert tone="info">Forms are disabled in preview. Customers can send enquiries once you publish.</Alert>}
          <Notice text={problem} />
          <TextField label="Your name" required value={values.customerName} onChangeText={set('customerName')} error={errors.customerName} editable={!v.preview} autoComplete="name" maxLength={100} />
          <TextField label="Phone" value={values.phone} onChangeText={set('phone')} error={errors.phone} editable={!v.preview} autoComplete="tel" keyboardType="phone-pad" maxLength={30} />
          <TextField label="Email" value={values.email} onChangeText={set('email')} error={errors.email} editable={!v.preview} autoComplete="email" keyboardType="email-address" autoCapitalize="none" maxLength={256} />
          {v.options.length > 0 && (
            <SelectField label="About" value={values.related || 'general'} onChange={(x) => set('related')(x === 'general' ? '' : x)} options={[{ value: 'general', label: 'General enquiry' }, ...v.options]} searchable={v.options.length > 8} disabled={v.preview} />
          )}
          <TextField label="Subject" required value={values.subject} onChangeText={set('subject')} error={errors.subject} editable={!v.preview} maxLength={150} />
          <TextArea label="Message" required rows={5} value={values.message} onChangeText={set('message')} error={errors.message} editable={!v.preview} maxLength={3000} />
          <Text variant="caption">We share your details only with {v.b.name} so they can reply. Phone or email is required.</Text>
        </>
      )}
    </Sheet>
  )
}

function ReviewSheet({ v }: { v: Storefront }) {
  const [name, setName] = useState('')
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const { errors, setErrors, edited } = useFieldErrors()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  // Opened again: start without the last visit's messages, but keep what was typed.
  const [wasOpen, setWasOpen] = useState(v.reviewing)
  if (v.reviewing !== wasOpen) {
    setWasOpen(v.reviewing)
    if (v.reviewing) {
      setErrors({})
      setProblem(null)
      setDone(null)
    }
  }

  const rate = (stars: number) => {
    setRating(stars)
    edited('rating')
  }
  const rename = (value: string) => {
    setName(value)
    edited('customerName')
  }

  async function submit() {
    const found: Record<string, string> = {}
    if (!name.trim()) found.customerName = 'Please enter your name.'
    if (rating < 1) found.rating = 'Choose a rating from 1 to 5 stars.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    setProblem(null)
    try {
      const result = await publicBusinessApi.review(v.b.slug, { customerName: name.trim(), rating, comment: comment.trim() || null })
      setDone(result.message)
      setRating(0)
      setComment('')
    } catch (e) {
      setProblem(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet
      open={v.reviewing}
      onClose={() => v.setReviewing(false)}
      title={done ? 'Thank you!' : 'Write a review'}
      subtitle={v.b.name}
      dismissable={!busy}
      footer={
        <BrandButton v={v} loading={busy} disabled={v.preview && !done} style={{ flex: 1 }} onPress={done ? () => v.setReviewing(false) : () => void submit()}>
          {done ? 'Done' : 'Submit review'}
        </BrandButton>
      }
    >
      {done ? (
        <Sent title="Thank you!" text={done} />
      ) : (
        <>
          {v.preview && <Alert tone="info">Reviews can be written once the profile is published.</Alert>}
          <Notice text={problem} />
          <FieldShell label="Your rating" error={errors.rating}>
            <Stars value={rating} onChange={v.preview ? undefined : rate} size={34} />
          </FieldShell>
          <TextField label="Your name" required value={name} onChangeText={rename} error={errors.customerName} editable={!v.preview} maxLength={80} />
          <TextArea label="Your review (optional)" rows={3} value={comment} onChangeText={setComment} editable={!v.preview} maxLength={1000} />
          <Text variant="caption">Reviews appear after the business approves them.</Text>
        </>
      )}
    </Sheet>
  )
}

const Sent = ({ title, text }: { title: string; text: string }) => (
  <View style={{ alignItems: 'center', gap: 10, paddingVertical: 34 }} accessibilityLiveRegion="polite">
    <CircleCheck size={64} color={colors.success} strokeWidth={1.6} />
    <Text variant="h2" align="center">
      {title}
    </Text>
    <Text variant="small" align="center" style={{ maxWidth: 340 }}>
      {text}
    </Text>
  </View>
)

const styles = StyleSheet.create({
  photo: { borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.soft },
  attributes: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14 },
  attribute: { flexDirection: 'row', gap: 12, paddingVertical: 10 },
})
