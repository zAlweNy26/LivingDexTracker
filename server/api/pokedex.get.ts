import { mapPokedexEntry, normalizePokedexLocale } from '#shared/utils/pokedex'
import { getHomedexService } from '../utils/homedex'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const locale = normalizePokedexLocale(typeof query.locale === 'string'
    ? query.locale
    : undefined)
  const species = await getHomedexService().getSpecies()

  setHeader(event, 'cache-control', 'public, max-age=300, s-maxage=604800, stale-while-revalidate=86400')

  return species.map(item => mapPokedexEntry(item, locale))
})
