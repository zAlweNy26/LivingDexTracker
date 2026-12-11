<script lang="ts" setup>
const { locale, t } = useI18n()

const { data: page, refresh } = await useAsyncData('privacy-content', async () => {
  const localized = await queryCollection('content').path(`/privacy_${locale.value}`).first()
  return localized ?? await queryCollection('content').path('/privacy_en').first()
})

watch(locale, () => refresh())

useSeoMeta({
  title: t('header.privacy'),
})
</script>

<template>
  <UContainer class="max-w-3xl py-4">
    <article v-if="page" class="prose dark:prose-invert max-w-none">
      <ContentRenderer :value="page" />
    </article>
    <UAlert v-else color="error" :title="$t('pokedex.loadError')" />
  </UContainer>
</template>
