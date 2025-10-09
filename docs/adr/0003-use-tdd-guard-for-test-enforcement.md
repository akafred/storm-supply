# 3. Use TDD Guard for Test Enforcement

**Status:** Accepted

## Context

When working with AI assistants like Claude Code, maintaining test-driven development discipline can be challenging. AI may:
- Skip writing tests entirely
- Write implementation before tests
- Over-implement beyond test requirements
- Not follow the Red-Green-Refactor cycle

We need automated enforcement to ensure TDD practices are followed consistently.

## Decision

We will use [tdd-guard](https://github.com/nizos/tdd-guard) to enforce TDD practices via Claude Code hooks.

tdd-guard will:
- Block implementation code writes until failing tests exist
- Prevent over-implementation beyond test requirements
- Enforce the Red-Green-Refactor cycle
- Integrate with Vitest for unit test tracking

Configuration:
- Claude Code hooks in `.claude/settings.json`
- Vitest reporter in `vitest.config.ts`
- TDD rules in `.claude/tdd-guard/data/instructions.md`

## Consequences

**Positive:**
- Enforced test-first development
- Better test coverage from the start
- Prevents AI from over-implementing
- Clear feedback when TDD discipline is violated
- Customizable rules via `instructions.md`

**Negative:**
- Adds friction to development workflow
- Requires understanding of TDD principles
- May block legitimate operations if misconfigured
- Runtime state files need to be gitignored
