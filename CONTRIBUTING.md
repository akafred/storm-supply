# Contributing to storm-supply

This document describes the development practices for this project.

## Development Philosophy

This project follows **Kent Beck's TDD + Tidy First** methodology with a strong emphasis on **micro-commits**.

## Micro-Commits Practice

This project uses **micro-commits** (Tim Ottinger) - extremely small, frequent commits that capture **one complete intent**.

### Core Principle: One Intent Per Commit

Each commit represents a single, atomic purpose stated in one sentence:
- "Format UserService.ts"
- "Rename getUserById to findUser" (may touch 80 lines via IDE refactoring - still one intent)
- "Extract validateEmail function"
- "Add test for user login success"
- "Implement calculateTotal function"

**Commit when that intent is complete and tests are green.**

### Key Rules

- **Always working**: All tests pass, no linter/type errors between commits
- **Graceful retreat**: Can safely `git reset --hard` to lose < 5 minutes of work
- **Size follows intent**: Most intents are 1-10 lines; IDE refactorings may be larger but still one intent
- **Hand-coded > 50 lines**: Likely contains multiple intents - split into separate commits

### Why Micro-Commits?

- **No fear of losing work**: Each commit is a "save point" - never lose more than a few minutes
- **Fast debugging**: Know exactly which change broke tests
- **Easy code review**: Reviewers understand each small step
- **Psychological safety**: Frequent saves reduce stress
- **Graceful retreat**: Can always roll back to last working state

### Workflow

1. Make a small change (one intent)
2. Ensure tests pass
3. Commit immediately
4. Repeat 5-20 times per hour

**Examples:**
- Write failing test → commit
- Make test pass → commit
- Extract function → commit
- Rename variable → commit

See [ADR-0006](docs/adr/0006-adopt-micro-commits-practice.md) for detailed rationale.

## TDD Workflow

This project enforces Test-Driven Development via **[TDD Guard](https://github.com/nizos/tdd-guard)**:

1. Write a test that fails
2. Run tests: `npm run test:unit`
3. Write minimal code to make the test pass
4. Run tests again to verify
5. Refactor if needed (with tests passing)

**Note:** Implementation code writes are blocked until there's a failing test.

For AI-assisted development, use:
- `/tdd-plan <description>` - Create test plan
- `/go` - Execute one Red-Green-Refactor cycle

See [AGENTS.md](AGENTS.md) for complete workflow guide.

## Commit Conventions

This project separates structural from behavioral changes in commits:

- **[TIDY]** - Structural changes (refactoring, renaming, documentation, formatting)
- **[BEHAVIOR]** - Behavioral changes (new features, bug fixes, tests)

**Never mix** structural and behavioral changes in the same commit.

**Examples:**
- `[TIDY] Rename getUserById to findUser`
- `[TIDY] Extract validateEmail function`
- `[BEHAVIOR] Add test for user login success`
- `[BEHAVIOR] Implement email validation`

See [ADR-0005](docs/adr/0005-operationalize-kent-beck-tdd-workflow.md) for rationale.

## Git Hooks

This project uses automated hooks to enforce development practices:

- **TDD Guard**: Blocks implementation code until tests are failing
- **Tidy First Review**: Validates [TIDY] vs [BEHAVIOR] prefixes
- **Micro-Commits Review**: Uses AI to check if commit represents one intent

Hooks run automatically before commits. To bypass (rare cases like initial files):
```bash
git commit --no-verify -m "Your message"
```

## Running Tests

```bash
# Unit tests (fast, run frequently)
npm run test:unit

# End-to-end tests (slower, run before pushing)
npm run test:e2e

# Type checking
npm run type-check

# Linting
npm run lint
```

## Code Quality

- All tests must pass before committing
- No linter errors allowed
- No type errors allowed
- Code should be self-documenting with clear names
- Keep functions small and focused

## Questions?

See the Architecture Decision Records in [docs/adr/](docs/adr/) for detailed rationale on all practices.