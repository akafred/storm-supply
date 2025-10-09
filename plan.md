Continue
# TDD Plan: Todo App

## Feature Description
Build a todo application with basic CRUD functionality. Users can add, view, complete, and delete todos. E2E test serves as acceptance criteria. Drive implementation with unit tests.

## Acceptance Tests (E2E)
- [x] Should display empty todo list on initial load
- [ ] Should add a new todo and display it in the list
- [ ] Should mark todo as completed
- [ ] Should delete a todo from the list

## Test Checklist (Unit tests drive implementation)

### Component/Integration Tests
- [x] TodoList component should render empty state
- [x] TodoList component should display visible empty state message
- [x] TodoList component should render list of todos
- [x] TodoItem component should display todo text
- [x] TodoItem component should show completed state
- [x] TodoInput component should accept text input
- [x] TodoInput component should emit add event on submit
- [x] TodoInput component should clear input after submit

### Unit Tests (Business Logic)
- [x] Todo store should initialize with empty list
- [x] Todo store should add new todo
- [x] Todo store should toggle todo completion status
- [x] Todo store should delete todo by id
- [x] Todo store should generate unique IDs for todos (implemented as part of delete)
- [x] Todo store should handle invalid todo operations

### Edge Cases
- [x] Should reject empty todo text
- [x] Should handle very long todo text
- [x] Should maintain todo order after operations
- [ ] Should handle rapid successive operations

## Notes
- Start with the first e2e test to establish the user-facing behavior
- Use Playwright/Cypress for e2e tests (check existing setup in project)
- Build from outside-in: e2e → components → store logic
- Keep each test cycle small and focused
- Consider using Pinia/Vuex for state management based on Vue setup