import { describe, it, expect, beforeEach } from 'vitest'
import { useTodoStore } from '../useTodoStore'

describe('useTodoStore', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('should initialize with empty list', () => {
    const store = useTodoStore()

    expect(store.todos.value).toEqual([])
  })

  it('should load persisted todos on store initialization', () => {
    localStorage.setItem('storm-supply-todos', JSON.stringify([
      { id: 1, text: 'Persisted todo', completed: false }
    ]))

    const store = useTodoStore()

    expect(store.todos.value).toEqual([
      { id: 1, text: 'Persisted todo', completed: false }
    ])
  })

  it('should auto-save when adding todo', () => {
    const store = useTodoStore()

    store.addTodo('New todo')

    const saved = localStorage.getItem('storm-supply-todos')
    expect(saved).toBeTruthy()
    const parsed = JSON.parse(saved!)
    expect(parsed).toHaveLength(1)
    expect(parsed[0].text).toBe('New todo')
  })

  it('should auto-save when toggling todo completion', () => {
    const store = useTodoStore()
    store.addTodo('Test todo')
    const todoId = store.todos.value[0]!.id

    store.toggleTodo(todoId)

    const saved = localStorage.getItem('storm-supply-todos')
    expect(saved).toBeTruthy()
    const parsed = JSON.parse(saved!)
    expect(parsed[0].completed).toBe(true)
  })

  it('should auto-save when deleting todo', () => {
    const store = useTodoStore()
    store.addTodo('Todo 1')
    store.addTodo('Todo 2')
    const todoId = store.todos.value[0]!.id

    store.deleteTodo(todoId)

    const saved = localStorage.getItem('storm-supply-todos')
    expect(saved).toBeTruthy()
    const parsed = JSON.parse(saved!)
    expect(parsed).toHaveLength(1)
    expect(parsed[0].text).toBe('Todo 2')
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

  it('should handle storage errors gracefully', () => {
    const store = useTodoStore()

    // Mock localStorage.setItem to throw an error
    const originalSetItem = localStorage.setItem
    localStorage.setItem = () => {
      throw new Error('QuotaExceededError')
    }

    // Adding a todo should not crash even if storage fails
    expect(() => store.addTodo('Test todo')).not.toThrow()

    // Todo should still be added to in-memory state
    expect(store.todos.value).toHaveLength(1)
    expect(store.todos.value[0]!.text).toBe('Test todo')

    // Restore original localStorage
    localStorage.setItem = originalSetItem
  })

  it('should handle very large todo lists', () => {
    const store = useTodoStore()

    // Add 1000 todos
    for (let i = 1; i <= 1000; i++) {
      store.addTodo(`Todo ${i}`)
    }

    // Verify all todos are stored
    expect(store.todos.value).toHaveLength(1000)
    expect(store.todos.value[0]!.text).toBe('Todo 1')
    expect(store.todos.value[999]!.text).toBe('Todo 1000')

    // Verify persistence works with large list
    const saved = localStorage.getItem('storm-supply-todos')
    expect(saved).toBeTruthy()
    const parsed = JSON.parse(saved!)
    expect(parsed).toHaveLength(1000)
  })

  it('should handle special characters in todo text', () => {
    const store = useTodoStore()

    // Test various special characters
    const specialChars = [
      'Todo with "quotes"',
      "Todo with 'apostrophe'",
      'Todo with <html> tags',
      'Todo with emoji 🎉🎊',
      'Todo with newline\ncharacter',
      'Todo with unicode: 你好世界',
      'Todo with symbols: !@#$%^&*()',
      'Todo with backslash: \\path\\to\\file'
    ]

    specialChars.forEach(text => store.addTodo(text))

    // Verify all todos are stored correctly
    expect(store.todos.value).toHaveLength(specialChars.length)
    specialChars.forEach((text, index) => {
      expect(store.todos.value[index]!.text).toBe(text)
    })

    // Verify persistence works with special characters
    const saved = localStorage.getItem('storm-supply-todos')
    expect(saved).toBeTruthy()
    const parsed = JSON.parse(saved!)
    expect(parsed).toHaveLength(specialChars.length)
    specialChars.forEach((text, index) => {
      expect(parsed[index].text).toBe(text)
    })
  })
})