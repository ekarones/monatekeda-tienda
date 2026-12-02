import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { config } from '../config'
import { LEGAL_LINKS } from '../lib/legal'
import { usePageMeta } from '../lib/usePageMeta'

/** Cómo contactar a la tienda para temas legales: correo si existe, si no WhatsApp. */
export function ContactChannels() {
  const { email } = config.legal
  const phone = config.whatsappNumber.replace(/^(\d{2})(\d{3})(\d{3})(\d{3})$/, '+$1 $2 $3 $4')
  return (
    <>
      {email && (
        <>
          el correo{' '}
          <a href={`mailto:${email}`} className="font-medium text-brand-700 underline underline-offset-4">
            {email}
          </a>
          {config.whatsappNumber ? ' o ' : ''}
        </>
      )}
      {config.whatsappNumber && (
        <>
          WhatsApp{' '}
          <a
            href={`https://wa.me/${config.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="tnum font-medium text-brand-700 underline underline-offset-4"
          >
            {phone}
          </a>
        </>
      )}
    </>
  )
}

export interface LegalSection {
  id: string
  title: string
  body: ReactNode
}

interface Props {
  /** Título en dos tonos: [ligero, negrita] */
  title: [string, string]
  updated: string
  intro?: ReactNode
  sections?: LegalSection[]
  /** Contenido libre debajo de la introducción (p. ej. el formulario del libro) */
  children?: ReactNode
  /** Ancho del cuerpo: los textos legales se leen mejor angostos */
  wide?: boolean
}

/**
 * Documento legal: título, fecha, pestañas entre las páginas legales, índice lateral (lg) y secciones numeradas.
 * Modo lectura: una columna de ~68 caracteres, sin adornos.
 */
export function LegalDoc({ title, updated, intro, sections = [], children, wide = false }: Props) {
  usePageMeta(`${title[0]} ${title[1]}`, `${title[0]} ${title[1]} de ${config.storeName}.`)
  return (
    <article className="pb-8">
      <header className="print:hidden">
        <nav aria-label="Páginas legales" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex w-max gap-2">
            {LEGAL_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  className={({ isActive }) =>
                    `inline-flex h-10 items-center rounded-full px-4 text-[0.875rem] font-medium whitespace-nowrap transition-colors ${
                      isActive ? 'bg-ink text-white' : 'bg-surface text-ink-2 hover:text-brand-700'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <h1 className="mt-10 text-[clamp(2.5rem,5.5vw,4.25rem)] leading-[0.98] tracking-[-0.04em] print:mt-0 print:text-[1.75rem]">
        <span className="block font-light text-brand-muted print:inline">{title[0]} </span>
        <span className="block font-bold text-brand-700 print:inline">{title[1]}</span>
      </h1>
      <p className="mt-4 text-[0.875rem] text-ink-3 print:hidden">Última actualización: {updated}</p>

      <div className={`mt-10 grid gap-10 ${sections.length ? 'lg:grid-cols-[14rem_1fr] lg:gap-16' : ''}`}>
        {sections.length > 0 && (
          <nav aria-label="En esta página" className="hidden lg:block print:hidden">
            <div className="sticky top-28">
              <p className="text-[0.8125rem] font-semibold text-ink">En esta página</p>
              <ol className="mt-3 space-y-1 border-l border-line">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="-ml-px block border-l border-transparent py-1 pl-4 text-[0.875rem] leading-snug text-ink-3 transition-colors hover:border-brand-600 hover:text-brand-700"
                    >
                      {i + 1}. {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
        )}

        <div className={`min-w-0 ${wide ? '' : 'max-w-[44rem]'}`}>
          {intro && <div className="legal-prose text-[1.125rem] leading-relaxed text-ink-2">{intro}</div>}
          {children}
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`} className="mt-12 scroll-mt-28 first:mt-0">
              <h2 id={`${s.id}-t`} className="text-[1.375rem] font-semibold tracking-[-0.02em] text-ink">
                <span className="tnum mr-2 text-brand-700">{i + 1}.</span>
                {s.title}
              </h2>
              <div className="legal-prose mt-4 text-[1rem] leading-relaxed text-ink-2">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </article>
  )
}
