import { ref } from 'vue'
import type { Todo } from '../types/todo'
import { loadTodos, saveTodos } from '../storage/todoStorage'

const MAX_TODO_TEXT_LENGTH = 500

export function useTodoStore() {
  const initialTodos = loadTodos()
  const todos = ref<Todo[]>(initialTodos)
  let nextId = initialTodos.length > 0 ? Math.max(...initialTodos.map(t => t.id)) + 1 : 1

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
    saveTodos(todos.value)
  }

  function toggleTodo(id: number) {
    const todo = todos.value.find(t => t.id === id)
    if (todo) {
      todo.completed = !todo.completed
      saveTodos(todos.value)
    }
  }

  function deleteTodo(id: number) {
    todos.value = todos.value.filter(t => t.id !== id)
    saveTodos(todos.value)
  }

  return {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo
  }
}