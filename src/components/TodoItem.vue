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
  <div>
    {{ todo.text }}
    <span v-if="todo.completed" data-testid="todo-completed"></span>
  </div>
</template>