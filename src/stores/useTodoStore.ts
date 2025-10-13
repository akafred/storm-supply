import { ref } from 'vue'
import type { Todo } from '../types/todo'
import { saveTodos as persistTodos, loadTodos as loadPersistedTodos } from '../services/todoStorage'

const MAX_TODO_TEXT_LENGTH = 500

export function useTodoStore() {
  const todos = ref<Todo[]>([])
  let nextId = 1

  // Initialize by loading from storage
  try {
    const loadedTodos = loadPersistedTodos()
    todos.value = loadedTodos
    if (loadedTodos.length > 0) {
      nextId = Math.max(...loadedTodos.map((t: Todo) => t.id)) + 1
    }
  } catch {
    // Storage unavailable or error, start with empty array
  }

  function saveTodos() {
    try {
      persistTodos(todos.value)
    } catch {
      // Storage error, silently fail
    }
  }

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
    saveTodos()
  }

  function toggleTodo(id: number) {
    const todo = todos.value.find(t => t.id === id)
    if (todo) {
      todo.completed = !todo.completed
      saveTodos()
    }
  }

  function deleteTodo(id: number) {
    todos.value = todos.value.filter(t => t.id !== id)
    saveTodos()
  }

  function moveTodoUp(id: number) {
    const index = todos.value.findIndex(t => t.id === id)
    if (index > 0) {
      const todo = todos.value[index]!
      todos.value.splice(index, 1)
      todos.value.splice(index - 1, 0, todo)
      saveTodos()
    }
  }

  function moveTodoDown(id: number) {
    const index = todos.value.findIndex(t => t.id === id)
    if (index >= 0 && index < todos.value.length - 1) {
      const todo = todos.value[index]!
      todos.value.splice(index, 1)
      todos.value.splice(index + 1, 0, todo)
      saveTodos()
    }
  }

  function moveTodoToIndex(id: number, targetIndex: number) {
    const currentIndex = todos.value.findIndex(t => t.id === id)
    if (currentIndex >= 0) {
      const todo = todos.value[currentIndex]!
      todos.value.splice(currentIndex, 1)
      todos.value.splice(targetIndex, 0, todo)
      saveTodos()
    }
  }

  return {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo,
    moveTodoUp,
    moveTodoDown,
    moveTodoToIndex
  }
}