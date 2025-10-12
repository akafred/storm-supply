import type { Todo } from '../types/todo'

const STORAGE_KEY = 'storm-supply-todos'

export function loadTodos(): Todo[] {
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) {
    return []
  }
  try {
    return JSON.parse(data)
  } catch (error) {
    console.error('Failed to parse todos from localStorage:', error)
    return []
  }
}

export function saveTodos(todos: Todo[]): void {
  if (todos.length === 0) {
    localStorage.removeItem(STORAGE_KEY)
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }
}
