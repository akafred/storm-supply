# Claude Code Development Notes

## Architecture Decision Records

This project uses **Architecture Decision Records (ADRs)** in Michael Nygard's brief format.

**IMPORTANT:** ADRs are immutable. Once written, the content should not be changed (except for typos and status changes).

At the start of a session check [docs/adr/README.md](docs/adr/README.md) for the index of existing ADRs and their statuses.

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