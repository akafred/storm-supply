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

echo "🔍 Running pre-commit validation hooks..."

# Hook 1: Tidy-First Review (prefix and change type validation)
echo "1️⃣ Checking commit message prefix and change type..."
# Capture stderr separately from stdout
TIDY_STDERR=$(mktemp)
echo "$STDIN_INPUT" | .claude/hooks/tidy-first-review.sh 2>"$TIDY_STDERR"
TIDY_EXIT=$?

if [ $TIDY_EXIT -ne 0 ]; then
  echo "   ❌ Failed: Commit message validation"
  cat "$TIDY_STDERR" >&2
  rm "$TIDY_STDERR"
  exit $TIDY_EXIT
fi
echo "   ✅ Passed"
rm "$TIDY_STDERR"

# Hook 2: Micro-commits check (single intent validation)
echo "2️⃣ Checking for single intent (micro-commit)..."
MICRO_STDERR=$(mktemp)
echo "$STDIN_INPUT" | .claude/hooks/micro-commits.sh 2>"$MICRO_STDERR"
MICRO_EXIT=$?

if [ $MICRO_EXIT -ne 0 ]; then
  echo "   ❌ Failed: Micro-commit validation"
  cat "$MICRO_STDERR" >&2
  rm "$MICRO_STDERR"
  exit $MICRO_EXIT
fi
echo "   ✅ Passed"
rm "$MICRO_STDERR"

# Hook 3: Coverage check (diff-based coverage validation)
echo "3️⃣ Checking test coverage on changed code..."
COVERAGE_STDERR=$(mktemp)
echo "$STDIN_INPUT" | .claude/hooks/coverage-check.sh 2>"$COVERAGE_STDERR"
COVERAGE_EXIT=$?

if [ $COVERAGE_EXIT -ne 0 ]; then
  echo "   ❌ Failed: Coverage validation"
  cat "$COVERAGE_STDERR" >&2
  rm "$COVERAGE_STDERR"
  exit $COVERAGE_EXIT
fi
echo "   ✅ Passed"
rm "$COVERAGE_STDERR"

# Hook 4: Test and lint check (run tests, linter, type checker)
echo "4️⃣ Running tests, linter, and type checker..."
TEST_STDERR=$(mktemp)
echo "$STDIN_INPUT" | .claude/hooks/test-and-lint-check.sh 2>"$TEST_STDERR"
TEST_EXIT=$?

if [ $TEST_EXIT -ne 0 ]; then
  echo "   ❌ Failed: Tests, linting, or type checking"
  cat "$TEST_STDERR" >&2
  rm "$TEST_STDERR"
  # Return proper JSON response for blocking
  cat >&2 <<EOF
{
  "continue": false,
  "systemMessage": "Pre-commit validation failed. Tests, linting, or type checking did not pass."
}
EOF
  exit $TEST_EXIT
fi
echo "   ✅ Passed"
rm "$TEST_STDERR"

# All hooks passed
echo "✅ All pre-commit validation hooks passed"

cat >&2 <<EOF
{
  "continue": true,
  "systemMessage": "All pre-commit validation passed."
}
EOF

exit 0
