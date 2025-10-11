import type { Todo } from '../types/todo'

const STORAGE_KEY = 'storm-supply-todos'

export function saveTodos(todos: Todo[]): void {
  if (todos.length === 0) {
    localStorage.removeItem(STORAGE_KEY)
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }
}

export function loadTodos(): Todo[] {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return []
    }
  }
  return []
}
