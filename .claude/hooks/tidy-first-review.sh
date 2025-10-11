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

# Create a temporary file for analysis
ANALYSIS_FILE=$(mktemp)

# Write context for Claude to analyze
cat > "$ANALYSIS_FILE" << 'PROMPT'
Analyze the following git diff and determine:

1. Are the changes STRUCTURAL (refactoring, renaming, reorganizing, documentation) or BEHAVIORAL (new features, bug fixes, logic changes)?
2. Are they PURE (all one type) or MIXED (both types)?

Rules:
- Adding/modifying tests = BEHAVIORAL
- Renaming variables/functions = STRUCTURAL
- New features/methods = BEHAVIORAL
- Extracting functions = STRUCTURAL
- Bug fixes = BEHAVIORAL
- Improving comments/docs = STRUCTURAL

Output ONLY one of:
- STRUCTURAL
- BEHAVIORAL
- MIXED

Here's the diff:

PROMPT

echo "$DIFF" >> "$ANALYSIS_FILE"

# Invoke Claude Code CLI for analysis and capture result in a variable
# E.g claude -p "explain this function"

RESPONSE=$(claude -p "$(cat $ANALYSIS_FILE)")

# Debug: print Claude's response
echo "Claude response: $RESPONSE"

# IF the response contains STRUCTURAL, BEHAVIORAL, or MIXED, use that
if echo "$RESPONSE" | grep -q "STRUCTURAL"; then
  CHANGE_TYPE="STRUCTURAL"
elif echo "$RESPONSE" | grep -q "BEHAVIORAL"; then
  CHANGE_TYPE="BEHAVIORAL"
elif echo "$RESPONSE" | grep -q "MIXED"; then
  CHANGE_TYPE="MIXED"
else # we use heuristic
  CHANGE_TYPE="UNKNOWN"
fi

# If Claude is unsure, fall back to heuristic
if [ "$CHANGE_TYPE" = "UNKNOWN" ]; then
# Check for test changes
  if echo "$DIFF" | grep -q "\.spec\.ts\|\.test\.ts"; then
    CHANGE_TYPE="BEHAVIORAL"
  else
    # Simple heuristic: if new functions/features, it's behavioral
    if echo "$DIFF" | grep -q "^+.*function\|^+.*const.*="; then
      CHANGE_TYPE="BEHAVIORAL"
    else
      CHANGE_TYPE="STRUCTURAL"
    fi
  fi
fi

# Extract commit message from command (handle escaped quotes)
COMMIT_MSG=$(echo "$COMMAND" | sed -n 's/.*-m[[:space:]]*["\x27]\([^"]*\)["\x27].*/\1/p' | sed 's/\\"/"/g')

# Check prefix
HAS_TIDY=$(echo "$COMMIT_MSG" | grep -c "^\[TIDY\]" || true)
HAS_BEHAVIOR=$(echo "$COMMIT_MSG" | grep -c "^\[BEHAVIOR\]" || true)

# Validate
if [ "$CHANGE_TYPE" = "STRUCTURAL" ] && [ "$HAS_TIDY" -eq 0 ]; then
  JSON_OUTPUT=$(cat <<EOF
{
  "continue": false,
  "stopReason": "Structural changes must use [TIDY] prefix",
  "suppressOutput": true,
  "systemMessage": "❌ Structural changes must use [TIDY] prefix. This commit contains structural changes (refactoring, renaming) but the commit message doesn't start with [TIDY]. Please update the commit message."
}
EOF
  )
  echo "$JSON_OUTPUT" >&2
  rm -f "$ANALYSIS_FILE"
  exit 2
fi

if [ "$CHANGE_TYPE" = "BEHAVIORAL" ] && [ "$HAS_BEHAVIOR" -eq 0 ]; then
  JSON_OUTPUT=$(cat <<EOF
{
  "continue": false,
  "stopReason": "Behavioral changes must use [BEHAVIOR] prefix",
  "suppressOutput": true,
  "systemMessage": "❌ Behavioral changes must use [BEHAVIOR] prefix. This commit contains behavioral changes (new features, tests, bug fixes) but the commit message doesn't start with [BEHAVIOR]. Please update the commit message."
}
EOF
  )
  echo "$JSON_OUTPUT" >&2
  rm -f "$ANALYSIS_FILE"
  exit 2
fi

# Allow commit
JSON_OUTPUT=$(cat <<EOF
{
  "continue": true,
  "suppressOutput": true,
  "systemMessage": "Commit allowed."
}
EOF
)
echo "$JSON_OUTPUT" >&2
rm -f "$ANALYSIS_FILE"
exit 0