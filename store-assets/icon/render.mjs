// Renderiza icon.svg a PNG RGBA (Play pide 32-bit con alfa para el icono de 512).
// Uso: node render.mjs <out.png> <px> [viewBox]
//   viewBox por defecto "0 0 108 108" (lienzo entero del adaptive icon);
//   para la ficha de Play se usa "18 18 72 72", lo que ensena el launcher.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'

const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(join(here, '../screenshots/package.json'))
const puppeteer = require('puppeteer')

const [out, px = '512', viewBox = '0 0 108 108'] = process.argv.slice(2)
const size = Number(px)
const svg = readFileSync(join(here, 'icon.svg'), 'utf8')
  .replace(/viewBox="[^"]*"/, `viewBox="${viewBox}" width="${size}" height="${size}"`)

const browser = await puppeteer.launch()
const page = await browser.newPage()
// Canvas en vez de screenshot: toDataURL siempre exporta RGBA, el screenshot de
// una pagina opaca sale en RGB de 24 bits.
const dataUrl = await page.evaluate(async (svg, size) => {
  const img = new Image()
  img.src = 'data:image/svg+xml;base64,' + btoa(svg)
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  canvas.getContext('2d').drawImage(img, 0, 0, size, size)
  return canvas.toDataURL('image/png')
}, svg, size)
await browser.close()
writeFileSync(out, Buffer.from(dataUrl.split(',')[1], 'base64'))
