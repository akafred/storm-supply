#!/bin/bash
set -e

# Debug: capture stdin to a variable first
STDIN_INPUT=$(cat)

# Extract command from JSON using jq
COMMAND=$(echo "$STDIN_INPUT" | jq -r '.tool_input.command // empty')

# Only run on git commit commands - check stdin
if [[ ! "$STDIN_INPUT" =~ git.*commit ]]; then
  exit 0
fi

echo "🔍 Running pre-commit validation..."

# Run unit tests
echo "Running tests..."

if ! npm run test:unit -- --run
then
  echo "❌ Tests must pass before commit" >&2
  exit 2
fi
echo "✅ Tests passed"

# Check for linter warnings
echo "Running linter..."

if ! npm run lint
then
  echo "❌ Fix linter warnings before commit" >&2
  exit 2
fi
echo "✅ Linter passed"

# Type check
echo "Running type checker..."

if ! npm run type-check
then
  echo "❌ Fix type errors before commit" >&2
  exit 2
fi
echo "✅ Type check passed"

echo "✅ Pre-commit validation complete - ready to commit"