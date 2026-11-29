import { expect, test, type Page } from '@playwright/test'

declare global {
  interface Window {
    storyZoom?: number
    storyView?: number[]
    storyDraws: number
  }
}

// Read the view matrix Three.js actually uploads. A DOM progress label alone
// cannot tell us which camera pose made it to the renderer.
async function observeCamera(page: Page) {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const viewUniforms = new WeakSet<WebGLUniformLocation>()
    const projectionUniforms = new WeakSet<WebGLUniformLocation>()
    const getLocation = gl.getUniformLocation
    gl.getUniformLocation = function (program, name) {
      const location = getLocation.call(this, program, name)
      if (name === 'projectionMatrix' && location) projectionUniforms.add(location)
      if (name === 'viewMatrix' && location) viewUniforms.add(location)
      return location
    }
    const upload = gl.uniformMatrix4fv
    gl.uniformMatrix4fv = function (location, transpose, data, ...range) {
      if (location && projectionUniforms.has(location)) window.storyZoom = Array.from(data)[0]
      if (location && viewUniforms.has(location)) {
        window.storyView = Array.from(data).slice(0, 16)
      }
      return upload.call(this, location, transpose, data, ...range)
    }
    window.storyDraws = 0
    const draw = gl.drawElements
    gl.drawElements = function (...args) {
      window.storyDraws++
      return draw.apply(this, args)
    }
  })
}

async function readView(page: Page) {
  return page.evaluate(() => window.storyView?.map(value => Number(value.toFixed(3))).join(','))
}

async function goTo(page: Page, id: string) {
  await page.locator(id).evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'start' }))
}

test('pinned wheel and headlamp views reverse exactly, resize and rest between scrolls', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await observeCamera(page)
  await page.goto('/')
  const stage = page.locator('.studio-stage')
  await expect(stage).toHaveAttribute('data-state', 'ready', { timeout: 30_000 })
  await expect.poll(() => readView(page)).toBeTruthy()
  const overview = await readView(page)
  await goTo(page, '#front-wheel')
  await expect.poll(() => readView(page)).not.toBe(overview)
  await expect(stage).toBeInViewport()
  await page.screenshot({ path: testInfo.outputPath('wheel.png') })
  const wheel = await readView(page)
  await goTo(page, '#headlamp')
  await expect.poll(() => readView(page)).not.toBe(wheel)
  await expect(stage).toBeInViewport()
  await page.screenshot({ path: testInfo.outputPath('headlamp.png') })
  const lamp = await readView(page)
  expect(lamp).not.toBe(overview)
  await page.evaluate(() => {
    for (const id of ['showroom', 'headlamp', 'front-wheel']) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    }
  })
  await expect.poll(() => readView(page)).toBe(wheel)
  await page.setViewportSize({ width: 390, height: 844 })
  await goTo(page, '#front-wheel')
  await expect(page.locator('canvas')).toHaveCount(1)
  await expect(page.locator('#front-wheel')).toBeInViewport()
  await page.screenshot({ path: testInfo.outputPath('mobile-wheel.png') })
  await expect.poll(() => page.evaluate(async () => {
    const before = window.storyDraws
    await new Promise(resolve => setTimeout(resolve, 500))
    return window.storyDraws - before
  })).toBe(0)
  const mobileDetail = await readView(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.story-stage')).not.toHaveCSS('position', 'sticky')
  await expect(page.getByRole('img', { name: 'Three-quarter studio view of the vehicle' })).toBeVisible()
  await expect.poll(() => readView(page)).not.toBe(mobileDetail)
  const staticView = await readView(page)
  await goTo(page, '#headlamp')
  await expect.poll(() => readView(page)).toBe(staticView)
})

test('a deferred model opens at the requested chapter without replaying the hero', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await observeCamera(page)
  let resume!: () => void
  const gate = new Promise<void>(resolve => { resume = resolve })
  await page.route('**/models/vehicle.glb', async route => {
    await gate
    await route.continue()
  })
  await page.goto('/#headlamp', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('#headlamp')).toBeInViewport()
  const stage = page.locator('.studio-stage')
  await expect(stage).toHaveAttribute('data-state', 'loading')
  await stage.evaluate(element => {
    new MutationObserver(() => {
      if (element.getAttribute('data-state') === 'revealing') element.setAttribute('data-replayed', 'true')
    }).observe(element, { attributes: true, attributeFilter: ['data-state'] })
  })
  resume()
  await expect(stage).toHaveAttribute('data-state', 'ready', { timeout: 30_000 })
  await expect(stage).not.toHaveAttribute('data-replayed', 'true')
  const lamp = await readView(page)
  expect(lamp).toBeTruthy()
  await goTo(page, '#showroom')
  await expect.poll(() => readView(page)).not.toBe(lamp)
  await goTo(page, '#headlamp')
  await expect.poll(() => readView(page)).toBe(lamp)
})

async function openVisitorCamera(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await observeCamera(page)
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Inspect vehicle').click({ timeout: 30_000 })
  const canvas = page.locator('.studio-canvas')
  await expect.poll(() => readView(page)).toBeTruthy()
  const original = await readView(page)
  return { button, canvas, original }
}

test('visitor camera rotates a full turn and frames five inspection presets', async ({ page }) => {
  const { button, canvas, original } = await openVisitorCamera(page)
  await canvas.press('ArrowRight')
  await expect.poll(() => readView(page)).not.toBe(original)
  await button('Rotate right').evaluate((element: HTMLButtonElement) => {
    for (let step = 1; step < 24; step++) element.click()
  })
  await expect.poll(() => readView(page)).toBe(original)
  await button('Inspect front wheel').click()
  await expect.poll(() => readView(page)).not.toBe(original)
  const camera = page.getByRole('combobox', { name: 'Camera view' })
  const poses = new Set<string | undefined>()
  for (const option of ['front', 'side', 'rear', 'wheel', 'lamp']) {
    const before = await readView(page)
    await camera.selectOption(option)
    await expect.poll(() => readView(page)).not.toBe(before)
    poses.add(await readView(page))
  }
  expect(poses.size).toBe(5)
  await canvas.press('Home')
  await expect.poll(() => readView(page)).toBe(original)
})

test('visitor camera clamps zoom and reset restores the original projection', async ({ page }) => {
  const { button, original } = await openVisitorCamera(page)
  const readZoom = () => page.evaluate(() => window.storyZoom)
  const initialZoom = await readZoom()
  expect(initialZoom).toBeDefined()
  for (const name of ['Zoom in', 'Zoom out']) {
    const before = await readZoom()
    // Burst input exercises the same native button handler used by individual clicks.
    await button(name).evaluate((element: HTMLButtonElement) => {
      for (let step = 0; step < 30; step++) element.click()
    })
    await expect.poll(() => readZoom()).not.toBe(before)
    const limit = await readZoom()
    await button(name).evaluate((element: HTMLButtonElement) => element.click())
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    expect(await readZoom()).toBe(limit)
  }
  await button('Reset view').click()
  await expect.poll(() => readView(page)).toBe(original)
  await expect.poll(readZoom).toBe(initialZoom)
})

test('visitor camera accepts a mouse drag after reset and rests after drawing', async ({ page }, testInfo) => {
  const { button, canvas, original } = await openVisitorCamera(page)
  await canvas.press('ArrowRight')
  await expect.poll(() => readView(page)).not.toBe(original)
  await button('Reset view').click()
  await expect.poll(() => readView(page)).toBe(original)
  await expect(page.locator('.studio-stage')).toHaveAttribute('data-inspecting', 'true')
  const box = await canvas.boundingBox()
  if (!box) throw new Error('Missing visitor canvas')
  const from = { x: box.x + box.width * 0.45, y: box.y + box.height * 0.5 }
  expect(await page.evaluate(point => document.elementFromPoint(point.x, point.y) ===
    document.querySelector('.studio-canvas canvas'), from)).toBe(true)
  const drawsBeforeDrag = await page.evaluate(() => window.storyDraws)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + 75, from.y, { steps: 5 })
  await page.mouse.up()
  await expect.poll(() => readView(page)).not.toBe(original)
  const dragDraws = await page.evaluate(() => window.storyDraws) - drawsBeforeDrag
  expect(dragDraws).toBeGreaterThan(0)
  await page.screenshot({ path: testInfo.outputPath('visitor-desktop.png') })
  await expect.poll(() => page.evaluate(async () => {
    const before = window.storyDraws
    await new Promise(resolve => setTimeout(resolve, 500))
    return window.storyDraws - before
  })).toBe(0)
  await testInfo.attach('visitor-draws', { body: JSON.stringify({ dragDraws, idleDrawsOver500ms: 0 }), contentType: 'application/json' })
  await canvas.press('Escape')
  await expect(button('Inspect vehicle')).toBeVisible()
})

test.describe('touch inspection', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('horizontal touch rotates while vertical touch scrolls the document', async ({ page }, testInfo) => {
    await observeCamera(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Inspect vehicle' }).click({ timeout: 30_000 })
    const canvas = page.locator('.studio-canvas')
    const before = await readView(page)
    const box = await canvas.boundingBox()
    if (!box) throw new Error('Missing touch canvas')
    const start = { x: Math.round(box.x + box.width * 0.4), y: Math.round(box.y + box.height * 0.65) }
    const cdp = await page.context().newCDPSession(page)
    const swipe = async (dx: number, dy: number) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
      for (let i = 1; i <= 5; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + dx * i / 5, y: start.y + dy * i / 5 }] })
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await swipe(80, 0)
    await expect.poll(() => readView(page)).not.toBe(before)
    await page.screenshot({ path: testInfo.outputPath('visitor-mobile.png') })
    const scroll = await page.evaluate(() => window.scrollY)
    await swipe(0, -90)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scroll)
    await goTo(page, '#headlamp')
    await expect(page.getByRole('button', { name: 'Inspect vehicle' })).toBeVisible()
    await expect(page.getByRole('img', { name: 'Front headlamp and hood detail' })).toBeVisible()
    await cdp.detach()
  })
})
