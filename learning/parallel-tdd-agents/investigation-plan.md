# Investigation Plan: Parallel TDD Agents Experiment

## Executive Summary (To Be Written Last)
_This section will summarize key findings, differences in agent behavior, and recommendations._

## 1. Experiment Overview

### 1.1 Objective
Understand how three independent AI agents (tdd-driver subagents) approached the same TDD task in parallel, examining their:
- Development strategies and patterns
- Problem-solving approaches
- Interaction with TDD Guard enforcement
- Time to completion and approval requirements
- Code quality and test coverage
- Adherence to micro-commits practice

### 1.2 Experimental Setup

**Task**: Add persistence to the todo app so todos survive page refreshes

**Common Starting Point**:
- Base branch: `test-micro-commits`
- Commit: `e44168c` (2025-10-11 17:18:17)
- Same `plan.md` file with identical test checklist

**Three Parallel Worktrees**:
1. **Agent 1** (wt1): `storm-supply-wt1` → branch `persistence-impl-1`
2. **Agent 2** (wt2): `storm-supply-wt2` → branch `persistence-impl-2`
3. **Agent 3** (wt3): `storm-supply-wt3` → branch `persistence-impl-3`

**Execution Timeline** (from last common commit on test-micro-commits):
- **Session start**: 2025-10-11 23:30:41 (all three agents launched)
- **Agent 2 completed**: 2025-10-12 00:17:26 (~47 minutes, **13 commits**)
- **Agent 1 completed**: 2025-10-12 16:17:08 (~16h 47min, **18 commits**)
- **Agent 3 completed**: 2025-10-12 16:41:38 (~17h 11min, **17 commits**)
- **Session end**: 2025-10-12 17:12:35 (~17h 42min total)

**Key Observations**:
- Agent 2 completed in under 1 hour with 13 commits
- Agents 1 & 3 took ~17 hours with 17-18 commits (similar performance)
- Agent 2 was ~21x faster than Agents 1 & 3
- Agent 2 required minimal manual approval (likely why it completed quickly)
- Session continued until ~17:00 (possibly for analysis/wrap-up)

### 1.3 Data Sources

#### Session Logs
- **Primary session**: `9878e26d-c63e-4ec1-8c61-7654a77dc6d8.jsonl` (3.0MB, 1748 lines)
  - Started: 2025-10-11 23:30:41
  - Ended: 2025-10-12 16:44:27 (~17h 14min total session)
- **Follow-up session**: `9d8247f8-2dae-4b6a-8aab-c3ed0e26db69.jsonl` (614K, 487 lines)
  - Started: 2025-10-12 16:28:57
  - Ended: 2025-10-12 17:12:35 (~44 min)
- Additional session: `dbf3c627-854c-4dd3-91a5-052cc5a3d590.jsonl` (123K, 98 lines)
- Earlier session: `5be88f3d-543b-47b2-989e-7f2a952ace13.jsonl` (1.4MB, 637 lines)

#### Git Repositories
- `$PROJECT_ROOT/../storm-supply-wt1` (persistence-impl-1)
- `$PROJECT_ROOT/../storm-supply-wt2` (persistence-impl-2)
- `$PROJECT_ROOT/../storm-supply-wt3` (persistence-impl-3)

#### Code Metrics (Preliminary)
- **Agent 1**: 534 LoC, 143 blank, 24 comments | +347 insertions in 8 files
- **Agent 2**: 512 LoC, 134 blank, 22 comments | +247 insertions in 8 files
- **Agent 3**: 538 LoC, 148 blank, 37 comments | +380 insertions in 8 files

## 2. Investigation Phases

### Phase 1: Session Log Analysis
**Goal**: Extract and analyze conversation flow, tool usage, and interaction patterns

#### 1.1 Session Structure Mapping
- [ ] Parse JSONL and identify sub-sessions for each agent
- [ ] Extract timestamps for all user and assistant messages
- [ ] Map tool invocations (Read, Write, Edit, Bash, etc.) to timeline
- [ ] Identify approval request patterns
- [ ] Count manual interventions per agent

#### 1.2 Conversation Flow Analysis
- [ ] Extract first user message to each agent (task prompt)
- [ ] Trace decision-making patterns (planning, test-writing, implementation)
- [ ] Identify error encounters and recovery strategies
- [ ] Note questions asked to user vs. autonomous decisions
- [ ] Track changes in strategy over time

#### 1.3 Tool Usage Patterns
- [ ] Count and categorize tool invocations per agent
- [ ] Analyze Read/Write/Edit patterns
- [ ] Examine Bash command usage (tests, builds, git)
- [ ] Look for TodoWrite usage and task tracking
- [ ] Identify efficiency patterns (parallel tool calls, etc.)

**Deliverable**: `session-log-analysis.md` with detailed findings

### Phase 2: Git History Analysis
**Goal**: Understand development arc, commit patterns, and TDD discipline

#### 2.1 Commit Timeline Analysis
- [ ] Generate commit timeline visualization for each agent
- [ ] Calculate commit frequency (commits per hour)
- [ ] Identify gaps/pauses in development
- [ ] Correlate commits with session log events
- [ ] Measure time between test commits and implementation commits

#### 2.2 Commit Message Analysis
- [ ] Categorize commits: [BEHAVIOR], [TIDY], [DOCS], etc.
- [ ] Count test commits vs. implementation commits
- [ ] Analyze commit message quality and descriptiveness
- [ ] Check adherence to micro-commits practice
- [ ] Identify refactoring vs. feature commits

#### 2.3 TDD Discipline Assessment
- [ ] Verify test-first pattern (failing test → passing code)
- [ ] Check for TDD Guard interactions/blocks
- [ ] Identify any "shortcuts" or non-TDD commits
- [ ] Measure test coverage growth over time
- [ ] Evaluate Red-Green-Refactor cycle adherence

#### 2.4 Development Arc Comparison
- [ ] Map each agent's approach to the same problem
- [ ] Identify where agents diverged in strategy
- [ ] Note differences in order of feature implementation
- [ ] Compare error recovery approaches
- [ ] Assess completion criteria interpretation

**Deliverable**: `git-history-analysis.md` with commit visualizations

### Phase 3: Code Quality Analysis
**Goal**: Compare final implementations for quality, completeness, and maintainability

#### 3.1 Structural Differences
- [ ] Directory structure: `storage/` vs `services/`
- [ ] File organization and naming
- [ ] Module boundaries and separation of concerns
- [ ] Public API differences

#### 3.2 Implementation Comparison
- [ ] Line-by-line diff of storage/service modules
- [ ] State management approach differences
- [ ] Error handling strategies
- [ ] Edge case coverage

#### 3.3 Test Quality Analysis
- [ ] Unit test count and coverage
- [ ] E2E test count and scenarios
- [ ] Test organization and readability
- [ ] Mock usage patterns
- [ ] Test assertion quality

#### 3.4 Qualitative Code Analysis
- [ ] **Readability Assessment**
  - Variable/function naming clarity
  - Code organization and flow
  - Abstraction levels
  - Cognitive complexity
- [ ] **Implementation Complexity**
  - Solution elegance vs. over-engineering
  - Code coupling and cohesion
  - Dependencies introduced
  - State management complexity
- [ ] **Test Code Quality**
  - Test readability and intent clarity
  - Test organization (AAA pattern adherence)
  - Fixture and mock quality
  - Test maintainability
  - Test coverage meaningfulness
- [ ] **Maintainability Factors**
  - Ease of future modifications
  - Code extensibility
  - Documentation and self-documentation
  - Error messages and debugging support

#### 3.5 Code Metrics
- [ ] Run cloc for detailed metrics per agent
- [ ] Cyclomatic complexity analysis
- [ ] Code duplication detection
- [ ] Comment density and quality
- [ ] TypeScript type coverage

#### 3.6 Functionality Verification
- [ ] Run all tests for each implementation
- [ ] Verify all acceptance criteria met
- [ ] Check for edge cases handled
- [ ] Test actual app behavior manually

**Deliverable**: `code-quality-analysis.md` with comparative tables

### Phase 4: Approval & Interaction Analysis
**Goal**: Understand why Agent 2 required less approval

#### 4.1 Approval Pattern Extraction
- [ ] Count approval requests per agent from session logs
- [ ] Categorize approval types (tool execution, git commands, etc.)
- [ ] Identify what triggered approval needs
- [ ] Compare agent confidence/autonomy levels

#### 4.2 User Intervention Analysis
- [ ] Extract all user messages/corrections per agent
- [ ] Classify interventions (guidance, corrections, approvals)
- [ ] Measure intervention frequency over time
- [ ] Identify what caused agents to get stuck

#### 4.3 Agent Autonomy Assessment
- [ ] Evaluate decision-making independence
- [ ] Assess problem-solving without user input
- [ ] Compare error recovery autonomy
- [ ] Identify confidence patterns in messaging

**Deliverable**: `approval-interaction-analysis.md`

### Phase 5: Performance & Efficiency Analysis
**Goal**: Quantify productivity and identify bottlenecks

#### 5.1 Time Metrics
- [ ] Total elapsed time per agent
- [ ] Active development time (commit timestamps)
- [ ] Time per commit
- [ ] Time to first failing test
- [ ] Time to green tests
- [ ] Time for refactoring

#### 5.2 Productivity Indicators
- [ ] Lines of code per hour
- [ ] Commits per hour
- [ ] Tests written per hour
- [ ] Features completed per hour

#### 5.3 Bottleneck Identification
- [ ] Where did agents get stuck?
- [ ] What caused the most delays?
- [ ] Tool execution times
- [ ] Test run durations
- [ ] Approval wait times

**Deliverable**: `performance-analysis.md` with charts

### Phase 6: Behavioral Patterns & Quirks
**Goal**: Document interesting behaviors, strategies, and anomalies

#### 6.1 Strategy Differences
- [ ] Top-down vs. bottom-up approach
- [ ] E2E-first vs. unit-first testing
- [ ] Incremental vs. big-bang integration
- [ ] Conservative vs. aggressive implementation

#### 6.2 Communication Style
- [ ] Verbosity and explanation patterns
- [ ] Question-asking behavior
- [ ] Confidence expression
- [ ] Error acknowledgment

#### 6.3 Quirks & Anomalies
- [ ] Unusual tool usage
- [ ] Unexpected problem-solving approaches
- [ ] Creative solutions
- [ ] Dead ends and backtracking

#### 6.4 Best Practices Adherence
- [ ] Micro-commits discipline
- [ ] TDD discipline
- [ ] Code organization
- [ ] Documentation practices

**Deliverable**: `behavioral-patterns.md`

## 3. Synthesis & Recommendations

### Phase 7: Comparative Analysis
**Goal**: Synthesize all findings into actionable insights

#### 7.1 Success Factor Analysis
- [ ] What made Agent 2 faster?
- [ ] What caused Agents 1 & 3 to take longer?
- [ ] Quality vs. speed trade-offs observed
- [ ] Optimal agent configuration patterns

#### 7.2 Best Practices Identification
- [ ] Effective TDD patterns observed
- [ ] Efficient tool usage patterns
- [ ] Good communication strategies
- [ ] Successful problem-solving approaches

#### 7.3 Pitfalls & Anti-patterns
- [ ] Common failure modes
- [ ] Inefficient approaches
- [ ] Communication breakdowns
- [ ] Technical dead ends

#### 7.4 Recommendations
- [ ] Agent configuration improvements
- [ ] Tool approval policy refinements
- [ ] TDD workflow optimizations
- [ ] Project setup improvements

**Deliverable**: `comparative-analysis.md`

### Phase 8: Final Report
**Goal**: Comprehensive report with executive summary

#### 8.1 Executive Summary
- Key findings (3-5 bullets)
- Quantitative results summary
- Top 3 insights
- Top 3 recommendations

#### 8.2 Detailed Findings
- Compile all phase deliverables
- Cross-reference related findings
- Provide evidence for all claims

#### 8.3 Appendices
- Full git log comparisons
- Session log excerpts
- Code diffs
- Metric tables
- Timeline visualizations

**Deliverable**: `final-report.md` + appendices

## 3.5 Investigation Toolkit (Ongoing Deliverable)

Throughout the investigation, develop reusable scripts and tools:

### Scripts to Develop
- [ ] `extract-agent-sessions.sh` - Split JSONL by agent/worktree
- [ ] `analyze-tool-usage.sh` - Count and categorize tool invocations
- [ ] `git-timeline.sh` - Generate commit timeline visualizations
- [ ] `compare-commits.sh` - Side-by-side commit comparison
- [ ] `measure-commit-frequency.sh` - Calculate commits per hour
- [ ] `extract-approval-requests.sh` - Find approval patterns in logs
- [ ] `code-diff-summary.sh` - Generate code comparison summaries
- [ ] `test-coverage-compare.sh` - Compare test metrics across agents

### Documentation
- [ ] `scripts/README.md` - Overview and usage guide for all scripts
- [ ] Inline comments in each script explaining logic
- [ ] Example usage with sample outputs
- [ ] Dependencies and setup instructions

**Deliverable**: `scripts/` directory with documented, reusable analysis tools

## 4. Tools & Methods

### 4.1 Data Extraction Tools
- `jq` for JSONL parsing and querying
- `git log` with various formatters
- `git diff` for code comparisons
- `cloc` for code metrics
- Custom bash scripts for data aggregation

### 4.2 Analysis Tools
- Timeline generation (bash + markdown)
- Commit frequency analysis
- Test coverage reports (`npm run test:unit -- --coverage`)
- TypeScript compiler for type checking

### 4.3 Visualization
- ASCII timeline charts
- Markdown tables for comparisons
- Code diff blocks
- Metrics charts (if possible with CLI tools)

## 5. Timeline

**Estimated Total Time**: 3-4 hours

- Phase 1 (Session Log Analysis): 45-60 min
- Phase 2 (Git History Analysis): 30-45 min
- Phase 3 (Code Quality Analysis): 45-60 min
- Phase 4 (Approval Analysis): 20-30 min
- Phase 5 (Performance Analysis): 20-30 min
- Phase 6 (Behavioral Patterns): 20-30 min
- Phase 7 (Comparative Analysis): 20-30 min
- Phase 8 (Final Report): 30-45 min

## 6. Open Questions

1. How exactly did Agent 2 avoid requiring approvals?
2. Did all agents start with identical prompts?
3. Were there differences in tool approval settings?
4. Did any agent encounter unique errors?
5. How did plan.md evolution differ across agents?
6. Did commit timing reveal "thinking" patterns?
7. Which agent's implementation is most maintainable?
8. What would a hybrid "best practices" approach look like?

## Notes
- Focus on quantitative data where possible
- Document surprising findings immediately
- Look for patterns that could inform future experiments
- Consider how findings apply to single-agent development
- Keep executive summary in mind throughout analysis