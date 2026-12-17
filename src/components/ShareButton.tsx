import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { track } from '../lib/analytics'
import { copyText, hasNativeShare, shareText, shareUrl, type Shareable } from '../lib/share'
import { WhatsAppGlyph } from './HeroExtras'

const MENU_WIDTH = 224
const MENU_HEIGHT = 144
const GAP = 8

const LOOK = {
  /** Sobre la foto de una tarjeta */
  photo:
    'h-10 w-10 bg-surface/95 text-ink shadow-[0_10px_22px_-12px_rgb(23_22_43/0.55)] hover:bg-ink hover:text-white',
  /** Dentro de una fila */
  row: 'h-10 w-10 text-ink-3 hover:bg-sunk hover:text-ink',
  /** Con texto, en la ficha del producto */
  label:
    'h-11 gap-2 px-4 text-[0.9375rem] font-medium text-ink shadow-[inset_0_0_0_1px_var(--color-line-strong)] hover:bg-surface hover:shadow-[inset_0_0_0_1px_var(--color-ink)]',
}

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="18" cy="5.5" r="2.6" />
    <circle cx="6" cy="12" r="2.6" />
    <circle cx="18" cy="18.5" r="2.6" />
    <path d="m8.3 10.8 7.4-4.1M8.3 13.2l7.4 4.1" />
  </svg>
)

const item =
  'flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[0.9375rem] font-medium text-ink transition-colors hover:bg-sunk'

/**
 * Compartir un producto (o la variación elegida). En el celular abre el menú del teléfono;
 * en computadora, o si el navegador no lo tiene, un menú con WhatsApp, Facebook y copiar enlace.
 */
export function ShareButton({
  product,
  look = 'photo',
  className = '',
}: {
  product: Shareable
  look?: keyof typeof LOOK
  className?: string
}) {
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<{ left: number; top: number } | null>(null)
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle')
  const open = at !== null

  const sent = (method: string) => track('share', { method, content_type: 'product', item_id: product.code })

  const openMenu = () => {
    const r = button.current!.getBoundingClientRect()
    // En la ficha se alinea con el inicio del botón para no tapar la foto
    const left = Math.min(Math.max(GAP, look === 'label' ? r.left : r.right - MENU_WIDTH), window.innerWidth - MENU_WIDTH - GAP)
    const below = r.bottom + GAP
    // Sin espacio abajo, se abre hacia arriba
    const top = below + MENU_HEIGHT > window.innerHeight ? Math.max(GAP, r.top - GAP - MENU_HEIGHT) : below
    setCopy('idle')
    setAt({ left, top })
  }

  const onClick = async () => {
    if (open) return setAt(null)
    if (!hasNativeShare()) return openMenu()
    try {
      await navigator.share({ title: product.name, text: shareText(product), url: shareUrl(product) })
      sent('native')
    } catch (e) {
      // Cerrar el menú del teléfono no es un error
      if ((e as Error).name !== 'AbortError') openMenu()
    }
  }

  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true })
    const close = () => setAt(null)
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node
      if (!menu.current?.contains(t) && !button.current?.contains(t)) close()
    }
    const onKey = (e: KeyboardEvent) => {
      // El menú vive al final de la página: Esc y Tab devuelven el foco al botón
      if (e.key !== 'Escape' && e.key !== 'Tab') return
      const items = [...(menu.current?.querySelectorAll<HTMLElement>('a, button') ?? [])]
      const edge = e.shiftKey ? items[0] : items[items.length - 1]
      if (e.key === 'Tab' && document.activeElement !== edge) return
      e.preventDefault()
      close()
      button.current?.focus({ preventScroll: true })
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', close, { passive: true })
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', close)
      window.removeEventListener('resize', close)
    }
  }, [open])

  // "Enlace copiado" se lee un momento y el menú se cierra solo
  useEffect(() => {
    if (copy !== 'done') return
    const t = setTimeout(() => {
      setAt(null)
      button.current?.focus({ preventScroll: true })
    }, 1400)
    return () => clearTimeout(t)
  }, [copy])

  const what = product.variation ? `${product.name}, ${product.variation.label}` : product.name
  const leave = (method: string) => () => {
    sent(method)
    setAt(null)
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={onClick}
        aria-label={`Compartir ${what}`}
        aria-expanded={open}
        title="Compartir"
        className={`flex shrink-0 items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-300 ease-out-expo print:hidden ${LOOK[look]} ${className}`}
      >
        <ShareIcon />
        {look === 'label' && 'Compartir'}
      </button>
      {at &&
        createPortal(
          <div
            ref={menu}
            role="group"
            aria-label={`Compartir ${what}`}
            style={{ left: at.left, top: at.top, width: MENU_WIDTH }}
            className="fade-in fixed z-50 rounded-[1.125rem] bg-surface p-1.5 shadow-[0_24px_50px_-18px_rgb(23_22_43/0.5)] ring-1 ring-ink/8"
          >
            {/* data-ga="skip": se mide como "share", no como contacto ni visita a redes */}
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText(product)}\n${shareUrl(product)}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              data-ga="skip"
              onClick={leave('whatsapp')}
              className={item}
            >
              <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" className="text-[#128c4a]">
                <WhatsAppGlyph />
              </svg>
              WhatsApp
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl(product))}`}
              target="_blank"
              rel="noopener noreferrer"
              data-ga="skip"
              onClick={leave('facebook')}
              className={item}
            >
              <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" className="text-[#1877f2]">
                <path
                  d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"
                  fill="currentColor"
                />
              </svg>
              Facebook
            </a>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(shareUrl(product))
                if (ok) sent('copy_link')
                setCopy(ok ? 'done' : 'failed')
              }}
              className={item}
            >
              <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={copy === 'done' ? 'text-[#1f8a4c]' : 'text-ink-2'}>
                {copy === 'done' ? (
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                ) : (
                  <path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" />
                )}
              </svg>
              <span aria-live="polite">
                {copy === 'done' ? 'Enlace copiado' : copy === 'failed' ? 'No se pudo copiar' : 'Copiar enlace'}
              </span>
            </button>
          </div>,
          document.body,
        )}
    </>
  )
}
