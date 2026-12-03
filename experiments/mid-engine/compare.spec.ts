import { test, expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const destination = resolve('docs/reviews/phase-10-recessed-headlamp')

for (const variant of ['surface', 'improved']) {
  test(variant + ' inspection comparison', async ({ page }) => {
    await mkdir(destination, { recursive: true })
    await page.route('**/models/touring.glb', route => route.fulfill({
      path: resolve('test-results/mid-engine-experiment', variant + '.glb'),
      contentType: 'model/gltf-binary',
    }))
    await page.goto('/')
    const stage = page.locator('.studio-stage')
    await expect(stage).toHaveAttribute('data-state', 'ready', { timeout: 20000 })
    await page.getByLabel('Graphics quality').selectOption('high')
    await Promise.all([
      page.waitForResponse('**/models/touring.glb'),
      page.getByLabel('Vehicle collection').selectOption('touring'),
    ])
    await expect(stage).toHaveAttribute('data-state', 'ready', { timeout: 20000 })
    await page.getByRole('button', { name: 'Inspect vehicle' }).click()
    const canvas = stage.locator('canvas')
    async function capture(subject: string, label: string) {
      await expect(canvas).toHaveAttribute('aria-label', label)
      await page.evaluate(() => new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))))
      await canvas.screenshot({
        path: resolve(destination, variant + '-' + subject + '.png'),
        style: '.vehicle-hotspot { visibility: hidden }',
      })
    }
    await capture('overview', 'Interactive vehicle view')
    await page.getByRole('button', { name: 'Inspect front wheel' }).click()
    await capture('wheel', 'Front wheel and fender detail')
    await page.getByRole('button', { name: 'Reset view' }).click()
    await page.getByRole('button', { name: 'Inspect headlamp' }).click()
    await capture('headlamp', 'Front headlamp and hood detail')
  })
}
