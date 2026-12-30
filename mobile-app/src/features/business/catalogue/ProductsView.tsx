import { useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { businessCatalogApi } from '@/api/businessApi'
import { getErrorMessage } from '@/api/client'
import { Button, IconButton } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Pagination } from '@/components/ui/Controls'
import { Badge, EmptyState, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { SearchField, SelectField } from '@/components/ui/Field'
import { Ellipsis, Eye, EyeOff, FolderKanban, Funnel, Package, Pencil, Plus, Star, Trash2 } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { useDebounced } from '@/hooks/useDebounced'
import { STOCK_LABELS, STOCK_TONES } from '@/lib/business'
import { plural } from '@/lib/format'
import { productToPayload } from '@/lib/forms/productForm'
import { Price } from '@/storefront/parts'
import type { Product, ProductCategory, ProductSort, ProductUpsertRequest, StockStatus } from '@/types/business'
import { CategoriesSheet } from './CategoriesSheet'
import { Badges, Thumb } from './parts'

const PAGE_SIZE = 12

const SORTS: { value: ProductSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
]

type Show = 'all' | 'visible' | 'hidden' | 'featured'
const SHOWS: { value: Show; label: string }[] = [
  { value: 'all', label: 'All products' },
  { value: 'visible', label: 'On my page' },
  { value: 'hidden', label: 'Hidden' },
  { value: 'featured', label: 'Featured' },
]

interface Filters {
  categoryId: string
  stock: '' | StockStatus
  show: Show
  sort: ProductSort
}
const NO_FILTERS: Filters = { categoryId: '', stock: '', show: 'all', sort: 'newest' }

export function ProductsView({ tabs }: { tabs: ReactNode }) {
  const { business, base } = useBusiness()
  const ui = useUi()
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(1)
  const [sheet, setSheet] = useState<'filters' | 'categories' | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const query = useDebounced(search.trim(), 300)
  const active = Number(!!filters.categoryId) + Number(!!filters.stock) + Number(filters.show !== 'all') + Number(filters.sort !== 'newest')
  const narrowed = !!query || !!filters.categoryId || !!filters.stock || filters.show !== 'all'

  const products = useAsync(
    () =>
      businessCatalogApi.products(business.id, {
        search: query || undefined,
        categoryId: filters.categoryId || undefined,
        stock: filters.stock || undefined,
        available: filters.show === 'visible' ? true : filters.show === 'hidden' ? false : undefined,
        featured: filters.show === 'featured' ? true : undefined,
        sort: filters.sort,
        page,
        pageSize: PAGE_SIZE,
      }),
    [business.id, query, filters, page],
  )
  const categories = useAsync(() => businessCatalogApi.productCategories(business.id), [business.id])
  const reload = () => Promise.all([products.reload(), categories.reload()])
  useReloadOnFocus(reload)

  function change(patch: Partial<Filters>) {
    setFilters((f) => ({ ...f, ...patch }))
    setPage(1)
  }
  function clear() {
    setSearch('')
    setFilters(NO_FILTERS)
    setPage(1)
  }

  async function patch(p: Product, change: Partial<ProductUpsertRequest>, message: string) {
    setBusy(p.id)
    try {
      await businessCatalogApi.updateProduct(business.id, p.id, productToPayload(p, change))
      ui.toast.success(message)
      await products.reload()
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function remove(p: Product) {
    if (!(await ui.confirm({ title: 'Delete product?', message: `${p.name} and its photos will be deleted for good. Customers no longer see it on your page.`, confirmLabel: 'Delete', danger: true }))) return
    setBusy(p.id)
    try {
      await businessCatalogApi.deleteProduct(business.id, p.id)
      ui.toast.success(`${p.name} deleted.`)
      if (products.data?.items.length === 1 && page > 1) setPage(page - 1)
      else await reload()
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  const edit = (id: string) => router.push(`${base}/product/${id}` as never)

  async function menu(p: Product) {
    const action = await ui.choose({
      title: p.name,
      choices: [
        { value: 'edit', label: 'Edit product', icon: Pencil },
        { value: 'feature', label: p.isFeatured ? 'Remove from featured' : 'Mark as featured', hint: 'Featured products appear first', icon: Star },
        { value: 'show', label: p.isAvailable ? 'Hide from my page' : 'Show on my page', icon: p.isAvailable ? EyeOff : Eye },
        { value: 'delete', label: 'Delete product', icon: Trash2, danger: true },
      ],
    })
    if (action === 'edit') edit(p.id)
    if (action === 'feature') await patch(p, { isFeatured: !p.isFeatured }, p.isFeatured ? `${p.name} is no longer featured.` : `${p.name} is now featured.`)
    if (action === 'show') await patch(p, { isAvailable: !p.isAvailable }, p.isAvailable ? `${p.name} is hidden now.` : `${p.name} is on your page now.`)
    if (action === 'delete') await remove(p)
  }

  const add = (
    <Button size="sm" icon={Plus} accessibilityLabel="Add product" onPress={() => edit('new')}>
      Add
    </Button>
  )
  const list = products.data
  return (
    <Screen inTabs title="Catalogue" subtitle="Prices, stock and details customers see" actions={add} toolbar={tabs} onRefresh={reload}>
      <View style={{ gap: 10 }}>
        <SearchField
          value={search}
          placeholder="Name, SKU or description"
          onChangeText={(v) => {
            setSearch(v.slice(0, 100))
            setPage(1)
          }}
        />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button size="sm" variant={active ? 'secondary' : 'outline'} icon={Funnel} style={{ flex: 1 }} onPress={() => setSheet('filters')}>
            {active ? `Filter & sort (${active})` : 'Filter & sort'}
          </Button>
          <Button size="sm" variant="outline" icon={FolderKanban} style={{ flex: 1 }} onPress={() => setSheet('categories')}>
            Categories
          </Button>
        </View>
      </View>

      {!list ? (
        products.error ? (
          <ErrorState message={products.error} onRetry={() => void products.reload()} />
        ) : (
          <SkeletonList rows={4} height={112} />
        )
      ) : list.items.length === 0 ? (
        narrowed ? (
          <EmptyState icon={Package} title="No products match" text="Try a different search or clear the filters." action={<Button variant="secondary" onPress={clear}>Clear filters</Button>} />
        ) : (
          <EmptyState
            icon={Package}
            title="No products yet"
            text="Add your first product with photos, price and details. It appears on your page straight away."
            action={
              <Button icon={Plus} onPress={() => edit('new')}>
                Add product
              </Button>
            }
          />
        )
      ) : (
        <>
          <Text variant="caption" style={{ marginBottom: -6 }}>
            {plural(list.total, 'product')}
          </Text>
          <View style={{ gap: 11, opacity: products.loading ? 0.6 : 1 }}>
            {list.items.map((p) => (
              <ProductRow key={p.id} product={p} busy={busy === p.id} onOpen={() => edit(p.id)} onMenu={() => void menu(p)} />
            ))}
          </View>
          <Pagination page={page} pageSize={PAGE_SIZE} total={list.total} onPage={setPage} />
        </>
      )}

      <Sheet
        open={sheet === 'filters'}
        onClose={() => setSheet(null)}
        title="Filter & sort"
        footer={
          <>
            <Button variant="ghost" style={{ flex: 1 }} disabled={!active} onPress={() => change(NO_FILTERS)}>
              Reset
            </Button>
            <Button style={{ flex: 1.4 }} onPress={() => setSheet(null)}>
              {list ? `Show ${plural(list.total, 'product')}` : 'Show products'}
            </Button>
          </>
        }
      >
        <SelectField
          label="Category"
          value={filters.categoryId}
          options={[{ value: '', label: 'All categories' }, ...(categories.data ?? []).map((c: ProductCategory) => ({ value: c.id, label: `${c.name} (${c.productCount})` }))]}
          onChange={(categoryId) => change({ categoryId })}
        />
        <SelectField<'' | StockStatus>
          label="Stock"
          value={filters.stock}
          options={[{ value: '', label: 'Any stock' }, ...(Object.keys(STOCK_LABELS) as StockStatus[]).map((s) => ({ value: s, label: STOCK_LABELS[s] }))]}
          onChange={(stock) => change({ stock })}
        />
        <SelectField label="Show" value={filters.show} options={SHOWS} onChange={(show) => change({ show })} />
        <SelectField label="Sort by" value={filters.sort} options={SORTS} onChange={(sort) => change({ sort })} />
      </Sheet>
      <CategoriesSheet
        open={sheet === 'categories'}
        categories={categories.data}
        error={categories.error}
        onClose={() => setSheet(null)}
        onChanged={(next) => {
          categories.setData(next)
          if (filters.categoryId && !next.some((c) => c.id === filters.categoryId)) change({ categoryId: '' })
          else void products.reload()
        }}
      />
    </Screen>
  )
}

function ProductRow({ product: p, busy, onOpen, onMenu }: { product: Product; busy: boolean; onOpen: () => void; onMenu: () => void }) {
  return (
    <Card padded={false} style={[styles.row, busy && { opacity: 0.6 }]}>
      <Press onPress={onOpen} accessibilityLabel={`Edit ${p.name}`} scaleTo={0.985} style={styles.body}>
        <Thumb src={p.images[0]?.url} icon={Package} size={86} />
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <Text variant="label" size={15} weight="semibold" numberOfLines={2}>
            {p.name}
          </Text>
          <Text variant="caption" numberOfLines={1}>
            {[p.productCategoryName ?? 'Uncategorised', p.sku].filter(Boolean).join(' · ')}
          </Text>
          <Price price={p.priceInPaise} discount={p.discountPriceInPaise} currency={p.currency} />
          <Badges>
            <Badge tone={STOCK_TONES[p.stock]}>{STOCK_LABELS[p.stock]}</Badge>
            {p.isFeatured && (
              <Badge tone="gold" icon={Star}>
                Featured
              </Badge>
            )}
            {!p.isAvailable && <Badge tone="gray">Hidden</Badge>}
          </Badges>
        </View>
      </Press>
      <IconButton icon={Ellipsis} label={`More actions for ${p.name}`} disabled={busy} onPress={onMenu} />
    </Card>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', padding: 11, paddingRight: 3 },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 13 },
})
