<script setup lang="ts">
import { ref } from 'vue'
import type { Todo } from '../types/todo'

const props = defineProps<{
  todo: Todo
  isFirst?: boolean
  isLast?: boolean
}>()

const emit = defineEmits<{
  toggle: [id: number]
  delete: [id: number]
  moveUp: [id: number]
  moveDown: [id: number]
}>()

const isDragging = ref(false)

const handleToggle = () => {
  emit('toggle', props.todo.id)
}

const handleDelete = () => {
  emit('delete', props.todo.id)
}

const handleMoveUp = () => {
  emit('moveUp', props.todo.id)
}

const handleMoveDown = () => {
  emit('moveDown', props.todo.id)
}

const handleDragStart = () => {
  isDragging.value = true
}
</script>

<template>
  <div
    :class="{ completed: todo.completed, dragging: isDragging }"
    data-testid="todo-item"
    draggable="true"
    @dragstart="handleDragStart"
  >
    <button data-testid="todo-move-up" :disabled="isFirst" @click="handleMoveUp">↑</button>
    <button data-testid="todo-move-down" :disabled="isLast" @click="handleMoveDown">↓</button>
    <input
      type="checkbox"
      :checked="todo.completed"
      data-testid="todo-checkbox"
      @change="handleToggle"
    />
    {{ todo.text }}
    <span v-if="todo.completed" data-testid="todo-completed"></span>
    <button data-testid="todo-delete" @click="handleDelete">Delete</button>
  </div>
</template>