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

# Extract commit message from command (handle both simple and heredoc formats)
echo "DEBUG: COMMAND=$COMMAND" >&2
if [[ "$COMMAND" =~ \<\<\'EOF\' ]]; then
  echo "DEBUG: Detected heredoc format" >&2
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

# Invoke Claude Code CLI for analysis using heredoc piped to stdin
RESPONSE=$(cat <<ANALYSIS_PROMPT | claude -p
Analyze the following git commit and determine:

1. Are the changes STRUCTURAL (refactoring, renaming, reorganizing, documentation) or BEHAVIORAL (new features, bug fixes, logic changes)?
2. Are they PURE (all one type) or MIXED (both types)?

Rules:
- Adding/modifying tests = BEHAVIORAL
- Renaming variables/functions = STRUCTURAL
- New features/methods = BEHAVIORAL
- Extracting functions = STRUCTURAL
- Bug fixes = BEHAVIORAL
- Improving comments/docs = STRUCTURAL
- Adding/modifying tooling/hooks/ai dev infrastructure = STRUCTURAL
- Helper functions/abstractions = STRUCTURAL (unless they add new behavior)

**Commit Message:**
$COMMIT_MSG

**Staged Changes:**
$DIFF

Output ONLY one of:
- STRUCTURAL
- BEHAVIORAL
- MIXED
ANALYSIS_PROMPT
)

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

# Check prefix
HAS_TIDY=$(echo "$COMMIT_MSG" | grep -c "^\[TIDY\]" || true)
HAS_BEHAVIOR=$(echo "$COMMIT_MSG" | grep -c "^\[BEHAVIOR\]" || true)

# Enforce that all commits use either [TIDY] or [BEHAVIOR]
if [ "$HAS_TIDY" -eq 0 ] && [ "$HAS_BEHAVIOR" -eq 0 ]; then
  JSON_OUTPUT=$(cat <<EOF
{
  "continue": false,
  "suppressOutput": true,
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "ask",
    "permissionDecisionReason": "⚠️  Commit message must start with either [TIDY] or [BEHAVIOR].

- Use [TIDY] for structural changes (refactoring, renaming, documentation, tooling)
- Use [BEHAVIOR] for behavioral changes (new features, bug fixes, tests)

Current commit message: $COMMIT_MSG

Do you want to proceed anyway, or update the commit message?"
  }
}
EOF
  )
  echo "$JSON_OUTPUT" >&2
  exit 2
fi

# Validate
if [ "$CHANGE_TYPE" = "STRUCTURAL" ] && [ "$HAS_TIDY" -eq 0 ]; then
  JSON_OUTPUT=$(cat <<EOF
{
  "continue": false,
  "suppressOutput": true,
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "ask",
    "permissionDecisionReason": "⚠️  This commit contains STRUCTURAL changes (refactoring, renaming, documentation) but the commit message doesn't start with [TIDY].

Structural changes should use the [TIDY] prefix to separate them from behavioral changes.

Do you want to proceed with this commit message, or update it to use [TIDY]?"
  }
}
EOF
  )
  echo "$JSON_OUTPUT" >&2
  exit 2
fi

if [ "$CHANGE_TYPE" = "BEHAVIORAL" ] && [ "$HAS_BEHAVIOR" -eq 0 ]; then
  JSON_OUTPUT=$(cat <<EOF
{
  "continue": false,
  "suppressOutput": true,
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "ask",
    "permissionDecisionReason": "⚠️  This commit contains BEHAVIORAL changes (new features, tests, bug fixes) but the commit message doesn't start with [BEHAVIOR].

Behavioral changes should use the [BEHAVIOR] prefix to separate them from structural changes.

Do you want to proceed with this commit message, or update it to use [BEHAVIOR]?"
  }
}
EOF
  )
  echo "$JSON_OUTPUT" >&2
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
exit 0