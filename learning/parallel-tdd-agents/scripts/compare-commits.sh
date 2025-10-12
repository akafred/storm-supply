#!/usr/bin/env bash
#
# compare-commits.sh - Side-by-side comparison of commit histories
#
# Usage: ./compare-commits.sh <base-branch> <worktree1> <branch1> <worktree2> <branch2> <worktree3> <branch3>
#
# Example:
#   ./compare-commits.sh test-micro-commits \
#     /path/to/wt1 persistence-impl-1 \
#     /path/to/wt2 persistence-impl-2 \
#     /path/to/wt3 persistence-impl-3
#
# Output: Markdown table with aligned commit comparison

set -euo pipefail

# Check arguments
if [ $# -ne 7 ]; then
    echo "Usage: $0 <base-branch> <wt1> <branch1> <wt2> <branch2> <wt3> <branch3>"
    exit 1
fi

BASE_BRANCH="$1"
WT1="$2"
BRANCH1="$3"
WT2="$4"
BRANCH2="$5"
WT3="$6"
BRANCH3="$7"

# Extract commits for each agent
get_commits() {
    local worktree="$1"
    local branch="$2"
    cd "$worktree"
    git log "${BASE_BRANCH}..${branch}" --format="%ai|%s" --reverse
}

echo "# Commit History Comparison"
echo
echo "Comparing commits from \`$BASE_BRANCH\` to implementation branches."
echo

# Get all commits
COMMITS1=$(get_commits "$WT1" "$BRANCH1")
COMMITS2=$(get_commits "$WT2" "$BRANCH2")
COMMITS3=$(get_commits "$WT3" "$BRANCH3")

# Count commits
COUNT1=$(echo "$COMMITS1" | wc -l | tr -d ' ')
COUNT2=$(echo "$COMMITS2" | wc -l | tr -d ' ')
COUNT3=$(echo "$COMMITS3" | wc -l | tr -d ' ')

echo "## Summary"
echo
echo "| Agent | Branch | Commits |"
echo "|-------|--------|---------|"
echo "| Agent 1 | $BRANCH1 | $COUNT1 |"
echo "| Agent 2 | $BRANCH2 | $COUNT2 |"
echo "| Agent 3 | $BRANCH3 | $COUNT3 |"
echo

# Print detailed comparison
echo "## Detailed Timeline"
echo
echo "| Time | Agent 1 | Agent 2 | Agent 3 |"
echo "|------|---------|---------|---------|"

# Merge and sort all commits by timestamp
{
    echo "$COMMITS1" | awk -F'|' '{print $1 "|1|" $2}'
    echo "$COMMITS2" | awk -F'|' '{print $1 "|2|" $2}'
    echo "$COMMITS3" | awk -F'|' '{print $1 "|3|" $2}'
} | sort | while IFS='|' read -r timestamp agent message; do
    # Format time (HH:MM)
    time_only=$(echo "$timestamp" | awk '{print $2}' | cut -d':' -f1-2)

    # Place message in correct column
    if [ "$agent" = "1" ]; then
        printf "| %s | %s | | |\n" "$time_only" "$message"
    elif [ "$agent" = "2" ]; then
        printf "| %s | | %s | |\n" "$time_only" "$message"
    else
        printf "| %s | | | %s |\n" "$time_only" "$message"
    fi
done

echo
echo "---"
echo "Generated: $(date)"
