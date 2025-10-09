import { describe, it, expect } from 'vitest'
import { useTodoStore } from '../useTodoStore'

describe('useTodoStore', () => {
  it('should initialize with empty list', () => {
    const store = useTodoStore()

    expect(store.todos.value).toEqual([])
  })

  it('should add new todo', () => {
    const store = useTodoStore()

    store.addTodo('Buy milk')

    expect(store.todos.value).toHaveLength(1)
    expect(store.todos.value[0]!).toMatchObject({
      text: 'Buy milk',
      completed: false
    })
    expect(store.todos.value[0]!.id).toBeDefined()
  })

  it('should toggle todo completion status', () => {
    const store = useTodoStore()
    store.addTodo('Buy milk')
    const todoId = store.todos.value[0]!.id

    store.toggleTodo(todoId)

    expect(store.todos.value[0]!.completed).toBe(true)

    store.toggleTodo(todoId)

    expect(store.todos.value[0]!.completed).toBe(false)
  })

  it('should delete todo by id', () => {
    const store = useTodoStore()
    store.addTodo('Buy milk')
    store.addTodo('Walk dog')
    const todoId = store.todos.value[0]!.id

    store.deleteTodo(todoId)

    expect(store.todos.value).toHaveLength(1)
    expect(store.todos.value[0]!.text).toBe('Walk dog')
  })

  it('should handle invalid todo operations', () => {
    const store = useTodoStore()

    // Should not add empty todo text
    store.addTodo('')
    expect(store.todos.value).toHaveLength(0)

    // Should handle toggling non-existent todo
    store.addTodo('Valid todo')
    const initialState = store.todos.value[0]!.completed
    store.toggleTodo(999) // Non-existent ID
    expect(store.todos.value[0]!.completed).toBe(initialState)

    // Should handle deleting non-existent todo
    const initialLength = store.todos.value.length
    store.deleteTodo(999) // Non-existent ID
    expect(store.todos.value).toHaveLength(initialLength)
  })

  it('should handle very long todo text', () => {
    const store = useTodoStore()
    const maxLength = 500
    const longText = 'a'.repeat(1000)

    store.addTodo(longText)

    expect(store.todos.value).toHaveLength(1)
    expect(store.todos.value[0]!.text.length).toBeLessThanOrEqual(maxLength)
    expect(store.todos.value[0]!.text).toBe(longText.slice(0, maxLength))
  })
})