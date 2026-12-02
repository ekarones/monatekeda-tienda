// Uso: node scripts/og-imagen.cjs  (desde la raíz del proyecto; escribe public/og-imagen.jpg)
// Imagen para compartir enlaces (Open Graph): 1200×630, fondo rojo de la marca, logo, lema y el bodegón del hero.
const sharp = require(process.cwd() + '/node_modules/sharp')
const W = 1200
const H = 630
;(async () => {
  const pieces = await sharp('src/assets/editorial/hero-tienda.webp').resize({ height: 440 }).png().toBuffer()
  const pm = await sharp(pieces).metadata()
  const logo = await sharp('public/logo-blanco.png').resize({ height: 64 }).png().toBuffer()
  const lm = await sharp(logo).metadata()

  // Fondo: rojo con un foco de luz detrás de las piezas y la greca escalonada abajo
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <radialGradient id="g" cx="0.72" cy="0.55" r="0.55">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/>
        <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      <pattern id="d" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M20 6 34 20 20 34 6 20Z M20 13 27 20 20 27 13 20Z" fill="none" stroke="#ffffff" stroke-opacity="0.07" stroke-width="2"/>
      </pattern>
    </defs>
    <rect width="${W}" height="${H}" fill="#b02410"/>
    <rect width="${W}" height="${H}" fill="url(#d)"/>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <path d="M0 ${H - 14} h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 h40 v-8 h40 v8 V${H} H0Z" fill="#e9eaec"/>
  </svg>`)

  const text = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <style>
      .t { font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; fill: #ffffff; }
    </style>
    <text x="${64 + lm.width + 18}" y="111" class="t" font-size="44" font-weight="700" letter-spacing="-1">Monatekeda</text>
    <text x="64" y="258" class="t" font-size="70" font-weight="300" letter-spacing="-2.5">Hecho a mano</text>
    <text x="64" y="338" class="t" font-size="70" font-weight="800" letter-spacing="-2.5">en el Perú.</text>
    <text x="64" y="410" class="t" font-size="26" font-weight="400" fill-opacity="0.85">Platería, alpaca, textiles</text>
    <text x="64" y="446" class="t" font-size="26" font-weight="400" fill-opacity="0.85">y cerámica de Lima y Puno.</text>
    <rect x="64" y="490" width="262" height="54" rx="27" fill="#ffffff"/>
    <text x="195" y="525" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="23" font-weight="600" fill="#b02410">Pide por WhatsApp</text>
  </svg>`)

  await sharp(bg)
    .composite([
      { input: pieces, left: W - pm.width - 18, top: H - pm.height - 44 },
      { input: logo, left: 64, top: 64 },
      { input: text, left: 0, top: 0 },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile('public/og-imagen.jpg')
  console.log('ok', pm.width, pm.height, lm.width)
})()
