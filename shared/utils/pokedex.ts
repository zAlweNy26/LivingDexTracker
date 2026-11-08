export const POKEDEX_LOCALES = ['en', 'it', 'es', 'fr', 'de'] as const

export type PokedexLocale = typeof POKEDEX_LOCALES[number]

export function normalizePokedexLocale(locale: string | undefined): PokedexLocale {
  return POKEDEX_LOCALES.includes(locale as PokedexLocale)
    ? locale as PokedexLocale
    : 'en'
}

export interface LocalizedNames {
  en: string
  it?: string | null
  es?: string | null
  fr?: string | null
  de?: string | null
  ja?: string | null
  ja_romaji?: string | null
  ko?: string | null
  zh_hans?: string | null
  zh_hant?: string | null
}

export interface HomedexPokemonListItem {
  ndex: number
  slug: string
  generation: number
  name: LocalizedNames
  types: string[]
  depositable: boolean
  sprites: Record<string, string> | null
}

export interface HomedexPokemonListResponse {
  data: HomedexPokemonListItem[]
  meta: {
    total: number
    limit: number
    offset: number
  }
}

export interface HomedexForm {
  slug: string
  name: LocalizedNames
  isDefault: boolean
  category: string
  depositable: boolean
  isShinyLocked: boolean
  shinyAvailability: unknown[]
  canGigantamax: boolean
  alphaIn: string[]
  homeGames: string[]
  types: string[]
  sprites: Record<string, string> | null
  shinySprites: Record<string, string> | null
}

export interface HomedexPokemonDetail extends HomedexPokemonListItem {
  category: LocalizedNames
  catchRate: number
  baseFriendship: number
  genderRate: number
  eggCycles: number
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
  forms: HomedexForm[]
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
  catchRate: number
  baseFriendship: number
  genderRate: number
  eggCycles: number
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
  return {
    ...mapPokedexEntry(pokemon, locale),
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
