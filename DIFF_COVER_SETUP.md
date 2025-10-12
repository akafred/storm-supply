# diff-cover Setup and Usage Guide

## Overview

This project uses **diff-cover**, a Python tool that reports test coverage only for code that has changed. This focuses code review efforts on ensuring new or modified lines are properly tested, rather than worrying about legacy code coverage.

## What is diff-cover?

diff-cover compares coverage reports against git diffs to show:
- Which changed lines are covered by tests
- Which changed lines are NOT covered by tests
- Overall coverage percentage for changed code only

This provides a clear, achievable standard for code review: **If you touch a line of code, that line should be covered by tests.**

## Prerequisites

### System Requirements
- **Node.js**: ^20.19.0 || >=22.12.0 (already required by project)
- **Python 3**: Version 3.9 or higher
- **pip3**: Python package manager
- **Git**: Version control (already required by project)

### Check Your System

```bash
# Check Python version (should be 3.9+)
python3 --version

# Check pip3 is available
pip3 --version

# Verify git is available
git --version
```

## Installation

### 1. Install diff-cover

Using pip3 (user installation):
```bash
pip3 install --user diff-cover
```

The tool will be installed to:
- **macOS/Linux**: `~/.local/bin/` or `~/Library/Python/X.X/bin/`
- **Windows**: `%APPDATA%\Python\PythonXX\Scripts\`

**Note**: You may see a warning that the installation directory is not on PATH. This is fine - our npm scripts use the full path.

### 2. Locate diff-cover

Find where diff-cover was installed:
```bash
# macOS/Linux
find ~ -name "diff-cover" -type f 2>/dev/null | grep -v node_modules

# Or check pip3 show output
pip3 show diff-cover
```

### 3. Update package.json Scripts (if needed)

If diff-cover was installed to a different location, update the paths in `package.json`:

```json
{
  "scripts": {
    "diff-cover": "/path/to/diff-cover coverage/lcov.info --compare-branch=main --fail-under=80",
    "diff-cover:report": "/path/to/diff-cover coverage/lcov.info --compare-branch=main --fail-under=80 --format html:diff-coverage.html"
  }
}
```

### 4. Verify Installation

```bash
# Test that npm scripts work
npm run test:unit:coverage
npm run diff-cover
```

You should see output like:
```
-------------
Diff Coverage
Diff: main...HEAD, staged and unstaged changes
-------------
src/services/todoStorage.ts (100%)
-------------
Total:   X lines
Missing: 0 lines
Coverage: 100%
-------------
```

## Usage

### Quick Start

The typical workflow:

```bash
# 1. Make code changes and write tests
# ... edit files ...

# 2. Run tests with coverage and check diff coverage
npm run check:coverage
```

This runs:
1. All tests with coverage collection
2. diff-cover check against changed code

### Individual Commands

**Run tests with coverage:**
```bash
npm run test:unit:coverage
```

**Check diff coverage:**
```bash
npm run diff-cover
```

**Generate HTML report:**
```bash
npm run diff-cover:report
# Open diff-coverage.html in a browser
```

**Run both in sequence:**
```bash
npm run check:coverage
```

### Reading the Output

Example output:
```
-------------
Diff Coverage
Diff: main...HEAD, staged and unstaged changes
-------------
src/services/todoStorage.ts (88.9%): Missing lines 31-33
src/stores/useTodoStore.ts (100%)
-------------
Total:   45 lines
Missing: 3 lines
Coverage: 93%
-------------
```

**What it means:**
- **Total**: Number of changed lines that can be covered
- **Missing**: Number of changed lines NOT covered by tests
- **Coverage %**: Percentage of changed lines that are covered
- **File details**: Shows which specific lines are missing coverage

### Understanding Exit Codes

- **Exit 0**: Coverage meets or exceeds the threshold (success)
- **Exit 1**: Coverage is below the threshold (failure)

This makes it perfect for CI/CD pipelines.

### Adjusting the Threshold

The `--fail-under` parameter sets the minimum acceptable coverage percentage. Default is 80%.

To change it, edit `package.json`:

```json
{
  "scripts": {
    "diff-cover": "... --fail-under=90",  // Require 90% coverage
  }
}
```

**Recommendations:**
- **80%**: Good balance for most projects
- **90%**: Strict coverage requirement
- **100%**: All changes must be tested (may be too strict)

### Comparing Against Different Branches

By default, diff-cover compares against `main`. To compare against a different branch:

```bash
/Users/kjetiljd/Library/Python/3.9/bin/diff-cover coverage/lcov.info --compare-branch=develop
```

Or update the npm script in `package.json`.

## Integration with Development Workflow

### Pre-commit Hook

Consider adding to `.git/hooks/pre-commit`:

```bash
#!/bin/bash
npm run check:coverage
if [ $? -ne 0 ]; then
  echo "❌ Coverage check failed. Changed code must be tested!"
  exit 1
fi
```

### Pull Request Workflow

1. Developer creates feature branch
2. Makes changes and writes tests
3. Runs `npm run check:coverage` locally
4. Creates pull request
5. CI runs `npm run check:coverage`
6. PR blocked if coverage below threshold

### CI/CD Integration

Example GitHub Actions workflow:

```yaml
- name: Run tests with coverage
  run: npm run test:unit:coverage

- name: Check diff coverage
  run: npm run diff-cover
```

Example GitLab CI:

```yaml
coverage-check:
  script:
    - npm run test:unit:coverage
    - npm run diff-cover
  coverage: '/Coverage: \d+%/'
```

## Troubleshooting

### "Cannot find diff-cover"

**Problem**: npm script can't find the diff-cover executable.

**Solution**:
1. Find where diff-cover was installed: `pip3 show diff-cover`
2. Update the path in `package.json` scripts
3. Or add the Python bin directory to your PATH

### "No coverage report found"

**Problem**: diff-cover can't find `coverage/lcov.info`.

**Solution**:
1. Run `npm run test:unit:coverage` first
2. Verify `coverage/lcov.info` exists
3. Check `vitest.config.ts` has correct coverage configuration

### "No lines to check"

**Problem**: diff-cover shows "No lines to check" or 0 lines.

**Possible causes:**
- No changes since the compare branch
- All changes are in excluded files (tests, config files)
- Changes are not committed or staged

**Solution**: Commit or stage your changes, or make some changes to source files.

### Coverage seems wrong

**Problem**: diff-cover shows different coverage than expected.

**Solution**:
1. Ensure tests are actually running: `npm run test:unit:coverage`
2. Check that lcov.info is being generated
3. Verify the compare branch is correct
4. Make sure you ran coverage AFTER making changes

### Python version issues

**Problem**: diff-cover fails to install or run.

**Solution**:
- Ensure Python 3.9+ is installed: `python3 --version`
- Update pip: `pip3 install --upgrade pip`
- Reinstall diff-cover: `pip3 install --user --force-reinstall diff-cover`

## Advanced Features

### Multiple Coverage Files

diff-cover can combine multiple coverage reports:

```bash
diff-cover coverage1.xml coverage2.xml coverage3.xml --compare-branch=main
```

A line is considered covered if it appears in ANY of the reports.

### JSON Output

For programmatic use:

```bash
diff-cover coverage/lcov.info --compare-branch=main --json-report coverage-report.json
```

### Markdown Reports

Generate a markdown report for PR comments:

```bash
diff-cover coverage/lcov.info --compare-branch=main --format markdown:report.md
```

### Quality Checks

diff-cover also has a companion tool `diff-quality` for checking linting/style issues on changed code:

```bash
pip3 install --user diff-cover
diff-quality --violations=eslint --compare-branch=main
```

## Project Configuration

### vitest.config.ts

The project is configured to generate lcov coverage reports:

```typescript
coverage: {
  provider: 'v8',
  reporter: ['text', 'lcov', 'html'],
  reportsDirectory: './coverage',
  exclude: [
    ...configDefaults.exclude,
    'e2e/**',
    '**/*.config.{js,ts}',
    '**/dist/**',
  ],
}
```

**Key settings:**
- **provider: 'v8'**: Uses V8's built-in coverage (fast, accurate)
- **reporter: ['text', 'lcov', 'html']**: Generates multiple report formats
- **reportsDirectory**: Where reports are saved
- **exclude**: Files not included in coverage

### package.json Scripts

Available scripts:

- `npm run test:unit:coverage` - Run tests with coverage
- `npm run diff-cover` - Check diff coverage (terminal output)
- `npm run diff-cover:report` - Generate HTML report
- `npm run check:coverage` - Run both in sequence

## Performance

**Timing (on this project):**
- Test + coverage: ~2.2 seconds
- diff-cover alone: ~0.36 seconds
- **Total workflow: ~2.5 seconds**

diff-cover is extremely fast because it only analyzes changed lines, not the entire codebase.

## References

- **diff-cover GitHub**: https://github.com/Bachmann1234/diff_cover
- **diff-cover PyPI**: https://pypi.org/project/diff-cover/
- **Vitest Coverage**: https://vitest.dev/guide/coverage.html
