import { Link } from 'react-router'
import { ContactChannels, LegalDoc, type LegalSection } from '../components/LegalDoc'
import { businessName } from '../lib/legal'
import { config } from '../config'

const UPDATED = '1 de diciembre de 2026'
const RETURN_DAYS = 15

const A = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="font-medium text-brand-700 underline underline-offset-4">
    {children}
  </Link>
)

/* ------------------------------------------------------------------ */
/* Términos y condiciones                                              */
/* ------------------------------------------------------------------ */

export function TermsPage() {
  const store = config.storeName
  const sections: LegalSection[] = [
    {
      id: 'quienes-somos',
      title: 'Quiénes somos',
      body: (
        <>
          <p>
            Esta web pertenece a <strong>{businessName()}</strong>
            {config.legal.address && <>, con domicilio en {config.legal.address}</>}, que vende artesanía y souvenirs
            peruanos bajo la marca {store}.
          </p>
          <p>
            Al usar la web aceptas estos términos. Si no estás de acuerdo con ellos, te pedimos no usarla. Para cualquier
            duda puedes escribirnos por <ContactChannels />.
          </p>
        </>
      ),
    },
    {
      id: 'como-comprar',
      title: 'Cómo se hace un pedido',
      body: (
        <>
          <p>
            La web es un <strong>catálogo</strong>: en ella no se realizan pagos. Para comprar, agregas las piezas al
            carrito y envías la lista por WhatsApp. Ese mensaje es una <strong>solicitud de pedido</strong>, no una compra
            cerrada.
          </p>
          <p>
            El pedido queda confirmado cuando te respondemos por WhatsApp confirmando la disponibilidad, el precio final,
            la forma de pago y la entrega, y tú lo aceptas. Hasta ese momento, cualquiera de las dos partes puede desistir
            sin costo.
          </p>
        </>
      ),
    },
    {
      id: 'precios',
      title: 'Precios y disponibilidad',
      body: (
        <>
          <ul>
            <li>Los precios están expresados en soles (S/).</li>
            <li>
              Algunas piezas muestran «Precio a consultar»: el precio se informa por WhatsApp antes de confirmar el
              pedido.
            </li>
            <li>
              La disponibilidad que muestra la web es referencial. Como muchas piezas son únicas o de producción
              limitada, la confirmamos al responder tu pedido.
            </li>
            <li>
              Si encontramos un error evidente en un precio publicado, te lo avisaremos antes de confirmar el pedido y
              podrás aceptarlo con el precio correcto o desistir.
            </li>
            <li>El costo del envío, cuando corresponda, se informa por separado antes de confirmar.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'piezas',
      title: 'Piezas hechas a mano',
      body: (
        <>
          <p>
            Nuestras piezas son elaboradas a mano por artesanos peruanos. Por eso, cada una puede tener pequeñas
            diferencias de color, tamaño, tejido o acabado respecto de las fotos y de otras piezas iguales. Estas
            variaciones son propias del trabajo artesanal y no se consideran defectos.
          </p>
          <p>
            Algunas imágenes de la web, como las de la portada, muestran el estilo de nuestras piezas y no un producto
            concreto. Las fotos de cada producto en el catálogo corresponden a la pieza que se vende.
          </p>
        </>
      ),
    },
    {
      id: 'pago-entrega',
      title: 'Pago y entrega',
      body: (
        <>
          <p>
            Los medios de pago, el plazo y la forma de entrega (recojo, envío en Lima o envío a provincias) se acuerdan
            por WhatsApp al confirmar cada pedido. La web no solicita ni guarda datos de tarjetas.
          </p>
          <p>
            Al recibir tu pedido, revisa que las piezas estén completas y en buen estado. Si algo llegó dañado o no
            corresponde a lo pedido, avísanos lo antes posible según nuestra{' '}
            <A to="/cambios-y-devoluciones">política de cambios y devoluciones</A>.
          </p>
        </>
      ),
    },
    {
      id: 'reclamos',
      title: 'Reclamos y quejas',
      body: (
        <p>
          Conforme al Código de Protección y Defensa del Consumidor, ponemos a tu disposición un{' '}
          <A to="/libro-de-reclamaciones">Libro de Reclamaciones virtual</A>. Responderemos cada reclamo o queja en un
          plazo no mayor de 15 días hábiles. Presentar un reclamo no te impide acudir a otras vías, como el Indecopi.
        </p>
      ),
    },
    {
      id: 'propiedad',
      title: 'Propiedad intelectual',
      body: (
        <p>
          Los textos, fotos, logotipos y el diseño de esta web pertenecen a {store} o se usan con autorización. No pueden
          copiarse ni usarse con fines comerciales sin nuestro permiso por escrito. Puedes compartir enlaces a nuestras
          piezas libremente.
        </p>
      ),
    },
    {
      id: 'datos',
      title: 'Datos personales',
      body: (
        <p>
          El tratamiento de tus datos personales se rige por nuestra{' '}
          <A to="/politica-de-privacidad">política de privacidad</A>.
        </p>
      ),
    },
    {
      id: 'cambios-terminos',
      title: 'Cambios en estos términos',
      body: (
        <p>
          Podemos actualizar estos términos. La versión vigente es siempre la publicada en esta página, con su fecha de
          actualización. Los pedidos ya confirmados se rigen por los términos vigentes al momento de su confirmación.
        </p>
      ),
    },
    {
      id: 'ley',
      title: 'Ley aplicable',
      body: (
        <p>
          Estos términos se rigen por las leyes de la República del Perú, en especial por el Código de Protección y
          Defensa del Consumidor (Ley N.º 29571). Nada de lo aquí escrito limita los derechos que esa ley te reconoce como
          consumidor.
        </p>
      ),
    },
  ]
  return (
    <LegalDoc
      title={['Términos y', 'condiciones']}
      updated={UPDATED}
      intro={<p>Las reglas para usar la web y hacer pedidos, explicadas de forma sencilla.</p>}
      sections={sections}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Política de privacidad                                              */
/* ------------------------------------------------------------------ */

export function PrivacyPage() {
  const sections: LegalSection[] = [
    {
      id: 'responsable',
      title: 'Responsable de tus datos',
      body: (
        <p>
          El responsable del tratamiento de tus datos personales es <strong>{businessName()}</strong>
          {config.legal.address && <>, con domicilio en {config.legal.address}</>}. Puedes contactarnos por{' '}
          <ContactChannels />.
        </p>
      ),
    },
    {
      id: 'que-datos',
      title: 'Qué datos recogemos',
      body: (
        <>
          <p>Solo los que tú nos das, en estos casos:</p>
          <ul>
            <li>
              <strong>Pedidos por WhatsApp:</strong> tu nombre y número de teléfono, y los datos de entrega que nos
              indiques (dirección, referencias, persona que recibe).
            </li>
            <li>
              <strong>Libro de Reclamaciones:</strong> nombre, documento de identidad, domicilio, teléfono, correo y el
              detalle de tu reclamo o queja; si eres menor de edad, los datos de tu padre, madre o apoderado.
            </li>
            <li>
              <strong>Consultas:</strong> los datos que incluyas en tus mensajes o correos.
            </li>
          </ul>
          <p>
            La web no tiene cuentas de usuario, no procesa pagos y no usa cookies de publicidad. Tu carrito se guarda
            solo en tu navegador (almacenamiento local), no en nuestros servidores, y puedes borrarlo vaciando el
            carrito.
          </p>
          <p>
            Si lo aceptas, también recogemos datos de uso anónimos con Google Analytics (ver{' '}
            <a href="#cookies">Cookies y estadísticas</a>).
          </p>
          <p>
            La página de contacto muestra un mapa de Google Maps. Al cargarlo, Google puede recibir datos técnicos de tu
            navegador (como tu dirección IP) y usar sus propias cookies, según su política de privacidad.
          </p>
        </>
      ),
    },
    {
      id: 'para-que',
      title: 'Para qué los usamos',
      body: (
        <ul>
          <li>Atender y confirmar tus pedidos, coordinar el pago y la entrega.</li>
          <li>Responder tus consultas.</li>
          <li>
            Registrar y responder tus reclamos y quejas, como exige la normativa de protección al consumidor.
          </li>
          <li>Cumplir obligaciones legales, contables y tributarias.</li>
          <li>Solo si lo aceptas: conocer cómo se usa la web (estadísticas) para mejorarla.</li>
        </ul>
      ),
    },
    {
      id: 'cookies',
      title: 'Cookies y estadísticas',
      body: (
        <>
          <p>
            Usamos <strong>Google Analytics</strong> (de Google LLC) para contar visitas y entender cómo se usa la
            tienda: qué páginas y productos se ven, qué se busca, qué se agrega al carrito, cuántos pedidos se envían por
            WhatsApp y desde dónde llegan las visitas (por ejemplo, Google o Instagram). Con eso decidimos qué piezas
            mostrar y qué mejorar.
          </p>
          <ul>
            <li>
              <strong>Solo con tu permiso.</strong> Google Analytics no se carga hasta que eliges «Aceptar» en el aviso
              de cookies. Si eliges «Rechazar», no se carga.
            </li>
            <li>
              <strong>Qué datos.</strong> Datos técnicos y de uso: páginas vistas, dispositivo, navegador, ciudad o país
              aproximado y la web de origen. No recibe tu nombre, teléfono ni lo que escribes en el carrito o en el Libro
              de Reclamaciones. No lo usamos para publicidad.
            </li>
            <li>
              <strong>Cookies.</strong> Guarda en tu navegador las cookies <code>_ga</code> y <code>_ga_*</code> (hasta 2
              años) para distinguir visitas. Tu elección se guarda en el navegador para no volver a preguntarte.
            </li>
            <li>
              <strong>Dónde.</strong> Google puede tratar estos datos en servidores fuera del Perú, según su{' '}
              <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
                política de privacidad
              </a>
              .
            </li>
            <li>
              <strong>Cambiar de opinión.</strong> Puedes retirar o dar tu permiso cuando quieras con el enlace
              «Preferencias de cookies» al pie de cada página; al rechazar, borramos las cookies de Analytics.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'base',
      title: 'Por qué podemos usarlos',
      body: (
        <p>
          Tratamos tus datos porque son necesarios para atender el pedido o la consulta que tú inicias, y para cumplir
          obligaciones legales (por ejemplo, el Libro de Reclamaciones). No usaremos tus datos para enviarte publicidad
          sin pedirte antes tu consentimiento expreso.
        </p>
      ),
    },
    {
      id: 'compartir',
      title: 'Con quién los compartimos',
      body: (
        <>
          <p>No vendemos ni alquilamos tus datos. Solo los compartimos cuando es necesario:</p>
          <ul>
            <li>Con la empresa de transporte o courier, para entregar tu pedido.</li>
            <li>
              Con los servicios que usamos para comunicarnos contigo, como WhatsApp (Meta) o el correo electrónico, que
              pueden almacenar información fuera del Perú.
            </li>
            <li>
              Con Google, si aceptas las cookies de estadísticas (Google Analytics), solo datos de uso anónimos.
            </li>
            <li>Con autoridades, cuando una ley o una orden lo exija (por ejemplo, el Indecopi o la SUNAT).</li>
          </ul>
        </>
      ),
    },
    {
      id: 'plazo',
      title: 'Cuánto tiempo los guardamos',
      body: (
        <p>
          Guardamos los datos de pedidos y consultas mientras sean necesarios para atenderlos y durante los plazos que
          exigen las normas tributarias. Las hojas del Libro de Reclamaciones se conservan como mínimo dos (2) años desde
          su registro, como establece su reglamento. Después, los datos se eliminan o anonimizan.
        </p>
      ),
    },
    {
      id: 'derechos',
      title: 'Tus derechos',
      body: (
        <>
          <p>
            De acuerdo con la Ley N.º 29733, Ley de Protección de Datos Personales, y su reglamento, puedes pedirnos en
            cualquier momento:
          </p>
          <ul>
            <li>
              <strong>Acceso:</strong> saber qué datos tuyos tenemos y cómo los usamos.
            </li>
            <li>
              <strong>Rectificación:</strong> corregir datos inexactos o incompletos.
            </li>
            <li>
              <strong>Cancelación:</strong> que eliminemos tus datos cuando ya no sean necesarios.
            </li>
            <li>
              <strong>Oposición:</strong> que dejemos de usarlos para un fin determinado.
            </li>
          </ul>
          <p>
            Escríbenos por <ContactChannels /> indicando tu nombre, tu documento de identidad y qué derecho quieres
            ejercer. Te responderemos dentro de los plazos de ley. Si consideras que no atendimos tu pedido, puedes acudir
            a la Autoridad Nacional de Protección de Datos Personales del Ministerio de Justicia y Derechos Humanos.
          </p>
        </>
      ),
    },
    {
      id: 'seguridad',
      title: 'Seguridad',
      body: (
        <p>
          La web funciona con conexión cifrada (HTTPS) y aplicamos medidas razonables para proteger tus datos contra
          pérdida, acceso no autorizado o mal uso. Ningún sistema es completamente seguro, por lo que te recomendamos no
          enviarnos datos sensibles que no sean necesarios.
        </p>
      ),
    },
    {
      id: 'menores',
      title: 'Menores de edad',
      body: (
        <p>
          Los pedidos deben hacerlos personas mayores de edad. Si un menor presenta un reclamo, pedimos también los datos
          de su padre, madre o apoderado.
        </p>
      ),
    },
    {
      id: 'cambios-politica',
      title: 'Cambios en esta política',
      body: (
        <p>
          Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha de actualización.
        </p>
      ),
    },
  ]
  return (
    <LegalDoc
      title={['Política de', 'privacidad']}
      updated="4 de diciembre de 2026"
      intro={<p>Qué datos personales recogemos, para qué los usamos y cómo puedes ejercer tus derechos.</p>}
      sections={sections}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Cambios y devoluciones                                              */
/* ------------------------------------------------------------------ */

export function ReturnsPage() {
  const sections: LegalSection[] = [
    {
      id: 'plazo',
      title: 'Plazo',
      body: (
        <p>
          Puedes pedir un cambio o una devolución dentro de los <strong>{RETURN_DAYS} días calendario</strong> siguientes
          a la fecha en que recibiste tu pedido.
        </p>
      ),
    },
    {
      id: 'condiciones',
      title: 'Condiciones',
      body: (
        <>
          <p>Para cambios o devoluciones por decisión propia (por ejemplo, si la pieza no te convenció):</p>
          <ul>
            <li>La pieza debe estar sin uso, sin lavar y en el mismo estado en que la recibiste.</li>
            <li>Debe conservar sus etiquetas y, si lo tenía, su empaque original.</li>
            <li>Debes presentar el comprobante o el detalle del pedido (el chat de WhatsApp sirve).</li>
            <li>El costo del envío de vuelta y del nuevo envío corre por tu cuenta.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'defectos',
      title: 'Piezas dañadas o equivocadas',
      body: (
        <>
          <p>
            Si la pieza llegó dañada, con un defecto de fabricación o no es la que pediste, avísanos dentro del mismo
            plazo con fotos del producto y del empaque. En ese caso:
          </p>
          <ul>
            <li>Nosotros asumimos los costos de envío.</li>
            <li>
              Puedes elegir entre el cambio por la misma pieza (o una equivalente, si está disponible), su reparación o la
              devolución de tu dinero.
            </li>
          </ul>
          <p>
            Las pequeñas variaciones de color, tamaño o acabado propias del trabajo artesanal no se consideran defectos.
          </p>
        </>
      ),
    },
    {
      id: 'excepciones',
      title: 'Piezas sin cambio',
      body: (
        <>
          <p>Salvo que tengan un defecto o no correspondan a lo pedido, no aceptamos cambios ni devoluciones de:</p>
          <ul>
            <li>Piezas hechas a pedido o personalizadas (con nombres, medidas o diseños solicitados por ti).</li>
            <li>Aretes y otras piezas que, por higiene, no pueden volver a venderse una vez usadas.</li>
            <li>Piezas usadas, lavadas, dañadas por mal uso o sin sus etiquetas.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'como',
      title: 'Cómo pedirlo',
      body: (
        <ol>
          <li>
            Escríbenos por <ContactChannels /> con tu nombre, el detalle del pedido y el motivo, y adjunta fotos de la
            pieza.
          </li>
          <li>Te confirmaremos si el cambio o la devolución procede y cómo enviarnos la pieza o entregárnosla.</li>
          <li>Al recibirla, la revisamos y te confirmamos el cambio o la devolución.</li>
        </ol>
      ),
    },
    {
      id: 'reembolso',
      title: 'Devolución del dinero',
      body: (
        <p>
          Cuando corresponda devolver el dinero, lo haremos por el mismo medio de pago que usaste (o por otro que
          acordemos contigo) una vez recibida y revisada la pieza. Te avisaremos por WhatsApp cuando se haya realizado.
        </p>
      ),
    },
    {
      id: 'garantia',
      title: 'Tus derechos como consumidor',
      body: (
        <p>
          Esta política no limita la garantía legal que te reconoce el Código de Protección y Defensa del Consumidor (Ley
          N.º 29571) ante productos defectuosos. Si no estás conforme con la atención, puedes registrar tu reclamo en
          nuestro <A to="/libro-de-reclamaciones">Libro de Reclamaciones</A>.
        </p>
      ),
    },
  ]
  return (
    <LegalDoc
      title={['Cambios y', 'devoluciones']}
      updated={UPDATED}
      intro={
        <p>
          Queremos que tu pieza te guste. Si no es así, o si llegó con algún problema, esto es lo que puedes hacer.
        </p>
      }
      sections={sections}
    />
  )
}
