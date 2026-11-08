import { defu } from 'defu'
import { getAuthRedirect } from '#shared/utils/auth'

type MiddlewareOptions = false | {
  /**
   * Only apply auth middleware to guest or user
   */
  only?: 'guest' | 'user'
  /**
   * Redirect authenticated user to this route
   */
  redirectUserTo?: string
  /**
   * Redirect guest to this route
   */
  redirectGuestTo?: string
}

declare module '#app' {
  interface PageMeta {
    auth?: MiddlewareOptions
  }
}

declare module 'vue-router' {
  interface RouteMeta {
    auth?: MiddlewareOptions
  }
}

export default defineNuxtRouteMiddleware(async (to) => {
  if (to.meta?.auth === false) return

  const { loggedIn, options, fetchSession } = useAuth()
  const { only, redirectUserTo, redirectGuestTo } = defu(to.meta?.auth, options)

  if (only === 'guest') {
    const redirect = getAuthRedirect(only, loggedIn.value, to.path, { redirectUserTo, redirectGuestTo })
    if (redirect) return navigateTo(redirect)
  }

  if (import.meta.client) await fetchSession()

  if (only === 'user') {
    const redirect = getAuthRedirect(only, loggedIn.value, to.path, { redirectUserTo, redirectGuestTo })
    if (redirect) return navigateTo(redirect)
  }
})
