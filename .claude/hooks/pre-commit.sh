#!/bin/bash
set -e

echo "🔍 Running pre-commit validation..."

# Run unit tests
echo "Running tests..."
npm run test:unit -- --run
if [ $? -ne 0 ]; then
  echo "❌ Tests must pass before commit"
  exit 1
fi
echo "✅ Tests passed"

# Check for linter warnings
echo "Running linter..."
npm run lint
if [ $? -ne 0 ]; then
  echo "❌ Fix linter warnings before commit"
  exit 1
fi
echo "✅ Linter passed"

# Type check
echo "Running type checker..."
npm run type-check
if [ $? -ne 0 ]; then
  echo "❌ Fix type errors before commit"
  exit 1
fi
echo "✅ Type check passed"

echo "✅ Pre-commit validation complete - ready to commit"