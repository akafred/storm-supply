<script setup lang="ts">
import TodoItem from './TodoItem.vue'
import type { Todo } from '../types/todo'

defineProps<{
  todos: Todo[]
}>()

const emit = defineEmits<{
  toggle: [id: number]
  delete: [id: number]
  moveUp: [id: number]
  moveDown: [id: number]
  reorder: [payload: { oldIndex: number; newIndex: number }]
}>()

const handleToggle = (id: number) => {
  emit('toggle', id)
}

const handleDelete = (id: number) => {
  emit('delete', id)
}

const handleMoveUp = (id: number) => {
  emit('moveUp', id)
}

const handleMoveDown = (id: number) => {
  emit('moveDown', id)
}

const handleReorder = (payload: { oldIndex: number; newIndex: number }) => {
  emit('reorder', payload)
}
</script>

<template>
  <div data-testid="todo-list">
    <p v-if="todos.length === 0">No todos yet</p>
    <TodoItem
      v-for="(todo, index) in todos"
      :key="todo.id"
      :todo="todo"
      :index="index"
      :isFirst="index === 0"
      :isLast="index === todos.length - 1"
      @toggle="handleToggle"
      @delete="handleDelete"
      @move-up="handleMoveUp"
      @move-down="handleMoveDown"
      @reorder="handleReorder"
    />
  </div>
</template>
