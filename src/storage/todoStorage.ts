import type { Todo } from '../types/todo'

const STORAGE_KEY = 'storm-supply-todos'

export function loadTodos(): Todo[] {
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) {
    return []
  }
  return JSON.parse(data)
}

export function saveTodos(todos: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}
