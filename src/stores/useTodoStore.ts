import { ref } from 'vue'

export function useTodoStore() {
  const todos = ref([])

  return {
    todos
  }
}