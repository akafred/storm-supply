import { ref } from 'vue'

export interface Todo {
  id: number
  text: string
  completed: boolean
}

export function useTodoStore() {
  const todos = ref<Todo[]>([])

  function addTodo(text: string) {
    todos.value.push({
      id: 1,
      text,
      completed: false
    })
  }

  function toggleTodo(id: number) {
    const todo = todos.value.find(t => t.id === id)
    if (todo) {
      todo.completed = !todo.completed
    }
  }

  return {
    todos,
    addTodo,
    toggleTodo
  }
}