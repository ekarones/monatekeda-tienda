/** Desde cuántas unidades se avisa "quedan pocas". */
export const LOW_STOCK = 3

/** Aviso corto de stock bajo para la tarjeta ("Última pieza", "Quedan 2"); `null` si no hace falta. */
export function lowStockNote(stock: number) {
  if (!Number.isFinite(stock) || stock <= 0 || stock > LOW_STOCK) return null
  return stock === 1 ? 'Última pieza' : `Quedan ${stock}`
}

/** Línea de disponibilidad de la ficha. */
export function stockLine(stock: number) {
  if (!Number.isFinite(stock)) return 'Disponible'
  if (stock === 1) return 'Disponible · ¡Última pieza!'
  if (stock <= LOW_STOCK) return `Disponible · ¡Solo quedan ${stock}!`
  return `Disponible · ${stock} en tienda`
}
