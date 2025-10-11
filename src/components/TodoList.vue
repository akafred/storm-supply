<script setup lang="ts">
import TodoItem from './TodoItem.vue'
import type { Todo } from '../types/todo'

defineProps<{
  todos: Todo[]
}>()

const emit = defineEmits<{
  toggle: [id: number]
  delete: [id: number]
}>()

const handleToggle = (id: number) => {
  emit('toggle', id)
}

const handleDelete = (id: number) => {
  emit('delete', id)
}
</script>

<template>
  <div data-testid="todo-list">
    <p v-if="todos.length === 0">No todos yet</p>
    <TodoItem
      v-for="todo in todos"
      :key="todo.id"
      :todo="todo"
      @toggle="handleToggle"
      @delete="handleDelete"
    />
  </div>
</template>
