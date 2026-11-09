import { mapPokedexGeneration, normalizePokedexLocale } from '#shared/utils/pokedex'
import { cached } from '../utils/cache'

export default defineEventHandler(async (event) => {
  const locale = normalizePokedexLocale(getQuery(event).locale as string | undefined)
  const { $homedex } = useNitroApp()

  const [generations, games] = await Promise.all([
    cached('pokedex:generations:v2', () => $homedex('/v1/generations')),
    cached('pokedex:games:v2', () => $homedex('/v1/games')),
  ])

  setHeader(event, 'cache-control', 'public, max-age=300, s-maxage=604800, stale-while-revalidate=86400')

  return generations.map(generation => mapPokedexGeneration(generation, games, locale))
})
