<script setup lang="ts">
const model = defineModel<string>()

const show = ref(false)
</script>

<template>
  <UInput v-model="model" :type="show ? 'text' : 'password'">
    <template #trailing>
      <UButton variant="link" color="neutral" :icon="show ? 'i-tabler-eye-off' : 'i-tabler-eye'"
               :aria-label="$t('aria.password', Number(show))" :aria-pressed="show" aria-controls="password"
               @click="show = !show" />
    </template>
  </UInput>
</template>
