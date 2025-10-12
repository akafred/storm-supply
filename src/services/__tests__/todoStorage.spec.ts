import { describe, it, expect, beforeEach } from 'vitest'
import { saveTodos, loadTodos, getTodoCount } from '../todoStorage'
import type { Todo } from '../../types/todo'

describe('todoStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('should save todos to storage', () => {
    const todos: Todo[] = [
      { id: 1, text: 'Buy milk', completed: false },
      { id: 2, text: 'Walk dog', completed: true }
    ]

    saveTodos(todos)

    const stored = localStorage.getItem('todos')
    expect(stored).toBeTruthy()

    const parsed = JSON.parse(stored!)
    expect(parsed).toEqual(todos)
  })

  it('should load todos from storage', () => {
    const todos: Todo[] = [
      { id: 1, text: 'Buy milk', completed: false },
      { id: 2, text: 'Walk dog', completed: true }
    ]

    // Pre-populate storage
    localStorage.setItem('todos', JSON.stringify(todos))

    const loaded = loadTodos()

    expect(loaded).toEqual(todos)
  })

  it('should return empty array when storage is empty', () => {
    // localStorage is already cleared in beforeEach
    const loaded = loadTodos()

    expect(loaded).toEqual([])
    expect(loaded).toHaveLength(0)
  })

  it('should handle data parse errors gracefully', () => {
    // Set invalid JSON in storage
    localStorage.setItem('todos', 'invalid JSON data {[')

    const loaded = loadTodos()

    // Should return empty array instead of throwing
    expect(loaded).toEqual([])
  })

  it('should clear storage when todos are empty', () => {
    // Pre-populate storage with data
    const todos: Todo[] = [
      { id: 1, text: 'Buy milk', completed: false }
    ]
    saveTodos(todos)

    // Verify data is stored
    expect(localStorage.getItem('todos')).toBeTruthy()

    // Save empty array
    saveTodos([])

    // Verify storage is cleared
    expect(localStorage.getItem('todos')).toBeNull()
  })

  it('should handle very large todo lists', () => {
    // Create a large list of todos
    const largeTodoList: Todo[] = Array.from({ length: 1000 }, (_, i) => ({
      id: i + 1,
      text: `Todo item ${i + 1} with some additional text to make it larger`,
      completed: i % 2 === 0
    }))

    // Should be able to save large list without throwing
    expect(() => saveTodos(largeTodoList)).not.toThrow()

    // Should be able to load it back
    const loaded = loadTodos()
    expect(loaded).toHaveLength(1000)
    expect(loaded[0]!.text).toBe('Todo item 1 with some additional text to make it larger')
  })

  it('should return the count of todos in storage', () => {
    // Initially empty
    expect(getTodoCount()).toBe(0)

    // Add some todos
    const todos: Todo[] = [
      { id: 1, text: 'Buy milk', completed: false },
      { id: 2, text: 'Walk dog', completed: true },
      { id: 3, text: 'Write code', completed: false }
    ]
    saveTodos(todos)

    expect(getTodoCount()).toBe(3)
  })
})
