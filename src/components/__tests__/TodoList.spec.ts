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
})