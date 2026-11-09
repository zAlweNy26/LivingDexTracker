import { mapPokedexDetail, normalizePokedexLocale } from '#shared/utils/pokedex'
import { cached } from '../../utils/cache'

export default defineEventHandler(async (event) => {
  const ndex = Number(getRouterParam(event, 'ndex'))

  if (!Number.isInteger(ndex) || ndex < 1 || ndex > 1025) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid Pokédex number',
    })
  }

  const query = getQuery(event)
  const locale = normalizePokedexLocale(typeof query.locale === 'string'
    ? query.locale
    : undefined)
  const { $homedex } = useNitroApp()

  try {
    const detail = await cached(`pokedex:detail:${ndex}:v1`, () =>
      $homedex('/v1/pokemon/{idOrName}', {
        path: {
          idOrName: String(ndex),
        },
      }),
    )

    setHeader(event, 'cache-control', 'public, max-age=300, s-maxage=604800, stale-while-revalidate=86400')

    return mapPokedexDetail(detail, locale)
  }
  catch (error) {
    if ((error as { statusCode?: number }).statusCode === 404) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Pokémon not found',
      })
    }

    throw error
  }
})
