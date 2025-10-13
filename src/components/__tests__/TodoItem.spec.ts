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

  it('should emit toggle event when checkbox is clicked', async () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    const checkbox = wrapper.find('[data-testid="todo-checkbox"]')
    await checkbox.setValue(true)

    expect(wrapper.emitted()).toHaveProperty('toggle')
    expect(wrapper.emitted('toggle')?.[0]).toEqual([1])
  })

  it('should apply completed class when todo is completed', () => {
    const todo = { id: 1, text: 'Buy milk', completed: true }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    expect(wrapper.find('div').classes()).toContain('completed')
  })

  it('should emit delete event when delete button is clicked', async () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    const deleteButton = wrapper.find('[data-testid="todo-delete"]')
    await deleteButton.trigger('click')

    expect(wrapper.emitted()).toHaveProperty('delete')
    expect(wrapper.emitted('delete')?.[0]).toEqual([1])
  })

  it('should render up arrow button on todo items', () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    const upButton = wrapper.find('[data-testid="todo-move-up"]')
    expect(upButton.exists()).toBe(true)
  })

  it('should render down arrow button on todo items', () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    const downButton = wrapper.find('[data-testid="todo-move-down"]')
    expect(downButton.exists()).toBe(true)
  })

  it('should disable up arrow on first item', () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo, isFirst: true }
    })

    const upButton = wrapper.find('[data-testid="todo-move-up"]')
    expect(upButton.attributes('disabled')).toBeDefined()
  })

  it('should disable down arrow on last item', () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo, isLast: true }
    })

    const downButton = wrapper.find('[data-testid="todo-move-down"]')
    expect(downButton.attributes('disabled')).toBeDefined()
  })

  it('should emit move-up event when up arrow clicked', async () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    const upButton = wrapper.find('[data-testid="todo-move-up"]')
    await upButton.trigger('click')

    expect(wrapper.emitted()).toHaveProperty('moveUp')
    expect(wrapper.emitted('moveUp')?.[0]).toEqual([1])
  })

  it('should emit move-down event when down arrow clicked', async () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    const downButton = wrapper.find('[data-testid="todo-move-down"]')
    await downButton.trigger('click')

    expect(wrapper.emitted()).toHaveProperty('moveDown')
    expect(wrapper.emitted('moveDown')?.[0]).toEqual([1])
  })

  it('should make todo items draggable', () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    const todoItem = wrapper.find('[data-testid="todo-item"]')
    expect(todoItem.attributes('draggable')).toBe('true')
  })

  it('should add dragging visual state to item being dragged', async () => {
    const todo = { id: 1, text: 'Buy milk', completed: false }
    const wrapper = mount(TodoItem, {
      props: { todo }
    })

    const todoItem = wrapper.find('[data-testid="todo-item"]')
    await todoItem.trigger('dragstart')

    expect(todoItem.classes()).toContain('dragging')
  })
})
