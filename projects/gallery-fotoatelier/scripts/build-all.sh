#!/bin/bash
# ============================================================================
# ONE-CLICK MASTER BUILD — Full project build, test, and verify
# ============================================================================
# Usage:
#   ./scripts/build-all.sh              # Full build + all tests
#   ./scripts/build-all.sh --skip-e2e   # Skip Playwright e2e tests
#   ./scripts/build-all.sh --docker     # Include Docker build
#   ./scripts/build-all.sh --fix        # Auto-fix test failures
# ============================================================================

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
LOG_DIR="$PROJECT_DIR/.agent-logs"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
LOG_FILE="$LOG_DIR/build-all-${TIMESTAMP}.log"

SKIP_E2E=false
INCLUDE_DOCKER=false
AUTO_FIX=false
ERRORS=0

# Parse args
while [[ $# -gt 0 ]]; do
  case $1 in
    --skip-e2e)    SKIP_E2E=true; shift ;;
    --docker)      INCLUDE_DOCKER=true; shift ;;
    --fix)         AUTO_FIX=true; shift ;;
    *)             shift ;;
  esac
done

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

log()     { echo -e "${BLUE}[$(date +%H:%M:%S)]${NC} $1" | tee -a "$LOG_FILE"; }
success() { echo -e "${GREEN}[PASS]${NC} $1" | tee -a "$LOG_FILE"; }
error()   { echo -e "${RED}[FAIL]${NC} $1" | tee -a "$LOG_FILE"; ERRORS=$((ERRORS + 1)); }
warn()    { echo -e "${YELLOW}[WARN]${NC} $1" | tee -a "$LOG_FILE"; }
step()    { echo -e "\n${CYAN}═══ $1 ═══${NC}" | tee -a "$LOG_FILE"; }

mkdir -p "$LOG_DIR"

echo -e "\n${CYAN}══════════════════════════════════════════════${NC}"
echo -e "${CYAN}  ONE-CLICK BUILD — Gallery Fotoatelier       ${NC}"
echo -e "${CYAN}══════════════════════════════════════════════${NC}\n"

log "Project: $PROJECT_DIR"
log "Skip E2E: $SKIP_E2E"
log "Docker: $INCLUDE_DOCKER"
log "Auto-fix: $AUTO_FIX"
log "Log: $LOG_FILE"
echo ""

cd "$PROJECT_DIR"

# ============================================================================
# STEP 1: ENVIRONMENT VALIDATION
# ============================================================================
step "Step 1/7: Environment Validation"

# Check Node.js
if command -v node &> /dev/null; then
  NODE_VERSION=$(node --version)
  success "Node.js: $NODE_VERSION"
else
  error "Node.js not found"
fi

# Check pnpm
if command -v pnpm &> /dev/null; then
  PNPM_VERSION=$(pnpm --version)
  success "pnpm: $PNPM_VERSION"
else
  error "pnpm not found. Install: npm install -g pnpm"
fi

# Check .env
if [ -f .env ]; then
  success ".env file exists"
else
  if [ -f .env.example ]; then
    cp .env.example .env
    warn ".env created from .env.example — review and update values"
  else
    error ".env file missing"
  fi
fi

# Check MongoDB (optional if not dockerized)
if command -v mongosh &> /dev/null; then
  if mongosh --eval "db.runCommand('ping').ok" --quiet 2>/dev/null; then
    success "MongoDB: connected"
  else
    warn "MongoDB not running (needed for API tests)"
  fi
else
  warn "mongosh not found (skipping MongoDB check)"
fi

if [ $ERRORS -gt 0 ]; then
  error "Environment validation failed with $ERRORS error(s)"
  exit 1
fi

# ============================================================================
# STEP 2: INSTALL DEPENDENCIES
# ============================================================================
step "Step 2/7: Install Dependencies"

log "Installing all workspace dependencies..."
if pnpm install 2>&1 | tee -a "$LOG_FILE"; then
  success "Dependencies installed"
else
  error "Failed to install dependencies"
  exit 1
fi

# ============================================================================
# STEP 3: BUILD ALL PACKAGES
# ============================================================================
step "Step 3/7: Build Packages"

log "Building all packages with Turbo..."
BUILD_EXIT=0
pnpm build 2>&1 | tee -a "$LOG_FILE" || BUILD_EXIT=$?

if [ $BUILD_EXIT -eq 0 ]; then
  success "Build completed successfully"
else
  error "Build failed (exit code: $BUILD_EXIT)"
  if [ "$AUTO_FIX" = true ]; then
    warn "Auto-fix mode: attempting to fix build errors..."
    if [ -f "$PROJECT_DIR/fix-loop.sh" ]; then
      bash "$PROJECT_DIR/fix-loop.sh" --max 3
    fi
  fi
fi

# ============================================================================
# STEP 4: LINT
# ============================================================================
step "Step 4/7: Lint"

log "Running linter..."
LINT_EXIT=0
pnpm lint 2>&1 | tee -a "$LOG_FILE" || LINT_EXIT=$?

if [ $LINT_EXIT -eq 0 ]; then
  success "Lint passed"
else
  warn "Lint warnings/errors found (exit code: $LINT_EXIT)"
fi

# ============================================================================
# STEP 5: UNIT & INTEGRATION TESTS
# ============================================================================
step "Step 5/7: Unit & Integration Tests"

log "Running all tests..."
TEST_EXIT=0
pnpm test 2>&1 | tee -a "$LOG_FILE" || TEST_EXIT=$?

if [ $TEST_EXIT -eq 0 ]; then
  success "All unit tests passed"
else
  error "Tests failed (exit code: $TEST_EXIT)"
  if [ "$AUTO_FIX" = true ]; then
    warn "Auto-fix mode: running fix loop..."
    if [ -f "$PROJECT_DIR/fix-loop.sh" ]; then
      bash "$PROJECT_DIR/fix-loop.sh" --max 5
    fi
  fi
fi

# ============================================================================
# STEP 6: E2E TESTS (Playwright)
# ============================================================================
if [ "$SKIP_E2E" = false ]; then
  step "Step 6/7: E2E Tests (Playwright)"

  # Install Playwright browsers if needed
  if [ -d "$PROJECT_DIR/e2e" ]; then
    log "Installing Playwright browsers..."
    cd "$PROJECT_DIR/e2e"
    pnpm exec playwright install --with-deps chromium 2>&1 | tee -a "$LOG_FILE" || true
    cd "$PROJECT_DIR"

    log "Running Playwright e2e tests (Chromium only for speed)..."
    E2E_EXIT=0
    pnpm test:e2e -- --project=chromium 2>&1 | tee -a "$LOG_FILE" || E2E_EXIT=$?

    if [ $E2E_EXIT -eq 0 ]; then
      success "E2E tests passed"
    else
      error "E2E tests failed (exit code: $E2E_EXIT)"
    fi
  else
    warn "e2e directory not found, skipping"
  fi
else
  step "Step 6/7: E2E Tests — SKIPPED"
  warn "E2E tests skipped (--skip-e2e flag)"
fi

# ============================================================================
# STEP 7: DOCKER BUILD (optional)
# ============================================================================
if [ "$INCLUDE_DOCKER" = true ]; then
  step "Step 7/7: Docker Build"

  if command -v docker &> /dev/null; then
    log "Building Docker images..."
    DOCKER_EXIT=0
    docker compose build 2>&1 | tee -a "$LOG_FILE" || DOCKER_EXIT=$?

    if [ $DOCKER_EXIT -eq 0 ]; then
      success "Docker images built"

      # Start and verify health
      log "Starting Docker services..."
      docker compose up -d 2>&1 | tee -a "$LOG_FILE"
      sleep 10

      # Check health
      if docker compose ps | grep -q "healthy"; then
        success "Docker services healthy"
      else
        warn "Some Docker services may not be healthy yet"
        docker compose ps 2>&1 | tee -a "$LOG_FILE"
      fi

      # Stop
      log "Stopping Docker services..."
      docker compose down 2>&1 | tee -a "$LOG_FILE"
    else
      error "Docker build failed"
    fi
  else
    warn "Docker not available, skipping"
  fi
else
  step "Step 7/7: Docker Build — SKIPPED"
  warn "Docker build skipped (use --docker to include)"
fi

# ============================================================================
# SUMMARY
# ============================================================================
echo ""
echo -e "${CYAN}══════════════════════════════════════════════${NC}"
echo -e "${CYAN}  BUILD SUMMARY                               ${NC}"
echo -e "${CYAN}══════════════════════════════════════════════${NC}"
echo ""

if [ $ERRORS -eq 0 ]; then
  echo -e "${GREEN}  STATUS: ALL CHECKS PASSED${NC}"
else
  echo -e "${RED}  STATUS: $ERRORS ERROR(S) FOUND${NC}"
fi

echo ""
echo -e "  Log file: $LOG_FILE"
echo -e "  Duration: $SECONDS seconds"
echo ""

# Generate test report
if [ -f "$PROJECT_DIR/test-report.sh" ]; then
  log "Generating test report..."
  bash "$PROJECT_DIR/test-report.sh" 2>/dev/null || true
fi

exit $ERRORS
