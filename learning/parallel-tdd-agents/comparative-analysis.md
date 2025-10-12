# Comparative Analysis: Three Parallel TDD Agents

## Overview

This analysis synthesizes findings from git history, code quality, and approval pattern investigations to answer: **What can we learn from three AI agents working the same TDD task in parallel?**

## 1. The Experiment That Became Two Experiments

### Original Intent
Test how three independent agents approach the same TDD task.

### Actual Outcome
The experiment split into two investigations:

**Investigation A**: Agent capability and code quality (Agents 1 vs 3)
**Investigation B**: Approval policy impact on productivity (Agent 2 vs 1/3)

## 2. Agent Capability Comparison (When Unblocked)

### Development Velocity

| Agent | Active Time | Commits | Active Rate | Approach |
|-------|-------------|---------|-------------|----------|
| Agent 1 | ~37 min | 18 | ~29/hour | **Fastest burst** |
| Agent 2 | 43 min | 13 | 18/hour | **Sustained** |
| Agent 3 | ~70 min | 17 | ~15/hour | **Methodical** |

**Key Finding**: When actually working, Agent 1 was fastest, Agent 2 was middle, and Agent 3 was most thorough.

### Code Quality Rankings

**Correctness**:
1. 🥇 Agents 1 & 3 (no bugs)
2. 🥉 Agent 2 (ID collision bug)

**Maintainability**:
1. 🥇 Agent 3 (best abstraction)
2. 🥈 Agent 1 (clear simplicity)
3. 🥉 Agent 2 (defensive but buggy)

**Test Coverage** (Measured):
1. 🥇 Tie: Agents 1 & 3 (100% line/branch coverage, 35 tests, 0 bugs)
2. 🥉 Agent 2 (96% line coverage, 84.61% branch, 33 tests, 1 bug)

**Coverage → Quality Correlation**: Lower coverage = bugs. Agent 2's 96% had uncovered error paths AND missing integration test (add after load).

**Readability**:
1. 🥇 Tie: Agents 1 & 3
2. 🥈 Agent 2

**Architecture**:
1. 🥇 Agent 3 (best service abstraction)
2. 🥈 Agent 1 (clean and direct)
3. 🥉 Agent 2 (over-engineered with bug)

### TDD Discipline

**Best Explicit TDD Signaling**: Agent 2 (`[RED]` tag)
**Best Test Quality**: Agent 3 (90-line storage tests)
**Best Integration Testing**: Agent 1 (comprehensive store tests)

All agents followed TDD practice, but with different emphasis.

### Development Strategies

**Agent 1: Top-Down Implementation**
- Started with E2E vision
- Implemented features
- Marked tests complete progressively
- Many "Mark X complete" commits suggest possible retrofitting
- **Session logs unavailable** - work not logged due to approval blocks

**Agent 2: Classic TDD Flow** (From Session Logs)
- **202 explicit decision points** extracted from conversation
- **99.1% autonomous** (228 decisions, 2 questions)
- **61 error encounters** with documented recovery patterns
- Explicit RED → GREEN → REFACTOR with [RED] tags
- Continuous small cycles with /go command
- **CRITICAL**: Identified ID collision bug (message #172) but chose not to fix it
  - "Following strict TDD, I should only implement what the current test requires"
  - This strict interpretation caused the only bug in the experiment

**Agent 3: Bottom-Up Service Layer**
- Built service layer completely first
- Integration as separate phase
- Most architectural thinking
- Service-first, then integration
- **Session logs unavailable** - work not logged due to approval blocks

## 3. Approval Policy Impact (Investigation B)

### The Dramatic Difference

| Metric | Agent 1 | Agent 2 | Agent 3 |
|--------|---------|---------|---------|
| **Wall Time** | 16h 47m | 43 min | 17h 11m |
| **Active Time** | ~37 min | 43 min | ~70 min |
| **Waiting** | 96% | 0% | 93% |
| **Speed Multiple** | 27x slower | Baseline | 24x slower |

**Critical Finding**: Agent 2 was **21-27x faster in wall-clock time**, but this was entirely due to approval policy, not capability.

### What Made Agent 2 "Fast"

Not agent superiority, but:
1. ✅ **Auto-approved tool access**
2. ✅ **Completed before midnight** (user offline)
3. ✅ **Single uninterrupted session**
4. ✅ **No context loss**

### Cost of Manual Approval

For Agents 1 & 3:
- 12-hour overnight waits
- Multiple context switches
- 93-96% of time waiting
- Same active productivity as Agent 2

**Conclusion**: Manual approval added ~24x overhead without improving quality.

## 4. Success Factor Analysis

### What Made Each Agent Successful?

**Agent 1 - Speed Champion (when active)**:
- ✅ Direct, simple code
- ✅ Clear error logging
- ✅ Fast burst commits (~29/hour)
- ❌ Blocked by approvals

**Agent 2 - Completion Champion (by wall clock)**:
- ✅ Auto-approved access
- ✅ Continuous work session
- ✅ Good TDD signaling
- ❌ Critical bug (ID collision)
- ❌ Test coverage gap

**Agent 3 - Quality Champion**:
- ✅ Best architecture (saveTodos helper)
- ✅ Most comprehensive tests
- ✅ Best naming and documentation
- ✅ No bugs
- ❌ Took longest active time
- ❌ Blocked by approvals

### What Caused Delays?

**For Agents 1 & 3**: Approval waits (not capability)
**For Agent 3 specifically**: More thorough approach (70 min vs 37-43 min)

## 5. Quality vs. Speed Trade-offs

### Hypothesis Tests

**H1: Faster development = lower quality?**
❌ REJECTED
- Agent 1 (fastest active) had NO bugs
- Agent 2 (fastest wall) HAD bug
- Agent 3 (slowest) had NO bugs
- No correlation found

**H2: Auto-approval reduces quality?**
❌ REJECTED
- Agent 2's bug was logic error, not approval-preventable
- Manual approval didn't involve code review
- Approval only gated tool execution, not reviewed logic

**H3: More defensive code = fewer bugs?**
❌ REJECTED
- Agent 2 had most try-catch blocks but still had bug
- Agents 1 & 3 had simpler error handling but no bugs
- Defensive programming didn't guarantee correctness

**H4: TDD Guard prevents bugs?**
⚠️ PARTIAL
- TDD Guard enforced test-first sequence ✅
- But didn't prevent logic errors ❌
- Doesn't verify test completeness ❌

### Actual Quality Predictors

What actually correlated with quality:

1. **Comprehensive test scenarios** (Agents 1 & 3 tested ID persistence)
2. **Simple, clear code** (Agent 1's directness avoided complexity)
3. **Good abstractions** (Agent 3's helper function)
4. **Error logging** (Agent 1's console.error aids debugging)

## 6. Best Practices Identified

### From Agent 1 (Speed & Clarity)
- ✅ Direct, simple implementations
- ✅ Error logging with context (`console.error`)
- ✅ Fast commit rhythm
- ✅ Clear code > defensive code

### From Agent 2 (TDD Discipline)
- ✅ Explicit RED/GREEN tagging
- ✅ Continuous TDD flow
- ❌ Avoid: Over-confidence in defensive code
- ❌ Avoid: Insufficient integration tests

### From Agent 3 (Architecture)
- ✅ Helper function abstractions (saveTodos wrapper)
- ✅ Renamed imports for clarity (persistTodos)
- ✅ Most comprehensive test suites
- ✅ Bottom-up service architecture

### Cross-Cutting Practices (All Agents)
- ✅ Micro-commits (3-59 min between commits)
- ✅ Plan.md tracking (88-100% commits updated plan)
- ✅ Commit message discipline ([BEHAVIOR]/[TIDY])
- ✅ Test-first development

## 7. Anti-Patterns Identified

### From Agent 2
- ❌ **Silent failures** (empty catch blocks without logging)
- ❌ **Test gaps** (missing "reload with existing todos" test)
- ❌ **False confidence** (defensive code masked logic error)

### From Approval Policy
- ❌ **Manual approval for safe operations** (git commit, test runs)
- ❌ **No session-based approval** (all-or-nothing per tool)
- ❌ **Overnight approval gaps** (blocking autonomous work)

### General
- ❌ **Retrofitting tests** (Agent 1's "Mark X complete" pattern)
- ❌ **Missing ID uniqueness tests** (all agents could improve)

## 8. Optimal Agent Configuration

Based on all findings, the "ideal" agent would combine:

**From Agent 1**:
- Simple, direct code
- Fast commit rhythm
- Error logging

**From Agent 2**:
- Explicit TDD phase tagging
- Auto-approved tool access
- Continuous work sessions

**From Agent 3**:
- Abstraction layers where valuable
- Comprehensive test scenarios
- Clear naming conventions

**Approval Policy**:
- Auto-approve: git commit, file read/write, test execution
- Require approval: git push, dependency changes
- Session-based: Approve plan upfront, work autonomously

**Testing Strategy**:
- Integration tests for critical paths
- Edge case scenarios (reload, persistence, ID uniqueness)
- Error case coverage
- Performance tests for scale

## 9. Experiment Design Insights

### What We Learned About Running Parallel Agents

**Unexpected Finding**: Approval policy dominated results
- Made it hard to compare agent capability
- Turned into two separate experiments

**What Worked**:
- Same starting point (git branch)
- Same task (plan.md)
- Same environment (TDD Guard, hooks)
- Git history as ground truth

**What Could Improve**:
- Consistent approval policy for all agents
- Session time limits to prevent overnight gaps
- Pre-defined tool approval lists
- Test coverage tooling configured

### Future Experiment Recommendations

**For Agent Capability Testing**:
1. Ensure identical approval policies
2. Run in controlled time windows
3. Use session-based approval
4. Enable coverage tooling
5. Compare at same elapsed time points

**For Approval Policy Testing**:
1. Same agent, different policies
2. Measure approval overhead explicitly
3. Track context switches
4. Measure quality impact

## 10. Key Takeaways

### For Agent Development

1. **Simple code > defensive code** - Clarity prevents bugs better than try-catch blocks
2. **Test completeness matters** - TDD Guard enforces sequence, not coverage
3. **Integration tests are crucial** - Agent 2's bug would have been caught
4. **Error logging is essential** - Agent 1's approach aids debugging
5. **Abstractions help maintainability** - Agent 3's helper function pattern

### For Agent Operations

1. **Approval policy is critical** - 24x impact on delivery time
2. **Auto-approve safe operations** - git commit, tests, file I/O
3. **Session-based approval** - Approve plan, let agent execute
4. **Avoid overnight blocks** - Complete in single session or pause cleanly
5. **Review output, not tools** - Check code quality after, not during

### For TDD Practice

1. **Explicit phase tagging helps** - Agent 2's [RED] tag is valuable
2. **Micro-commits enable tracking** - Git history tells the story
3. **Plan tracking aids accountability** - All agents updated plan.md
4. **Test scenarios need scrutiny** - All agents could have tested ID uniqueness better

### For Quality Assurance

1. **More defensive ≠ more correct** - Agent 2 proves this
2. **Test coverage gaps are dangerous** - Bugs hide in untested paths
3. **Integration tests catch architecture issues** - Agent 1's comprehensive tests
4. **Simple code is easier to verify** - Agent 1 & 3 benefited from clarity

## 11. Recommendations

### Immediate Actions

1. **Fix Agent 2's ID bug** - Critical data integrity issue
2. **Configure approval policy** - Auto-approve safe tdd-driver operations
3. **Add coverage tooling** - Install @vitest/coverage-v8
4. **Improve ID tests** - Add "add todo after reload" scenario to test suite

### Process Improvements

1. **Adopt session-based approval** - For autonomous TDD agents
2. **Use RED/GREEN/REFACTOR tags** - Explicit TDD phase markers
3. **Require error logging** - console.error for all catch blocks
4. **Add integration test requirements** - To test plans

### Code Standards

1. **Helper function pattern** - For repeated operations (Agent 3's saveTodos)
2. **Renamed imports** - When names collide (persistTodos vs saveTodos)
3. **Error context** - Include error object in logging (Agent 1)
4. **Prefer simplicity** - Unless abstraction adds clear value

### Experiment Protocol

1. **Consistent approval policies** - For fair comparison
2. **Time-boxed sessions** - Avoid overnight gaps
3. **Coverage metrics** - Standardize measurement
4. **Multiple runs** - Validate findings across sessions

---

## Conclusion

This parallel agent experiment revealed that:

**Agent Capability** (when unblocked):
- All three agents were competent TDD practitioners
- Agents 1 & 3 produced slightly higher quality code
- Agent 3 had best architecture
- Agent 1 had best simplicity

**Critical Discovery**:
The 24x "speed" difference was **approval policy**, not agent capability. This accidentally made the experiment far more valuable - it quantified the cost of restrictive tool approval policies for autonomous agents.

**Best Outcome**:
Combine Agent 3's architecture + Agent 1's simplicity + Agent 2's approval policy = optimal TDD agent configuration.

**Most Important Lesson**:
Tool access is as important as agent capability for autonomous development. Manual approval for safe operations creates massive overhead (24x) without quality benefits.
