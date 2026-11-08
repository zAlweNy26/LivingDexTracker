import { z } from 'zod'

type Translate = (key: string) => string

export function makeSignUpSchema(t: Translate) {
  return z.object({
    email: z.email({
      error: t('auth.errors.email'),
    }),
    username: z.string()
      .min(3, {
        error: t('auth.errors.usernameLength'),
      })
      .max(32, {
        error: t('auth.errors.usernameLength'),
      }),
    password: z.string()
      .min(8, {
        error: t('auth.errors.passwordLength'),
      })
      .max(32, {
        error: t('auth.errors.passwordLength'),
      }),
    passwordConfirmation: z.string()
      .min(8, {
        error: t('auth.errors.passwordLength'),
      })
      .max(32, {
        error: t('auth.errors.passwordLength'),
      }),
  }).refine(data => data.password === data.passwordConfirmation, {
    path: ['passwordConfirmation'],
    error: t('auth.errors.passwordMatch'),
  })
}

export type SignUpSchema = z.infer<ReturnType<typeof makeSignUpSchema>>

export function makeSignInSchema(t: Translate) {
  return z.object({
    email: z.email({
      error: t('auth.errors.email'),
    }),
    password: z.string()
      .min(8, {
        error: t('auth.errors.passwordLength'),
      })
      .max(32, {
        error: t('auth.errors.passwordLength'),
      }),
    rememberMe: z.boolean().default(false),
  })
}

export type SignInSchema = z.infer<ReturnType<typeof makeSignInSchema>>

export function makeResetPasswordSchema(t: Translate) {
  return z.object({
    password: z.string()
      .min(8, {
        error: t('auth.errors.passwordLength'),
      })
      .max(32, {
        error: t('auth.errors.passwordLength'),
      }),
    passwordConfirmation: z.string()
      .min(8, {
        error: t('auth.errors.passwordLength'),
      })
      .max(32, {
        error: t('auth.errors.passwordLength'),
      }),
  }).refine(data => data.password === data.passwordConfirmation, {
    path: ['passwordConfirmation'],
    error: t('auth.errors.passwordMatch'),
  })
}

export type ResetPasswordSchema = z.infer<ReturnType<typeof makeResetPasswordSchema>>
