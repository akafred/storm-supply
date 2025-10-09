import { test, expect } from '@playwright/test';

test('should display empty todo list on initial load', async ({ page }) => {
  await page.goto('/');

  const todoList = page.locator('[data-testid="todo-list"]');
  await expect(todoList).toBeVisible();

  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(0);
})
