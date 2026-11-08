<script lang="ts" setup>
import type { PokedexEntry } from '#shared/utils/pokedex'
import { PokedexCard } from '#components'

const { entry, spriteOnly = false } = defineProps<{
  entry: PokedexEntry
  spriteOnly?: boolean
}>()

const modal = useOverlay().create(PokedexCard)

function open() {
  modal.open({ ndex: entry.ndex })
}
</script>

<template>
  <button type="button"
          class="flex cursor-pointer flex-col items-center p-1 transition-colors rounded-md hover:bg-[var(--ui-bg-accented)] justify-center"
          @click="open">
    <img v-if="entry.sprite" loading="lazy" class="mb-1 h-12 md:h-16 w-auto" :alt="entry.name" :src="entry.sprite">
    <span v-show="!spriteOnly" class="font-bold text-sm">#{{ entry.ndex }}</span>
    <span v-show="!spriteOnly" class="whitespace-pre-wrap text-center text-xs font-medium">{{ entry.name }}</span>
    <span v-show="!spriteOnly" class="whitespace-pre-wrap text-center text-2xs font-medium capitalize">{{ entry.types.join(' / ') }}</span>
  </button>
</template>
