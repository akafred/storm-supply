# Claude Code Development Notes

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

See `.claude/TDD_GUARD.md` for detailed setup and usage.