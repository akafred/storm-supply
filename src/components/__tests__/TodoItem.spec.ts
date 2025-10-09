import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TodoItem from '../TodoItem.vue'

describe('TodoItem', () => {
  it('should display todo text', () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    expect(wrapper.text()).toContain('Buy milk')
  })

  it('should show completed state', () => {
    const todo = { id: 1, text: 'Buy milk', completed: true }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    expect(wrapper.find('[data-testid="todo-completed"]').exists()).toBe(true)
  })
})
