<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { pb } from './lib/pb'
import { isLoggedIn, logout, user } from './lib/auth'

const router = useRouter()
const title = ref('App')

onMounted(async () => {
  try {
    const info = await pb.send<{ title: string }>('/api/app/info', {})
    if (info.title) {
      title.value = info.title
      document.title = info.title
    }
  } catch {
    // Titel ist optional
  }
})

function onLogout() {
  logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="topbar">
    <RouterLink to="/" class="brand">{{ title }}</RouterLink>
    <div v-if="isLoggedIn" class="userbox">
      <span class="muted">{{ user?.email }}</span>
      <button class="btn btn-ghost" @click="onLogout">Abmelden</button>
    </div>
  </header>
  <main class="container">
    <RouterView />
  </main>
</template>
