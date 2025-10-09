import { test, expect } from '@playwright/test';

test('todo app user journey', async ({ page }) => {
  await page.goto('/');

  // Should display empty todo list on initial load
  const todoList = page.locator('[data-testid="todo-list"]');
  await expect(todoList).toBeVisible();

  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(0);

  // Should add a new todo and display it in the list
  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('Buy groceries');
  await input.press('Enter');

  await expect(todoItems).toHaveCount(1);
  await expect(todoItems.first()).toContainText('Buy groceries');

  // Should mark todo as completed
  const todoItem = todoItems.first();
  const checkbox = todoItem.locator('[data-testid="todo-checkbox"]');
  await checkbox.check();

  await expect(todoItem).toHaveClass(/completed/);

  // Should delete a todo from the list
  const deleteButton = todoItem.locator('[data-testid="todo-delete"]');
  await deleteButton.click();

  await expect(todoItems).toHaveCount(0);
})