<script setup lang="ts">
interface Todo {
  id: number
  text: string
  completed: boolean
}

defineProps<{
  todos: Todo[]
}>()
</script>

<template>
  <div data-testid="todo-list">
    <div v-for="todo in todos" :key="todo.id" data-testid="todo-item"></div>
  </div>
</template>