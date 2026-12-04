/* global window, document, requestAnimationFrame, MutationObserver, WebGL2RenderingContext, performance, setTimeout, URL */
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import process from 'node:process'
import console from 'node:console'
import { gzipSync } from 'node:zlib'

const [outDir, label, evidence = 'test-results/phase12-measurements'] = process.argv.slice(2)
if (!outDir || !['baseline', 'final'].includes(label)) {
  throw new Error('Usage: node scripts/measure-showroom.mjs <Vite build directory> baseline|final [evidence directory]')
}
await mkdir(evidence, { recursive: true })
const server = await preview({ configFile: false, build: { outDir }, preview: { host: '127.0.0.1', port: 4326, strictPort: true } })
const url = 'http://127.0.0.1:4326'
let browser

function instrument() {
  const stats = window.showroomSample = { draws: 0, objects: {}, states: {} }
  const proto = WebGL2RenderingContext.prototype
  for (const kind of ['Buffer', 'Texture', 'Framebuffer', 'Renderbuffer', 'Program', 'VertexArray']) {
    const alive = new WeakSet()
    const count = stats.objects[kind] = { created: 0, deleted: 0 }
    for (const prefix of ['create', 'delete']) {
      const method = prefix + kind
      const original = proto[method]
      proto[method] = function (...args) {
        const result = original.apply(this, args)
        if (prefix === 'create' && result) { alive.add(result); count.created++ }
        if (prefix === 'delete' && alive.delete(args[0])) count.deleted++
        return result
      }
    }
  }
  for (const method of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
    const original = proto[method]
    proto[method] = function (...args) {
      stats.draws++
      return original.apply(this, args)
    }
  }
  new MutationObserver(() => {
    const state = document.querySelector('.studio-stage')?.dataset.state
    if (state && !(state in stats.states)) stats.states[state] = performance.now()
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-state'] })
}

async function sample(viewport, name, trial) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' })
  try {
    const page = await context.newPage()
    await page.addInitScript(instrument)
    await page.goto(url)
    await page.locator('.studio-stage[data-state="ready"]').waitFor()
    const load = await page.evaluate(() => {
      const entries = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
      const canvas = document.querySelector('canvas')
      const gl = canvas.getContext('webgl2')
      const debug = gl.getExtension('WEBGL_debug_renderer_info')
      return {
        renderer: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
        states: window.showroomSample.states,
        firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
        requests: entries.map(e => ({ path: new URL(e.name).pathname, transfer: e.transferSize, encoded: e.encodedBodySize })),
        drawsThroughReady: window.showroomSample.draws,
      }
    })
    if (trial === 1) await page.screenshot({ path: join(evidence, label + '-' + name + '.png') })
    await page.getByRole('button', { name: 'Inspect vehicle' }).click()
    await page.getByLabel('Graphics quality').selectOption('balanced')
    const orbit = await page.getByRole('button', { name: 'Rotate right' }).evaluate(async button => {
      const stats = window.showroomSample
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
      await frame()
      let previous = await frame()
      const start = stats.draws
      const intervals = []
      for (let step = 0; step < 12; step++) {
        button.click()
        const now = await frame()
        intervals.push(now - previous)
        previous = now
      }
      await frame()
      const finished = stats.draws
      await new Promise(resolve => setTimeout(resolve, 500))
      const canvas = document.querySelector('canvas')
      return { intervals, draws: finished - start, idle: stats.draws - finished, buffer: [canvas.width, canvas.height], allocated: stats.objects }
    })
    await page.locator('canvas').evaluate(canvas => canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await page.locator('.studio-stage[data-state="lost"]').waitFor()
    await page.locator('canvas').waitFor({ state: 'detached' })
    const afterLoss = await page.evaluate(() => window.showroomSample.objects)
    return { trial, name, load, orbit, afterLoss }
  } finally { await context.close() }
}

try {
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
  const assets = {}
  for (const file of await readdir(join(outDir, 'assets'))) {
    const bytes = await readFile(join(outDir, 'assets', file))
    assets[basename(file)] = { raw: bytes.length, gzip: gzipSync(bytes).length }
  }
  const report = { browser: browser.version(), assets, samples: [] }
  for (let trial = 1; trial <= 3; trial++) {
    for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
      const row = await sample(viewport, name, trial)
      report.samples.push(row)
      console.log(label, name, trial, Math.round(row.load.states.ready), 'ms ready;', row.orbit.draws, 'draws;', row.orbit.idle, 'idle')
      await writeFile(join(evidence, label + '.json'), JSON.stringify(report, null, 2) + '\n')
    }
  }
} finally {
  await browser?.close()
  await server.close()
}
