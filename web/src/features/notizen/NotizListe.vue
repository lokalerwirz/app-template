<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import type { Notiz } from './notizen'

defineProps<{ notizen: Notiz[] }>()
const emit = defineEmits<{ umschalten: [n: Notiz]; loeschen: [n: Notiz] }>()
</script>

<template>
  <ul class="divide-y">
    <li v-for="n in notizen" :key="n.id" class="flex items-center gap-2">
      <label class="flex min-h-11 flex-1 cursor-pointer items-center gap-3 py-1">
        <input
          type="checkbox"
          class="size-5 accent-[var(--marke)]"
          :checked="n.erledigt"
          @change="emit('umschalten', n)"
        />
        <span :class="{ 'text-muted-foreground line-through': n.erledigt }">{{ n.titel }}</span>
      </label>
      <Button variant="ghost" size="icon" :title="`«${n.titel}» löschen`" @click="emit('loeschen', n)">
        <Trash2 />
        <span class="sr-only">Löschen</span>
      </Button>
    </li>
  </ul>
</template>
