<script setup lang="ts">
import { ref } from 'vue'
import { Plus } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const emit = defineEmits<{ speichern: [titel: string] }>()
defineProps<{ beschaeftigt?: boolean }>()

const titel = ref('')

function absenden() {
  const t = titel.value.trim()
  if (!t) return
  emit('speichern', t)
  titel.value = ''
}
</script>

<template>
  <form class="flex items-end gap-2" @submit.prevent="absenden">
    <div class="grid flex-1 gap-2">
      <Label for="notiz-titel" class="sr-only">Neue Notiz</Label>
      <Input id="notiz-titel" v-model="titel" placeholder="Neue Notiz …" maxlength="200" />
    </div>
    <Button type="submit" :disabled="beschaeftigt || !titel.trim()">
      <Plus />
      <span class="hidden sm:inline">Hinzufügen</span>
    </Button>
  </form>
</template>
