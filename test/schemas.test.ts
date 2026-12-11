import { describe, expect, it } from 'vitest'
import { makeResetPasswordSchema, makeSignInSchema, makeSignUpSchema } from '../app/utils/schemas'

const translate = (key: string) => key

describe('auth schemas', () => {
  it('accepts a valid sign-up payload', () => {
    const schema = makeSignUpSchema(translate)
    const result = schema.safeParse({
      email: 'user@example.com',
      username: 'trainer',
      password: 'Password1!',
      passwordConfirmation: 'Password1!',
    })

    expect(result.success).toBe(true)
  })

  it('rejects an invalid email', () => {
    const schema = makeSignUpSchema(translate)
    const result = schema.safeParse({
      email: 'not-an-email',
      username: 'trainer',
      password: 'Password1!',
      passwordConfirmation: 'Password1!',
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('auth.errors.email')
  })

  it('rejects mismatched passwords', () => {
    const schema = makeSignUpSchema(translate)
    const result = schema.safeParse({
      email: 'user@example.com',
      username: 'trainer',
      password: 'Password1!',
      passwordConfirmation: 'Password2!',
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues.some(issue => issue.message === 'auth.errors.passwordMatch')).toBe(true)
  })

  it('applies rememberMe default on sign-in', () => {
    const schema = makeSignInSchema(translate)
    const result = schema.parse({
      email: 'user@example.com',
      password: 'Password1!',
    })

    expect(result.rememberMe).toBe(false)
  })

  it('accepts a valid reset payload', () => {
    const schema = makeResetPasswordSchema(translate)
    const result = schema.safeParse({
      password: 'NewPassword1!',
      passwordConfirmation: 'NewPassword1!',
    })

    expect(result.success).toBe(true)
  })
})
