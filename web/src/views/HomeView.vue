<script setup lang="ts">
// Beispielseite: eigene Notizen mit Live-Aktualisierung.
// Dient als Muster für eigene Collections und kann ersetzt werden.
import { onMounted, onUnmounted, ref } from 'vue'
import type { RecordModel, UnsubscribeFunc } from 'pocketbase'
import { pb } from '../lib/pb'
import { user } from '../lib/auth'

interface Note extends RecordModel {
  title: string
  done: boolean
  owner: string
}

const notes = ref<Note[]>([])
const title = ref('')
const loading = ref(true)
const error = ref('')
let unsubscribe: UnsubscribeFunc | null = null

async function load() {
  notes.value = await pb.collection('notes').getFullList<Note>({ sort: 'done,-created' })
}

onMounted(async () => {
  try {
    await load()
    unsubscribe = await pb.collection('notes').subscribe<Note>('*', () => load())
  } catch {
    error.value = 'Daten konnten nicht geladen werden.'
  } finally {
    loading.value = false
  }
})

onUnmounted(() => unsubscribe?.())

async function add() {
  const t = title.value.trim()
  if (!t || !user.value) return
  await pb.collection('notes').create({ title: t, done: false, owner: user.value.id })
  title.value = ''
}

async function toggle(n: Note) {
  await pb.collection('notes').update(n.id, { done: !n.done })
}

async function remove(n: Note) {
  if (confirm(`«${n.title}» löschen?`)) await pb.collection('notes').delete(n.id)
}
</script>

<template>
  <section class="card">
    <h1>Notizen</h1>

    <form class="row" @submit.prevent="add">
      <input v-model="title" placeholder="Neue Notiz …" maxlength="200" />
      <button class="btn" :disabled="!title.trim()">Hinzufügen</button>
    </form>

    <p v-if="loading" class="muted">Lädt …</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="!notes.length" class="muted">Noch keine Notizen.</p>

    <ul v-else class="list">
      <li v-for="n in notes" :key="n.id" :class="{ done: n.done }">
        <label class="check">
          <input type="checkbox" :checked="n.done" @change="toggle(n)" />
          <span>{{ n.title }}</span>
        </label>
        <button class="btn btn-ghost small" @click="remove(n)">Löschen</button>
      </li>
    </ul>
  </section>
</template>
