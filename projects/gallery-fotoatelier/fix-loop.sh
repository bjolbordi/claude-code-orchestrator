#!/bin/bash
# ============================================================================
# FIX LOOP — Automatic test failure detection and repair
# ============================================================================
# Usage:
#   ./fix-loop.sh                 # Fix all test failures
#   ./fix-loop.sh --backend       # Fix backend tests only
#   ./fix-loop.sh --frontend      # Fix frontend tests only
#   ./fix-loop.sh --file path     # Fix tests in specific file
#   ./fix-loop.sh --max 10        # Max 10 attempts (default: 5)
# ============================================================================

set -uo pipefail

# Detect if running from project root or automation/ subdirectory
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$SCRIPT_DIR/SPEC.md" ] || [ -f "$SCRIPT_DIR/package.json" ]; then
  PROJECT_DIR="$SCRIPT_DIR"
else
  PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
fi
LOG_DIR="$PROJECT_DIR/.agent-logs"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
MAX_ATTEMPTS=5
TARGET="all"
TARGET_FILE=""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

log()     { echo -e "${BLUE}[$(date +%H:%M:%S)]${NC} $1"; }
success() { echo -e "${GREEN}[FIXED]${NC} $1"; }
error()   { echo -e "${RED}[FAIL]${NC} $1"; }
warn()    { echo -e "${YELLOW}[WARN]${NC} $1"; }

mkdir -p "$LOG_DIR"

# Parse args
while [[ $# -gt 0 ]]; do
  case $1 in
    --backend)  TARGET="backend"; shift ;;
    --frontend) TARGET="frontend"; shift ;;
    --file)     TARGET_FILE="$2"; shift 2 ;;
    --max)      MAX_ATTEMPTS="$2"; shift 2 ;;
    *)          shift ;;
  esac
done

# ============================================================================
# DETERMINE TEST COMMAND
# ============================================================================
get_test_command() {
  case "$TARGET" in
    backend)
      if [ -n "$TARGET_FILE" ]; then
        echo "pnpm test -- $TARGET_FILE"
      else
        echo "pnpm test"
      fi
      ;;
    frontend)
      if [ -n "$TARGET_FILE" ]; then
        echo "pnpm test:frontend -- $TARGET_FILE"
      else
        echo "pnpm test:frontend"
      fi
      ;;
    all)
      if [ -n "$TARGET_FILE" ]; then
        echo "pnpm test -- $TARGET_FILE"
      else
        echo "pnpm test"
      fi
      ;;
  esac
}

# ============================================================================
# EXTRACT FAILURES FROM TEST OUTPUT
# ============================================================================
extract_failures() {
  local output="$1"

  # Try to extract meaningful failure info
  echo "$output" | grep -E \
    "FAIL|Error:|AssertionError|Expected|Received|✗|✕|×|FAILED|TypeError|ReferenceError|SyntaxError" \
    -A 10 \
    | head -200
}

# ============================================================================
# COUNT FAILURES
# ============================================================================
count_failures() {
  local output="$1"
  local count

  # Try different failure patterns
  count=$(echo "$output" | grep -c "FAIL\|✗\|✕\|×\|FAILED" || echo "0")
  echo "$count"
}

# ============================================================================
# MAIN FIX LOOP
# ============================================================================

echo -e "\n${CYAN}═══════════════════════════════════════${NC}"
echo -e "${CYAN}  FIX LOOP — Auto-detect and fix bugs${NC}"
echo -e "${CYAN}═══════════════════════════════════════${NC}\n"

log "Target: $TARGET"
log "Max attempts: $MAX_ATTEMPTS"
log "Project: $PROJECT_DIR"

cd "$PROJECT_DIR"

TEST_CMD=$(get_test_command)
log "Test command: $TEST_CMD"

attempt=1
prev_failure_count=9999

while [ $attempt -le $MAX_ATTEMPTS ]; do
  echo ""
  log "═══ Attempt $attempt of $MAX_ATTEMPTS ═══"

  # Run tests (capture exit code without letting set -o pipefail kill the script)
  log "Running tests..."
  test_exit=0
  test_output=$(eval "$TEST_CMD" 2>&1) || test_exit=$?

  # Save raw output
  echo "$test_output" > "$LOG_DIR/fix-attempt-${attempt}-${TIMESTAMP}.log"

  # Check if all pass
  if [ $test_exit -eq 0 ]; then
    echo ""
    success "ALL TESTS PASS! Fixed in $attempt attempt(s)."
    echo ""

    # Summary
    echo -e "${GREEN}═══════════════════════════════════════${NC}"
    echo -e "${GREEN}  FIX LOOP COMPLETE — All tests green${NC}"
    echo -e "${GREEN}═══════════════════════════════════════${NC}"
    exit 0
  fi

  # Extract and count failures
  failures=$(extract_failures "$test_output")
  failure_count=$(count_failures "$test_output")

  log "Found ~$failure_count failure(s)"

  # Check if we're making progress
  if [ "$failure_count" -ge "$prev_failure_count" ] && [ $attempt -gt 2 ]; then
    warn "Not making progress (failures: $prev_failure_count → $failure_count)"
    warn "May need manual intervention."
  fi
  prev_failure_count=$failure_count

  # Send to Claude for fixing
  log "Sending failures to Claude for auto-fix..."

  claude --print "
FIX LOOP — ATTEMPT $attempt of $MAX_ATTEMPTS

The following tests are failing. Fix them.

TEST OUTPUT:
$failures

INSTRUCTIONS:
1. Read EACH failing test to understand what it expects
2. Read the source code being tested
3. Fix the SOURCE CODE (not the test) unless the test itself is wrong
4. If the test expectation is wrong (e.g., testing old behavior), fix the test
5. After fixing, verify by checking the logic is correct
6. Do NOT:
   - Skip or disable tests
   - Change assertions just to make them pass
   - Add try/catch to swallow errors
   - Use 'any' type to bypass TS errors
7. Focus on ROOT CAUSE, not symptoms

Fix ALL failures, then run: $TEST_CMD
" 2>&1 | tee -a "$LOG_DIR/fix-attempt-${attempt}-${TIMESTAMP}.log"

  attempt=$((attempt + 1))
  sleep 2
done

# Exhausted attempts
echo ""
error "Fix loop exhausted after $MAX_ATTEMPTS attempts."
error "Manual intervention required."
echo ""
log "Review logs:"
ls -la "$LOG_DIR"/fix-attempt-*-${TIMESTAMP}.log 2>/dev/null
echo ""

exit 1
