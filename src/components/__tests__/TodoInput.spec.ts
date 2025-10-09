import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TodoInput from '../TodoInput.vue'

describe('TodoInput', () => {
  it('should accept text input', async () => {
    const wrapper = mount(TodoInput)
    const input = wrapper.find('[data-testid="todo-input"]')

    await input.setValue('Buy milk')

    expect((input.element as HTMLInputElement).value).toBe('Buy milk')
  })

  it('should emit add event on submit', async () => {
    const wrapper = mount(TodoInput)
    const input = wrapper.find('[data-testid="todo-input"]')

    await input.setValue('Buy milk')
    await input.trigger('keyup.enter')

    expect(wrapper.emitted()).toHaveProperty('add')
    expect(wrapper.emitted('add')?.[0]).toEqual(['Buy milk'])
  })

  it('should clear input after submit', async () => {
    const wrapper = mount(TodoInput)
    const input = wrapper.find('[data-testid="todo-input"]')

    await input.setValue('Buy milk')
    await input.trigger('keyup.enter')

    expect((input.element as HTMLInputElement).value).toBe('')
  })
})