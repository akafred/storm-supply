#!/bin/bash

# Master pre-commit hook that orchestrates all validation hooks in sequence
# This gives us control over execution order and what gets sent back to Claude Code

# Capture stdin (JSON with tool info)
STDIN_INPUT=$(cat)

# Extract command from JSON using jq
COMMAND=$(echo "$STDIN_INPUT" | jq -r '.tool_input.command // empty')

# Only run on git commit commands
if [[ ! "$COMMAND" =~ git.*commit ]]; then
  exit 0
fi

# Get staged changes
DIFF=$(git diff --cached 2>/dev/null)

# If no staged changes, allow commit
if [ -z "$DIFF" ]; then
  exit 0
fi

echo "🔍 Running pre-commit validation hooks..." >&2

# Hook 1: Tidy-First Review (prefix and change type validation)
echo "1️⃣ Checking commit message prefix and change type..." >&2
TIDY_OUTPUT=$(echo "$STDIN_INPUT" | .claude/hooks/tidy-first-review.sh 2>&1)
TIDY_EXIT=$?

if [ $TIDY_EXIT -ne 0 ]; then
  echo "$TIDY_OUTPUT" >&2
  exit $TIDY_EXIT
fi

# Hook 2: Micro-commits check (single intent validation)
echo "2️⃣ Checking for single intent (micro-commit)..." >&2
MICRO_OUTPUT=$(echo "$STDIN_INPUT" | .claude/hooks/micro-commits.sh 2>&1)
MICRO_EXIT=$?

if [ $MICRO_EXIT -ne 0 ]; then
  echo "$MICRO_OUTPUT" >&2
  exit $MICRO_EXIT
fi

# Hook 3: Coverage check (diff-based coverage validation)
echo "3️⃣ Checking test coverage on changed code..." >&2
COVERAGE_OUTPUT=$(echo "$STDIN_INPUT" | .claude/hooks/coverage-check.sh 2>&1)
COVERAGE_EXIT=$?

if [ $COVERAGE_EXIT -ne 0 ]; then
  echo "$COVERAGE_OUTPUT" >&2
  exit $COVERAGE_EXIT
fi

# Hook 4: Test and lint check (run tests, linter, type checker)
echo "4️⃣ Running tests, linter, and type checker..." >&2
TEST_OUTPUT=$(echo "$STDIN_INPUT" | .claude/hooks/test-and-lint-check.sh 2>&1)
TEST_EXIT=$?

if [ $TEST_EXIT -ne 0 ]; then
  echo "❌ Tests, linting, or type checking failed" >&2
  echo "$TEST_OUTPUT" >&2
  # Return proper JSON response for blocking
  cat >&2 <<EOF
{
  "continue": false,
  "systemMessage": "Pre-commit validation failed. Tests, linting, or type checking did not pass."
}
EOF
  exit $TEST_EXIT
fi

# All hooks passed
echo "✅ All pre-commit validation hooks passed" >&2

cat >&2 <<EOF
{
  "continue": true,
  "systemMessage": "All pre-commit validation passed."
}
EOF

exit 0
