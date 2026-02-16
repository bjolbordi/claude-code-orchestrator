#!/bin/bash
# ============================================================================
# PhotoGallery Shop — Agent Orchestrator
# ============================================================================
# Usage: ./orchestrate.sh [phase]
# Example: ./orchestrate.sh         # Run all phases
# Example: ./orchestrate.sh 3       # Start from phase 3
# ============================================================================

set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
SPEC_FILE="$PROJECT_DIR/SPEC.md"
LOG_DIR="$PROJECT_DIR/.agent-logs"
TASKS_FILE="$PROJECT_DIR/.agent-logs/tasks.json"

mkdir -p "$LOG_DIR"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${BLUE}[$(date +%H:%M:%S)]${NC} $1"; }
success() { echo -e "${GREEN}[✓]${NC} $1"; }
error() { echo -e "${RED}[✗]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }

START_PHASE=${1:-1}

# ============================================================================
# PHASE 1: Foundation — Monorepo, Docker, Shared Package
# ============================================================================
run_phase_1() {
  log "Phase 1: Foundation — Monorepo + Docker + Shared Package"

  claude --print "
You are building the PhotoGallery Shop backend. Read SPEC.md completely first.

TASK: Set up the monorepo foundation.

1. Initialize pnpm workspace with turbo:
   - Create pnpm-workspace.yaml pointing to packages/* and apps/*
   - Create turbo.json with build, test, lint pipelines
   - Create root package.json with shared devDependencies
   - Create root tsconfig.json (base config)

2. Create packages/shared:
   - All TypeScript types (user, photo, order, category, analytics)
   - All Zod validators exactly as specified in SPEC.md
   - All constants (roles, statuses, permissions)
   - Utility functions (slug, pagination, price)
   - Package builds to dist/ with tsup

3. Create packages/database:
   - MongoDB connection with retry logic and graceful shutdown
   - ALL Mongoose models exactly as specified in SPEC.md
   - Use Zod schemas from shared for validation
   - Include all indexes
   - Seed scripts for development data

4. Create packages/queue:
   - BullMQ connection to Redis
   - Queue definitions for: image-processing, email, analytics, cleanup
   - Worker stubs (implement later)

5. Create docker-compose.yml:
   - MongoDB 7 with health check
   - Redis 7 with health check
   - MinIO with health check and console
   - Volume mounts for persistence

6. Create .env.example with all required variables

7. Verify everything:
   - pnpm install works
   - pnpm build works (no TS errors)
   - docker-compose up starts all infrastructure services
   - MongoDB, Redis, MinIO all pass health checks

Do NOT proceed to API routes yet. Foundation only.
" 2>&1 | tee "$LOG_DIR/phase1.log"

  success "Phase 1 complete"
}

# ============================================================================
# PHASE 2: Auth & Users
# ============================================================================
run_phase_2() {
  log "Phase 2: Authentication & User Management"

  claude --print "
Read SPEC.md — focus on Auth endpoints and User model.

TASK: Implement complete auth system and user management.

1. Create apps/api scaffold:
   - Express app with middleware stack (cors, helmet, pino, rate-limit, error-handler)
   - Zod-validated environment config
   - Health check endpoint
   - Dockerfile with multi-stage build
   - Add api service to docker-compose.yml

2. Implement auth system:
   - POST /api/v1/auth/register — with full Zod validation from shared
   - POST /api/v1/auth/login — returns access + refresh tokens
   - POST /api/v1/auth/refresh — rotate refresh tokens
   - POST /api/v1/auth/logout — invalidate specific refresh token
   - POST /api/v1/auth/logout-all — invalidate all sessions
   - POST /api/v1/auth/forgot-password — generate reset token
   - POST /api/v1/auth/reset-password — validate token, update password
   - POST /api/v1/auth/verify-email — email verification

3. Implement user routes:
   - GET /api/v1/users/me
   - PATCH /api/v1/users/me
   - PATCH /api/v1/users/me/password
   - DELETE /api/v1/users/me (soft delete)

4. Middleware:
   - auth.middleware.ts — verify JWT, attach user to request
   - validate.middleware.ts — generic Zod validation
   - rate-limit.middleware.ts — per-endpoint limits
   - request-id.middleware.ts — UUID per request
   - logger.middleware.ts — Pino request logging

5. Write tests:
   - Unit tests for auth.service (token generation, password hashing, validation)
   - Integration tests for all auth endpoints
   - Integration tests for user endpoints
   - Test edge cases: duplicate email, invalid tokens, expired tokens, wrong password
   - Use test factories for user creation

6. Run ALL tests. Fix any failures before proceeding.
" 2>&1 | tee "$LOG_DIR/phase2.log"

  success "Phase 2 complete"
}

# ============================================================================
# PHASE 3: Categories
# ============================================================================
run_phase_3() {
  log "Phase 3: Category System"

  claude --print "
Read SPEC.md — Category model and endpoints.

TASK: Full category system with nesting.

1. Customer API endpoints:
   - GET /api/v1/categories — tree structure response
   - GET /api/v1/categories/:slug — details with photo count
   - GET /api/v1/categories/:slug/photos — paginated photos

2. Admin API scaffold:
   - Create apps/admin-api with same middleware stack
   - admin-auth.middleware.ts — verify admin role
   - rbac.middleware.ts — check specific permissions
   - audit-log.middleware.ts — log all admin actions

3. Admin category endpoints:
   - GET /api/v1/admin/categories
   - POST /api/v1/admin/categories — validate name unique, parent exists
   - PATCH /api/v1/admin/categories/:id
   - DELETE /api/v1/admin/categories/:id — fail if has photos
   - PATCH /api/v1/admin/categories/reorder

4. Category nesting logic:
   - Materialized path pattern (ancestors array)
   - When parent changes, update all descendant ancestors
   - Prevent circular references
   - photoCount denormalization

5. Write tests:
   - CRUD operations
   - Nested category creation
   - Category with photos cannot be deleted
   - Reordering
   - Tree structure response format

6. Run ALL tests (including phase 2 tests). Everything must pass.
" 2>&1 | tee "$LOG_DIR/phase3.log"

  success "Phase 3 complete"
}

# ============================================================================
# PHASE 4: Photos
# ============================================================================
run_phase_4() {
  log "Phase 4: Photo Upload & Management"

  claude --print "
Read SPEC.md — Photo model, upload flow, MinIO storage.

TASK: Complete photo system with image processing.

1. Storage service:
   - MinIO client wrapper (upload, download, presigned URLs, delete)
   - Bucket initialization script
   - Structured key format: photos/{userId}/{photoId}/{version}.{ext}

2. Image service (Sharp):
   - Validate image type and dimensions (min 2000x2000)
   - Extract EXIF data
   - Generate watermarked preview (diagonal text)
   - Generate thumbnails: 300px, 800px, 1600px wide
   - Strip GPS data from public versions

3. Image processing queue:
   - BullMQ worker that processes uploaded photos
   - Job: receive photoId → download original → process → upload variants → update DB

4. Customer photo endpoints:
   - GET /api/v1/photos — paginated, filterable (category, price, orientation, etc.)
   - GET /api/v1/photos/:slug — full details
   - GET /api/v1/photos/featured
   - GET /api/v1/photos/new
   - GET /api/v1/photos/popular
   - POST /api/v1/photos/:id/favorite — toggle

5. Photographer endpoints:
   - POST /api/v1/photographer/photos — upload with Multer
   - PATCH /api/v1/photographer/photos/:id
   - DELETE /api/v1/photographer/photos/:id
   - GET /api/v1/photographer/photos
   - GET /api/v1/photographer/stats

6. Admin photo endpoints:
   - GET /api/v1/admin/photos
   - GET /api/v1/admin/photos/pending
   - POST /api/v1/admin/photos/:id/approve
   - POST /api/v1/admin/photos/:id/reject
   - POST /api/v1/admin/photos/:id/feature
   - POST /api/v1/admin/photos/bulk-approve
   - POST /api/v1/admin/photos/bulk-reject
   - DELETE /api/v1/admin/photos/:id

7. Tests:
   - Photo CRUD
   - File upload validation (type, size, dimensions)
   - Image processing pipeline (mock Sharp for unit tests)
   - MinIO integration (use testcontainers or mock)
   - Admin approve/reject flow
   - Pagination and filtering
   - Photographer can only manage own photos

8. Run ALL tests.
" 2>&1 | tee "$LOG_DIR/phase4.log"

  success "Phase 4 complete"
}

# ============================================================================
# PHASE 5: Cart & Orders
# ============================================================================
run_phase_5() {
  log "Phase 5: Cart & Order System"

  claude --print "
Read SPEC.md — Cart, Order, License models and purchase flow.

TASK: Complete commerce system.

1. Cart:
   - GET /api/v1/cart
   - POST /api/v1/cart/items — validate photo exists, published, not already in cart
   - PATCH /api/v1/cart/items/:itemId
   - DELETE /api/v1/cart/items/:itemId
   - DELETE /api/v1/cart — clear
   - POST /api/v1/cart/coupon — validate and apply
   - DELETE /api/v1/cart/coupon
   - Cart auto-expires after 30 days (TTL index)

2. Orders:
   - POST /api/v1/orders — create from cart, calculate totals
   - GET /api/v1/orders/:id — details
   - POST /api/v1/orders/:id/pay — Stripe integration (use test mode stub)
   - GET /api/v1/orders/:id/invoice — generate PDF
   - GET /api/v1/users/me/orders — order history
   - GET /api/v1/users/me/downloads — purchased downloads

3. Download system:
   - Generate presigned MinIO URLs on successful payment
   - Track download count (max 5 per item)
   - URLs expire after 72 hours
   - GET /api/v1/photos/:id/download — verify purchase, return URL

4. License tracking:
   - Create License record on purchase
   - Track usage against maxUses

5. Payment flow:
   - Stub Stripe integration (PaymentIntent create/confirm)
   - Webhook handler for payment events
   - On success: update order, generate downloads, update stats, calculate payouts
   - On failure: update order status
   - Use MongoDB transactions for the entire flow

6. Coupon validation:
   - Check: active, within date range, usage limit, per-user limit
   - Check: applicable categories/photographers
   - Calculate discount (percentage or fixed, with cap)

7. Admin order management:
   - GET /api/v1/admin/orders
   - PATCH /api/v1/admin/orders/:id/status
   - POST /api/v1/admin/orders/:id/refund
   - POST /api/v1/admin/orders/:id/note
   - GET /api/v1/admin/orders/export

8. Admin coupon management:
   - Full CRUD + usage stats

9. Tests:
   - Full purchase flow (cart → order → pay → download)
   - Cart edge cases (expired items, out of stock exclusive)
   - Coupon application and validation
   - Download limits
   - Concurrent cart operations
   - Refund flow
   - Payment webhook handling

10. Run ALL tests.
" 2>&1 | tee "$LOG_DIR/phase5.log"

  success "Phase 5 complete"
}

# ============================================================================
# PHASE 6: Search & Reviews
# ============================================================================
run_phase_6() {
  log "Phase 6: Search & Review System"

  claude --print "
Read SPEC.md — Search and Review sections.

TASK: Full-text search and review system.

1. Search:
   - MongoDB text index on photo title + description + tags
   - GET /api/v1/search — full text with filters (category, price, orientation, color, license, date)
   - GET /api/v1/search/suggest — autocomplete using regex
   - GET /api/v1/search/similar/:id — find by tags/category overlap
   - Redis caching for popular queries (TTL 5 min)
   - Boost featured and recent photos in results

2. Reviews:
   - POST /api/v1/photos/:id/reviews — must have purchased (verify via order)
   - GET /api/v1/photos/:id/reviews — paginated, sortable
   - PATCH /api/v1/reviews/:id — own review only
   - DELETE /api/v1/reviews/:id — own review only
   - POST /api/v1/reviews/:id/helpful — vote
   - Admin moderation (approve/reject)
   - isVerifiedPurchase auto-set

3. Tests:
   - Search with various filter combinations
   - Search relevance (title match > description match > tag match)
   - Autocomplete suggestions
   - Review CRUD with purchase verification
   - Review moderation
   - Helpful voting (one vote per user)

4. Run ALL tests.
" 2>&1 | tee "$LOG_DIR/phase6.log"

  success "Phase 6 complete"
}

# ============================================================================
# PHASE 7: Admin Dashboard & Analytics
# ============================================================================
run_phase_7() {
  log "Phase 7: Admin Dashboard & Analytics"

  claude --print "
Read SPEC.md — Dashboard, Analytics, Audit Log sections.

TASK: Admin analytics and monitoring.

1. Dashboard:
   - GET /api/v1/admin/dashboard — overview (total revenue, orders, users, photos, pending reviews)
   - GET /api/v1/admin/dashboard/revenue — chart data with period grouping
   - GET /api/v1/admin/dashboard/top-photos — best selling
   - GET /api/v1/admin/dashboard/top-photographers — top earners

2. Analytics:
   - Sales analytics with date range and grouping (daily/weekly/monthly)
   - Revenue breakdown by category, photographer, license type
   - User growth and retention metrics
   - Photo performance (views, downloads, conversion rate)
   - Category performance comparison
   - Photographer rankings
   - Popular search terms tracking
   - Data export (CSV/JSON)
   - Use MongoDB aggregation pipelines
   - Cache expensive aggregations in Redis

3. Audit Log:
   - Middleware captures all admin mutations
   - Stores before/after state for every change
   - GET /api/v1/admin/audit-logs — filterable by actor, action, resource, date
   - GET /api/v1/admin/audit-logs/:id — full details
   - 365-day TTL

4. Settings:
   - GET/PATCH /api/v1/admin/settings
   - Watermark configuration
   - Default commission rate
   - Site settings

5. Tests:
   - Dashboard stat accuracy
   - Analytics aggregation correctness
   - Audit log capture
   - Export functionality

6. Run ALL tests.
" 2>&1 | tee "$LOG_DIR/phase7.log"

  success "Phase 7 complete"
}

# ============================================================================
# PHASE 8: E2E Tests
# ============================================================================
run_phase_8() {
  log "Phase 8: End-to-End Tests with Playwright"

  claude --print "
Read SPEC.md — E2E Tests and Acceptance Criteria.

TASK: Write comprehensive E2E tests using Playwright for API testing.

1. Set up e2e/ package:
   - playwright.config.ts targeting API endpoints
   - Test helpers for API calls, auth, cleanup

2. Test suites:
   a) customer-purchase-flow.spec.ts:
      - Register → verify email → login
      - Browse photos → search → filter
      - Add to cart → apply coupon → create order → pay → download
      - Verify download URL works and tracks count
      - Verify order appears in history

   b) admin-photo-management.spec.ts:
      - Admin login
      - View pending photos
      - Approve photo → verify published
      - Reject photo → verify reason stored
      - Bulk approve/reject
      - Feature/unfeature photo
      - Delete photo → verify files cleaned up

   c) admin-order-management.spec.ts:
      - View all orders with filters
      - Update order status
      - Process full refund
      - Process partial refund
      - Add admin notes
      - Export orders

   d) search-and-filter.spec.ts:
      - Text search accuracy
      - Category filter
      - Price range filter
      - Multi-filter combination
      - Sort orders
      - Pagination

   e) concurrent-cart-operations.spec.ts:
      - Two users buying same exclusive photo
      - Cart expiry
      - Price change during checkout
      - Coupon usage limit hit

3. All E2E tests run against docker-compose.test.yml (separate test DB).

4. Run ALL tests (unit + integration + e2e). Everything green.
" 2>&1 | tee "$LOG_DIR/phase8.log"

  success "Phase 8 complete"
}

# ============================================================================
# PHASE 9: Polish & Security Audit
# ============================================================================
run_phase_9() {
  log "Phase 9: Polish & Security"

  claude --print "
Final phase. Read SPEC.md acceptance criteria and security requirements.

TASK: Audit and polish everything.

1. Security audit:
   - Every endpoint has rate limiting
   - Every endpoint validates input
   - Every protected endpoint checks auth
   - Every admin endpoint checks role
   - No sensitive data in responses (grep for passwordHash, refreshTokens)
   - File uploads validate MIME + magic bytes
   - MongoDB injection prevention check
   - XSS prevention in stored content

2. Error handling audit:
   - Every endpoint has proper error responses
   - No unhandled promise rejections
   - Graceful shutdown handles in-flight requests
   - Database disconnection handled

3. Performance:
   - All queries use appropriate indexes
   - No N+1 queries
   - Redis caching where specified
   - Image processing is async (queue)

4. Documentation:
   - Swagger/OpenAPI auto-generated and accessible at /api/docs
   - README.md with setup instructions
   - API examples

5. Final test run:
   - pnpm test (all packages)
   - pnpm test:e2e
   - Check coverage report (target >85%)
   - docker-compose up → all health checks pass

6. Go through EVERY acceptance criterion in SPEC.md and verify.
" 2>&1 | tee "$LOG_DIR/phase9.log"

  success "Phase 9 complete"
}

# ============================================================================
# MAIN EXECUTION
# ============================================================================

log "PhotoGallery Shop — Agent Orchestrator"
log "Starting from Phase $START_PHASE"
log "Logs: $LOG_DIR/"
echo ""

for phase in $(seq $START_PHASE 9); do
  run_phase_$phase
  echo ""
  log "Waiting 5 seconds before next phase..."
  sleep 5
done

echo ""
success "=========================================="
success "  ALL PHASES COMPLETE"
success "=========================================="
log "Review logs in $LOG_DIR/"
log "Run final verification: docker-compose up && pnpm test && pnpm test:e2e"
