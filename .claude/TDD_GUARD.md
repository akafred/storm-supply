# TDD Guard Setup

This project uses [tdd-guard](https://github.com/nizos/tdd-guard) to enforce Test-Driven Development practices when working with Claude Code.

## What is TDD Guard?

TDD Guard is an automated TDD enforcement tool that:
- Blocks implementation code without failing tests first
- Prevents over-implementation beyond test requirements
- Provides real-time validation and feedback during development

## Installation Complete

✅ **tdd-guard** installed globally (v1.1.0)
✅ **tdd-guard-vitest** added as dev dependency
✅ **vitest.config.ts** configured with TDD Guard reporter
✅ **Claude Code hooks** configured in `.claude/settings.json`

## How It Works

TDD Guard uses three Claude Code hooks:

1. **PreToolUse** - Runs before Write/Edit/MultiEdit/TodoWrite operations
2. **UserPromptSubmit** - Runs when you submit a prompt
3. **SessionStart** - Runs at session startup/resume/clear

These hooks validate that:
- Tests exist and are failing before implementation
- Implementation matches test requirements
- Code follows TDD principles

## Usage

### Running Tests

```bash
npm run test:unit
```

### TDD Workflow

1. **Write a failing test** for the feature you want to implement
2. **Run the tests** to confirm they fail
3. **Write minimal code** to make the test pass
4. **Run tests again** to verify they pass
5. **Refactor** if needed while keeping tests green

### Toggle TDD Guard

TDD Guard can be temporarily disabled if needed:

```bash
# Check status
tdd-guard status

# Disable (not recommended during development)
tdd-guard disable

# Enable
tdd-guard enable
```

## Project Configuration

The TDD Guard reporter is configured in `vitest.config.ts` with the project root:

```typescript
reporters: [
  'default',
  new VitestReporter('/Users/kjetiljd/Projects/akafred/storm-supply'),
]
```

## Troubleshooting

If TDD Guard blocks an operation incorrectly:

1. Ensure tests are running: `npm run test:unit`
2. Check test output for failures
3. Verify `.claude/settings.json` hooks are configured correctly
4. Check tdd-guard status

## Documentation

- [tdd-guard GitHub](https://github.com/nizos/tdd-guard)
- [tdd-guard-vitest](https://www.npmjs.com/package/tdd-guard-vitest)