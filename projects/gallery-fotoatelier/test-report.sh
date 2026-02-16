#!/bin/bash
# ============================================================================
# TEST REPORT GENERATOR — Summary of all test results
# ============================================================================
# Usage: ./test-report.sh
# Generates: .agent-logs/test-report-TIMESTAMP.md
# ============================================================================

set -uo pipefail

# Detect if running from project root or subdirectory
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$SCRIPT_DIR/package.json" ]; then
  PROJECT_DIR="$SCRIPT_DIR"
else
  PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
fi
LOG_DIR="$PROJECT_DIR/.agent-logs"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
REPORT="$LOG_DIR/test-report-${TIMESTAMP}.md"

mkdir -p "$LOG_DIR"

echo "# Test Report — $(date '+%Y-%m-%d %H:%M')" > "$REPORT"
echo "" >> "$REPORT"

cd "$PROJECT_DIR"

# ============================================================================
# BUILD CHECK
# ============================================================================
echo "## Build Status" >> "$REPORT"
echo "" >> "$REPORT"

BUILD_OUTPUT=$(pnpm build 2>&1) || true
if echo "$BUILD_OUTPUT" | grep -qi "error"; then
  echo "**BUILD: FAIL**" >> "$REPORT"
  echo '```' >> "$REPORT"
  echo "$BUILD_OUTPUT" | grep -i "error" | head -20 >> "$REPORT"
  echo '```' >> "$REPORT"
else
  echo "**BUILD: PASS**" >> "$REPORT"
fi
echo "" >> "$REPORT"

# ============================================================================
# TEST RESULTS
# ============================================================================
echo "## Test Results" >> "$REPORT"
echo "" >> "$REPORT"

TEST_OUTPUT=$(pnpm test 2>&1) || true

# Extract summary
TESTS_PASSED=$(echo "$TEST_OUTPUT" | grep -oE '[0-9]+ passed' | head -1 || echo "0 passed")
TESTS_FAILED=$(echo "$TEST_OUTPUT" | grep -oE '[0-9]+ failed' | head -1 || echo "0 failed")
TESTS_SKIPPED=$(echo "$TEST_OUTPUT" | grep -oE '[0-9]+ skipped' | head -1 || echo "0 skipped")

echo "| Metric | Count |" >> "$REPORT"
echo "|--------|-------|" >> "$REPORT"
echo "| Passed | $TESTS_PASSED |" >> "$REPORT"
echo "| Failed | $TESTS_FAILED |" >> "$REPORT"
echo "| Skipped | $TESTS_SKIPPED |" >> "$REPORT"
echo "" >> "$REPORT"

# Failed tests details
if echo "$TEST_OUTPUT" | grep -qi "FAIL"; then
  echo "### Failed Tests" >> "$REPORT"
  echo '```' >> "$REPORT"
  echo "$TEST_OUTPUT" | grep -A 3 "FAIL" | head -50 >> "$REPORT"
  echo '```' >> "$REPORT"
  echo "" >> "$REPORT"
fi

# ============================================================================
# COVERAGE
# ============================================================================
echo "## Coverage" >> "$REPORT"
echo "" >> "$REPORT"

COV_OUTPUT=$(pnpm test -- --coverage 2>&1) || true

if echo "$COV_OUTPUT" | grep -q "Statements"; then
  echo '```' >> "$REPORT"
  echo "$COV_OUTPUT" | grep -E "Statements|Branches|Functions|Lines|All files" | head -10 >> "$REPORT"
  echo '```' >> "$REPORT"
else
  echo "Coverage data not available. Run: pnpm test -- --coverage" >> "$REPORT"
fi
echo "" >> "$REPORT"

# ============================================================================
# DOCKER STATUS
# ============================================================================
echo "## Docker Services" >> "$REPORT"
echo "" >> "$REPORT"

if command -v docker &> /dev/null; then
  DOCKER_STATUS=$(docker compose ps 2>/dev/null) || true
  if [ -n "$DOCKER_STATUS" ]; then
    echo '```' >> "$REPORT"
    echo "$DOCKER_STATUS" >> "$REPORT"
    echo '```' >> "$REPORT"
  else
    echo "Docker services not running." >> "$REPORT"
  fi
else
  echo "Docker not available." >> "$REPORT"
fi
echo "" >> "$REPORT"

# ============================================================================
# SUMMARY
# ============================================================================
echo "## Summary" >> "$REPORT"
echo "" >> "$REPORT"
echo "- Generated: $(date '+%Y-%m-%d %H:%M:%S')" >> "$REPORT"
echo "- Project: $PROJECT_DIR" >> "$REPORT"
echo "- Build: $(echo "$BUILD_OUTPUT" | grep -qi "error" && echo "FAIL" || echo "PASS")" >> "$REPORT"
echo "- Tests: $TESTS_PASSED, $TESTS_FAILED" >> "$REPORT"
echo "" >> "$REPORT"

echo "Report saved: $REPORT"
