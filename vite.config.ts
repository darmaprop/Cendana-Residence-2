import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite' // <-- BERUBAH
import fs from 'node:fs' // <-- BARU
import path from 'node:path' // <-- BARU

// Panel admin hanya boleh menulis font dari daftar ini
const ALLOWED_FONTS = [ // <-- BARU
  'Fraunces',
  'Playfair Display',
  'Manrope',
  'Inter',
  'Poppins',
  'Lora',
  'Merriweather',
  'Plus Jakarta Sans',
]

// Kunci gambar di panel -> nama file di src/assets
const IMAGE_FILES: Record<string, string> = { // <-- BARU
  promo: 'promo.jpg',
  types: 'types.jpg',
  site: 'site.jpg',
  terrace: '2.jpg',
  livingTv: '3.jpg',
  kidsRoom: '4.jpg',
  livingSofa: '1.jpg',
}

function readBody(req: import('node:http').IncomingMessage): Promise<string> { // <-- BARU
  return new Promise((resolve) => {
    let data = ''
    req.on('data', (chunk) => (data += chunk))
    req.on('end', () => resolve(data))
  })
}

// Plugin ini hanya jalan saat npm run dev, tidak ikut ke build
function adminSavePlugin(): Plugin { // <-- BARU
  return {
    name: 'admin-save',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__admin', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        try {
          const body = JSON.parse(await readBody(req))

          if (req.url === '/save-fonts') {
            const { hero, heading, body: bodyFont } = body.fonts ?? {}
            for (const name of [hero, heading, bodyFont]) {
              if (!ALLOWED_FONTS.includes(name)) throw new Error(`Font tidak dikenal: ${name}`)
            }
            const content = `// Pengaturan tampilan landing page.
// Panel admin menulis file ini, App.tsx membaca dari sini.

export const siteConfig = {
  fonts: {
    hero: "${hero}",
    heading: "${heading}",
    body: "${bodyFont}",
  },
};

export const fontOptions = [
${ALLOWED_FONTS.map((name) => `  "${name}",`).join('\n')}
];
`
            fs.writeFileSync(path.resolve('src/site.config.ts'), content)
            res.end(JSON.stringify({ ok: true }))
            return
          }

          if (req.url === '/save-image') {
            const fileName = IMAGE_FILES[body.key]
            if (!fileName) throw new Error(`Gambar tidak dikenal: ${body.key}`)
            const base64 = String(body.dataUrl ?? '').split(',')[1]
            if (!base64) throw new Error('Data gambar kosong')
            fs.writeFileSync(
              path.resolve('src/assets', fileName),
              Buffer.from(base64, 'base64'),
            )
            res.end(JSON.stringify({ ok: true, fileName }))
            return
          }

          res.statusCode = 404
          res.end(JSON.stringify({ ok: false, error: 'Alamat tidak dikenal' }))
        } catch (error) {
          res.statusCode = 400
          res.end(JSON.stringify({ ok: false, error: String(error) }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), adminSavePlugin()], // <-- BERUBAH
})