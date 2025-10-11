import { ref } from 'vue'
import type { Todo } from '../types/todo'

const MAX_TODO_TEXT_LENGTH = 500
const STORAGE_KEY = 'todos'

export function useTodoStore() {
  const todos = ref<Todo[]>([])
  let nextId = 1

  // Load todos from localStorage
  function loadTodos() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        todos.value = parsed
        // Update nextId to be higher than any existing id
        if (parsed.length > 0) {
          nextId = Math.max(...parsed.map((t: Todo) => t.id)) + 1
        }
      }
    } catch (error) {
      // Ignore parse errors
    }
  }

  // Save todos to localStorage
  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos.value))
  }

  // Initialize by loading from storage
  loadTodos()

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

  return {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo
  }
}