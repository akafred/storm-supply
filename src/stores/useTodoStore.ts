import { ref } from 'vue'

export interface Todo {
  id: number
  text: string
  completed: boolean
}

export function useTodoStore() {
  const todos = ref<Todo[]>([])
  let nextId = 1

  function addTodo(text: string) {
    if (!text.trim()) {
      return
    }
    todos.value.push({
      id: nextId++,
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

  function deleteTodo(id: number) {
    todos.value = todos.value.filter(t => t.id !== id)
  }

  return {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo
  }
}