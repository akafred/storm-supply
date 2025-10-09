<script setup lang="ts">
interface Todo {
  id: number
  text: string
  completed: boolean
}

const props = defineProps<{
  todo: Todo
}>()

const emit = defineEmits<{
  toggle: [id: number]
}>()

const handleToggle = () => {
  emit('toggle', props.todo.id)
}
</script>

<template>
  <div :class="{ completed: todo.completed }" data-testid="todo-item">
    <input
      type="checkbox"
      :checked="todo.completed"
      data-testid="todo-checkbox"
      @change="handleToggle"
    />
    {{ todo.text }}
    <span v-if="todo.completed" data-testid="todo-completed"></span>
  </div>
</template>