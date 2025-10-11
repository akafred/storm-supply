import { ref } from 'vue'
import type { Todo } from '../types/todo'
import { saveTodos, loadTodos } from '../services/todoStorage'

const MAX_TODO_TEXT_LENGTH = 500

export function useTodoStore() {
  const todos = ref<Todo[]>(loadTodos())
  let nextId = 1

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