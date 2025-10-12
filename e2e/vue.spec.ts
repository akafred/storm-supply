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

test('should persist todos across page reload', async ({ page }) => {
  await page.goto('/');

  // Add a todo
  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('Persistent todo');
  await input.press('Enter');

  // Verify todo exists
  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(1);
  await expect(todoItems.first()).toContainText('Persistent todo');

  // Reload the page
  await page.reload();

  // Verify todo still exists after reload
  await expect(todoItems).toHaveCount(1);
  await expect(todoItems.first()).toContainText('Persistent todo');
})

test('should restore todo completion status after refresh', async ({ page }) => {
  await page.goto('/');

  // Add a todo
  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('Task to complete');
  await input.press('Enter');

  // Mark todo as completed
  const todoItems = page.locator('[data-testid="todo-item"]');
  const todoItem = todoItems.first();
  const checkbox = todoItem.locator('[data-testid="todo-checkbox"]');
  await checkbox.check();

  // Verify todo is completed
  await expect(todoItem).toHaveClass(/completed/);

  // Reload the page
  await page.reload();

  // Verify todo is still completed after reload
  const reloadedTodoItem = page.locator('[data-testid="todo-item"]').first();
  await expect(reloadedTodoItem).toHaveClass(/completed/);
  const reloadedCheckbox = reloadedTodoItem.locator('[data-testid="todo-checkbox"]');
  await expect(reloadedCheckbox).toBeChecked();
})

test('should handle empty storage on first load', async ({ page }) => {
  await page.goto('/');

  // Verify no todos are displayed on first load
  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(0);

  // Verify the app is functional (can add todos)
  const input = page.locator('[data-testid="todo-input"]');
  await expect(input).toBeVisible();
  await expect(input).toBeEnabled();
})

test('should handle corrupted storage data gracefully', async ({ page }) => {
  // Set corrupted data in localStorage before loading the app
  await page.addInitScript(() => {
    localStorage.setItem('storm-supply-todos', 'invalid json data');
  });

  await page.goto('/');

  // App should load without crashing
  const todoList = page.locator('[data-testid="todo-list"]');
  await expect(todoList).toBeVisible();

  // Should display empty list despite corrupted data
  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(0);

  // App should remain functional
  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('New todo after corruption');
  await input.press('Enter');

  // Should be able to add todos normally
  await expect(todoItems).toHaveCount(1);
  await expect(todoItems.first()).toContainText('New todo after corruption');
})