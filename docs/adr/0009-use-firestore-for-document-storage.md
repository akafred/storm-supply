# 9. Use Firestore for Document Storage

**Status:** Proposed

## Context

While Turso (ADR-0007) provides SQLite-compatible relational storage, some use cases benefit from document-oriented databases:
- Flexible/evolving schemas
- Nested/hierarchical data structures
- Real-time data synchronization
- Audit logs and event streams
- User preferences and settings
- Semi-structured data

### Alternatives Considered

**Use Turso for everything:**
- Store JSON in SQLite columns
- Loses query capabilities on nested data
- No real-time subscriptions
- Forces relational model on non-relational data

**MongoDB Atlas:**
- Mature document database
- Generous free tier (512MB storage)
- External service (network hop from GCP)
- More complex than needed for small apps

**DynamoDB:**
- AWS service (not GCP-aligned)
- Serverless, pay-per-use
- Steeper learning curve
- Multi-cloud complexity

**Firestore:**
- Native GCP service
- Document-oriented NoSQL
- 50K reads/20K writes free daily
- Real-time subscriptions built-in
- Good local development story (emulator)
- Tight integration with Cloud Run

## Decision

We will use **Firestore** for document-oriented storage alongside Turso.

**Use Turso for:**
- Relational data with foreign keys
- Complex queries with JOINs
- Structured schemas (users, orders, inventory, etc.)

**Use Firestore for:**
- Flexible/evolving schemas
- Nested documents (user preferences, configurations)
- Audit logs and event streams
- Real-time data requirements
- Semi-structured data

### Local Development

Firestore provides Firebase Local Emulator Suite:
- In-memory emulator (no cloud connection)
- Set `FIRESTORE_EMULATOR_HOST` environment variable
- Same client code works locally and production
- Requires Java 21+ (2025 requirement)

### Architecture Pattern

Applications may use both databases:
- Firestore for documents/flexible data
- Turso for relational data
- Choose based on data model fit, not tool preference

### Governance Model (REQUIRED)

**Missing:** Clear decision criteria for when to use which database. Without governance:
- Teams cannot confidently choose where new entities belong
- Data sprawl across both systems
- Inconsistent patterns emerge

**Need to define:**
- Domain ownership (which team owns which collections/tables)
- Synchronization patterns (if data spans both)
- Migration guidance (when to move data between systems)

## Consequences

**Positive:**
- Right tool for the job (relational vs. document)
- Real-time subscriptions where needed
- Flexible schemas for evolving data models
- Generous free tier (50K reads, 20K writes daily)
- Good local development with emulator
- Native GCP integration

**Negative:**
- **Two databases to manage** - increased operational complexity
- **Two data models** - team must understand both SQL and NoSQL
- **Data consistency challenges** - transactions don't span Turso + Firestore
- **No governance defined** - decision criteria, domain ownership, sync patterns missing
- **Risk of data sprawl** - without guardrails, unclear where entities belong
- **Learning curve** - Firestore query model differs from SQL
- **Emulator vs. real DB** - local Firestore emulator is not identical to production
- **Cost monitoring** - need to track usage across two services

## Open Questions

- [ ] **When should we choose Firestore over Turso?** (blocking: need decision tree/criteria)
- [ ] **What's our domain ownership model?** (which team/app owns which collections/tables)
- [ ] **How do we handle data that spans both databases?** (synchronization design, saga pattern)
- [ ] **Should we default to Turso-only** and add Firestore per-app only when justified?
- [ ] What's our Firestore schema design convention? (collection naming, nesting depth)
- [ ] Should we create shared Firestore client utilities?
- [ ] How do we test code that uses both databases?
- [ ] What's our backup strategy for Firestore? (export/import process)
- [ ] What migration guidance exists for moving data between systems?
