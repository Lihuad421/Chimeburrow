import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import { writeFile } from 'node:fs/promises'
const compiled = await build({
  entryPoints: ['portraits.ts'],
  bundle: true,
  format: 'iife',
  globalName: 'Illustrations',
  write: false,
})
const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome', headless: true })
try {
  const tab = await browser.newPage()
  await tab.addScriptTag({ content: compiled.outputFiles[0].text })
  const uri = await tab.evaluate(() => Illustrations.portraits())
  if (!uri.startsWith('data:image/webp;base64,')) throw Error('WebP unavailable')
  const file = Buffer.from(uri.split(',')[1], 'base64')
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1536 768" width="1536" height="768">',
    '<image width="1536" height="768" xlink:href="' + uri + '"/>',
    '</svg>',
    '',
  ].join('\n')
  await writeFile('portraits.svg', svg)
  console.log('Rendered 18 portraits,', file.length, 'bytes')
} finally {
  await browser.close()
}
