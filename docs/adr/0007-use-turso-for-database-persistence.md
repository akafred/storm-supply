# 7. Use Turso for Database Persistence

**Status:** Proposed

## Context

Cloud Run containers are ephemeral (see ADR-0006), requiring external persistence. We need a database solution with:
- Low cost when idle (pay-per-use or generous free tier)
- Simple integration with Cloud Run
- Suitable for multiple small applications
- Good developer experience

### Alternatives Considered

**Google Cloud SQL:**
- Managed PostgreSQL/MySQL
- Minimum ~$7/month for smallest instance
- **Cannot scale to zero** - always running
- Over-provisioned for small apps

**Firestore:**
- NoSQL, genuinely serverless
- 50K reads/20K writes free daily
- Pay per operation after that
- Document model may not fit all use cases

**Supabase:**
- PostgreSQL with free tier (500MB database, 2GB bandwidth)
- **Only 2 projects on free tier** - limiting for multiple apps
- Projects pause after 1 week inactivity
- External to GCP (adds network hop)
- Slower edge performance (~2600ms for 5 queries vs Turso's ~130ms)
- Real-time subscriptions and auth included

**PlanetScale:**
- MySQL-compatible serverless database (PostgreSQL in preview 2025)
- **No free tier** (removed March 2024) - starts at $39/month
- Branching workflow for schema changes
- 11 regions vs Turso's 26
- Better latency than Supabase (~250ms) but slower than Turso
- No foreign keys support (coming soon)

**Turso:**
- SQLite-compatible edge database
- Free tier: 500 databases, 9GB total storage
- Low latency (edge deployment)
- Familiar SQL interface
- SQLite compatibility for local development

## Decision

We will use **Turso** as our primary database solution.

Turso provides:
- **Generous free tier:** 500 databases, 9GB storage
- **SQLite compatibility:** Familiar SQL, easy local development with SQLite
- **Edge deployment:** Low latency from multiple locations
- **True serverless:** Pay only for what you use
- **Multiple databases:** Can provision separate DB per app easily

### Security

- **HTTPS/WSS by default** - all traffic TLS encrypted
- **Auth tokens** embedded in connection URLs
- Tokens stored in **Google Secret Manager**
- No private networking option (relies on internet + TLS)

### Architecture Pattern

Cloud Run connects to Turso on each request:
- No persistent connections needed
- **Connection pooling:** Most Turso SDKs use short-lived HTTPS tunnels (new TLS handshake per request)
- At Cloud Run default concurrency (80), this means 80 parallel TLS handshakes under load
- **Latency impact:** ~50-100ms TLS overhead per cold connection
- May need custom pooling layer or HTTP/2 connection reuse to optimize

### Durability & Backup

**Critical unknowns:**
- Point-in-time recovery (PITR) capabilities not documented
- Backup retention SLAs unknown
- Snapshot export mechanism unclear
- **Need to validate** before storing production customer data

## Consequences

**Positive:**
- Extremely low cost for small applications
- SQLite compatibility enables easy local development
- Edge deployment provides good latency
- Can provision many databases cheaply (one per app)
- Familiar SQL interface

**Negative:**
- No private networking to GCP (traffic over internet)
- **TLS handshake per request** - most SDKs don't maintain persistent connections
- **Durability/backup story unclear** - PITR, retention SLAs, export mechanisms not validated
- SQLite limitations (no stored procedures, limited concurrent writes)
- Relatively new product (less mature than alternatives)
- Token rotation requires manual process
- May need to migrate to PostgreSQL for complex relational needs

## Open Questions

- [ ] **What are Turso's PITR, backup retention, and snapshot export capabilities?** (blocking for production)
- [ ] **How do we implement connection pooling?** Custom layer or rely on HTTP/2 keep-alive?
- [ ] What's the measured TLS handshake overhead impact at Cloud Run concurrency=80?
- [ ] What's our token rotation strategy?
- [ ] Should we use one Turso database per application or shared databases?
- [ ] How do we handle database migrations? (schema versioning)
- [ ] What's acceptable write concurrency for our use cases?
- [ ] Should we plan for PlanetScale/Supabase migration path for apps that outgrow SQLite?
- [ ] How do we handle multi-region data locality requirements?