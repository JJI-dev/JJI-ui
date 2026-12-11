import { chromium } from 'playwright'
// usage: node render.mjs url out.png
const [, , url, out] = process.argv
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
p.on('console', m => console.log('console:', m.text()))
p.on('pageerror', e => console.log('pageerror:', e.message))
await p.goto(url)
await p.waitForFunction(() => window.__done === true, null, { timeout: 120000 })
await p.locator('canvas').screenshot({ path: out })
console.log('saved', out)
await b.close()
