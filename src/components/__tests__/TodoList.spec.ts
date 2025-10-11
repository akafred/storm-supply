import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TodoList from '../TodoList.vue'

describe('TodoList', () => {
  it('should render empty state', () => {
    const wrapper = mount(TodoList, {
      props: {
        todos: []
      }
    })
    expect(wrapper.find('[data-testid="todo-list"]').exists()).toBe(true)
  })

  it('should display visible empty state message', () => {
    const wrapper = mount(TodoList, {
      props: {
        todos: []
      }
    })
    expect(wrapper.text()).toContain('No todos yet')
  })

  it('should render list of todos', () => {
    const todos = [
      { id: 1, text: 'Buy milk', completed: false },
      { id: 2, text: 'Walk dog', completed: true }
    ]
    const wrapper = mount(TodoList, {
      props: { todos }
    })

    const todoItems = wrapper.findAll('[data-testid="todo-item"]')
    expect(todoItems).toHaveLength(2)
    expect(todoItems[0]?.text()).toContain('Buy milk')
    expect(todoItems[1]?.text()).toContain('Walk dog')
  })
})
