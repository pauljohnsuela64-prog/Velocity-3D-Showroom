import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'showroom-release-metadata',
      transformIndexHtml() {
        const site = process.env.SITE_ORIGIN
        const environment = process.env.VERCEL_ENV
        if (environment === 'production' && !site) {
          throw new Error('Set SITE_ORIGIN to the approved public HTTPS origin for production.')
        }
        const url = site ? new URL(site) : undefined
        if (url && (url.protocol !== 'https:' || url.origin + '/' !== url.href)) {
          throw new Error('SITE_ORIGIN must be an HTTPS origin without credentials, a path, query or fragment.')
        }
        const image = url ? new URL('/social-preview.png', url).href : '/social-preview.png'
        return [
          { tag: 'meta', attrs: { property: 'og:image', content: image } },
          ...(url ? [
            { tag: 'link', attrs: { rel: 'canonical', href: url.href } },
            { tag: 'meta', attrs: { property: 'og:url', content: url.href } },
          ] : []),
          ...(environment === 'preview' ? [
            { tag: 'meta', attrs: { name: 'robots', content: 'noindex' } },
          ] : []),
        ]
      },
    },
  ],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
