import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useTodoStore } from '../useTodoStore'
import * as todoStorage from '../../services/todoStorage'

describe('useTodoStore', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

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

  it('should maintain todo order after operations', () => {
    const store = useTodoStore()

    // Add todos in specific order
    store.addTodo('First')
    store.addTodo('Second')
    store.addTodo('Third')

    // Verify initial order
    expect(store.todos.value[0]!.text).toBe('First')
    expect(store.todos.value[1]!.text).toBe('Second')
    expect(store.todos.value[2]!.text).toBe('Third')

    // Toggle middle todo
    const secondId = store.todos.value[1]!.id
    store.toggleTodo(secondId)

    // Order should remain the same
    expect(store.todos.value[0]!.text).toBe('First')
    expect(store.todos.value[1]!.text).toBe('Second')
    expect(store.todos.value[2]!.text).toBe('Third')

    // Delete first todo
    const firstId = store.todos.value[0]!.id
    store.deleteTodo(firstId)

    // Remaining order should be maintained
    expect(store.todos.value[0]!.text).toBe('Second')
    expect(store.todos.value[1]!.text).toBe('Third')
  })

  it('should handle rapid successive operations', () => {
    const store = useTodoStore()

    // Perform multiple rapid operations
    store.addTodo('Task 1')
    store.addTodo('Task 2')
    store.addTodo('Task 3')

    const id1 = store.todos.value[0]!.id
    const id2 = store.todos.value[1]!.id

    store.toggleTodo(id1)
    store.toggleTodo(id2)
    store.deleteTodo(id1)
    store.addTodo('Task 4')
    store.toggleTodo(id2)

    // Verify final state is consistent
    expect(store.todos.value).toHaveLength(3)
    expect(store.todos.value[0]!.text).toBe('Task 2')
    expect(store.todos.value[0]!.completed).toBe(false)
    expect(store.todos.value[1]!.text).toBe('Task 3')
    expect(store.todos.value[2]!.text).toBe('Task 4')
  })

  describe('persistence integration', () => {
    it('should auto-save when adding todo', () => {
      const saveSpy = vi.spyOn(todoStorage, 'saveTodos')
      const store = useTodoStore()

      store.addTodo('Buy milk')

      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(store.todos.value)
      expect(saveSpy).toHaveBeenCalledTimes(1)
    })

    it('should auto-save when toggling todo completion', () => {
      const saveSpy = vi.spyOn(todoStorage, 'saveTodos')
      const store = useTodoStore()
      store.addTodo('Buy milk')

      saveSpy.mockClear() // Clear the call from addTodo
      const todoId = store.todos.value[0]!.id
      store.toggleTodo(todoId)

      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(store.todos.value)
    })

    it('should auto-save when deleting todo', () => {
      const saveSpy = vi.spyOn(todoStorage, 'saveTodos')
      const store = useTodoStore()
      store.addTodo('Buy milk')

      saveSpy.mockClear() // Clear the call from addTodo
      const todoId = store.todos.value[0]!.id
      store.deleteTodo(todoId)

      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(store.todos.value)
    })

    it('should load persisted todos on store initialization', () => {
      const persistedTodos = [
        { id: 1, text: 'Persisted todo', completed: false },
        { id: 2, text: 'Another persisted todo', completed: true }
      ]
      vi.spyOn(todoStorage, 'loadTodos').mockReturnValue(persistedTodos)

      const store = useTodoStore()

      expect(store.todos.value).toEqual(persistedTodos)
    })

    it('should handle storage errors gracefully', () => {
      // Mock loadTodos to throw error (storage unavailable)
      vi.spyOn(todoStorage, 'loadTodos').mockImplementation(() => {
        throw new Error('Storage unavailable')
      })

      // Store should still initialize with empty array
      const store = useTodoStore()
      expect(store.todos.value).toEqual([])

      // Mock saveTodos to throw error
      vi.spyOn(todoStorage, 'saveTodos').mockImplementation(() => {
        throw new Error('Quota exceeded')
      })

      // Operations should not crash, just fail silently
      expect(() => store.addTodo('Test')).not.toThrow()
    })
  })

  describe('ID uniqueness after loading from storage', () => {
    it('should assign unique IDs when adding todos after loading existing todos', () => {
      // Arrange: Mock loadTodos to return existing todos (simulating loaded state)
      const existingTodos = [
        { id: 1, text: 'Existing todo 1', completed: false },
        { id: 2, text: 'Existing todo 2', completed: true },
      ]
      vi.spyOn(todoStorage, 'loadTodos').mockReturnValue(existingTodos)
      vi.spyOn(todoStorage, 'saveTodos').mockImplementation(() => {})

      // Act: Initialize store (loads existing todos) and add new todo
      const store = useTodoStore()

      // Verify loaded todos
      expect(store.todos.value).toHaveLength(2)
      expect(store.todos.value[0]!.id).toBe(1)
      expect(store.todos.value[1]!.id).toBe(2)

      // Add new todo
      store.addTodo('New todo after load')

      // Assert: New todo should have ID 3, not 1 (collision)
      expect(store.todos.value).toHaveLength(3)
      const newTodo = store.todos.value[2]!

      // THIS ASSERTION WILL FAIL WITH AGENT 2'S CODE
      // Agent 2's bug: nextId is always 1, so newTodo.id will be 1 (collision!)
      expect(newTodo.id).toBe(3)

      // Verify no duplicate IDs
      const ids = store.todos.value.map(t => t.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })
  })
})