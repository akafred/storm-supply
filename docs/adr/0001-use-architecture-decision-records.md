# 1. Use Architecture Decision Records

**Status:** Accepted

## Context

We need to document architectural and technical decisions in a way that:
- Captures the reasoning behind choices
- Is accessible to both humans and AI assistants
- Remains lightweight and doesn't slow down development
- Provides historical context for future changes

## Decision

We will use Architecture Decision Records (ADRs) in Michael Nygard's brief format to document significant decisions.

ADRs will:
- Be stored in `docs/adr/`
- Use format `NNNN-title-with-dashes.md`
- Include: Status, Context, Decision, Consequences
- Be kept brief and focused
- Be committed to version control

## Consequences

**Positive:**
- Decisions are documented with their rationale
- New team members (including AI) can understand why choices were made
- Historical record prevents re-litigation of settled decisions
- Lightweight format reduces documentation overhead

**Negative:**
- Requires discipline to maintain
- Another artifact to keep updated
