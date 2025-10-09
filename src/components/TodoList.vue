<script setup lang="ts">
import TodoItem from './TodoItem.vue'

interface Todo {
  id: number
  text: string
  completed: boolean
}

defineProps<{
  todos: Todo[]
}>()

const emit = defineEmits<{
  toggle: [id: number]
}>()

const handleToggle = (id: number) => {
  emit('toggle', id)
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
    />
  </div>
</template>
