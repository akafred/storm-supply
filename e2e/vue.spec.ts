import { test, expect } from '@playwright/test';

test('should display empty todo list on initial load', async ({ page }) => {
  await page.goto('/');

  const todoList = page.locator('[data-testid="todo-list"]');
  await expect(todoList).toBeVisible();

  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(0);
})

test('should add a new todo and display it in the list', async ({ page }) => {
  await page.goto('/');

  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('Buy groceries');
  await input.press('Enter');

  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(1);
  await expect(todoItems.first()).toContainText('Buy groceries');
})

test('should mark todo as completed', async ({ page }) => {
  await page.goto('/');

  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('Buy groceries');
  await input.press('Enter');

  const todoItem = page.locator('[data-testid="todo-item"]').first();
  const checkbox = todoItem.locator('[data-testid="todo-checkbox"]');
  await checkbox.check();

  await expect(todoItem).toHaveClass(/completed/);
})
