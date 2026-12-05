import { expect, test } from '@playwright/test'
import { readdir, readFile } from 'node:fs/promises'

type HeaderRule = { source: string, headers: { key: string, value: string }[] }
const config = JSON.parse(await readFile('vercel.json', 'utf8')) as { headers: HeaderRule[] }

// Our source patterns use only regex capture groups, supported by Vercel's path syntax.
function configuredHeaders(pathname: string) {
  const headers = new Headers()
  for (const rule of config.headers) {
    if (new RegExp('^' + rule.source + '$').test(pathname)) {
      for (const header of rule.headers) headers.set(header.key, header.value)
    }
  }
  return headers
}

test('only content-hashed build outputs have immutable cache lifetimes', async () => {
  const assets = await readdir('dist/assets')
  expect(assets.length).toBeGreaterThan(0)
  for (const file of assets) {
    expect(file).toMatch(/-[\w-]{8,}\.(js|css)$/)
    expect(configuredHeaders('/assets/' + file).get('Cache-Control')).toContain('immutable')
  }
  for (const file of ['/', '/index.html', ...await readdir('public', { recursive: true })]) {
    const pathname = '/' + file.replaceAll('\\', '/').replace(/^\//, '')
    expect(configuredHeaders(pathname).get('Cache-Control')).toContain('must-revalidate')
  }
})

test('the configured response policy permits live inspection, PNG export and fallback', async ({ page }) => {
  expect(configuredHeaders('/').get('Content-Security-Policy')).toContain("script-src 'self'")
  const violations: string[] = []
  await page.exposeFunction('recordPolicyViolation', (directive: string) => violations.push(directive))
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', event => {
      Reflect.get(window, 'recordPolicyViolation')(event.effectiveDirective + ' ' + event.blockedURI)
    })
  })
  // Vite preview serves the actual build. Chromium enforces the headers on the document.
  await page.route('/', async route => {
    const response = await route.fetch()
    await route.fulfill({ response, headers: { ...response.headers(), ...Object.fromEntries(configuredHeaders('/')) } })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Inspect vehicle' }).click()
  await page.getByRole('radio', { name: 'Atlantic blue' }).check()
  await page.getByRole('button', { name: 'Photography mode' }).click()
  const downloadEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export PNG' }).click()
  const download = await downloadEvent
  expect(await download.failure()).toBeNull()
  await page.route('**/models/vehicle.glb', route => route.abort())
  await page.reload()
  const fallback = page.locator('.studio-stage img')
  await expect.poll(() => fallback.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  expect(violations).toEqual([])
})
