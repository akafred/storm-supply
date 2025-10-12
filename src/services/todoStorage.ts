import type { Todo } from '../types/todo'

const STORAGE_KEY = 'todos'

export function saveTodos(todos: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}
