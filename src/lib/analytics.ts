import { config } from '../config'

/**
 * Google Analytics 4 (gtag.js) con consentimiento previo.
 *
 * - Sin `gaMeasurementId` en config.js no se carga nada.
 * - No mide en la vista previa (GitHub Pages) ni en desarrollo (localhost / red local), para no mezclar
 *   visitas de prueba con las reales. Para probar en local: abrir cualquier página con `?ga_test=1`.
 * - El script de Google se descarga recién cuando la persona acepta en el aviso de cookies.
 */

type Params = Record<string, unknown>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export type Consent = 'granted' | 'denied' | null

const STORAGE_KEY = 'mona-consent'
const id = config.analytics.gaId
const testing = typeof location !== 'undefined' && new URLSearchParams(location.search).has('ga_test')
const previewHost = typeof location !== 'undefined' && /^(localhost|127\.|192\.168\.|10\.)|\.github\.io$/.test(location.hostname)

/** ¿Hay Analytics configurado para este sitio? (Si no, tampoco se muestra el aviso de cookies.) */
export const analyticsEnabled = Boolean(id) && (!previewHost || testing)

// --- Consentimiento (guardado en el navegador) ----------------------------------------------------

function readConsent(): Consent {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

let consent: Consent = analyticsEnabled ? readConsent() : null
/** El aviso se volvió a abrir desde "Preferencias de cookies" */
let reopened = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const consentStore = {
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  /** Mostrar el aviso: falta decidir o se pidió cambiar la elección. */
  showBanner: () => analyticsEnabled && (consent === null || reopened),
  current: () => consent,
}

export function setConsent(value: 'granted' | 'denied') {
  consent = value
  reopened = false
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Modo privado: la elección dura solo esta visita
  }
  if (value === 'granted') {
    load()
    pageView()
  } else {
    revoke()
  }
  emit()
}

/** Vuelve a mostrar el aviso (enlace "Preferencias de cookies" del pie). */
export function openConsent() {
  reopened = true
  emit()
}

// --- Carga de Google Analytics --------------------------------------------------------------------

let loaded = false

function load() {
  if (loaded || !analyticsEnabled) return
  loaded = true
  ;(window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = false
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag.js necesita el objeto `arguments`, no un array
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('js', new Date())
  // Las páginas se cuentan a mano (la tienda cambia de página sin recargar)
  window.gtag('config', id, { send_page_view: false, ...(testing ? { debug_mode: true } : {}) })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(s)
}

/** Rechazo después de haber aceptado: se apaga la medición y se borran las cookies de Analytics. */
function revoke() {
  ;(window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = true
  const host = location.hostname
  const domains = ['', host, `.${host}`, `.${host.replace(/^www\./, '')}`]
  document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((name) => name === '_ga' || name.startsWith('_ga_'))
    .forEach((name) =>
      domains.forEach((d) => {
        document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`
      }),
    )
}

if (consent === 'granted') load()

// --- Eventos --------------------------------------------------------------------------------------

export function track(name: string, params: Params = {}) {
  if (!loaded || consent !== 'granted' || !window.gtag) return
  window.gtag('event', name, params)
}

let lastPage = ''
/** Último evento de `trackOnce`; se reinicia con cada página nueva. */
let lastOnce = ''

/** Visita a la página actual. La misma dirección dos veces seguidas cuenta una sola vez (ej. aceptar justo al cargar). */
export function pageView() {
  if (!loaded || consent !== 'granted' || location.href === lastPage) return
  lastPage = location.href
  lastOnce = ''
  track('page_view', { page_location: location.href, page_title: document.title })
}

/** Evento que se cuenta una sola vez por página y `key` (React monta dos veces en desarrollo). */
export function trackOnce(key: string, name: string, params: Params = {}) {
  if (!loaded || consent !== 'granted' || lastOnce === `${name}:${key}`) return
  lastOnce = `${name}:${key}`
  track(name, params)
}

/** Producto en el formato de comercio electrónico de GA4. */
export interface GaItem {
  item_id: string
  item_name: string
  item_category?: string
  item_variant?: string
  price?: number
  quantity?: number
}

/**
 * Clics en enlaces de contacto, en cualquier parte de la web: WhatsApp, "Cómo llegar" (Google Maps)
 * y redes sociales. Los enlaces con `data-ga="skip"` se miden por su cuenta (ej. el pedido del carrito).
 */
export function trackOutboundClicks() {
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!a || a.dataset.ga === 'skip') return
    const href = a.href
    const where = location.pathname
    if (/wa\.me|whatsapp\.com/.test(href)) track('contact_whatsapp', { link_location: where })
    else if (/google\.[a-z.]+\/maps|maps\.google|goo\.gl\/maps|maps\.app\.goo\.gl/.test(href))
      track('como_llegar', { link_location: where })
    else {
      const network = /instagram\.com/.test(href)
        ? 'instagram'
        : /facebook\.com/.test(href)
          ? 'facebook'
          : /tiktok\.com/.test(href)
            ? 'tiktok'
            : null
      if (network) track('social_click', { network, link_location: where })
    }
  }
  document.addEventListener('click', onClick, { capture: true })
  return () => document.removeEventListener('click', onClick, { capture: true })
}
