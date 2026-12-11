import { fetchAllPokedexSpecies, mapPokedexEntry, normalizePokedexLocale } from '#shared/utils/pokedex'
import { cached } from '../utils/cache'

const SPECIES_CACHE_KEY = 'pokedex:species:v1'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const locale = normalizePokedexLocale(typeof query.locale === 'string'
    ? query.locale
    : undefined)
  const { $homedex } = useNitroApp()

  const species = await cached(SPECIES_CACHE_KEY, () =>
    fetchAllPokedexSpecies((limit, offset) =>
      $homedex('/v1/pokemon', {
        query: { limit, offset },
      }),
    ),
  )

  setHeader(event, 'cache-control', 'public, max-age=300, s-maxage=604800, stale-while-revalidate=86400')

  return species.map(item => mapPokedexEntry(item, locale))
})
