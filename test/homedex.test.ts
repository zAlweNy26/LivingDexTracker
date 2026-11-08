import { describe, expect, it, vi } from 'vitest'

vi.mock('void/env', () => ({
  env: {
    HOMEDEX_API_URL: 'https://homedex.test',
  },
}))

vi.mock('void/kv', () => ({
  kv: {
    get: vi.fn(),
    put: vi.fn(),
  },
}))

const { createHomedexService } = await import('../server/utils/homedex')

function createCache() {
  const store = new Map<string, unknown>()

  return {
    get: vi.fn(async <T>(key: string) => (store.get(key) as T | undefined) ?? null),
    put: vi.fn(async (key: string, value: unknown) => {
      store.set(key, value)
    }),
  }
}

function createFetcher(total = 1025) {
  return vi.fn(async (url: string, options?: { query?: Record<string, string | number> }) => {
    const offset = Number(options?.query?.offset ?? 0)
    const limit = Number(options?.query?.limit ?? 100)
    const count = Math.min(limit, total - offset)

    return {
      data: Array.from({ length: count }, (_, index) => ({
        ndex: offset + index + 1,
        slug: `pokemon-${offset + index + 1}`,
        generation: 1,
        name: { en: `Pokemon ${offset + index + 1}` },
        types: ['normal'],
        depositable: true,
        sprites: { 256: `https://images.example/${offset + index + 1}.webp` },
      })),
      meta: { total, limit, offset },
    }
  })
}

describe('homedex service', () => {
  it('aggregates all species in 11 calls and reuses the cache', async () => {
    const fetcher = createFetcher()
    const cache = createCache()
    const service = createHomedexService({
      apiUrl: 'https://homedex.test/',
      fetcher: fetcher as never,
      cache,
    })

    const first = await service.getSpecies()

    expect(first).toHaveLength(1025)
    expect(first[0]?.ndex).toBe(1)
    expect(first.at(-1)?.ndex).toBe(1025)
    expect(fetcher).toHaveBeenCalledTimes(11)
    expect(cache.put).toHaveBeenCalledTimes(1)

    const second = await service.getSpecies()

    expect(second).toHaveLength(1025)
    expect(fetcher).toHaveBeenCalledTimes(11)
  })

  it('caches detail responses by ndex', async () => {
    const fetcher = createFetcher()
    const cache = createCache()
    const service = createHomedexService({
      apiUrl: 'https://homedex.test',
      fetcher: fetcher as never,
      cache,
    })

    const detail = {
      ndex: 25,
      slug: 'pikachu',
      generation: 1,
      name: { en: 'Pikachu' },
      types: ['electric'],
      depositable: true,
      sprites: { 256: 'pikachu.webp' },
      category: { en: 'Mouse' },
      catchRate: 190,
      baseFriendship: 50,
      genderRate: 1,
      eggCycles: 10,
      isLegendary: false,
      isMythical: false,
      isBaby: false,
      isSubLegendary: false,
      isUltraBeast: false,
      isParadox: false,
      hasGenderDifferences: true,
      formsSwitchable: false,
      growthRate: 'medium',
      color: 'yellow',
      shape: 'quadruped',
      habitat: 'forest',
      eggGroups: ['field', 'fairy'],
      forms: [],
    }

    fetcher.mockResolvedValueOnce(detail)

    await expect(service.getDetail(25)).resolves.toEqual(detail)
    await expect(service.getDetail(25)).resolves.toEqual(detail)
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
})
