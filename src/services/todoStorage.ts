import type { Todo } from '../types/todo'

const STORAGE_KEY = 'todos'

export function saveTodos(todos: Todo[]): void {
  if (todos.length === 0) {
    localStorage.removeItem(STORAGE_KEY)
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }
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

export function getTodoCount(): number {
  const todos = loadTodos()
  return todos.length
}

export function getCompletedTodoCount(): number {
  const todos = loadTodos()
  return todos.filter(todo => todo.completed).length
}
