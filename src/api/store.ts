import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiGet, seg } from './client'
import type {
  Category,
  LookupResult,
  Paginated,
  ProductDetail,
  ProductFilters,
  ProductSummary,
  Tag,
  TopProduct,
  Variation,
} from './types'

type Data<T> = { data: T }

const MINUTE = 60_000

/**
 * Stock: los agotados se muestran como "Agotado" y no se pueden agregar al carrito.
 * Con `true` todo se ofrece como disponible (tienda por pedido: la disponibilidad se confirma por WhatsApp).
 */
const SELL_WITHOUT_STOCK = false
const available = <T extends { in_stock: boolean; stock?: number }>(item: T): T =>
  SELL_WITHOUT_STOCK ? { ...item, in_stock: true, ...('stock' in item ? { stock: Infinity } : {}) } : item

/** Filtro de la API para traer solo lo disponible (sin efecto si se vende sin stock). */
export const ONLY_IN_STOCK: Pick<ProductFilters, 'in_stock'> = SELL_WITHOUT_STOCK ? {} : { in_stock: 1 }
/** Todo el catálogo con los agotados al final. */
export const IN_STOCK_FIRST: Pick<ProductFilters, 'in_stock'> = SELL_WITHOUT_STOCK ? {} : { in_stock: 'first' }

export const storeApi = {
  products: (filters: ProductFilters, signal?: AbortSignal) =>
    apiGet<Paginated<ProductSummary>>('/products', { ...filters }, signal).then((r) => ({
      ...r,
      data: r.data.map(available),
    })),
  /** Más vendidos en los últimos `days` días: solo públicos y con stock. Vacío si no hay ventas. */
  top: (limit: number, days: number, signal?: AbortSignal) =>
    apiGet<Data<TopProduct[]>>('/products/top', { limit, days }, signal).then((r) => r.data.map(available)),
  featured: (signal?: AbortSignal) =>
    apiGet<Data<ProductSummary[]>>('/products/featured', undefined, signal).then((r) => r.data.map(available)),
  product: (codeOrSlug: string, signal?: AbortSignal) =>
    apiGet<Data<ProductDetail>>(`/products/${seg(codeOrSlug)}`, undefined, signal).then((r) => available(r.data)),
  variations: (codeOrSlug: string, signal?: AbortSignal) =>
    apiGet<Data<Variation[]>>(`/products/${seg(codeOrSlug)}/variations`, undefined, signal).then((r) => r.data.map(available)),
  categories: (signal?: AbortSignal) =>
    apiGet<Data<Category[]>>('/categories', undefined, signal).then((r) => r.data),
  tags: (signal?: AbortSignal) => apiGet<Data<Tag[]>>('/tags', undefined, signal).then((r) => r.data),
  lookup: (code: string, signal?: AbortSignal) =>
    apiGet<Data<LookupResult>>(`/lookup/${seg(code)}`, undefined, signal).then((r) => r.data),
}

// Categorías y tags cambian poco: se cachean largo para ahorrar rate limit.
export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => storeApi.categories(signal),
    staleTime: 30 * MINUTE,
  })

export const useTags = () =>
  useQuery({
    queryKey: ['tags'],
    queryFn: ({ signal }) => storeApi.tags(signal),
    staleTime: 30 * MINUTE,
  })

export const useProducts = (filters: ProductFilters, enabled = true) =>
  useQuery({
    queryKey: ['products', filters],
    queryFn: ({ signal }) => storeApi.products(filters, signal),
    staleTime: 2 * MINUTE,
    placeholderData: keepPreviousData,
    enabled,
  })

/** Tope de páginas de 50 que se piden para armar la lista completa de lo disponible (50 × 10 = 500 productos). */
const MAX_PAGES = 10

/** Todos los productos de un filtro (páginas de 50, en tandas de 6 para no saturar el límite de la API). */
async function fetchEvery(filters: ProductFilters, signal?: AbortSignal) {
  const base = { ...filters, page: 1, per_page: 50 }
  const first = await storeApi.products(base, signal)
  const pages = Array.from({ length: Math.min(first.meta.last_page, MAX_PAGES) - 1 }, (_, i) => i + 2)
  const all = [...first.data]
  for (let i = 0; i < pages.length; i += 6) {
    const batch = await Promise.all(pages.slice(i, i + 6).map((page) => storeApi.products({ ...base, page }, signal)))
    batch.forEach((r) => all.push(...r.data))
  }
  return all
}

/** Catálogo sin agotados: la API filtra y pagina (`in_stock=1`). */
export const useInStockProducts = (filters: ProductFilters, enabled: boolean) =>
  useProducts({ ...filters, ...ONLY_IN_STOCK }, enabled)

/**
 * Todo lo disponible del catálogo, de lo más reciente a lo más antiguo (`in_stock=1`, ~3 páginas de 50).
 * La portada arma sus secciones (series, materiales, categorías, top) a partir de esta lista.
 */
export function useAvailablePool() {
  return useQuery({
    queryKey: ['available-pool'],
    queryFn: ({ signal }) => fetchEvery({ sort: 'newest', ...ONLY_IN_STOCK }, signal).then((all) => all.filter((p) => p.in_stock)),
    staleTime: 5 * MINUTE,
  })
}

/** Ranking real de ventas. */
export const useTopSellers = (limit: number, days: number) =>
  useQuery({
    queryKey: ['top-sellers', limit, days],
    queryFn: ({ signal }) => storeApi.top(limit, days, signal),
    staleTime: 10 * MINUTE,
  })

export const useProduct = (slug: string) =>
  useQuery({
    queryKey: ['product', slug],
    queryFn: ({ signal }) => storeApi.product(slug, signal),
    staleTime: 2 * MINUTE,
  })

export const useVariations = (slug: string, enabled: boolean) =>
  useQuery({
    queryKey: ['variations', slug],
    queryFn: ({ signal }) => storeApi.variations(slug, signal),
    staleTime: 2 * MINUTE,
    enabled,
  })

export const useLookup = (code: string) =>
  useQuery({
    queryKey: ['lookup', code],
    queryFn: ({ signal }) => storeApi.lookup(code, signal),
    staleTime: 10 * MINUTE,
  })
