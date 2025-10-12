export interface Todo {
  id: number
  text: string
  completed: boolean
}

export function createTodo(id: number, text: string): Todo {
  return {
    id,
    text,
    completed: false,
  }
}
