import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import App from '../App.vue'

describe('App', () => {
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
})
