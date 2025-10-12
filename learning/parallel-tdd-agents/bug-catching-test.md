# Test That Would Catch Agent 2's ID Collision Bug

**Bug**: Agent 2's `nextId` is always initialized to 1, even when loading existing todos from localStorage.

**Location**: `$PROJECT_ROOT/../storm-supply-wt2/src/stores/useTodoStore.ts:15`

```typescript
let nextId = 1  // BUG: Doesn't account for loaded todos
```

**Correct Implementation** (Agents 1 & 3):
```typescript
let nextId = initialTodos.length > 0
  ? Math.max(...initialTodos.map(t => t.id)) + 1
  : 1
```

---

## The Missing Test

This test should be added to `src/stores/__tests__/useTodoStore.spec.ts`:

```typescript
it('should assign unique IDs when adding todos after loading from storage', () => {
  // Arrange: Pre-populate localStorage with existing todos
  const existingTodos = [
    { id: 1, text: 'Existing todo 1', completed: false },
    { id: 2, text: 'Existing todo 2', completed: true },
  ]
  localStorage.setItem('todos', JSON.stringify(existingTodos))

  // Act: Initialize store (loads existing todos) and add new todo
  const store = useTodoStore()

  // Verify loaded todos
  expect(store.todos.value).toHaveLength(2)
  expect(store.todos.value[0]!.id).toBe(1)
  expect(store.todos.value[1]!.id).toBe(2)

  // Add new todo
  store.addTodo('New todo after load')

  // Assert: New todo should have ID 3, not 1 (collision)
  expect(store.todos.value).toHaveLength(3)
  const newTodo = store.todos.value[2]!

  // THIS ASSERTION WILL FAIL WITH AGENT 2'S CODE
  expect(newTodo.id).toBe(3) // Agent 2 gives it ID 1 (collision!)

  // Verify no duplicate IDs
  const ids = store.todos.value.map(t => t.id)
  const uniqueIds = new Set(ids)
  expect(uniqueIds.size).toBe(ids.length) // All IDs should be unique
})
```

---

## Why This Test Would Fail on Agent 2's Code

**Execution with Agent 2's bug**:

1. **Setup**: localStorage contains todos with IDs [1, 2]
2. **Store initialization**:
   ```typescript
   const initialTodos = loadPersistedTodos() // Loads [{ id: 1, ... }, { id: 2, ... }]
   const todos = ref<Todo[]>(initialTodos)   // todos now has 2 items
   let nextId = 1                            // BUG: Should be 3, not 1!
   ```
3. **Add new todo**:
   ```typescript
   store.addTodo('New todo after load')
   // Creates: { id: 1, text: 'New todo after load', completed: false }
   // nextId++ → nextId becomes 2
   ```
4. **Result**: todos array now has:
   ```typescript
   [
     { id: 1, text: 'Existing todo 1', completed: false },     // Original
     { id: 2, text: 'Existing todo 2', completed: true },      // Original
     { id: 1, text: 'New todo after load', completed: false }  // COLLISION!
   ]
   ```
5. **Test assertions fail**:
   - `expect(newTodo.id).toBe(3)` → FAILS (actual: 1)
   - `expect(uniqueIds.size).toBe(ids.length)` → FAILS (2 unique IDs, but 3 todos)

---

## Why Agent 2 Didn't Have This Test

From session log analysis (message #172), Agent 2 identified this bug:

> "There's a bug - nextId is always 1, even when loading persisted todos. If we load todos with ids [1, 2], then add a new todo, it will get id 1 (collision). However, my current test passes because the test doesn't check adding new todos after loading. Following strict TDD, I should only implement what the current test requires."

**Agent 2's decision**: Don't add the test, don't fix the bug (strict TDD interpretation).

---

## Test Coverage Gap

**Agent 2's test suite** covered:
- ✅ Loading todos from storage
- ✅ Adding todos (to empty store)
- ❌ **Adding todos AFTER loading** (missing!)

**Coverage metrics**:
- Agent 2: 96% line coverage, 84.61% branch coverage
- The ID initialization line WAS covered (executed), but the logic WAS wrong
- Coverage doesn't catch logic errors in covered code

**The missing integration test**: Add after load

---

## Additional Edge Cases

### Test 2: Non-sequential IDs
```typescript
it('should handle max ID calculation when todos are not sequential', () => {
  const existingTodos = [
    { id: 5, text: 'Todo with ID 5', completed: false },
    { id: 2, text: 'Todo with ID 2', completed: false },
    { id: 10, text: 'Todo with ID 10', completed: false },
  ]
  localStorage.setItem('todos', JSON.stringify(existingTodos))

  const store = useTodoStore()
  store.addTodo('New todo')

  const newTodo = store.todos.value[3]!
  expect(newTodo.id).toBe(11) // Max ID + 1
})
```

**Agent 2's behavior**: Would assign ID 1 (collision with nothing, but wrong sequence).

### Test 3: Multiple Additions After Load
```typescript
it('should maintain unique IDs when adding multiple todos after load', () => {
  const existingTodos = [
    { id: 1, text: 'First', completed: false },
  ]
  localStorage.setItem('todos', JSON.stringify(existingTodos))

  const store = useTodoStore()
  store.addTodo('Second')
  store.addTodo('Third')
  store.addTodo('Fourth')

  const ids = store.todos.value.map(t => t.id)
  expect(ids).toEqual([1, 2, 3, 4])

  const uniqueIds = new Set(ids)
  expect(uniqueIds.size).toBe(4) // All unique
})
```

**Agent 2's behavior**:
- After load: todos = [{ id: 1, ... }], nextId = 1
- Add 'Second': creates { id: 1, ... } (COLLISION)
- Add 'Third': creates { id: 2, ... } (ok)
- Add 'Fourth': creates { id: 3, ... } (ok)
- Result: IDs [1, 1, 2, 3] → Only 3 unique IDs for 4 todos

---

## How to Run This Test on Agent 2's Code

```bash
cd $PROJECT_ROOT/../storm-supply-wt2

# Add the test to src/stores/__tests__/useTodoStore.spec.ts

# Run tests
npm run test:unit

# Expected output:
# ❌ FAIL  src/stores/__tests__/useTodoStore.spec.ts
#   ● useTodoStore › should assign unique IDs when adding todos after loading from storage
#
#     expect(received).toBe(expected) // Object.is equality
#
#     Expected: 3
#     Received: 1
```

---

## Lessons

1. **TDD discipline doesn't guarantee test completeness** - Agent 2 followed strict TDD but had test gaps
2. **Self-identified bugs should trigger test writing** - Agent 2 knew about the bug but didn't write a test
3. **Integration tests are critical** - Testing "add after load" is an integration scenario
4. **Coverage metrics don't catch logic errors** - The buggy line was covered (96%), but wrong
5. **Test scenarios matter more than test count** - Agent 2 had 33 tests, Agents 1 & 3 had 35, but the extra 2 tests in Agents 1 & 3 likely included this scenario

---

## Recommended Test Plan Addition

For any persistence feature, the test plan should explicitly include:

```markdown
### Integration Tests (Persistence + State)
- [ ] Add todo after loading existing todos (verify ID uniqueness)
- [ ] Toggle todo after reload (verify persistence)
- [ ] Delete todo after reload (verify persistence)
- [ ] Add multiple todos after reload (verify ID sequence)
- [ ] Handle non-sequential IDs from storage (verify max ID calculation)
```

This would prevent the gap that allowed Agent 2's bug through.
