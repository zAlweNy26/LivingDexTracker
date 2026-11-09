import type { components } from '#open-fetch-schemas/homedex'

export const POKEDEX_LOCALES = ['en', 'it', 'es', 'fr', 'de'] as const

export type PokedexLocale = typeof POKEDEX_LOCALES[number]

export function normalizePokedexLocale(locale: string | undefined): PokedexLocale {
  return POKEDEX_LOCALES.includes(locale as PokedexLocale)
    ? locale as PokedexLocale
    : 'en'
}

export type LocalizedNames = Record<string, string | null | undefined>

export type HomedexPokemonListResponse = components['schemas']['pokemon.list']
export type HomedexPokemonListItem = HomedexPokemonListResponse['data'][number]
export type HomedexPokemonDetail = components['schemas']['pokemon.detail']
export type HomedexForm = HomedexPokemonDetail['forms'][number]
export type HomedexGeneration = components['schemas']['reference.generations'][number]
export type HomedexGameGroup = HomedexGeneration['games'][number]
export type HomedexGame = components['schemas']['reference.games'][number]

export async function fetchAllPokedexSpecies(
  fetchPage: (limit: number, offset: number) => Promise<HomedexPokemonListResponse>,
  pageSize = 100,
): Promise<HomedexPokemonListItem[]> {
  const first = await fetchPage(pageSize, 0)

  const requests: Promise<HomedexPokemonListResponse>[] = []

  for (let offset = pageSize; offset < first.meta.total; offset += pageSize)
    requests.push(fetchPage(pageSize, offset))

  const pages = await Promise.all(requests)

  return [
    ...first.data,
    ...pages.flatMap(page => page.data),
  ].sort((a, b) => a.ndex - b.ndex)
}

export interface PokedexGame {
  slug: string
  name: string
  color: string
}

export interface PokedexGeneration {
  id: number
  region: string
  debut: number
  count: number
  games: PokedexGame[]
}

export function formatRegionName(region: string): string {
  return region
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function mapPokedexGeneration(generation: HomedexGeneration, games: HomedexGame[], locale: PokedexLocale): PokedexGeneration {
  const gamesBySlug = new Map(games.map(game => [game.slug, game]))
  const seen = new Set<string>()
  const mappedGames: PokedexGame[] = []

  for (const group of generation.games) {
    for (const slug of group.versions) {
      const game = gamesBySlug.get(slug)

      if (!game || game.baseGame !== null) continue

      const name = localizedName(game.name, locale)

      if (!name || seen.has(name)) continue

      seen.add(name)
      mappedGames.push({
        slug,
        name,
        color: game.color,
      })
    }
  }

  return {
    id: generation.id,
    region: generation.region,
    debut: generation.debut,
    count: generation.count,
    games: mappedGames,
  }
}

export interface PokedexEntry {
  ndex: number
  slug: string
  generation: number
  name: string
  types: string[]
  depositable: boolean
  sprite: string | null
  shinySprite: string | null
}

export interface PokedexForm {
  slug: string
  name: string
  isDefault: boolean
  category: string
  types: string[]
  depositable: boolean
  isShinyLocked: boolean
  canGigantamax: boolean
  homeGames: string[]
  sprite: string | null
  shinySprite: string | null
}

export interface PokedexDetail extends PokedexEntry {
  category: string
  catchRate: number | null
  baseFriendship: number | null
  genderRate: number | null
  eggCycles: number | null
  isLegendary: boolean
  isMythical: boolean
  isBaby: boolean
  isSubLegendary: boolean
  isUltraBeast: boolean
  isParadox: boolean
  hasGenderDifferences: boolean
  formsSwitchable: boolean
  growthRate: string
  color: string
  shape: string
  habitat: string | null
  eggGroups: string[]
  forms: PokedexForm[]
}

export function pickSprite(sprites: Record<string, string> | null | undefined): string | null {
  if (!sprites) return null

  return sprites['256']
    ?? sprites['512']
    ?? sprites['96']
    ?? Object.values(sprites)[0]
    ?? null
}

export function localizedName(names: LocalizedNames | null | undefined, locale: PokedexLocale): string {
  if (!names) return ''

  return names[locale]
    ?? names.en
    ?? Object.values(names).find(value => typeof value === 'string' && value.length > 0)
    ?? ''
}

export function mapPokedexEntry(pokemon: HomedexPokemonListItem, locale: PokedexLocale): PokedexEntry {
  return {
    ndex: pokemon.ndex,
    slug: pokemon.slug,
    generation: pokemon.generation,
    name: localizedName(pokemon.name, locale),
    types: pokemon.types,
    depositable: pokemon.depositable,
    sprite: pickSprite(pokemon.sprites),
    shinySprite: null,
  }
}

export function mapPokedexForm(form: HomedexForm, locale: PokedexLocale): PokedexForm {
  return {
    slug: form.slug,
    name: localizedName(form.name, locale),
    isDefault: form.isDefault,
    category: form.category,
    types: form.types,
    depositable: form.depositable,
    isShinyLocked: form.isShinyLocked,
    canGigantamax: form.canGigantamax,
    homeGames: form.homeGames,
    sprite: pickSprite(form.sprites),
    shinySprite: pickSprite(form.shinySprites),
  }
}

export function mapPokedexDetail(pokemon: HomedexPokemonDetail, locale: PokedexLocale): PokedexDetail {
  const defaultForm = pokemon.forms.find(form => form.isDefault) ?? pokemon.forms[0]

  return {
    ndex: pokemon.ndex,
    slug: pokemon.slug,
    generation: pokemon.generation,
    name: localizedName(pokemon.name, locale),
    types: defaultForm?.types ?? [],
    depositable: pokemon.depositable,
    sprite: pickSprite(defaultForm?.sprites),
    shinySprite: pickSprite(defaultForm?.shinySprites),
    category: localizedName(pokemon.category, locale),
    catchRate: pokemon.catchRate,
    baseFriendship: pokemon.baseFriendship,
    genderRate: pokemon.genderRate,
    eggCycles: pokemon.eggCycles,
    isLegendary: pokemon.isLegendary,
    isMythical: pokemon.isMythical,
    isBaby: pokemon.isBaby,
    isSubLegendary: pokemon.isSubLegendary,
    isUltraBeast: pokemon.isUltraBeast,
    isParadox: pokemon.isParadox,
    hasGenderDifferences: pokemon.hasGenderDifferences,
    formsSwitchable: pokemon.formsSwitchable,
    growthRate: pokemon.growthRate,
    color: pokemon.color,
    shape: pokemon.shape,
    habitat: pokemon.habitat,
    eggGroups: pokemon.eggGroups,
    forms: pokemon.forms.map(form => mapPokedexForm(form, locale)),
  }
}
