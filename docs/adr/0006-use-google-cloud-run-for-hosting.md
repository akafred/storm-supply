A# 6. Use Google Cloud Run for Hosting

**Status:** Proposed

## Context

We have multiple small applications to deploy with the following requirements:
- Minimal cost when not in use (running but no load)
- True scale-to-zero capability (zero running instances = zero cost)
- Support for containerized applications
- Pay only for actual compute time during request handling

### Alternatives Considered

**AWS Lambda:**
- 1M requests free/month, 3GB-seconds free compute monthly
- Pay only for compute time used
- Cold starts exist
- Best for event-driven/cron workloads

**Google Cloud Run:**
- 2M requests free/month
- Scales to zero, bills per 100ms of CPU time
- Better for containerized apps than Lambda
- Flexible for HTTP APIs

**Fly.io:**
- Machines auto-stop when idle, restart on request (~300ms wake)
- Free tier: 3 shared-cpu-1x VMs with 256MB RAM
- WebSocket advantages: no timeout limit, true sticky sessions, local storage
- **Scale-to-zero limitation:** WebSocket connections prevent auto-stop (billed while open, same as Cloud Run)

**Railway:**
- $5/month includes $5 usage credit
- Apps sleep after inactivity (~5 second wake time)
- Good for multiple small full-stack apps

**Render:**
- Free tier spins down after 15 minutes inactivity
- Slow cold starts (30+ seconds)

**Edge platforms (Vercel, Netlify, Cloudflare Workers):**
- Request limits become expensive at scale
- Optimized for edge functions, not general applications

## Decision

We will use **Google Cloud Run** as our primary hosting platform.

Cloud Run provides:
- Genuine scale-to-zero compute cost (no idle instances)
- Docker container support for maximum flexibility
- Stateless HTTP API optimization (our primary use case)
- Generous free tier (2M requests/month)
- Reasonable cold start times (1-10 seconds)
- Per-100ms billing granularity

Cloud Run containers are ephemeral, requiring external persistence (see ADR-0007 for database choice).

### Known Constraints

**Network egress costs:**
- External database traffic (e.g., Turso) incurs internet egress at ~$0.12/GB
- Can dominate compute costs for database-heavy APIs
- First 1GB/month free (North America), minimal thereafter
- Need to monitor egress and optimize query patterns

**WebSocket/persistent connection limitations:**
- **WebSockets ARE supported** (GA since 2024), but with constraints:
- **60-minute maximum timeout** (default 5 minutes) - connections forcibly closed
- **No scale-to-zero while connected** - open WebSocket connections keep instances active and billed
- **Best-effort session affinity** - connections may hit different instances (need external state sync)
- **Use Fly.io instead for:** long-lived connections (>60min hours/days), true sticky sessions, local storage needs
- **Both Cloud Run and Fly.io bill for active WebSocket connections** - neither truly scales to zero with open connections

### HTTPS/TLS

**Default run.app domains:**
- Every Cloud Run service gets automatic HTTPS URL: `https://service-abc123.region.run.app`
- **TLS certificate auto-provisioned** by Google (Let's Encrypt)
- **HTTPS-only enforced** via HSTS (browsers auto-upgrade)
- **Free, automatic renewal** - zero configuration

**Custom domains (three options):**

1. **Direct Domain Mapping (simplest, free):**
   - Map custom domain directly to Cloud Run
   - Google-managed TLS certificate auto-provisioned (~15min-24hrs)
   - Free, automatic renewal
   - Limitations: cannot use own certificate, no wildcard support, max 15 certs/project, cannot disable TLS 1.0/1.1

2. **Cloud Load Balancer (+$18/month):**
   - More control: use own certificates, enforce TLS 1.2+, wildcard support
   - Additional cost: ~$18/month + traffic
   - More complex setup

3. **Firebase Hosting (for frontend apps):**
   - Good for SPAs with Cloud Run backend APIs
   - Google-managed certificates, can enforce TLS 1.2+

**Recommendation:** Start with run.app domains (free, automatic), add custom domains via direct mapping when needed.

### Security

Communication with external services:
- Database credentials stored in **Google Secret Manager**
- Cloud Run service account granted `secretmanager.secretAccessor` role
- Environment variables injected from Secret Manager at runtime
- All external communication over TLS

## Consequences

**Positive:**
- Zero cost during idle periods
- Flexible deployment model (any Dockerized app)
- Suitable for multiple small applications
- Simple stateless compute architecture
- Good developer experience
- **Automatic HTTPS** - free TLS certificates, zero configuration

**Negative:**
- Cold starts (1-10 seconds) may impact UX for first request after idle period
- **Network egress costs** - external DB traffic at $0.12/GB can exceed compute costs
- **WebSocket limitations** - 60-minute timeout, no scale-to-zero while connected, no sticky sessions
- **WebSocket billing** - open connections keep instances active even if idle (kills cost advantage)
- Requires external persistence layer (adds complexity)
- State management requires careful design (no local filesystem persistence)
- Must design for ephemeral containers

## Open Questions

- [ ] What is acceptable cold start latency for our use cases?
- [ ] Should we pre-warm instances for critical applications?
- [ ] What monitoring/alerting strategy do we need for scale-to-zero apps?
- [ ] How do we handle database connection pooling with ephemeral containers?
- [ ] **What's our egress cost threshold before considering GCP-native databases?** (Cloud SQL, Firestore)
- [ ] **Which applications need WebSockets?** Can they tolerate 60-min timeout + reconnect logic?
- [ ] **For WebSocket apps:** Understand that both Cloud Run and Fly.io bill for active connections
- [ ] **Choose Fly.io if:** connections last >60min, need sticky sessions, or require local storage
- [ ] **Choose Cloud Run if:** connections <60min with reconnect tolerance acceptable
- [ ] Do we need multi-region deployment, or is single-region sufficient initially?
- [ ] Should we model cost for database-heavy APIs (compute vs egress breakdown)?
- [ ] **Custom domain strategy:** Start with run.app domains, or use direct mapping from day one?
- [ ] **TLS 1.2+ requirement:** Do we need to enforce TLS 1.2+ (requires Load Balancer at $18/month)?
- [ ] How many custom domains do we anticipate? (max 15 certs with direct mapping)