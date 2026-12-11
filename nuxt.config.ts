import { resolve } from 'node:path'
import { voidPlugin } from 'void'
import pkg from './package.json'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: {
    enabled: true,
    timeline: {
      enabled: true,
    },
  },

  experimental: {
    typedPages: true,
  },

  typescript: {
    tsConfig: {
      compilerOptions: {
        types: ['vitest/globals', 'void/env'],
      },
    },
  },

  sourcemap: {
    client: 'hidden',
  },

  vite: {
    plugins: [
      voidPlugin(),
    ],
  },

  modules: [
    'motion-v/nuxt',
    'nuxt-security',
    '@vueuse/nuxt',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@nuxt/ui',
    '@nuxt/content',
    'nuxt-open-fetch',
    '@nuxt/eslint',
    '@compodium/nuxt',
  ],

  runtimeConfig: {
    public: {
      version: pkg.version,
      auth: {
        redirectUserTo: '/boxes',
        redirectGuestTo: '/auth',
      },
    },
  },

  css: ['~/assets/main.css'],

  compatibilityDate: '2026-11-08',

  alias: {
    '@schema': resolve(import.meta.dirname, 'db/schema.ts'),
  },

  app: {
    pageTransition: {
      name: 'page',
      mode: 'out-in',
    },
    layoutTransition: {
      name: 'layout',
      mode: 'out-in',
    },
  },

  compodium: {
    includeLibraryCollections: true,
    extras: {
      colors: {
        primary: 'emerald',
        neutral: 'stone',
      },
    },
  },

  content: {
    database: {
      type: 'd1',
      bindingName: 'DB',
    },
    experimental: {
      sqliteConnector: 'native',
    },
  },

  openFetch: {
    clients: {
      homedex: {
        baseURL: 'https://homedex.danyn.dev',
        schema: 'https://homedex.danyn.dev/openapi.json',
      },
    },
  },

  icon: {
    serverBundle: 'local',
    customCollections: [
      {
        prefix: 'logo',
        dir: './app/assets/icons',
      },
    ],
  },

  colorMode: {
    classSuffix: '',
    preference: 'system',
    fallback: 'light',
    disableTransition: false,
  },

  site: {
    url: 'https://livingdex.danyn.dev',
    name: 'LivingDex Tracker',
  },

  seo: {
    redirectToCanonicalSiteUrl: true,
  },

  security: {
    nonce: true,
    // its esbuild `drop` is ignored by Vite 8 (oxc) and only prints a warning
    removeLoggers: false,
    headers: {
      contentSecurityPolicy: {
        'img-src': ['\'self\'', 'data:', 'https://images.homedex.danyn.dev'],
      },
    },
  },

  i18n: {
    baseUrl: 'https://livingdex.danyn.dev',
    experimental: {
      typedPages: true,
      typedOptionsAndMessages: 'default',
      alternateLinkCanonicalQueries: true,
    },
    compilation: {
      strictMessage: false,
    },
    locales: [
      {
        code: 'en',
        language: 'en-GB',
        name: 'English',
        file: 'en-GB.json',
        isCatchallLocale: true,
      },
      {
        code: 'it',
        language: 'it-IT',
        name: 'Italiano',
        file: 'it-IT.json',
      },
      {
        code: 'es',
        language: 'es-ES',
        name: 'Español',
        file: 'es-ES.json',
      },
      {
        code: 'fr',
        language: 'fr-FR',
        name: 'Français',
        file: 'fr-FR.json',
      },
      {
        code: 'de',
        language: 'de-DE',
        name: 'Deutsch',
        file: 'de-DE.json',
      },
    ],
    defaultLocale: 'en',
    strategy: 'no_prefix',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      alwaysRedirect: true,
      redirectOn: 'root',
    },
  },

  nitro: {
    preset: 'cloudflare_module',
    modules: ['void/nitro'],
    cloudflare: {
      dev: {
        configPath: './.void-wrangler.jsonc',
      },
    },
    experimental: {
      openAPI: true,
    },
  },

  routeRules: {
    '/boxes': { ssr: false, robots: false },
    '/__compodium__/**': { robots: false },
    '/api/**': { cors: true },
  },

  $development: {
    seo: {
      debug: true,
    },
  },

  $env: {
    debug: {
      debug: true,
    },
  },
})
