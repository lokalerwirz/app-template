<script setup lang="ts">
// Hauptnavigation: auf dem Handy unten fixiert, ab `lg` in der Kopfzeile.
// Neue Seiten hier eintragen.
import type { Component } from 'vue'
import { NotebookPen } from 'lucide-vue-next'

interface Eintrag {
  text: string
  ziel: string
  icon: Component
}

const eintraege: Eintrag[] = [
  { text: 'Notizen', ziel: '/notizen', icon: NotebookPen },
]
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:pb-0"
  >
    <ul class="flex justify-around lg:justify-start lg:gap-1">
      <li v-for="e in eintraege" :key="e.ziel" class="flex-1 lg:flex-none">
        <RouterLink
          :to="e.ziel"
          class="flex min-h-14 flex-col items-center justify-center gap-0.5 px-3 text-xs text-muted-foreground hover:text-foreground lg:min-h-11 lg:flex-row lg:gap-2 lg:rounded-md lg:text-sm lg:hover:bg-accent"
          active-class="!text-marke lg:!text-foreground lg:bg-accent"
        >
          <component :is="e.icon" class="size-5 lg:size-4" />
          <span>{{ e.text }}</span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
