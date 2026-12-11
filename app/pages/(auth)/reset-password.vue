<script lang="ts" setup>
import type { FormSubmitEvent } from '@nuxt/ui'

definePageMeta({
  auth: {
    only: 'guest',
  },
})

const { t } = useI18n()
const route = useRoute()
const { resetPassword } = useAuth()
const schema = computed(() => makeResetPasswordSchema(key => t(key)))
const state = reactive<Partial<ResetPasswordSchema>>({})
const token = computed(() => typeof route.query.token === 'string'
  ? route.query.token
  : '')
const invalidLink = computed(() => !token.value || !!route.query.error)
const pending = ref(false)
const success = ref(false)
const error = ref('')

async function submit(event: FormSubmitEvent<ResetPasswordSchema>) {
  pending.value = true
  error.value = ''

  try {
    await resetPassword({
      newPassword: event.data.password,
      token: token.value,
    })
    success.value = true
  }
  catch {
    error.value = t('auth.reset.error')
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
            {{ $t('auth.reset.title') }}
          </h1>

          <UAlert v-if="invalidLink" color="error" :title="$t('auth.reset.invalid')" />
          <UAlert v-else-if="success" color="success" :title="$t('auth.reset.success')" />

          <UForm v-else class="flex flex-col items-stretch gap-2" :state="state" :schema="schema" :validate-on="['blur']" @submit="submit">
            <UFormField name="password" required :label="$t('auth.reset.fields.password.label')">
              <InputPassword v-model="state.password" :maxlength="32" :placeholder="$t('auth.reset.fields.password.placeholder')" class="w-full" />
            </UFormField>
            <UFormField name="passwordConfirmation" required :label="$t('auth.reset.fields.confirmation.label')">
              <InputPassword v-model="state.passwordConfirmation" :maxlength="32" :placeholder="$t('auth.reset.fields.confirmation.placeholder')" class="w-full" />
            </UFormField>
            <UAlert v-if="error" color="error" :title="error" />
            <UButton type="submit" class="mt-2 mx-auto" size="xl" :loading="pending" :label="$t('auth.reset.submit')" />
          </UForm>

          <UButton variant="link" color="neutral" class="mx-auto" to="/auth" :label="$t('auth.reset.back')" />
        </div>
      </UCard>
    </UContainer>
  </main>
</template>
