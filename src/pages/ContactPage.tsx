import { Link } from 'react-router'
import { SocialLinks } from '../components/HeroExtras'
import { config } from '../config'
import { usePageMeta } from '../lib/usePageMeta'

/** Contacto: WhatsApp y redes configurados en config.js. Sin datos inventados. */
export function ContactPage() {
  usePageMeta(
    'Contacto',
    `Escríbenos por WhatsApp${config.legal.address ? ` o visítanos en ${config.legal.address}` : ''}.`,
  )
  const wa = config.whatsappNumber
    ? `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(`¡Hola ${config.storeName}! Tengo una consulta.`)}`
    : ''

  return (
    <div className="mx-auto max-w-[44rem] py-4">
      <h1 className="text-[clamp(2.75rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.04em]">
        <span className="block font-light text-brand-muted">Hablemos</span>
        <span className="block font-bold text-brand-700">por WhatsApp.</span>
      </h1>
      <p className="mt-6 max-w-[34rem] text-[1.125rem] leading-relaxed text-ink-2">
        Escríbenos para consultar disponibilidad, precios o hacer tu pedido. También puedes seguirnos en redes.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <section className="rounded-3xl bg-surface p-6 shadow-[0_24px_50px_-34px_rgb(23_22_43/0.45)]">
          <h2 className="text-[1.25rem] font-semibold tracking-[-0.02em] text-ink">WhatsApp</h2>
          <p className="mt-1 text-[0.9375rem] text-ink-3">Respuesta directa de la tienda.</p>
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn--lg btn--pill mt-5 px-6">
              Escribir por WhatsApp
            </a>
          ) : (
            <p className="mt-5 text-[0.9375rem] text-ink-2">Muy pronto podrás escribirnos por aquí.</p>
          )}
        </section>
        <section className="rounded-3xl bg-surface p-6 shadow-[0_24px_50px_-34px_rgb(23_22_43/0.45)]">
          <h2 className="text-[1.25rem] font-semibold tracking-[-0.02em] text-ink">Redes sociales</h2>
          <p className="mt-1 text-[0.9375rem] text-ink-3">Novedades y piezas nuevas.</p>
          <SocialLinks className="mt-5" />
        </section>
      </div>

      {config.legal.address && <Visit address={config.legal.address} />}

      <Link to="/productos" className="mt-10 inline-block text-[0.9375rem] font-medium text-brand-700 hover:underline">
        Ver el catálogo →
      </Link>
    </div>
  )
}

/** Dirección del local con mapa (Google Maps embebido, sin clave de API) y enlace para llegar. */
function Visit({ address }: { address: string }) {
  // Para el mapa basta la calle y el distrito: el resto (interior, urbanización) confunde la búsqueda
  const query = 'Indian Market, Av. Petit Thouars 5321, Miraflores, Lima, Perú'
  const embed = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=17&hl=es&output=embed`
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`
  const [place, ...rest] = address.split(',')
  return (
    <section
      aria-labelledby="visitanos"
      className="mt-4 overflow-hidden rounded-3xl bg-surface shadow-[0_24px_50px_-34px_rgb(23_22_43/0.45)]"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 p-6">
        <div className="min-w-0">
          <h2 id="visitanos" className="text-[1.25rem] font-semibold tracking-[-0.02em] text-ink">
            Visítanos
          </h2>
          <address className="mt-1 max-w-[30rem] text-[0.9375rem] leading-relaxed text-ink-2 not-italic">
            <span className="font-semibold text-ink">{place.trim()}</span>
            {rest.length > 0 && <>, {rest.join(',').trim()}</>}
          </address>
        </div>
        <a href={directions} target="_blank" rel="noopener noreferrer" className="btn btn--pill px-5">
          Cómo llegar
          <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden="true">
            <path d="M3 8h10m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
      <iframe
        title={`Mapa: ${address}`}
        src={embed}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-[20rem] w-full border-0 bg-sunk sm:h-[24rem]"
      />
    </section>
  )
}
