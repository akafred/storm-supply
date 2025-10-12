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
  await input.fill('Persistent task');
  await input.press('Enter');

  // Verify todo is added
  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(1);
  await expect(todoItems.first()).toContainText('Persistent task');

  // Reload the page
  await page.reload();

  // Verify todo persists after reload
  await expect(todoItems).toHaveCount(1);
  await expect(todoItems.first()).toContainText('Persistent task');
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

  // Verify todo is marked as completed
  await expect(todoItem).toHaveClass(/completed/);

  // Reload the page
  await page.reload();

  // Verify todo is still completed after reload
  const reloadedTodoItem = todoItems.first();
  await expect(reloadedTodoItem).toHaveClass(/completed/);
  const reloadedCheckbox = reloadedTodoItem.locator('[data-testid="todo-checkbox"]');
  await expect(reloadedCheckbox).toBeChecked();
})

test('should handle empty storage on first load', async ({ page, context }) => {
  // Clear localStorage before test
  await context.clearCookies();
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());

  // Reload to ensure clean slate
  await page.reload();

  // Verify app loads with empty todo list
  const todoList = page.locator('[data-testid="todo-list"]');
  await expect(todoList).toBeVisible();

  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(0);

  // Verify app is functional - can add todo after starting empty
  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('First todo');
  await input.press('Enter');

  await expect(todoItems).toHaveCount(1);
  await expect(todoItems.first()).toContainText('First todo');
})

test('should handle corrupted storage data gracefully', async ({ page }) => {
  await page.goto('/');

  // Inject corrupted data into localStorage
  await page.evaluate(() => {
    localStorage.setItem('todos', 'this is not valid JSON{[')
  });

  // Reload the page
  await page.reload();

  // Verify app loads with empty todo list (graceful fallback)
  const todoList = page.locator('[data-testid="todo-list"]');
  await expect(todoList).toBeVisible();

  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(0);

  // Verify app is still functional despite corrupted data
  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('Recovery todo');
  await input.press('Enter');

  await expect(todoItems).toHaveCount(1);
  await expect(todoItems.first()).toContainText('Recovery todo');
})