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

  it('should call store moveTodoUp when move-up emitted', async () => {
    const wrapper = mount(App)

    // Add three todos
    const input = wrapper.find('[data-testid="todo-input"]')
    await input.setValue('First')
    await input.trigger('keyup.enter')
    await input.setValue('Second')
    await input.trigger('keyup.enter')
    await input.setValue('Third')
    await input.trigger('keyup.enter')

    // Get second todo and click up button
    const todoItems = wrapper.findAll('[data-testid="todo-item"]')
    const secondTodo = todoItems[1]!
    const upButton = secondTodo.find('[data-testid="todo-move-up"]')
    await upButton.trigger('click')

    // Verify order changed
    const updatedItems = wrapper.findAll('[data-testid="todo-item"]')
    expect(updatedItems[0]!.text()).toContain('Second')
    expect(updatedItems[1]!.text()).toContain('First')
    expect(updatedItems[2]!.text()).toContain('Third')
  })

  it('should call store moveTodoDown when move-down emitted', async () => {
    const wrapper = mount(App)

    // Add three todos
    const input = wrapper.find('[data-testid="todo-input"]')
    await input.setValue('First')
    await input.trigger('keyup.enter')
    await input.setValue('Second')
    await input.trigger('keyup.enter')
    await input.setValue('Third')
    await input.trigger('keyup.enter')

    // Get second todo and click down button
    const todoItems = wrapper.findAll('[data-testid="todo-item"]')
    const secondTodo = todoItems[1]!
    const downButton = secondTodo.find('[data-testid="todo-move-down"]')
    await downButton.trigger('click')

    // Verify order changed
    const updatedItems = wrapper.findAll('[data-testid="todo-item"]')
    expect(updatedItems[0]!.text()).toContain('First')
    expect(updatedItems[1]!.text()).toContain('Third')
    expect(updatedItems[2]!.text()).toContain('Second')
  })

  it('should call store moveTodoToIndex on reorder event', async () => {
    const wrapper = mount(App)

    // Add three todos
    const input = wrapper.find('[data-testid="todo-input"]')
    await input.setValue('First')
    await input.trigger('keyup.enter')
    await input.setValue('Second')
    await input.trigger('keyup.enter')
    await input.setValue('Third')
    await input.trigger('keyup.enter')

    // Get first todo and trigger drag-drop to third position
    const todoItems = wrapper.findAll('[data-testid="todo-item"]')
    const firstTodoItem = todoItems[0]!

    // Simulate drag start on first item
    await firstTodoItem.trigger('dragstart', {
      dataTransfer: { setData: () => {}, getData: () => '0' }
    })

    // Simulate drop on third item
    const thirdTodoItem = todoItems[2]!
    await thirdTodoItem.trigger('drop', {
      dataTransfer: { getData: () => '0' },
      preventDefault: () => {}
    })

    // Verify order changed - First should now be at index 2
    const updatedItems = wrapper.findAll('[data-testid="todo-item"]')
    expect(updatedItems[0]!.text()).toContain('Second')
    expect(updatedItems[1]!.text()).toContain('Third')
    expect(updatedItems[2]!.text()).toContain('First')
  })
})
