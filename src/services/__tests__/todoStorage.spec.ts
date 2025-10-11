import { describe, it, expect, beforeEach, vi } from 'vitest'
import { saveTodos, loadTodos } from '../todoStorage'
import type { Todo } from '../../types/todo'

describe('todoStorage', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('saveTodos', () => {
    it('should save todos to localStorage', () => {
      const todos: Todo[] = [
        { id: 1, text: 'Test todo', completed: false }
      ]

      saveTodos(todos)

      const stored = localStorage.getItem('storm-supply-todos')
      expect(stored).toBe(JSON.stringify(todos))
    })

    it('should clear storage when todos are empty', () => {
      // First save some todos
      localStorage.setItem('storm-supply-todos', JSON.stringify([{ id: 1, text: 'Test', completed: false }]))

      // Then save empty array
      saveTodos([])

      const stored = localStorage.getItem('storm-supply-todos')
      expect(stored).toBeNull()
    })
  })

  describe('loadTodos', () => {
    it('should load todos from localStorage', () => {
      const todos: Todo[] = [
        { id: 1, text: 'Test todo', completed: false },
        { id: 2, text: 'Another todo', completed: true }
      ]
      localStorage.setItem('storm-supply-todos', JSON.stringify(todos))

      const loaded = loadTodos()

      expect(loaded).toEqual(todos)
    })

    it('should return empty array when storage is empty', () => {
      const loaded = loadTodos()

      expect(loaded).toEqual([])
    })

    it('should handle data parse errors gracefully', () => {
      localStorage.setItem('storm-supply-todos', 'invalid json{')

      const loaded = loadTodos()

      expect(loaded).toEqual([])
    })
  })
})
