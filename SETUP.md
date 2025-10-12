# Custom Coverage Checker - Setup Guide

This guide explains how to set up and use the custom coverage checker script.

## Prerequisites

- Node.js (^20.19.0 || >=22.12.0)
- npm
- Git repository
- Vitest for running tests

## Installation

### 1. Install Dependencies

```bash
npm install parse-lcov parse-diff
```

These packages are required for parsing LCOV coverage reports and git diffs.

### 2. Configure Vitest for Coverage

Update your `vitest.config.ts` to generate LCOV coverage reports:

```typescript
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      // ... other test config
      coverage: {
        provider: 'v8',
        reporter: ['text', 'lcov'],
        reportsDirectory: './coverage',
      },
    },
  }),
)
```

### 3. Add the Script

Copy `scripts/check-coverage-on-changes.js` to your project's `scripts/` directory and make it executable:

```bash
chmod +x scripts/check-coverage-on-changes.js
```

### 4. Add npm Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "test:coverage": "vitest run --coverage",
    "check-coverage": "node scripts/check-coverage-on-changes.js",
    "check-coverage:verbose": "node scripts/check-coverage-on-changes.js --verbose",
    "check-coverage:strict": "node scripts/check-coverage-on-changes.js --threshold 100"
  }
}
```

## Usage

### Basic Workflow

1. Make code changes on your feature branch
2. Run tests with coverage:
   ```bash
   npm run test:coverage
   ```
3. Check coverage on changed code:
   ```bash
   npm run check-coverage
   ```

### Command Options

The script supports several command-line options:

- `--threshold <number>` - Minimum coverage percentage (default: 80)
- `--base <branch>` - Base branch for diff comparison (default: main)
- `--lcov <path>` - Path to lcov.info file (default: coverage/lcov.info)
- `--verbose` - Enable verbose output showing details for each file
- `--help` - Display help message

### Examples

Check with custom threshold:
```bash
node scripts/check-coverage-on-changes.js --threshold 90
```

Compare against a different base branch:
```bash
node scripts/check-coverage-on-changes.js --base develop
```

Verbose output for debugging:
```bash
npm run check-coverage:verbose
```

Require 100% coverage (strict mode):
```bash
npm run check-coverage:strict
```

## CI/CD Integration

### GitHub Actions

Add this to your workflow:

```yaml
name: Coverage Check
on: [pull_request]

jobs:
  coverage:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0  # Fetch all history for accurate diff
      
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - run: npm ci
      
      - name: Run tests with coverage
        run: npm run test:coverage
      
      - name: Check coverage on changes
        run: npm run check-coverage -- --base origin/${{ github.base_ref }}
```

### GitLab CI

```yaml
coverage-check:
  stage: test
  script:
    - npm ci
    - npm run test:coverage
    - npm run check-coverage -- --base origin/main
  only:
    - merge_requests
```

### Pre-commit Hook

For local enforcement, add to `.git/hooks/pre-commit`:

```bash
#!/bin/bash
npm run test:coverage && npm run check-coverage
```

## Troubleshooting

### Error: "LCOV file not found"

Make sure you run `npm run test:coverage` before checking coverage.

### Error: "No coverage data found for <file>"

The script couldn't match the changed file with coverage data. This can happen if:
- The file isn't included in coverage collection
- File paths don't match between git diff and lcov report
- The file is excluded from coverage (test files, etc.)

Run with `--verbose` to see which files are being processed.

### Script is checking its own coverage

The script automatically skips files in the `scripts/` directory. If it's still being checked, ensure the skip patterns in `shouldSkipFile()` function include your scripts location.

### Performance Issues

For large diffs, the script may take a few seconds. Consider:
- Running only on changed files
- Using a higher threshold to reduce output
- Checking specific directories only

## Customization

### Adjusting Skip Patterns

Edit the `shouldSkipFile()` function in the script to customize which files are excluded:

```javascript
function shouldSkipFile(filePath) {
  const skipPatterns = [
    /\.test\.[jt]sx?$/,    // Test files
    /\.spec\.[jt]sx?$/,    // Spec files
    /\.config\.[jt]s$/,    // Config files
    // Add your patterns here
  ];
  return skipPatterns.some(pattern => pattern.test(filePath));
}
```

### Changing Code Line Detection

The `isCodeLine()` function determines which lines are counted as code. Adjust this to change what's considered "code" vs "structural":

```javascript
function isCodeLine(content) {
  const trimmed = content.trim();
  // Customize line detection logic here
  return !trimmed.startsWith('//') && trimmed.length > 0;
}
```

## Maintenance

### Updating Dependencies

Keep `parse-lcov` and `parse-diff` up to date:

```bash
npm update parse-lcov parse-diff
```

### Script Modifications

When modifying the script:
1. Test with various scenarios (no changes, 100% coverage, 0% coverage)
2. Verify skip patterns work correctly
3. Check error handling for edge cases
4. Update documentation if behavior changes

## Support

For issues or questions:
1. Check the troubleshooting section
2. Run with `--verbose` for detailed output
3. Review the script source code for logic
4. Test with a simple change first
