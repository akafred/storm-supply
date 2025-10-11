#!/bin/bash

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

# Check if tests are passing before allowing commit
TEST_OUTPUT=$(npm run test:unit 2>&1)
TEST_EXIT_CODE=$?

if [ $TEST_EXIT_CODE -ne 0 ]; then
  JSON_OUTPUT=$(cat <<EOF
{
  "continue": false,
  "stopReason": "Tests must pass before committing",
  "suppressOutput": true,
  "systemMessage": "❌ Micro-commits require all tests to pass. Run 'npm run test:unit' to see failures."
}
EOF
  )
  echo "$JSON_OUTPUT" >&2
  exit 2
fi

# Create a temporary file for Claude analysis
ANALYSIS_FILE=$(mktemp)

# Write context for Claude to analyze
cat > "$ANALYSIS_FILE" << 'PROMPT'
Analyze the following git diff to evaluate if it represents ONE complete intent (micro-commit practice).

A micro-commit should represent exactly one intent that can be stated in a single sentence:
- "Rename getUserById to findUser"
- "Extract validateEmail function"
- "Add test for user login success"
- "Format UserService.ts"

Context matters:
- IDE refactorings (automated rename, extract method) touching many lines = ONE intent
- Hand-coded changes touching many lines = likely MULTIPLE intents

Evaluate:
1. Does this commit represent ONE complete intent?
2. If not, what multiple intents are present?

Output ONLY one of:
- ONE_INTENT
- MULTIPLE_INTENTS (and briefly list the intents you see)

Here's the diff:

PROMPT

echo "$DIFF" >> "$ANALYSIS_FILE"

# Invoke Claude Code CLI for analysis
RESPONSE=$(claude -p "$(cat $ANALYSIS_FILE)")

# Debug: print Claude's response
echo "Claude response: $RESPONSE" >&2

# Parse Claude's response
if echo "$RESPONSE" | grep -q "ONE_INTENT"; then
  INTENT_CHECK="ONE_INTENT"
elif echo "$RESPONSE" | grep -q "MULTIPLE_INTENTS"; then
  INTENT_CHECK="MULTIPLE_INTENTS"
  # Extract the explanation after MULTIPLE_INTENTS
  INTENT_EXPLANATION=$(echo "$RESPONSE" | sed -n 's/.*MULTIPLE_INTENTS[: ]*\(.*\)/\1/p')
else
  # Fallback: count lines as a heuristic
  LINES_ADDED=$(echo "$DIFF" | grep -c "^+" || true)
  LINES_REMOVED=$(echo "$DIFF" | grep -c "^-" || true)
  TOTAL_LINES=$((LINES_ADDED + LINES_REMOVED))

  if [ $TOTAL_LINES -gt 100 ]; then
    INTENT_CHECK="MULTIPLE_INTENTS"
    INTENT_EXPLANATION="Very large commit ($TOTAL_LINES lines) likely contains multiple intents"
  else
    INTENT_CHECK="ONE_INTENT"
  fi
fi

# If multiple intents detected, ask user
if [ "$INTENT_CHECK" = "MULTIPLE_INTENTS" ]; then
  JSON_OUTPUT=$(cat <<EOF
{
  "continue": false,
  "suppressOutput": true,
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "ask",
    "permissionDecisionReason": "⚠️  This commit appears to contain MULTIPLE intents.

Micro-commits practice: each commit should represent ONE complete intent.

Analysis: $INTENT_EXPLANATION

Do you want to proceed with this commit, or split it into separate commits for each intent?"
  }
}
EOF
  )
  echo "$JSON_OUTPUT" >&2
  rm -f "$ANALYSIS_FILE"
  exit 2
fi

# Allow commit - single intent
JSON_OUTPUT=$(cat <<EOF
{
  "continue": true,
  "suppressOutput": true,
  "systemMessage": "✅ Micro-commit: single intent detected. Tests passing."
}
EOF
)
echo "$JSON_OUTPUT" >&2
rm -f "$ANALYSIS_FILE"
exit 0