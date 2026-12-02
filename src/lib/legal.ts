import { config } from '../config'

/** Páginas legales, en el orden en que aparecen en la navegación y el footer. */
export const LEGAL_LINKS = [
  { to: '/libro-de-reclamaciones', label: 'Libro de Reclamaciones' },
  { to: '/terminos-y-condiciones', label: 'Términos y condiciones' },
  { to: '/politica-de-privacidad', label: 'Política de privacidad' },
  { to: '/cambios-y-devoluciones', label: 'Cambios y devoluciones' },
]

/** "Monatekeda S.A.C., con RUC 20…" — o el nombre de la tienda mientras no se completen los datos. */
export function businessName() {
  const { name, ruc } = config.legal
  const who = name || config.storeName
  return ruc ? `${who}, con RUC ${ruc}` : who
}
