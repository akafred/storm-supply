import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import App from '../App.vue'

describe('App', () => {
  it('should render TodoList with store todos', () => {
    const wrapper = mount(App)
    expect(wrapper.find('[data-testid="todo-list"]').exists()).toBe(true)
  })
})
