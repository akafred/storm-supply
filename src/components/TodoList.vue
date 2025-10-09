Let<script setup lang="ts">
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
    <p v-if="todos.length === 0">No todos yet</p>
    <div v-for="todo in todos" :key="todo.id" data-testid="todo-item">{{ todo.text }}</div>
  </div>
</template>
