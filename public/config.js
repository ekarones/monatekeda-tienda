/*
 * Configuración de la tienda Monatekeda.
 * Puedes editar este archivo directamente en el servidor (cPanel → Administrador
 * de archivos) sin volver a compilar. Deja un valor vacío ('') para usar el
 * valor con el que se compiló la tienda.
 */
window.STORE_CONFIG = {
  // Número de WhatsApp para pedidos: código de país + número, sin "+" ni espacios.
  // Ejemplo: '51987654321'. Mientras esté vacío, el botón de WhatsApp no aparece.
  whatsappNumber: '51975090351',

  // URL de la API pública de la tienda.
  apiBaseUrl: 'https://monatekeda.app.noinventes.com/api/store',

  storeName: 'Monatekeda',
  storeTagline: 'Artesanía y souvenirs peruanos',

  // Redes sociales (se muestran en la portada). Ejemplo: 'instagram.com/monatekeda'.
  // Mientras estén vacías, el ícono aparece atenuado y sin enlace.
  // WhatsApp usa el número de arriba.
  instagramUrl: 'https://www.instagram.com/monatekeda',
  facebookUrl: 'https://www.facebook.com/MonaTeKeda.pe',
  tiktokUrl: 'https://www.tiktok.com/@monatekeda',

  // Datos legales del negocio. Son OBLIGATORIOS para el Libro de Reclamaciones
  // (Indecopi) y aparecen en las páginas legales y al pie de la web.
  legalName: 'MONATEQUEDA E.I.R.L.', // Razón social
  ruc: '20607531651', // 11 dígitos
  address: 'Indian Market, Av. Petit Thouars N.º 5321, Int. 69, Urb. Surquillo, Miraflores, Lima', // Domicilio del local (Libro de Reclamaciones y páginas legales)
  // Correo que recibe los reclamos (y consultas sobre datos personales).
  // Vacío = el Libro de Reclamaciones se envía solo por WhatsApp o PDF (sin botón de correo).
  email: '',

  // Google Analytics 4: ID de medición ("G-…"). Vacío = sin Analytics y sin aviso de cookies.
  // Solo mide en el dominio real (no en la vista previa de GitHub Pages ni en pruebas locales)
  // y solo después de que la persona acepte las cookies.
  gaMeasurementId: 'G-CDKXJDMELZ',
}
