import type { HomedexPokemonDetail, HomedexPokemonListItem, HomedexPokemonListResponse } from '#shared/utils/pokedex'
import { env } from 'void/env'
import { kv } from 'void/kv'

const PAGE_SIZE = 100
const CACHE_TTL = 60 * 60 * 24 * 7
const SPECIES_CACHE_KEY = 'pokedex:species:v1'

export interface HomedexCache {
  get: <T>(key: string) => Promise<T | null>
  put: (key: string, value: unknown, options?: { ttl?: number }) => Promise<void>
}

export type HomedexFetcher = <T>(url: string, options?: { query?: Record<string, string | number> }) => Promise<T>

export interface HomedexServiceOptions {
  apiUrl: string
  fetcher: HomedexFetcher
  cache: HomedexCache
  ttl?: number
}

export function createHomedexService({ apiUrl, fetcher, cache, ttl = CACHE_TTL }: HomedexServiceOptions) {
  const baseUrl = apiUrl.replace(/\/$/, '')

  async function fetchAllSpecies() {
    const first = await fetcher<HomedexPokemonListResponse>(`${baseUrl}/v1/pokemon`, {
      query: { limit: PAGE_SIZE, offset: 0 },
    })

    const requests: Promise<HomedexPokemonListResponse>[] = []

    for (let offset = PAGE_SIZE; offset < first.meta.total; offset += PAGE_SIZE) {
      requests.push(fetcher<HomedexPokemonListResponse>(`${baseUrl}/v1/pokemon`, {
        query: { limit: PAGE_SIZE, offset },
      }))
    }

    const pages = await Promise.all(requests)

    return [
      ...first.data,
      ...pages.flatMap(page => page.data),
    ].sort((a, b) => a.ndex - b.ndex)
  }

  async function getSpecies() {
    const cached = await cache.get<HomedexPokemonListItem[]>(SPECIES_CACHE_KEY)

    if (cached) return cached

    const species = await fetchAllSpecies()
    await cache.put(SPECIES_CACHE_KEY, species, { ttl })

    return species
  }

  async function getDetail(ndex: number) {
    const key = `pokedex:detail:${ndex}:v1`
    const cached = await cache.get<HomedexPokemonDetail>(key)

    if (cached) return cached

    const detail = await fetcher<HomedexPokemonDetail>(`${baseUrl}/v1/pokemon/${ndex}`)
    await cache.put(key, detail, { ttl })

    return detail
  }

  return {
    fetchAllSpecies,
    getSpecies,
    getDetail,
  }
}

export function getHomedexService() {
  return createHomedexService({
    apiUrl: env.HOMEDEX_API_URL,
    fetcher: $fetch as unknown as HomedexFetcher,
    cache: kv,
  })
}
