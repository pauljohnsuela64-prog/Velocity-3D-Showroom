import { expect, test } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

declare global {
  interface Window {
    vehicleDraws: number
    vehicleReadyMs?: number
    revealStartMs?: number
  }
}

test('loads the vehicle on demand and shows a fallback if the graphics context is lost', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    window.vehicleDraws = 0
    for (const method of ['drawElements', 'drawArrays'] as const) {
      const original = WebGL2RenderingContext.prototype[method]
      Reflect.set(WebGL2RenderingContext.prototype, method, new Proxy(original, {
        apply(target, context, args: number[]) {
          window.vehicleDraws++
          return Reflect.apply(target, context, args)
        },
      }))
    }
    const observer = new MutationObserver(() => {
      if (window.revealStartMs === undefined && document.querySelector('.studio-stage[data-state="revealing"]')) {
        window.revealStartMs = performance.now()
      }
      if (document.querySelector('.studio-stage[data-state="ready"]')) {
        window.vehicleReadyMs = performance.now()
        observer.disconnect()
      }
    })
    observer.observe(document, { subtree: true, attributes: true, attributeFilter: ['data-state'] })
  })
  await page.goto('/')
  const stage = page.locator('.studio-stage')
  await stage.scrollIntoViewIfNeeded()
  await expect(stage).toHaveAttribute('data-state', 'ready', { timeout: 30_000 })
  const canvas = stage.locator('canvas')
  await expect(canvas).toBeVisible()
  const metrics = await canvas.evaluate((element) => {
    if (!(element instanceof HTMLCanvasElement)) throw new Error('Missing canvas')
    const gl = element.getContext('webgl2')
    if (!gl) throw new Error('No WebGL2 context')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const resource = performance.getEntriesByType('resource')
      .find((entry) => new URL(entry.name).pathname === '/models/vehicle.glb') as PerformanceResourceTiming
    return {
      readyMs: Math.round(window.vehicleReadyMs ?? performance.now()),
      revealMs: Math.round((window.vehicleReadyMs ?? 0) - (window.revealStartMs ?? Infinity)),
      modelBytes: resource.encodedBodySize,
      modelRequestMs: Math.round(resource.duration),
      drawingBuffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
      renderer: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    }
  })
  expect(metrics.modelBytes).toBeGreaterThan(0)
  expect(metrics.revealMs).toBeGreaterThan(0)
  const draws = await page.evaluate(() => window.vehicleDraws)
  expect(draws).toBeGreaterThan(0)
  await canvas.screenshot({
    path: testInfo.outputPath('vehicle.png'),
    style: '.stage-credit { visibility: hidden; }',
  })
  const idleDrawCount = await page.evaluate(async () => {
    const before = window.vehicleDraws
    await new Promise((resolve) => setTimeout(resolve, 500))
    return window.vehicleDraws - before
  })
  expect(idleDrawCount).toBe(0)
  await writeFile(testInfo.outputPath('measurement.json'), JSON.stringify({ ...metrics, draws, idleDrawCount }, null, 2))
  await canvas.evaluate((element) => {
    if (!(element instanceof HTMLCanvasElement)) throw new Error('Missing canvas')
    const extension = element.getContext('webgl2')?.getExtension('WEBGL_lose_context')
    if (!extension) throw new Error('Cannot simulate WebGL context loss')
    extension.loseContext()
  })
  await expect(stage).toHaveAttribute('data-state', 'lost')
  await expect(canvas).toHaveCount(0)
  await expect(page.getByLabel('Graphics quality')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Inspect vehicle' })).toHaveCount(0)
  await expect(stage.getByRole('status')).toBeVisible()
  const drawsAfterLoss = await page.evaluate(() => window.vehicleDraws)
  await page.getByRole('radio', { name: 'Atlantic blue' }).check()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => new Promise<void>(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))
  expect(await page.evaluate(() => window.vehicleDraws)).toBe(drawsAfterLoss)
  expect(errors).toEqual([])
})

test('announces loading and handles a missing model', async ({ page }) => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => { release = resolve })
  await page.route('**/models/vehicle.glb', async (route) => {
    await gate
    await route.fulfill({ status: 404 })
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const stage = page.locator('.studio-stage')
  await stage.scrollIntoViewIfNeeded()
  await expect(stage).toHaveAttribute('data-state', 'loading')
  await expect(stage.getByRole('status')).toBeVisible()
  release()
  await expect(stage).toHaveAttribute('data-state', 'error', { timeout: 30_000 })
  await expect(stage.getByRole('status')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
})

test('keeps the showroom usable when WebGL2 is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = new Proxy(original, {
      apply(target, canvas, args) {
        if (args[0] === 'webgl2') return null
        return Reflect.apply(target, canvas, args)
      },
    })
  })
  await page.goto('/')
  const stage = page.locator('.studio-stage')
  await stage.scrollIntoViewIfNeeded()
  await expect(stage).toHaveAttribute('data-state', 'unsupported')
  await expect(page.getByLabel('Graphics quality')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Inspect vehicle' })).toHaveCount(0)
  const still = stage.getByRole('img', { name: /vehicle/i })
  await expect.poll(() => still.evaluate(img => img instanceof HTMLImageElement && img.naturalWidth > 0)).toBe(true)
  await expect(stage.getByRole('status')).toBeVisible()
  await page.getByRole('link', { name: 'Explore the studio' }).click()
  await expect(page.getByRole('region', { name: 'The studio' })).toBeFocused()
})

test('navigating during a slow load skips the pending reveal', async ({ page }) => {
  let resume!: () => void
  const gate = new Promise<void>(resolve => { resume = resolve })
  await page.route('**/models/vehicle.glb', async route => {
    await gate
    await route.continue()
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const stage = page.locator('.studio-stage')
  await stage.scrollIntoViewIfNeeded()
  await page.getByRole('link', { name: 'Explore the studio' }).click()
  await expect(page.getByRole('region', { name: 'The studio' })).toBeFocused()
  await stage.evaluate(element => {
    new MutationObserver(() => {
      if (element.getAttribute('data-state') === 'revealing') element.setAttribute('data-played', 'true')
    }).observe(element, { attributes: true, attributeFilter: ['data-state'] })
  })
  resume()
  await expect(stage).toHaveAttribute('data-state', 'ready', { timeout: 30000 })
  await expect(stage).not.toHaveAttribute('data-played', 'true')
})

for (const interruption of ['skip', 'reduce', 'scroll'] as const) {
  test(`settles an active reveal on ${interruption} and preserves focus`, async ({ page }) => {
    // Hold the shot between focus and input so natural completion cannot activate credits.
    const start = new Date('2026-01-01T00:00:00Z')
    await page.clock.install({ time: start })
    await page.clock.pauseAt(new Date(start.getTime() + 1000))
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    const button = page.getByRole('button', { name: 'Skip reveal' })
    await expect.poll(async () => {
      await page.clock.runFor(32)
      return button.isVisible()
    }, { timeout: 30_000 }).toBe(true)
    await button.focus({ timeout: 30_000 })
    if (interruption === 'skip') await page.keyboard.press('Enter')
    else if (interruption === 'reduce') await page.emulateMedia({ reducedMotion: 'reduce' })
    else {
      await page.locator('#front-wheel').evaluate(element => element.scrollIntoView())
      await page.clock.runFor(100)
      await expect(page.getByRole('img', { name: 'Front wheel and fender detail' })).toBeVisible()
    }
    await expect(page.locator('.studio-stage')).toHaveAttribute('data-state', 'ready')
    await expect(page.getByRole('link', { name: 'Vehicle credits' })).toBeFocused()
  })
}

test('finishes the vehicle reveal when software-rendered frames arrive slowly', async ({ page }) => {
  await page.addInitScript(() => {
    const nativeFrame = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = callback => nativeFrame(timestamp => {
      if (document.querySelector('.studio-stage[data-state="revealing"]')) {
        setTimeout(() => callback(performance.now()), 750)
      } else {
        callback(timestamp)
      }
    })
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const stage = page.locator('.studio-stage')
  await stage.scrollIntoViewIfNeeded()
  await expect(stage).toHaveAttribute('data-state', 'revealing', { timeout: 30_000 })
  await expect(stage).toHaveAttribute('data-state', 'ready', { timeout: 6000 })
})

test('a reveal frame one millisecond before its endpoint still completes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    const frame = window.requestAnimationFrame.bind(window)
    const realNow = performance.now.bind(performance)
    let injectedTime: number | undefined
    let firstRevealFrame: number | undefined
    const origin = realNow()
    performance.now = () => injectedTime ?? realNow()
    window.requestAnimationFrame = callback => frame(timestamp => {
      const state = document.querySelector('.studio-stage')?.getAttribute('data-state')
      if (state === 'loading') injectedTime = origin
      if (state === 'revealing') {
        firstRevealFrame ??= timestamp
        injectedTime = origin + (firstRevealFrame === timestamp ? 1449 : 1500)
        document.documentElement.dataset.sampledEndpoint = 'true'
      }
      try { callback(timestamp) } finally { injectedTime = undefined }
    })
  })
  await page.goto('/')
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-state', 'ready', { timeout: 20_000 })
  await expect(page.locator('html')).toHaveAttribute('data-sampled-endpoint', 'true')
})
