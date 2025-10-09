<script setup lang="ts">
interface Todo {
  id: number
  text: string
  completed: boolean
}

defineProps<{
  todo: Todo
}>()
</script>

<template>
  <div>{{ todo.text }}</div>
</template>