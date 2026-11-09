<script lang="ts" setup>
import type { PokedexDetail, PokedexGeneration } from '#shared/utils/pokedex'
import { formatRegionName } from '#shared/utils/pokedex'

const props = defineProps<{
  ndex: number
}>()

const { t, locale } = useI18n()
const showShiny = ref(false)

const { data: pokemon, pending, error } = useLazyFetch<PokedexDetail | null>(`/api/pokedex/${props.ndex}`, {
  query: { locale: locale.value },
  default: () => null,
})
const { data: generations } = useLazyFetch<PokedexGeneration[]>('/api/generations', {
  default: () => [] as PokedexGeneration[],
})

const defaultForm = computed(() => pokemon.value?.forms.find(form => form.isDefault) ?? pokemon.value?.forms[0])

const generationLabel = computed(() => {
  const generation = generations.value.find(item => item.id === pokemon.value?.generation)

  if (!generation) return ''

  return `${formatRegionName(generation.region)} (${generation.debut})`
})

const sprite = computed(() => {
  if (!pokemon.value) return null
  if (showShiny.value) return defaultForm.value?.shinySprite ?? pokemon.value.sprite
  return defaultForm.value?.sprite ?? pokemon.value.sprite
})
</script>

<template>
  <LazyUModal>
    <template #title>
      <div v-if="pokemon" class="flex items-center gap-2 mb-2">
        <img v-if="sprite" loading="lazy" class="size-32" :alt="pokemon.name" :src="sprite">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <UBadge color="neutral" :label="`#${pokemon.ndex}`" />
            <UBadge color="neutral" variant="subtle" :label="$t('pokedex.generation', [pokemon.generation])" />
            <UBadge color="neutral" variant="subtle" :label="generationLabel" />
          </div>
          <p class="text-lg">
            {{ pokemon.name }}
          </p>
          <p class="text-sm capitalize">
            {{ pokemon.category }} · {{ pokemon.types.join(' / ') }}
          </p>
        </div>
      </div>
      <div v-else-if="pending" class="flex items-center gap-2">
        <USkeleton class="size-32" />
        <USkeleton class="h-6 w-40" />
      </div>
    </template>

    <template #description>
      <UAlert v-if="error" color="error" :title="$t('pokedex.loadError')" />
      <p v-else-if="pending">
        {{ $t('pokedex.loading') }}
      </p>
      <div v-else-if="pokemon" class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge v-if="pokemon.isLegendary" color="warning" variant="subtle" label="Legendary" />
          <UBadge v-if="pokemon.isMythical" color="warning" variant="subtle" label="Mythical" />
          <UBadge v-if="pokemon.isBaby" color="info" variant="subtle" label="Baby" />
          <UBadge v-if="pokemon.isSubLegendary" color="warning" variant="subtle" label="Sub-Legendary" />
          <UBadge v-if="pokemon.isUltraBeast" color="info" variant="subtle" label="Ultra Beast" />
          <UBadge v-if="pokemon.isParadox" color="info" variant="subtle" label="Paradox" />
          <USwitch v-model="showShiny" :label="$t('pokemon.shiny')" />
        </div>

        <div class="flex flex-wrap gap-2">
          <UBadge v-for="eggGroup in pokemon.eggGroups" :key="eggGroup" color="neutral" variant="subtle" class="capitalize" :label="eggGroup" />
        </div>

        <div>
          <p class="text-sm font-semibold mb-2">
            {{ $t('pokedex.forms', [pokemon.forms.length]) }}
          </p>
          <div class="grid grid-cols-[repeat(auto-fit,minmax(min-content,6rem))] gap-2 p-2 rounded-md bg-neutral-100 dark:bg-neutral-800">
            <div v-for="form in pokemon.forms" :key="form.slug" class="flex flex-col items-center text-center p-1">
              <img v-if="showShiny && form.shinySprite" loading="lazy" class="mb-1 h-16 w-auto" :alt="form.name" :src="form.shinySprite">
              <img v-else-if="form.sprite" loading="lazy" class="mb-1 h-16 w-auto" :alt="form.name" :src="form.sprite">
              <span class="text-xs font-medium">{{ form.name }}</span>
              <span v-if="!form.isDefault" class="text-2xs capitalize">{{ form.category }}</span>
              <span v-if="form.isShinyLocked" class="text-2xs">{{ $t('pokedex.shinyLocked') }}</span>
            </div>
          </div>
        </div>

        <div v-if="defaultForm">
          <p class="text-sm font-semibold mb-2">
            {{ $t('pokedex.availableIn') }}
          </p>
          <div class="flex flex-wrap gap-2">
            <UBadge v-for="game in defaultForm.homeGames" :key="game" color="neutral" variant="subtle" :label="homeGameLabel(game)" />
          </div>
        </div>
      </div>
      <p v-else>
        {{ t('pokedex.empty') }}
      </p>
    </template>
  </LazyUModal>
</template>
