<script setup lang="ts">
// Login: E-Mail → Code anfordern → Code eingeben. Passwort als Alternative.
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  loginWithOtp,
  loginWithPassword,
  offeneOtpAnfrage,
  otpAnfrageVerwerfen,
  requestLoginCode,
} from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Schritt = 'email' | 'code' | 'passwort'

const route = useRoute()
const router = useRouter()

const schritt = ref<Schritt>('email')
const email = ref('')
const code = ref('')
const passwort = ref('')
const beschaeftigt = ref(false)
const fehler = ref('')

onMounted(() => {
  // Nach einem Neuladen direkt wieder zur Code-Eingabe.
  const offen = offeneOtpAnfrage()
  if (offen) {
    email.value = offen.email
    schritt.value = 'code'
  }
})

function fertig() {
  const ziel = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  router.replace(ziel)
}

async function ausfuehren(aktion: () => Promise<void>, meldung: string) {
  beschaeftigt.value = true
  fehler.value = ''
  try {
    await aktion()
  } catch {
    fehler.value = meldung
  } finally {
    beschaeftigt.value = false
  }
}

const codeAnfordern = () =>
  ausfuehren(async () => {
    await requestLoginCode(email.value.trim())
    code.value = ''
    schritt.value = 'code'
  }, 'Der Code konnte nicht gesendet werden. Bitte später nochmals versuchen.')

const mitCodeAnmelden = () =>
  ausfuehren(async () => {
    const offen = offeneOtpAnfrage()
    if (!offen) throw new Error('keine Code-Anforderung')
    await loginWithOtp(offen.otpId, code.value)
    fertig()
  }, 'Code ungültig oder abgelaufen.')

const mitPasswortAnmelden = () =>
  ausfuehren(async () => {
    await loginWithPassword(email.value.trim(), passwort.value)
    fertig()
  }, 'E-Mail oder Passwort falsch.')

function wechseln(ziel: Schritt) {
  otpAnfrageVerwerfen()
  fehler.value = ''
  code.value = ''
  passwort.value = ''
  schritt.value = ziel
}
</script>

<template>
  <Card class="mx-auto mt-8 max-w-sm">
    <CardHeader>
      <CardTitle class="text-xl">Anmelden</CardTitle>
      <CardDescription v-if="schritt === 'email'">
        Du erhältst einen 6-stelligen Code per E-Mail.
      </CardDescription>
      <CardDescription v-else-if="schritt === 'code'">
        Falls <strong>{{ email }}</strong> berechtigt ist, ist eine E-Mail mit dem Code unterwegs.
      </CardDescription>
    </CardHeader>

    <CardContent class="grid gap-4">
      <!-- 1. E-Mail -->
      <form v-if="schritt === 'email'" class="grid gap-4" @submit.prevent="codeAnfordern">
        <div class="grid gap-2">
          <Label for="email">E-Mail</Label>
          <Input id="email" v-model="email" type="email" autocomplete="email" required autofocus />
        </div>
        <Button type="submit" :disabled="beschaeftigt">Code anfordern</Button>
        <Button type="button" variant="link" @click="wechseln('passwort')">Mit Passwort anmelden</Button>
      </form>

      <!-- 2. Code -->
      <form v-else-if="schritt === 'code'" class="grid gap-4" @submit.prevent="mitCodeAnmelden">
        <div class="grid gap-2">
          <Label for="code">Code</Label>
          <Input
            id="code"
            v-model="code"
            inputmode="numeric"
            autocomplete="one-time-code"
            maxlength="7"
            class="text-center text-lg tracking-[0.3em]"
            required
            autofocus
          />
        </div>
        <Button type="submit" :disabled="beschaeftigt">Anmelden</Button>
        <Button type="button" variant="ghost" :disabled="beschaeftigt" @click="codeAnfordern">
          Neuen Code senden
        </Button>
        <Button type="button" variant="link" @click="wechseln('email')">Andere E-Mail verwenden</Button>
      </form>

      <!-- Alternative: Passwort -->
      <form v-else class="grid gap-4" @submit.prevent="mitPasswortAnmelden">
        <div class="grid gap-2">
          <Label for="email">E-Mail</Label>
          <Input id="email" v-model="email" type="email" autocomplete="email" required />
        </div>
        <div class="grid gap-2">
          <Label for="passwort">Passwort</Label>
          <Input id="passwort" v-model="passwort" type="password" autocomplete="current-password" required />
        </div>
        <Button type="submit" :disabled="beschaeftigt">Anmelden</Button>
        <Button type="button" variant="link" @click="wechseln('email')">Mit Code anmelden</Button>
      </form>

      <p v-if="fehler" class="text-sm text-destructive">{{ fehler }}</p>
    </CardContent>
  </Card>
</template>
