import { expect, test, type Page } from '@playwright/test'

declare global {
  interface Window { delayNextOrbitDraw?: boolean }
}

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

test('active orbit benchmark returns to zero idle draws', async ({ page }, info) => {
  await page.addInitScript(() => {
    window.vehicleDraws = 0
    const gl = WebGL2RenderingContext.prototype
    for (const method of ['drawElements', 'drawArrays'] as const) {
      const draw = gl[method]
      Reflect.set(gl, method, new Proxy(draw, {
        apply(target, context, args) {
          window.vehicleDraws++
          return Reflect.apply(target, context, args)
        },
      }))
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Inspect vehicle' }).click()
  const result = await page.getByRole('button', { name: 'Rotate right' }).evaluate(async (button: HTMLButtonElement, steps) => {
    const canvas = document.querySelector('canvas')!
    const frame = () => new Promise<number>(resolve => requestAnimationFrame(resolve))
    const start = window.vehicleDraws
    const times = []
    let previous = await frame()
    for (let i = 0; i < steps; i++) {
      button.click()
      const now = await frame()
      times.push(now - previous)
      previous = now
    }
    await frame()
    const draws = window.vehicleDraws
    await new Promise(resolve => setTimeout(resolve, 500))
    times.sort((a, b) => a - b)
    return { width: canvas.width, height: canvas.height, medianMs: times[Math.ceil(steps / 2) - 1], p95Ms: times[Math.ceil(steps * .95) - 1],
      draws: draws - start, idle: window.vehicleDraws - draws }
  }, process.env.VELOCITY_BENCHMARK ? 36 : 8)
  console.log('Orbit benchmark', result)
  await info.attach('orbit', { body: JSON.stringify(result), contentType: 'application/json' })
  expect(result.draws).toBeGreaterThan(0)
  expect(result.idle).toBe(0)
})

async function openConstrainedOrbit(page: Page) {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const original = gl.drawElements
    gl.drawElements = function (...args) {
      // Add one slow submission to an active orbit frame, never to an idle page.
      if (window.delayNextOrbitDraw) {
        window.delayNextOrbitDraw = false
        const until = performance.now() + 55
        while (performance.now() < until) { /* controlled renderer load */ }
      }
      return original.apply(this, args)
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Inspect vehicle' }).click()
  const quality = page.getByLabel('Graphics quality')
  const width = () => page.locator('canvas').evaluate((c: HTMLCanvasElement) => c.width)
  const high = await width()
  const orbit = () => page.getByRole('button', { name: 'Rotate right' }).evaluate(async (button: HTMLButtonElement) => {
    for (let i = 0; i < 8; i++) {
      window.delayNextOrbitDraw = true
      button.click()
      await new Promise(resolve => requestAnimationFrame(resolve))
    }
  })
  return { quality, width, high, orbit }
}

test('slow active frames reduce the automatic drawing buffer', async ({ page }) => {
  const { quality, width, high, orbit } = await openConstrainedOrbit(page)
  await orbit()
  await expect.poll(width).toBeLessThan(high)
  await expect(quality).toHaveValue('auto')
})

test('manual High restores the full buffer and holds during slow active frames', async ({ page }) => {
  const { quality, width, high, orbit } = await openConstrainedOrbit(page)
  // Start Auto at a known lower level without replaying the downgrade scenario.
  await quality.selectOption('balanced')
  await quality.selectOption('auto')
  await expect.poll(width).toBeLessThan(high)
  await quality.selectOption('high')
  await orbit()
  expect(await width()).toBe(high)
  await expect(quality).toHaveValue('high')
})

test('changing quality preserves the chosen paint and inspection pose through resize', async ({ page }) => {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const viewport = gl.viewport
    gl.viewport = function (x, y, width, height) {
      if (width === height) document.documentElement.dataset.squarePass = String(width)
      return viewport.call(this, x, y, width, height)
    }
  })
  await page.goto('/')
  await page.getByRole('radio', { name: 'Garnet' }).check()
  await page.getByRole('button', { name: 'Inspect vehicle' }).click()
  await page.getByLabel('Camera view').selectOption('wheel')
  const quality = page.getByLabel('Graphics quality')
  await quality.selectOption('economy')
  await expect(page.locator('html')).toHaveAttribute('data-square-pass', '256')
  await quality.selectOption('balanced')
  await expect(page.locator('html')).toHaveAttribute('data-square-pass', '512')
  await quality.selectOption('economy')
  await page.setViewportSize({ width: 1000, height: 800 })
  const canvas = page.locator('canvas')
  await expect.poll(() => canvas.evaluate((c: HTMLCanvasElement) => Math.abs(c.width - c.clientWidth * .65))).toBeLessThan(2)
  await expect(canvas).toHaveAttribute('aria-label', 'Front wheel and fender detail')
  await expect(page.getByLabel('Configuration summary')).toContainText('Garnet')
  await expect(page.getByRole('button', { name: 'Exit inspection' })).toBeVisible()
})

test('hidden documents defer scene updates until visible', async ({ page }) => {
  await page.addInitScript(() => {
    window.vehicleDraws = 0
    const gl = WebGL2RenderingContext.prototype
    const draw = gl.drawElements
    gl.drawElements = function (...args) {
      window.vehicleDraws++
      return draw.apply(this, args)
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Inspect vehicle' }).click()
  const draws = await page.evaluate(async () => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
    await new Promise(resolve => requestAnimationFrame(resolve))
    const before = window.vehicleDraws
    document.querySelector<HTMLButtonElement>('[aria-label="Rotate right"]')!.click()
    await new Promise(resolve => setTimeout(resolve, 250))
    return { before, after: window.vehicleDraws }
  })
  expect(draws.after).toBe(draws.before)
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(() => page.evaluate(() => window.vehicleDraws)).toBeGreaterThan(draws.after)
})
