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
  Variation,
} from './types'

type Data<T> = { data: T }

const MINUTE = 60_000

/**
 * Stock: los agotados se muestran como "Agotado" y no se pueden agregar al carrito.
 * Con `true` todo se ofrece como disponible (tienda por pedido: la disponibilidad se confirma por WhatsApp).
 */
const SELL_WITHOUT_STOCK = false
const available = <T extends { in_stock: boolean }>(item: T): T =>
  SELL_WITHOUT_STOCK ? { ...item, in_stock: true } : item

export const storeApi = {
  products: (filters: ProductFilters, signal?: AbortSignal) =>
    apiGet<Paginated<ProductSummary>>('/products', { ...filters }, signal).then((r) => ({
      ...r,
      data: r.data.map(available),
    })),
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

/** Tope de páginas de 50 que se piden para armar el catálogo sin agotados (50 × 20 = 1000 productos). */
const MAX_PAGES = 20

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

/**
 * Catálogo sin agotados. La API no filtra por stock: se traen todas las páginas del filtro (mismo orden de la API),
 * se quitan los agotados y se pagina en el navegador, así cada página sale completa. Se guarda por filtro,
 * de modo que cambiar de página no vuelve a pedir nada.
 */
export function useInStockProducts(filters: ProductFilters, enabled: boolean) {
  const { page = 1, per_page = 24, ...rest } = filters
  return useQuery<ProductSummary[], Error, Paginated<ProductSummary>>({
    queryKey: ['products-in-stock', rest],
    queryFn: ({ signal }) => fetchEvery(rest, signal).then((all) => all.filter((p) => p.in_stock)),
    staleTime: 5 * MINUTE,
    placeholderData: keepPreviousData,
    enabled,
    select: (list): Paginated<ProductSummary> => {
      const lastPage = Math.max(1, Math.ceil(list.length / per_page))
      const current = Math.min(page, lastPage)
      return {
        data: list.slice((current - 1) * per_page, current * per_page),
        meta: { current_page: current, last_page: lastPage, per_page, total: list.length, currency: 'PEN' },
      }
    },
  })
}

/**
 * Todo lo disponible del catálogo, de lo más reciente a lo más antiguo. Es la misma consulta que el catálogo
 * sin agotados con su orden por defecto (`['products-in-stock', { sort: 'newest' }]`), así que la portada y
 * el catálogo comparten caché: lo que se descargó en una página ya está listo en la otra.
 */
export function useAvailablePool() {
  const filters: ProductFilters = { sort: 'newest' }
  return useQuery({
    queryKey: ['products-in-stock', filters],
    queryFn: ({ signal }) => fetchEvery(filters, signal).then((all) => all.filter((p) => p.in_stock)),
    staleTime: 5 * MINUTE,
  })
}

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
