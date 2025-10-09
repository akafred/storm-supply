# 4. Manual E2E Orchestration with Unit TDD

**Status:** Accepted

## Context

We use both e2e tests (Playwright) and unit tests (Vitest) in this project. The ideal workflow is:
1. Start with a failing e2e test
2. Drive implementation through unit-level TDD
3. Verify e2e test passes

However, tdd-guard:
- Only supports one test framework at a time
- No Playwright reporter exists
- Cannot track both e2e and unit test state simultaneously

## Decision

We will use a "puppet master" approach for e2e-driven development:

1. **Human** writes and runs e2e tests manually (`npm run test:e2e`)
2. **Human** instructs Claude which e2e test is failing and what needs implementation
3. **Claude** works in unit-test TDD loop (enforced by tdd-guard)
4. **Human** periodically checks e2e test progress
5. Iterate until e2e passes

tdd-guard enforces TDD discipline at the unit test level only.

## Consequences

**Positive:**
- Works with existing tdd-guard setup
- Clear separation of concerns (human guides, AI implements)
- Maintains TDD enforcement where it matters most (unit tests)
- No custom tooling required
- Flexible approach for complex scenarios

**Negative:**
- Requires manual coordination
- Human must remember to check e2e tests
- No automated enforcement of e2e-first workflow
- More cognitive overhead for developers

**Future:**
- Could build `tdd-guard-playwright` reporter if workflow proves limiting
- Could explore modifying tdd-guard to support multiple test sources