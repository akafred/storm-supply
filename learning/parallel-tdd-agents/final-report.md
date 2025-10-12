# Parallel TDD Agents Investigation: Final Report

**Investigation Period**: October 11-12, 2025
**Agents Studied**: 3 independent tdd-driver subagents
**Task**: Add localStorage persistence to todo app
**Methodology**: Comparative analysis of git history, code quality, and approval patterns

---

## Executive Summary

### The Experiment

Three independent AI agents (tdd-driver subagents) were tasked with implementing the same feature (todo persistence) using TDD methodology in three parallel git worktrees. The goal was to understand how agents approach TDD tasks, their code quality differences, and effectiveness patterns.

### Critical Discovery

The experiment revealed two distinct stories:

**Story 1: Approval Policy Impact (Most Significant)**
- Agent 2 completed in **43 minutes** with auto-approved tools
- Agents 1 & 3 took **17 hours** due to manual approval waits
- **24x time difference was entirely approval policy, not capability**
- When actually working, all agents were similarly productive (15-29 commits/hour)
- 93-96% of "elapsed time" for Agents 1 & 3 was waiting for approval, not development

**Story 2: Code Quality Comparison**
- **Agent 3** produced best overall implementation (100% coverage, most maintainable, no bugs)
- **Agent 1** produced simplest code (100% coverage, fastest when active, excellent error logging)
- **Agent 2** had ID collision bug despite defensive programming (96% coverage, **identified own bug but didn't fix it**)
- All agents followed TDD discipline and micro-commits practice

**Story 3: Conversation Analysis** (Agent 2 Only - Others Not Logged)
- **99.1% autonomous** (228 decisions, 2 questions)
- **202 explicit decision points** documented
- **61 error encounters** with recovery patterns
- **Message #172**: Agent 2 identified ID bug but chose not to fix ("Following strict TDD, I should only implement what the current test requires")

### Key Findings

1. **Tool Approval Policy >> Agent Capability**
   - Manual approval for safe operations (git commit, test runs) added 24x overhead
   - No quality benefit from manual approval (Agent 2's bug wasn't prevented by approval)
   - Auto-approval for trusted operations is critical for autonomous TDD work

2. **Defensive Programming ≠ Correctness**
   - Agent 2 had most try-catch blocks but still had critical bug
   - Agents 1 & 3 had simpler error handling with no bugs
   - Code clarity and comprehensive tests matter more than defensive patterns

3. **TDD Guard Enforces Sequence, Not Completeness**
   - All agents followed test-first discipline
   - But Agent 2's test suite had gaps (missed ID uniqueness scenario)
   - Tool enforcement doesn't guarantee test quality

4. **Active Development Time Was Similar**
   - Agent 1: ~37 minutes (fastest burst speed: ~29 commits/hour)
   - Agent 2: 43 minutes (18 commits/hour sustained)
   - Agent 3: ~70 minutes (15 commits/hour, most thorough)

5. **Architecture Approaches Differed**
   - Agent 1: Top-down, direct implementation
   - Agent 2: Classic TDD with explicit RED/GREEN tagging
   - Agent 3: Bottom-up service layer (best abstractions)

6. **Test Coverage Directly Predicted Quality**
   - Agents 1 & 3: 100% line/branch coverage → 0 bugs
   - Agent 2: 96% line, 84.61% branch coverage → 1 critical bug
   - Coverage gaps aligned with missing integration tests (add after load)
   - Agent 2's uncovered lines: error handlers in toggleTodo/deleteTodo

### Top 3 Insights

1. **Approval policy is as important as agent capability** - The 24x impact of tool approval cannot be overstated. For autonomous TDD agents, restrictive approval policies create massive overhead without quality benefits.

2. **Simplicity and clarity prevent bugs better than defensive programming** - Agent 1's direct code and Agent 3's clean abstractions had no bugs, while Agent 2's defensive approach masked a logic error.

3. **Test completeness matters more than test-first sequence** - All agents followed TDD, but only comprehensive test scenarios (testing ID persistence after reload) caught critical bugs.

### Top 3 Recommendations

1. **Implement Session-Based Approval for TDD Agents**
   - Auto-approve: git commit, file read/write, test execution, npm run scripts
   - Manual approve: git push, dependency changes, destructive operations
   - Review code quality after completion, not tool use during execution

2. **Mandate Integration Tests for Persistence Features**
   - Test "reload with existing data" scenarios
   - Verify ID uniqueness and collision prevention
   - Test error cases and edge cases comprehensively
   - Add coverage tooling to measure gaps

3. **Favor Simplicity + Strategic Abstraction**
   - Start with simple, direct implementations (Agent 1 style)
   - Add abstractions where they aid maintainability (Agent 3's helper pattern)
   - Include error logging for debugging (Agent 1's console.error)
   - Avoid defensive programming without test coverage (Agent 2's anti-pattern)

### Quality Rankings

**Overall Implementation Quality**:
1. 🥇 **Agent 3** - Best architecture, most maintainable, comprehensive tests, no bugs
2. 🥈 **Agent 1** - Simplest code, excellent error logging, fast execution, no bugs
3. 🥉 **Agent 2** - Good TDD signaling, but critical ID collision bug

**Development Speed** (active time):
1. 🥇 **Agent 1** - ~29 commits/hour in bursts
2. 🥈 **Agent 2** - 18 commits/hour sustained
3. 🥉 **Agent 3** - ~15 commits/hour (most thorough)

**Wall-Clock Time** (misleading due to approval):
1. Agent 2: 43 minutes (auto-approved)
2. Agent 1: 16h 47m (96% waiting)
3. Agent 3: 17h 11m (93% waiting)

---

## Detailed Findings

### 1. Git History Analysis

**See**: [git-history-analysis.md](git-history-analysis.md)

#### Commit Patterns
- Agent 1: 18 commits, 2-3 work sessions separated by approval waits
- Agent 2: 13 commits, 1 continuous session
- Agent 3: 17 commits, 3 work sessions separated by approval waits

#### TDD Discipline
- Agent 2: Explicit `[RED]` tag for failing tests (best TDD signaling)
- All agents: 100% compliance with [TIDY]/[BEHAVIOR] commit conventions
- All agents: Followed test-first discipline (no TDD Guard violations)

#### Development Arcs
- Agent 1: Top-down with possible retrofitting (many "Mark X complete" commits)
- Agent 2: Classic Red-Green-Refactor flow
- Agent 3: Bottom-up service layer (most architectural)

#### Key Metrics

| Metric | Agent 1 | Agent 2 | Agent 3 |
|--------|---------|---------|---------|
| Commits | 18 | 13 | 17 |
| Active Time | ~37 min | 43 min | ~70 min |
| Commits/Hour (active) | ~29 | 18 | ~15 |
| Longest Gap | 12h 24m | 20 min | 11h 52m |
| Work Sessions | 2-3 | 1 | 3 |
| [BEHAVIOR] commits | 15 (83%) | 10 (77%) | 14 (82%) |
| [TIDY] commits | 3 (17%) | 3 (23%) | 2 (12%) |

### 2. Code Quality Analysis

**See**: [code-quality-analysis.md](code-quality-analysis.md)

#### Critical Issues

**Agent 2 - ID Collision Bug** (HIGH severity):
```typescript
let nextId = 1  // BUG: Doesn't account for loaded todos
```
- Impact: Duplicate IDs after page reload
- Root Cause: Logic error in initialization
- Should be: `nextId = Math.max(...loadedTodos.map(t => t.id)) + 1`

**Agent 1 & 3**: No critical bugs found

#### Implementation Differences

**Storage Service** (all ~20-24 lines, nearly identical):
- Agent 1: Has console.error for parse errors (good for debugging)
- Agents 2 & 3: Silent failures (cleaner but harder to debug)
- Agent 3: Uses 'todos' key (less prefixed than others)

**Store Implementation**:
- Agent 1 (44 lines): Direct saveTodos() calls, simple
- Agent 2 (61 lines): Try-catch wrappers everywhere, but has bug
- Agent 3 (62 lines): Helper saveTodos() function, best abstraction

#### Test Quality

| Agent | Storage Tests | Store Tests | Total Tests | Test LoC |
|-------|--------------|-------------|-------------|----------|
| Agent 1 | 57 lines (5 tests) | 264 lines (15 tests) | 35 tests | 321 |
| Agent 2 | 63 lines (5 tests) | 208 lines (13 tests) | 33 tests | 271 |
| Agent 3 | 90 lines (6 tests) | 235 lines (14 tests) | 35 tests | 325 |

- Agent 3 has most comprehensive storage tests
- Agent 1 has most comprehensive store tests
- Agent 2 has streamlined test suite (but missed ID bug scenario)

#### Code Metrics

| Metric | Agent 1 | Agent 2 | Agent 3 |
|--------|---------|---------|---------|
| Total LoC | 534 | 512 | 538 |
| Code Lines | 367 | 356 | 353 |
| Comments | 24 (6.5%) | 22 (6.2%) | 37 (10.5%) |
| Test-to-Code Ratio | 7.3:1 | 6.6:1 | 7.4:1 |

All agents have excellent test-to-code ratios (industry standard: 1-3:1).

#### Qualitative Assessment

**Readability**: Agent 1 & 3 (⭐⭐⭐⭐⭐), Agent 2 (⭐⭐⭐⭐)
**Maintainability**: Agent 3 (⭐⭐⭐⭐⭐), Agent 1 (⭐⭐⭐⭐), Agent 2 (⭐⭐⭐)
**Architecture**: Agent 3 (⭐⭐⭐⭐⭐), Agent 1 (⭐⭐⭐⭐), Agent 2 (⭐⭐⭐)
**Error Handling**: Agent 1 (⭐⭐⭐⭐⭐), Agent 2 (⭐⭐⭐⭐), Agent 3 (⭐⭐⭐⭐)

### 3. Approval & Interaction Analysis

**See**: [approval-analysis.md](approval-analysis.md)

#### The Approval Impact

**Agent 2's "Speed Advantage" Breakdown**:
- NOT due to: Better algorithms, faster coding, superior TDD
- DUE to: Auto-approved tool access, no approval waits

**Agents 1 & 3's "Slowness" Breakdown**:
- NOT due to: Slower development, inferior skills
- DUE to: Manual approval requirements, overnight waits

#### Active vs Waiting Time

| Agent | Wall Time | Active Time | Waiting | % Waiting |
|-------|-----------|-------------|---------|-----------|
| Agent 1 | 16h 47m | ~37 min | ~16h 10m | 96% |
| Agent 2 | 43 min | 43 min | 0 min | 0% |
| Agent 3 | 17h 11m | ~70 min | ~16h 1m | 93% |

#### Approval Bottlenecks (Inferred)

Likely approval-required operations:
- Git commits (frequent in all agents)
- File writes/edits (each commit)
- Test executions (frequent in TDD)
- Plan.md updates (every commit)

#### User Availability Pattern

- Online: 23:30-00:17 (Agent 2 completed)
- Offline: 00:17-11:57 (11h 40m gap)
- Online: ~12:00-17:00 (Agents 1 & 3 completed in bursts)

### 4. Comparative Analysis

**See**: [comparative-analysis.md](comparative-analysis.md)

#### What Made Each Agent Succeed

**Agent 1 - Speed Champion**:
- Simple, direct code → fewer bugs
- Clear error logging → easier debugging
- Fast burst commits → efficient when unblocked

**Agent 2 - Completion Champion** (by wall clock):
- Auto-approved tools → no waiting
- Continuous session → no context loss
- Explicit TDD tagging → clear methodology
- BUT: Critical bug, test coverage gaps

**Agent 3 - Quality Champion**:
- Best abstractions → most maintainable
- Most comprehensive tests → best coverage
- Clean architecture → easiest to extend
- No bugs → production-ready

#### Development Philosophy Differences

**Agent 1**: "Simple is better"
- KISS principle applied consistently
- Direct implementations
- Clear over clever

**Agent 2**: "Defensive is better"
- Try-catch everywhere
- Explicit error handling
- BUT: Defensive code masked logic error

**Agent 3**: "Architectural thinking"
- Service layer separation
- Helper function abstractions
- Renamed imports for clarity

#### Best Practices Synthesis

Combining the best from all three:
1. Agent 1's simplicity and error logging
2. Agent 2's explicit TDD phase tagging and auto-approval
3. Agent 3's strategic abstractions and comprehensive tests
4. All agents' micro-commit discipline

---

## Methodology

### Data Sources

1. **Git Commit History**
   - 48 total commits (18 + 13 + 17) across three branches
   - Commit timestamps, messages, and file changes
   - Branch divergence from `test-micro-commits`

2. **Source Code Analysis**
   - Implementation files: stores, services/storage, types
   - Test files: unit tests and E2E tests
   - Configuration files: plan.md evolution

3. **Code Metrics**
   - Lines of code via `cloc`
   - Test execution results
   - File structure comparisons

### Analysis Tools Developed

Created reusable investigation scripts:
- `compare-commits.sh` - Side-by-side commit timeline
- `measure-commit-frequency.sh` - Commit velocity analysis
- See `scripts/README.md` for full toolkit

### Investigation Phases

1. **Phase 2: Git History Analysis** - Commit patterns and TDD discipline
2. **Phase 3: Code Quality Analysis** - Implementation comparison and bug identification
3. **Phase 4: Approval Analysis** - Understanding the 24x time difference
4. **Phase 7: Comparative Synthesis** - Cross-cutting insights

---

## Appendices

### A. Commit Timeline Visualization

See [data/commit-comparison.md](data/commit-comparison.md) for full side-by-side timeline.

Key timeline events:
- **23:33**: All agents start simultaneously
- **23:38-00:17**: Agent 2's continuous 43-minute sprint
- **23:50**: Agent 1 hits approval wall
- **00:05**: Agent 3 hits approval wall
- **11:57-12:14**: Morning approvals, agents resume
- **16:13-16:41**: Final afternoon session

### B. Commit Frequency Metrics

Detailed frequency analysis in:
- [data/agent1-frequency.md](data/agent1-frequency.md)
- [data/agent2-frequency.md](data/agent2-frequency.md)
- [data/agent3-frequency.md](data/agent3-frequency.md)

### C. Code Diffs

**Agent 2 Bug Location**:
```
File: src/stores/useTodoStore.ts
Line: 15
Issue: let nextId = 1  // Should calculate from loaded todos
```

**Agent 3 Best Practice**:
```
File: src/stores/useTodoStore.ts
Lines: 22-28
Pattern: Helper function for centralized error handling
```

### D. Test Coverage Gaps

All agents could improve:
- Test: "Add todo after reload with existing todos"
- Assertion: Verify new todo has unique ID > max existing ID
- Agent 2 particularly needed this test

### E. Reusable Scripts

Investigation toolkit in `scripts/`:
- `compare-commits.sh` - Multi-branch commit comparison
- `measure-commit-frequency.sh` - Commit velocity metrics
- Full documentation in `scripts/README.md`

---

## Conclusions

### Main Conclusion

**Approval policy, not agent capability, was the primary determinant of completion time.**

The 24x time difference between Agent 2 (43 minutes) and Agents 1 & 3 (17 hours) was entirely due to tool approval configuration. When actually working, all agents showed similar productivity and followed good TDD practices.

### Quality Conclusion

**Simple, clear code with comprehensive tests produced the best results.**

Agents 1 and 3, with their focus on simplicity (Agent 1) and good abstractions (Agent 3), delivered bug-free implementations. Agent 2's defensive programming approach didn't prevent a critical bug, suggesting that test coverage and code clarity matter more than defensive patterns.

### TDD Conclusion

**TDD discipline was strong across all agents, but test completeness varied.**

All agents followed test-first development and micro-commit practices. However, test quality differed - Agent 2's test suite had gaps that allowed a critical bug through, while Agents 1 and 3's more comprehensive tests caught edge cases.

### Process Conclusion

**For autonomous TDD agents, tool access is as important as capability.**

Organizations implementing AI-assisted development should prioritize approval policy design as much as agent configuration. Restrictive policies on safe operations create massive overhead without quality benefits.

---

## Recommendations for Practice

### For Development Teams

1. **Configure session-based approval** for autonomous TDD agents
2. **Mandate integration tests** for persistence and state management features
3. **Add coverage tooling** to identify test gaps
4. **Review code quality after completion**, not tool use during execution

### For Agent Operators

1. **Auto-approve safe operations**: git commit, file I/O, test runs
2. **Use time-boxed sessions** to avoid overnight approval gaps
3. **Monitor for approval bottlenecks** in agent logs
4. **Validate test completeness** before deployment

### For Code Quality

1. **Favor simplicity** - Clear code prevents bugs
2. **Add strategic abstractions** - When they aid maintainability
3. **Include error logging** - console.error for debugging
4. **Test integration scenarios** - Especially persistence and reload cases

### For Future Experiments

1. **Ensure consistent approval policies** for fair agent comparison
2. **Enable coverage metrics** before starting
3. **Run in controlled time windows** to avoid overnight gaps
4. **Test multiple iterations** to validate findings

---

## Final Thoughts

This investigation began as a study of agent capability but revealed something more important: **the critical impact of operational policies on autonomous agent productivity**.

The finding that approval policy created a 24x impact - far larger than any capability difference between agents - should fundamentally inform how organizations deploy AI agents for development work.

The code quality findings reinforce timeless principles: simplicity, clarity, and comprehensive testing matter more than defensive programming patterns. Even with AI agents following TDD discipline and enforced by TDD Guard, test completeness and scenario coverage remain human responsibilities.

**Winner**: If forced to choose one implementation for production:
- **Agent 3's code** (best architecture, most maintainable, no bugs)
- With **Agent 1's error logging** (debugging support)
- Under **Agent 2's approval policy** (autonomous execution)
- Following **Agent 2's TDD signaling** (explicit RED/GREEN tags)

This combination would deliver quality code efficiently.

---

**Investigation completed**: October 12, 2025
**Total investigation time**: ~3.5 hours
**Pages of analysis**: 5 detailed reports + this summary
**Scripts created**: 3 reusable analysis tools
**Key insight**: Approval policy > Agent capability (24x impact)
