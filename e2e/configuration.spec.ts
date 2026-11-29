import { expect, test } from '@playwright/test'

test('changing paint requests a draw and the settled showroom returns to idle', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    window.storyDraws = 0
    const gl = WebGL2RenderingContext.prototype
    const draw = gl.drawElements
    gl.drawElements = function (...args) {
      window.storyDraws++
      return draw.apply(this, args)
    }
  })
  await page.goto('/')
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-state', 'ready', { timeout: 30_000 })
  const radio = page.getByRole('radio', { name: 'Garnet' })
  await radio.scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => window.storyDraws)
  await radio.check()
  await expect.poll(() => page.evaluate(() => window.storyDraws)).toBeGreaterThan(before)
  const idle = await page.evaluate(async () => {
    const settled = window.storyDraws
    await new Promise(resolve => setTimeout(resolve, 500))
    return window.storyDraws - settled
  })
  expect(idle).toBe(0)
})

test('body paint and finish change the rendered car and reset restores its pixels', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
  // Retain the test framebuffer so samples exclude scrolling, cropping and compositor scaling.
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = new Proxy(getContext, {
      apply(target, canvas, args) {
        if (args[0] === 'webgl2') args[1] = { ...args[1], preserveDrawingBuffer: true }
        return Reflect.apply(target, canvas, args)
      },
    })
  })
  await page.goto('/')
  const stage = page.locator('.studio-stage')
  await expect(stage).toHaveAttribute('data-state', 'ready', { timeout: 30_000 })
  const canvas = stage.locator('canvas')
  const pixels = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())
  const stock = await pixels()
  const summary = page.getByLabel('Configuration summary')
  await page.getByRole('radio', { name: 'Atlantic blue' }).check()
  await expect(summary).toHaveText('Atlantic blue · Factory gloss')
  await expect.poll(async () => (await pixels()) === stock).toBe(false)
  const gloss = await pixels()
  await page.getByRole('radio', { name: 'Satin' }).check()
  await expect(summary).toHaveText('Atlantic blue · Satin')
  await expect.poll(async () => (await pixels()) === gloss).toBe(false)
  await page.screenshot({ path: info.outputPath('configuration-desktop.png'), fullPage: true })
  await page.getByRole('button', { name: 'Reset configuration' }).click()
  await expect(summary).toHaveText('Champagne · Factory gloss')
  await expect.poll(async () => (await pixels()) === stock).toBe(true)
})

test('phone keyboard selections work with the factory still when the model fails', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.route('**/models/vehicle.glb', route => route.abort())
  await page.goto('/')
  const blue = page.getByRole('radio', { name: 'Atlantic blue' })
  await blue.focus()
  await page.keyboard.press('Space')
  await expect(blue).toBeChecked()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Garnet' })).toBeChecked()
  await expect(page.getByLabel('Configuration summary')).toHaveText('Garnet · Factory gloss')
  await expect(page.locator('.stage-status')).toContainText('factory paint only')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.screenshot({ path: info.outputPath('configuration-phone.png') })
})
