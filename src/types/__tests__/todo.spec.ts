import { describe, it, expect } from 'vitest'
import { createTodo } from '../todo'

describe('Todo helpers', () => {
  describe('createTodo', () => {
    it('creates a new todo with given id and text', () => {
      const todo = createTodo(1, 'Test task')
      expect(todo).toEqual({
        id: 1,
        text: 'Test task',
        completed: false,
      })
    })
  })
})