import { useEffect } from 'react'
import { config } from '../config'

const DEFAULT_TITLE = `${config.storeName} — Hecho a mano en el Perú`
const DEFAULT_DESCRIPTION =
  'Artesanía peruana hecha a mano: platería, alpaca, textiles y cerámica de artesanos de Lima y Puno. Pide por WhatsApp.'

function setMeta(selector: string, attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = value
}

/**
 * Título de la pestaña y descripción de la página: "Torito de Pucará · Monatekeda".
 * Sin título, se usa el de la portada. Al salir de la página se restaura lo por defecto.
 * (Google ejecuta JavaScript y lee estos valores; WhatsApp y Facebook usan los de index.html.)
 */
export function usePageMeta(title?: string | null, description?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · ${config.storeName}` : DEFAULT_TITLE
    // Sin emojis ni marcas de markdown: en Google se ven como ruido
    const desc =
      (description ?? '')
        .replace(/\p{Extended_Pictographic}|️|‍|[*_#>`]/gu, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 160) || DEFAULT_DESCRIPTION
    setMeta('meta[name="description"]', 'name', 'description', desc)
    return () => {
      document.title = DEFAULT_TITLE
      setMeta('meta[name="description"]', 'name', 'description', DEFAULT_DESCRIPTION)
    }
  }, [title, description])
}
