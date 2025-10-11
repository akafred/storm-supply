I# 11. Use Google Cloud Storage for File/Blob Storage

**Status:** Proposed

## Context

Applications need to store and serve files such as:
- User uploads (images, documents, videos)
- Generated content (PDFs, exports)
- Static assets (if not served via CDN)
- Backups and archives

Cloud Run containers are ephemeral (ADR-0006), so we need external blob storage with:
- Low cost for small volumes
- Simple integration with Cloud Run
- Scalable for growth
- Good performance for serving files

### Alternatives Considered

**Google Cloud Storage:**
- Native GCP object storage
- 5GB free, $0.02/GB/month after
- $0.12/GB egress (to internet)
- Standard S3-compatible API
- Integrates directly with Cloud Run (same region)
- No scale-to-zero needed (pay per GB stored)

**Cloudflare R2:**
- S3-compatible object storage
- 10GB storage free
- **Zero egress fees** (major advantage)
- External service (network hop from Cloud Run)
- Good for public assets with high bandwidth

**Supabase Storage:**
- 1GB free storage
- **Uses 1 of your 2 free projects** - major limitation
- Built-in access control via PostgreSQL RLS
- Image transformations included
- Good for integrated auth + storage

**AWS S3:**
- Industry standard object storage
- 5GB free (first 12 months only)
- Multi-cloud complexity
- Higher egress costs than R2
- Not aligned with GCP stack

**Turso blob columns:**
- Store small files as SQLite blobs
- Not recommended for large files/images
- Increases database size
- No CDN integration
- Keeps everything in one place (simplicity)

**Backblaze B2:**
- Cheaper storage ($0.005/GB/month)
- First GB egress free daily
- S3-compatible API
- External service
- Good for backups/archives

## Decision

We will use **Google Cloud Storage** for file and blob storage.

Cloud Storage provides:
- **Native GCP integration** - same region as Cloud Run, minimal latency
- **Simple authentication** - Cloud Run service account access
- **Generous free tier** - 5GB storage, 1GB network egress (Americas)
- **Scalable** - no operational overhead
- **Well-documented** - mature SDKs for all languages
- **Lifecycle management** - automatic archival/deletion rules

### Cost Model

**Storage:** $0.02/GB/month (after 5GB free)
**Egress:** $0.12/GB to internet (after 1GB free in Americas)
**Operations:** Class A (writes): $0.05/10K ops, Class B (reads): $0.004/10K ops

**Critical:** Cloud Run → GCS downloads incur same egress rates as GCS → internet:
- Serving files through Cloud Run costs $0.12/GB egress
- No advantage over direct GCS URLs for public assets
- R2's zero egress applies to all downloads, not just direct access

### Use Cases

**Primary use case:**
- User-uploaded files (images, documents)
- Application-generated content (PDFs, exports)

**Consider Cloudflare R2 for:**
- Public assets with high egress (user avatars, product images)
- If egress costs become significant (>$10/month)

### Security

- **Private buckets by default**
- Signed URLs for temporary public access
- Cloud Run service account granted Storage Object Admin role
- CORS configuration for browser uploads

### Architecture Pattern

**Upload flow:**
1. Client requests signed URL from Cloud Run
2. Cloud Run generates signed URL (short expiration)
3. Client uploads directly to GCS (bypasses Cloud Run)
4. Client notifies Cloud Run of completion

**Download flow:**
1. Private files: Cloud Run generates signed URL
2. Public files: Direct GCS URL (or CDN)

## Consequences

**Positive:**
- Native GCP integration (minimal latency, simple auth)
- Low cost for small volumes (5GB free)
- No operational overhead (serverless)
- Mature ecosystem and documentation
- Lifecycle management for cost optimization
- Direct upload from browser (saves Cloud Run bandwidth)

**Negative:**
- **Egress costs** - $0.12/GB to internet AND Cloud Run → GCS (no savings proxying)
- **Operation charges** - Class A/B ops add cost not mentioned in simple comparison
- **Not cheaper than R2 for public assets** - R2 zero egress applies to all access patterns
- **No cost model validation** - decision lacks access-pattern analysis
- **Vendor lock-in** - GCP-specific (though S3-compatible alternatives exist)
- **No built-in transformations** - need separate service for image resizing
- **Requires CORS setup** - for browser uploads

## Open Questions

- [ ] **What are typical access patterns?** (reads/writes per month, file sizes, public vs private)
- [ ] **Should we use R2 for public assets from day one?** (zero egress beats GCS for any volume)
- [ ] **What's the operation cost impact?** (Class A/B charges at expected volume)
- [ ] Should we set up Cloud CDN in front of GCS for public files? (adds cost, R2 may be simpler)
- [ ] What's our naming convention for buckets? (app-name-env-purpose)
- [ ] Should we use signed URLs for all access or make some buckets public?
- [ ] What lifecycle rules do we need? (archive old files, auto-delete temp uploads)
- [ ] Do we need image transformation service? (Cloud Functions, imgproxy, thumbor)
- [ ] What's our backup strategy? (cross-region replication, versioning)
- [ ] Should we implement direct browser uploads or proxy through Cloud Run?