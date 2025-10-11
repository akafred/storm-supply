# Architecture Decision Records

This directory contains Architecture Decision Records (ADRs) using Michael Nygard's brief format.

## Index

- [ADR-0001](0001-use-architecture-decision-records.md) - Use Architecture Decision Records
- [ADR-0002](0002-use-minimal-viable-vue-3-toolchain.md) - Use Minimal Viable Vue 3 Toolchain
- [ADR-0003](0003-use-tdd-guard-for-test-enforcement.md) - Use TDD Guard for Test Enforcement
- [ADR-0004](0004-manual-e2e-orchestration-with-unit-tdd.md) - Manual E2E Orchestration with Unit TDD
- [ADR-0005](0005-operationalize-kent-beck-tdd-workflow.md) - Operationalize Kent Beck's TDD + Tidy First Workflow
- [ADR-0006](0006-use-google-cloud-run-for-hosting.md) - Use Google Cloud Run for Hosting
- [ADR-0007](0007-use-turso-for-database-persistence.md) - Use Turso for Database Persistence
- [ADR-0008](0008-use-pulumi-for-infrastructure-as-code.md) - Use Pulumi for Infrastructure as Code
- [ADR-0009](0009-use-firestore-for-document-storage.md) - Use Firestore for Document Storage
- [ADR-0010](0010-use-google-adsense-for-initial-monetization.md) - Use Google AdSense for Initial Monetization
- [ADR-0011](0011-use-google-cloud-storage-for-file-storage.md) - Use Google Cloud Storage for File/Blob Storage
- [ADR-0012](0012-use-google-adsense-consent-management-for-cookie-compliance.md) - Use Google AdSense Consent Management for Cookie Compliance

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