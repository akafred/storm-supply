<script setup lang="ts">
import TodoList from './components/TodoList.vue'
import { useTodoStore } from './stores/useTodoStore'

const store = useTodoStore()
</script>

<template>
  <div>
    <h1>Todo App</h1>
    <TodoList :todos="store.todos.value" />
  </div>
</template>

<style scoped></style>
