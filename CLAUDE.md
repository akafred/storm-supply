# Claude Code Development Notes

**See [README.md](README.md) for project overview, tech stack, and Architecture Decision Records.**

This file contains AI-specific development constraints and workflows.

## Product Context

- **[Product Brief](docs/PRODUCT_BRIEF.md)** - What we're building and why
- **[Roadmap](docs/ROADMAP.md)** - Implementation priorities (Now/Next/Later)

## Kent Beck TDD Workflow

This project implements Kent Beck's TDD + Tidy First methodology via Claude Code extensions.

**Key Resources:**
- **[AGENTS.md](AGENTS.md)** - Complete workflow guide, commands, and agents
- **[ADR-0005](docs/adr/0005-operationalize-kent-beck-tdd-workflow.md)** - Implementation rationale
- **[ADR-0006](docs/adr/0006-adopt-micro-commits-practice.md)** - Micro-commits practice

**Commands:**
- `/tdd-plan <description>` - Create test plan (plan.md)
- `/go` - Execute one Red-Green-Refactor cycle

**Agents:**
- `tdd-driver` - Autonomously implement features with TDD
- `tidy-first-reviewer` - Enforce commit separation

## Micro-Commits Practice

This project uses **micro-commits** - commit for each complete intent. See **[CONTRIBUTING.md](CONTRIBUTING.md)** for complete guidelines.

**AI-Specific Notes:**
- Commit after writing each failing test (one intent)
- Commit after making each test pass (one intent)
- Commit after each refactoring step (one intent per refactoring)
- Use commit message to state the single intent
- 5-20 commits per hour typical

## TDD Guard Enforcement

This project uses **[tdd-guard](https://github.com/nizos/tdd-guard)** to enforce Test-Driven Development.

**What this means:**
- You must write a **failing test** before writing implementation code
- Implementation code writes will be **blocked** until there's a failing test
- This ensures test-first development practices

**Workflow:**
1. Write a test that fails
2. Run tests: `npm run test:unit`
3. Write minimal code to make the test pass
4. Tests will pass, allowing the implementation

See `.claude/TDD_GUARD.md` for details when needed.

## Test Commands for AI Agents

**Unit Tests:**
- `npm run test:unit` - Run unit tests (interactive watch mode)
- `npm run test:unit -- --run` - Run unit tests once and exit (for agents/CI)

**E2E Tests:**
- `npm run test:e2e` - Run e2e tests with browser UI (for interactive development)
- `npm run test:e2e:headless` - Run e2e tests headless with list reporter (for agents/CI)
- `npm run test:e2e:headless <file>` - Run specific e2e test file (e.g., `npm run test:e2e:headless todo-reordering.spec.ts`)

**Coverage:**
- `npm run test:coverage` - Generate coverage report
- `npm run check-coverage` - Check coverage on changed code only
- `npm run check-coverage:verbose` - Verbose coverage check with details

**Important for Agents:**
- Use `test:unit -- --run` instead of `test:unit` (watch mode never exits)
- Use `test:e2e:headless` instead of `test:e2e` (opens browser UI that never closes)
- The headless e2e command uses `--reporter=list` for clean text output