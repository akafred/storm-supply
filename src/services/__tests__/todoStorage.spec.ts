import { describe, it, expect, beforeEach, vi } from 'vitest'
import { saveTodos } from '../todoStorage'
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
  })
})
