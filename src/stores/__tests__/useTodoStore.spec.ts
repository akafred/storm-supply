import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useTodoStore } from '../useTodoStore'
import * as todoStorage from '../../services/todoStorage'

beforeEach(() => {
  // Clear localStorage before each test
  localStorage.clear()
})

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

  it('should persist todos with completion status to localStorage', () => {
    const store1 = useTodoStore()

    // Add a todo and mark it completed
    store1.addTodo('Persistent task')
    const todoId = store1.todos.value[0]!.id
    store1.toggleTodo(todoId)

    // Create a new store instance (simulating page reload)
    const store2 = useTodoStore()

    // Verify the todo is restored with completion status
    expect(store2.todos.value).toHaveLength(1)
    expect(store2.todos.value[0]!.text).toBe('Persistent task')
    expect(store2.todos.value[0]!.completed).toBe(true)
  })

  describe('storage integration', () => {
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

      // Clear the spy after addTodo call
      saveSpy.mockClear()

      // Toggle the todo
      const todoId = store.todos.value[0]!.id
      store.toggleTodo(todoId)

      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(store.todos.value)
      expect(saveSpy).toHaveBeenCalledTimes(1)
    })

    it('should auto-save when deleting todo', () => {
      const saveSpy = vi.spyOn(todoStorage, 'saveTodos')
      const store = useTodoStore()
      store.addTodo('Buy milk')

      // Clear the spy after addTodo call
      saveSpy.mockClear()

      // Delete the todo
      const todoId = store.todos.value[0]!.id
      store.deleteTodo(todoId)

      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(store.todos.value)
      expect(saveSpy).toHaveBeenCalledTimes(1)
    })

    it('should load persisted todos on store initialization', () => {
      const persistedTodos = [
        { id: 1, text: 'Persisted todo 1', completed: false },
        { id: 2, text: 'Persisted todo 2', completed: true }
      ]
      vi.spyOn(todoStorage, 'loadTodos').mockReturnValue(persistedTodos)

      const store = useTodoStore()

      expect(store.todos.value).toEqual(persistedTodos)
      expect(store.todos.value).toHaveLength(2)
    })

    it('should handle storage errors gracefully', () => {
      // Mock loadTodos to throw error (storage unavailable)
      vi.spyOn(todoStorage, 'loadTodos').mockImplementation(() => {
        throw new Error('Storage unavailable')
      })

      // Store should still initialize with empty array
      const store = useTodoStore()
      expect(store.todos.value).toEqual([])

      // Mock saveTodos to throw error (quota exceeded)
      vi.spyOn(todoStorage, 'saveTodos').mockImplementation(() => {
        throw new Error('Quota exceeded')
      })

      // Operations should not crash, just fail silently
      expect(() => store.addTodo('Test todo')).not.toThrow()
      expect(store.todos.value).toHaveLength(1) // Todo is added to memory even if save fails
    })
  })

  describe('todo reordering', () => {
    it('should move todo up by one position', () => {
      const store = useTodoStore()
      store.addTodo('First')
      store.addTodo('Second')
      store.addTodo('Third')

      const secondId = store.todos.value[1]!.id

      store.moveTodoUp(secondId)

      expect(store.todos.value[0]!.text).toBe('Second')
      expect(store.todos.value[1]!.text).toBe('First')
      expect(store.todos.value[2]!.text).toBe('Third')
    })

    it('should not move first todo up (no-op)', () => {
      const store = useTodoStore()
      store.addTodo('First')
      store.addTodo('Second')
      store.addTodo('Third')

      const firstId = store.todos.value[0]!.id

      store.moveTodoUp(firstId)

      expect(store.todos.value[0]!.text).toBe('First')
      expect(store.todos.value[1]!.text).toBe('Second')
      expect(store.todos.value[2]!.text).toBe('Third')
    })

    it('should move todo down by one position', () => {
      const store = useTodoStore()
      store.addTodo('First')
      store.addTodo('Second')
      store.addTodo('Third')

      const secondId = store.todos.value[1]!.id

      store.moveTodoDown(secondId)

      expect(store.todos.value[0]!.text).toBe('First')
      expect(store.todos.value[1]!.text).toBe('Third')
      expect(store.todos.value[2]!.text).toBe('Second')
    })

    it('should not move last todo down (no-op)', () => {
      const store = useTodoStore()
      store.addTodo('First')
      store.addTodo('Second')
      store.addTodo('Third')

      const lastId = store.todos.value[2]!.id

      store.moveTodoDown(lastId)

      expect(store.todos.value[0]!.text).toBe('First')
      expect(store.todos.value[1]!.text).toBe('Second')
      expect(store.todos.value[2]!.text).toBe('Third')
    })

    it('should move todo to specific index', () => {
      const store = useTodoStore()
      store.addTodo('First')
      store.addTodo('Second')
      store.addTodo('Third')
      store.addTodo('Fourth')

      const firstId = store.todos.value[0]!.id

      store.moveTodoToIndex(firstId, 2)

      expect(store.todos.value[0]!.text).toBe('Second')
      expect(store.todos.value[1]!.text).toBe('Third')
      expect(store.todos.value[2]!.text).toBe('First')
      expect(store.todos.value[3]!.text).toBe('Fourth')
    })

    it('should handle moving to same index (no-op)', () => {
      const store = useTodoStore()
      store.addTodo('First')
      store.addTodo('Second')
      store.addTodo('Third')

      const secondId = store.todos.value[1]!.id

      store.moveTodoToIndex(secondId, 1)

      expect(store.todos.value[0]!.text).toBe('First')
      expect(store.todos.value[1]!.text).toBe('Second')
      expect(store.todos.value[2]!.text).toBe('Third')
    })

    it('should handle invalid todo id (no-op)', () => {
      const store = useTodoStore()
      store.addTodo('First')
      store.addTodo('Second')
      store.addTodo('Third')

      // Try moving non-existent todo
      store.moveTodoUp(999)
      expect(store.todos.value[0]!.text).toBe('First')
      expect(store.todos.value[1]!.text).toBe('Second')
      expect(store.todos.value[2]!.text).toBe('Third')

      store.moveTodoDown(999)
      expect(store.todos.value[0]!.text).toBe('First')
      expect(store.todos.value[1]!.text).toBe('Second')
      expect(store.todos.value[2]!.text).toBe('Third')

      store.moveTodoToIndex(999, 0)
      expect(store.todos.value[0]!.text).toBe('First')
      expect(store.todos.value[1]!.text).toBe('Second')
      expect(store.todos.value[2]!.text).toBe('Third')
    })

    it('should handle out-of-bounds target index (clamp to valid range)', () => {
      const store = useTodoStore()
      store.addTodo('First')
      store.addTodo('Second')
      store.addTodo('Third')

      const secondId = store.todos.value[1]!.id

      // Move to negative index - should clamp to start (index 0)
      store.moveTodoToIndex(secondId, -5)
      expect(store.todos.value[0]!.text).toBe('Second')
      expect(store.todos.value[1]!.text).toBe('First')
      expect(store.todos.value[2]!.text).toBe('Third')

      // Reset
      store.moveTodoToIndex(secondId, 1)

      // Move to index beyond array length - should clamp to end
      store.moveTodoToIndex(secondId, 100)
      expect(store.todos.value[0]!.text).toBe('First')
      expect(store.todos.value[1]!.text).toBe('Third')
      expect(store.todos.value[2]!.text).toBe('Second')
    })

    it('should persist todos after reordering', () => {
      const saveSpy = vi.spyOn(todoStorage, 'saveTodos')
      const store = useTodoStore()
      store.addTodo('First')
      store.addTodo('Second')
      store.addTodo('Third')

      saveSpy.mockClear()

      const secondId = store.todos.value[1]!.id

      // Test moveTodoUp persistence
      store.moveTodoUp(secondId)
      expect(saveSpy).toHaveBeenCalledTimes(1)
      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(store.todos.value)

      saveSpy.mockClear()

      // Test moveTodoDown persistence
      store.moveTodoDown(secondId)
      expect(saveSpy).toHaveBeenCalledTimes(1)
      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(store.todos.value)

      saveSpy.mockClear()

      // Test moveTodoToIndex persistence
      store.moveTodoToIndex(secondId, 2)
      expect(saveSpy).toHaveBeenCalledTimes(1)
      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(store.todos.value)
    })
  })
})