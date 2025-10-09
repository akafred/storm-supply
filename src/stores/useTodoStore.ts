import { ref } from 'vue'

export interface Todo {
  id: number
  text: string
  completed: boolean
}

const MAX_TODO_TEXT_LENGTH = 500

export function useTodoStore() {
  const todos = ref<Todo[]>([])
  let nextId = 1

  function addTodo(text: string) {
    if (!text.trim()) {
      return
    }
    const truncatedText = text.slice(0, MAX_TODO_TEXT_LENGTH)
    todos.value.push({
      id: nextId++,
      text: truncatedText,
      completed: false
    })
  }

  function toggleTodo(id: number) {
    const todo = todos.value.find(t => t.id === id)
    if (todo) {
      todo.completed = !todo.completed
    }
  }

  function deleteTodo(id: number) {
    todos.value = todos.value.filter(t => t.id !== id)
  }

  return {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo
  }
}