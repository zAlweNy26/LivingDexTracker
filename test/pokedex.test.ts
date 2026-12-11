import { describe, expect, it, vi } from 'vitest'
import { fetchAllPokedexSpecies, formatRegionName, localizedName, mapPokedexDetail, mapPokedexEntry, mapPokedexForm, mapPokedexGeneration, normalizePokedexLocale, pickSprite } from '#shared/utils/pokedex'

describe('pokedex mapping', () => {
  it('fetches every species page and sorts by national dex', async () => {
    const fetchPage = vi.fn(async (limit: number, offset: number) => {
      const total = 250
      const count = Math.min(limit, total - offset)

      return {
        data: Array.from({ length: count }, (_, index) => ({
          ndex: offset + index + 1,
          slug: `pokemon-${offset + index + 1}`,
          generation: 1,
          name: { en: `Pokemon ${offset + index + 1}` },
          types: ['normal'],
          depositable: true,
          sprites: null,
        })),
        meta: { total, limit, offset },
      }
    })

    const species = await fetchAllPokedexSpecies(fetchPage)

    expect(species).toHaveLength(250)
    expect(fetchPage).toHaveBeenCalledTimes(3)
    expect(fetchPage).toHaveBeenNthCalledWith(1, 100, 0)
    expect(fetchPage).toHaveBeenNthCalledWith(2, 100, 100)
    expect(fetchPage).toHaveBeenNthCalledWith(3, 100, 200)
    expect(species[0]?.ndex).toBe(1)
    expect(species.at(-1)?.ndex).toBe(250)
  })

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

  it('formats region slugs for display', () => {
    expect(formatRegionName('kanto')).toBe('Kanto')
    expect(formatRegionName('paldea')).toBe('Paldea')
    expect(formatRegionName('orange-islands')).toBe('Orange Islands')
  })

  it('localizes names and falls back to English', () => {
    expect(localizedName({ en: 'Bulbasaur', it: 'Bulbasaur IT' }, 'it')).toBe('Bulbasaur IT')
    expect(localizedName({ en: 'Bulbasaur', it: null }, 'it')).toBe('Bulbasaur')
  })

  it('maps generation games, skipping DLCs and duplicate localized names', () => {
    const generation = mapPokedexGeneration({
      id: 1,
      region: 'kanto',
      debut: 1996,
      count: 151,
      games: [
        {
          versionGroup: 'red-green-japan',
          versions: ['red-japan', 'green-japan'],
        },
        {
          versionGroup: 'blue-japan',
          versions: ['blue-japan'],
        },
        {
          versionGroup: 'red-blue',
          versions: ['red', 'blue'],
        },
        {
          versionGroup: 'yellow',
          versions: ['yellow'],
        },
        {
          versionGroup: 'the-isle-of-armor',
          versions: ['the-isle-of-armor-sword'],
        },
      ],
    }, [
      {
        slug: 'red-japan',
        color: '#DA3914',
        name: { en: 'Red', it: 'Rosso' },
        generation: 1,
        versionGroup: 'red-green-japan',
        baseGame: null,
        dlcs: [],
      },
      {
        slug: 'green-japan',
        color: '#24A724',
        name: { en: 'Green', it: 'Verde' },
        generation: 1,
        versionGroup: 'red-green-japan',
        baseGame: null,
        dlcs: [],
      },
      {
        slug: 'blue-japan',
        color: '#2E50D8',
        name: { en: 'Blue', it: 'Blu' },
        generation: 1,
        versionGroup: 'blue-japan',
        baseGame: null,
        dlcs: [],
      },
      {
        slug: 'red',
        color: '#DA3914',
        name: { en: 'Red', it: 'Rosso' },
        generation: 1,
        versionGroup: 'red-blue',
        baseGame: null,
        dlcs: [],
      },
      {
        slug: 'blue',
        color: '#2E50D8',
        name: { en: 'Blue', it: 'Blu' },
        generation: 1,
        versionGroup: 'red-blue',
        baseGame: null,
        dlcs: [],
      },
      {
        slug: 'yellow',
        color: '#F2CB35',
        name: { en: 'Yellow', it: 'Giallo' },
        generation: 1,
        versionGroup: 'yellow',
        baseGame: null,
        dlcs: [],
      },
      {
        slug: 'the-isle-of-armor-sword',
        color: '#F2CB35',
        name: { en: 'Sword: The Isle of Armor', it: 'Spada: L’isola solitaria dell’armatura' },
        generation: 8,
        versionGroup: 'the-isle-of-armor',
        baseGame: 'sword',
        dlcs: [],
      },
    ], 'it')

    expect(generation.games.map(game => game.name)).toEqual(['Rosso', 'Verde', 'Blu', 'Giallo'])
    expect(generation.games[0]?.color).toBe('#DA3914')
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
      depositable: true,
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
      forms: [
        {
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
          types: ['grass', 'poison'],
          sprites: { 256: 'normal.webp' },
          shinySprites: { 256: 'shiny.webp' },
        },
      ],
    }, 'en')

    expect(detail.category).toBe('Seed')
    expect(detail.types).toEqual(['grass', 'poison'])
    expect(detail.sprite).toBe('normal.webp')
    expect(detail.shinySprite).toBe('shiny.webp')
    expect(detail.catchRate).toBe(45)
    expect(detail.eggGroups).toEqual(['monster', 'grass'])
  })
})
