import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cached } from '../server/utils/cache'

const { kv, store } = vi.hoisted(() => {
  const store = new Map<string, unknown>()

  return {
    store,
    kv: {
      get: vi.fn(async (key: string) => store.get(key) ?? null),
      put: vi.fn(async (key: string, value: unknown) => {
        store.set(key, value)
      }),
    },
  }
})

vi.mock('void/kv', () => ({ kv }))

describe('homedex cache', () => {
  beforeEach(() => {
    store.clear()
    vi.clearAllMocks()
  })

  it('loads a value once and reuses it', async () => {
    const loader = vi.fn().mockResolvedValue([
      { ndex: 1 },
    ])

    await expect(cached('test:key', loader, 60)).resolves.toEqual([
      { ndex: 1 },
    ])
    await expect(cached('test:key', loader, 60)).resolves.toEqual([
      { ndex: 1 },
    ])

    expect(loader).toHaveBeenCalledTimes(1)
    expect(kv.put).toHaveBeenCalledWith('test:key', [
      { ndex: 1 },
    ], { ttl: 60 })
  })

  it('keeps cached values per key', async () => {
    await cached('detail:1', async () => ({ ndex: 1 }))
    await cached('detail:2', async () => ({ ndex: 2 }))

    await expect(cached('detail:1', async () => ({ ndex: 99 }))).resolves.toEqual({ ndex: 1 })
    await expect(cached('detail:2', async () => ({ ndex: 99 }))).resolves.toEqual({ ndex: 2 })
  })
})
