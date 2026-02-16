#!/bin/bash
# ============================================================================
# UNIVERSAL PROJECT ORCHESTRATOR
# ============================================================================
# Usage:
#   ./orchestrate.sh                    # Run all phases
#   ./orchestrate.sh 3                  # Start from phase 3
#   ./orchestrate.sh phase 2            # Run specific phase only
#   ./orchestrate.sh smoke              # Run smoke tests only
#   ./orchestrate.sh test               # Run all tests only
#   ./orchestrate.sh fix                # Run fix loop (test → fix → retest)
#   ./orchestrate.sh check              # Run checklist verification
#   ./orchestrate.sh status             # Show build progress
#   ./orchestrate.sh logs [filter]      # View build logs
#   ./orchestrate.sh help               # Show all commands
# ============================================================================

set -euo pipefail

# ============================================================================
# CONFIG — CUSTOMIZE THESE FOR YOUR PROJECT
# ============================================================================
PROJECT_NAME="${PROJECT_NAME:-MyProject}"
# Detect if running from project root or automation/ subdirectory
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$SCRIPT_DIR/SPEC.md" ]; then
  PROJECT_DIR="$SCRIPT_DIR"
else
  PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
fi
SPEC_FILE="$PROJECT_DIR/SPEC.md"
CLAUDE_FILE="$PROJECT_DIR/CLAUDE.md"
LOG_DIR="$PROJECT_DIR/.agent-logs"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
MAX_FIX_ATTEMPTS=5

# ============================================================================
# COLORS & LOGGING
# ============================================================================
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

log()     { echo -e "${BLUE}[$(date +%H:%M:%S)]${NC} $1"; }
success() { echo -e "${GREEN}[OK]${NC} $1"; }
error()   { echo -e "${RED}[FAIL]${NC} $1"; }
warn()    { echo -e "${YELLOW}[WARN]${NC} $1"; }
header()  { echo -e "\n${BOLD}${CYAN}═══════════════════════════════════════${NC}"; echo -e "${BOLD}${CYAN}  $1${NC}"; echo -e "${BOLD}${CYAN}═══════════════════════════════════════${NC}\n"; }

mkdir -p "$LOG_DIR"

# ============================================================================
# PRE-FLIGHT CHECKS
# ============================================================================
preflight() {
  header "Pre-Flight Checks"

  local errors=0

  # Check required files
  if [ ! -f "$SPEC_FILE" ]; then
    error "SPEC.md not found at $SPEC_FILE"
    error "Create your spec first. See orchestrator/specs/SPEC.template.md"
    exit 1
  fi

  # Check SPEC.md has actual content (not just placeholders)
  if grep -q "{{PROJECT_NAME}}\|{{ModelName}}\|{{PROJECT_DESCRIPTION}}" "$SPEC_FILE" 2>/dev/null; then
    error "SPEC.md still has unfilled {{placeholders}}. Fill them in first."
    error "Tip: claude \"Read SPEC.md and fill in all placeholders for [your project]\""
    exit 1
  fi

  if [ ! -f "$CLAUDE_FILE" ]; then
    warn "CLAUDE.md not found. Claude will use default rules."
  fi

  # Check Node.js version
  if command -v node &> /dev/null; then
    NODE_MAJOR=$(node -v | sed 's/v//' | cut -d. -f1)
    if [ "$NODE_MAJOR" -lt 20 ]; then
      error "Node.js v20+ required. Current: $(node -v)"
      errors=$((errors + 1))
    else
      success "Node.js $(node -v)"
    fi
  else
    error "Node.js not found"
    errors=$((errors + 1))
  fi

  # Check tools
  if command -v claude &> /dev/null; then
    success "Claude Code CLI installed"
  else
    error "Claude Code CLI not found. Install: npm install -g @anthropic-ai/claude-code"
    errors=$((errors + 1))
  fi

  if command -v pnpm &> /dev/null; then
    success "pnpm installed"
  else
    warn "pnpm not found. Installing..."
    npm install -g pnpm
  fi

  if command -v docker &> /dev/null; then
    success "Docker installed"
  else
    warn "Docker not found. Docker-dependent phases will be skipped."
  fi

  if command -v git &> /dev/null; then
    success "Git installed"
  else
    warn "Git not found. Auto-commits between phases disabled."
  fi

  # Check package.json exists
  if [ -f "$PROJECT_DIR/package.json" ]; then
    success "package.json found"
  else
    warn "No package.json — Phase 1 will create it"
  fi

  if [ $errors -gt 0 ]; then
    error "$errors critical issue(s) found. Fix them before building."
    exit 1
  fi

  success "Pre-flight checks passed"
}

# ============================================================================
# GIT AUTO-COMMIT — commit after each phase
# ============================================================================
auto_commit() {
  local phase_name="$1"

  if ! command -v git &> /dev/null; then return 0; fi
  if [ ! -d "$PROJECT_DIR/.git" ]; then return 0; fi

  cd "$PROJECT_DIR"

  # Check if there are changes to commit
  if git diff --quiet && git diff --cached --quiet && [ -z "$(git ls-files --others --exclude-standard)" ]; then
    log "No changes to commit after $phase_name"
    return 0
  fi

  log "Auto-committing after $phase_name..."
  git add -A
  git commit -m "feat: complete $phase_name

Automated commit by orchestrator after successful phase completion." --no-verify 2>/dev/null || true
  success "Committed: $phase_name"
}

# ============================================================================
# PHASE RUNNER — sends prompt to Claude Code
# ============================================================================
run_claude() {
  local phase_name="$1"
  local prompt="$2"
  local log_file="$LOG_DIR/${phase_name}-${TIMESTAMP}.log"

  log "Starting: $phase_name"
  log "Log: $log_file"

  # Read SPEC.md content to pass inline (so Claude has full context)
  local spec_content=""
  if [ -f "$SPEC_FILE" ]; then
    spec_content=$(head -500 "$SPEC_FILE")
  fi

  local full_prompt="
You are working in project directory: $PROJECT_DIR

=== SPEC.md (first 500 lines) ===
$spec_content
=== END SPEC.md ===

Read CLAUDE.md in this directory for coding rules.

$prompt

IMPORTANT RULES:
- Follow the architecture in CLAUDE.md (Route → Validate → Auth → Controller → Service → Model)
- Every endpoint MUST have Zod validation
- Write tests for every feature you implement
- Run 'pnpm test' after implementing — fix all failures before moving on
- Use test factories, never hardcode test data
- NO 'any' types, NO 'console.log', NO skipping error handling
- Commit after completing each sub-task with descriptive message
"

  claude --print "$full_prompt" 2>&1 | tee "$log_file"

  local exit_code=${PIPESTATUS[0]}

  if [ $exit_code -ne 0 ]; then
    error "$phase_name failed (exit code: $exit_code)"
    error "Check log: $log_file"
    return 1
  fi

  # Post-phase validation: check if code compiles
  if [ -f "$PROJECT_DIR/package.json" ]; then
    log "Verifying build after $phase_name..."
    cd "$PROJECT_DIR"
    if ! pnpm build 2>/dev/null; then
      warn "Build errors after $phase_name. Running fix loop..."
      run_fix_loop || return 1
    fi
  fi

  # Auto-commit after successful phase
  auto_commit "$phase_name"

  success "$phase_name completed"
  return 0
}

# ============================================================================
# PHASE DEFINITIONS — CUSTOMIZE THESE FOR YOUR PROJECT
# ============================================================================

phase_1_foundation() {
  run_claude "phase-1-foundation" "
PHASE 1: FOUNDATION — Monorepo + Docker + Shared Package

1. Initialize pnpm workspace with turbo:
   - pnpm-workspace.yaml (packages/*, apps/*)
   - turbo.json (build, test, lint pipelines)
   - Root package.json + tsconfig.json (strict mode)

2. Create packages/shared:
   - All TypeScript types from SPEC.md
   - All Zod validators from SPEC.md
   - All constants (roles, statuses, permissions)
   - Utility functions (slug, pagination, price)
   - Build with tsup

3. Create packages/database:
   - MongoDB connection with retry logic + graceful shutdown
   - ALL Mongoose models exactly as SPEC.md defines
   - All indexes defined in model files
   - Seed scripts for dev data

4. Create packages/queue:
   - BullMQ connection
   - Queue definitions (stub workers for now)

5. Create docker-compose.yml:
   - MongoDB 7 + Redis 7 + any other services from SPEC.md
   - Health checks on everything
   - Volumes for persistence

6. Create .env.example with all variables

7. VERIFY:
   - pnpm install succeeds
   - pnpm build succeeds (zero TS errors)
   - docker-compose up starts all services
   - All health checks pass

Do NOT start API routes. Foundation only.
"
}

phase_2_auth() {
  run_claude "phase-2-auth" "
PHASE 2: AUTH & USERS

1. Create apps/api scaffold:
   - Express app with full middleware stack
   - Zod-validated env config
   - Health check endpoint: GET /health
   - Dockerfile (multi-stage build)

2. Auth system — ALL endpoints from SPEC.md:
   - register, login, refresh, logout, logout-all
   - forgot-password, reset-password, verify-email
   - Access tokens (15min), refresh tokens (7d, hashed, rotated)
   - Max 5 sessions per user

3. User CRUD:
   - GET/PATCH/DELETE /users/me
   - Change password
   - Soft delete

4. Middleware:
   - auth.middleware (JWT verify, attach user)
   - validate.middleware (generic Zod)
   - rate-limit.middleware (per-endpoint)
   - error-handler.middleware (global)
   - request-id.middleware (UUID per request)
   - logger.middleware (Pino)

5. TESTS (write tests for EVERYTHING above):
   - Auth service unit tests
   - All auth endpoint integration tests
   - All user endpoint integration tests
   - Edge cases: duplicate email, expired tokens, wrong password, etc.

6. Run ALL tests. Fix every failure.
"
}

phase_3_core_domain() {
  run_claude "phase-3-core-domain" "
PHASE 3: CORE DOMAIN ENTITIES

Read SPEC.md for your main domain models and endpoints.

Implement ALL core domain entities:
- Models, validators, services, controllers, routes
- Admin CRUD endpoints for each entity
- Proper nesting/relationships between entities

For EACH entity:
1. Mongoose model with indexes
2. Zod validators (create, update, query)
3. Service with business logic
4. Controller (thin — delegates to service)
5. Routes with validation + auth middleware
6. Integration tests (CRUD + edge cases)
7. Test factory

Run ALL tests after implementation. Fix all failures.
"
}

phase_4_secondary_domain() {
  run_claude "phase-4-secondary-domain" "
PHASE 4: SECONDARY DOMAIN & FILE HANDLING

Read SPEC.md for remaining models and file-related features.

1. Implement remaining models/endpoints from SPEC.md
2. File upload/storage if applicable:
   - Storage service (MinIO/S3 abstraction)
   - Upload validation (MIME + magic bytes + size)
   - Processing queue (thumbnails, transforms)
3. All related admin endpoints
4. Tests for everything

Run ALL tests (including phases 1-3). Fix all failures.
"
}

phase_5_business_flow() {
  run_claude "phase-5-business-flow" "
PHASE 5: MAIN BUSINESS FLOW

Read SPEC.md business logic rules section.

Implement the main business flow end-to-end:
- Cart/selection system (if applicable)
- Order/transaction creation
- Payment integration (stub/test mode)
- Post-payment side effects (notifications, stats, access grants)
- Download/delivery system (if applicable)
- Admin management of orders/transactions

Use MongoDB transactions for multi-document writes.
Implement coupon/discount system if in SPEC.md.

TESTS:
- Full flow integration test (browse → select → pay → receive)
- Edge cases (concurrent operations, expired items, limits)
- Payment webhook handling
- Refund flow

Run ALL tests. Fix all failures.
"
}

phase_6_search() {
  run_claude "phase-6-search" "
PHASE 6: SEARCH, FILTERS & DISCOVERY

1. Full-text search with MongoDB text indexes
2. Filter by all fields specified in SPEC.md
3. Sort options (newest, popular, price, etc.)
4. Autocomplete/suggest endpoint
5. Similar/related items
6. Redis caching for popular queries (TTL 5 min)
7. Review/rating system (if in SPEC.md)

TESTS:
- Search with various filter combinations
- Relevance ranking
- Cache hit/miss behavior
- Review CRUD with purchase verification

Run ALL tests. Fix all failures.
"
}

phase_7_admin() {
  run_claude "phase-7-admin" "
PHASE 7: ADMIN PANEL & ANALYTICS

1. Admin API scaffold (apps/admin-api):
   - Admin auth middleware (admin/superadmin roles only)
   - RBAC middleware
   - Audit log middleware (captures all mutations)

2. Dashboard:
   - Overview stats (totals, counts, revenue)
   - Chart data with period grouping
   - Top performers

3. Analytics:
   - Sales analytics with date ranges
   - Revenue breakdown
   - User growth metrics
   - MongoDB aggregation pipelines
   - Redis cache for expensive queries

4. Audit log:
   - All admin actions logged (before/after state)
   - Filterable, searchable
   - TTL expiry

5. Settings management

TESTS:
- Dashboard accuracy
- Analytics aggregation correctness
- Audit log capture
- Export functionality

Run ALL tests. Fix all failures.
"
}

phase_8_e2e() {
  run_claude "phase-8-e2e" "
PHASE 8: END-TO-END TESTS

Write comprehensive E2E tests using Playwright:

1. Complete user journey:
   - Register → verify → login → browse → select → purchase → receive

2. Admin workflow:
   - Login → manage resources → approve/reject → analytics

3. Search and discovery:
   - Text search → filters → sort → pagination

4. Edge cases:
   - Concurrent operations
   - Rate limiting
   - Invalid inputs at every step
   - Network failures

5. Multi-user scenarios

All tests run against docker-compose.test.yml (isolated).
Run ALL tests (unit + integration + e2e). Everything must be green.
"
}

phase_9_polish() {
  run_claude "phase-9-polish" "
PHASE 9: SECURITY AUDIT + POLISH

1. Security audit:
   - Every endpoint: rate limited, validated, auth checked, role checked
   - No sensitive data leaks (grep for passwordHash, tokens)
   - File uploads: MIME + magic bytes validated
   - No MongoDB injection vectors
   - XSS prevention

2. Error handling audit:
   - Global error handler catches everything
   - No unhandled promise rejections
   - Graceful shutdown

3. Performance:
   - All queries use indexes
   - No N+1 queries
   - Redis caching where specified

4. Documentation:
   - Swagger/OpenAPI at /api/docs
   - README.md with setup instructions

5. Final test run:
   - pnpm build (zero errors)
   - pnpm test (all pass)
   - pnpm test:e2e (all pass)
   - Coverage report (target >85%)
   - docker-compose up (all healthy)

6. Go through EVERY acceptance criterion in SPEC.md.
"
}

# ============================================================================
# FRONTEND PHASES (10-12) — Build frontend app with API integration
# ============================================================================

phase_10_frontend_setup() {
  run_claude "phase-10-frontend-setup" "
PHASE 10: FRONTEND SETUP — React App with Routing & State

1. Create apps/web/ with:
   - React 18 + TypeScript (strict)
   - Vite 5+ with path aliases (@/)
   - Tailwind CSS 3 + dark mode (class)
   - React Router DOM 6 for pages
   - Framer Motion for animations
   - Zustand for state management

2. Routing structure:
   - / (Home)
   - /shop (Shop with filters)
   - /artwork/:slug (Artwork detail)
   - /artists (Artists grid)
   - /artists/:slug (Artist detail)
   - /exhibitions (Exhibitions)
   - /art-fairs (Art fairs)
   - /team (Team page)

3. Core infrastructure:
   - API service layer (axios-based, typed)
   - Cart store (add, remove, update, frame selection)
   - i18n system with all translations
   - Theme toggle (dark/light)
   - Language toggle
   - Currency toggle

4. Mock data layer:
   - Realistic mock data matching SPEC.md models
   - All bilingual (ka/en)
   - Prices in cents
   - Works without backend running

5. VERIFY:
   - pnpm --filter web build (zero errors)
   - pnpm --filter web test (all pass)
   - Frontend loads at localhost:5173
"
}

phase_11_frontend_pages() {
  run_claude "phase-11-frontend-pages" "
PHASE 11: FRONTEND PAGES — All pages with full UI

1. Homepage:
   - Hero section with animated title
   - Gallery section (featured artworks)
   - Featured slider (interactive artwork carousel)
   - Shop preview (6 items)
   - Footer with links

2. Shop page (full featured):
   - Left sidebar with filters:
     * Search input
     * Categories
     * Size filter (small/medium/large)
     * Price range filter
     * Rarity filter
   - Sort controls (recommended, price, newest, popular)
   - Responsive artwork grid
   - Empty state for no results

3. Artwork detail page:
   - Image gallery with navigation
   - Artwork metadata (medium, dimensions, year, rarity, edition)
   - Frame selection (unframed, black +15%, white +15%, custom)
   - Quantity selector
   - Dynamic price calculation
   - Add to cart button
   - Tabs: About Work / About Artist / Shipping

4. Artists page:
   - Grid of artist cards with portrait
   - Click to navigate to artist detail

5. Artist detail:
   - Portrait, name, bio
   - Grid of their artworks

6. Exhibitions page:
   - Current vs upcoming sections
   - Exhibition cards with poster, dates, location, artists

7. Art Fairs page:
   - Fair details with poster
   - Artworks available at the fair

8. Team page:
   - Team member cards with photo, name, role, bio

9. Cart drawer:
   - Slide-in from right
   - Item list with quantity controls
   - Frame display
   - Remove button
   - Subtotal calculation
   - Checkout button

10. VERIFY:
    - All pages render correctly
    - Navigation between pages works
    - Cart operations work
    - Dark/light mode works on all pages
    - Georgian/English toggle works
"
}

phase_12_frontend_integration() {
  run_claude "phase-12-frontend-integration" "
PHASE 12: FRONTEND-BACKEND INTEGRATION + E2E TESTS

1. Connect frontend API service to real backend:
   - Replace mock data with API calls
   - Handle loading states
   - Handle error states
   - Vite proxy for /api routes

2. Implement data fetching:
   - Artworks list (with filters, search, pagination)
   - Single artwork (by slug)
   - Featured artworks (for homepage)
   - Artists list + detail
   - Exhibitions list
   - Art fairs list
   - Team members

3. Cart → Order flow:
   - Cart persists in localStorage
   - Checkout creates order via API
   - Order confirmation page

4. Playwright E2E tests:
   - Navigation between all pages
   - Shop search and filter
   - Artwork detail view
   - Cart add/remove/update
   - Frame selection & price calculation
   - Language toggle (ka/en)
   - Theme toggle (dark/light)
   - Responsive (mobile menu, layout)

5. Dockerfile for frontend:
   - Multi-stage: node build → nginx serve
   - SPA fallback routing
   - API proxy config

6. VERIFY:
   - pnpm build (all packages, zero errors)
   - pnpm test (all pass)
   - pnpm test:e2e (all Playwright tests pass)
   - Frontend loads and fetches data from API
   - Cart operations work end-to-end
   - All pages bilingual
   - Docker compose up → all services healthy
"
}

# ============================================================================
# SMOKE TESTS
# ============================================================================
run_smoke() {
  header "Smoke Tests"
  log "Running quick health checks..."

  # Check if services are running
  if command -v docker &> /dev/null; then
    if docker compose ps 2>/dev/null | grep -q "running"; then
      success "Docker services running"
    else
      warn "Docker services not running. Starting..."
      docker compose up -d
      sleep 10
    fi
  fi

  # Run smoke test suite
  if [ -f "$PROJECT_DIR/package.json" ]; then
    cd "$PROJECT_DIR"
    pnpm test -- --grep "smoke" 2>&1 | tee "$LOG_DIR/smoke-${TIMESTAMP}.log" || true
  fi

  # Quick API checks
  local api_url="${API_URL:-http://localhost:3000}"

  if curl -sf "${api_url}/health" > /dev/null 2>&1; then
    success "API health check passed"
  else
    error "API health check failed at ${api_url}/health"
  fi

  local admin_url="${ADMIN_URL:-http://localhost:3001}"
  if curl -sf "${admin_url}/health" > /dev/null 2>&1; then
    success "Admin API health check passed"
  else
    warn "Admin API not responding at ${admin_url}/health"
  fi
}

# ============================================================================
# FIX LOOP — The key automation for fast bug fixing
# ============================================================================
run_fix_loop() {
  header "Fix Loop — Auto-detect and fix test failures"

  local attempt=1

  while [ $attempt -le $MAX_FIX_ATTEMPTS ]; do
    log "Fix attempt $attempt of $MAX_FIX_ATTEMPTS"

    # Run tests and capture output
    local test_output
    cd "$PROJECT_DIR"
    test_output=$(pnpm test 2>&1) || true

    # Check if all tests pass
    if echo "$test_output" | grep -q "Tests.*passed\|0 failed\|All tests passed"; then
      success "All tests pass! Fix loop complete."
      return 0
    fi

    # Extract failures
    local failures
    failures=$(echo "$test_output" | grep -A 5 "FAIL\|Error\|AssertionError\|Expected\|Received" | head -100)

    if [ -z "$failures" ]; then
      warn "Could not parse test failures. Check manually."
      echo "$test_output" > "$LOG_DIR/fix-loop-raw-${TIMESTAMP}.log"
      return 1
    fi

    log "Found test failures. Sending to Claude for fixing..."

    # Send failures to Claude
    claude --print "
TEST FAILURES DETECTED. Fix them all.

Here are the failing tests:

$failures

RULES:
- Read the failing test to understand what it expects
- Read the implementation code it tests
- Fix the implementation (not the test) unless the test is wrong
- Run 'pnpm test' after fixing to verify
- Do NOT skip tests or change assertions to make them pass
- Fix the ROOT CAUSE, not symptoms
" 2>&1 | tee "$LOG_DIR/fix-loop-attempt-${attempt}-${TIMESTAMP}.log"

    attempt=$((attempt + 1))
    sleep 2
  done

  error "Fix loop exhausted after $MAX_FIX_ATTEMPTS attempts."
  error "Manual intervention needed. Check logs in $LOG_DIR/"
  return 1
}

# ============================================================================
# FULL TEST SUITE
# ============================================================================
run_tests() {
  header "Full Test Suite"

  cd "$PROJECT_DIR"

  # TypeScript check
  log "TypeScript compilation check..."
  if pnpm build 2>&1 | tee "$LOG_DIR/build-${TIMESTAMP}.log"; then
    success "TypeScript: zero errors"
  else
    error "TypeScript errors found. Run fix loop."
    return 1
  fi

  # Unit + Integration tests
  log "Running unit and integration tests..."
  if pnpm test 2>&1 | tee "$LOG_DIR/test-${TIMESTAMP}.log"; then
    success "All tests passed"
  else
    error "Test failures detected"
    warn "Run './orchestrate.sh fix' to auto-fix"
    return 1
  fi

  # Coverage
  log "Checking coverage..."
  pnpm test -- --coverage 2>&1 | tee "$LOG_DIR/coverage-${TIMESTAMP}.log" || true

  # E2E tests
  if [ -d "$PROJECT_DIR/e2e" ]; then
    log "Running E2E tests..."
    pnpm test:e2e 2>&1 | tee "$LOG_DIR/e2e-${TIMESTAMP}.log" || true
  fi
}

# ============================================================================
# CHECKLIST VERIFICATION
# ============================================================================
run_checklist() {
  header "Checklist Verification"

  log "Checking project against master checklist..."

  claude --print "
Read the CHECKLIST.md (in orchestrator/specs/ or project root).
Read the current codebase.

Go through EVERY item in the checklist.
For each item, verify:
- Is it implemented? (check the code)
- Is it tested? (check for test coverage)
- Is it working? (run relevant test if possible)

Output a report:
[PASS] Item description
[FAIL] Item description — what's missing
[SKIP] Item description — not applicable to this project

At the end, provide:
- Total: X/Y passed
- Critical failures (must fix)
- Warnings (should fix)
" 2>&1 | tee "$LOG_DIR/checklist-${TIMESTAMP}.log"
}

# ============================================================================
# LOG VIEWER
# ============================================================================
view_logs() {
  header "Build Logs"

  if [ ! -d "$LOG_DIR" ] || [ -z "$(ls -A "$LOG_DIR" 2>/dev/null)" ]; then
    warn "No logs found in $LOG_DIR/"
    return 0
  fi

  local filter="${1:-}"

  echo "Recent logs:"
  echo ""

  if [ -n "$filter" ]; then
    ls -lt "$LOG_DIR"/*"$filter"* 2>/dev/null | head -20 | while read -r line; do
      echo "  $line"
    done
  else
    ls -lt "$LOG_DIR"/ | head -25 | while read -r line; do
      echo "  $line"
    done
  fi

  echo ""
  log "View a specific log: cat $LOG_DIR/<filename>"
  log "Filter: $0 logs <keyword> (e.g., 'fix', 'phase-3', 'smoke')"
}

# ============================================================================
# STATUS — Show build progress overview
# ============================================================================
show_status() {
  header "Build Status"

  # Check which phases have logs
  for phase in $(seq 1 12); do
    local name
    name=$(get_phase_name "$phase")

    # Use glob to count matching files (avoids pipefail issues)
    local found=false
    local latest=""
    for f in "$LOG_DIR"/phase-${phase}-* ; do
      [ -e "$f" ] && found=true && latest="$f"
    done

    if [ "$found" = true ]; then
      success "Phase $phase ($name) — completed ($(basename "$latest"))"
    else
      echo -e "  ${YELLOW}○${NC} Phase $phase ($name) — not started"
    fi
  done

  echo ""

  # Test status
  local test_found=false
  for f in "$LOG_DIR"/test-* ; do [ -e "$f" ] && test_found=true; done
  if [ "$test_found" = true ]; then
    log "Test logs found"
  fi

  # Fix loop status
  local fix_found=false
  for f in "$LOG_DIR"/fix-* ; do [ -e "$f" ] && fix_found=true; done
  if [ "$fix_found" = true ]; then
    log "Fix loop logs found"
  fi
}

# ============================================================================
# MAIN EXECUTION
# ============================================================================
main() {
  local command="${1:-all}"

  # Commands that don't need preflight
  case "$command" in
    logs)
      view_logs "${2:-}"
      return 0
      ;;
    status)
      show_status
      return 0
      ;;
    help)
      echo ""
      echo "Usage: $0 <command>"
      echo ""
      echo "Build commands:"
      echo "  all [N]       Run all phases (optionally start from phase N)"
      echo "  phase N       Run specific phase only (1-12)"
      echo "  N             Start from phase N through 12"
      echo ""
      echo "Phases:"
      echo "  1-9           Backend (foundation → auth → domain → admin → polish)"
      echo "  10-12         Frontend (setup → pages → integration)"
      echo ""
      echo "Test commands:"
      echo "  test          Run full test suite"
      echo "  smoke         Quick health checks"
      echo "  fix           Auto-fix test failures with Claude"
      echo "  check         Verify against master checklist"
      echo ""
      echo "Info commands:"
      echo "  status        Show build progress overview"
      echo "  logs [filter] View build logs (optional keyword filter)"
      echo "  help          Show this help message"
      echo ""
      return 0
      ;;
  esac

  header "$PROJECT_NAME — Universal Orchestrator"
  log "Command: $command"
  log "Project: $PROJECT_DIR"
  log "Logs: $LOG_DIR/"

  preflight

  case "$command" in
    all)
      local start_phase="${2:-1}"
      log "Running phases $start_phase through 12"
      for phase in $(seq "$start_phase" 12); do
        eval "phase_${phase}_$(get_phase_name $phase)" || {
          error "Phase $phase failed. Attempting fix loop..."
          run_fix_loop || {
            error "Could not auto-fix. Stopping at phase $phase."
            exit 1
          }
        }
        log "Waiting 3 seconds before next phase..."
        sleep 3
      done
      success "ALL PHASES COMPLETE"
      ;;
    phase)
      local phase_num="${2:?Phase number required}"
      eval "phase_${phase_num}_$(get_phase_name $phase_num)"
      ;;
    smoke)
      run_smoke
      ;;
    test)
      run_tests
      ;;
    fix)
      run_fix_loop
      ;;
    check)
      run_checklist
      ;;
    *)
      # Try as phase number
      if [[ "$command" =~ ^[0-9]+$ ]]; then
        log "Running phases $command through 12"
        for phase in $(seq "$command" 12); do
          eval "phase_${phase}_$(get_phase_name $phase)" || {
            error "Phase $phase failed."
            exit 1
          }
          sleep 3
        done
      else
        echo "Unknown command: $command"
        echo "Run '$0 help' for usage."
        exit 1
      fi
      ;;
  esac
}

# Phase name lookup
get_phase_name() {
  case "$1" in
    1) echo "foundation" ;;
    2) echo "auth" ;;
    3) echo "core_domain" ;;
    4) echo "secondary_domain" ;;
    5) echo "business_flow" ;;
    6) echo "search" ;;
    7) echo "admin" ;;
    8) echo "e2e" ;;
    9) echo "polish" ;;
    10) echo "frontend_setup" ;;
    11) echo "frontend_pages" ;;
    12) echo "frontend_integration" ;;
    *) echo "unknown" ;;
  esac
}

main "$@"
