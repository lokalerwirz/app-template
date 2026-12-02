<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { LogOut } from 'lucide-vue-next'
import { pb } from '@/lib/pb'
import { isLoggedIn, logout, user } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import AppNavigation from '@/components/AppNavigation.vue'

const router = useRouter()
const titel = ref('App')

onMounted(async () => {
  try {
    const info = await pb.send<{ title: string }>('/api/app/info', {})
    if (info.title) {
      titel.value = info.title
      document.title = info.title
    }
  } catch {
    // Titel ist optional
  }
})

function abmelden() {
  logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="sticky top-0 z-30 border-b bg-background">
    <div class="mx-auto flex min-h-14 max-w-5xl items-center gap-4 px-4">
      <RouterLink to="/" class="truncate font-semibold">{{ titel }}</RouterLink>
      <AppNavigation v-if="isLoggedIn" />
      <div v-if="isLoggedIn" class="ml-auto flex items-center gap-2">
        <span class="hidden text-sm text-muted-foreground sm:inline">{{ user?.email }}</span>
        <Button variant="ghost" size="icon" title="Abmelden" @click="abmelden">
          <LogOut />
          <span class="sr-only">Abmelden</span>
        </Button>
      </div>
    </div>
  </header>
  <main class="mx-auto max-w-5xl px-4 py-6" :class="{ 'pb-24 lg:pb-6': isLoggedIn }">
    <RouterView />
  </main>
</template>
