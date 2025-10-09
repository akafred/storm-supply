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
})