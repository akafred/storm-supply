#!/bin/bash

# Test: Hook can extract commit message from JSON stdin

HOOK_SCRIPT="$(dirname "$0")/../tidy-first-review.sh"

# Create mock JSON stdin with escaped quotes like Claude Code sends
MOCK_STDIN='{"tool_input":{"command":"git commit -m \"[TIDY] Fix something\""}}'

# Expected: Hook should extract "[TIDY] Fix something" from the command
echo "Testing commit message extraction..."
echo "Input: $MOCK_STDIN"
echo ""

# Run the hook and capture what commit message it extracts
# We'll add debug output to the hook temporarily to see what it extracts