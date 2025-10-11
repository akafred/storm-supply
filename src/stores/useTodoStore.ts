import { ref } from 'vue'
import type { Todo } from '../types/todo'
import { saveTodos, loadTodos } from '../services/todoStorage'

const MAX_TODO_TEXT_LENGTH = 500

export function useTodoStore() {
  let initialTodos: Todo[] = []
  try {
    initialTodos = loadTodos()
  } catch {
    // Storage unavailable or error, start with empty array
  }
  const todos = ref<Todo[]>(initialTodos)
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
    try {
      saveTodos(todos.value)
    } catch {
      // Storage error, silently fail
    }
  }

  function toggleTodo(id: number) {
    const todo = todos.value.find(t => t.id === id)
    if (todo) {
      todo.completed = !todo.completed
      try {
        saveTodos(todos.value)
      } catch {
        // Storage error, silently fail
      }
    }
  }

  function deleteTodo(id: number) {
    todos.value = todos.value.filter(t => t.id !== id)
    try {
      saveTodos(todos.value)
    } catch {
      // Storage error, silently fail
    }
  }

  return {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo
  }
}