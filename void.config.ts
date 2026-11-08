import { defineConfig } from 'void/config'

export default defineConfig({
  database: {
    casing: 'snake_case',
  },
  email: {
    from: 'LivingDex <noreply@mail.danyalwe.me>',
  },
  worker: {
    compatibility_date: '2026-11-08',
    compatibility_flags: ['nodejs_compat', 'nodejs_als'],
  },
  cloudflare: {
    name: 'livingdex-tracker',
    routes: [
      {
        pattern: 'livingdex.danyalwe.me',
        custom_domain: true,
      },
    ],
  },
})
