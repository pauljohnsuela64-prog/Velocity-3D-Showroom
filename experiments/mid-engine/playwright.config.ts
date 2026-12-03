import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4196'

export default defineConfig({
  testDir: '.',
  testMatch: 'compare.spec.ts',
  outputDir: '../../test-results/mid-engine-playwright',
  workers: 1,
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  webServer: {
    command: 'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4196 --strictPort',
    cwd: '../..',
    url: baseURL,
  },
})
