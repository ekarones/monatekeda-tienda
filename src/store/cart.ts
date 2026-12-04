import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { config } from '../config'
import { formatMoney, formatPrice } from '../lib/format'
import { track, type GaItem } from '../lib/analytics'

export interface CartItem {
  /** `${productId}` o `${productId}:${variationId}` */
  key: string
  productId: number
  variationId: number | null
  slug: string
  code: string
  name: string
  /** Ej. "Talla: M · Color: Gris" */
  variantLabel: string | null
  price: number
  currency: string
  imageUrl: string | null
  /** Tope por stock (unidades en tienda). Sin valor = 99. */
  maxQty?: number
  quantity: number
}

type NewItem = Omit<CartItem, 'key' | 'quantity'>

interface CartState {
  items: CartItem[]
  add: (item: NewItem, quantity?: number) => void
  setQuantity: (key: string, quantity: number) => void
  remove: (key: string) => void
  clear: () => void
}

const MAX_QTY = 99

/** Cuántas unidades se pueden pedir de una línea: el stock, sin pasar de 99. */
export const lineMax = (i: { maxQty?: number }) => Math.max(1, Math.min(MAX_QTY, i.maxQty ?? MAX_QTY))

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item, quantity = 1) => {
        track('add_to_cart', {
          currency: item.currency,
          value: item.price * quantity,
          items: [{ ...gaItem(item), quantity }],
        })
        set((state) => {
          const key = item.variationId ? `${item.productId}:${item.variationId}` : String(item.productId)
          const existing = state.items.find((i) => i.key === key)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.key === key ? { ...i, ...item, quantity: Math.min(lineMax(item), i.quantity + quantity) } : i,
              ),
            }
          }
          return { items: [...state.items, { ...item, key, quantity: Math.min(lineMax(item), quantity) }] }
        })
      },
      setQuantity: (key, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.key !== key)
              : state.items.map((i) => (i.key === key ? { ...i, quantity: Math.min(lineMax(i), quantity) } : i)),
        })),
      remove: (key) => set((state) => ({ items: state.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'mona-cart',
      version: 1,
      // localStorage puede fallar (modo privado, bloqueado): zustand cae a memoria.
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

/** Línea del carrito en el formato de comercio electrónico de GA4. */
export const gaItem = (i: Omit<CartItem, 'key' | 'quantity'> & { quantity?: number }): GaItem => ({
  item_id: i.code,
  item_name: i.name,
  ...(i.variantLabel ? { item_variant: i.variantLabel } : {}),
  price: i.price,
  ...(i.quantity ? { quantity: i.quantity } : {}),
})

/** Datos del pedido para Analytics (valor total y piezas). */
export const gaOrder = (items: CartItem[]) => ({
  currency: items[0]?.currency ?? 'PEN',
  value: cartTotal(items),
  items: items.map(gaItem),
})

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.quantity, 0)
export const cartTotal = (items: CartItem[]) => items.reduce((n, i) => n + i.price * i.quantity, 0)

/** Mensaje del pedido tal como llega al WhatsApp de la tienda (texto plano con *negritas* de WhatsApp). */
export function buildOrderMessage(items: CartItem[]) {
  const currency = items[0]?.currency ?? 'PEN'
  const count = cartCount(items)
  const lines = items.map((i) => {
    const variant = i.variantLabel ? ` (${i.variantLabel})` : ''
    return `• ${i.quantity} x ${i.name}${variant}\n   Cód. ${i.code} · ${formatPrice(i.price * i.quantity, i.currency)}`
  })
  // Piezas sin precio en el catálogo: el total no las incluye y se avisa
  const pending = items.some((i) => !(i.price > 0)) ? ' + piezas con precio a consultar' : ''
  return [
    `¡Hola ${config.storeName}! Quiero hacer este pedido:`,
    '',
    ...lines,
    '',
    `*Total: ${formatMoney(cartTotal(items), currency)}*${pending} (${count} ${count === 1 ? 'pieza' : 'piezas'})`,
  ].join('\n')
}

export function buildWhatsAppUrl(items: CartItem[]) {
  return `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(buildOrderMessage(items))}`
}
