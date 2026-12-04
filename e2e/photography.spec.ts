import { expect, test, type Page } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

async function inspect(page: Page) {
  await page.goto('/')
  await page.getByRole('radio', { name: 'Atlantic blue' }).check()
  await page.getByRole('radio', { name: 'Satin' }).check()
  await page.getByRole('button', { name: 'Inspect vehicle' }).click()
  await page.getByLabel('Graphics quality').selectOption('high')
}

function pngDescription(png: Buffer) {
  expect(png.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  for (let offset = 8; offset + 12 <= png.length;) {
    const length = png.readUInt32BE(offset)
    const kind = png.toString('ascii', offset + 4, offset + 8)
    const payload = png.subarray(offset + 8, offset + 8 + length)
    const header = Buffer.from('Description\0\0\0\0\0')
    if (kind === 'iTXt' && payload.subarray(0, header.length).equals(header)) {
      return payload.subarray(header.length).toString('utf8')
    }
    offset += length + 12
  }
  throw new Error('Missing uncompressed PNG description')
}

test('a missing license notice reports an export error and keeps the photo controls usable', async ({ page }) => {
  await page.route('**/models/CREDITS.txt', route => route.fulfill({ status: 404, body: '' }))
  await inspect(page)
  await page.getByRole('button', { name: 'Photography mode' }).click()
  let downloads = 0
  page.on('download', () => downloads++)
  await page.getByRole('button', { name: 'Export PNG' }).click()
  await expect(page.getByText('PNG export failed. Try again.')).toBeVisible()
  expect(downloads).toBe(0)
  await expect(page.getByRole('button', { name: 'Export PNG' })).toBeEnabled()
})

for (const [ratio, height] of [['3:2', 800], ['1:1', 1200], ['16:9', 675]] as const) {
  test(`exports the configured vehicle and visible crop at ${ratio}`, async ({ page }, info) => {
    if (ratio === '1:1') await page.setViewportSize({ width: 320, height: 740 })
    await page.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype
      const draw = gl.drawElements
      window.vehicleDraws = 0
      gl.drawElements = function (...args) {
        window.vehicleDraws++
        if (this.drawingBufferWidth === 1200) document.documentElement.dataset.captureHeight = String(this.drawingBufferHeight)
        return draw.apply(this, args)
      }
    })
    await inspect(page)
    await page.getByRole('button', { name: 'Photography mode' }).click()
    await page.getByLabel('Aspect ratio').selectOption(ratio)
    const frame = page.locator('.photo-frame')
    const preview = await frame.screenshot()
    await page.getByRole('checkbox', { name: 'Framing guides' }).check()
    await expect(frame).toHaveAttribute('data-guides', 'true')
    if (ratio === '1:1') expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await page.screenshot({ path: info.outputPath('photography-controls.png'), fullPage: true })
    const start = Date.now()
    const size = () => page.locator('.studio-stage canvas').evaluate((c: HTMLCanvasElement) => [c.width, c.height])
    const interactive = await size()
    const downloadEvent = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Export PNG' }).click()
    const download = await downloadEvent
    const path = info.outputPath(download.suggestedFilename())
    await download.saveAs(path)
    const elapsed = Date.now() - start
    await expect(page.locator('html')).toHaveAttribute('data-capture-height', String(height))
    expect(await size()).toEqual(interactive)
    const png = await readFile(path)
    expect(pngDescription(png)).toBe(await readFile('public/models/CREDITS.txt', 'utf8'))
    const metrics = await page.evaluate(async ({ preview, exported }) => {
      const decode = async (data: string) => {
        const response = await fetch('data:image/png;base64,' + data)
        return createImageBitmap(await response.blob())
      }
      const [reference, result] = await Promise.all([decode(preview), decode(exported)])
      const sample = (image: ImageBitmap) => {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 64
        const ctx = canvas.getContext('2d')!
        // Sample inside the frame, clear of borders and visible attribution.
        ctx.drawImage(image, image.width * .08, image.height * .08, image.width * .84, image.height * .78, 0, 0, 64, 64)
        return ctx.getImageData(0, 0, 64, 64).data
      }
      const a = sample(reference), b = sample(result)
      let error = 0, blue = 0
      for (let i = 0; i < b.length; i += 4) {
        if (b[i + 2]! > b[i]! + 20) blue++
        for (let c = 0; c < 3; c++) error += Math.abs(a[i + c]! - b[i + c]!)
      }
      return { width: result.width, height: result.height, frameAspect: reference.width / reference.height,
        averageRgbError: error / (64 * 64 * 3), bluePixels: blue }
    }, { preview: preview.toString('base64'), exported: png.toString('base64') })
    const idle = await page.evaluate(async () => {
      const start = window.vehicleDraws
      await new Promise(resolve => setTimeout(resolve, 500))
      return window.vehicleDraws - start
    })
    expect(idle).toBe(0)
    await writeFile(info.outputPath('capture-metrics.json'), JSON.stringify({ ...metrics, elapsed, bytes: png.length, interactive, idle }))
    expect(metrics.width).toBe(1200)
    expect(metrics.height).toBe(height)
    expect(metrics.frameAspect).toBeCloseTo(1200 / height, 1)
    expect(metrics.bluePixels).toBeGreaterThan(50)
    expect(metrics.averageRgbError).toBeLessThan(12)
    await expect(page.getByLabel('Configuration summary')).toContainText('Atlantic blue · Satin')
  })
}

test('restores the inspection camera and returns to zero idle draws', async ({ page }) => {
  await page.addInitScript(() => {
    window.vehicleDraws = 0
    for (const name of ['drawElements', 'drawArrays'] as const) {
      const gl = WebGL2RenderingContext.prototype
      Reflect.set(gl, name, new Proxy(gl[name], { apply(target, ctx, args) {
        window.vehicleDraws++
        return Reflect.apply(target, ctx, args)
      } }))
    }
  })
  await inspect(page)
  const view = page.getByLabel('Camera view')
  await view.selectOption('side')
  const canvas = page.locator('.studio-stage canvas')
  const style = '.vehicle-hotspot, .photo-mask { visibility: hidden !important }'
  const before = await canvas.screenshot({ style })
  await page.getByRole('button', { name: 'Photography mode' }).click()
  await view.selectOption('rear')
  expect((await canvas.screenshot({ style })).equals(before)).toBe(false)
  await page.getByRole('button', { name: 'Exit photography' }).click()
  await expect(page.getByRole('button', { name: 'Exit inspection' })).toBeVisible()
  expect((await canvas.screenshot({ style })).equals(before)).toBe(true)
  const idle = await canvas.evaluate(async (element: HTMLCanvasElement) => {
    const before = window.vehicleDraws
    await new Promise(resolve => setTimeout(resolve, 500))
    return { before, draws: window.vehicleDraws - before,
      preserve: element.getContext('webgl2')?.getContextAttributes()?.preserveDrawingBuffer }
  })
  expect(idle.before).toBeGreaterThan(0)
  expect(idle.draws).toBe(0)
  expect(idle.preserve).toBe(false)
})

for (const cause of ['exit', 'context loss'] as const) {
  test(`${cause} cancels an in-flight PNG before downloading`, async ({ page }) => {
    await page.addInitScript(() => {
      const encode = HTMLCanvasElement.prototype.toBlob
      HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
        encode.call(this, blob => {
          window.addEventListener('release-png', () => callback(blob), { once: true })
          document.documentElement.dataset.pngReady = 'true'
        }, ...args)
      }
      const click = HTMLAnchorElement.prototype.click
      HTMLAnchorElement.prototype.click = function () {
        if (this.download) document.documentElement.dataset.downloaded = 'true'
        click.call(this)
      }
    })
    await inspect(page)
    await page.getByRole('button', { name: 'Photography mode' }).click()
    await page.getByRole('button', { name: 'Export PNG' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-png-ready', 'true')
    if (cause === 'exit') {
      await page.getByLabel('Aspect ratio').press('Escape')
      await expect(page.getByRole('button', { name: 'Photography mode' })).toBeFocused()
    } else {
      await page.locator('.studio-stage canvas').evaluate((element: HTMLCanvasElement) => {
        element.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext()
      })
      await expect(page.locator('.studio-stage')).toHaveAttribute('data-state', 'lost')
      await expect(page.getByRole('link', { name: 'Vehicle credits' })).toBeVisible()
    }
    await page.evaluate(async () => {
      window.dispatchEvent(new Event('release-png'))
      await new Promise(resolve => setTimeout(resolve, 100))
    })
    await expect(page.getByRole('button', { name: 'Export PNG' })).toHaveCount(0)
    expect(await page.locator('html').getAttribute('data-downloaded')).toBeNull()
  })
}

test('a keyboard user can reach unobstructed paint controls below mobile photography', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Inspect vehicle' }).click()
  await page.getByRole('button', { name: 'Photography mode' }).click()
  await page.getByRole('button', { name: 'Export PNG' }).focus()
  const paint = page.getByRole('radio', { name: 'Champagne' })
  for (let tab = 0; tab < 8 && !await paint.evaluate(el => el === document.activeElement); tab++) {
    await page.keyboard.press('Tab')
  }
  await expect(paint).toBeFocused()
  await expect.poll(() => paint.evaluate(el => {
    const bounds = el.getBoundingClientRect()
    return document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2) === el
  })).toBe(true)
})
