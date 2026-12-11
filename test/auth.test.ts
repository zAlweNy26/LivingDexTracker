import { describe, expect, it } from 'vitest'
import { getAuthRedirect } from '#shared/utils/auth'

const options = {
  redirectUserTo: '/boxes',
  redirectGuestTo: '/auth',
}

describe('auth redirect', () => {
  it('redirects logged-in users away from guest pages', () => {
    expect(getAuthRedirect('guest', true, '/auth', options)).toBe('/boxes')
  })

  it('keeps guests on guest pages', () => {
    expect(getAuthRedirect('guest', false, '/auth', options)).toBeNull()
  })

  it('redirects guests away from user pages', () => {
    expect(getAuthRedirect('user', false, '/boxes', options)).toBe('/auth')
  })

  it('keeps logged-in users on user pages', () => {
    expect(getAuthRedirect('user', true, '/boxes', options)).toBeNull()
  })

  it('avoids redirect loops on the target route', () => {
    expect(getAuthRedirect('guest', true, '/boxes', options)).toBeNull()
    expect(getAuthRedirect('user', false, '/auth', options)).toBeNull()
  })

  it('does nothing without an access rule', () => {
    expect(getAuthRedirect(undefined, false, '/', options)).toBeNull()
  })
})
