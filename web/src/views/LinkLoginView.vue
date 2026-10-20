<script setup lang="ts">
// Ziel des Links aus der Login-E-Mail: /auth/link?otpId=...&code=...
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loginWithOtp } from '../lib/auth'

const route = useRoute()
const router = useRouter()
const error = ref('')

onMounted(async () => {
  const otpId = String(route.query.otpId ?? '')
  const code = String(route.query.code ?? '')
  if (!otpId || !code) {
    error.value = 'Der Link ist unvollständig.'
    return
  }
  try {
    await loginWithOtp(otpId, code)
    router.replace('/')
  } catch {
    error.value = 'Der Link ist ungültig, abgelaufen oder wurde schon verwendet.'
  }
})
</script>

<template>
  <section class="card narrow">
    <template v-if="!error">
      <p>Anmeldung läuft …</p>
    </template>
    <template v-else>
      <p class="error">{{ error }}</p>
      <RouterLink class="btn" to="/login">Neuen Link anfordern</RouterLink>
    </template>
  </section>
</template>
