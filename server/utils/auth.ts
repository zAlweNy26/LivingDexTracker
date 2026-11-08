import type { BetterAuthOptions } from 'better-auth'
import * as schema from '@schema'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from 'void/db'
import { sendEmail } from 'void/email'
import { env } from 'void/env'
import { kv } from 'void/kv'
import { authOptions } from './auth.config'

function socialProviders() {
  const providers: NonNullable<BetterAuthOptions['socialProviders']> = {}

  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    providers.google = {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      prompt: 'select_account',
    }
  }

  if (env.FACEBOOK_CLIENT_ID && env.FACEBOOK_CLIENT_SECRET) {
    providers.facebook = {
      clientId: env.FACEBOOK_CLIENT_ID,
      clientSecret: env.FACEBOOK_CLIENT_SECRET,
    }
  }

  if (env.MICROSOFT_CLIENT_ID && env.MICROSOFT_CLIENT_SECRET) {
    providers.microsoft = {
      clientId: env.MICROSOFT_CLIENT_ID,
      clientSecret: env.MICROSOFT_CLIENT_SECRET,
    }
  }

  return providers
}

function createAuth() {
  return betterAuth({
    ...authOptions,
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.BETTER_AUTH_URL],
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema,
    }),
    secondaryStorage: {
      get: key => kv.get<string>(`_auth:${key}`),
      set: (key, value, ttl) => kv.put(`_auth:${key}`, value, { ttl }),
      delete: key => kv.delete(`_auth:${key}`),
      getAndDelete: async (key) => {
        const value = await kv.get<string>(`_auth:${key}`)
        await kv.delete(`_auth:${key}`)
        return value
      },
      increment: async (key, amount) => {
        const current = await kv.get<number>(`_auth:${key}`) ?? 0
        const next = current + amount
        await kv.put(`_auth:${key}`, next)
        return next
      },
    },
    emailAndPassword: {
      ...authOptions.emailAndPassword,
      sendResetPassword: async ({ user, url }) => {
        const result = await sendEmail({
          to: user.email,
          subject: 'Reset your LivingDex password',
          text: [
            `Hello ${user.name || 'Trainer'},`,
            '',
            'We received a request to reset your LivingDex password.',
            'Open the link below to choose a new password:',
            '',
            url,
            '',
            'If you did not request this, you can safely ignore this email.',
          ].join('\n'),
        })

        if (!result.ok)
          console.error('[auth] Failed to send password reset email', result)
      },
      revokeSessionsOnPasswordReset: true,
    },
    socialProviders: socialProviders(),
  })
}

let _auth: ReturnType<typeof createAuth> | undefined

export function serverAuth() {
  if (!_auth)
    _auth = createAuth()

  return _auth
}
