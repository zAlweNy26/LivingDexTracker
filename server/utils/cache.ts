import { kv } from 'void/kv'

export const HOMEDEX_CACHE_TTL = 60 * 60 * 24 * 7

export async function cached<T>(key: string, loader: () => Promise<T>, ttl = HOMEDEX_CACHE_TTL): Promise<T> {
  const value = await kv.get<T>(key)

  if (value !== null)
    return value

  const fresh = await loader()
  await kv.put(key, fresh, { ttl })

  return fresh
}
