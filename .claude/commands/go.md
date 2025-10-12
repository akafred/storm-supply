You are in TDD "go" mode. Follow Kent Beck's Red-Green-Refactor cycle for the next test in plan.md.

## Workflow

Execute these steps in order:

### 1. Read plan.md
- Find the first unchecked test `- [ ]`
- If no unchecked tests remain, inform user that plan is complete
- If plan.md doesn't exist, prompt user to run `/tdd-plan` first

### 2. RED Phase - Write Failing Test
- Write ONE failing test for the identified behavior
- Use clear, descriptive test name matching the plan item
- Run tests to verify failure: `npm run test:unit`
- **Verify test fails for the RIGHT reason** (not import/syntax errors)
- TDD Guard will validate this step

### 3. GREEN Phase - Implement Minimal Code
- Write the **minimum code** needed to make the test pass
- No extra features, no anticipation of future needs
- Address only the current failing test
- Run tests to verify they pass: `npm run test:unit`
- TDD Guard will validate this step

### 4. Mark Test Complete
- Update plan.md to mark the test complete: `- [x]`
- Show the updated plan.md status

### 5. COMMIT Behavioral Change
- Stage changes: tests + implementation
- Run pre-commit validation (tests, linter, type-check)
- Commit with `[BEHAVIOR]` prefix describing what was added
- Example: `[BEHAVIOR] Add ability to create empty cart`

### 6. REFACTOR Phase - Ask About Structural Improvements
- Ask user: "Do you want to refactor now?"
- If yes:
  - Check test coverage if implementation code changed: `npm run test:unit -- --coverage`
  - Look for refactoring opportunities:
    * Extract helper functions for DRY code
    * Improve naming clarity
    * Reduce duplication
    * Simplify complex logic
  - Make ONE structural change at a time
  - Run tests after each change to ensure behavior unchanged
  - Commit with `[TIDY]` prefix
  - Example: `[TIDY] Extract cart item validation to helper function`
- If no: skip to next step

### 7. STOP and Wait
- Summarize what was accomplished
- Show next unchecked test in plan.md
- Wait for user to say "go" again
- **DO NOT proceed to next test automatically**

## Important Rules

- **ONE test at a time** - Never implement multiple tests in a single "go"
- **Minimal code** - Resist the urge to add "obvious" future features
- **Green before refactor** - Never refactor with failing tests
- **Separate commits** - [BEHAVIOR] for features/fixes, [TIDY] for structure
- **Stop after each cycle** - User controls pace with "go"

## Example Output

```
Reading plan.md...
Next test: "Should add single item to cart"

RED Phase: Writing failing test...
[writes test]
Running tests... ❌ Test fails as expected

GREEN Phase: Implementing minimal code...
[writes minimal implementation]
Running tests... ✅ All tests pass

Marking test complete in plan.md... ✅

Committing behavioral change...
[BEHAVIOR] Add ability to add single item to cart

Do you want to refactor now? (yes/no)
```

## If Things Go Wrong

- **Test fails for wrong reason** (import/syntax): Create stub/minimal structure first
- **Can't make test pass with minimal code**: Re-examine test - is it too big?
- **Tests break during refactor**: Revert structural change, ensure green first
- **Unsure about minimal code**: Prefer simple/naive solution over clever optimization