# Git History Analysis

## Executive Summary

Analysis of git commit histories reveals dramatic differences in work patterns:

**Key Finding**: Agent 2 worked continuously for 43 minutes with 17.78 commits/hour, while Agents 1 & 3 worked in sessions separated by 11-12 hour overnight gaps, achieving ~1 commit/hour.

## 1. Commit Statistics Overview

| Metric | Agent 1 | Agent 2 | Agent 3 |
|--------|---------|---------|---------|
| **Total Commits** | 18 | 13 | 17 |
| **Elapsed Time** | 16h 43m | 0h 43m | 17h 4m |
| **Commits/Hour** | 1.07 | **17.78** | 0.99 |
| **Avg Time Between** | 59 min | **3 min** | 64 min |
| **Longest Gap** | 12h 24m | 0h 20m | 11h 52m |
| **Work Sessions** | 2 | 1 | 2 |

### Observations

1. **Agent 2's Velocity**: 16-18x faster commit frequency than other agents
2. **Continuous Work**: Agent 2 completed task in single 43-minute session
3. **Approval Waits**: Agents 1 & 3 both had ~12 hour gaps (likely waiting for tool approval)
4. **Similar Outcomes**: All agents produced similar commit counts (13-18), but vastly different timeframes

**Critical Finding**: The dramatic time difference is explained by tool approval requirements:
- Agent 2: Had auto-approval or minimal approval needs → continuous 43-minute execution
- Agents 1 & 3: Required manual approval → 12-hour gaps waiting for user to approve the next day

## 2. Commit Timeline Comparison

See [commit-comparison.md](data/commit-comparison.md) for detailed side-by-side timeline.

### Key Timeline Events

**23:33-23:38** - All agents start simultaneously
- All begin with `[TIDY]` marking ADR complete
- Agent 2 uses explicit `[RED]` tag for failing E2E test (TDD signaling)
- Agents 1 & 3 use `[BEHAVIOR]` for failing tests

**23:38-00:17** - Agent 2 sprint
- 13 commits in 43 minutes
- Methodical progression: E2E test → storage service → integration → completion
- No gaps > 20 minutes

**23:50-12:14** - Agent 1 approval wait (12h 24m)
- Only 2 commits before pause
- Agent likely hit approval requirement, waited for user
- User approved at noon next day, agent continued

**00:05-11:57** - Agent 3 approval wait (11h 52m)
- 4 commits before pause
- Agent hit approval requirement around midnight
- User approved late morning, agent resumed

**12:00-16:41** - Afternoon completion sprint
- Agents 1 & 3 both active in afternoon
- Agent 1: 12:14-12:31 (burst of 12 commits), then 16:14-16:17 (final 4)
- Agent 3: 12:00-12:11 (6 commits), then 16:13-16:41 (7 commits)

## 3. Commit Message Analysis

### Commit Type Categorization

| Type | Agent 1 | Agent 2 | Agent 3 | Notes |
|------|---------|---------|---------|-------|
| `[BEHAVIOR]` | 15 (83%) | 10 (77%) | 14 (82%) | Feature/implementation commits |
| `[TIDY]` | 3 (17%) | 3 (23%) | 2 (12%) | Refactoring, cleanup, marking plan |
| `[RED]` | 0 (0%) | 1 (8%) | 0 (0%) | Explicit failing test marker |
| **Total** | 18 | 13 | 17 | |

### Observations

1. **Consistent Ratios**: All agents ~80% behavior, ~20% tidy
2. **RED Tag**: Only Agent 2 used explicit `[RED]` tag for failing test
   - Shows stronger TDD signaling discipline
   - Others used `[BEHAVIOR]` for both tests and implementation
3. **Plan Marking**: All agents committed plan.md updates separately

### Commit Message Patterns

**Agent 1** - Explicit test status tracking:
- "Mark X test as complete" appears 6 times (33% of commits)
- Suggests following checklist methodically
- Many commits just mark tests done without adding tests

**Agent 2** - Action-oriented messages:
- Clear action verbs: "Add", "Handle", "Auto-save", "Load"
- One explicit "[RED]" followed by immediate fix
- Tidy commits mark multiple items: "Mark E2E and edge case tests as covered"

**Agent 3** - Descriptive and detailed:
- Longest messages on average
- "Add X function to Y service" pattern
- Explicit service separation: "todoStorage service"
- Clear test/implementation separation

## 4. TDD Discipline Assessment

### Test-First Evidence

**Agent 1:**
- ❌ First commit after gap: "Add persistence across page reload" - implementation, not test
- Mixed test/implementation commits
- Many "Mark X as complete" commits suggest retrofitting

**Agent 2:**
- ✅ Explicit `[RED] Add failing E2E test...` first
- ✅ Implementation commit immediately follows: "Add ability to save..."
- ✅ Clean Red-Green pattern visible
- Tests and implementation in proper order

**Agent 3:**
- ✅ First commit: "Add failing E2E test..."
- ❌ But then "Mark E2E persistence test as written (failing)" - meta commit
- Then long gap before implementation
- After gap: more E2E tests before unit tests (top-down approach)

### Red-Green-Refactor Cycles

**Agent 2 shows clearest cycle**:
1. [RED] E2E test (23:36)
2. [BEHAVIOR] Save to localStorage (23:38) - Green
3. [BEHAVIOR] Empty storage test (23:59) - more tests
4. [BEHAVIOR] Error handling (00:00) - hardening
5. [BEHAVIOR] Clear storage optimization (00:02) - refactor
6. [BEHAVIOR] Auto-save integration (00:05-00:10) - feature expansion
7. [TIDY] Mark items done (00:16) - bookkeeping

**Agent 1 pattern** - Less clear:
- Long gap makes it hard to see cycles
- Bursts of activity suggest batch work
- "Mark X complete" commits don't show TDD rhythm

**Agent 3 pattern** - Methodical but segmented:
- Clear E2E → implementation separation
- Long gaps break the TDD rhythm
- Service layer built separately (12:00-12:11)
- Integration happened later (16:13)

## 5. Development Arc Comparison

### Agent 1: Top-Down with Retro-fitting
```
Session 1 (23:33-23:50): Plan update, one feature commit
    ↓ [12h gap]
Session 2 (12:14-12:31): Burst of implementation + test marking
    ↓ [3h gap]
Session 3 (16:14-16:17): Edge case tests + wrap up
```

**Strategy**: Appears to have implemented features, then added tests or marked them complete. The many "Mark X as complete" commits suggest checklist follow-up rather than TDD flow.

### Agent 2: Continuous TDD Flow
```
Single Session (23:33-00:17):
  RED: E2E test
    ↓
  GREEN: Basic implementation
    ↓
  TEST: Edge cases
    ↓
  GREEN: Error handling
    ↓
  GREEN: Feature completion (auto-save)
    ↓
  GREEN: Integration (load on init)
    ↓
  TIDY: Mark plan complete
```

**Strategy**: Classic TDD with continuous flow. Each test immediately followed by implementation. No backtracking visible.

### Agent 3: Bottom-Up Service Layer
```
Session 1 (23:37-00:05): E2E tests (2) + basic implementation
    ↓ [11h gap]
Session 2 (11:57-12:11): Service layer (saveTodos, loadTodos, error handling)
    ↓ [4h gap]
Session 3 (16:13-16:41): Integration + auto-save tests + edge cases
```

**Strategy**: Built service layer separately, then integrated. More architectural separation than others. The gaps suggest different mindset/approach in each session.

## 6. Architectural Decisions from Commits

### Directory Structure Choice

**Agent 1**: `src/storage/todoStorage.ts`
- Commit doesn't explicitly mention directory creation
- Storage-focused naming

**Agent 2**: `src/services/todoStorage.ts`
- Mentioned in commit: "Add ability to save todos to localStorage"
- Services-focused naming (more general)

**Agent 3**: `src/services/todoStorage.ts`
- Explicit in commits: "Add saveTodos function to **storage service**"
- Emphasizes service layer separation

### Integration Approach

**Agent 1**:
- E2E tests added after implementation hints
- Auto-save seems to be added late (12:30)
- Sequential adding of auto-save features

**Agent 2**:
- Auto-save planned from start
- Three separate commits for add/toggle/delete auto-save (00:05-00:08)
- Shows systematic thinking

**Agent 3**:
- Service layer built completely first
- Integration as separate phase (16:13)
- Then auto-save tests added (16:15-16:22)
- Most architectural approach

## 7. Micro-Commits Practice Assessment

### Commit Granularity

**Agent 1**: Mixed granularity
- Some very small: "Mark X as complete" (just plan.md update)
- Some larger: Could have been split

**Agent 2**: Excellent micro-commits
- Each commit is one clear intent
- Auto-save split into 3 commits (add/toggle/delete)
- Tidy commits batch related cleanups appropriately

**Agent 3**: Good granularity
- Service functions added individually
- Clear single-purpose commits
- Integration and tests properly separated

### Assessment

All agents followed micro-commits practice reasonably well. Agent 2 showed the best discipline with consistent 3-minute commit intervals.

## 8. Approval Impact on Development Flow

The git commit timestamps reveal the dramatic impact of approval requirements:

### Agent 1 Approval Pattern
- **First session** (23:33-23:50): 2 commits in 17 minutes
  - Marked plan complete
  - Added auto-save feature
  - **Hit approval wall at 23:50**
- **Approval wait**: 12h 24m (overnight)
- **Second session** (12:14-12:31): Burst of 12 commits in 17 minutes!
  - Agent was ready to work, just needed approval
  - Rapid-fire commits once unblocked
- **Another approval wait**: 3h 42m
- **Final session** (16:14-16:17): 4 commits in 3 minutes

**Pattern**: Short bursts of rapid activity separated by approval waits

### Agent 2 Approval Pattern
- **Single continuous session** (23:33-00:17): 13 commits in 43 minutes
- **No significant gaps** (longest pause 20 minutes)
- **Conclusion**: Had auto-approval or sufficient pre-approved tools

### Agent 3 Approval Pattern
- **First session** (23:37-00:05): 4 commits in 28 minutes
  - **Hit approval wall at 00:05**
- **Approval wait**: 11h 52m (overnight)
- **Second session** (11:57-12:11): 6 commits in 14 minutes
  - Rapid progress once approved
  - **Hit another approval wall at 12:11**
- **Approval wait**: 4h 2m
- **Third session** (16:13-16:41): 7 commits in 28 minutes

**Pattern**: Similar to Agent 1 - rapid work when approved, long waits

### Key Insight

**Active development time**:
- Agent 1: ~37 minutes of actual work (2 + 17 + 3 + 15 min sessions)
- Agent 2: 43 minutes of continuous work
- Agent 3: ~70 minutes of actual work (28 + 14 + 28 min sessions)

All agents were equally productive when actively working! The 17-hour "duration" for Agents 1 & 3 is misleading - they spent <1 hour actually working, the rest was approval wait time.

## 9. Plan.md Evolution

All agents updated plan.md throughout development to track progress:

**Agent 1**: 18 plan.md commits (every commit touched plan.md!)
- Marked items as complete progressively
- Every test and feature triggered plan update

**Agent 2**: 12 plan.md commits (92% of commits)
- Similar pattern to Agent 1
- Two "tidy" commits at end marked multiple items at once

**Agent 3**: 15 plan.md commits (88% of commits)
- Slightly fewer plan updates
- Combined some updates

All agents were diligent about tracking progress in plan.md, showing good project management discipline.

## 10. Summary & Key Findings

### Development Efficiency (When Actually Working)

| Metric | Agent 1 | Agent 2 | Agent 3 |
|--------|---------|---------|---------|
| **Active Work Time** | ~37 min | 43 min | ~70 min |
| **Commits During Active Time** | 18 | 13 | 17 |
| **Active Commits/Hour** | ~29 | 18 | ~15 |
| **Approval Blocks** | 2+ | 0 | 2+ |

**Corrected Analysis**: When accounting for approval waits:
- Agent 1 was actually fastest at ~29 commits/hour during active work
- Agent 2 completed in one session (18/hour) with no blocks
- Agent 3 took longest active time (~70 min) but got blocked twice

### TDD Discipline Winners

1. **Best TDD Signals**: Agent 2 (explicit `[RED]` tag)
2. **Clearest Flow**: Agent 2 (continuous Red-Green-Refactor)
3. **Most Architectural**: Agent 3 (clear service layer separation)

### Most Efficient

**By Wall-Clock Time**: Agent 2 (43 minutes total)
**By Active Work**: Agent 1 (37 minutes when working)
**By Quality**: Need to analyze code (Phase 3)

### Critical Insight

**The 17-hour duration is entirely explained by approval waits, not development time.**

Agent 2's "speed" advantage was not superior development velocity, but rather:
1. Having appropriate tool approvals pre-configured
2. Avoiding approval blocks that paused Agents 1 & 3
3. Completing in single uninterrupted session

All three agents were similarly productive during active work periods. The experiment inadvertently measured **approval policy impact** more than **agent capability**.

---

**Next**: Phase 3 will analyze code quality to determine if the different approaches led to implementation quality differences.

