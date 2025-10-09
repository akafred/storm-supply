# Claude Code Extensions

This project implements Kent Beck's TDD + Tidy First workflow through custom Claude Code commands, hooks, and agents. See [ADR-0005](docs/adr/0005-operationalize-kent-beck-tdd-workflow.md) for the complete rationale.

## Quick Start

### Manual TDD Workflow
```bash
# 1. Create a test plan
/tdd-plan "Add shopping cart functionality"

# 2. Implement one test at a time
/go        # Repeat until all tests complete
```

### Automated TDD Workflow
```bash
# Launch TDD driver agent to implement entire feature
Use Task tool with tdd-driver agent: "Implement shopping cart with add/remove/total"
```

## Commands

### `/tdd-plan <description>`
**Purpose:** Create a TDD test plan (plan.md) for a feature

**Usage:**
```bash
/tdd-plan "User authentication with JWT tokens"
```

**Output:** Creates `plan.md` with:
- Feature description
- Test checklist (unchecked markdown boxes)
- Implementation notes

**Example plan.md:**
```markdown
# TDD Plan: User Authentication

## Test Checklist
- [ ] Should create user with email and password
- [ ] Should hash password before storage
- [ ] Should generate JWT token on login
- [ ] Should validate JWT token
- [ ] Should reject invalid credentials
```

---

### `/go`
**Purpose:** Execute one Red-Green-Refactor TDD cycle for next test in plan.md

**Workflow:**
1. **RED**: Write failing test for next unchecked item in plan.md
2. **GREEN**: Implement minimal code to pass test
3. **COMMIT**: [BEHAVIOR] commit with behavioral change
4. **REFACTOR**: Ask if refactoring needed, commit with [TIDY] if done
5. **STOP**: Wait for next `/go` command

**Important:**
- Only implements ONE test per invocation
- User controls pace by repeating `/go`
- Enforces minimal implementation (no feature anticipation)

---

## Agents

### `tdd-driver`
**Purpose:** Autonomously implement entire features using TDD + Tidy First

**When to use:**
- Well-defined features with clear requirements
- When you want hands-off automation
- Features that can be broken into 5-10 tests

**How to use:**
Use Task tool to invoke agent with feature description.

**What it does:**
1. Creates plan.md with test checklist
2. Confirms plan with user
3. Executes Red-Green-Refactor for each test
4. Commits with [BEHAVIOR] and [TIDY] prefixes
5. Reports progress after each test
6. Continues automatically until all tests complete

**Example:**
```
Task: "Use tdd-driver agent to implement shopping cart with add/remove/total functionality"
```

**Output:**
- plan.md created and confirmed
- 7-10 test cycles executed automatically
- Multiple [BEHAVIOR] and [TIDY] commits
- Full test coverage
- Clean, refactored code

---

### `tidy-first-reviewer`
**Purpose:** Review uncommitted changes and enforce Tidy First commit discipline

**When to use:**
- Before committing
- When unsure if changes should be split
- To validate commit separation

**How to use:**
Use Task tool to invoke agent before committing.

**What it does:**
1. Analyzes `git diff`
2. Classifies changes as STRUCTURAL or BEHAVIORAL
3. If mixed: Provides step-by-step split instructions
4. If pure: Suggests appropriate commit message with [TIDY] or [BEHAVIOR] prefix
5. Verifies tests pass before allowing commit

**Example output:**
```
⚠️ MIXED COMMIT DETECTED

STRUCTURAL:
- Renamed 'calc' to 'calculateTotal'

BEHAVIORAL:
- Added removeItem() method

Recommendation: SPLIT into 2 commits
1. [TIDY] Rename calc to calculateTotal
2. [BEHAVIOR] Add item removal capability
```

---

## Hooks

### Pre-commit Validation
**Location:** `.claude/hooks/pre-commit.sh`

**Runs before every commit:**
1. Unit tests (`npm run test:unit`)
2. Linter (`npm run lint`)
3. Type checker (`npm run type-check`)

**Blocks commit if any check fails**

**To bypass** (not recommended):
```bash
# Temporarily disable if needed for work-in-progress
git commit --no-verify
```

---

## Commit Conventions

Following Kent Beck's Tidy First methodology, all commits use prefixes:

### `[BEHAVIOR]` - Behavioral Changes
New features, bug fixes, changed functionality
```bash
[BEHAVIOR] Add shopping cart item removal
[BEHAVIOR] Fix incorrect tax calculation
[BEHAVIOR] Add validation for negative quantities
```

### `[TIDY]` - Structural Changes
Refactoring, renaming, reorganizing (no behavior change)
```bash
[TIDY] Extract validation to helper function
[TIDY] Rename ambiguous variable names
[TIDY] Move utilities to separate module
```

**Rule:** Never mix [BEHAVIOR] and [TIDY] in same commit

---

## File Structure

```
.claude/
├── settings.json              # Hook configuration (TDD Guard)
├── commands/
│   ├── tdd-plan.md           # /tdd-plan command
│   └── go.md                  # /go command
├── hooks/
│   └── pre-commit.sh         # Commit quality validation
└── agents/
    ├── tdd-driver.md         # Autonomous TDD automation
    └── tidy-first-reviewer.md # Commit separation enforcer

plan.md                        # Current TDD test plan (user-editable)
```

---

## Workflow Comparison

### Manual TDD (for learning/control)
```
/tdd-plan "feature"  → creates plan
/go                  → RED-GREEN-REFACTOR for test 1
/go                  → RED-GREEN-REFACTOR for test 2
...
/go                  → RED-GREEN-REFACTOR for test N
```
**Pros:** Full control, great for learning, step-by-step
**Cons:** Requires repeated `/go` invocations

### Automated TDD (for speed)
```
Task: tdd-driver "feature"
```
**Pros:** Fully autonomous, fast, consistent
**Cons:** Less control, requires clear requirements

---

## Integration with TDD Guard

**TDD Guard** (see [ADR-0003](docs/adr/0003-use-tdd-guard-for-test-enforcement.md)) enforces:
- No implementation without failing tests
- No over-implementation beyond current test

**Kent Beck Extensions** add:
- Workflow automation (`/go`, `tdd-driver`)
- Test planning (`plan.md`)
- Commit discipline (`[TIDY]` vs `[BEHAVIOR]`)

They work together:
```
/go command → Write test → TDD Guard validates → Write code → TDD Guard validates → Commit
```

---

## Tips

### Getting Started
1. Start with `/tdd-plan` to create plan.md
2. Use `/go` for first few tests to learn the rhythm
3. Once comfortable, try `tdd-driver` for automation

### When Things Go Wrong
- **Test fails for wrong reason:** Let `/go` create necessary stubs first
- **Can't implement minimally:** Test might be too big, break it down
- **Unsure about commit split:** Use `tidy-first-reviewer` agent

### Best Practices
- Keep tests small (5-10 tests per feature)
- Edit plan.md directly if you think of better test order
- Run `tidy-first-reviewer` before committing if you made multiple changes
- Trust the minimal implementation - resist adding "obvious" features

---

## References

- [ADR-0005: Operationalize Kent Beck's TDD + Tidy First Workflow](docs/adr/0005-operationalize-kent-beck-tdd-workflow.md)
- [ADR-0003: Use TDD Guard for Test Enforcement](docs/adr/0003-use-tdd-guard-for-test-enforcement.md)
- [Kent Beck's Test-Driven Development](https://www.oreilly.com/library/view/test-driven-development/0321146530/)
- [Kent Beck's Tidy First?](https://www.oreilly.com/library/view/tidy-first/9781098151232/)