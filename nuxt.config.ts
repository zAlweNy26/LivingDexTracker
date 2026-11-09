import { resolve } from 'node:path'
import { voidPlugin } from 'void'
import pkg from './package.json'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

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

  ssr: true,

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
    'nuxt-vitalizer',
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

  future: {
    compatibilityVersion: 4,
  },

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
        baseURL: 'https://homedex.danyalwe.me',
        schema: 'https://homedex.danyalwe.me/openapi.json',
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
    url: 'https://livingdex.danyalwe.me',
    name: 'LivingDex Tracker',
  },

  seo: {
    redirectToCanonicalSiteUrl: true,
    debug: process.env.NODE_ENV === 'development',
  },

  vitalizer: {
    disablePrefetchLinks: true,
  },

  security: {
    nonce: true,
    headers: {
      contentSecurityPolicy: {
        'img-src': ['\'self\'', 'data:', 'https://images.homedex.danyalwe.me'],
      },
    },
  },

  i18n: {
    baseUrl: 'https://livingdex.danyalwe.me',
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
    routeRules: {
      '/_nuxt/**': {
        headers: { 'cache-control': `public,max-age=${60 * 60 * 24 * 7},s-maxage=${60 * 60 * 24 * 7}` },
      },
    },
  },

  routeRules: {
    '/boxes': { ssr: false, robots: false },
    '/__compodium__/**': { robots: false },
    '/api/**': { cors: true },
  },

  $development: {
    devtools: {
      enabled: true,
      timeline: {
        enabled: true,
      },
    },
    seo: {
      debug: true,
    },
  },

  $production: {
    debug: false,
    devtools: {
      enabled: false,
    },
  },

  $env: {
    debug: {
      debug: true,
    },
  },
})
