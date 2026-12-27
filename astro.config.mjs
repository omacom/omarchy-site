import locales from './src/i18n/locales.json' with { type: 'json' }
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { devPassthrough } from './scripts/dev-passthrough.mjs'
import { nationalThemeCss } from './scripts/national-theme-css.mjs'
import { nationalThemeOf } from './src/lib/national-sites.ts'
import { intlData } from './src/i18n/intl-data.ts'

const language = process.env.PUBLIC_SITE_LOCALE || 'en'
if (!Object.hasOwn(locales, language))
  throw new Error(`Unknown site language: ${language}`)
const homeTheme = nationalThemeOf(language)

// The static assembler and deployment workflows share dist/client.
export default defineConfig({
  server: { port: 3113 },
  output: 'static',
  site: locales[language].domain,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  outDir: language === 'en' ? './dist/client' : `./dist/${language}`,
  integrations: [react()],
  vite: {
    define: {
      __EDITION_INTL__: JSON.stringify(
        intlData(locales[language].formatLocale),
      ),
      __HOME_THEME__: JSON.stringify(homeTheme),
    },
    plugins: [nationalThemeCss(homeTheme?.id), tailwindcss(), devPassthrough()],
    optimizeDeps: {
      entries: ['!src/parked/**'],
      // Discover the router up front so Vite won't reload during first hydration.
      include: ['astro/virtual-modules/transitions-*.js'],
    },
    resolve: {
      // Array form: exact entries first, so the shims win over the prefixes.
      alias: [
        {
          find: './current-messages.ts',
          replacement: path.resolve(
            `./src/i18n/messages/${locales[language].contentLocale ?? language}.json`,
          ),
        },
        {
          find: '@locale',
          replacement: path.resolve(
            `./src/i18n/${locales[language].contentLocale ?? language}`,
          ),
        },
        {
          find: '@/lib/content',
          replacement: path.resolve('./src/astro/content-client.ts'),
        },
        {
          find: '@/lib/plugins',
          replacement: path.resolve('./src/astro/plugins-client.ts'),
        },
        {
          find: '@tanstack/react-router',
          replacement: path.resolve('./src/astro/router-shim.tsx'),
        },
        { find: '@', replacement: path.resolve('./src') },
        { find: '#', replacement: path.resolve('./src') },
      ],
    },
  },
})
