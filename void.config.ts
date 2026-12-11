import { defineConfig } from 'void/config'

export default defineConfig({
  database: {
    casing: 'snake_case',
    readReplication: false,
  },
  email: {
    from: 'LivingDex <noreply@mail.danyn.dev>',
  },
  worker: {
    compatibility_date: '2026-11-08',
    compatibility_flags: ['nodejs_compat', 'nodejs_als'],
  },
  cloudflare: {
    name: 'livingdex-tracker',
    routes: [
      {
        pattern: 'livingdex.danyn.dev',
        custom_domain: true,
      },
    ],
  },
})
