import { describe, it, expect } from 'vitest'
import { useTodoStore } from '../useTodoStore'

describe('useTodoStore', () => {
  it('should initialize with empty list', () => {
    const store = useTodoStore()

    expect(store.todos.value).toEqual([])
  })
})