import { test, expect } from './fixtures';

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

  // Verify new order after moving up
  await expect(todoItems.nth(0)).toContainText('Second todo');
  await expect(todoItems.nth(1)).toContainText('First todo');
  await expect(todoItems.nth(2)).toContainText('Third todo');

  // Now move second todo (now at position 0) down using down arrow button
  const nowFirstTodo = todoItems.nth(0);
  const downButton = nowFirstTodo.locator('[data-testid="todo-move-down"]');
  await downButton.click();

  // Verify order after moving down - should be back to original
  await expect(todoItems.nth(0)).toContainText('First todo');
  await expect(todoItems.nth(1)).toContainText('Second todo');
  await expect(todoItems.nth(2)).toContainText('Third todo');
})

test('should add dragging visual state when dragging todo item', async ({ page }) => {
  await page.goto('/');

  // Add three todos
  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('First todo');
  await input.press('Enter');
  await input.fill('Second todo');
  await input.press('Enter');
  await input.fill('Third todo');
  await input.press('Enter');

  // Get the second todo item
  const todoItems = page.locator('[data-testid="todo-item"]');
  const secondTodo = todoItems.nth(1);

  // Start dragging the second todo
  // Use dragTo to initiate a drag operation which triggers dragstart event
  const thirdTodo = todoItems.nth(2);
  await secondTodo.dragTo(thirdTodo);

  // After drag completes, the dragging class should have been applied during the drag
  // We need to check during the drag, so let's use a different approach
  // Trigger dragstart event using evaluate to set dataTransfer properly
  await page.evaluate(() => {
    const element = document.querySelectorAll('[data-testid="todo-item"]')[1] as HTMLElement;
    const event = new DragEvent('dragstart', {
      bubbles: true,
      cancelable: true,
      dataTransfer: new DataTransfer()
    });
    element.dispatchEvent(event);
  });

  // Verify the dragging visual state is applied
  await expect(secondTodo).toHaveClass(/dragging/);
})

test('should reorder todos using drag and drop', async ({ page }) => {
  await page.goto('/');

  // Add three todos
  const input = page.locator('[data-testid="todo-input"]');
  await input.fill('First todo');
  await input.press('Enter');
  await input.fill('Second todo');
  await input.press('Enter');
  await input.fill('Third todo');
  await input.press('Enter');

  // Verify initial order
  const todoItems = page.locator('[data-testid="todo-item"]');
  await expect(todoItems.nth(0)).toContainText('First todo');
  await expect(todoItems.nth(1)).toContainText('Second todo');
  await expect(todoItems.nth(2)).toContainText('Third todo');

  // Drag first todo to third position
  const firstTodo = todoItems.nth(0);
  const thirdTodo = todoItems.nth(2);
  await firstTodo.dragTo(thirdTodo);

  // Verify new order - First should now be at the end
  await expect(todoItems.nth(0)).toContainText('Second todo');
  await expect(todoItems.nth(1)).toContainText('Third todo');
  await expect(todoItems.nth(2)).toContainText('First todo');

  // Verify persistence - reload page and check order is maintained
  await page.reload();
  const reloadedItems = page.locator('[data-testid="todo-item"]');
  await expect(reloadedItems.nth(0)).toContainText('Second todo');
  await expect(reloadedItems.nth(1)).toContainText('Third todo');
  await expect(reloadedItems.nth(2)).toContainText('First todo');
})
