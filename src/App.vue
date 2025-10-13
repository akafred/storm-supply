<script setup lang="ts">
import TodoInput from './components/TodoInput.vue'
import TodoList from './components/TodoList.vue'
import { useTodoStore } from './stores/useTodoStore'

const store = useTodoStore()

const handleAddTodo = (text: string) => {
  store.addTodo(text)
}

const handleToggleTodo = (id: number) => {
  store.toggleTodo(id)
}

const handleDeleteTodo = (id: number) => {
  store.deleteTodo(id)
}

const handleMoveUpTodo = (id: number) => {
  store.moveTodoUp(id)
}
</script>

<template>
  <div>
    <h1>Todo App</h1>
    <TodoInput @add="handleAddTodo" />
    <TodoList :todos="store.todos.value" @toggle="handleToggleTodo" @delete="handleDeleteTodo" @move-up="handleMoveUpTodo" />
  </div>
</template>

<style scoped></style>
