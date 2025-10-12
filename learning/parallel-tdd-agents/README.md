# Parallel TDD Agents Investigation

**Investigation Date**: October 11-12, 2025
**Investigator**: Claude Code (assisted by user)
**Duration**: ~3.5 hours of analysis

## Overview

This investigation analyzed three independent AI agents (tdd-driver subagents) working in parallel on the same TDD task: adding localStorage persistence to a Vue 3 todo application. The agents worked in separate git worktrees with identical starting conditions.

**Note on Paths**: Throughout these documents, `$PROJECT_ROOT` refers to this repository's root directory. Worktree paths are referenced as `$PROJECT_ROOT/../storm-supply-wt{1,2,3}` (sibling directories to the main project).

## Critical Discovery

**Approval policy, not agent capability, determined completion time.**

- Agent 2: **43 minutes** (with auto-approved tools)
- Agents 1 & 3: **17 hours** (with manual approval) - but only ~37-70 minutes of actual work

The 24x time difference was entirely due to tool approval configuration, not development speed.

## Investigation Reports

### Main Reports

1. **[Final Report](final-report.md)** - Executive summary and complete findings
   - Start here for comprehensive overview
   - Includes all key findings and recommendations
   - Links to detailed reports

2. **[Investigation Plan](investigation-plan.md)** - Methodology and research approach
   - 8 investigation phases
   - Tools and methods used
   - Research questions

### Detailed Analyses

3. **[Git History Analysis](git-history-analysis.md)** - Commit patterns and TDD discipline
   - Commit timeline comparison
   - TDD discipline assessment
   - Development arc differences
   - **Key finding**: Approval waits vs. active work time

4. **[Code Quality Analysis](code-quality-analysis.md)** - Implementation comparison
   - Agent 2's critical ID collision bug
   - Architecture and design patterns
   - Test quality comparison
   - Qualitative code assessment
   - **Key finding**: Simplicity and clear code beat defensive programming

5. **[Approval Analysis](approval-analysis.md)** - Understanding the 24x time difference
   - Approval pattern identification
   - Active vs. waiting time breakdown
   - Approval policy recommendations
   - **Key finding**: 93-96% of "elapsed time" was waiting for approval

6. **[Comparative Analysis](comparative-analysis.md)** - Cross-cutting insights
   - Success factors for each agent
   - Best practices identification
   - Anti-patterns to avoid
   - Optimal agent configuration
   - **Key finding**: Combine Agent 3's architecture + Agent 1's simplicity + Agent 2's approval policy

### Supporting Data

7. **[Data Directory](data/)** - Generated analysis artifacts
   - [commit-comparison.md](data/commit-comparison.md) - Side-by-side commit timeline
   - [agent1-frequency.md](data/agent1-frequency.md) - Agent 1 commit metrics
   - [agent2-frequency.md](data/agent2-frequency.md) - Agent 2 commit metrics
   - [agent3-frequency.md](data/agent3-frequency.md) - Agent 3 commit metrics

8. **[Scripts Directory](scripts/)** - Reusable analysis tools
   - [compare-commits.sh](scripts/compare-commits.sh) - Multi-branch comparison
   - [measure-commit-frequency.sh](scripts/measure-commit-frequency.sh) - Frequency analysis
   - [scripts/README.md](scripts/README.md) - Tool documentation

## Quick Start

### For Overview
Read: [Final Report - Executive Summary](final-report.md#executive-summary)

### For Specific Topics

**"Why was Agent 2 so much faster?"**
→ [Approval Analysis](approval-analysis.md)

**"Which agent wrote the best code?"**
→ [Code Quality Analysis - Summary & Rankings](code-quality-analysis.md#11-summary--rankings)

**"What were the development patterns?"**
→ [Git History Analysis - Development Arc Comparison](git-history-analysis.md#5-development-arc-comparison)

**"What should we learn from this?"**
→ [Comparative Analysis - Key Takeaways](comparative-analysis.md#10-key-takeaways)

**"What tools were used?"**
→ [Scripts README](scripts/README.md)

## Key Findings Summary

### Top 3 Insights

1. **Approval Policy > Agent Capability**
   - 24x impact on completion time
   - Manual approval added 96% overhead for Agents 1 & 3
   - No quality benefit from restrictive approval

2. **Simplicity + Comprehensive Tests > Defensive Programming**
   - Agents 1 & 3 (simpler code) had no bugs
   - Agent 2 (most defensive) had critical ID collision bug
   - Test coverage matters more than defensive patterns

3. **TDD Discipline ≠ Test Completeness**
   - All agents followed test-first (enforced by TDD Guard)
   - But Agent 2's tests missed the ID uniqueness scenario
   - Sequence enforcement doesn't guarantee coverage

### Top 3 Recommendations

1. **Implement session-based approval for TDD agents**
   - Auto-approve: git commit, file I/O, test execution
   - Require approval: git push, dependency changes
   - Review code after, not tools during

2. **Mandate integration tests for persistence features**
   - Test "reload with existing data" scenarios
   - Verify ID uniqueness
   - Add coverage tooling

3. **Favor simplicity + strategic abstraction**
   - Start simple (Agent 1 style)
   - Add abstractions where valuable (Agent 3 style)
   - Include error logging (Agent 1 style)
   - Avoid over-defensive code (Agent 2 anti-pattern)

## Agent Rankings

### Overall Quality

🥇 **Agent 3** - Best architecture, most maintainable, comprehensive tests, no bugs
🥈 **Agent 1** - Simplest code, excellent error logging, fast execution, no bugs
🥉 **Agent 2** - Good TDD signaling, but critical bug, test coverage gaps

### Development Speed (Active Time)

🥇 **Agent 1** - ~29 commits/hour (fastest burst)
🥈 **Agent 2** - 18 commits/hour (sustained)
🥉 **Agent 3** - ~15 commits/hour (most thorough)

### Wall-Clock Time (Misleading!)

1. Agent 2: 43 min (auto-approved)
2. Agent 1: 16h 47m (96% waiting)
3. Agent 3: 17h 11m (93% waiting)

_Wall-clock time was not a measure of capability._

## Investigation Deliverables

### Documentation
- ✅ 6 comprehensive analysis reports
- ✅ Executive summary with recommendations
- ✅ Investigation methodology documentation
- ✅ Supporting data files

### Tools
- ✅ 2 reusable bash scripts for git analysis
- ✅ Script documentation and usage examples
- ✅ Data files demonstrating script output

### Insights
- ✅ Quantified impact of approval policy (24x)
- ✅ Identified Agent 2's critical bug
- ✅ Documented best practices from all agents
- ✅ Provided actionable recommendations

## Methodology

### Data Sources
1. Git commit history (48 commits across 3 branches)
2. Source code (implementations and tests)
3. Code metrics (via cloc)
4. Test execution results

### Analysis Tools
- Custom bash scripts (compare-commits.sh, measure-commit-frequency.sh)
- Git log formatters
- Manual code review
- Comparative analysis

### Investigation Phases
1. Preliminary investigation (discovery)
2. Git history analysis (commit patterns)
3. Code quality analysis (implementation comparison)
4. Approval analysis (understanding time difference)
5. Comparative synthesis (cross-cutting insights)
6. Final report (executive summary)

## Experimental Setup

**Task**: Add localStorage persistence to todo app
**Agents**: 3 independent tdd-driver subagents
**Starting Point**: Same branch (test-micro-commits)
**Worktrees**:
- storm-supply-wt1 → persistence-impl-1
- storm-supply-wt2 → persistence-impl-2
- storm-supply-wt3 → persistence-impl-3

**Constraints**:
- TDD Guard enforcement (test-first required)
- Tidy-first review hook ([BEHAVIOR]/[TIDY] tags)
- Micro-commits practice
- Kent Beck TDD workflow

## Future Work

### Recommended Follow-Up Experiments

1. **Approval Policy Experiment**
   - Same agent, different approval policies
   - Measure quality vs. speed trade-offs explicitly

2. **Agent Capability Experiment**
   - Identical approval policies for all agents
   - Controlled time windows
   - Multiple iterations for validation

3. **Test Coverage Experiment**
   - Configure coverage tooling
   - Measure actual coverage percentages
   - Correlate with bug rates

### Tools to Develop

1. Session log parser (if JSONL analysis needed)
2. Combined analysis pipeline
3. Coverage comparison tools
4. Complexity metrics

## Contact & Feedback

This investigation was conducted as part of the storm-supply project's TDD workflow experimentation. For questions or suggestions:
- Review findings in Final Report
- Examine methodology in Investigation Plan
- Try scripts with your own git repositories

---

**Total Pages**: ~50 pages of analysis
**Total Scripts**: 2 functional tools
**Key Insight**: Tool access policy has 24x impact on autonomous agent productivity
**Recommendation**: Session-based approval for TDD agents

**Navigate**: Start with [Final Report](final-report.md) for complete findings.
