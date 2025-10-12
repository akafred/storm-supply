import { describe, it, expect, beforeEach } from 'vitest'
import { saveTodos } from '../todoStorage'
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
})
