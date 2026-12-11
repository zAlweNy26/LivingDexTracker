import { defineEnv, string, url } from 'void/env'

export default defineEnv({
  BETTER_AUTH_URL: url(),
  BETTER_AUTH_SECRET: string(),

  GOOGLE_CLIENT_ID: string().optional(),
  GOOGLE_CLIENT_SECRET: string().optional(),

  FACEBOOK_CLIENT_ID: string().optional(),
  FACEBOOK_CLIENT_SECRET: string().optional(),

  MICROSOFT_CLIENT_ID: string().optional(),
  MICROSOFT_CLIENT_SECRET: string().optional(),

  NUXT_APP_SECRET: string().optional(),
})
