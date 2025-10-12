#!/usr/bin/env bash
#
# measure-commit-frequency.sh - Calculate commit frequency metrics
#
# Usage: ./measure-commit-frequency.sh <worktree-path> <branch> <base-branch> [agent-name]
#
# Example:
#   ./measure-commit-frequency.sh /path/to/wt1 persistence-impl-1 test-micro-commits "Agent 1"
#
# Output: Statistical summary of commit patterns including:
#   - Total commits
#   - Total elapsed time
#   - Average time between commits
#   - Commits per hour
#   - Longest gap between commits
#   - Active working periods

set -euo pipefail

if [ $# -lt 3 ]; then
    echo "Usage: $0 <worktree-path> <branch> <base-branch> [agent-name]"
    exit 1
fi

WORKTREE="$1"
BRANCH="$2"
BASE_BRANCH="$3"
AGENT_NAME="${4:-Agent}"

cd "$WORKTREE"

# Get commits with timestamps
COMMITS=$(git log "${BASE_BRANCH}..${BRANCH}" --format="%at|%ai|%s" --reverse)

if [ -z "$COMMITS" ]; then
    echo "No commits found between $BASE_BRANCH and $BRANCH"
    exit 1
fi

# Extract timestamps
TIMESTAMPS=$(echo "$COMMITS" | cut -d'|' -f1)
FIRST_TS=$(echo "$TIMESTAMPS" | head -1)
LAST_TS=$(echo "$TIMESTAMPS" | tail -1)
COUNT=$(echo "$TIMESTAMPS" | wc -l | tr -d ' ')

# Get human-readable times
FIRST_TIME=$(echo "$COMMITS" | head -1 | cut -d'|' -f2)
LAST_TIME=$(echo "$COMMITS" | tail -1 | cut -d'|' -f2)

# Calculate elapsed time
ELAPSED_SECONDS=$((LAST_TS - FIRST_TS))
ELAPSED_HOURS=$((ELAPSED_SECONDS / 3600))
ELAPSED_MINUTES=$(((ELAPSED_SECONDS % 3600) / 60))

# Calculate average time between commits
if [ $COUNT -gt 1 ]; then
    AVG_SECONDS=$((ELAPSED_SECONDS / (COUNT - 1)))
    AVG_MINUTES=$((AVG_SECONDS / 60))
else
    AVG_SECONDS=0
    AVG_MINUTES=0
fi

# Calculate commits per hour
if [ $ELAPSED_SECONDS -gt 0 ]; then
    COMMITS_PER_HOUR=$(echo "scale=2; $COUNT * 3600 / $ELAPSED_SECONDS" | bc)
else
    COMMITS_PER_HOUR="N/A"
fi

# Find longest gap between commits
MAX_GAP=0
MAX_GAP_FROM=""
MAX_GAP_TO=""

echo "$COMMITS" | while IFS='|' read -r ts time msg; do
    echo "$ts|$time"
done | {
    prev_ts=""
    prev_time=""
    max_gap=0
    gap_from=""
    gap_to=""

    while IFS='|' read -r ts time; do
        if [ -n "$prev_ts" ]; then
            gap=$((ts - prev_ts))
            if [ $gap -gt $max_gap ]; then
                max_gap=$gap
                gap_from="$prev_time"
                gap_to="$time"
            fi
        fi
        prev_ts="$ts"
        prev_time="$time"
    done

    # Output results
    echo "# Commit Frequency Analysis: $AGENT_NAME"
    echo
    echo "## Summary Statistics"
    echo
    echo "| Metric | Value |"
    echo "|--------|-------|"
    echo "| Total Commits | $COUNT |"
    echo "| First Commit | $FIRST_TIME |"
    echo "| Last Commit | $LAST_TIME |"
    echo "| Total Elapsed Time | ${ELAPSED_HOURS}h ${ELAPSED_MINUTES}m |"
    echo "| Avg Time Between Commits | ${AVG_MINUTES} minutes |"
    echo "| Commits Per Hour | $COMMITS_PER_HOUR |"

    if [ $max_gap -gt 0 ]; then
        gap_hours=$((max_gap / 3600))
        gap_minutes=$(((max_gap % 3600) / 60))
        echo "| Longest Gap | ${gap_hours}h ${gap_minutes}m |"
        echo "| Gap Period | $gap_from → $gap_to |"
    fi

    echo
    echo "## Activity Pattern"
    echo

    # Detect work sessions (gaps > 30 minutes indicate session breaks)
    echo "Work sessions detected (breaks > 30 minutes):"
    echo

    session=1
    session_start="$FIRST_TIME"
    session_count=1
    prev_ts="$FIRST_TS"

    echo "$COMMITS" | tail -n +2 | while IFS='|' read -r ts time msg; do
        gap=$((ts - prev_ts))
        if [ $gap -gt 1800 ]; then  # 30 minutes
            # End current session
            gap_h=$((gap / 3600))
            gap_m=$(((gap % 3600) / 60))
            echo "**Session $session:** $session_start → $prev_time ($session_count commits)"
            echo "  _Break: ${gap_h}h ${gap_m}m_"
            echo
            session=$((session + 1))
            session_start="$time"
            session_count=1
        else
            session_count=$((session_count + 1))
        fi
        prev_ts="$ts"
        prev_time="$time"
    done

    # Final session
    echo "**Session $session:** $session_start → $LAST_TIME ($session_count commits)"

    echo
    echo "---"
    echo "Generated: $(date)"
}
