import { expect, test } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const destination = resolve('docs/reviews/phase-10-grand-touring')
const variants = ['original', 'gt'] as const
const views = ['overview', 'side', 'rear', 'wheel', 'headlamp'] as const

for (const variant of variants) {
  test(variant + ' five-view studio comparison', async ({ page }) => {
    await mkdir(destination, { recursive: true })
    if (variant === 'gt') {
      await page.route('**/models/vehicle.glb', route => route.fulfill({
        path: resolve('test-results/grand-touring/gt.glb'),
        contentType: 'model/gltf-binary',
      }))
    }
    await page.goto('/')
    const stage = page.locator('.studio-stage')
    await expect(stage).toHaveAttribute('data-state', 'ready', { timeout: 20000 })
    await page.getByLabel('Graphics quality').selectOption('high')
    await page.getByRole('button', { name: 'Inspect vehicle' }).click()
    const canvas = stage.locator('canvas')
    for (const view of views) {
      if (view !== 'overview') await page.getByLabel('Camera view').selectOption(view === 'headlamp' ? 'lamp' : view)
      const label = view === 'wheel' ? 'Front wheel and fender detail'
        : view === 'headlamp' ? 'Front headlamp and hood detail' : 'Interactive vehicle view'
      await expect(canvas).toHaveAttribute('aria-label', label)
      await page.evaluate(() => new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))))
      await canvas.screenshot({ path: resolve(destination, variant + '-' + view + '.png'), style: '.vehicle-hotspot { visibility: hidden }' })
    }
  })
}

test('assemble paired showroom views with credit', async ({ page }) => {
  const rows = []
  for (const view of views) {
    const images = await Promise.all(variants.map(async variant => {
      const png = await readFile(resolve(destination, variant + '-' + view + '.png'))
      return 'data:image/png;base64,' + png.toString('base64')
    }))
    rows.push({ view, images })
  }
  const sheet = await page.evaluate(async rows => {
    const canvas = document.createElement('canvas')
    canvas.width = 1120
    canvas.height = 2240
    const context = canvas.getContext('2d')!
    context.fillStyle = '#181818'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = '#f5efe4'
    context.font = '25px Segoe UI'
    for (const [index, row] of rows.entries()) {
      for (const [column, url] of row.images.entries()) {
        const image = new Image()
        image.src = url
        await image.decode()
        const x = column * 560 + 8
        const y = index * 437
        context.fillText((column === 0 ? 'CarConcept' : 'Grand Touring') + ' / ' + row.view, x, y + 27)
        context.drawImage(image, x, y + 35, 536, 402)
      }
    }
    context.font = '15px Segoe UI'
    context.fillText('Car Concept by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, based on Unity Fan’s Free Concept Car 004.', 8, 2207)
    context.fillText('CC BY 4.0 • creativecommons.org/licenses/by/4.0/ • Adapted for VELOCITY and the Grand Touring study. See accompanying credits.', 8, 2228)
    return canvas.toDataURL('image/png').split(',')[1]
  }, rows)
  await writeFile(resolve(destination, 'comparison.png'), Buffer.from(sheet, 'base64'))
})
