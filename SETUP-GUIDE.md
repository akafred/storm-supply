# Diff Coverage Setup Guide

This guide explains how to set up and use `@atakama/cover-diff` for checking test coverage on changed code only.

## Quick Start

### 1. Install (Already Done)
```bash
npm install --save-dev @atakama/cover-diff
```

### 2. Generate Coverage
```bash
npm run test:unit:coverage
```

### 3. Check Coverage on Changes
```bash
npm run coverage:diff:uncommitted
```

## Available Scripts

| Script | Description | Use Case |
|--------|-------------|----------|
| `npm run test:unit:coverage` | Run all tests and generate coverage | Before checking diff coverage |
| `npm run coverage:diff` | Check coverage vs `origin/main` | For PRs before pushing |
| `npm run coverage:diff:main` | Check coverage vs local `main` | For local branches |
| `npm run coverage:diff:uncommitted` | Check coverage on uncommitted changes | During development |

## Workflow Examples

### Pre-Commit Check
```bash
# 1. Run tests with coverage
npm run test:unit:coverage

# 2. Check your uncommitted changes
npm run coverage:diff:uncommitted
```

If exit code is 0, you're good to commit!

### Pre-Push Check
```bash
# 1. Make sure coverage is up to date
npm run test:unit:coverage

# 2. Check all changes vs main branch
npm run coverage:diff:main
```

### PR Review
```bash
# 1. Checkout the PR branch
git checkout feature-branch

# 2. Generate coverage
npm run test:unit:coverage

# 3. Check diff vs main
npm run coverage:diff:main
```

## Configuration

Coverage thresholds are in `package.json`:

```json
"@atakama/cover-diff": {
  "lines": 80,        // 80% of changed lines must be covered
  "branches": 70,     // 70% of changed branches must be covered
  "functions": 100,   // 100% of changed functions must be covered
  "lcovFile": "coverage/lcov.info"
}
```

### Adjusting Thresholds

To change thresholds, edit these values in `package.json`:

- **Stricter:** Increase percentages (e.g., lines: 90)
- **Looser:** Decrease percentages (e.g., lines: 70)

## Understanding Output

### Success Output
```bash
$ npm run coverage:diff:uncommitted

# cover-diff: {"stripRoot":"/path/to/project","lcovFile":"coverage/lcov.info",...}
```

If you see only the config line and exit code 0, coverage passed!

### Failure Output
```bash
$ npm run coverage:diff:uncommitted

# cover-diff: lines 66.67 < 80
# cover-diff: functions 0 < 100
```

This means:
- Only 66.67% of changed lines are covered (need 80%)
- 0% of changed functions are covered (need 100%)

**Action:** Write tests for the uncovered code.

### No Changes
```bash
# cover-diff: invalid/empty diff
```

This appears when:
- No uncommitted changes exist
- Comparing identical branches
- Git diff command failed

## Advanced Usage

### Generate HTML Report of Diff Coverage

```bash
# 1. Generate diff coverage lcov file
git diff main | npx cover-diff > diff-cover.lcov

# 2. Generate HTML report (requires lcov tools)
genhtml diff-cover.lcov -o diff-cover-html

# 3. Open in browser
open diff-cover-html/index.html
```

### Custom Diff Range

Check coverage for specific commit range:

```bash
# Compare against specific commit
git diff abc123..HEAD | npx cover-diff

# Compare last 3 commits
git diff HEAD~3..HEAD | npx cover-diff
```

### Pre-Commit Hook

Add to `.git/hooks/pre-commit`:

```bash
#!/bin/bash

echo "Checking test coverage on changed code..."

# Only check if there are staged changes
if git diff --cached --quiet; then
  echo "No staged changes"
  exit 0
fi

# Generate coverage
npm run test:unit:coverage > /dev/null 2>&1

# Check diff coverage on staged changes
git diff --cached | npx cover-diff

if [ $? -eq 0 ]; then
  echo "✓ Coverage check passed"
  exit 0
else
  echo "✗ Coverage check failed"
  echo "Add tests for your changes or use --no-verify to skip"
  exit 1
fi
```

## Troubleshooting

### Coverage is 0% but tests exist

**Cause:** Coverage report is outdated or missing

**Solution:**
```bash
npm run test:unit:coverage  # Regenerate coverage
npm run coverage:diff:uncommitted  # Try again
```

### "invalid/empty diff" error

**Cause:** No changes to check

**Solution:** Make some code changes first, or check if you're on the right branch.

### Wrong files being checked

**Cause:** Comparing against the wrong branch

**Solution:**
```bash
# Check what's being compared
git diff --name-only main

# Use the correct branch
git diff origin/main | npx cover-diff
```

### Exit code 1 with no error message

**Cause:** Empty diff (common when no changes exist)

**Solution:** This is expected behavior. Only run diff coverage when you have changes.

## Tips

1. **Always generate coverage first** - The diff coverage tool reads from `coverage/lcov.info`, so run tests with coverage before checking.

2. **Commit often** - Check coverage before each commit to catch issues early.

3. **Use in CI** - Add diff coverage check to your PR pipeline (see REPORT.md for CI example).

4. **Focus on changed code** - This tool only checks your changes, making it perfect for legacy codebases where full coverage isn't feasible.

5. **Incremental improvement** - Even if overall coverage is low, ensure all new code is tested.

## Further Reading

- [REPORT.md](./REPORT.md) - Full evaluation report and detailed findings
- [@atakama/cover-diff on npm](https://www.npmjs.com/package/@atakama/cover-diff)
- [@atakama/cover-diff on GitHub](https://github.com/AtakamaLLC/cover-diff)