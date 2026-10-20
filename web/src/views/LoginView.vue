<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { AuthMethodsList } from 'pocketbase'
import { pb } from '../lib/pb'
import { loginWithOtp, pendingOtp, requestLoginLink } from '../lib/auth'

const route = useRoute()
const router = useRouter()

const methods = ref<AuthMethodsList | null>(null)
const mode = ref<'link' | 'password'>('link')
const email = ref('')
const password = ref('')
const code = ref('')
const sent = ref(false)
const busy = ref(false)
const error = ref('')

const otpEnabled = computed(() => methods.value?.otp.enabled ?? true)
const passwordEnabled = computed(() => methods.value?.password.enabled ?? true)
const providers = computed(() =>
  methods.value?.oauth2.enabled ? methods.value.oauth2.providers : [],
)

onMounted(async () => {
  try {
    methods.value = await pb.collection('users').listAuthMethods()
    if (!otpEnabled.value) mode.value = 'password'
  } catch {
    // Fallback: beide Varianten anzeigen
  }
  const pending = pendingOtp()
  if (pending) {
    email.value = pending.email
    sent.value = true
  }
})

function done() {
  const target = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  router.replace(target)
}

async function run(fn: () => Promise<void>, fail: string) {
  busy.value = true
  error.value = ''
  try {
    await fn()
  } catch {
    error.value = fail
  } finally {
    busy.value = false
  }
}

const sendLink = () =>
  run(async () => {
    await requestLoginLink(email.value.trim())
    sent.value = true
  }, 'Der Link konnte nicht gesendet werden. Bitte später nochmals versuchen.')

const submitCode = () =>
  run(async () => {
    const pending = pendingOtp()
    if (!pending) throw new Error('kein OTP')
    await loginWithOtp(pending.otpId, code.value)
    done()
  }, 'Code ungültig oder abgelaufen.')

const submitPassword = () =>
  run(async () => {
    await pb.collection('users').authWithPassword(email.value.trim(), password.value)
    done()
  }, 'E-Mail oder Passwort falsch.')

const oauth = (provider: string) =>
  run(async () => {
    await pb.collection('users').authWithOAuth2({ provider })
    done()
  }, 'Anmeldung fehlgeschlagen.')

function restart() {
  sessionStorage.clear()
  sent.value = false
  code.value = ''
}
</script>

<template>
  <section class="card narrow">
    <h1>Anmelden</h1>

    <div v-if="otpEnabled && passwordEnabled" class="tabs">
      <button :class="{ active: mode === 'link' }" @click="mode = 'link'">Login-Link</button>
      <button :class="{ active: mode === 'password' }" @click="mode = 'password'">Passwort</button>
    </div>

    <!-- Login per Link / Code -->
    <template v-if="mode === 'link'">
      <form v-if="!sent" class="stack" @submit.prevent="sendLink">
        <label>
          E-Mail
          <input v-model="email" type="email" autocomplete="email" required autofocus />
        </label>
        <button class="btn" :disabled="busy">Login-Link senden</button>
        <p class="muted small">Du erhältst eine E-Mail mit einem Link und einem Code.</p>
      </form>

      <form v-else class="stack" @submit.prevent="submitCode">
        <p>
          Falls <strong>{{ email }}</strong> berechtigt ist, ist eine E-Mail unterwegs.
          Klicke auf den Link oder gib den Code ein.
        </p>
        <label>
          Code
          <input v-model="code" autocomplete="one-time-code" required />
        </label>
        <button class="btn" :disabled="busy">Anmelden</button>
        <button type="button" class="btn btn-ghost" @click="restart">Andere E-Mail verwenden</button>
      </form>
    </template>

    <!-- Login per Passwort -->
    <form v-else class="stack" @submit.prevent="submitPassword">
      <label>
        E-Mail
        <input v-model="email" type="email" autocomplete="email" required />
      </label>
      <label>
        Passwort
        <input v-model="password" type="password" autocomplete="current-password" required />
      </label>
      <button class="btn" :disabled="busy">Anmelden</button>
    </form>

    <div v-if="providers.length" class="stack oauth">
      <p class="muted small">oder</p>
      <button
        v-for="p in providers"
        :key="p.name"
        class="btn btn-ghost"
        :disabled="busy"
        @click="oauth(p.name)"
      >
        Mit {{ p.displayName }} anmelden
      </button>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
  </section>
</template>
