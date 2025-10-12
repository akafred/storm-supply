# Investigation Toolkit

Reusable scripts for analyzing parallel TDD agent experiments.

## Overview

This directory contains analysis scripts developed during the investigation of three parallel TDD agents. These scripts are designed to be reusable for future experiments.

## Prerequisites

- `jq` - JSON/JSONL processing
- `git` - Version control analysis
- `cloc` - Code metrics (install via: `brew install cloc`)
- `bash` 4.0+ - Shell scripting

## Completed Scripts

### Git History Analysis

**Status**: ✅ Complete and tested

All scripts below have been developed, tested, and used in the investigation.

## Scripts

### Session Log Analysis

**Status**: ✅ Implemented after investigation revealed approval blocks prevented logging

**Note**: Initial investigation inferred patterns from git history. User feedback required proper JSONL parsing to extract real conversation content and decision-making patterns.

---

#### `extract-agent-conversations.py` ✅
Parses JSONL session logs and extracts complete conversation threads for each agent.

**Usage:**
```bash
./extract-agent-conversations.py <session-file.jsonl> <output-dir>

# Example:
./extract-agent-conversations.py ~/.claude/projects/.../session.jsonl data/conversations/
```

**Output**: Markdown files with:
- Full conversation thread (user & assistant messages)
- Tool invocation sequences
- Decision-making analysis
- Error encounter patterns

**Features**:
- Handles JSONL format (one JSON object per line)
- Groups events by working directory (agent identifier)
- Extracts text from message content blocks
- Identifies decision points, errors, questions vs autonomous decisions
- Analyzes tool usage patterns

**Used in**:
- `data/conversations/Agent-1-wt1-conversation.md`
- `data/conversations/Agent-2-wt2-conversation.md` (874 messages analyzed)
- `data/conversations/Agent-3-wt3-conversation.md`

**Key Findings**:
- Agent 2: 202 decision points, 99.1% autonomous, 61 error encounters
- Agent 2 identified its own ID collision bug (message #172) but chose not to fix it
- Agents 1 & 3: Work not logged due to approval blocks

---

**Not Implemented** (superseded by conversation extraction):
- `analyze-tool-usage.sh` - Tool usage now extracted by conversation script
- `extract-approval-requests.sh` - Approval analysis integrated into conversation extraction

---

### Git History Analysis

**Status**: ✅ All implemented and tested

---

#### `compare-commits.sh` ✅
Creates side-by-side comparison of commit histories from multiple branches.

**Usage:**
```bash
./compare-commits.sh <base-branch> <wt1> <branch1> <wt2> <branch2> <wt3> <branch3>

# Example:
./compare-commits.sh test-micro-commits \
  /path/to/wt1 persistence-impl-1 \
  /path/to/wt2 persistence-impl-2 \
  /path/to/wt3 persistence-impl-3 > output.md
```

**Output:** Markdown table with aligned commit comparison and timing data.

**Features**:
- Merges and sorts commits by timestamp across all branches
- Shows which agent committed what and when
- Summary statistics (commit counts per agent)

**Used in**: [data/commit-comparison.md](../data/commit-comparison.md)

---

#### `measure-commit-frequency.sh` ✅
Calculates comprehensive commit frequency metrics including commits/hour, time between commits, and work session detection.

**Usage:**
```bash
./measure-commit-frequency.sh <worktree-path> <branch> <base-branch> [agent-name]

# Example:
./measure-commit-frequency.sh /path/to/wt1 persistence-impl-1 test-micro-commits "Agent 1" > output.md
```

**Output:** Markdown report with:
- Total commits and elapsed time
- Average time between commits
- Commits per hour rate
- Longest gap identification
- Work session detection (breaks > 30 minutes)

**Features**:
- Detects work sessions separated by breaks
- Identifies approval wait times
- Calculates active vs. inactive periods

**Used in**:
- [data/agent1-frequency.md](../data/agent1-frequency.md)
- [data/agent2-frequency.md](../data/agent2-frequency.md)
- [data/agent3-frequency.md](../data/agent3-frequency.md)

---

### Code Quality Analysis

**Status**: ✅ Coverage tooling installed and analysis completed

**Note**: Initial investigation noted lack of coverage tooling. User feedback prompted installation of @vitest/coverage-v8 and comprehensive analysis.

---

#### Test Coverage Analysis (via vitest)

**Status**: ✅ Implemented

**Setup:**
```bash
# Install coverage tooling (done for all worktrees)
npm install --save-dev @vitest/coverage-v8

# Run coverage
npx vitest run --coverage
```

**Results**:
- Agent 1: **100%** line/branch/function coverage → 0 bugs
- Agent 2: **96%** line, 84.61% branch coverage → 1 critical bug
- Agent 3: **100%** line/branch/function coverage → 0 bugs

**Uncovered Code (Agent 2)**:
- Line 42: Error handler in `toggleTodo` (not tested)
- Line 52: Error handler in `deleteTodo` (not tested)

**Key Finding**: Coverage directly predicted quality. 100% coverage agents had zero bugs, 96% coverage agent had critical ID collision bug.

**Used in**: `test-coverage-analysis.md` (comprehensive 11-section report)

---

**Not Implemented**:
- `code-diff-summary.sh` - Manual diff analysis more effective for architectural comparison
- Automated coverage comparison - Manual vitest runs provided sufficient data

---

## Directory Structure

```
scripts/
├── README.md                          # This file
├── compare-commits.sh        ✅       # Multi-branch commit comparison
├── measure-commit-frequency.sh ✅     # Commit frequency metrics
├── extract-agent-conversations.py ✅  # JSONL session log parser
└── lib/                               # (Not needed for current scripts)
```

**Implemented**: 3 analysis scripts
- 2 git history analysis scripts (bash)
- 1 session log analysis script (Python)

**Coverage tooling**: @vitest/coverage-v8 (installed in all worktrees)

**Not Implemented**:
- Approval extraction (integrated into conversation script)
- Tool usage analysis (integrated into conversation script)
- Code diff automation (manual analysis more effective)

## Development Notes

Scripts are developed incrementally during the investigation. Each script includes:
- Inline documentation explaining the logic
- Error handling for missing dependencies
- Example usage in header comments
- Parameterized inputs for reusability

## Investigation Results

The implemented scripts successfully analyzed:
- ✅ Commit timing patterns and gaps
- ✅ Work session identification
- ✅ Approval wait detection
- ✅ Active vs. inactive development time
- ✅ Commit frequency comparisons
- ✅ **Conversation content extraction** (202 decision points for Agent 2)
- ✅ **Decision-making patterns** (99.1% autonomy for Agent 2)
- ✅ **Error recovery strategies** (61 error encounters documented)
- ✅ **Test coverage analysis** (100% vs 96% correlation with bugs)

**Key Findings**:
1. Agent 2's 43-minute completion vs. Agents 1 & 3's 17-hour duration was entirely due to approval policy
2. Agent 2 **identified its own ID collision bug** (message #172) but chose not to fix it
3. Test coverage directly predicted quality: 100% = 0 bugs, 96% = 1 bug
4. Agents 1 & 3's TDD work wasn't logged due to approval blocks (critical logging gap)

## Future Enhancements

Possible additions for future investigations:

- [ ] Session log parsing (if JSONL analysis needed)
- [ ] Combined pipeline script (run all analyses at once)
- [ ] HTML output format with interactive charts
- [ ] Test coverage comparison (when coverage tooling configured)
- [ ] Code complexity metrics (cyclomatic complexity, etc.)

## Contributing

When adding new scripts:
1. Follow the naming convention: `verb-noun.sh`
2. Add comprehensive header comments
3. Update this README with usage information
4. Include example output in documentation
5. Use the shared `lib/common.sh` for utility functions