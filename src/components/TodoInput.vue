<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  add: [text: string]
}>()

const inputValue = ref('')

const handleSubmit = () => {
  emit('add', inputValue.value)
  inputValue.value = ''
}
</script>

<template>
  <input v-model="inputValue" data-testid="todo-input" @keyup.enter="handleSubmit" />
</template>