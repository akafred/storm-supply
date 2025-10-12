# 8. Enforce Test Coverage on Changed Code

**Status:** Accepted

## Context

Our project uses TDD (ADR-0003, ADR-0005) and micro-commits (ADR-0006) to ensure high code quality. While TDD-guard enforces test-first development, we lack visibility into whether our tests actually cover the code we write.

### The Problem

Traditional coverage tools measure **total codebase coverage**, which has limitations:

- **Legacy code drag**: Untested old code lowers overall percentage, obscuring new code quality
- **False confidence**: 80% total coverage may hide 0% coverage on recent changes
- **Poor feedback loop**: Developers don't know if their specific changes are tested
- **Irrelevant metrics**: Coverage on unchanged code doesn't matter for current work

### What We Need

**Diff-based coverage** answers the right question: "Are the lines I just changed/added covered by tests?"

This aligns with our workflow:
- **Micro-commits**: Each commit changes a small number of lines
- **TDD cycles**: We write tests for new functionality
- **Refactoring safety**: We need to verify that refactored code remains tested

### Solution Space

We evaluated three approaches:

**1. Custom scripting** (Parse coverage JSON + git diff)
- **Pros**: Full control, no external dependencies
- **Cons**: 30-50 lines of parsing logic, maintenance burden, error-prone

**2. Node.js packages** (@connectis/diff-test-coverage, @atakama/cover-diff)
- **Pros**: Simple npm install, JavaScript ecosystem
- **Cons**: All packages unmaintained (2-6 years since last update), potential security/compatibility issues

**3. Python diff-cover tool**
- **Pros**: Actively maintained, production-grade, feature-complete, well-documented
- **Cons**: Python dependency (acceptable for dev tooling)

### Technical Requirements

- Parse Vitest coverage output (lcov format)
- Compare against git diff
- Calculate coverage percentage on changed lines only
- Enforce configurable threshold
- Fast execution (< 2 seconds)
- Clear reporting of uncovered lines

## Decision

We will use **diff-cover** (Python tool) to enforce test coverage on changed code.

### Installation

```bash
# One-time setup (Python 3 required)
pip install diff-cover
# or
pipx install diff-cover
```

### Vitest Configuration

Configure Vitest to generate lcov coverage reports:

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['lcov', 'text'],
      reportsDirectory: './coverage',
      include: ['src/**/*.ts', 'src/**/*.vue'],
    }
  }
})
```

### Package.json Scripts

```json
{
  "scripts": {
    "test:coverage": "vitest run --coverage",
    "test:diff-coverage": "vitest run --coverage && diff-cover coverage/lcov.info --compare-branch=origin/main --fail-under=80",
    "test:diff-report": "vitest run --coverage && diff-cover coverage/lcov.info --compare-branch=origin/main --html-report=diff-coverage.html"
  }
}
```

### Workflow Integration

**During development:**
```bash
npm run test:diff-coverage
```

This will:
1. Run all tests with coverage enabled
2. Generate `coverage/lcov.info`
3. Compare coverage against `origin/main`
4. Report coverage % on changed lines
5. Exit with error if below 80% threshold

**For detailed analysis:**
```bash
npm run test:diff-report
open diff-coverage.html
```

### Coverage Thresholds

- **Changed-line coverage**: 80% minimum (enforced by diff-cover)
- **Total coverage**: Not enforced (legacy code may be untested)

Rationale: We care about the quality of new code, not the sins of the past.

### When to Check Diff Coverage

**Required:**
- Before creating a pull request
- After completing a feature (all tests in plan.md checked)
- After refactoring sessions

**Optional:**
- After each micro-commit (fast feedback, but may be noisy)
- During TDD cycles (though TDD-guard already ensures tests exist)

### CI Integration

```yaml
# .github/workflows/test.yml
- name: Generate coverage
  run: npm run test:coverage

- name: Check diff coverage
  run: diff-cover coverage/lcov.info --compare-branch=origin/${{ github.base_ref }} --fail-under=80
```

This fails the PR build if changed lines are under 80% covered.

## Consequences

### Positive

- **Focused feedback**: Know immediately if your changes are tested
- **Higher quality**: Can't merge untested code
- **Refactoring confidence**: Verify that refactored code remains covered
- **No legacy drag**: Old untested code doesn't affect metrics
- **Fast feedback**: Only analyzes changed lines, not entire codebase
- **Complements TDD-guard**: TDD-guard enforces test-first, diff-cover verifies coverage
- **Works with micro-commits**: Small diffs = quick coverage checks

### Negative

- **Python dependency**: Adds Python to dev environment requirements
- **Execution overhead**: Coverage generation adds 2-5 seconds to test runs
- **Branch comparison complexity**: Must have origin/main fetched locally
- **False negatives possible**: Coverage on deleted lines doesn't matter, but tool may report it

### Mitigations

- **Python ubiquity**: Python 3 widely available on dev machines, CI environments
- **Selective usage**: Only run diff-coverage before PRs, not on every commit
- **Documentation**: Provide clear instructions for setup and usage
- **Branch fetching**: Document need to fetch origin/main before running

### Trade-offs Considered

**Why not Node.js packages?**
- All available packages are unmaintained (2-6 years stale)
- Security and compatibility risks outweigh avoiding Python dependency
- diff-cover is actively maintained, production-grade

**Why not custom scripting?**
- 30-50 lines of parsing logic
- Error-prone (parsing lcov format, handling edge cases)
- Maintenance burden
- diff-cover is battle-tested

**Why 80% threshold?**
- Balances quality with pragmatism
- Some utility functions may not need tests (type guards, simple getters)
- Refactorings may move code without adding tests
- Can be adjusted per-project if too strict/lenient

### Open Questions

- Should we run diff-coverage as a pre-commit hook? (Might be slow)
- Should we generate HTML reports in CI? (Better PR feedback)
- Should we check coverage on each micro-commit or only before PR?

## References

- [diff-cover documentation](https://github.com/Bachmann1234/diff_cover)
- [Vitest coverage documentation](https://vitest.dev/guide/coverage.html)
- [LCOV format specification](http://ltp.sourceforge.net/coverage/lcov/geninfo.1.php)
- ADR-0003: Use TDD Guard for Test Enforcement
- ADR-0005: Operationalize Kent Beck's TDD + Tidy First Workflow
- ADR-0006: Adopt Micro-Commits Practice

---

**Related ADRs:**
- [ADR-0003: Use TDD Guard for Test Enforcement](0003-use-tdd-guard-for-test-enforcement.md)
- [ADR-0005: Operationalize Kent Beck's TDD + Tidy First Workflow](0005-operationalize-kent-beck-tdd-workflow.md)
- [ADR-0006: Adopt Micro-Commits Practice](0006-adopt-micro-commits-practice.md)
