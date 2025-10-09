# Architecture Decision Records

This directory contains Architecture Decision Records (ADRs) using Michael Nygard's brief format.

## Index

- [ADR-0001](0001-use-architecture-decision-records.md) - Use Architecture Decision Records
- [ADR-0002](0002-use-minimal-viable-vue-3-toolchain.md) - Use Minimal Viable Vue 3 Toolchain
- [ADR-0003](0003-use-tdd-guard-for-test-enforcement.md) - Use TDD Guard for Test Enforcement
- [ADR-0004](0004-manual-e2e-orchestration-with-unit-tdd.md) - Manual E2E Orchestration with Unit TDD
- [ADR-0005](0005-operationalize-kent-beck-tdd-workflow.md) - Operationalize Kent Beck's TDD + Tidy First Workflow

## Format

Each ADR follows this structure:
- **Status:** Accepted | Superseded | Deprecated
- **Context:** The situation and problem
- **Decision:** What we decided to do
- **Consequences:** Positive and negative impacts

## Important Rules

**ADRs are immutable.** Once written, the content should not be changed (except for typos). If a decision changes:

1. Create a new ADR documenting the new decision
2. Update the old ADR's status to: `**Status:** Superseded by ADR-NNNN`
3. Reference the old ADR in the new one's context

This preserves the historical record of why decisions were made and changed.