#!/bin/bash

# Capture stdin (JSON with tool info)
STDIN_INPUT=$(cat)

# Extract command from JSON using jq
COMMAND=$(echo "$STDIN_INPUT" | jq -r '.tool_input.command // empty')

# Only run on git commit commands
if [[ ! "$COMMAND" =~ git.*commit ]]; then
  exit 0
fi

echo "🔍 Checking coverage on changed code..." >&2

# Run coverage check on uncommitted changes (HEAD vs working directory)
# This checks only what's about to be committed, not the entire branch
COVERAGE_OUTPUT=$(node scripts/check-coverage-on-changes.js --threshold 80 2>&1)
EXIT_CODE=$?

# Extract coverage percentage from output
COVERAGE=$(echo "$COVERAGE_OUTPUT" | grep "Overall coverage:" | grep -oE '[0-9]+\.[0-9]+%' | sed 's/%//')

# If no coverage percentage found (e.g., no changes), allow commit
if [ -z "$COVERAGE" ]; then
  echo "✅ No source code changes detected" >&2
  JSON_OUTPUT=$(cat <<EOF
{
  "continue": true,
  "suppressOutput": true,
  "systemMessage": "Coverage check: no source code changes."
}
EOF
  )
  echo "$JSON_OUTPUT" >&2
  exit 0
fi

# Convert to integer for comparison (bash doesn't handle decimals well)
COVERAGE_INT=$(echo "$COVERAGE" | cut -d'.' -f1)

# If coverage < 80%, block the commit
if [ "$COVERAGE_INT" -lt 80 ]; then
  echo "❌ Coverage check FAILED: ${COVERAGE}% < 80%" >&2
  echo "$COVERAGE_OUTPUT" >&2
  JSON_OUTPUT=$(cat <<EOF
{
  "continue": false,
  "suppressOutput": false,
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "🚫 Coverage check BLOCKED. Changed code coverage is ${COVERAGE}% (minimum: 80%).

This commit is blocked because test coverage on changed code is below the required threshold.

Please add tests to cover the uncovered lines shown above, then try committing again.

Coverage requirement: At least 80% of changed lines must be covered by tests."
  }
}
EOF
  )
  echo "$JSON_OUTPUT" >&2
  exit 2
fi

# If coverage >= 80% but < 100%, ask for confirmation
if [ "$COVERAGE_INT" -lt 100 ]; then
  echo "⚠️  Coverage check: ${COVERAGE}% (>= 80% but not 100%)" >&2
  JSON_OUTPUT=$(cat <<EOF
{
  "continue": false,
  "suppressOutput": true,
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "ask",
    "permissionDecisionReason": "⚠️  Coverage is ${COVERAGE}% - acceptable but not complete.

Your changes meet the minimum 80% coverage threshold, but some lines remain untested.

${COVERAGE_OUTPUT}

Do you want to:
1. Add tests to reach 100% coverage (recommended)
2. Proceed with ${COVERAGE}% coverage (acceptable)

Proceed with this commit?"
  }
}
EOF
  )
  echo "$JSON_OUTPUT" >&2
  exit 2
fi

# Coverage is 100%, allow commit
echo "✅ Coverage check passed: 100% coverage on changed code" >&2

JSON_OUTPUT=$(cat <<EOF
{
  "continue": true,
  "suppressOutput": true,
  "systemMessage": "Coverage check passed: 100% coverage."
}
EOF
)
echo "$JSON_OUTPUT" >&2
exit 0
