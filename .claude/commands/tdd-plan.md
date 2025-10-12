You will create a TDD plan file (plan.md) based on the provided feature description.

## Instructions

1. Read the feature description provided by the user
2. Break down the feature into small, testable increments following TDD principles
3. Create a `plan.md` file in the project root with a checklist of tests
4. Each test should be:
   - Small enough to implement in one Red-Green-Refactor cycle
   - Clearly named describing the behavior to test
   - Ordered from simplest to most complex
   - Written as unchecked markdown checkboxes `- [ ]`
5. Include integration scenarios that test cross-component interactions:
   - Consider workflows that span multiple operations (e.g., load existing state → modify → verify consistency)
   - Test data flow between components/layers
   - Verify state management across different operations
   - Include scenarios that use previously-created data

## plan.md Format

```markdown
# TDD Plan: [Feature Name]

## Feature Description
[Brief description of what we're building]

## Test Checklist

- [ ] [First simplest test - e.g., "Should create empty instance"]
- [ ] [Next test building on first - e.g., "Should accept single item"]
- [ ] [Continue with more complex cases]
- [ ] [Edge cases and error handling]

## Notes
[Any important considerations, dependencies, or constraints]
```

## Example

For a feature "Shopping cart functionality":

```markdown
# TDD Plan: Shopping Cart

## Feature Description
Implement a shopping cart that can hold items, calculate totals, and handle discounts.

## Test Checklist

- [ ] Should create empty cart
- [ ] Should add single item to cart
- [ ] Should calculate total for single item
- [ ] Should add multiple items
- [ ] Should calculate total for multiple items
- [ ] Should remove item from cart
- [ ] Should clear entire cart
- [ ] Should handle item quantity updates
- [ ] Should reject negative quantities
- [ ] Should apply percentage discount
- [ ] Should handle zero-value items

## Notes
- Focus on core cart operations first
- Discount logic can be extracted later if it grows complex
- Consider persistence in future iterations
```

## Your Task

1. Analyze the feature description
2. Generate an appropriate test plan
3. Create the plan.md file
4. Confirm creation and explain the test progression strategy