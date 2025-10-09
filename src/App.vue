<script setup lang="ts">
import TodoInput from './components/TodoInput.vue'
import TodoList from './components/TodoList.vue'
import { useTodoStore } from './stores/useTodoStore'

const store = useTodoStore()

const handleAddTodo = (text: string) => {
  store.addTodo(text)
}
</script>

<template>
  <div>
    <h1>Todo App</h1>
    <TodoInput @add="handleAddTodo" />
    <TodoList :todos="store.todos.value" />
  </div>
</template>

<style scoped></style>
