<script lang="ts" setup>
const { folder = 'gen9', suffix = '' } = defineProps<{
  name: string
  ndex: string
  suffix?: string
  formType?: string
  sprite?: boolean
  folder?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center p-1 justify-center">
    <img loading="lazy" class="mb-1 h-12 md:h-16 w-auto" :alt="name" :src="`/sprites/${folder}/${parseInt(ndex)}${suffix}.png`">
    <span v-show="!sprite" class="font-bold text-sm">#{{ ndex }}</span>
    <span v-show="!sprite" class="whitespace-pre-wrap text-center text-xs font-medium">{{ name }}</span>
    <span v-if="formType" v-show="!sprite" class="whitespace-pre-wrap text-center text-2xs font-medium">{{ formType }}</span>
  </div>
</template>
