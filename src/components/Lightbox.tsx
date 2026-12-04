import { useEffect, useRef, useState } from 'react'

interface Props {
  images: string[]
  start: number
  alt: string
  /** Al cerrar devuelve la foto en la que quedó la persona. */
  onClose: (index: number) => void
}

const ZOOM = 2.5

const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

const roundBtn =
  'flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white'

/**
 * Visor a pantalla completa de las fotos del producto.
 * <dialog> nativo: atrapa el foco, cierra con Esc y devuelve el foco al botón que lo abrió.
 * Tocar o hacer clic en la foto la acerca (×2,5) en ese punto; mover el mouse o el dedo recorre la foto.
 */
export function Lightbox({ images, start, alt, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(start)
  const [zoomed, setZoomed] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const many = images.length > 1

  useEffect(() => {
    const dialog = ref.current
    // El visor se desmonta al cerrar: el foco se devuelve a mano al botón que lo abrió
    const trigger = document.activeElement as HTMLElement | null
    dialog?.showModal()
    // Sin scroll de la página de fondo mientras el visor está abierto
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = prev
      dialog?.close()
      trigger?.focus({ preventScroll: true })
    }
  }, [])

  const go = (step: number) => {
    setZoomed(false)
    setIndex((i) => (i + step + images.length) % images.length)
  }

  const pointAt = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))
    setOrigin(`${x}% ${y}%`)
  }

  return (
    <dialog
      ref={ref}
      aria-label={`Fotos de ${alt}`}
      onCancel={(e) => {
        e.preventDefault()
        onClose(index)
      }}
      onKeyDown={(e) => {
        if (!many) return
        if (e.key === 'ArrowLeft') go(-1)
        if (e.key === 'ArrowRight') go(1)
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black/85 p-0 text-white backdrop-blur-sm backdrop:bg-transparent"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-6">
          <p className="tnum text-[0.875rem] text-white/75" aria-live="polite">
            {many ? `${index + 1} / ${images.length}` : ''}
          </p>
          <button type="button" onClick={() => onClose(index)} aria-label="Cerrar" className={roundBtn} autoFocus>
            <Icon d="M6 6l12 12M18 6 6 18" />
          </button>
        </div>

        <div
          className="relative min-h-0 flex-1 overflow-hidden"
          onPointerDown={(e) => {
            if (e.pointerType !== 'mouse') swipe.current = { x: e.clientX, y: e.clientY }
          }}
          onPointerUp={(e) => {
            const s = swipe.current
            swipe.current = null
            // Deslizar de lado cambia de foto (solo sin zoom, para no pelear con el recorrido)
            if (!s || zoomed || !many) return
            const dx = e.clientX - s.x
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1)
          }}
        >
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            onPointerMove={(e) => zoomed && pointAt(e)}
            onPointerDown={(e) => !zoomed && pointAt(e)}
            aria-label={zoomed ? 'Alejar la foto' : 'Acercar la foto'}
            className={`flex h-full w-full touch-pinch-zoom items-center justify-center p-4 sm:p-8 ${
              zoomed ? 'cursor-zoom-out touch-none' : 'cursor-zoom-in'
            }`}
          >
            <img
              key={images[index]}
              src={images[index]}
              alt={many ? `${alt}, foto ${index + 1} de ${images.length}` : alt}
              draggable={false}
              className="fade-in max-h-full max-w-full rounded-lg object-contain transition-transform duration-300 ease-out-expo select-none"
              style={{ transform: zoomed ? `scale(${ZOOM})` : undefined, transformOrigin: origin }}
            />
          </button>

          {many && !zoomed && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Foto anterior" className={`${roundBtn} absolute top-1/2 left-3 -translate-y-1/2 sm:left-6`}>
                <Icon d="M15 5l-7 7 7 7" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Foto siguiente" className={`${roundBtn} absolute top-1/2 right-3 -translate-y-1/2 sm:right-6`}>
                <Icon d="M9 5l7 7-7 7" />
              </button>
            </>
          )}
        </div>

        <p className="px-4 pt-2 pb-5 text-center text-[0.8125rem] text-white/60">
          {zoomed ? 'Mueve para recorrer la foto · toca para alejar' : 'Toca la foto para acercarla'}
        </p>
      </div>
    </dialog>
  )
}
