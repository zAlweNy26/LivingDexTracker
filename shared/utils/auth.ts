export type AuthAccess = 'guest' | 'user'

export interface AuthRedirectOptions {
  redirectUserTo?: string
  redirectGuestTo?: string
}

export function getAuthRedirect(
  only: AuthAccess | undefined,
  loggedIn: boolean,
  path: string,
  options: AuthRedirectOptions,
): string | null {
  if (only === 'guest' && loggedIn) {
    const target = options.redirectUserTo
    return target && target !== path
      ? target
      : null
  }

  if (only === 'user' && !loggedIn) {
    const target = options.redirectGuestTo
    return target && target !== path
      ? target
      : null
  }

  return null
}
