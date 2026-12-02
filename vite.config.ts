import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/** Páginas fijas que van al sitemap (las de producto se agregan desde la API al compilar). */
const STATIC_ROUTES = [
  '',
  'productos',
  'nosotros',
  'contacto',
  'libro-de-reclamaciones',
  'terminos-y-condiciones',
  'politica-de-privacidad',
  'cambios-y-devoluciones',
]

/** Slugs de todos los productos públicos (páginas de 50). Si la API no responde, el sitemap sale sin productos. */
async function productSlugs(api: string) {
  const slugs: string[] = []
  try {
    for (let page = 1, last = 1; page <= last && page <= 40; page++) {
      const res = await fetch(`${api}/products?per_page=50&page=${page}`, { headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = (await res.json()) as { data: { slug: string }[]; meta: { last_page: number } }
      json.data.forEach((p) => slugs.push(p.slug))
      last = json.meta.last_page
    }
  } catch (e) {
    console.warn(`[seo] No se pudieron leer los productos para el sitemap (${(e as Error).message}).`)
  }
  return slugs
}

/**
 * SEO al compilar:
 * - reemplaza %SITE_URL% en index.html (etiquetas Open Graph para WhatsApp/Facebook, que necesitan URLs absolutas);
 * - escribe robots.txt y sitemap.xml (páginas fijas + todos los productos) en la carpeta de salida.
 */
function seo(site: string, api: string, noindex: boolean): Plugin {
  return {
    name: 'monatekeda-seo',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', site),
    async generateBundle() {
      if (!site) return
      const today = new Date().toISOString().slice(0, 10)
      const products = api ? await productSlugs(api) : []
      const urls = [
        ...STATIC_ROUTES.map((r) => `${site}${r}`),
        ...products.map((s) => `${site}producto/${encodeURIComponent(s)}`),
      ]
      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`),
        '</urlset>',
        '',
      ].join('\n')
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        // La vista previa (GitHub Pages) no se indexa: la tienda real es la del dominio propio
        source: noindex
          ? 'User-agent: *\nDisallow: /\n'
          : `User-agent: *\nAllow: /\nDisallow: /carrito\n\nSitemap: ${site}sitemap.xml\n`,
      })
      console.log(`[seo] sitemap.xml con ${urls.length} URLs (${products.length} productos) para ${site}`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Ruta donde se publica el sitio: '/' (cPanel, por defecto) o '/monatekeda-tienda/' (GitHub Pages)
  const base = process.env.VITE_BASE || '/'
  // Dirección pública del sitio, con barra final. En GitHub Pages se fija desde el workflow.
  const site = ((process.env.VITE_SITE_URL || env.VITE_SITE_URL || 'https://monatekeda.com').replace(/\/+$/, '') + base)
    .replace(/([^:]\/)\/+/g, '$1')
  return {
    base,
    plugins: [react(), tailwindcss(), seo(site, env.VITE_API_BASE_URL ?? '', Boolean(process.env.VITE_NOINDEX))],
  }
})
