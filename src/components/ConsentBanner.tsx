import { useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import { consentStore, setConsent } from '../lib/analytics'

/**
 * Aviso de cookies de analítica. Aceptar y Rechazar pesan lo mismo; mientras no se elija,
 * Google Analytics no se carga. Se puede volver a abrir desde "Preferencias de cookies" del pie.
 */
export function ConsentBanner() {
  const show = useSyncExternalStore(consentStore.subscribe, consentStore.showBanner, () => false)
  if (!show) return null

  return (
    <section
      aria-label="Aviso de cookies"
      className="fade-in fixed inset-x-3 bottom-3 z-50 rounded-[1.25rem] bg-surface p-4 shadow-[0_24px_60px_-20px_rgb(23_22_43/0.55)] ring-1 ring-ink/8 print:hidden sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-[25rem] sm:p-5"
    >
      <p className="text-[1rem] font-semibold tracking-[-0.01em] text-ink">¿Nos ayudas a mejorar la tienda?</p>
      <p className="mt-1.5 text-[0.875rem] leading-relaxed text-ink-2">
        Con tu permiso usamos cookies de Google Analytics para saber qué piezas se miran más y cómo llegas a la
        tienda. No vemos quién eres ni las usamos para publicidad.{' '}
        <Link to="/politica-de-privacidad#cookies" className="font-medium text-brand-700 underline underline-offset-2">
          Más información
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setConsent('denied')} className="btn btn--pill btn--ghost justify-center">
          Rechazar
        </button>
        <button type="button" onClick={() => setConsent('granted')} className="btn btn--pill justify-center">
          Aceptar
        </button>
      </div>
    </section>
  )
}
