<script setup lang="ts">
// Beispiel-Feature: eigene Notizen mit Live-Aktualisierung.
// Dient als Muster für eigene Features unter features/<name>/ und kann ersetzt werden.
import { onMounted, onUnmounted, ref } from 'vue'
import type { UnsubscribeFunc } from 'pocketbase'
import { user } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import NotizFormular from './NotizFormular.vue'
import NotizListe from './NotizListe.vue'
import type { Notiz } from './notizen'
import {
  notizErstellen,
  notizLoeschen,
  notizUmschalten,
  notizenAbonnieren,
  notizenLaden,
} from './notizen'

const notizen = ref<Notiz[]>([])
const laedt = ref(true)
const beschaeftigt = ref(false)
const fehler = ref('')
const zuLoeschen = ref<Notiz | null>(null)
let abmelden: UnsubscribeFunc | null = null

async function laden() {
  notizen.value = await notizenLaden()
}

onMounted(async () => {
  try {
    await laden()
    abmelden = await notizenAbonnieren(() => laden())
  } catch {
    fehler.value = 'Daten konnten nicht geladen werden.'
  } finally {
    laedt.value = false
  }
})

onUnmounted(() => abmelden?.())

async function ausfuehren(aktion: () => Promise<void>) {
  beschaeftigt.value = true
  fehler.value = ''
  try {
    await aktion()
  } catch {
    fehler.value = 'Das hat nicht geklappt. Bitte nochmals versuchen.'
  } finally {
    beschaeftigt.value = false
  }
}

const erstellen = (titel: string) =>
  ausfuehren(async () => {
    if (user.value) await notizErstellen(titel, user.value.id)
  })

const umschalten = (n: Notiz) => ausfuehren(() => notizUmschalten(n))

const loeschenBestaetigt = () =>
  ausfuehren(async () => {
    if (zuLoeschen.value) await notizLoeschen(zuLoeschen.value)
    zuLoeschen.value = null
  })
</script>

<template>
  <Card class="mx-auto max-w-2xl">
    <CardHeader>
      <CardTitle class="text-xl">Notizen</CardTitle>
    </CardHeader>
    <CardContent class="grid gap-4">
      <NotizFormular :beschaeftigt="beschaeftigt" @speichern="erstellen" />

      <p v-if="fehler" class="text-sm text-destructive">{{ fehler }}</p>
      <p v-if="laedt" class="text-sm text-muted-foreground">Lädt …</p>
      <p v-else-if="!notizen.length" class="text-sm text-muted-foreground">Noch keine Notizen.</p>
      <NotizListe v-else :notizen="notizen" @umschalten="umschalten" @loeschen="zuLoeschen = $event" />
    </CardContent>
  </Card>

  <Dialog :open="zuLoeschen !== null" @update:open="(offen) => !offen && (zuLoeschen = null)">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Notiz löschen?</DialogTitle>
        <DialogDescription>«{{ zuLoeschen?.titel }}» wird endgültig gelöscht.</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose as-child>
          <Button variant="outline">Abbrechen</Button>
        </DialogClose>
        <Button variant="destructive" :disabled="beschaeftigt" @click="loeschenBestaetigt">Löschen</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
