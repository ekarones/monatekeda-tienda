import { useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { WhatsAppGlyph } from '../components/HeroExtras'
import { LegalDoc } from '../components/LegalDoc'
import { config } from '../config'
import { usePageMeta } from '../lib/usePageMeta'

/*
 * Libro de Reclamaciones virtual (Código de Protección y Defensa del Consumidor, Ley N.º 29571, y su reglamento).
 * La tienda no tiene servidor propio: la hoja se arma en el navegador con un código único y el cliente la envía
 * por correo (con copia para sí mismo) o por WhatsApp, y puede imprimirla o guardarla como PDF.
 */

type DocType = 'DNI' | 'CE' | 'Pasaporte' | 'RUC'

interface Sheet {
  name: string
  docType: DocType
  docNumber: string
  address: string
  phone: string
  email: string
  minor: boolean
  guardian: string
  itemType: 'Producto' | 'Servicio'
  amount: string
  order: string
  itemDescription: string
  kind: 'Reclamo' | 'Queja'
  detail: string
  request: string
  accept: boolean
}

const EMPTY: Sheet = {
  name: '',
  docType: 'DNI',
  docNumber: '',
  address: '',
  phone: '',
  email: '',
  minor: false,
  guardian: '',
  itemType: 'Producto',
  amount: '',
  order: '',
  itemDescription: '',
  kind: 'Reclamo',
  detail: '',
  request: '',
  accept: false,
}

const KINDS = {
  Reclamo: 'Disconformidad relacionada con los productos o servicios.',
  Queja: 'Disconformidad no relacionada con los productos o servicios, o malestar o descontento respecto a la atención al público.',
} as const

const DOC_PATTERN: Record<DocType, RegExp> = {
  DNI: /^\d{8}$/,
  CE: /^[A-Za-z0-9]{6,12}$/,
  Pasaporte: /^[A-Za-z0-9]{6,12}$/,
  RUC: /^(10|15|17|20)\d{9}$/,
}

type Errors = Partial<Record<keyof Sheet, string>>

function validate(s: Sheet): Errors {
  const e: Errors = {}
  const req = (k: keyof Sheet, msg: string) => {
    if (!String(s[k]).trim()) e[k] = msg
  }
  req('name', 'Escribe tus nombres y apellidos.')
  req('docNumber', 'Escribe el número de tu documento.')
  if (!e.docNumber && !DOC_PATTERN[s.docType].test(s.docNumber.trim()))
    e.docNumber =
      s.docType === 'DNI' ? 'El DNI tiene 8 dígitos.' : s.docType === 'RUC' ? 'El RUC tiene 11 dígitos.' : 'Revisa el número.'
  // Mismo orden que el formulario: el foco va al primer campo con error
  req('phone', 'Escribe un teléfono de contacto.')
  if (!e.phone && s.phone.replace(/\D/g, '').length < 6) e.phone = 'Revisa el número de teléfono.'
  req('address', 'Escribe tu domicilio.')
  req('email', 'Escribe tu correo: ahí recibirás la respuesta.')
  if (!e.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email.trim())) e.email = 'Revisa el correo.'
  if (s.minor) req('guardian', 'Escribe el nombre de tu padre, madre o apoderado.')
  req('itemDescription', 'Describe el producto o servicio.')
  if (s.amount.trim() && !/^\d+([.,]\d{1,2})?$/.test(s.amount.trim())) e.amount = 'Escribe solo el monto, p. ej. 45.90'
  req('detail', 'Cuéntanos qué pasó.')
  req('request', 'Indica qué solicitas.')
  if (!s.accept) e.accept = 'Debes aceptar para registrar la hoja.'
  return e
}

/** Código único de la hoja: LR-AAAAMMDD-XXXX (fecha de Lima + sufijo aleatorio). */
function newCode(d: Date) {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(d).replace(/-/g, '')
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(3)))
    .map((b) => b.toString(36).padStart(2, '0'))
    .join('')
    .slice(0, 5)
    .toUpperCase()
  return `LR-${ymd}-${rand}`
}

const limaDate = (d: Date) =>
  new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', dateStyle: 'long', timeStyle: 'short' }).format(d)

function provider() {
  const { name, ruc, address } = config.legal
  return { name: name || config.storeName, ruc, address }
}

/** La hoja en texto plano: para el correo y WhatsApp. */
function sheetText(s: Sheet, code: string, date: string) {
  const p = provider()
  const lines = [
    `LIBRO DE RECLAMACIONES — HOJA DE ${s.kind.toUpperCase()}`,
    `Código: ${code}`,
    `Fecha: ${date}`,
    '',
    `Proveedor: ${p.name}${p.ruc ? ` · RUC ${p.ruc}` : ''}`,
    p.address ? `Domicilio: ${p.address}` : '',
    '',
    '1. CONSUMIDOR',
    `Nombre: ${s.name}`,
    `${s.docType}: ${s.docNumber}`,
    `Domicilio: ${s.address}`,
    `Teléfono: ${s.phone}`,
    `Correo: ${s.email}`,
    s.minor ? `Menor de edad. Padre, madre o apoderado: ${s.guardian}` : '',
    '',
    '2. BIEN CONTRATADO',
    `Tipo: ${s.itemType}`,
    s.amount ? `Monto reclamado: S/ ${s.amount.replace(',', '.')}` : '',
    s.order ? `Pedido: ${s.order}` : '',
    `Descripción: ${s.itemDescription}`,
    '',
    `3. DETALLE DEL ${s.kind.toUpperCase()}`,
    s.detail,
    '',
    'Pedido del consumidor:',
    s.request,
  ]
  return lines.filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n')
}

/* --------------------------------- campos -------------------------------- */

const inputCls =
  'mt-1.5 block w-full rounded-xl border-0 bg-ground px-4 py-3 text-[1rem] text-ink shadow-[inset_0_0_0_1px_var(--color-line)] transition-shadow outline-none placeholder:text-ink-3/70 focus:bg-surface focus:shadow-[inset_0_0_0_2px_var(--color-brand-600)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--color-brand-600)]'

function Field({
  label,
  hint,
  error,
  optional,
  children,
  id,
  className = '',
}: {
  label: string
  hint?: string
  error?: string
  optional?: boolean
  children: ReactNode
  id: string
  className?: string
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[0.9375rem] font-medium text-ink">
        {label}
        {optional && <span className="font-normal text-ink-3"> (opcional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-[0.8125rem] text-ink-3">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-[0.875rem] font-medium text-brand-700">
          {error}
        </p>
      )}
    </div>
  )
}

function Group({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-[1.5rem] bg-surface p-5 shadow-[0_24px_50px_-34px_rgb(23_22_43/0.45)] sm:p-7">
      <legend className="float-left mb-5 flex w-full items-center gap-3 text-[1.25rem] font-semibold tracking-[-0.02em] text-ink">
        <span className="tnum flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-[0.9375rem] text-white">
          {n}
        </span>
        {title}
      </legend>
      <div className="clear-both grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

/* --------------------------------- página -------------------------------- */

export function ComplaintsPage() {
  usePageMeta('Libro de Reclamaciones', `Libro de Reclamaciones virtual de ${config.storeName}${config.legal.name ? ` (${config.legal.name})` : ''}.`)
  const uid = useId()
  const [s, setS] = useState<Sheet>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [tried, setTried] = useState(false)
  const [done, setDone] = useState<{ code: string; date: string } | null>(null)

  const set = <K extends keyof Sheet>(k: K, v: Sheet[K]) => {
    const next = { ...s, [k]: v }
    setS(next)
    if (tried) setErrors(validate(next))
  }
  const id = (k: string) => `${uid}-${k}`
  const aria = (k: keyof Sheet) => ({
    id: id(k),
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `${id(k)}-err` : undefined,
  })

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    setTried(true)
    const e = validate(s)
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      document.getElementById(id(first))?.focus()
      return
    }
    const now = new Date()
    setDone({ code: newCode(now), date: limaDate(now) })
    window.scrollTo({ top: 0 })
  }

  const p = provider()

  if (done) return <Registered sheet={s} code={done.code} date={done.date} onNew={() => (setS(EMPTY), setDone(null), setTried(false))} />

  return (
    <LegalDoc
      title={['Libro de', 'Reclamaciones']}
      updated="1 de diciembre de 2026"
      wide
      intro={
        <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
          <div className="max-w-[44rem] space-y-4">
            <p>
              Si no estás conforme con un producto o con nuestra atención, regístralo aquí. Responderemos a tu correo en
              un plazo no mayor de <strong>15 días hábiles</strong>.
            </p>
            <p className="text-[1rem]">
              ¿Es una consulta o quieres hacer un cambio? Escríbenos primero por{' '}
              <Link to="/contacto" className="font-medium text-brand-700 underline underline-offset-4">
                WhatsApp
              </Link>{' '}
              y lo resolvemos más rápido. Revisa también nuestra política de{' '}
              <Link to="/cambios-y-devoluciones" className="font-medium text-brand-700 underline underline-offset-4">
                cambios y devoluciones
              </Link>
              .
            </p>
          </div>
          <dl className="rounded-[1.25rem] bg-surface p-5 text-[0.9375rem] shadow-[0_16px_34px_-26px_rgb(23_22_43/0.45)]">
            <dt className="text-[0.8125rem] text-ink-3">Proveedor</dt>
            <dd className="font-semibold text-ink">{p.name}</dd>
            {p.ruc && (
              <>
                <dt className="mt-3 text-[0.8125rem] text-ink-3">RUC</dt>
                <dd className="tnum font-semibold text-ink">{p.ruc}</dd>
              </>
            )}
            {p.address && (
              <>
                <dt className="mt-3 text-[0.8125rem] text-ink-3">Domicilio</dt>
                <dd className="text-ink">{p.address}</dd>
              </>
            )}
          </dl>
        </div>
      }
    >
      <form noValidate onSubmit={submit} className="mt-10 max-w-[52rem] space-y-6">
        {tried && Object.keys(errors).length > 0 && (
          <p role="alert" className="rounded-xl bg-brand-50 px-4 py-3 text-[0.9375rem] font-medium text-brand-700">
            Revisa los campos marcados para continuar.
          </p>
        )}

        <Group n={1} title="Tus datos">
          <Field label="Nombres y apellidos" id={id('name')} error={errors.name} className="sm:col-span-2">
            <input {...aria('name')} className={inputCls} autoComplete="name" value={s.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Documento de identidad" id={id('docNumber')} error={errors.docNumber}>
            <div className="flex gap-2">
              <select
                aria-label="Tipo de documento"
                className={`${inputCls.replace('w-full', '')} w-[7.5rem] shrink-0 pr-8`}
                value={s.docType}
                onChange={(e) => set('docType', e.target.value as DocType)}
              >
                <option value="DNI">DNI</option>
                <option value="CE">C. E.</option>
                <option value="Pasaporte">Pasaporte</option>
                <option value="RUC">RUC</option>
              </select>
              <input
                {...aria('docNumber')}
                className={`${inputCls} min-w-0`}
                inputMode={s.docType === 'DNI' || s.docType === 'RUC' ? 'numeric' : 'text'}
                value={s.docNumber}
                onChange={(e) => set('docNumber', e.target.value)}
              />
            </div>
          </Field>
          <Field label="Teléfono" id={id('phone')} error={errors.phone}>
            <input {...aria('phone')} className={inputCls} type="tel" autoComplete="tel" value={s.phone} onChange={(e) => set('phone', e.target.value)} />
          </Field>
          <Field label="Domicilio" id={id('address')} error={errors.address} className="sm:col-span-2">
            <input
              {...aria('address')}
              className={inputCls}
              autoComplete="street-address"
              placeholder="Dirección, distrito, provincia y departamento"
              value={s.address}
              onChange={(e) => set('address', e.target.value)}
            />
          </Field>
          <Field label="Correo electrónico" hint="Ahí te enviaremos la respuesta." id={id('email')} error={errors.email} className="sm:col-span-2">
            <input {...aria('email')} className={inputCls} type="email" autoComplete="email" value={s.email} onChange={(e) => set('email', e.target.value)} />
          </Field>
          <label className="flex items-start gap-3 text-[0.9375rem] text-ink-2 sm:col-span-2">
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-brand-600" checked={s.minor} onChange={(e) => set('minor', e.target.checked)} />
            Soy menor de edad
          </label>
          {s.minor && (
            <Field label="Nombre de tu padre, madre o apoderado" id={id('guardian')} error={errors.guardian} className="sm:col-span-2">
              <input {...aria('guardian')} className={inputCls} value={s.guardian} onChange={(e) => set('guardian', e.target.value)} />
            </Field>
          )}
        </Group>

        <Group n={2} title="Producto o servicio">
          <div className="sm:col-span-2">
            <p className="text-[0.9375rem] font-medium text-ink">Tipo</p>
            <div className="mt-2 flex gap-2" role="radiogroup" aria-label="Tipo de bien">
              {(['Producto', 'Servicio'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={s.itemType === t}
                  onClick={() => set('itemType', t)}
                  className={`h-11 rounded-full px-5 text-[0.9375rem] font-medium transition-colors ${
                    s.itemType === t ? 'bg-ink text-white' : 'bg-ground text-ink-2 hover:text-brand-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <Field label="Monto reclamado (S/)" optional id={id('amount')} error={errors.amount}>
            <input {...aria('amount')} className={inputCls} inputMode="decimal" placeholder="0.00" value={s.amount} onChange={(e) => set('amount', e.target.value)} />
          </Field>
          <Field label="N.º o fecha de pedido" optional id={id('order')}>
            <input id={id('order')} className={inputCls} value={s.order} onChange={(e) => set('order', e.target.value)} />
          </Field>
          <Field label="Descripción" hint="Qué pieza o servicio fue, p. ej. «Torito de Pucará tamaño 2»." id={id('itemDescription')} error={errors.itemDescription} className="sm:col-span-2">
            <input {...aria('itemDescription')} className={inputCls} value={s.itemDescription} onChange={(e) => set('itemDescription', e.target.value)} />
          </Field>
        </Group>

        <Group n={3} title="Detalle">
          <div className="sm:col-span-2" role="radiogroup" aria-label="Tipo de hoja">
            <div className="grid gap-3 sm:grid-cols-2">
              {(['Reclamo', 'Queja'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={s.kind === k}
                  onClick={() => set('kind', k)}
                  className={`rounded-2xl p-4 text-left transition-[background-color,box-shadow] ${
                    s.kind === k ? 'bg-brand-50 shadow-[inset_0_0_0_2px_var(--color-brand-600)]' : 'bg-ground hover:bg-sunk'
                  }`}
                >
                  <span className="flex items-center gap-2 text-[1rem] font-semibold text-ink">
                    <span
                      aria-hidden="true"
                      className={`h-4 w-4 rounded-full ${s.kind === k ? 'border-[5px] border-brand-600 bg-white' : 'border-2 border-line-strong'}`}
                    />
                    {k}
                  </span>
                  <span className="mt-1 block text-[0.875rem] leading-snug text-ink-2">{KINDS[k]}</span>
                </button>
              ))}
            </div>
          </div>
          <Field label={`Detalle del ${s.kind.toLowerCase()}`} hint="Qué pasó, cuándo y cómo." id={id('detail')} error={errors.detail} className="sm:col-span-2">
            <textarea {...aria('detail')} rows={5} className={`${inputCls} resize-y`} value={s.detail} onChange={(e) => set('detail', e.target.value)} />
          </Field>
          <Field label="¿Qué solicitas?" hint="Por ejemplo: cambio de la pieza, devolución del dinero, una disculpa." id={id('request')} error={errors.request} className="sm:col-span-2">
            <textarea {...aria('request')} rows={3} className={`${inputCls} resize-y`} value={s.request} onChange={(e) => set('request', e.target.value)} />
          </Field>
        </Group>

        <div className="space-y-4">
          <label className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-ink-2">
            <input
              type="checkbox"
              id={id('accept')}
              aria-invalid={errors.accept ? true : undefined}
              aria-describedby={errors.accept ? `${id('accept')}-err` : undefined}
              className="mt-1 h-5 w-5 shrink-0 accent-brand-600"
              checked={s.accept}
              onChange={(e) => set('accept', e.target.checked)}
            />
            <span>
              Declaro que los datos son verdaderos y acepto que se usen para atender este {s.kind.toLowerCase()}, según la{' '}
              <Link to="/politica-de-privacidad" className="font-medium text-brand-700 underline underline-offset-4">
                política de privacidad
              </Link>
              .
            </span>
          </label>
          {errors.accept && (
            <p id={`${id('accept')}-err`} className="pl-8 text-[0.875rem] font-medium text-brand-700">
              {errors.accept}
            </p>
          )}
          <button type="submit" className="btn btn--lg btn--pill px-8">
            Registrar {s.kind.toLowerCase()}
          </button>
          <LegalNotes />
        </div>
      </form>
    </LegalDoc>
  )
}

function LegalNotes() {
  return (
    <ul className="space-y-1.5 border-t border-line pt-4 text-[0.8125rem] leading-snug text-ink-3">
      <li>
        * La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo
        para interponer una denuncia ante el Indecopi.
      </li>
      <li>
        * El proveedor debe dar respuesta al reclamo o queja en un plazo no mayor a quince (15) días hábiles
        improrrogables.
      </li>
    </ul>
  )
}

/* ------------------------- hoja registrada (copia) ------------------------ */

/** Fila de la hoja: etiqueta y valor; si no hay valor, no se muestra */
function Row({ k, v }: { k: string; v?: string }) {
  return v ? (
    <div className="grid gap-0.5 py-2 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="text-[0.8125rem] text-ink-3 sm:text-[0.875rem]">{k}</dt>
      <dd className="text-[0.9375rem] break-words whitespace-pre-line text-ink">{v}</dd>
    </div>
  ) : null
}

function Registered({ sheet: s, code, date, onNew }: { sheet: Sheet; code: string; date: string; onNew: () => void }) {
  const p = provider()
  const text = sheetText(s, code, date)
  const subject = `Libro de Reclamaciones — ${s.kind} ${code}`
  const store = config.legal.email
  const mail = store
    ? `mailto:${store}?cc=${encodeURIComponent(s.email.trim())}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`
    : ''
  const wa = config.whatsappNumber ? `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(text)}` : ''
  const [sent, setSent] = useState(false)

  return (
    <div className="mx-auto max-w-[52rem] pb-8">
      <div className="print:hidden">
        <p className="text-[0.9375rem] font-semibold text-brand-700">Paso final</p>
        <h1 className="mt-2 text-[clamp(2.25rem,5vw,3.5rem)] leading-[1] tracking-[-0.04em]">
          <span className="font-light text-brand-muted">Envía tu hoja para </span>
          <span className="font-bold text-brand-700">registrarla.</span>
        </h1>
        <p className="mt-4 max-w-[40rem] text-[1.0625rem] leading-relaxed text-ink-2">
          Tu {s.kind.toLowerCase()} queda registrado cuando nos llega.{' '}
          {store
            ? 'Envíalo por correo con el botón de abajo: el mensaje sale con copia a tu correo y así te quedas con la constancia. También puedes enviarlo por WhatsApp.'
            : 'Envíalo por WhatsApp con el botón de abajo y guarda tu copia en PDF como constancia.'}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {mail && (
            <a href={mail} onClick={() => setSent(true)} className="btn btn--lg btn--pill px-6">
              <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true">
                <path d="M3.5 6.5h17v11h-17zM4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round" />
              </svg>
              Enviar por correo
            </a>
          )}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setSent(true)}
              className={`btn btn--lg btn--pill px-6 ${mail ? 'btn--ghost' : ''}`}
            >
              <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true">
                <WhatsAppGlyph />
              </svg>
              Enviar por WhatsApp
            </a>
          )}
          <button type="button" onClick={() => window.print()} className="btn btn--lg btn--pill btn--ghost px-6">
            Imprimir o guardar PDF
          </button>
        </div>
        {sent && (
          <p role="status" className="mt-4 rounded-xl bg-surface px-4 py-3 text-[0.9375rem] text-ink-2">
            Si tu correo o WhatsApp no se abrió, usa el otro botón o guarda el PDF y envíanoslo. Conserva el código{' '}
            <strong className="tnum text-ink">{code}</strong> para cualquier consulta.
          </p>
        )}
      </div>

      {/* La hoja: es lo único que se imprime */}
      <section
        aria-label={`Hoja de ${s.kind.toLowerCase()} ${code}`}
        className="mt-10 rounded-[1.5rem] bg-surface p-5 shadow-[0_24px_50px_-34px_rgb(23_22_43/0.5)] sm:p-8 print:mt-0 print:rounded-none print:p-0 print:shadow-none"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="text-[0.8125rem] font-semibold tracking-[0.08em] text-brand-700 uppercase">Libro de Reclamaciones</p>
            <p className="mt-1 text-[1.5rem] font-semibold tracking-[-0.02em] text-ink">Hoja de {s.kind.toLowerCase()}</p>
          </div>
          <div className="text-right">
            <p className="tnum text-[1.125rem] font-semibold text-ink">{code}</p>
            <p className="text-[0.875rem] text-ink-3">{date}</p>
          </div>
        </div>

        <dl className="divide-y divide-line">
          <Row k="Proveedor" v={`${p.name}${p.ruc ? ` · RUC ${p.ruc}` : ''}`} />
          <Row k="Domicilio del proveedor" v={p.address} />
        </dl>

        <h2 className="mt-6 text-[1rem] font-semibold text-ink">1. Consumidor</h2>
        <dl className="mt-1 divide-y divide-line">
          <Row k="Nombre" v={s.name} />
          <Row k={s.docType} v={s.docNumber} />
          <Row k="Domicilio" v={s.address} />
          <Row k="Teléfono" v={s.phone} />
          <Row k="Correo" v={s.email} />
          {s.minor && <Row k="Padre, madre o apoderado" v={s.guardian} />}
        </dl>

        <h2 className="mt-6 text-[1rem] font-semibold text-ink">2. Bien contratado</h2>
        <dl className="mt-1 divide-y divide-line">
          <Row k="Tipo" v={s.itemType} />
          <Row k="Monto reclamado" v={s.amount ? `S/ ${s.amount.replace(',', '.')}` : undefined} />
          <Row k="Pedido" v={s.order} />
          <Row k="Descripción" v={s.itemDescription} />
        </dl>

        <h2 className="mt-6 text-[1rem] font-semibold text-ink">3. Detalle</h2>
        <dl className="mt-1 divide-y divide-line">
          <Row k="Tipo" v={`${s.kind}: ${KINDS[s.kind]}`} />
          <Row k="Detalle" v={s.detail} />
          <Row k="Pedido del consumidor" v={s.request} />
        </dl>

        <h2 className="mt-6 text-[1rem] font-semibold text-ink">4. Observaciones y acciones adoptadas por el proveedor</h2>
        <p className="mt-2 text-[0.875rem] text-ink-3">Se completan en la respuesta que recibirás en tu correo.</p>

        <div className="mt-6">
          <LegalNotes />
        </div>
      </section>

      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 print:hidden">
        <button type="button" onClick={onNew} className="text-[0.9375rem] font-medium text-brand-700 hover:underline">
          Registrar otra hoja
        </button>
        <Link to="/" className="text-[0.9375rem] font-medium text-ink-2 hover:text-brand-700">
          Volver a la tienda
        </Link>
      </div>
    </div>
  )
}
