import { describe, it, expect, beforeEach } from 'vitest'

import { mount } from '@vue/test-utils'
import App from '../App.vue'

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('should render TodoList with store todos', () => {
    const wrapper = mount(App)
    expect(wrapper.find('[data-testid="todo-list"]').exists()).toBe(true)
  })

  it('should add todo when TodoInput emits add event', async () => {
    const wrapper = mount(App)

    const input = wrapper.find('[data-testid="todo-input"]')
    await input.setValue('Buy groceries')
    await input.trigger('keyup.enter')

    const todoItems = wrapper.findAll('[data-testid="todo-item"]')
    expect(todoItems).toHaveLength(1)
  })

  it('should toggle todo completion when checkbox is clicked', async () => {
    const wrapper = mount(App)

    const input = wrapper.find('[data-testid="todo-input"]')
    await input.setValue('Buy groceries')
    await input.trigger('keyup.enter')

    const checkbox = wrapper.find('[data-testid="todo-checkbox"]')
    await checkbox.setValue(true)

    const completedMarker = wrapper.find('[data-testid="todo-completed"]')
    expect(completedMarker.exists()).toBe(true)
  })

  it('should delete todo when delete button is clicked', async () => {
    const wrapper = mount(App)

    const input = wrapper.find('[data-testid="todo-input"]')
    await input.setValue('Buy groceries')
    await input.trigger('keyup.enter')

    let todoItems = wrapper.findAll('[data-testid="todo-item"]')
    expect(todoItems).toHaveLength(1)

    const deleteButton = wrapper.find('[data-testid="todo-delete"]')
    await deleteButton.trigger('click')

    todoItems = wrapper.findAll('[data-testid="todo-item"]')
    expect(todoItems).toHaveLength(0)
  })
})
