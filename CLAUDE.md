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

**Commands:**
- `/tdd-plan <description>` - Create test plan (plan.md)
- `/go` - Execute one Red-Green-Refactor cycle

**Agents:**
- `tdd-driver` - Autonomously implement features with TDD
- `tidy-first-reviewer` - Enforce commit separation

**Commit Conventions:**
- `[BEHAVIOR]` - New features, bug fixes
- `[TIDY]` - Refactoring, renaming (no behavior change)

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