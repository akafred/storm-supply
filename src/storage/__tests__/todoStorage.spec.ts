import { describe, it, expect, beforeEach } from 'vitest'
import { loadTodos, saveTodos } from '../todoStorage'

describe('todoStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('should load todos from storage', () => {
    localStorage.setItem('storm-supply-todos', JSON.stringify([
      { id: 1, text: 'Test todo', completed: false }
    ]))

    const todos = loadTodos()

    expect(todos).toEqual([
      { id: 1, text: 'Test todo', completed: false }
    ])
  })

  it('should save todos to storage', () => {
    const todos = [
      { id: 1, text: 'Test todo', completed: false }
    ]

    saveTodos(todos)

    const saved = localStorage.getItem('storm-supply-todos')
    expect(saved).toBe(JSON.stringify(todos))
  })

  it('should return empty array when storage is empty', () => {
    const todos = loadTodos()

    expect(todos).toEqual([])
  })

  it('should handle data parse errors gracefully', () => {
    localStorage.setItem('storm-supply-todos', 'invalid json data')

    const todos = loadTodos()

    expect(todos).toEqual([])
  })

  it('should clear storage when todos are empty', () => {
    // First save some todos
    saveTodos([{ id: 1, text: 'Test todo', completed: false }])
    expect(localStorage.getItem('storm-supply-todos')).not.toBeNull()

    // Then save empty array
    saveTodos([])

    // Storage should be cleared
    expect(localStorage.getItem('storm-supply-todos')).toBeNull()
  })
})
