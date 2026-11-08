<script lang="ts" setup>
definePageMeta({
  auth: {
    only: 'guest',
  },
})

const { t } = useI18n()
const { requestPasswordReset } = useAuth()
const state = reactive({ email: '' })
const pending = ref(false)
const sent = ref(false)
const error = ref('')

async function submit() {
  pending.value = true
  error.value = ''

  try {
    await requestPasswordReset({
      email: state.email,
      redirectTo: `${window.location.origin}/reset-password`,
    })
    sent.value = true
  }
  catch {
    error.value = t('auth.forgot.error')
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <main class="grow flex flex-col items-stretch md:items-center justify-center gap-4 p-2 md:p-4">
    <UContainer class="max-w-md">
      <UCard variant="soft">
        <div class="flex flex-col gap-4">
          <h1 class="text-2xl md:text-3xl font-bold text-center">
            {{ $t('auth.forgot.title') }}
          </h1>
          <p class="text-sm text-center">
            {{ $t('auth.forgot.description') }}
          </p>

          <UAlert v-if="sent" color="success" :title="$t('auth.forgot.success')" />

          <form v-else class="flex flex-col items-stretch gap-2" @submit.prevent="submit">
            <UFormField name="email" required :label="$t('auth.signin.fields.email.label')">
              <UInput v-model="state.email" type="email" autocomplete="email" :placeholder="$t('auth.signin.fields.email.placeholder')" class="w-full" />
            </UFormField>
            <UAlert v-if="error" color="error" :title="error" />
            <UButton type="submit" class="mt-2 mx-auto" size="xl" :loading="pending" :label="$t('auth.forgot.submit')" />
          </form>

          <UButton variant="link" color="neutral" class="mx-auto" to="/auth" :label="$t('auth.forgot.back')" />
        </div>
      </UCard>
    </UContainer>
  </main>
</template>
