import type { Todo } from '../types/todo'

const STORAGE_KEY = 'todos'

export function saveTodos(todos: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}

export function loadTodos(): Todo[] {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    return []
  }
  try {
    return JSON.parse(stored)
  } catch {
    return []
  }
}
