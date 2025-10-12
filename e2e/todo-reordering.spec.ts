import { test, expect } from '@playwright/test';

test('should reorder todos using arrow buttons', async ({ page }) => {
  await page.goto('/');

  // Add three todos to have a reorderable list
  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('First todo');
  await input.press('Enter');
  await input.fill('Second todo');
  await input.press('Enter');
  await input.fill('Third todo');
  await input.press('Enter');

  // Verify initial order
  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems).toHaveCount(3);
  await expect(todoItems.nth(0)).toContainText('First todo');
  await expect(todoItems.nth(1)).toContainText('Second todo');
  await expect(todoItems.nth(2)).toContainText('Third todo');

  // Move second todo up using up arrow button
  const secondTodo = todoItems.nth(1);
  const upButton = secondTodo.locator('[data-testid="todo-move-up"]');
  await upButton.click();

  // Verify new order
  await expect(todoItems.nth(0)).toContainText('Second todo');
  await expect(todoItems.nth(1)).toContainText('First todo');
  await expect(todoItems.nth(2)).toContainText('Third todo');
})
