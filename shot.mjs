import puppeteer from 'puppeteer-core'

const [url, out, w = '1440', h = '900'] = process.argv.slice(2)

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: 'new',
  args: [
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--disable-gpu-sandbox',
    '--no-sandbox',
  ],
})

const page = await browser.newPage()
await page.setViewport({ width: Number(w), height: Number(h), deviceScaleFactor: 1 })
page.on('console', (m) => {
  if (m.type() === 'error') console.log('CONSOLE:', m.text())
})
page.on('pageerror', (e) => console.log('PAGEERROR:', e.message))

await page.goto(url, { waitUntil: 'networkidle2', timeout: 120000 })
await page.waitForFunction('window.__ready === true', { timeout: 120000 })
await page.screenshot({ path: out })
console.log('saved', out)
await browser.close()
