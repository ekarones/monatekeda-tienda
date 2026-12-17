import type { ProductSummary } from '../api/types'
import { config } from '../config'
import { cleanName, formatPriceRange } from './format'

export interface Shareable {
  slug: string
  code: string
  /** Nombre ya limpio (`cleanName`). */
  name: string
  /** Precio ya formateado; vacío = no se menciona. */
  price?: string
  /** Variación elegida: el enlace abre la ficha con ella seleccionada (`?v=`). */
  variation?: { id: number; label: string } | null
}

/** Datos para compartir un producto tal como se ve en una tarjeta. */
export const toShare = (p: ProductSummary): Shareable => ({
  slug: p.slug,
  code: p.code,
  name: cleanName(p.name),
  price: p.price_range.min > 0 ? formatPriceRange(p.price_range, p.currency) : '',
})

/** Enlace absoluto a la ficha (respeta la carpeta donde está publicada la tienda). */
export function shareUrl(p: Shareable) {
  const url = new URL(`${import.meta.env.BASE_URL}producto/${encodeURIComponent(p.slug)}`, location.origin)
  if (p.variation) url.searchParams.set('v', String(p.variation.id))
  return url.toString()
}

export function shareText(p: Shareable) {
  const variant = p.variation ? ` (${p.variation.label})` : ''
  const price = p.price ? ` · ${p.price}` : ''
  return `Mira esta pieza de ${config.storeName}: ${p.name}${variant}${price}`
}

/** En celulares y tabletas se usa el menú de compartir del propio teléfono. */
export const hasNativeShare = () =>
  typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches

/** Copia al portapapeles; con respaldo para navegadores sin permiso o sin https. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.readOnly = true
    area.style.cssText = 'position:fixed;top:0;opacity:0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}
