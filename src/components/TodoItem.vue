<script setup lang="ts">
import { ref } from 'vue'
import type { Todo } from '../types/todo'

const props = defineProps<{
  todo: Todo
  isFirst?: boolean
  isLast?: boolean
  index?: number
}>()

const emit = defineEmits<{
  toggle: [id: number]
  delete: [id: number]
  moveUp: [id: number]
  moveDown: [id: number]
  reorder: [payload: { oldIndex: number; newIndex: number }]
}>()

const isDragging = ref(false)
const isDropTarget = ref(false)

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

const handleDragStart = (e: DragEvent) => {
  isDragging.value = true
  if (e.dataTransfer && props.index !== undefined) {
    e.dataTransfer.setData('text/plain', String(props.index))
  }
}

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDropTarget.value = true
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  if (e.dataTransfer && props.index !== undefined) {
    const oldIndex = parseInt(e.dataTransfer.getData('text/plain'), 10)
    const newIndex = props.index
    if (oldIndex !== newIndex) {
      emit('reorder', { oldIndex, newIndex })
    }
  }
  isDragging.value = false
  isDropTarget.value = false
}

const handleDragEnd = () => {
  isDragging.value = false
  isDropTarget.value = false
}
</script>

<template>
  <div
    :class="{ completed: todo.completed, dragging: isDragging, 'drop-target': isDropTarget }"
    data-testid="todo-item"
    draggable="true"
    @dragstart="handleDragStart"
    @dragover="handleDragOver"
    @drop="handleDrop"
    @dragend="handleDragEnd"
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
