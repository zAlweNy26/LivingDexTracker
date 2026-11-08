import { describe, expect, it } from 'vitest'
import { localizedName, mapPokedexDetail, mapPokedexEntry, mapPokedexForm, normalizePokedexLocale, pickSprite } from '#shared/utils/pokedex'

describe('pokedex mapping', () => {
  it('normalizes unknown locales to English', () => {
    expect(normalizePokedexLocale('it')).toBe('it')
    expect(normalizePokedexLocale('ja')).toBe('en')
    expect(normalizePokedexLocale(undefined)).toBe('en')
  })

  it('prefers the 256px sprite and falls back to other sizes', () => {
    expect(pickSprite({ 96: 'small.webp', 256: 'medium.webp' })).toBe('medium.webp')
    expect(pickSprite({ 512: 'large.webp' })).toBe('large.webp')
    expect(pickSprite({ 96: 'small.webp' })).toBe('small.webp')
    expect(pickSprite(null)).toBeNull()
  })

  it('localizes names and falls back to English', () => {
    expect(localizedName({ en: 'Bulbasaur', it: 'Bulbasaur IT' }, 'it')).toBe('Bulbasaur IT')
    expect(localizedName({ en: 'Bulbasaur', it: null }, 'it')).toBe('Bulbasaur')
  })

  it('maps a list item to a pokedex entry', () => {
    const entry = mapPokedexEntry({
      ndex: 1,
      slug: 'bulbasaur',
      generation: 1,
      name: { en: 'Bulbasaur', it: 'Bulbasaur' },
      types: ['grass', 'poison'],
      depositable: true,
      sprites: { 256: 'https://images.example/1.webp' },
    }, 'en')

    expect(entry).toEqual({
      ndex: 1,
      slug: 'bulbasaur',
      generation: 1,
      name: 'Bulbasaur',
      types: ['grass', 'poison'],
      depositable: true,
      sprite: 'https://images.example/1.webp',
      shinySprite: null,
    })
  })

  it('maps a form including its shiny sprite', () => {
    const form = mapPokedexForm({
      slug: 'bulbasaur',
      name: { en: 'Bulbasaur' },
      isDefault: true,
      category: 'default',
      depositable: true,
      isShinyLocked: false,
      shinyAvailability: [],
      canGigantamax: false,
      alphaIn: [],
      homeGames: ['scarlet-violet'],
      types: ['grass'],
      sprites: { 256: 'normal.webp' },
      shinySprites: { 256: 'shiny.webp' },
    }, 'en')

    expect(form.sprite).toBe('normal.webp')
    expect(form.shinySprite).toBe('shiny.webp')
    expect(form.homeGames).toEqual(['scarlet-violet'])
  })

  it('maps detail fields and forms', () => {
    const detail = mapPokedexDetail({
      ndex: 1,
      slug: 'bulbasaur',
      generation: 1,
      name: { en: 'Bulbasaur' },
      types: ['grass'],
      depositable: true,
      sprites: { 256: 'normal.webp' },
      category: { en: 'Seed' },
      catchRate: 45,
      baseFriendship: 50,
      genderRate: 1,
      eggCycles: 20,
      isLegendary: false,
      isMythical: false,
      isBaby: false,
      isSubLegendary: false,
      isUltraBeast: false,
      isParadox: false,
      hasGenderDifferences: false,
      formsSwitchable: false,
      growthRate: 'medium-slow',
      color: 'green',
      shape: 'quadruped',
      habitat: 'grassland',
      eggGroups: ['monster', 'grass'],
      forms: [],
    }, 'en')

    expect(detail.category).toBe('Seed')
    expect(detail.catchRate).toBe(45)
    expect(detail.eggGroups).toEqual(['monster', 'grass'])
  })
})
