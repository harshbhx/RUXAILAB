import { chromium } from 'playwright'

const base = process.env.BASE_URL || 'http://localhost:5173/'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1180, height: 600 }, deviceScaleFactor: 2 })

async function shot(mode, file, expand = false) {
  await page.goto(`${base}?mode=${mode}`)
  await page.waitForSelector('.v-data-table')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(800)
  if (expand) {
    await page.getByRole('button', { name: 'Show more' }).click()
    await page.mouse.move(5, 5)
    await page.waitForTimeout(400)
    const clicks = await page.locator('#row-clicks').getAttribute('data-count')
    console.log(`row clicks after toggle: ${clicks}`)
  } else if (mode === 'after') {
    const toggles = await page.getByRole('button', { name: 'Show more' }).count()
    console.log(`collapsed: ${toggles} Show more button(s)`)
  }
  await page.locator('#shot').screenshot({ path: file })
}

await shot('before', 'shots/1-before.png')
await shot('after', 'shots/2-after-collapsed.png')
await shot('after', 'shots/3-after-expanded.png', true)
await browser.close()
