<script lang="ts" setup>
import type { PokedexEntry, PokedexGeneration } from '#shared/utils/pokedex'
import { formatRegionName } from '#shared/utils/pokedex'

const { locale } = useI18n()
const { data: pokJson, refresh } = useLazyFetch<PokedexEntry[]>('/api/pokedex', {
  query: { locale: locale.value },
  default: () => [] as PokedexEntry[],
})
const { data: generations, refresh: refreshGenerations } = useLazyFetch<PokedexGeneration[]>('/api/generations', {
  query: { locale: locale.value },
  default: () => [] as PokedexGeneration[],
})

const onlySprites = ref(false), searchText = ref('')

watch(locale, () => {
  refresh()
  refreshGenerations()
})

const pokGens = computed(() => {
  const groups: Record<number, PokedexEntry[]> = {}
  for (const pokemon of pokJson.value)
    (groups[pokemon.generation] ??= []).push(pokemon)

  return groups
})

const searchFilter = computed(() => {
  return pokJson.value.filter(v => v.name.toLowerCase().includes(searchText.value.toLowerCase()))
})

const generationsById = computed(() => new Map(generations.value.map(generation => [generation.id, generation])))

function generationGames(gen: number) {
  return generationsById.value.get(gen)?.games ?? []
}

function generationLabel(gen: number) {
  const generation = generationsById.value.get(gen)

  if (!generation) return ''

  return `${formatRegionName(generation.region)} (${generation.debut})`
}
</script>

<template>
  <section class="flex w-full grow flex-col gap-4">
    <div class="flex items-center self-center gap-2 font-medium">
      <span>{{ $t('total.pokemon', [pokJson.length]) }}</span>
      <UIcon name="i-tabler-pokeball" class="size-6" />
    </div>
    <div class="flex flex-wrap self-center items-center gap-4">
      <UInput v-model="searchText" icon="i-tabler-search" :placeholder="$t('pokedex.search')" />
      <USwitch v-model="onlySprites" :label="$t('pokedex.onlySprites')" />
    </div>
    <div class="flex flex-col gap-4">
      <div v-if="searchText" class="flex flex-col justify-center items-center gap-4">
        <p class="text-xl font-bold">
          {{ $t('search.result') }}
        </p>
        <div v-if="searchFilter.length" class="flex flex-wrap justify-center items-center gap-2 p-2 rounded-md bg-neutral-100 dark:bg-neutral-800">
          <PokedexBox v-for="pok in searchFilter" :key="`pok_${pok.ndex}`" :entry="pok" :sprite-only="onlySprites" />
        </div>
        <p v-else class="p-2 font-medium">
          {{ $t('pokedex.empty') }}
        </p>
      </div>
      <template v-else>
        <UCollapsible v-for="(gen, i) in pokGens" :key="`gen_${i}`">
          <UButton class="group" color="neutral" variant="subtle" trailingIcon="i-tabler-chevron-down" block :ui="{
            trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200',
          }">
            <div class="flex flex-col items-start">
              <div class="game-title text-xl font-bold">
                {{ $t('pokedex.generation', [Number(i)]) }}:
                <template v-if="generationGames(Number(i)).length">
                  <template v-for="(game, gameIndex) in generationGames(Number(i))" :key="`gen_${i}_game_${game.slug}`">
                    <span v-if="gameIndex > 0"> - </span>
                    <span :style="{ color: game.color }">{{ game.name }}</span>
                  </template>
                </template>
                <template v-else>
                  {{ generationLabel(Number(i)) }}
                </template>
              </div>
              <div class="text-sm flex items-center gap-1 font-medium">
                <span>{{ $t('total.pokemon', [gen.length]) }}</span>
                <UIcon name="i-tabler-pokeball" class="size-4" />
              </div>
            </div>
          </UButton>
          <template #content>
            <div class="grid grid-cols-[repeat(auto-fit,minmax(min-content,5rem))] place-items-center mt-2 gap-2 p-2 rounded-md bg-neutral-100 dark:bg-neutral-800">
              <PokedexBox v-for="pok in gen" :key="`gen_${i}_pok_${pok.ndex}`" :entry="pok" :sprite-only="onlySprites" />
            </div>
          </template>
        </UCollapsible>
      </template>
    </div>
  </section>
</template>

<style>
.game-title > span {
  text-shadow:
    0px 0px 3px #fff,
    0px -0px 3px #fff,
    -0px 0px 3px #fff,
    -0px -0px 3px #fff,
    0px 0px 3px #fff,
    0px 0px 3px #fff,
    -0px 0px 3px #fff,
    0px -0px 3px #fff,
    0px 0px 3px #fff;
}

.dark .game-title > span {
  text-shadow:
    0px 0px 3px #000,
    0px -0px 3px #000,
    -0px 0px 3px #000,
    -0px -0px 3px #000,
    0px 0px 3px #000,
    0px 0px 3px #000,
    -0px 0px 3px #000,
    0px -0px 3px #000,
    0px 0px 3px #000;
}
</style>
