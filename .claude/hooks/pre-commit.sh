#!/bin/bash

# Master pre-commit hook that orchestrates all validation hooks in sequence
# This gives us control over execution order and what gets sent back to Claude Code

# Start timing
START_TIME=$(date +%s.%N)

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

# Hook 1: Coverage check (diff-based coverage validation) - FAST
HOOK_START=$(date +%s.%N)
echo "1️⃣ Checking test coverage on changed code..."
COVERAGE_STDERR=$(mktemp)
echo "$STDIN_INPUT" | .claude/hooks/coverage-check.sh 2>"$COVERAGE_STDERR"
COVERAGE_EXIT=$?
HOOK_END=$(date +%s.%N)
HOOK_DURATION=$(echo "$HOOK_END - $HOOK_START" | bc)
ELAPSED=$(echo "$HOOK_END - $START_TIME" | bc)

if [ $COVERAGE_EXIT -ne 0 ]; then
  printf "   ❌ Failed: Coverage validation (%.2fs, %.2fs elapsed)\n" "$HOOK_DURATION" "$ELAPSED"
  cat "$COVERAGE_STDERR" >&2
  rm "$COVERAGE_STDERR"
  exit $COVERAGE_EXIT
fi
printf "   ✅ Passed (%.2fs, %.2fs elapsed)\n" "$HOOK_DURATION" "$ELAPSED"
rm "$COVERAGE_STDERR"

# Hook 2: Test and lint check (run tests, linter, type checker)
HOOK_START=$(date +%s.%N)
echo "2️⃣ Running tests, linter, and type checker..."
TEST_STDERR=$(mktemp)
echo "$STDIN_INPUT" | .claude/hooks/test-and-lint-check.sh 2>"$TEST_STDERR"
TEST_EXIT=$?
HOOK_END=$(date +%s.%N)
HOOK_DURATION=$(echo "$HOOK_END - $HOOK_START" | bc)
ELAPSED=$(echo "$HOOK_END - $START_TIME" | bc)

if [ $TEST_EXIT -ne 0 ]; then
  printf "   ❌ Failed: Tests, linting, or type checking (%.2fs, %.2fs elapsed)\n" "$HOOK_DURATION" "$ELAPSED"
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
printf "   ✅ Passed (%.2fs, %.2fs elapsed)\n" "$HOOK_DURATION" "$ELAPSED"
rm "$TEST_STDERR"

# Hook 3: Tidy-First Review (prefix and change type validation) - SLOW (uses Claude AI)
HOOK_START=$(date +%s.%N)
echo "3️⃣ Checking commit message prefix and change type..."
TIDY_STDERR=$(mktemp)
echo "$STDIN_INPUT" | .claude/hooks/tidy-first-review.sh 2>"$TIDY_STDERR"
TIDY_EXIT=$?
HOOK_END=$(date +%s.%N)
HOOK_DURATION=$(echo "$HOOK_END - $HOOK_START" | bc)
ELAPSED=$(echo "$HOOK_END - $START_TIME" | bc)

if [ $TIDY_EXIT -ne 0 ]; then
  printf "   ❌ Failed: Commit message validation (%.2fs, %.2fs elapsed)\n" "$HOOK_DURATION" "$ELAPSED"
  cat "$TIDY_STDERR" >&2
  rm "$TIDY_STDERR"
  exit $TIDY_EXIT
fi
printf "   ✅ Passed (%.2fs, %.2fs elapsed)\n" "$HOOK_DURATION" "$ELAPSED"
rm "$TIDY_STDERR"

# Hook 4: Micro-commits check (single intent validation) - SLOW (uses Claude AI)
HOOK_START=$(date +%s.%N)
echo "4️⃣ Checking for single intent (micro-commit)..."
MICRO_STDERR=$(mktemp)
echo "$STDIN_INPUT" | .claude/hooks/micro-commits.sh 2>"$MICRO_STDERR"
MICRO_EXIT=$?
HOOK_END=$(date +%s.%N)
HOOK_DURATION=$(echo "$HOOK_END - $HOOK_START" | bc)
ELAPSED=$(echo "$HOOK_END - $START_TIME" | bc)

if [ $MICRO_EXIT -ne 0 ]; then
  printf "   ❌ Failed: Micro-commit validation (%.2fs, %.2fs elapsed)\n" "$HOOK_DURATION" "$ELAPSED"
  cat "$MICRO_STDERR" >&2
  rm "$MICRO_STDERR"
  exit $MICRO_EXIT
fi
printf "   ✅ Passed (%.2fs, %.2fs elapsed)\n" "$HOOK_DURATION" "$ELAPSED"
rm "$MICRO_STDERR"

# All hooks passed
TOTAL_ELAPSED=$(echo "$HOOK_END - $START_TIME" | bc)
printf "✅ All pre-commit validation hooks passed (%.2fs total)\n" "$TOTAL_ELAPSED"

cat >&2 <<EOF
{
  "continue": true,
  "systemMessage": "All pre-commit validation passed."
}
EOF

exit 0
