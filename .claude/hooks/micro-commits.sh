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

# Check if this affects implementation code (not just tests)
HAS_IMPL_CHANGES=$(echo "$DIFF" | grep -v "\.spec\.ts\|\.test\.ts" | grep -c "^+.*function\|^+.*const.*=\|^+.*export" || true)

# If implementation code changed, suggest running coverage
if [ "$HAS_IMPL_CHANGES" -gt 0 ]; then
  echo "💡 Tip: Implementation code changed. Consider running 'npm run test:unit -- --coverage' to check coverage." >&2
fi

# Extract commit message from command
# Handle heredoc format: git commit -m "$(cat <<'EOF' ... EOF)"
echo "DEBUG: COMMAND=$COMMAND" >&2
if [[ "$COMMAND" =~ \<\<\'EOF\' ]]; then
  echo "DEBUG: Detected heredoc format" >&2
  # Extract between <<'EOF' and EOF
  COMMIT_MSG=$(echo "$COMMAND" | sed -n "/<<'EOF'/,/^EOF/p" | sed "1d;\$d")
else
  echo "DEBUG: Detected simple format" >&2
  # Handle both single and double quotes
  COMMIT_MSG=$(echo "$COMMAND" | perl -ne '
    if (/git commit\s+-m\s*"((?:[^"\\]|\\.)*)"/) {
      my $msg = $1;
      $msg =~ s/\\"/"/g;
      print $msg;
    } elsif (/git commit\s+-m\s*'\''([^'\'']*)'\''/) {
      print $1;
    }
  ')
fi
echo "DEBUG: COMMIT_MSG=$COMMIT_MSG" >&2

# Build analysis prompt with commit message and diff
# Use heredoc to safely handle special characters, pipe to claude via stdin
RESPONSE=$(cat <<ANALYSIS_PROMPT | claude -p
Analyze the following git commit to evaluate if it represents ONE complete intent (micro-commit practice).

A micro-commit should represent exactly one intent that can be stated in a single sentence:
- "Rename getUserById to findUser"
- "Extract validateEmail function"
- "Add test for user login success"
- "Format UserService.ts"

Context matters:
- IDE refactorings (automated rename, extract method) touching many lines = ONE intent
- Hand-coded changes touching many lines = likely MULTIPLE intents

**Commit Message:**
$COMMIT_MSG

**Staged Changes:**
$DIFF

Evaluate:
1. Does this commit represent ONE complete intent?
2. If not, what multiple intents are present?

Output ONLY one of:
- ONE_INTENT
- MULTIPLE_INTENTS (and briefly list the intents you see)
ANALYSIS_PROMPT
)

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
  exit 2
fi

# Allow commit - single intent
JSON_OUTPUT=$(cat <<EOF
{
  "continue": true,
  "suppressOutput": true,
  "systemMessage": "✅ Micro-commit: single intent detected."
}
EOF
)
echo "$JSON_OUTPUT" >&2
exit 0