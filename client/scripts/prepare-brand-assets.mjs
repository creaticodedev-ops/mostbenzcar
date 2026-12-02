/**
 * Prepare MOST BENZ CAR public assets from the approved source files.
 * Flood-fills near-black backgrounds from the image edges so the black
 * vehicle and logo keep their interior detail.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '../..')
const assetDir = path.resolve(
  process.env.USERPROFILE || '',
  '.cursor/projects/c-Users-user-Desktop-mostbenzcarapp/assets',
)

const sources = {
  logo: 'Logo_premium_de_location_automobile_en_or_et_rouge-4487ec34-6ae1-413b-84da-8fa8fcc27f2d.png',
  car: 'Berline_Mercedes_noire_aux_phares_LED-db0aa714-2e22-4d6c-ae85-01dfacbd8b20.png',
  airport: 'A_roport_Mohammed_V_au_cr_puscule-dc78dcf2-fdef-4d43-a342-ec3dde1376d7.jpg',
  reference: 'Location_de_voitures___Casablanca__2_-4929f332-99cc-4e31-94b9-ab1825188d9b.jpg',
}

const publicBrand = path.join(repoRoot, 'client', 'public', 'brand')
const serverBrand = path.join(repoRoot, 'server', 'assets', 'branding')

const knockOutEdgeBlack = async (input) => {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width, height, channels } = info
  const visited = new Uint8Array(width * height)
  const queue = []

  const isBackground = (offset) => {
    const r = data[offset]
    const g = data[offset + 1]
    const b = data[offset + 2]
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    return max < 16 && max - min < 10
  }

  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return
    const pixel = y * width + x
    if (visited[pixel]) return
    const offset = pixel * channels
    if (!isBackground(offset)) return
    visited[pixel] = 1
    queue.push(pixel)
  }

  for (let x = 0; x < width; x += 1) {
    push(x, 0)
    push(x, height - 1)
  }
  for (let y = 0; y < height; y += 1) {
    push(0, y)
    push(width - 1, y)
  }

  while (queue.length) {
    const pixel = queue.pop()
    const offset = pixel * channels
    data[offset + 3] = 0
    const x = pixel % width
    const y = (pixel - x) / width
    push(x + 1, y)
    push(x - 1, y)
    push(x, y + 1)
    push(x, y - 1)
  }

  return sharp(data, { raw: { width, height, channels } })
}

const writeTransparent = async (input, pngPath, webpPath) => {
  const trimmed = (await knockOutEdgeBlack(input)).trim({ threshold: 2 })
  await trimmed.clone().png({ compressionLevel: 9 }).toFile(pngPath)
  await trimmed.clone().webp({ quality: 86, alphaQuality: 90, effort: 5 }).toFile(webpPath)
  const meta = await sharp(pngPath).metadata()
  return meta
}

fs.mkdirSync(publicBrand, { recursive: true })
fs.mkdirSync(serverBrand, { recursive: true })

const logoMeta = await writeTransparent(
  path.join(assetDir, sources.logo),
  path.join(publicBrand, 'logo.png'),
  path.join(publicBrand, 'logo.webp'),
)
await sharp(path.join(publicBrand, 'logo.png'))
  .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toFile(path.join(serverBrand, 'mostbenzcar-logo.png'))

await sharp(path.join(publicBrand, 'logo.png'))
  .resize(64, 64, { fit: 'contain', background: { r: 9, g: 13, b: 18, alpha: 1 } })
  .png()
  .toFile(path.join(publicBrand, 'favicon-32.png'))

await sharp(path.join(publicBrand, 'logo.png'))
  .resize(180, 180, { fit: 'contain', background: { r: 9, g: 13, b: 18, alpha: 1 } })
  .png()
  .toFile(path.join(publicBrand, 'apple-touch-icon.png'))

const carMeta = await writeTransparent(
  path.join(assetDir, sources.car),
  path.join(publicBrand, 'mercedes.png'),
  path.join(publicBrand, 'mercedes.webp'),
)

const airport = path.join(assetDir, sources.airport)
for (const width of [1920, 1440, 960]) {
  await sharp(airport)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78, effort: 5 })
    .toFile(path.join(publicBrand, `airport-${width}.webp`))
}

const reference = path.join(assetDir, sources.reference)
const refMeta = await sharp(reference).metadata()
const sample = await sharp(reference)
  .extract({
    left: Math.max(0, refMeta.width - 180),
    top: 28,
    width: 80,
    height: 36,
  })
  .raw()
  .toBuffer({ resolveWithObject: true })

let r = 0
let g = 0
let b = 0
let n = 0
const px = sample.data
const ch = sample.info.channels
for (let i = 0; i < px.length; i += ch) {
  if (px[i] > 140 && px[i] > px[i + 2] + 40) {
    r += px[i]
    g += px[i + 1]
    b += px[i + 2]
    n += 1
  }
}

console.log(JSON.stringify({
  logo: logoMeta,
  car: carMeta,
  reference: { width: refMeta.width, height: refMeta.height },
  sampledRed: n ? { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n), n } : null,
}, null, 2))
